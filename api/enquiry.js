"use strict";

const { CONTACT_EMAIL, TOPICS, respond, rejectRequest, parseBody, clean, validEmail, buildMessage, mailConfig, send } = require("./_mail");

const PARTNERSHIPS = new Set([
  "Managed service provider",
  "Technology partner",
  "Independent assurance professional",
  "Other collaboration",
]);
const SUBJECTS = {
  contact: "New CIASecured website enquiry",
  pricing: "New CIASecured proposal enquiry",
  partnership: "New CIASecured partnership enquiry",
};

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
    "If you would rather talk it through, you can book a free 30-minute call at https://ciasecuredgrc.com/book-a-call.html",
    "",
    "If you did not send an enquiry through our website, you can ignore this email.",
    "",
    "CIASecured",
    "https://ciasecuredgrc.com",
  ].join("\n");
}

module.exports = async function enquiry(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, { error: "Use POST to send an enquiry." });
  }
  if (rejectRequest(req, res)) return;
  const body = parseBody(req, res);
  if (!body) return;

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

  const mail = mailConfig();
  if (mail.error) {
    if (mail.error === "invalid") console.error("Enquiry email delivery is misconfigured: sender or recipient address is invalid.");
    return respond(res, 503, { error: `Enquiries are temporarily unavailable. Please email ${CONTACT_EMAIL}.` });
  }
  const { from, to } = mail;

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
    const delivery = await send(mail, to, message);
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
    const delivery = await send(mail, email, message);
    confirmationSent = delivery.ok;
    if (!delivery.ok) console.error("Enquiry acknowledgement was rejected by the mail relay.", { status: delivery.status });
  } catch (error) {
    console.error("Enquiry acknowledgement request failed.", error instanceof Error ? error.message : "Unknown error");
  }

  return respond(res, 200, { ok: true, confirmationSent });
};
