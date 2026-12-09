"use strict";

// Book a call.
//   GET  /api/booking  -> the free 30-minute slots for the next few weeks.
//   POST /api/booking  -> books one slot.
//
// With GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REFRESH_TOKEN set (see scripts/connect-google-calendar.mjs),
// slots already taken in the CIASecured Google Calendar are hidden, and a booking creates a calendar event with a
// Google Meet link and sends the visitor Google's invitation ("meet" mode). Without them, or if Google cannot be
// reached, a booking is sent to the team by email as a request and they send the invitation ("request" mode).
// Either way the team gets an email with the details and the visitor gets a confirmation email.

const crypto = require("node:crypto");
const { CONTACT_EMAIL, TOPICS, respond, rejectRequest, parseBody, clean, validEmail, buildMessage, mailConfig, send } = require("./_mail");

const SLOT_MINUTES = 30;
const SLOT_MS = SLOT_MINUTES * 60 * 1000;
const SITE = "https://ciasecuredgrc.com";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const CALENDAR_API = "https://www.googleapis.com/calendar/v3/calendars";

/* ---------- Time zones ---------- */

function validTimeZone(value) {
  if (typeof value !== "string" || value.length > 64 || !/^[A-Za-z0-9_+\-/]+$/.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const formatters = new Map();
function zoneParts(ms, timeZone) {
  if (!formatters.has(timeZone)) {
    formatters.set(timeZone, new Intl.DateTimeFormat("en-GB", {
      timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
    }));
  }
  const parts = Object.fromEntries(formatters.get(timeZone).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  return { year: +parts.year, month: +parts.month, day: +parts.day, hour: +parts.hour % 24, minute: +parts.minute, second: +parts.second };
}

// How far the zone is ahead of UTC at a moment, in milliseconds.
function offsetMs(ms, timeZone) {
  const p = zoneParts(ms, timeZone);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}

// The moment when the clock in `timeZone` shows the given date and minutes past midnight.
function zonedToUtc(year, month, day, minutes, timeZone) {
  const wall = Date.UTC(year, month - 1, day, 0, minutes);
  const guess = wall - offsetMs(wall, timeZone);
  return wall - offsetMs(guess, timeZone);
}

function formatSlot(ms, timeZone) {
  const date = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(ms);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const zone = timeZone === "Europe/London" ? "UK time" : timeZone.replace(/_/g, " ");
  return `${date}, ${time.format(ms)} to ${time.format(ms + SLOT_MS)} (${zone})`;
}

/* ---------- Opening hours ---------- */

function settings() {
  const whole = (name, fallback, min, max) => {
    const value = Number(process.env[name]);
    return process.env[name] && Number.isInteger(value) && value >= min && value <= max ? value : fallback;
  };
  const timeZone = validTimeZone(process.env.BOOKING_TIMEZONE) ? process.env.BOOKING_TIMEZONE : "Europe/London";
  const startHour = whole("BOOKING_START_HOUR", 9, 0, 23);
  const endHour = Math.max(whole("BOOKING_END_HOUR", 17, 1, 24), startHour + 1);
  return {
    timeZone,
    startMinute: startHour * 60,
    endMinute: endHour * 60,
    noticeMs: whole("BOOKING_MIN_NOTICE_HOURS", 12, 0, 168) * 3600 * 1000,
    horizonDays: whole("BOOKING_HORIZON_DAYS", 28, 1, 90),
  };
}

// UK bank holidays (England and Wales) from GOV.UK, kept for 12 hours. A failed lookup only means no days are skipped.
let holidayCache = { at: 0, dates: new Set() };
async function bankHolidays(cfg) {
  if (cfg.timeZone !== "Europe/London") return new Set();
  if (Date.now() - holidayCache.at < 12 * 3600 * 1000) return holidayCache.dates;
  try {
    const response = await fetch("https://www.gov.uk/bank-holidays.json", { signal: AbortSignal.timeout(3000) });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const data = await response.json();
    const dates = new Set((data?.["england-and-wales"]?.events || []).map((e) => e.date).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)));
    holidayCache = { at: Date.now(), dates };
    return dates;
  } catch (error) {
    console.error("Could not load UK bank holidays.", error instanceof Error ? error.message : "Unknown error");
    return new Set();
  }
}

// Every opening-hours slot from `now` plus the notice period to the end of the booking window, Monday to Friday.
function candidateSlots(now, cfg, holidays = new Set()) {
  const today = zoneParts(now, cfg.timeZone);
  const earliest = now + cfg.noticeMs;
  const slots = [];
  for (let i = 0; i <= cfg.horizonDays; i += 1) {
    const day = new Date(Date.UTC(today.year, today.month - 1, today.day + i));
    const weekday = day.getUTCDay();
    if (weekday === 0 || weekday === 6 || holidays.has(day.toISOString().slice(0, 10))) continue;
    for (let minute = cfg.startMinute; minute + SLOT_MINUTES <= cfg.endMinute; minute += SLOT_MINUTES) {
      const start = zonedToUtc(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), minute, cfg.timeZone);
      if (start >= earliest) slots.push(start);
    }
  }
  return slots;
}

