"use strict";

const crypto = require("node:crypto");

const CONTACT_EMAIL = "client_support@ciasecuredgrc.com";
const MAX_BODY_BYTES = 8192;
const PARTNERSHIPS = new Set([
  "Managed service provider",
  "Technology partner",
  "Independent assurance professional",
  "Other collaboration",
]);
// Must match TOPICS in src/build.mjs.
const TOPICS = new Set([
  "ISO/IEC 27001",
  "ISO/IEC 42001",
  "ISO/IEC 27701",
  "SOC 2",
  "GDPR or UK GDPR",
  "Supplier (third-party) risk",
  "Another framework",
  "Not sure yet",
]);
const SUBJECTS = {
  contact: "New CIASecured website enquiry",
  pricing: "New CIASecured proposal enquiry",
  partnership: "New CIASecured partnership enquiry",
};

function respond(res, status, body) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.statusCode = status;
  res.end(JSON.stringify(body));
}

function readBody(req) {
  if (typeof req.body === "string" || Buffer.isBuffer(req.body)) {
    return JSON.parse(req.body.toString("utf8"));
  }
  return req.body;
}

function clean(value, maxLength, allowNewlines = false) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  const controls = allowNewlines ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/ : /[\u0000-\u001f\u007f]/;
  if (text.length > maxLength || controls.test(text)) return null;
  return text;
}

// RFC 2047 encoding for a header that may hold non-ASCII text (the organisation name in the subject).
function encodeHeader(text) {
  return /^[\x20-\x7e]*$/.test(text) ? text : `=?UTF-8?B?${Buffer.from(text, "utf8").toString("base64")}?=`;
}

// A plain-text email in the format the CIASecured mail relay (hub.ciasecuredgrc.com/api/mail_relay) accepts.
function buildMessage({ from, fromName = "CIASecured website", to, replyTo, subject, text, extraHeaders = [] }) {
  const body = Buffer.from(text, "utf8").toString("base64").replace(/.{76}/g, "$&\r\n");
  return [
    `From: ${fromName} <${from}>`,
    `To: ${to}`,
    `Reply-To: ${replyTo}`,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`,
    `Message-ID: <${crypto.randomUUID()}@ciasecuredgrc.com>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    ...extraHeaders,
    "",
    body,
    "",
  ].join("\r\n");
}

// Signed like the CIASecured app does: HMAC-SHA256 over "<timestamp>.<body>" with the shared relay secret.
function relayRequest(secret, payload) {
  const body = JSON.stringify(payload);
  const stamp = String(Math.floor(Date.now() / 1000));
  const signature = crypto.createHmac("sha256", secret).update(`${stamp}.${body}`).digest("hex");
  return {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Mail-Timestamp": stamp, "X-Mail-Signature": signature },
    body,
  };
}

// The acknowledgement sent to the person who enquired. Its wording is fixed: nothing typed into the form is
// echoed back, so the form cannot be used to send someone else's words to an address of their choosing.
function acknowledgement(replyTo) {
  return [
    "Hello,",
    "",
    "Thank you for contacting CIASecured. This email confirms that we have received your enquiry.",
    "",
    "A member of our team will read it and reply to this email address, usually with a few questions about your scope and timing.",
    "",
    `If you want to add anything in the meantime, reply to this email or write to ${replyTo}.`,
    "",
    "If you did not send an enquiry through our website, you can ignore this email.",
    "",
    "CIASecured",
    "https://ciasecuredgrc.com",
  ].join("\n");
}

function relay(relayUrl, secret, from, recipient, message) {
  return fetch(relayUrl, {
    ...relayRequest(secret, { sender: from, recipients: [recipient], message: Buffer.from(message, "utf8").toString("base64") }),
    signal: AbortSignal.timeout(15000),
  });
}

function validEmail(value) {
  return value.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);
}

