# CIASecured company website

Live at https://ciasecuredgrc.com (Vercel project `ciasecured-website`).
A static site: plain HTML, one stylesheet (`site.css`) and one script (`site.js`).
No third-party scripts, analytics or external fonts.

## Editing

The 40 pages are generated. Do not edit the `.html` files by hand; change the
source and rebuild:

    node src/build.mjs

- `src/resources.mjs` holds the educational resources: the ISO/IEC 27001, 42001
  and 27701 guides, implementation techniques and the certification process.
- `src/content.mjs` holds the copy: services, the five delivery stages,
  framework descriptions, coverage wording and FAQs.
- `src/build.mjs` holds the shared header, footer and the page templates, and
  writes every page plus `assets/site-index.json` (site search).
- `src/frameworks.data.json` holds the 24 frameworks (23 from the app library, plus Cyber Essentials Plus, which is website-only for now):
  names, editions, groups, coverage type, opening questions and related links.

File names are unchanged from the previous site, so existing links still work.
`vercel.json` forwards /business-hub to https://hub.ciasecuredgrc.com.

## Enquiry delivery

Enquiry forms submit to the Vercel function at `/api/enquiry` and confirm only
after the mail server accepts the message. The function sends through the
Business Hub's signed mail relay (https://hub.ciasecuredgrc.com/api/mail_relay),
which uses the Spacemail account for ciasecuredgrc.com. Set `MAIL_RELAY_URL`,
`MAIL_RELAY_SECRET` (the same value as the Hub project) and `ENQUIRY_FROM_EMAIL`
(the Hub's sender address; the relay refuses any other) in the Vercel project
settings. `ENQUIRY_TO_EMAIL` is optional and defaults to the public contact
address below. Never put these values in client-side files.

The person who enquired also gets a short confirmation email with fixed wording
(nothing they typed is echoed back).

## Book a call

`book-a-call.html` (with `booking.js`) shows a calendar of free 30-minute slots
and books one through `/api/booking` (`api/booking.js`). Opening hours are
09:00 to 17:00 UK time, Monday to Friday, excluding UK bank holidays, from 12
hours ahead up to 4 weeks ahead. Optional overrides: `BOOKING_TIMEZONE`,
`BOOKING_START_HOUR`, `BOOKING_END_HOUR`, `BOOKING_MIN_NOTICE_HOURS`,
`BOOKING_HORIZON_DAYS`.

The function works in two modes:

- **Google Calendar connected** (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
  `GOOGLE_REFRESH_TOKEN`, optional `GOOGLE_CALENDAR_ID`, default `primary`):
  times already busy in the calendar are hidden, a booking creates an event with
  a Google Meet link, Google emails the visitor the invitation, and the page and
  confirmation email show the Meet link.
- **Not connected, or Google unreachable**: the booking is emailed to the team
  as a request, and the visitor is told a Meet invitation will follow.

The team always gets an email with the details; the visitor always gets a
confirmation email. Only fixed text, the time and the Meet link go to the
visitor's address.

To connect Google Calendar (once):

1. In Google Cloud Console (the project used by the Business Hub is fine),
   enable the **Google Calendar API**.
2. Under **APIs & Services > Credentials**, create an **OAuth client ID** of type
   **Desktop app**.
3. On the **OAuth consent screen**, set the publishing status to **In
   production**. In "Testing", Google expires the connection after 7 days. You may
   see "Google hasn't verified this app" when signing in: choose **Advanced**
   and continue; only the company account signs in.
4. From this folder run
   `node scripts/connect-google-calendar.mjs --client-id <id> --client-secret <secret>`
   and sign in with the Google account whose calendar should hold the calls.
   The script saves the three values to Vercel (Production).
5. Redeploy: `npx vercel@latest deploy --prod --yes`.

## Facts the site relies on

Contact: client_support@ciasecuredgrc.com. Email is the only enquiry channel:
no WhatsApp or phone number is published, and the form does not ask for one.
The client workspace (hub.ciasecuredgrc.com) is not linked or shown on the website.
Enquiry forms send submissions to CIASecured by email; the
website does not keep a separate database copy. No platform screenshots are shown; assets/app-*.jpg are kept but not deployed.
Logo: assets/logo.png (white version assets/logo-white.png, icons assets/favicon.png
and assets/apple-touch-icon.png), cut from the owner's logo file.
Photographs: Pexels licence (assets/photos/CREDITS.md).
Fonts: IBM Plex, OFL (assets/FONT-CREDITS.md).
Do not add client names, testimonials or figures that cannot be backed up.
