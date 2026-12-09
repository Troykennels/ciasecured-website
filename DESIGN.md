# Design notes (redesign of 24 November 2026)

Why: a visitor described the previous site as "all AI". It used the common
template look: navy with mint and lavender pastel bands, capitalised labels
above every heading, centred two-line slogans, 01/02/03 numbered cards, stock
server photographs and abstract copy.

What replaced it:

- Colour: warm paper (#f6f3ed), near-black ink (#16181b) and one vermilion
  accent (#b8432b) used sparingly for marks, active states and focus. Dark ink
  is used for the workspace section and the closing band only.
- Type: IBM Plex Sans for everything, IBM Plex Mono only for real references
  (clause numbers, editions, stage labels). Moderate sizes, left-aligned
  headings, no forced line breaks, no capitalised labels.
- Layout: editorial rules and columns instead of cards and pastel bands.
  Headings sit left with a short note on the right.
- Content shows real things: the five stages from the delivery workspace
  (Scope, Assess, Treat, Document, Verify), a list of ISO/IEC 27001
  deliverables with clause numbers, the actual app screens (sample data),
  and the reasons people usually get in touch. No stock photos.
- Copy: plain British English, "we" and "you", specific nouns, no slogans.
  Limits are stated honestly (no certification, no legal advice, coverage per
  framework).
- Buttons: one primary action per section (solid ink), secondary actions as
  underlined text links. "Get in touch" is always top right; the WhatsApp
  button stays on every page.

Accessibility: skip link, keyboard dropdowns (arrow down opens, Escape
closes), tabs with arrow keys, native dialogs, visible focus, labelled
fields, reduced-motion support, no horizontal scrolling at 390px.

## Revision of 25 November 2026: colour and photography

The owner found the paper-and-ink version too plain ("not retentive, no
background colour, no tech pictures") and asked for no navy. Changes:

- Colour: deep forest green (#0f3b30, #0a2a22) for the header, hero, dark
  photo bands and footer; warm amber (#e0a23a) for primary buttons and
  highlights; ivory (#f8f5ee), stone (#efe9de) and white for light sections,
  so every section has its own background.
- Photography: the five original photos are back, plus eleven more
  (assets/photos, credits in assets/photos/CREDITS.md). The homepage hero is
  a slow cross-fading slideshow of the original three; every inner page has a
  photo header; services, reasons and partnerships use photo cards; the
  stages, frameworks and closing bands sit on darkened photos.
- Engagement: facts strip (23 frameworks, 5 stages, 1 shared workspace, UK
  based), hover lift on cards, gentle reveal as sections scroll in. Motion is
  off for visitors who ask for reduced motion, and nothing is ever hidden if
  the script fails (only sections below the screen are held back).

## Revision of 25 November 2026 (later): less "AI", calmer colour

The owner felt the forest-and-amber version looked AI-made again and asked
for a different front-page colour, visible tech background photos and less
flashy buttons. Changes:

- Graphite (#15191c) replaces green for the header, hero overlay, dark bands
  and footer. A matte green (#2f5b4f) is used only for buttons on light
  backgrounds, icons and small details; a soft sage (#9cc2b1) for details on
  dark backgrounds. Buttons on dark areas are plain white. No yellow/amber.
- Photos keep their natural colour: neutral dark shading only behind the
  text (evenly on phones). The homepage slideshow uses technology photos only
  (server racks, an engineer in a data centre, blue-lit hardware).
- Removed the template tells: small labels above headings, the big-number
  strip and the fade-in-on-scroll animation. Headings reworded plainly.

## Revision of 8 December 2026: modelled on tempoaudits.com

The owner still found the site "too AI" and asked for a homepage modelled on
tempoaudits.com that helps business owners (1) understand the value,
(2) trust the capability and (3) start a conversation, with enquiries sent
directly from the page.

- Colour: deep ink (#0f2230) for dark bands and the footer, one green
  (#0e7a5f) for buttons and highlights, a petrol blue (#155f73) alternating
  on cards, light mist (#eef3f1) sections. White header.
- Type: Archivo 800 for headings (bold, short, Tempo-like), IBM Plex Sans
  for text.
- Homepage order, following Tempo: three-line hero ("Scope it. Fix it.
  Prove it.") with two buttons and three plain trust facts; a scrolling
  strip of frameworks where Tempo has client logos; a value block beside a
  real product screen; "Sound familiar?" cards with typical situations and
  where we start (in place of testimonials, which we cannot back up);
  services on dark; three values; the shared workspace; "Why businesses
  trust CIASecured" tabs; the five stages as a timeline; framework guide
  cards; FAQ; "Start a conversation" with the enquiry form.
- Header: "Book a call" and "Get a proposal" on every page; both open the
  enquiry form with the request pre-filled.
- Inner pages: light page headers instead of dark photo bands.
- No invented clients, logos, testimonials, case studies or figures.

## Revision of 9 December 2026: logo, resources, slides

Owner feedback: add the logo, put resources at the top, hide the client
login, remove the platform display, add a slide display, and use sharp
background photos without a colour wash ("the colour makes it look AI").

- Logo navy (#092a48) and teal (#008d93) now set the palette; buttons use a
  darker teal (#00737a) so white text meets contrast requirements.
- Homepage opens with a four-slide carousel: sharp 2560 px photos with no
  tint, text on a solid white panel. Pause, previous/next and dots; no
  autoplay for reduced-motion users; pauses on hover and focus.
- Resources is the first navigation item and the first section after the
  slides: guides to ISO/IEC 27001, 42001 and 27701 (structure, steps with
  clause references and outputs, techniques, certification, FAQ), plus
  implementation techniques and the certification process.
- No client sign-in links and no application screenshots anywhere.
- WhatsApp and phone removed; email is the only enquiry channel.
- The share image (assets/og-image.png) is now composed directly from the
  logo and the first slide photo; src/og.html is no longer used.
