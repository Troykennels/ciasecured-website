import assert from "node:assert/strict";
import crypto from "node:crypto";
import { afterEach, beforeEach, test } from "node:test";
import enquiry from "../api/enquiry.js";

const originalFetch = globalThis.fetch;
const originalEnv = {};
const envKeys = ["MAIL_RELAY_URL", "MAIL_RELAY_SECRET", "ENQUIRY_FROM_EMAIL", "ENQUIRY_TO_EMAIL"];

beforeEach(() => {
  for (const key of envKeys) {
    originalEnv[key] = process.env[key];
    delete process.env[key];
  }
  globalThis.fetch = async () => ({ ok: true, status: 200 });
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const key of envKeys) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

function invoke({ method = "POST", body, headers = {} } = {}) {
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(value) { this.body = JSON.parse(value); },
  };
  return enquiry({ method, body, headers }, res).then(() => res);
}

const validBody = {
  kind: "contact",
  first: "Ada",
  last: "Lovelace",
  email: "ada@example.com",
  company: "Example Ltd",
  interest: "ISO/IEC 27001",
  info: "A customer needs assurance.",
};

function configureEmail() {
  process.env.MAIL_RELAY_URL = "https://hub.ciasecuredgrc.com/api/mail_relay";
  process.env.MAIL_RELAY_SECRET = "test-secret";
  process.env.ENQUIRY_FROM_EMAIL = "client_support@ciasecuredgrc.com";
}

// The email inside a relay request, decoded: headers and the plain-text body.
function sent(options) {
  const payload = JSON.parse(options.body);
  const raw = Buffer.from(payload.message, "base64").toString("utf8");
  const [head, body] = raw.split("\r\n\r\n");
  const headers = Object.fromEntries(head.split("\r\n").map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 2)]));
  return { payload, headers, text: Buffer.from(body.replace(/\r\n/g, ""), "base64").toString("utf8") };
}

test("rejects methods other than POST", async () => {
  const response = await invoke({ method: "GET" });
  assert.equal(response.statusCode, 405);
  assert.equal(response.headers.Allow, "POST");
});

test("rejects a request from another origin", async () => {
  const response = await invoke({
    body: validBody,
    headers: { host: "ciasecuredgrc.com", origin: "https://attacker.example" },
  });
  assert.equal(response.statusCode, 403);
});

test("rejects missing and malformed required details", async () => {
  const response = await invoke({ body: { ...validBody, email: "not-an-email" } });
  assert.equal(response.statusCode, 400);
  assert.match(response.body.error, /valid email address/);
});

test("rejects an oversized request", async () => {
  const response = await invoke({ body: validBody, headers: { "content-length": "9000" } });
  assert.equal(response.statusCode, 413);
});

test("requires email delivery configuration and gives a direct alternative", async () => {
  const response = await invoke({ body: validBody });
  assert.equal(response.statusCode, 503);
  assert.match(response.body.error, /client_support@ciasecuredgrc\.com/);
});

test("sends a validated enquiry to the configured mailbox", async () => {
  configureEmail();
  let request;
  globalThis.fetch = async (url, options) => {
    request ??= { url, options };
    return { ok: true, status: 200 };
  };
  const response = await invoke({ body: validBody });
  const { payload, headers, text } = sent(request.options);
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, { ok: true, confirmationSent: true });
  assert.equal(request.url, "https://hub.ciasecuredgrc.com/api/mail_relay");
  assert.equal(payload.sender, "client_support@ciasecuredgrc.com");
  assert.deepEqual(payload.recipients, ["client_support@ciasecuredgrc.com"]);
  assert.equal(headers.From, "CIASecured website <client_support@ciasecuredgrc.com>");
  assert.equal(headers["Reply-To"], validBody.email);
  assert.equal(headers.Bcc, undefined);
  assert.match(text, /A customer needs assurance\./);
  assert.equal(headers.Subject, "New CIASecured website enquiry: Example Ltd");
  // Signed the way the relay checks it.
  const stamp = request.options.headers["X-Mail-Timestamp"];
  const expected = crypto.createHmac("sha256", "test-secret").update(`${stamp}.${request.options.body}`).digest("hex");
  assert.equal(request.options.headers["X-Mail-Signature"], expected);
  assert.ok(Math.abs(Date.now() / 1000 - Number(stamp)) < 5);
});

test("honours the configured enquiry recipient", async () => {
  configureEmail();
  process.env.ENQUIRY_TO_EMAIL = "sales@ciasecuredgrc.com";
  let sentMessage;
  globalThis.fetch = async (_url, options) => {
    sentMessage ??= sent(options);
    return { ok: true, status: 200 };
  };
  await invoke({ body: validBody });
  assert.deepEqual(sentMessage.payload.recipients, ["sales@ciasecuredgrc.com"]);
  assert.equal(sentMessage.headers.To, "sales@ciasecuredgrc.com");
});

test("does not deliver enquiries caught by the honeypot", async () => {
  configureEmail();
  let deliveries = 0;
  globalThis.fetch = async () => {
    deliveries += 1;
    return { ok: true, status: 200 };
  };
  const response = await invoke({ body: { ...validBody, website: "spam" } });
  assert.equal(response.statusCode, 202);
  assert.deepEqual(response.body, { ok: true });
  assert.equal(deliveries, 0);
});

