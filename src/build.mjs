// Builds every page of the CIASecured website from this folder.
// Usage (from the website root):  node src/build.mjs
// Output: the .html pages in the website root (same file names as before, so
// no URL changes), assets/site-index.json (site search), sitemap.xml and robots.txt.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, STAGES, SERVICES, FRAMEWORK_COPY, COVERAGE, HOME_FAQ, PRICING_FAQ, NOT_INCLUDED } from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FW = JSON.parse(readFileSync(join(ROOT, 'src', 'frameworks.data.json'), 'utf8'));
const GROUPS = ['Security', 'Privacy', 'Management systems'];

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const interestHref = (text) => `contact.html#interest=${encodeURIComponent(text)}`;
const fwByHref = (href) => FW.find((f) => f.href === href);
const SHORT_EDITION = { 'nist-ssdf-1.1': '800-218, 1.1' };
const shortEdition = (f) => SHORT_EDITION[f.key] || f.edition.replace(f.name, '').replace(/^[\s:–—-]+/, '') || f.edition;

// Photographs (assets/photos, credits in assets/photos/CREDITS.md).
const photo = (name) => {
  const path = `assets/photos/${name}.jpg`;
  if (!existsSync(join(ROOT, path))) throw new Error('Missing photo ' + path);
  return path;
};
// 112px squares for the Services menu (a few KB each instead of the full photo).
const thumb = (name) => {
  const path = `assets/photos/thumbs/${name}.jpg`;
  if (!existsSync(join(ROOT, path))) throw new Error('Missing thumbnail ' + path + '');
  return path;
};
const GROUP_PHOTO = { Security: 'datacentre-aisle', Privacy: 'network-blue', 'Management systems': 'team-table' };

for (const f of FW) {
  if (!FRAMEWORK_COPY[f.key]) throw new Error(`Missing copy for framework ${f.key}`);
  if (!COVERAGE[f.coverage]) throw new Error(`Unknown coverage ${f.coverage}`);
}
for (const s of SERVICES) photo(s.photo);

const WA_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.3-4.8A8.5 8.5 0 1 1 20.5 11.7Z"/><path d="m8.4 7.5 1.3 2-1 1.1c.7 1.7 2 3 3.7 3.7l1.1-1 2 1.3c.4.3.4.9.1 1.3-.7.9-1.7 1.1-2.9.7-3.1-1-5.6-3.5-6.5-6.5-.4-1.2-.2-2.2.7-2.9.5-.3 1.1-.2 1.5.3Z"/></svg>';
const BRAND = '<span class="brand-mark" aria-hidden="true"></span><span class="brand-name">CIA<span>Secured</span></span>';

/* ---------------- Layout ---------------- */
function header(current) {
  const here = (file) => (current === file ? ' aria-current="page"' : '');
  const services = SERVICES.map((s) => `<a href="${s.slug}.html"><img src="${thumb(s.photo)}" alt="" width="56" height="56"><span><strong>${esc(s.title)}</strong><small>${esc(s.short)}</small></span></a>`).join('');
  const fwCols = GROUPS.map((g) => `<div><h3>${g}</h3>${FW.filter((f) => f.group === g).map((f) => `<a href="${f.href}">${esc(f.label)}</a>`).join('')}</div>`).join('');
  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
<div class="wrap nav-shell">
<a class="brand" href="index.html" aria-label="CIASecured, home">${BRAND}</a>
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav">Menu</button>
<nav class="main-nav" id="main-nav" aria-label="Main">
<div class="nav-links">
<div class="nav-item"><button class="nav-trigger" type="button" aria-expanded="false" aria-controls="menu-services">Services</button>
<div class="dropdown dropdown-services" id="menu-services" hidden>${services}
<div class="dropdown-foot"><a class="link" href="services.html">All services</a><a class="link" href="our-approach.html">How a project runs</a></div></div></div>
<div class="nav-item"><button class="nav-trigger" type="button" aria-expanded="false" aria-controls="menu-frameworks">Frameworks</button>
<div class="dropdown dropdown-frameworks" id="menu-frameworks" hidden><div class="fw-cols">${fwCols}</div>
<div class="dropdown-foot"><span>Coverage differs by framework. Each page explains it.</span><a class="link" href="solutions.html">Search all 23</a></div></div></div>
<a href="our-approach.html"${here('our-approach.html')}>How we work</a>
<a href="pricing.html"${here('pricing.html')}>Pricing</a>
<a href="about.html"${here('about.html')}>About</a>
</div>
<div class="nav-tools">
<button class="quiet" type="button" data-site-search hidden>Search</button>
<a class="quiet" href="${SITE.portal}" target="_blank" rel="noopener">Client sign-in</a>
<a class="btn btn-amber btn-small" href="contact.html"${here('contact.html')}>Get in touch</a>
</div>
</nav>
</div>
</header>`;
}

function closing(interest) {
  const href = interest ? interestHref(interest) : 'contact.html';
  return `<section class="closing photo-bg" aria-labelledby="closing-title">
<div class="bg"><img src="${photo('network-detail')}" alt="" loading="lazy"></div>
<div class="wrap closing-grid">
<div data-reveal>
<h2 id="closing-title">Tell us where you are, and where you need to get to.</h2>
<p>A few lines is enough to start. If it is easier to talk it through, send us a WhatsApp message.</p>
<div class="actions"><a class="btn btn-amber" href="${href}">Write an enquiry</a><a class="btn btn-line" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">Message on WhatsApp</a></div>
</div>
<div class="contact-card" data-reveal>
<ul class="contact-lines">
<li><span>Email</span><a href="mailto:${SITE.email}">${SITE.email}</a></li>
<li><span>WhatsApp</span><a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">${SITE.whatsappDisplay}</a></li>
<li><span>Existing clients</span><a href="${SITE.portal}" target="_blank" rel="noopener">Sign in to your workspace</a></li>
</ul>
</div>
</div>
</section>`;
}

function footer() {
  const top = ['iso27001-2022', 'checkpoint-soc2', 'checkpoint-gdpr', 'checkpoint-uk-gdpr', 'nist-csf-2'].map((k) => FW.find((f) => f.key === k));
  return `<footer class="site-footer">
<div class="wrap">
<div class="footer-grid">
<div class="footer-about">
<a class="brand" href="index.html" aria-label="CIASecured, home">${BRAND}</a>
<p>A UK consultancy for security and privacy compliance, working with organisations in the UK and internationally.</p>
</div>
<div><h2>Services</h2><ul>${SERVICES.map((s) => `<li><a href="${s.slug}.html">${esc(s.title)}</a></li>`).join('')}</ul></div>
<div><h2>Frameworks</h2><ul>${top.map((f) => `<li><a href="${f.href}">${esc(f.label)}</a></li>`).join('')}<li><a href="solutions.html">All 23 frameworks</a></li></ul></div>
<div><h2>Company</h2><ul><li><a href="our-approach.html">How we work</a></li><li><a href="pricing.html">Pricing</a></li><li><a href="about.html">About</a></li><li><a href="partnerships.html">Partnerships</a></li><li><a href="contact.html">Contact</a></li></ul></div>
</div>
<div class="footer-base">
<span>&copy; 2026 CIASecured</span>
<span>Product screens show sample data, not client records. Photographs are illustrative stock images.</span>
<a href="website-information.html">How this website handles enquiries</a>
</div>
</div>
</footer>
<a class="whatsapp-float" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener" aria-label="Message CIASecured on WhatsApp (opens in a new tab)">${WA_ICON}<span>WhatsApp</span></a>`;
}

