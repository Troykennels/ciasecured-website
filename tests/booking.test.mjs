import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import booking from "../api/booking.js";

const { zonedToUtc, candidateSlots, formatSlot } = booking;
const originalFetch = globalThis.fetch;
const envKeys = ["MAIL_RELAY_URL", "MAIL_RELAY_SECRET", "ENQUIRY_FROM_EMAIL", "ENQUIRY_TO_EMAIL", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REFRESH_TOKEN", "GOOGLE_CALENDAR_ID", "BOOKING_TIMEZONE", "BOOKING_START_HOUR", "BOOKING_END_HOUR", "BOOKING_MIN_NOTICE_HOURS", "BOOKING_HORIZON_DAYS"];
const saved = {};
let calls;

const RELAY = "https://hub.ciasecuredgrc.com/api/mail_relay";

// A fake network: the relay, Google and GOV.UK. `google` lets a test change Google's answers.
function network(google = {}) {
  calls = [];
  globalThis.fetch = async (url, options = {}) => {
    const href = String(url);
    calls.push({ href, options });
    if (href === RELAY) return { ok: google.relayOk ?? true, status: google.relayOk === false ? 500 : 200 };
    if (href.startsWith("https://www.gov.uk/")) return { ok: false, status: 503 };
    if (href === "https://oauth2.googleapis.com/token") {
      if (google.tokenFails) return { ok: false, status: 400, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => ({ access_token: "access", expires_in: 3600 }) };
    }
    if (href.includes("/calendar/v3/calendars/") && (options.method || "GET") === "GET") {
      return { ok: true, status: 200, json: async () => ({ items: google.events || [] }) };
    }
    if (href.includes("/calendar/v3/calendars/") && options.method === "POST") {
      if (google.insertFails) return { ok: false, status: 500, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => ({ id: "evt1", hangoutLink: "https://meet.google.com/abc-defg-hij", htmlLink: "https://www.google.com/calendar/event?eid=1" }) };
    }
    throw new Error("Unexpected request " + href);
  };
}

beforeEach(() => {
  for (const key of envKeys) {
    saved[key] = process.env[key];
    delete process.env[key];
  }
  network();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const key of envKeys) {
    if (saved[key] === undefined) delete process.env[key];
    else process.env[key] = saved[key];
  }
});

function configureEmail() {
  process.env.MAIL_RELAY_URL = RELAY;
  process.env.MAIL_RELAY_SECRET = "test-secret";
  process.env.ENQUIRY_FROM_EMAIL = "client_support@ciasecuredgrc.com";
}
function configureGoogle() {
  process.env.GOOGLE_CLIENT_ID = "id";
  process.env.GOOGLE_CLIENT_SECRET = "secret";
  process.env.GOOGLE_REFRESH_TOKEN = "refresh";
}

function invoke({ method = "GET", body, headers = {} } = {}) {
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = JSON.parse(value); },
  };
  return booking({ method, body, headers }, res).then(() => res);
}

const mailsSent = () => calls.filter((c) => c.href === RELAY).map((c) => {
  const payload = JSON.parse(c.options.body);
  const raw = Buffer.from(payload.message, "base64").toString("utf8");
  const [head, body] = raw.split("\r\n\r\n");
  const headers = Object.fromEntries(head.split("\r\n").map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 2)]));
  return { recipients: payload.recipients, headers, text: Buffer.from(body.replace(/\r\n/g, ""), "base64").toString("utf8") };
});

const person = { first: "Ada", last: "Lovelace", email: "ada@example.com", company: "Example Ltd", topic: "ISO/IEC 27001", info: "Visit http://spam.example", timeZone: "Africa/Lagos" };

async function firstSlot() {
  const response = await invoke();
  return response.body.slots[0];
}

