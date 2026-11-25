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
