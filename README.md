# CIASecured company website

Live at https://ciasecuredgrc.com (Vercel project `ciasecured-website`).
A static site: plain HTML, one stylesheet (`site.css`) and one script (`site.js`).
No third-party scripts, analytics or external fonts.

## Editing

The 40 pages are generated. Do not edit the `.html` files by hand; change the
source and rebuild:

    node src/build.mjs

- `src/content.mjs` holds the copy: services, the five delivery stages,
  framework descriptions, coverage wording and FAQs.
- `src/build.mjs` holds the shared header, footer and the page templates, and
  writes every page plus `assets/site-index.json` (site search).
- `src/frameworks.data.json` holds the 23 frameworks from the app library:
  names, editions, groups, coverage type, opening questions and related links.

File names are unchanged from the previous site, so existing links still work.
`vercel.json` forwards /business-hub to https://hub.ciasecuredgrc.com.

## Facts the site relies on

Contact: famojuroadeyemi@gmail.com, WhatsApp +44 7900 046798.
Client workspace: https://hub.ciasecuredgrc.com/.
Enquiry forms prepare an email or WhatsApp draft the visitor sends; nothing is
submitted to or stored by the website. App screenshots use sample data only
(see assets/APP-SCREENSHOTS.md). Photographs: Pexels licence (assets/photos/CREDITS.md).
Fonts: IBM Plex, OFL (assets/FONT-CREDITS.md).
Do not add client names, testimonials or figures that cannot be backed up.