module.exports = async function enquiry(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, { error: "Use POST to send an enquiry." });
  }

  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return respond(res, 413, { error: "Your message is too long. Please shorten it and try again." });
  }

  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) {
        return respond(res, 403, { error: "This enquiry could not be accepted. Please reload the page and try again." });
      }
    } catch {
      return respond(res, 403, { error: "This enquiry could not be accepted. Please reload the page and try again." });
    }
  }

  let body;
  try {
    body = readBody(req);
  } catch {
    return respond(res, 400, { error: "We couldn't read the form. Please check the details and try again." });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return respond(res, 400, { error: "Please complete the form and try again." });
  }
  if (Buffer.byteLength(JSON.stringify(body), "utf8") > MAX_BODY_BYTES) {
    return respond(res, 413, { error: "Your message is too long. Please shorten it and try again." });
  }

  if (typeof body.website === "string" && body.website.trim()) {
    return respond(res, 202, { ok: true });
  }

  const kind = body.kind;
  if (!Object.hasOwn(SUBJECTS, kind)) {
    return respond(res, 400, { error: "Please refresh the page and try again." });
  }

  const first = clean(body.first, 80);
  const last = clean(body.last, 80);
  const email = clean(body.email, 254);
  const company = clean(body.company, 120);
  const interest = clean(body.interest || "", 200);
  const info = clean(body.info || "", 2000, true);
  const partnership = clean(body.partnership || "", 80);
  const topic = clean(body.topic || "", 80);

  if ([first, last, email, company, interest, info, partnership, topic].includes(null)) {
    return respond(res, 400, { error: "One or more fields are too long or contain invalid characters. Please check them and try again." });
  }
  if (!first || !last || !company || !validEmail(email)) {
    return respond(res, 400, { error: "Enter your first name, last name, a valid email address and organisation." });
  }
  if (topic && !TOPICS.has(topic)) {
    return respond(res, 400, { error: "Choose a topic from the list or leave it blank." });
  }
  if (kind === "partnership" && partnership && !PARTNERSHIPS.has(partnership)) {
    return respond(res, 400, { error: "Choose a valid partnership area or leave it blank." });
  }

  const relayUrl = process.env.MAIL_RELAY_URL;
  const secret = process.env.MAIL_RELAY_SECRET;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  const to = process.env.ENQUIRY_TO_EMAIL || CONTACT_EMAIL;
  if (!relayUrl || !secret || !from) {
    return respond(res, 503, { error: `Enquiries are temporarily unavailable. Please email ${CONTACT_EMAIL}.` });
  }
  if (!validEmail(from) || !validEmail(to) || !relayUrl.startsWith("https://")) {
    console.error("Enquiry email delivery is misconfigured: sender or recipient address is invalid.");
    return respond(res, 503, { error: `Enquiries are temporarily unavailable. Please email ${CONTACT_EMAIL}.` });
  }

  const lines = [
    `Name: ${first} ${last}`,
    `Email: ${email}`,
    `Organisation: ${company}`,
    ...(topic ? [`Needs help with: ${topic}`] : []),
    ...(interest ? [`Interested in: ${interest}`] : []),
    ...(partnership ? [`Partnership area: ${partnership}`] : []),
    "",
    "What they are working on:",
    info || "(Not provided)",
  ];

  try {
    const message = buildMessage({ from, to, replyTo: email, subject: `${SUBJECTS[kind]}: ${company}`, text: lines.join("\n") });
    const delivery = await relay(relayUrl, secret, from, to, message);
    if (!delivery.ok) {
      console.error("Enquiry email relay rejected a message.", { status: delivery.status });
      return respond(res, 502, { error: "We couldn't send your enquiry just now. Please try again or email us directly." });
    }
  } catch (error) {
    console.error("Enquiry email relay request failed.", error instanceof Error ? error.message : "Unknown error");
    return respond(res, 502, { error: "We couldn't send your enquiry just now. Please try again or email us directly." });
  }

  // The enquiry has reached CIASecured, so a failed acknowledgement is logged rather than reported as a failure.
  let confirmationSent = false;
  try {
    const message = buildMessage({
      from,
      fromName: "CIASecured",
      to: email,
      replyTo: to,
      subject: "We have received your enquiry - CIASecured",
      text: acknowledgement(to),
      extraHeaders: ["Auto-Submitted: auto-replied"],
    });
    const delivery = await relay(relayUrl, secret, from, email, message);
    confirmationSent = delivery.ok;
    if (!delivery.ok) console.error("Enquiry acknowledgement was rejected by the mail relay.", { status: delivery.status });
  } catch (error) {
    console.error("Enquiry acknowledgement request failed.", error instanceof Error ? error.message : "Unknown error");
  }

  return respond(res, 200, { ok: true, confirmationSent });
};
