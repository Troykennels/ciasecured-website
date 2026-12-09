"use strict";

// Shared by api/enquiry.js and api/booking.js: request checks, field cleaning and sending email
// through the CIASecured mail relay. Files starting with "_" are not exposed as routes by Vercel.
const crypto = require("node:crypto");

const CONTACT_EMAIL = "client_support@ciasecuredgrc.com";
const MAX_BODY_BYTES = 8192;
// Topics offered in the enquiry and booking forms. Must match TOPICS in src/build.mjs.
const TOPICS = new Set([
  "ISO/IEC 27001",
  "ISO/IEC 42001",
  "ISO/IEC 27701",
  "Cyber Essentials Plus",
  "SOC 2",
  "GDPR or UK GDPR",
  "Supplier (third-party) risk",
  "Another framework",
  "Not sure yet",
]);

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

// Rejects oversized bodies and requests posted from another site. Returns true when it has already responded.
function rejectRequest(req, res) {
  const contentLength = Number(req.headers["content-length"] || 0);
  if (contentLength > MAX_BODY_BYTES) {
    respond(res, 413, { error: "Your message is too long. Please shorten it and try again." });
    return true;
  }
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    let sameHost = false;
    try {
      sameHost = new URL(origin).host === host;
    } catch {
      sameHost = false;
    }
    if (!sameHost) {
      respond(res, 403, { error: "This request could not be accepted. Please reload the page and try again." });
      return true;
    }
  }
  return false;
}

// Parses the JSON body. Returns the object, or null after responding with an error.
function parseBody(req, res) {
  let body;
  try {
    body = readBody(req);
  } catch {
    respond(res, 400, { error: "We couldn't read the form. Please check the details and try again." });
    return null;
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    respond(res, 400, { error: "Please complete the form and try again." });
    return null;
  }
  if (Buffer.byteLength(JSON.stringify(body), "utf8") > MAX_BODY_BYTES) {
    respond(res, 413, { error: "Your message is too long. Please shorten it and try again." });
    return null;
  }
  return body;
}

function clean(value, maxLength, allowNewlines = false) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  const controls = allowNewlines ? /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/ : /[\u0000-\u001f\u007f]/;
  if (text.length > maxLength || controls.test(text)) return null;
  return text;
}

function validEmail(value) {
  return value.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);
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

// The relay settings, or null with a reason when email delivery is not set up.
function mailConfig() {
  const relayUrl = process.env.MAIL_RELAY_URL;
  const secret = process.env.MAIL_RELAY_SECRET;
  const from = process.env.ENQUIRY_FROM_EMAIL;
  const to = process.env.ENQUIRY_TO_EMAIL || CONTACT_EMAIL;
  if (!relayUrl || !secret || !from) return { error: "missing" };
  if (!validEmail(from) || !validEmail(to) || !relayUrl.startsWith("https://")) return { error: "invalid" };
  return { relayUrl, secret, from, to };
}

function send(config, recipient, message) {
  return fetch(config.relayUrl, {
    ...relayRequest(config.secret, { sender: config.from, recipients: [recipient], message: Buffer.from(message, "utf8").toString("base64") }),
    signal: AbortSignal.timeout(15000),
  });
}

module.exports = {
  CONTACT_EMAIL,
  TOPICS,
  MAX_BODY_BYTES,
  respond,
  rejectRequest,
  parseBody,
  clean,
  validEmail,
  buildMessage,
  mailConfig,
  send,
};