function dialogs(withScreens) {
  const screen = withScreens ? `<dialog id="screen-dialog" aria-labelledby="screen-dialog-title">
<div class="dialog-bar"><h2 id="screen-dialog-title">Screenshot</h2><button class="dialog-close" type="button">Close</button></div>
<img id="screen-dialog-image" alt="">
<p class="dialog-foot">The real CIASecured application, filled with sample data. <a id="screen-full" href="assets/app-dashboard.jpg" target="_blank" rel="noopener">Open full size</a></p>
</dialog>` : '';
  return `${screen}<dialog id="site-search-dialog" aria-labelledby="site-search-title">
<div class="dialog-bar"><h2 id="site-search-title">Search this site</h2><button class="dialog-close" type="button">Close</button></div>
<div class="search-body"><label for="site-query">Services, frameworks and pages</label><input id="site-query" type="search" placeholder="For example: ISO 27001, suppliers, GDPR" autocomplete="off">
<p class="search-count" aria-live="polite"></p><ul class="site-search-results"></ul>
<p class="search-fallback" hidden>You can also browse <a href="services.html">our services</a> or <a href="solutions.html">all frameworks</a>.</p></div>
</dialog>`;
}

// The public address. Canonical links, share previews and the sitemap use it,
// so www., *.vercel.app and preview copies never compete with the real site.
const SITE_URL = 'https://ciasecuredgrc.com/';
const urlFor = (file) => (file === 'index.html' ? SITE_URL : SITE_URL + file);
const SHARE_IMAGE = SITE_URL + 'assets/og-image.png';
const ORGANISATION = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'CIASecured',
  url: SITE_URL,
  logo: SITE_URL + 'assets/favicon.svg',
  image: SHARE_IMAGE,
  description: 'UK consultancy helping organisations prepare for ISO/IEC 27001, SOC 2, GDPR and other security and privacy requirements.',
  email: SITE.email,
  telephone: '+' + SITE.whatsapp,
  address: { '@type': 'PostalAddress', addressCountry: 'GB' },
};

