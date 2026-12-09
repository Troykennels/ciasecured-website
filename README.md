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
- `src/frameworks.data.json` holds the 23 frameworks from the app library:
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