test("converts UK clock times across summer and winter time", () => {
  assert.equal(new Date(zonedToUtc(2026, 7, 15, 9 * 60, "Europe/London")).toISOString(), "2026-07-15T08:00:00.000Z");
  assert.equal(new Date(zonedToUtc(2026, 12, 15, 9 * 60, "Europe/London")).toISOString(), "2026-12-15T09:00:00.000Z");
  assert.equal(new Date(zonedToUtc(2026, 12, 15, 9 * 60, "Africa/Lagos")).toISOString(), "2026-12-15T08:00:00.000Z");
});

test("offers 30-minute slots in opening hours on weekdays only, after the notice period", () => {
  const now = Date.parse("2026-12-11T10:00:00Z"); // a Friday
  const cfg = { timeZone: "Europe/London", startMinute: 540, endMinute: 1020, noticeMs: 12 * 3600e3, horizonDays: 7 };
  const slots = candidateSlots(now, cfg, new Set(["2026-12-15"]));
  assert.equal(slots[0], Date.parse("2026-12-14T09:00:00Z")); // Monday 09:00, nothing at the weekend
  assert.equal(slots.filter((s) => new Date(s).toISOString().startsWith("2026-12-14")).length, 16);
  assert.ok(slots.every((s) => ![0, 6].includes(new Date(s).getUTCDay())));
  assert.ok(!slots.some((s) => new Date(s).toISOString().startsWith("2026-12-15")), "bank holiday skipped");
  assert.ok(slots.every((s) => s >= now + cfg.noticeMs));
});

test("formats a slot in the visitor's time zone", () => {
  assert.equal(formatSlot(Date.parse("2026-12-14T09:00:00Z"), "Europe/London"), "Monday, 14 December 2026, 09:00 to 09:30 (UK time)");
  assert.equal(formatSlot(Date.parse("2026-12-14T09:00:00Z"), "Africa/Lagos"), "Monday, 14 December 2026, 10:00 to 10:30 (Africa/Lagos)");
});

test("lists times as requests when Google Calendar is not connected", async () => {
  const response = await invoke();
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.mode, "request");
  assert.equal(response.body.slotMinutes, 30);
  assert.ok(response.body.slots.length > 50);
});

test("hides times that are busy in Google Calendar", async () => {
  configureGoogle();
  const all = (await invoke()).body.slots;
  const busyStart = all[2];
  network({ events: [{ start: { dateTime: busyStart }, end: { dateTime: new Date(Date.parse(busyStart) + 3600e3).toISOString() } }, { start: { dateTime: all[5] }, end: { dateTime: all[6] }, transparency: "transparent" }] });
  const response = await invoke();
  assert.equal(response.body.mode, "meet");
  assert.ok(!response.body.slots.includes(busyStart));
  assert.ok(!response.body.slots.includes(all[3]), "a one-hour event blocks two slots");
  assert.ok(response.body.slots.includes(all[5]), "events marked free do not block time");
});

test("falls back to requests when Google sign-in fails", async () => {
  configureGoogle();
  network({ tokenFails: true });
  const response = await invoke();
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.mode, "request");
});

test("rejects a time that is not offered", async () => {
  configureEmail();
  const response = await invoke({ method: "POST", body: { ...person, start: "2026-12-13T09:00:00Z" } });
  assert.equal(response.statusCode, 409);
});

test("rejects bad details and topics", async () => {
  configureEmail();
  const start = await firstSlot();
  assert.equal((await invoke({ method: "POST", body: { ...person, start, email: "nope" } })).statusCode, 400);
  assert.equal((await invoke({ method: "POST", body: { ...person, start, topic: "Free audit" } })).statusCode, 400);
  assert.equal((await invoke({ method: "POST", body: { ...person, start, company: "A\nBcc: x@y.z" } })).statusCode, 400);
});

test("rejects requests from another site", async () => {
  const response = await invoke({ method: "POST", body: person, headers: { host: "ciasecuredgrc.com", origin: "https://attacker.example" } });
  assert.equal(response.statusCode, 403);
});