const overlaps = (start, busy) => busy.some(([from, to]) => start < to && from < start + SLOT_MS);

/* ---------- Google Calendar ---------- */

function googleConfig() {
  const { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secret, GOOGLE_REFRESH_TOKEN: refresh } = process.env;
  if (!id || !secret || !refresh) return null;
  return { id, secret, refresh, calendar: process.env.GOOGLE_CALENDAR_ID || "primary" };
}

async function googleToken(g) {
  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: g.id, client_secret: g.secret, refresh_token: g.refresh, grant_type: "refresh_token" }).toString(),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Google sign-in failed with status ${response.status}`);
  const data = await response.json();
  if (!data.access_token) throw new Error("Google sign-in returned no access token");
  return data.access_token;
}

const eventsUrl = (g) => `${CALENDAR_API}/${encodeURIComponent(g.calendar)}/events`;

// Times that already have something in the calendar. Events marked "free", cancelled or declined do not count.
async function busyTimes(g, token, from, to, cfg) {
  const busy = [];
  let pageToken = "";
  do {
    const query = new URLSearchParams({
      timeMin: new Date(from).toISOString(),
      timeMax: new Date(to).toISOString(),
      singleEvents: "true",
      maxResults: "2500",
      fields: "items(start,end,transparency,status,attendees(self,responseStatus)),nextPageToken",
    });
    if (pageToken) query.set("pageToken", pageToken);
    const response = await fetch(`${eventsUrl(g)}?${query}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Google Calendar returned status ${response.status}`);
    const data = await response.json();
    for (const event of data.items || []) {
      if (event.status === "cancelled" || event.transparency === "transparent") continue;
      if ((event.attendees || []).some((a) => a.self && a.responseStatus === "declined")) continue;
      const edge = (point) => {
        if (point?.dateTime) return Date.parse(point.dateTime);
        if (point?.date) {
          const [y, m, d] = point.date.split("-").map(Number);
          return zonedToUtc(y, m, d, 0, cfg.timeZone);
        }
        return NaN;
      };
      const start = edge(event.start);
      const end = edge(event.end);
      if (Number.isFinite(start) && Number.isFinite(end)) busy.push([start, end]);
    }
    pageToken = data.nextPageToken || "";
  } while (pageToken);
  return busy;
}

const meetLinkOf = (event) => {
  const link = event?.hangoutLink || (event?.conferenceData?.entryPoints || []).find((p) => p.entryPointType === "video")?.uri || "";
  return /^https:\/\/meet\.google\.com\/[a-z0-9-]+$/i.test(link) ? link : "";
};

async function createEvent(g, token, { start, email, topic, cfg }) {
  const event = {
    // Everything the visitor typed stays out of the invitation, which Google emails to the address they entered.
    summary: "CIASecured introductory call",
    description: [
      "A free 30-minute introductory call with CIASecured.",
      "",
      "We will talk through what is driving your requirement, where you are today and a sensible first step.",
      ...(topic ? ["", `Topic: ${topic}`] : []),
      "",
      `Need to change the time? Email ${CONTACT_EMAIL}.`,
      "",
      `Booked through ${SITE}`,
    ].join("\n"),
    start: { dateTime: new Date(start).toISOString(), timeZone: cfg.timeZone },
    end: { dateTime: new Date(start + SLOT_MS).toISOString(), timeZone: cfg.timeZone },
    attendees: [{ email }],
    guestsCanInviteOthers: false,
    reminders: { useDefault: true },
    conferenceData: { createRequest: { requestId: crypto.randomUUID(), conferenceSolutionKey: { type: "hangoutsMeet" } } },
  };
  const response = await fetch(`${eventsUrl(g)}?conferenceDataVersion=1&sendUpdates=all`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(event),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Google Calendar could not create the event (status ${response.status})`);
  let created = await response.json();
  // Google usually adds the Meet link straight away; if it is still being set up, check again briefly.
  for (let attempt = 0; attempt < 3 && !meetLinkOf(created) && created.id; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const again = await fetch(`${eventsUrl(g)}/${encodeURIComponent(created.id)}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000) });
    if (again.ok) created = await again.json();
  }
  return { id: created.id || "", meetLink: meetLinkOf(created), calendarLink: /^https:\/\/www\.google\.com\/calendar\//.test(created.htmlLink || "") ? created.htmlLink : "" };
}

/* ---------- Emails ---------- */

function whenLines(start, visitorZone, cfg) {
  const lines = [formatSlot(start, visitorZone)];
  if (visitorZone !== cfg.timeZone) lines.push(formatSlot(start, cfg.timeZone));
  return lines;
}

// Fixed wording plus the server-formatted time and Google's Meet link: nothing the visitor typed is included.
function visitorEmail({ mode, start, visitorZone, meetLink, cfg, replyTo }) {
  const when = whenLines(start, visitorZone, cfg);
  const agenda = [
    "On the call we will:",
    "- understand what is driving the requirement, such as a customer, a tender or a regulator",
    "- look at where you are today and what you already have in place",
    "- suggest a sensible first step and what it would involve",
  ];
  const closing = [
    "",
    `While you wait, our free guides explain ISO/IEC 27001, ISO/IEC 42001 and ISO/IEC 27701 step by step: ${SITE}/resources.html`,
    "",
    "If you did not book a call with CIASecured, you can ignore this email.",
    "",
    "CIASecured",
    SITE,
  ];
  if (mode === "meet") {
    return {
      subject: "Your call with CIASecured is booked",
      text: [
        "Hello,",
        "",
        "Your free introductory call with CIASecured is booked.",
        "",
        ...when.map((line, i) => `${i ? "      " : "When: "}${line}`),
        `Join:  ${meetLink || "Google Meet (the link is in your calendar invitation)"}`,
        "",
        "A calendar invitation with the same Google Meet link is on its way from Google Calendar. Accept it to add the call to your calendar.",
        "",
        ...agenda,
        "",
        "There is nothing to prepare, but if you have a customer questionnaire or a list of requirements, have it to hand.",
        "",
        `Need to change the time? Reply to this email or write to ${replyTo} and we will find another slot.`,
        ...closing,
      ].join("\n"),
    };
  }
  return {
    subject: "We have received your call request - CIASecured",
    text: [
      "Hello,",
      "",
      "Thank you for booking a call with CIASecured. We have received your request for:",
      "",
      ...when.map((line) => `  ${line}`),
      "",
      "We will confirm by email and send you a Google Meet link for the call. If that time no longer works for us, we will suggest the nearest alternatives.",
      "",
      ...agenda,
      "",
      `Need to change the time? Reply to this email or write to ${replyTo}.`,
      ...closing,
    ].join("\n"),
  };
}

function teamEmail({ mode, start, visitorZone, cfg, details, booked, googleProblem }) {
  const { first, last, email, company, topic, info } = details;
  const heading = mode === "meet"
    ? "A call has been booked through the website. It is in the Google Calendar and the visitor has been sent the invitation."
    : googleProblem
      ? "A call was requested through the website, but Google Calendar could not be used, so no invitation has been sent. Please send a Google Meet invitation for this time, or reply to suggest another."
      : "A call was requested through the website. Please send a Google Meet invitation for this time, or reply to suggest another.";
  return {
    subject: `${mode === "meet" ? "New call booked" : "Call request"}: ${company}, ${formatSlot(start, cfg.timeZone)}`,
    text: [
      heading,
      "",
      `When: ${formatSlot(start, cfg.timeZone)}`,
      ...(visitorZone !== cfg.timeZone ? [`      ${formatSlot(start, visitorZone)} for them`] : []),
      ...(booked?.meetLink ? [`Google Meet: ${booked.meetLink}`] : []),
      ...(booked?.calendarLink ? [`Calendar event: ${booked.calendarLink}`] : []),
      "",
      `Name: ${first} ${last}`,
      `Email: ${email}`,
      `Organisation: ${company}`,
      ...(topic ? [`Needs help with: ${topic}`] : []),
      "",
      "What they want to talk about:",
      info || "(Not provided)",
      ...(googleProblem ? ["", `Google Calendar problem: ${googleProblem}`] : []),
    ].join("\n"),
  };
}

/* ---------- Handlers ---------- */

async function availability(res) {
  const cfg = settings();
  let slots = candidateSlots(Date.now(), cfg, await bankHolidays(cfg));
  let mode = "request";
  const g = googleConfig();
  if (g && slots.length) {
    try {
      const token = await googleToken(g);
      const busy = await busyTimes(g, token, slots[0], slots[slots.length - 1] + SLOT_MS, cfg);
      slots = slots.filter((s) => !overlaps(s, busy));
      mode = "meet";
    } catch (error) {
      console.error("Could not read Google Calendar availability; offering times as requests.", error instanceof Error ? error.message : "Unknown error");
    }
  }
  return respond(res, 200, { mode, timeZone: cfg.timeZone, slotMinutes: SLOT_MINUTES, slots: slots.map((s) => new Date(s).toISOString()) });
}

async function book(req, res) {
  if (rejectRequest(req, res)) return;
  const body = parseBody(req, res);
  if (!body) return;
  if (typeof body.website === "string" && body.website.trim()) {
    return respond(res, 202, { ok: true, mode: "request" });
  }

  const first = clean(body.first, 80);
  const last = clean(body.last, 80);
  const email = clean(body.email, 254);
  const company = clean(body.company, 120);
  const topic = clean(body.topic || "", 80);
  const info = clean(body.info || "", 1000, true);
  if ([first, last, email, company, topic, info].includes(null)) {
    return respond(res, 400, { error: "One or more fields are too long or contain invalid characters. Please check them and try again." });
  }
  if (!first || !last || !company || !validEmail(email)) {
    return respond(res, 400, { error: "Enter your first name, last name, a valid email address and organisation." });
  }
  if (topic && !TOPICS.has(topic)) {
    return respond(res, 400, { error: "Choose a topic from the list or leave it blank." });
  }

  const cfg = settings();
  const visitorZone = validTimeZone(body.timeZone) ? body.timeZone : cfg.timeZone;
  const start = typeof body.start === "string" ? Date.parse(body.start) : NaN;
  const offered = Number.isFinite(start) && candidateSlots(Date.now(), cfg, await bankHolidays(cfg)).includes(start);
  if (!offered) {
    return respond(res, 409, { error: "That time is no longer available. Please choose another time." });
  }

  const mail = mailConfig();
  if (mail.error) {
    if (mail.error === "invalid") console.error("Booking email delivery is misconfigured: sender or recipient address is invalid.");
    return respond(res, 503, { error: `Booking is temporarily unavailable. Please email ${CONTACT_EMAIL}.` });
  }

  let mode = "request";
  let booked = null;
  let googleProblem = "";
  const g = googleConfig();
  if (g) {
    try {
      const token = await googleToken(g);
      const busy = await busyTimes(g, token, start, start + SLOT_MS, cfg);
      if (overlaps(start, busy)) {
        return respond(res, 409, { error: "Someone has just booked that time. Please choose another time." });
      }
      booked = await createEvent(g, token, { start, email, topic, cfg });
      mode = "meet";
    } catch (error) {
      googleProblem = error instanceof Error ? error.message : "Unknown error";
      console.error("Google Calendar booking failed; sending the booking as a request.", googleProblem);
    }
  }

  const details = { first, last, email, company, topic, info };
  try {
    const team = teamEmail({ mode, start, visitorZone, cfg, details, booked, googleProblem });
    const delivery = await send(mail, mail.to, buildMessage({ from: mail.from, to: mail.to, replyTo: email, subject: team.subject, text: team.text }));
    if (!delivery.ok) throw new Error(`relay status ${delivery.status}`);
  } catch (error) {
    console.error("Booking notification email failed.", error instanceof Error ? error.message : "Unknown error");
    // A request that only exists as this email must not be confirmed if the email did not go.
    if (mode !== "meet") {
      return respond(res, 502, { error: "We couldn't send your booking just now. Please try again or email us directly." });
    }
  }

  let confirmationSent = false;
  try {
    const note = visitorEmail({ mode, start, visitorZone, meetLink: booked?.meetLink, cfg, replyTo: mail.to });
    const message = buildMessage({ from: mail.from, fromName: "CIASecured", to: email, replyTo: mail.to, subject: note.subject, text: note.text, extraHeaders: ["Auto-Submitted: auto-replied"] });
    const delivery = await send(mail, email, message);
    confirmationSent = delivery.ok;
    if (!delivery.ok) console.error("Booking confirmation was rejected by the mail relay.", { status: delivery.status });
  } catch (error) {
    console.error("Booking confirmation request failed.", error instanceof Error ? error.message : "Unknown error");
  }

  return respond(res, 200, {
    ok: true,
    mode,
    start: new Date(start).toISOString(),
    end: new Date(start + SLOT_MS).toISOString(),
    meetLink: booked?.meetLink || "",
    confirmationSent,
  });
}

module.exports = async function booking(req, res) {
  if (req.method === "GET") return availability(res);
  if (req.method === "POST") return book(req, res);
  res.setHeader("Allow", "GET, POST");
  return respond(res, 405, { error: "Use GET to see times or POST to book." });
};
module.exports.zonedToUtc = zonedToUtc;
module.exports.candidateSlots = candidateSlots;
module.exports.settings = settings;
module.exports.formatSlot = formatSlot;