const pages = [];
function page({ file, title, description, current, body, interest, closingBand = true, screens = false, canonical, index = true, preload }) {
  const url = urlFor(canonical || file);
  const share = index ? `<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="CIASecured">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SHARE_IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="CIASecured: security and privacy compliance consultancy">
<meta name="twitter:card" content="summary_large_image">
` : '';
  const orgData = file === 'index.html' ? `<script type="application/ld+json">${JSON.stringify(ORGANISATION)}</script>\n` : '';
  const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0a2a22">
<meta name="robots" content="${index ? 'index,follow' : 'noindex,follow'}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${share}${orgData}<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
${preload ? `<link rel="preload" href="${preload}" as="image" fetchpriority="high">\n` : ''}<link rel="preload" href="assets/fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/ibm-plex-sans-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
<script src="site.js" defer></script>
</head>
<body>
${header(current ?? file)}
<main id="main">
${body}
</main>
${closingBand ? closing(interest) : ''}
${footer()}
${dialogs(screens)}
</body>
</html>
`;
  pages.push({ file, html, title, description, index });
}

const crumbs = (items) => `<ol class="crumbs">${[['index.html', 'Home'], ...items].map(([href, label], i, a) => `<li>${i === a.length - 1 ? `<span aria-current="page">${esc(label)}</span>` : `<a href="${href}">${esc(label)}</a>`}</li>`).join('')}</ol>`;

// Dark photo header used by every inner page.
function pageHead({ bg, crumbItems, h1, lead, extra = '', actions = '', aside = '' }) {
  return `<section class="page-head photo-bg">
<div class="bg"><img src="${photo(bg)}" alt="" fetchpriority="high"></div>
<div class="wrap">
${crumbs(crumbItems)}
<div class="page-head-grid${aside ? ' with-aside' : ''}">
<div><h1>${esc(h1)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}${extra}${actions ? `<div class="actions">${actions}</div>` : ''}</div>
${aside}
</div>
</div>
</section>`;
}
const asideBox = (title, items) => `<aside class="aside-box" aria-label="${esc(title)}"><h2>${esc(title)}</h2><ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></aside>`;

function screenFigure({ src, title, caption }) {
  return `<figure class="screen">
<div class="screen-frame"><div class="screen-bar"><span class="ref">CIASecured / ${esc(title)}</span><button class="screen-zoom" type="button" data-screen="${src}" data-title="${esc(title)}" aria-label="Enlarge the ${esc(title)} screenshot">Enlarge</button></div>
<img src="${src}" width="1440" height="940" loading="lazy" alt="CIASecured ${esc(title.toLowerCase())} screen with sample records"></div>
<figcaption>${esc(caption)}</figcaption>
</figure>`;
}

const serviceCard = (s) => `<a class="photo-card" href="${s.slug}.html" data-reveal>
<div class="img"><img src="${photo(s.photo)}" alt="" loading="lazy" width="640" height="400"></div>
<div class="body"><h3>${esc(s.title)}</h3><p>${esc(s.short)}</p><span class="more">Read more</span></div>
</a>`;

const stageRows = () => `<div class="stage-rows">${STAGES.map((s, i) => `<div class="stage-row" data-reveal>
<h3><span class="num">${i + 1}</span>${s.name}</h3>
<dl><div><dt>What we do</dt><dd>${esc(s.we)}</dd></div><div><dt>What we need from you</dt><dd>${esc(s.you)}</dd></div><div><dt>You come away with</dt><dd>${esc(s.leave)}</dd></div></dl>
</div>`).join('')}</div>`;

const faqBlock = (items) => `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div>`;

function enquiryForm({ kind, heading, intro, partnership = false }) {
  const partnerSelect = partnership ? `<div class="field"><label for="partnership">Type of partnership <span class="opt">(optional)</span></label>
<select id="partnership" name="partnership"><option value="">Choose one</option><option>Managed service provider</option><option>Technology partner</option><option>Independent assurance professional</option><option>Other collaboration</option></select></div>` : '';
  return `<div class="form-panel" id="enquiry">
<h2>${esc(heading)}</h2>
<p>${esc(intro)}</p>
<form class="business-form" data-kind="${kind}" novalidate>
<p class="selected-interest" hidden></p>
<input type="hidden" name="interest">
<div class="field-row">
<div class="field"><label for="first">First name</label><input id="first" name="first" autocomplete="given-name" required maxlength="80"></div>
<div class="field"><label for="last">Last name</label><input id="last" name="last" autocomplete="family-name" required maxlength="80"></div>
</div>
<div class="field-row">
<div class="field"><label for="email">Work email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="160"></div>
<div class="field"><label for="company">Organisation</label><input id="company" name="company" autocomplete="organization" required maxlength="120"></div>
</div>
${partnerSelect}
<div class="field"><label for="info">What are you working on? <span class="opt">(optional)</span></label><textarea id="info" name="info" maxlength="2000" placeholder="For example: a customer wants ISO 27001 by next spring, we have some policies but no risk assessment."></textarea></div>
<p class="form-privacy">Please leave out passwords, confidential documents and sensitive personal details. <a href="website-information.html">How this form works</a></p>
<button class="btn btn-amber" type="submit">Prepare my message</button>
</form>
<div class="enquiry-review" tabindex="-1" hidden>
<h3>Your message is ready to send</h3>
<p>Nothing has been sent yet. Check the details, then choose how to send them.</p>
<dl></dl>
<div class="review-actions"><a class="btn email-draft" href="mailto:${SITE.email}">Send by email</a><a class="btn btn-line whatsapp-draft" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">Send by WhatsApp</a></div>
<div class="review-more"><button class="text-btn copy-enquiry" type="button">Copy the text</button><button class="text-btn edit-enquiry" type="button">Change the details</button></div>
<p class="copy-status" aria-live="polite"></p>
</div>
</div>`;
}

const directContacts = `<ul class="direct">
<li><span>Email</span><a href="mailto:${SITE.email}">${SITE.email}</a></li>
<li><span>WhatsApp</span><a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">${SITE.whatsappDisplay}</a></li>
<li><span>Already a client?</span><a href="${SITE.portal}" target="_blank" rel="noopener">Sign in to your workspace</a></li>
</ul>`;

/* ---------------- Home ---------------- */
const SCREENS = [
  { src: 'assets/app-dashboard.jpg', title: 'Delivery overview', note: 'Projects, tasks and what is due next', caption: 'The delivery overview: current projects, open tasks and upcoming work. Sample data.' },
  { src: 'assets/app-implementation.jpg', title: 'Implementation', note: 'The five stages and their deliverables', caption: 'The implementation workspace for an ISO/IEC 27001 programme, with deliverables and the next action. Sample data.' },
  { src: 'assets/app-assessment.jpg', title: 'Gap assessment', note: 'Each requirement, its result, evidence and owner', caption: 'A gap assessment: every requirement with its result, evidence and owner. Sample data.' },
  { src: 'assets/app-frameworks.jpg', title: 'Framework library', note: 'Versioned criteria for each framework', caption: 'The framework library, with the coverage of each framework stated plainly. Sample data.' },
];
const HERO_SLIDES = [
  ['compliance-meeting', 'Two professionals reviewing documents'],
  ['implementation-engineer', 'An engineer working at a laptop'],
  ['landing-technology', 'Computer hardware lit in blue'],
];
const REASONS = [
  ['code-review', 'Security questionnaire', 'A customer has sent a security questionnaire, and some of the answers are not there yet.'],
  ['analyst-monitors', 'Audit date', 'An audit date is set, and the evidence is spread across too many places.'],
  ['network-blue', 'Personal data', 'You handle personal data in several countries and are not sure which rules apply.'],
];

page({
  file: 'index.html',
  title: 'CIASecured | Security and privacy compliance consultancy',
  description: 'UK consultancy helping organisations prepare for ISO/IEC 27001, SOC 2, GDPR and other security and privacy requirements, working alongside their own teams.',
  screens: true,
  preload: photo(HERO_SLIDES[0][0]),
  body: `<section class="hero" aria-label="Introduction">
<div class="hero-slides" aria-hidden="true">${HERO_SLIDES.map(([p], i) => `<img src="${photo(p)}" alt=""${i === 0 ? ' class="active" fetchpriority="high"' : ' loading="lazy"'}>`).join('')}</div>
<div class="wrap">
<div class="hero-grid">
<div>
<p class="kicker">Security and privacy compliance, UK</p>
<h1>We help your team get ready for ISO 27001, SOC 2 and GDPR, and stay ready afterwards.</h1>
<p class="lead">CIASecured is a UK consultancy working with organisations at home and abroad. We find out where you stand, fix the gaps alongside the people who run your systems, and leave you with records an auditor can follow.</p>
<div class="actions"><a class="btn btn-amber" href="contact.html">Tell us what you are working on</a><a class="btn btn-line" href="#how">How a project runs</a></div>
<p class="hero-note">Already working with us? <a href="${SITE.portal}" target="_blank" rel="noopener">Sign in to your workspace</a></p>
</div>
<article class="sheet deliverables" aria-labelledby="deliverables-title">
<header><h2 id="deliverables-title">An ISO 27001 project usually leaves you with</h2><span class="ref">Clause</span></header>
<ol>
<li><span>The scope of your management system</span><span class="ref">4.3</span></li>
<li><span>A risk assessment method, and its results</span><span class="ref">6.1.2, 8.2</span></li>
<li><span>A risk treatment plan with named owners</span><span class="ref">6.1.3, 8.3</span></li>
<li><span>A Statement of Applicability for the Annex A controls</span><span class="ref">6.1.3 d</span></li>
<li><span>An information security policy people will actually read</span><span class="ref">5.2</span></li>
<li><span>Internal audit and management review records</span><span class="ref">9.2, 9.3</span></li>
</ol>
<footer>Every project is different. We agree the exact list with you before any work starts.</footer>
</article>
</div>
</div>
<div class="hero-dots"><div class="wrap" role="group" aria-label="Background photos">${HERO_SLIDES.map(([, alt], i) => `<button type="button" aria-pressed="${i === 0}" aria-label="Show photo ${i + 1}: ${esc(alt)}"></button>`).join('')}</div></div>
</section>
<div class="ribbon"><div class="wrap"><span>Frameworks we work with:</span>${['iso27001-2022', 'checkpoint-soc2', 'checkpoint-gdpr', 'checkpoint-uk-gdpr', 'nist-csf-2', 'checkpoint-pcidss', 'iso22301-2019'].map((k) => FW.find((f) => f.key === k)).map((f) => `<a href="${f.href}">${esc(f.label)}</a>`).join('')}<a class="all" href="solutions.html">All 23</a></div></div>

<section class="section bg-ivory" aria-labelledby="reasons-title">
<div class="wrap">
<div class="head split" data-reveal><div><p class="kicker">Why people call us</p><h2 id="reasons-title">Usually, something has a deadline</h2></div><p>Most of our clients come to us with one of these. If yours is different, tell us anyway.</p></div>
<div class="reason-grid">${REASONS.map(([p, tag, text]) => `<article class="reason" data-reveal><img src="${photo(p)}" alt="" loading="lazy"><p class="tag-line">${tag}</p><p>${text}</p></article>`).join('')}</div>
<div class="facts" style="margin-top:28px" data-reveal>
<div class="fact"><strong>23</strong><span>frameworks and regulations in our library</span></div>
<div class="fact"><strong>5</strong><span>clear stages in every project</span></div>
<div class="fact"><strong>1</strong><span>shared workspace you can sign in to</span></div>
<div class="fact"><strong>UK</strong><span>based, working internationally</span></div>
</div>
</div>
</section>

<section class="section dark photo-bg soft" id="how" aria-labelledby="how-title">
<div class="bg"><img src="${photo('team-table')}" alt="" loading="lazy"></div>
<div class="wrap">
<div class="head split" data-reveal><div><p class="kicker">How a project runs</p><h2 id="how-title">Five stages, from first call to handover</h2></div><p>The same stages you will see in your workspace. How long each takes depends on your size and what already exists, so we plan it with you.</p></div>
<div class="stage-grid">${STAGES.map((s, i) => `<article class="stage-card" data-reveal><span class="num">${i + 1}</span><h3>${s.name}</h3><dl><dt>What we do</dt><dd>${esc(s.we)}</dd><dt>What we need from you</dt><dd>${esc(s.you)}</dd></dl></article>`).join('')}</div>
<p class="note"><a class="link" href="our-approach.html">More on how we work</a></p>
</div>
</section>

<section class="section bg-stone" aria-labelledby="workspace-title">
<div class="wrap">
<div class="head split" data-reveal><div><p class="kicker">Inside the workspace</p><h2 id="workspace-title">You see the same workspace we do</h2></div><p>Every client gets their own sign-in. You can see the assessment, who owns each action, which documents are waiting for your approval and what evidence is in place. These are screens from the real application, filled with sample data.</p></div>
<div class="workspace-grid" data-reveal>
<div class="tabs" role="tablist" aria-label="Screens from the CIASecured workspace" aria-orientation="vertical">
${SCREENS.map((s, i) => `<button role="tab" type="button" id="tab-${i}" aria-controls="showcase-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-showcase="${s.src}" data-title="${esc(s.title)}" data-caption="${esc(s.caption)}">${esc(s.title)}<small>${esc(s.note)}</small></button>`).join('\n')}
</div>
<div id="showcase-panel" role="tabpanel" aria-labelledby="tab-0">
<figure class="screen">
<div class="screen-frame"><div class="screen-bar"><span class="ref">CIASecured / <span class="screen-title">${SCREENS[0].title}</span></span><button class="screen-zoom" type="button" data-screen="${SCREENS[0].src}" data-title="${SCREENS[0].title}" aria-label="Enlarge the ${SCREENS[0].title} screenshot">Enlarge</button></div>
<img src="${SCREENS[0].src}" width="1440" height="940" loading="lazy" alt="CIASecured delivery overview screen with sample records"></div>
<figcaption class="screen-caption">${esc(SCREENS[0].caption)}</figcaption>
</figure>
</div>
</div>
</div>
</section>

<section class="section bg-white" aria-labelledby="services-title">
<div class="wrap">
<div class="head split" data-reveal><div><p class="kicker">Services</p><h2 id="services-title">What we can help with</h2></div><p>Most projects combine two or three of these. If you are not sure which you need, describe the problem and we will suggest where to start.</p></div>
<div class="card-grid three">${SERVICES.map(serviceCard).join('')}</div>
</div>
</section>

<section class="section dark photo-bg soft" aria-labelledby="fw-title">
<div class="bg"><img src="${photo('fibre-cables')}" alt="" loading="lazy"></div>
<div class="wrap">
<div class="head split" data-reveal><div><p class="kicker">Frameworks</p><h2 id="fw-title">Twenty-three frameworks, explained plainly</h2></div><p>Some we cover in depth in our workspace; for others we use a shorter practitioner checklist. Each page tells you which, and what the framework actually involves.</p></div>
<div class="fw-groups">
${GROUPS.map((g) => { const list = FW.filter((f) => f.group === g); return `<div class="fw-group" data-reveal><h3>${g}<span class="ref">${list.length}</span></h3><ul>${list.map((f) => `<li><a href="${f.href}"><span>${esc(f.label)}</span><span class="ref">${esc(shortEdition(f))}</span></a></li>`).join('')}</ul></div>`; }).join('\n')}
</div>
<div class="actions"><a class="btn btn-amber" href="solutions.html">Search all 23 frameworks</a></div>
</div>
</section>

<section class="section bg-ivory" aria-labelledby="faq-title">
<div class="wrap faq-grid">
<div data-reveal><p class="kicker">Before you start</p><h2 id="faq-title">Questions people ask first</h2><p class="muted" style="margin-top:16px">Anything else, just ask. <a class="link" href="contact.html">Get in touch</a></p></div>
<div data-reveal>${faqBlock(HOME_FAQ)}</div>
</div>
</section>`,
});

/* ---------------- Services index ---------------- */
page({
  file: 'services.html',
  title: 'Services | CIASecured',
  description: 'Audit and compliance, third-party risk, governance and risk, security implementation, privacy programmes and assurance preparation.',
  interest: 'Services',
  body: `${pageHead({ bg: 'technology-infrastructure', crumbItems: [['services.html', 'Services']], h1: 'Services', lead: 'Six kinds of work, usually combined. Each one is scoped to what you already have, so you only pay for what is missing.', actions: `<a class="btn btn-amber" href="contact.html">Describe your situation</a><a class="btn btn-line" href="our-approach.html">How a project runs</a>` })}
<section class="section bg-ivory"><div class="wrap">
<div class="card-grid three">${SERVICES.map(serviceCard).join('')}</div>
<p class="callout" style="margin-top:36px"><strong>Not included unless agreed.</strong> ${esc(NOT_INCLUDED)}</p>
</div></section>`,
});

/* ---------------- Service pages ---------------- */
for (const s of SERVICES) {
  const related = SERVICES.filter((o) => o.slug !== s.slug).slice(0, 3);
  page({
    file: `${s.slug}.html`,
    title: `${s.title} | CIASecured`,
    description: s.short + ' ' + s.lead.split('. ')[0] + '.',
    interest: s.title,
    screens: !!s.screen,
    body: `${pageHead({ bg: s.photo, crumbItems: [['services.html', 'Services'], [`${s.slug}.html`, s.title]], h1: s.h1, lead: s.lead,
      actions: `<a class="btn btn-amber" href="${interestHref(s.title)}">Talk to us about this</a><a class="btn btn-line" href="pricing.html">How we price</a>`,
      aside: asideBox('Usually needed when', s.when) })}
<section class="section bg-ivory"><div class="wrap cols-2">
<div data-reveal><p class="kicker">What we do</p><h2>The work, step by step</h2><p class="muted" style="margin-top:14px">The same five stages run underneath every project. These are the parts that matter most for ${esc(s.title.toLowerCase())}.</p></div>
<ol class="steps" data-reveal>${s.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
</div></section>
<section class="section bg-white"><div class="wrap cols-even">
<div class="rounded-photo" data-reveal><img src="${photo(s.photo)}" alt="" loading="lazy"></div>
<div data-reveal><p class="kicker">What you get</p><h2>What you will have at the end</h2><p class="muted" style="margin:14px 0 22px">We confirm the exact list in the proposal, before any work starts.</p>
<ul class="tick-list">${s.outputs.map(([h, p]) => `<li><strong>${esc(h)}</strong><span>${esc(p)}</span></li>`).join('')}</ul></div>
</div></section>
${s.screen ? `<section class="section bg-stone"><div class="wrap" data-reveal>${screenFigure(s.screen)}</div></section>` : ''}
<section class="section bg-ivory"><div class="wrap">
<p class="callout" data-reveal><strong>Not included unless agreed.</strong> ${esc(NOT_INCLUDED)}</p>
<div class="head" style="margin-top:56px" data-reveal><p class="kicker">Related</p><h2>Often combined with</h2></div>
<div class="card-grid three">${related.map(serviceCard).join('')}</div>
</div></section>`,
  });
}

/* ---------------- How we work ---------------- */
page({
  file: 'our-approach.html',
  title: 'How we work | CIASecured',
  description: 'How a CIASecured project runs: scope, assess, treat, document and verify, with what we do and what we need from you at each stage.',
  interest: 'How we work',
  screens: true,
  body: `${pageHead({ bg: 'implementation-engineer', crumbItems: [['our-approach.html', 'How we work']], h1: 'How a project runs, from the first call to handover', lead: 'The same five stages for every framework. Here is what happens in each one, what we need from you, and what you will have at the end.', actions: `<a class="btn btn-amber" href="contact.html">Start with a conversation</a><a class="btn btn-line" href="pricing.html">How we price</a>` })}
<section class="section bg-ivory"><div class="wrap">${stageRows()}</div></section>
<section class="section bg-white"><div class="wrap cols-even">
<div data-reveal><p class="kicker">Principles</p><h2>Things we hold to</h2>
<ul class="tick-list" style="margin-top:26px">
<li><strong>We start from what you already have.</strong><span>Existing policies, tools and habits are kept where they work. You should not pay twice for the same thing.</span></li>
<li><strong>Every action has one owner.</strong><span>Each action has a name and a date next to it.</span></li>
<li><strong>Documents describe how you really work.</strong><span>If a procedure does not match practice, an auditor will notice, and so will your staff.</span></li>
<li><strong>You can run it without us afterwards.</strong><span>The handover covers what is done, what is open and who looks after it next.</span></li>
</ul></div>
<div class="rounded-photo" data-reveal><img src="${photo('team-table')}" alt="" loading="lazy"></div>
</div></section>
<section class="section bg-stone"><div class="wrap" data-reveal>${screenFigure({ src: 'assets/app-implementation.jpg', title: 'Implementation workspace', caption: 'The five stages as they appear in the CIASecured workspace, with deliverables waiting to be started. Sample data.' })}</div></section>`,
});

/* ---------------- About ---------------- */
page({
  file: 'about.html',
  title: 'About | CIASecured',
  description: 'CIASecured is a UK consultancy helping organisations meet security, privacy and assurance requirements, working with their own teams.',
  interest: 'About CIASecured',
  body: `${pageHead({ bg: 'team-table', crumbItems: [['about.html', 'About']], h1: 'About CIASecured', lead: 'We are a UK-based consultancy. We help organisations meet security, privacy and assurance requirements, and we work with clients in the UK and internationally.' })}
<section class="section bg-ivory"><div class="wrap cols-even">
<div data-reveal><p class="kicker">Why we work this way</p><h2>Compliance should describe how your business really runs</h2>
<div class="copy" style="margin-top:22px">
<p>Plenty of organisations end up with a folder of policies nobody follows and a certificate that is hard to keep. We think the people who will look after the work should help build it.</p>
<p>So we work with your team rather than around it. We start from what you already have, agree who owns each piece of work and hand over records you can keep using after we have gone.</p>
<p>We also built our own delivery workspace. Clients see the same assessment, actions and documents that we do, so a status update never comes as a surprise.</p>
</div></div>
<div class="rounded-photo" data-reveal><img src="${photo('compliance-meeting')}" alt="" loading="lazy"></div>
</div></section>
<section class="section dark photo-bg soft"><div class="bg"><img src="${photo('datacentre-aisle')}" alt="" loading="lazy"></div><div class="wrap">
<div class="head" data-reveal><p class="kicker">Clear boundaries</p><h2>What we do not do</h2></div>
<div class="pricing-grid">
<article class="stage-card" data-reveal><h3>We do not certify or attest</h3><p style="margin-top:10px">Independent bodies do that. Keeping the roles separate is what gives your certificate or report its value.</p></article>
<article class="stage-card" data-reveal><h3>We do not give legal advice</h3><p style="margin-top:10px">Where a question needs a lawyer, we will tell you, and work alongside your legal adviser if you have one.</p></article>
<article class="stage-card" data-reveal><h3>We do not sell fixed packages</h3><p style="margin-top:10px">Every proposal is scoped to your situation. <a class="link" href="pricing.html">How we price</a></p></article>
</div>
</div></section>
<section class="section bg-white"><div class="wrap cols-even">
<div class="rounded-photo" data-reveal><img src="${photo('agreement')}" alt="" loading="lazy"></div>
<div data-reveal><p class="kicker">Partnerships</p><h2>Working with other firms</h2><p class="muted" style="margin:16px 0 26px">We partner with managed service providers, technology vendors and independent assessors where our work complements theirs.</p><a class="btn" href="partnerships.html">About partnerships</a></div>
</div></section>`,
});

/* ---------------- Pricing ---------------- */
const OFFERS = [
  { name: 'Assessment', line: 'Find out where you stand.', plan: 'Assessment', items: ['An agreed scope', 'The framework criteria that apply', 'A result for every requirement', 'A prioritised list of what to do next'] },
  { name: 'Implementation', line: 'Close the gaps with us.', plan: 'Implementation', featured: true, items: ['A plan with owners and dates', 'Controls and procedures developed with your team', 'Evidence collected as the work happens', 'A readiness review and handover'] },
  { name: 'Ongoing support', line: 'Keep it running.', plan: 'Ongoing support', items: ['A scoped support arrangement', 'Regular review points', 'Follow-up on open actions', 'Help before each audit cycle'] },
];
page({
  file: 'pricing.html',
  title: 'Pricing | CIASecured',
  description: 'How CIASecured prices security and compliance work: a written proposal with a fixed scope, deliverables and fee after a first conversation.',
  closingBand: false,
  body: `${pageHead({ bg: 'team-review', crumbItems: [['pricing.html', 'Pricing']], h1: 'Pricing', lead: 'We do not publish package prices, because two projects for the same framework rarely need the same work. After a first conversation we send a written proposal with a fixed scope, deliverables and fee.', actions: `<a class="btn btn-amber" href="#enquiry">Ask for a proposal</a>`, aside: asideBox('What affects the fee', ['How many services, sites and systems are in scope', 'What is already in place', 'How much your own team does', 'Whether you want support afterwards']) })}
<section class="section bg-ivory"><div class="wrap">
<div class="head split" data-reveal><div><p class="kicker">Engagements</p><h2>Three ways to work with us</h2></div><p>Most clients start with an assessment. The fee for each is quoted after we understand your scope.</p></div>
<div class="pricing-grid">${OFFERS.map((o) => `<article class="offer${o.featured ? ' featured' : ''}" data-reveal>
<div><h3>${o.name}</h3><p class="muted">${o.line}</p></div>
<ul class="check-list">${o.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
<button class="btn${o.featured ? ' btn-amber' : ' btn-line'}" type="button" data-plan="${esc(o.plan)}">Ask about ${o.name.toLowerCase()}</button>
</article>`).join('')}</div>
</div></section>
<section class="section bg-stone"><div class="wrap form-layout">
<div class="stack" data-reveal><p class="kicker">Proposal</p><h2>Ask for a proposal</h2><p class="muted">Tell us a little about your organisation and what you need. We will come back to arrange a conversation, then send a written proposal.</p>${directContacts}</div>
${enquiryForm({ kind: 'pricing', heading: 'Your details', intro: 'The form prepares a message for you to send by email or WhatsApp. Nothing is stored on this website.' })}
</div></section>
<section class="section bg-ivory"><div class="wrap faq-grid"><div data-reveal><p class="kicker">Fees</p><h2>Questions about fees</h2></div><div data-reveal>${faqBlock(PRICING_FAQ)}</div></div></section>`,
});

/* ---------------- Contact ---------------- */
page({
  file: 'contact.html',
  title: 'Contact | CIASecured',
  description: 'Contact CIASecured by email or WhatsApp, or prepare a project enquiry.',
  closingBand: false,
  body: `${pageHead({ bg: 'code-review', crumbItems: [['contact.html', 'Contact']], h1: 'Get in touch', lead: 'Tell us what you are working on. Email and WhatsApp both come straight to us.' })}
<section class="section bg-ivory"><div class="wrap form-layout">
<div class="stack">
${directContacts}
<div class="aside-box light" style="margin-top:24px"><h2>Useful to mention</h2><ul><li>What is driving it: a customer, an audit date, a regulator</li><li>The framework, if you know it</li><li>Rough size: people, locations, main systems</li><li>Any deadline</li></ul></div>
</div>
${enquiryForm({ kind: 'contact', heading: 'Write an enquiry', intro: 'The form prepares a message for you to send by email or WhatsApp. Nothing is stored on this website.' })}
</div></section>`,
});

/* ---------------- Partnerships ---------------- */
const PARTNERS = [
  ['Managed service providers', 'You run infrastructure or security operations for clients who now need a certification or a framework in place.', 'Managed service provider', 'datacentre-engineer'],
  ['Technology partners', 'Your product helps with a control area, and your customers need help with the rest of the programme.', 'Technology partner', 'terminal-screens'],
  ['Independent assessors', 'You audit or attest, and want to refer clients for preparation work, with independence kept intact.', 'Independent assurance professional', 'team-review'],
];
page({
  file: 'partnerships.html',
  title: 'Partnerships | CIASecured',
  description: 'Partnerships with managed service providers, technology vendors and independent assessors.',
  current: 'about.html',
  closingBand: false,
  body: `${pageHead({ bg: 'agreement', crumbItems: [['about.html', 'About'], ['partnerships.html', 'Partnerships']], h1: 'Working with other firms', lead: 'We partner with firms whose work complements ours. If that sounds like you, tell us how you work and what your clients need.' })}
<section class="section bg-ivory"><div class="wrap">
<div class="card-grid three">${PARTNERS.map(([h, p, v, img]) => `<article class="photo-card" data-reveal><div class="img"><img src="${photo(img)}" alt="" loading="lazy"></div><div class="body"><h3>${h}</h3><p>${p}</p><button class="btn btn-line" type="button" data-partner="${v}" style="align-self:flex-start;margin-top:auto">Start a conversation</button></div></article>`).join('')}</div>
<p class="note">Any assurance work stays subject to the relevant independence rules and the roles we agree.</p>
</div></section>
<section class="section bg-white"><div class="wrap cols-2">
<div data-reveal><p class="kicker">Process</p><h2>How a partnership works</h2></div>
<ol class="steps" data-reveal>
<li><h3>Talk it through</h3><p>Your expertise, your clients' needs and where we would fit.</p></li>
<li><h3>Agree the roles</h3><p>Scope, communication, commercial terms and any independence boundaries, in writing.</p></li>
<li><h3>Deliver</h3><p>Ownership and client communication stay clear throughout each engagement.</p></li>
<li><h3>Review</h3><p>What worked, what to change and whether to continue.</p></li>
</ol>
</div></section>
<section class="section bg-stone"><div class="wrap form-layout">
<div class="stack" data-reveal><p class="kicker">Get in touch</p><h2>Tell us about your firm</h2><p class="muted">A short description is enough. We will reply to arrange a conversation.</p>${directContacts}</div>
${enquiryForm({ kind: 'partnership', heading: 'Partnership enquiry', intro: 'The form prepares a message for you to send by email or WhatsApp. Nothing is stored on this website.', partnership: true })}
</div></section>`,
});

/* ---------------- Framework directory ---------------- */
function directory({ file, title, h1, lead, crumb, canonical }) {
  page({
    file, title, canonical,
    description: 'All 23 frameworks and regulations in the CIASecured library, with the coverage of each stated plainly.',
    current: 'solutions.html',
    interest: 'Choosing a framework',
    body: `${pageHead({ bg: 'fibre-cables', crumbItems: [[file, crumb]], h1, lead })}
<section class="section section-tight bg-ivory"><div class="wrap">
<div class="directory-tools">
<div class="field"><label for="framework-search">Find a framework</label><input id="framework-search" type="search" placeholder="For example: 27001, privacy, NIST" autocomplete="off"></div>
<div class="filters" role="group" aria-label="Filter by area">${['All', ...GROUPS].map((g) => `<button type="button" data-filter="${g}" aria-pressed="${g === 'All'}">${g === 'All' ? 'All areas' : g}</button>`).join('')}</div>
</div>
<div class="directory-meta"><span id="framework-count" aria-live="polite">${FW.length} frameworks</span><button class="text-btn clear-frameworks" type="button">Clear search</button></div>
<ul class="fw-table">${FW.map((f) => `<li class="framework-card" data-group="${f.group}" data-search="${esc([f.label, f.name, f.edition, f.group].join(' '))}"><a href="${f.href}"><h3>${esc(f.label)}</h3><span class="full">${esc(f.name === f.label ? f.edition : f.name)}</span><span class="meta"><span class="small muted">${f.group}</span><span><span class="tag${f.coverage === 'checkpoint' ? '' : ' tag-strong'}">${COVERAGE[f.coverage].tag}</span></span></span></a></li>`).join('')}</ul>
<p class="empty-state" id="framework-empty" hidden>No framework matches that. Try another name, or choose All areas.</p>
</div></section>
<section class="section bg-white"><div class="wrap cols-2">
<div data-reveal><p class="kicker">Coverage</p><h2>What the coverage labels mean</h2></div>
<div data-reveal><ul class="tick-list">${Object.values(COVERAGE).map((c) => `<li><strong>${c.tag}</strong><span>${esc(c.text)}</span></li>`).join('')}</ul>
<p class="note">Being in our library does not mean full assessment coverage, accreditation or a certification guarantee. ISO/IEC 27090 is planned and not yet available.</p></div>
</div></section>`,
  });
}
directory({ file: 'solutions.html', title: 'Frameworks | CIASecured', h1: 'Frameworks', crumb: 'Frameworks', lead: 'All 23 frameworks and regulations in our library. Search by name or filter by area. Each page explains what the framework involves and how much of it our workspace covers.' });
directory({ file: 'standards.html', title: 'Standards and regulations | CIASecured', h1: 'Standards and regulations', crumb: 'Standards', canonical: 'solutions.html', lead: 'The standards and regulations we work with, and how much of each our workspace covers. This is the same list as our frameworks page.' });

/* ---------------- Framework pages ---------------- */
for (const f of FW) {
  const copy = FRAMEWORK_COPY[f.key];
  const cov = COVERAGE[f.coverage];
  let related = f.related.map(fwByHref).filter(Boolean);
  if (!related.length) related = FW.filter((o) => o.group === f.group && o.key !== f.key).slice(0, 3);
  const nameLine = f.name !== f.label ? f.name : '';
  const tag = `<span class="tag${f.coverage === 'checkpoint' ? '' : ' tag-strong'}">${cov.tag}</span>`;
  page({
    file: f.href,
    title: `${f.label} | CIASecured`,
    description: `${f.label}${nameLine ? ` (${f.name})` : ''}: what it involves, who needs it and how CIASecured helps. ${copy.who}`,
    current: 'solutions.html',
    interest: f.label,
    body: `${pageHead({ bg: GROUP_PHOTO[f.group], crumbItems: [['solutions.html', 'Frameworks'], [f.href, f.label]], h1: f.label, lead: nameLine,
      extra: `<p class="ref-line"><span class="ref">Edition in our library: ${esc(f.edition)}</span> ${tag}</p>`,
      actions: `<a class="btn btn-amber" href="${interestHref(f.label)}">Talk to us about ${esc(f.label)}</a><a class="btn btn-line" href="solutions.html">All frameworks</a>`,
      aside: asideBox('Questions we will ask first', f.questions) })}
<section class="section bg-ivory"><div class="wrap cols-2">
<div data-reveal><p class="kicker">${esc(f.group)}</p><h2>What it involves</h2></div>
<div class="copy measure" data-reveal><p class="lead" style="font-size:1.1875rem">${esc(copy.about)}</p><p class="callout" style="margin-top:22px"><strong>Who usually needs it.</strong> ${esc(copy.who)}</p></div>
</div></section>
<section class="section bg-white"><div class="wrap cols-2">
<div data-reveal><p class="kicker">Approach</p><h2>How we would approach it</h2><p class="muted" style="margin-top:14px">The same five stages as every project, applied to ${esc(f.label)}.</p></div>
<ol class="steps" data-reveal>${STAGES.map((s) => `<li><h3>${s.name}</h3><p>${esc(s.leave)}</p></li>`).join('')}</ol>
</div></section>
<section class="section bg-stone"><div class="wrap cols-2">
<div data-reveal><p class="kicker">Our workspace</p><h2>What our workspace covers</h2></div>
<div class="stack" data-reveal><div class="panel"><p>${tag}</p><p style="margin-top:12px">${esc(cov.text)}</p></div>
<p class="callout">Framework names describe the area we can support. They do not imply accreditation, legal advice or a certification guarantee. The authoritative criteria and any independent assessment are confirmed for each project.</p></div>
</div></section>
<section class="section bg-ivory"><div class="wrap">
<div class="head" data-reveal><p class="kicker">Related</p><h2>Related frameworks</h2></div>
<ul class="fw-table" data-reveal>${related.map((r) => `<li><a href="${r.href}"><h3>${esc(r.label)}</h3><span class="full">${esc(r.name !== r.label ? r.name : r.edition)}</span><span class="meta"><span class="small muted">${r.group}</span><span><span class="tag${r.coverage === 'checkpoint' ? '' : ' tag-strong'}">${COVERAGE[r.coverage].tag}</span></span></span></a></li>`).join('')}</ul>
</div></section>`,
  });
}

/* ---------------- Website information ---------------- */
page({
  file: 'website-information.html',
  title: 'How this website handles enquiries | CIASecured',
  description: 'What happens to the details you type into this website, and how to contact us about them.',
  current: '',
  closingBand: false,
  body: `${pageHead({ bg: 'terminal-screens', crumbItems: [['website-information.html', 'Website information']], h1: 'How this website handles enquiries', lead: 'What happens to the details you type here, and how to contact us about them.' })}
<section class="section bg-ivory"><div class="wrap cols-2">
<div><p class="kicker">In short</p><h2>Your details stay with you until you send them</h2></div>
<ul class="tick-list">
<li><strong>Your enquiry stays in your browser until you send it.</strong><span>The form prepares a summary on your device. This website does not send it to a CIASecured server or store it in a database.</span></li>
<li><strong>You choose how to send it.</strong><span>Email opens a draft in your email app. WhatsApp opens a draft to our public number. Those services handle the message under their own terms. Nothing is sent automatically.</span></li>
<li><strong>Nothing is saved in your browser.</strong><span>We do not use cookies or local storage for enquiries. "Copy the text" puts the summary on your clipboard only when you press it. Please leave out passwords, confidential documents and sensitive personal details.</span></li>
<li><strong>Hosting and links.</strong><span>The website is hosted on Vercel, which may process technical request information such as IP addresses. Fonts and images are served from this site. There are no advertising, analytics or third-party tracking scripts. Links to the client workspace, email and WhatsApp open separate services.</span></li>
<li><strong>Questions about your details.</strong><span>Email <a class="link" href="mailto:${SITE.email}">${SITE.email}</a>. The client workspace is a separate application with its own sign-in.</span></li>
</ul>
</div></section>`,
});

/* ---------------- 404 ---------------- */
page({
  file: '404.html',
  title: 'Page not found | CIASecured',
  description: 'Page not found',
  current: '',
  closingBand: false,
  index: false,
  body: `<section class="not-found dark photo-bg"><div class="bg"><img src="${photo('landing-technology')}" alt=""></div><div class="wrap measure">
<p class="ref">Error 404</p>
<h1 style="margin-top:12px">We could not find that page</h1>
<p class="lead" style="margin-top:20px">The link may have changed. Try a search, or carry on from one of these.</p>
<div class="actions"><button class="btn btn-amber" type="button" data-site-search hidden>Search the site</button><a class="link" href="index.html">Home</a><a class="link" href="services.html">Services</a><a class="link" href="solutions.html">Frameworks</a><a class="link" href="contact.html">Contact</a></div>
</div></section>`,
});

/* ---------------- Write ---------------- */
const seen = new Set();
for (const p of pages) {
  if (seen.has(p.file)) throw new Error('Duplicate page ' + p.file);
  seen.add(p.file);
  writeFileSync(join(ROOT, p.file), p.html, 'utf8');
}
const order = ['services.html', 'solutions.html', 'audit-compliance.html', 'third-party-risk-management.html', 'pricing.html', 'contact.html'];
const searchIndex = pages.filter((p) => p.index).map((p) => ({ title: p.title.replace(/ \| CIASecured$/, '').replace(/^CIASecured \| /, ''), description: p.description, url: p.file }))
  .sort((a, b) => ((order.indexOf(a.url) + 1 || 99) - (order.indexOf(b.url) + 1 || 99)));
writeFileSync(join(ROOT, 'assets', 'site-index.json'), JSON.stringify(searchIndex, null, 2) + '\n', 'utf8');

// Search engines: every public page except duplicates (standards.html points
// at solutions.html) and the 404 page.
const today = new Date().toISOString().slice(0, 10);
const canonicalOf = (p) => (p.html.match(/rel="canonical" href="([^"]+)"/) || [])[1];
const listed = pages.filter((p) => p.index && canonicalOf(p) === urlFor(p.file));
const priority = (f) => (f === 'index.html' ? '1.0' : SERVICES.some((s) => `${s.slug}.html` === f) || ['services.html', 'solutions.html', 'contact.html', 'pricing.html'].includes(f) ? '0.8' : '0.6');
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((p) => `  <url><loc>${urlFor(p.file)}</loc><lastmod>${today}</lastmod><priority>${priority(p.file)}</priority></url>`).join('\n')}
</urlset>
`, 'utf8');
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *
Allow: /
Disallow: /business-hub

Sitemap: ${SITE_URL}sitemap.xml
`, 'utf8');
console.log(`Built ${pages.length} pages; search index has ${searchIndex.length} entries; sitemap lists ${listed.length} pages.`);