test("books a Google Meet call and emails the team and the visitor", async () => {
  configureEmail();
  configureGoogle();
  const start = await firstSlot();
  network();
  const response = await invoke({ method: "POST", body: { ...person, start } });
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.mode, "meet");
  assert.equal(response.body.meetLink, "https://meet.google.com/abc-defg-hij");
  assert.equal(response.body.confirmationSent, true);

  const insert = calls.find((c) => c.options.method === "POST" && c.href.includes("/events"));
  assert.match(insert.href, /conferenceDataVersion=1/);
  assert.match(insert.href, /sendUpdates=all/);
  const event = JSON.parse(insert.options.body);
  assert.equal(event.conferenceData.createRequest.conferenceSolutionKey.type, "hangoutsMeet");
  assert.deepEqual(event.attendees, [{ email: "ada@example.com" }]);
  assert.equal(event.start.dateTime, start);
  // Nothing the visitor typed goes into Google's invitation.
  assert.doesNotMatch(JSON.stringify(event), /spam|Ada|Lovelace|Example Ltd/);

  const [team, visitor] = mailsSent();
  assert.deepEqual(team.recipients, ["client_support@ciasecuredgrc.com"]);
  assert.equal(team.headers["Reply-To"], "ada@example.com");
  assert.match(team.text, /Organisation: Example Ltd/);
  assert.match(team.text, /https:\/\/meet\.google\.com\/abc-defg-hij/);
  assert.deepEqual(visitor.recipients, ["ada@example.com"]);
  assert.equal(visitor.headers.Subject, "Your call with CIASecured is booked");
  assert.match(visitor.text, /https:\/\/meet\.google\.com\/abc-defg-hij/);
  assert.match(visitor.text, /Africa\/Lagos/);
  assert.match(visitor.text, /UK time/);
  assert.doesNotMatch(visitor.text, /spam|Ada|Lovelace|Example Ltd/);
});

test("refuses a slot that was taken a moment ago", async () => {
  configureEmail();
  configureGoogle();
  const start = await firstSlot();
  network({ events: [{ start: { dateTime: start }, end: { dateTime: new Date(Date.parse(start) + 1800e3).toISOString() } }] });
  const response = await invoke({ method: "POST", body: { ...person, start } });
  assert.equal(response.statusCode, 409);
  assert.equal(mailsSent().length, 0);
});

test("sends a request to the team when Google is not connected", async () => {
  configureEmail();
  const start = await firstSlot();
  network();
  const response = await invoke({ method: "POST", body: { ...person, start } });
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.mode, "request");
  const [team, visitor] = mailsSent();
  assert.match(team.headers.Subject, /^Call request: Example Ltd/);
  assert.match(team.text, /Please send a Google Meet invitation/);
  assert.equal(visitor.headers.Subject, "We have received your call request - CIASecured");
});

test("still takes the booking as a request when Google fails to create the event", async () => {
  configureEmail();
  configureGoogle();
  const start = await firstSlot();
  network({ insertFails: true });
  const response = await invoke({ method: "POST", body: { ...person, start } });
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.mode, "request");
  assert.match(mailsSent()[0].text, /Google Calendar problem/);
});

test("does not confirm a request if the team email fails", async () => {
  configureEmail();
  const start = await firstSlot();
  network({ relayOk: false });
  const response = await invoke({ method: "POST", body: { ...person, start } });
  assert.equal(response.statusCode, 502);
});

test("needs email delivery to take bookings", async () => {
  const start = await firstSlot();
  const response = await invoke({ method: "POST", body: { ...person, start } });
  assert.equal(response.statusCode, 503);
  assert.match(response.body.error, /client_support@ciasecuredgrc\.com/);
});

test("quietly drops submissions caught by the honeypot", async () => {
  configureEmail();
  const response = await invoke({ method: "POST", body: { ...person, website: "spam" } });
  assert.equal(response.statusCode, 202);
  assert.equal(calls.filter((c) => c.href === RELAY).length, 0);
});