test("rejects invalid partnership options", async () => {
  const response = await invoke({ body: { ...validBody, kind: "partnership", partnership: "Unknown" } });
  assert.equal(response.statusCode, 400);
});

test("reports provider failure without claiming successful delivery", async () => {
  configureEmail();
  globalThis.fetch = async () => ({ ok: false, status: 429 });
  const response = await invoke({ body: validBody });
  assert.equal(response.statusCode, 502);
  assert.equal(response.body.ok, undefined);
  assert.match(response.body.error, /try again or email us directly/);
});

test("rejects control characters in submitted fields", async () => {
  const response = await invoke({ body: { ...validBody, company: "Example\nBcc: attacker@example.com" } });
  assert.equal(response.statusCode, 400);
});

test("includes the chosen topic in the message", async () => {
  configureEmail();
  let sentMessage;
  globalThis.fetch = async (_url, options) => {
    sentMessage ??= sent(options);
    return { ok: true, status: 200 };
  };
  const response = await invoke({ body: { ...validBody, topic: "SOC 2" } });
  assert.equal(response.statusCode, 200);
  assert.match(sentMessage.text, /Needs help with: SOC 2/);
});

test("rejects a topic that is not offered in the form", async () => {
  const response = await invoke({ body: { ...validBody, topic: "Free audit" } });
  assert.equal(response.statusCode, 400);
});

test("ignores a phone number: email is the only reply channel", async () => {
  configureEmail();
  let sentMessage;
  globalThis.fetch = async (_url, options) => {
    sentMessage ??= sent(options);
    return { ok: true, status: 200 };
  };
  const response = await invoke({ body: { ...validBody, phone: "+44 7900 000000" } });
  assert.equal(response.statusCode, 200);
  assert.doesNotMatch(sentMessage.text, /7900/);
});

test("encodes a non-ASCII organisation name in the subject", async () => {
  configureEmail();
  let sentMessage;
  globalThis.fetch = async (_url, options) => {
    sentMessage ??= sent(options);
    return { ok: true, status: 200 };
  };
  await invoke({ body: { ...validBody, company: "Société Générale" } });
  assert.match(sentMessage.headers.Subject, /^=\?UTF-8\?B\?/);
  assert.match(sentMessage.text, /Organisation: Société Générale/);
});

test("emails the enquirer a fixed acknowledgement after the enquiry is delivered", async () => {
  configureEmail();
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return { ok: true, status: 200 };
  };
  const response = await invoke({ body: { ...validBody, company: "Evil Co http://phish.example", info: "Click http://phish.example" } });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, { ok: true, confirmationSent: true });
  assert.equal(calls.length, 2);
  const company = sent(calls[0].options);
  const ack = sent(calls[1].options);
  assert.deepEqual(company.payload.recipients, ["client_support@ciasecuredgrc.com"]);
  assert.equal(ack.payload.sender, "client_support@ciasecuredgrc.com");
  assert.deepEqual(ack.payload.recipients, [validBody.email]);
  assert.equal(ack.headers.To, validBody.email);
  assert.equal(ack.headers.From, "CIASecured <client_support@ciasecuredgrc.com>");
  assert.equal(ack.headers["Reply-To"], "client_support@ciasecuredgrc.com");
  assert.equal(ack.headers["Auto-Submitted"], "auto-replied");
  assert.equal(ack.headers.Subject, "We have received your enquiry - CIASecured");
  assert.match(ack.text, /confirms that we have received your enquiry/);
  // Nothing the visitor typed is echoed back to the address they entered.
  assert.doesNotMatch(ack.text, /phish|Evil|Ada|Lovelace/);
  const stamp = calls[1].options.headers["X-Mail-Timestamp"];
  const expected = crypto.createHmac("sha256", "test-secret").update(`${stamp}.${calls[1].options.body}`).digest("hex");
  assert.equal(calls[1].options.headers["X-Mail-Signature"], expected);
});

test("still confirms the enquiry when only the acknowledgement fails", async () => {
  configureEmail();
  let call = 0;
  globalThis.fetch = async () => {
    call += 1;
    if (call === 2) throw new Error("timeout");
    return { ok: true, status: 200 };
  };
  const response = await invoke({ body: validBody });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body, { ok: true, confirmationSent: false });
});

test("does not send an acknowledgement when the enquiry itself fails", async () => {
  configureEmail();
  let calls = 0;
  globalThis.fetch = async () => {
    calls += 1;
    return { ok: false, status: 500 };
  };
  const response = await invoke({ body: validBody });
  assert.equal(response.statusCode, 502);
  assert.equal(calls, 1);
});

test("accepts Cyber Essentials Plus as a topic", async () => {
  configureEmail();
  let sentMessage;
  globalThis.fetch = async (_url, options) => {
    sentMessage ??= sent(options);
    return { ok: true, status: 200 };
  };
  const response = await invoke({ body: { ...validBody, topic: "Cyber Essentials Plus" } });
  assert.equal(response.statusCode, 200);
  assert.match(sentMessage.text, /Needs help with: Cyber Essentials Plus/);
});
