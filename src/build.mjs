// Builds every page of the CIASecured website from this folder.
// Usage (from the website root):  node src/build.mjs
// Output: the .html pages in the website root (same file names as before, so
// no URL changes), assets/site-index.json (site search), sitemap.xml and robots.txt.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, STAGES, SERVICES, FRAMEWORK_COPY, COVERAGE, HOME_FAQ, PRICING_FAQ, NOT_INCLUDED } from './content.mjs';
import { GUIDES as RESOURCE_GUIDES, TECHNIQUES, CERTIFICATION } from './resources.mjs';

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

const svg = (body, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const ICON = {
  pin: svg('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  layers: svg('<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>'),
  doc: svg('<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8Z"/><path d="M14 3v5h5"/><path d="m9 14 2 2 4-4"/>'),
  shield: svg('<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6Z"/><path d="m9 12 2 2 4-4"/>'),
  chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8.5 11h7M8.5 14h4"/>', 1.6),
  team: svg('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.8.4 5 2.8 5 5.8"/>', 1.6),
  folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="m9 13 2 2 4-4"/>', 1.6),
  guide: svg('<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6Z"/><path d="M9 10h6M9 13.5h4"/>', 1.6),
  tick: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 2.6),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
  clock: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 1.8),
  video: svg('<rect x="3" y="6.5" width="12.5" height="11" rx="2"/><path d="m15.5 10.5 5-3v9l-5-3"/>', 1.8),
  globe: svg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5s1.1-6.1 3.5-8.5Z"/>', 1.6),
  calendar: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>', 1.8),
};
const BRAND = '<img class="logo" src="assets/logo.png" alt="CIASecured" width="151" height="44">';
const BRAND_WHITE = '<img class="logo" src="assets/logo-white.png" alt="CIASecured" width="151" height="44">';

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
<div class="nav-item"><button class="nav-trigger" type="button" aria-expanded="false" aria-controls="menu-resources"${current === 'resources.html' ? ' data-current="true"' : ''}>Resources</button>
<div class="dropdown dropdown-resources" id="menu-resources" hidden>${RESOURCE_GUIDES.map((g) => `<a href="${g.slug}.html"><strong>${esc(g.code)} guide</strong><small>${esc(g.short)}</small></a>`).join('')}<a href="${TECHNIQUES.slug}.html"><strong>Implementation techniques</strong><small>${esc(TECHNIQUES.short)}</small></a><a href="${CERTIFICATION.slug}.html"><strong>The certification process</strong><small>${esc(CERTIFICATION.short)}</small></a>
<div class="dropdown-foot"><span>Free, plain-English guides.</span><a class="link" href="resources.html">All resources</a></div></div></div>
<div class="nav-item"><button class="nav-trigger" type="button" aria-expanded="false" aria-controls="menu-services">Services</button>
<div class="dropdown dropdown-services" id="menu-services" hidden>${services}
<div class="dropdown-foot"><a class="link" href="services.html">All services</a><a class="link" href="our-approach.html">How a project runs</a></div></div></div>
<div class="nav-item"><button class="nav-trigger" type="button" aria-expanded="false" aria-controls="menu-frameworks">Frameworks</button>
<div class="dropdown dropdown-frameworks" id="menu-frameworks" hidden><div class="fw-cols">${fwCols}</div>
<div class="dropdown-foot"><span>Coverage differs by framework. Each page explains it.</span><a class="link" href="solutions.html">Search all ${FW.length}</a></div></div></div>
<a href="our-approach.html"${here('our-approach.html')}>How we work</a>
<a href="pricing.html"${here('pricing.html')}>Pricing</a>
<a href="about.html"${here('about.html')}>About</a>
</div>
<div class="nav-tools">
<button class="quiet" type="button" data-site-search hidden aria-label="Search this site">${ICON.search}<span class="search-label">Search</span></button>
<a class="btn btn-line btn-small" href="book-a-call.html"${here('book-a-call.html')}>Book a call</a>
<a class="btn btn-small" href="${interestHref('A proposal')}">Get a proposal</a>
</div>
</nav>
</div>
</header>`;
}

function closing(interest) {
  const href = interest ? interestHref(interest) : 'contact.html';
  return `<section class="closing" aria-labelledby="closing-title">
<div class="wrap closing-grid">
<div>
<h2 id="closing-title">Tell us where you are, and where you need to get to.</h2>
<p>A few lines is enough to start. Your enquiry comes straight to our inbox and we reply by email.</p>
<div class="actions"><a class="btn btn-light" href="${href}">Start a conversation</a><a class="btn btn-line" href="book-a-call.html">Book a free call</a></div>
</div>
<div class="contact-card">
<ul class="contact-lines">
<li><span>Email</span><a href="mailto:${SITE.email}">${SITE.email}</a></li>
</ul>
</div>
</div>
</section>`;
}

function footer() {
  const top = ['iso27001-2022', 'cyber-essentials-plus', 'checkpoint-soc2', 'checkpoint-gdpr', 'checkpoint-uk-gdpr', 'nist-csf-2'].map((k) => FW.find((f) => f.key === k));
  return `<footer class="site-footer">
<div class="wrap">
<div class="footer-grid">
<div class="footer-about">
<a class="brand" href="index.html" aria-label="CIASecured, home">${BRAND_WHITE}</a>
<p>A UK consultancy for security and privacy compliance, working with organisations in the UK and internationally.</p>
<p class="footer-contact"><a href="mailto:${SITE.email}">${SITE.email}</a></p>
</div>
<div><h2>Resources</h2><ul>${RESOURCE_GUIDES.map((g) => `<li><a href="${g.slug}.html">${esc(g.code)} guide</a></li>`).join('')}<li><a href="${TECHNIQUES.slug}.html">Implementation techniques</a></li><li><a href="${CERTIFICATION.slug}.html">Certification process</a></li></ul></div>
<div><h2>Services</h2><ul>${SERVICES.map((s) => `<li><a href="${s.slug}.html">${esc(s.title)}</a></li>`).join('')}</ul></div>
<div><h2>Frameworks</h2><ul>${top.map((f) => `<li><a href="${f.href}">${esc(f.label)}</a></li>`).join('')}<li><a href="solutions.html">All ${FW.length} frameworks</a></li></ul></div>
<div><h2>Company</h2><ul><li><a href="our-approach.html">How we work</a></li><li><a href="pricing.html">Pricing</a></li><li><a href="about.html">About</a></li><li><a href="partnerships.html">Partnerships</a></li><li><a href="contact.html">Contact</a></li></ul></div>
</div>
<div class="footer-base">
<span>&copy; 2026 CIASecured</span>
<span>Photographs are illustrative stock images.</span>
<a href="website-information.html">How this website handles enquiries</a>
</div>
</div>
</footer>`;
}

function dialogs() {
  return `<dialog id="site-search-dialog" aria-labelledby="site-search-title">
<div class="dialog-bar"><h2 id="site-search-title">Search this site</h2><button class="dialog-close" type="button">Close</button></div>
<div class="search-body"><label for="site-query">Services, frameworks and pages</label><input id="site-query" type="search" placeholder="For example: ISO 27001, suppliers, GDPR" autocomplete="off">
<p class="search-count" aria-live="polite"></p><ul class="site-search-results"></ul>
<p class="search-fallback" hidden>You can also browse <a href="services.html">our services</a> or <a href="solutions.html">all frameworks</a>.</p></div>
</dialog>`;
}

// The public address. Canonical links, share previews and the sitemap use it,
// so www., *.vercel.app and preview copies never compete with the real site.
const SITE_URL = 'https://ciasecuredgrc.com/';
const today = new Date().toISOString().slice(0, 10);
const urlFor = (file) => (file === 'index.html' ? SITE_URL : SITE_URL + file);
const SHARE_IMAGE = SITE_URL + 'assets/og-image.png';
const ORG_ID = SITE_URL + '#organisation';
const SITE_ID = SITE_URL + '#website';
const FOUNDER = { '@type': 'Person', '@id': SITE_URL + 'about.html#founder', name: 'Adeyemi Famojuro', jobTitle: 'Founder', worksFor: { '@id': ORG_ID }, url: SITE_URL + 'about.html' };
const ORGANISATION = {
  '@type': 'ProfessionalService',
  '@id': ORG_ID,
  name: 'CIASecured',
  legalName: 'CIASecured Ltd',
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: SITE_URL + 'assets/logo.png' },
  image: SHARE_IMAGE,
  description: 'UK-based consultancy helping organisations prepare for ISO/IEC 27001, ISO/IEC 42001, ISO/IEC 27701, SOC 2, GDPR and other security, AI and privacy requirements.',
  email: SITE.email,
  address: { '@type': 'PostalAddress', addressCountry: 'GB' },
  founder: { '@id': FOUNDER['@id'] },
  sameAs: ['https://www.linkedin.com/company/ciasecured/'],
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: SITE.email, availableLanguage: ['English'], url: SITE_URL + 'contact.html' },
  knowsAbout: ['Information security', 'Governance, risk and compliance', 'AI governance', 'Data protection and privacy', 'Third-party risk management', ...FW.map((f) => f.name)],
};
const WEBSITE = { '@type': 'WebSite', '@id': SITE_ID, url: SITE_URL, name: 'CIASecured', publisher: { '@id': ORG_ID }, inLanguage: 'en-GB' };
const plain = (html) => String(html).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const faqData = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) });
const serviceData = (name, description, url, about) => ({ '@type': 'Service', name, serviceType: name, description, url, provider: { '@id': ORG_ID }, ...(about ? { about } : {}) });

// Width and height of a local JPEG or PNG, so browsers reserve the space before it loads.
const imageSizes = new Map();
function imageSize(src) {
  if (imageSizes.has(src)) return imageSizes.get(src);
  let size = null;
  try {
    const b = readFileSync(join(ROOT, src));
    if (b[0] === 0x89 && b[1] === 0x50) size = [b.readUInt32BE(16), b.readUInt32BE(20)];
    else if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i < b.length - 9;) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { size = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; }
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch { size = null; }
  imageSizes.set(src, size);
  return size;
}
const sizeImages = (html) => html.replace(/<img (?![^>]*\bwidth=)([^>]*?)src="(assets\/[^"]+\.(?:jpe?g|png))"([^>]*)>/g, (all, before, src, after) => {
  const size = imageSize(src);
  return size ? `<img ${before}src="${src}" width="${size[0]}" height="${size[1]}"${after}>` : all;
});

// Search titles: what Google shows. The site's own search keeps the short page names.
const TITLE_MAX = 66, DESCRIPTION_MAX = 160;
const fit = (text, max = DESCRIPTION_MAX) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const sentence = cut.lastIndexOf('. ');
  return sentence > 40 ? cut.slice(0, sentence + 1) : cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…';
};

// Phones get the 1280px copy of a photo (see the hero <picture>), so preload the matching one only.
const preloadTags = (src) => {
  if (!src) return '';
  const small = src.replace(/\.jpg$/, '-1280.jpg');
  return small !== src && existsSync(join(ROOT, small))
    ? `<link rel="preload" href="${small}" as="image" fetchpriority="high" media="(max-width: 900px)">\n<link rel="preload" href="${src}" as="image" fetchpriority="high" media="(min-width: 901px)">\n`
    : `<link rel="preload" href="${src}" as="image" fetchpriority="high">\n`;
};
const pages = [];
function page({ file, title, seoTitle, description, current, body, interest, closingBand = true, canonical, index = true, preload, scripts = [], pageType = 'WebPage', schema = [], ogType = 'website' }) {
  const url = urlFor(canonical || file);
  const headTitle = seoTitle || title;
  description = fit(description);
  if (index && headTitle.length > TITLE_MAX) console.warn(`Long search title (${headTitle.length}): ${file}`);
  const share = index ? `<link rel="canonical" href="${url}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="CIASecured">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${esc(headTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SHARE_IMAGE}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="CIASecured: security and privacy compliance consultancy">
<meta name="twitter:card" content="summary_large_image">
` : '';
  // Structured data: who we are, what this page is, where it sits, plus page extras.
  const trail = [];
  const crumbHtml = (body.match(/<ol class="crumbs">([\s\S]*?)<\/ol>/) || [])[1];
  if (crumbHtml) for (const m of crumbHtml.matchAll(/<li>(?:<a href="([^"]+)">([^<]*)<\/a>|<span aria-current="page">([^<]*)<\/span>)<\/li>/g)) {
    trail.push({ name: (m[2] ?? m[3]).replace(/&amp;/g, '&'), item: m[1] ? urlFor(m[1].split('#')[0]) : url });
  }
  const webPage = { '@type': pageType, '@id': url + '#webpage', url, name: headTitle, description, isPartOf: { '@id': SITE_ID }, about: { '@id': ORG_ID }, inLanguage: 'en-GB',
    primaryImageOfPage: { '@type': 'ImageObject', url: SHARE_IMAGE }, ...(trail.length > 1 ? { breadcrumb: { '@id': url + '#breadcrumb' } } : {}) };
  const graph = [ORGANISATION, WEBSITE, webPage, ...(file === 'about.html' || file === 'index.html' ? [FOUNDER] : []),
    ...(trail.length > 1 ? [{ '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: t.item })) }] : []),
    ...schema.map((x) => ({ ...x, mainEntityOfPage: x.mainEntityOfPage ?? { '@id': url + '#webpage' } }))];
  const orgData = index ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>\n` : '';
  const html = `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0f2230">
<meta name="robots" content="${index ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1' : 'noindex,follow'}">
<title>${esc(headTitle)}</title>
<meta name="description" content="${esc(description)}">
${share}${orgData}<link rel="icon" href="assets/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
${preloadTags(preload)}<link rel="preload" href="assets/fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/archivo-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="site.css">
<script src="site.js" defer></script>
${scripts.map((src) => `<script src="${src}" defer></script>
`).join('')}</head>
<body>
${header(current ?? file)}
<main id="main">
${sizeImages(body)}
</main>
${closingBand ? closing(interest) : ''}
${footer()}
${dialogs()}
</body>
</html>
`;
  pages.push({ file, html, title, description, index });
}

const crumbs = (items) => `<ol class="crumbs">${[['index.html', 'Home'], ...items].map(([href, label], i, a) => `<li>${i === a.length - 1 ? `<span aria-current="page">${esc(label)}</span>` : `<a href="${href}">${esc(label)}</a>`}</li>`).join('')}</ol>`;

// Dark photo header used by every inner page.
function pageHead({ bg, crumbItems, h1, lead, extra = '', actions = '', aside = '' }) {
  photo(bg);
  return `<section class="page-head">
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

const serviceCard = (s) => `<a class="photo-card" href="${s.slug}.html">
<div class="img"><img src="${photo(s.photo)}" alt="" loading="lazy" width="640" height="400"></div>
<div class="body"><h3>${esc(s.title)}</h3><p>${esc(s.short)}</p><span class="more">Read more</span></div>
</a>`;

const stageRows = () => `<div class="stage-rows">${STAGES.map((s, i) => `<div class="stage-row">
<h3><span class="num">${i + 1}</span>${s.name}</h3>
<dl><div><dt>What we do</dt><dd>${esc(s.we)}</dd></div><div><dt>What we need from you</dt><dd>${esc(s.you)}</dd></div><div><dt>You come away with</dt><dd>${esc(s.leave)}</dd></div></dl>
</div>`).join('')}</div>`;

const faqBlock = (items) => `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div>`;

// Topics offered in the enquiry form. api/enquiry.js accepts exactly these.
const TOPICS = ['ISO/IEC 27001', 'ISO/IEC 42001', 'ISO/IEC 27701', 'Cyber Essentials Plus', 'SOC 2', 'GDPR or UK GDPR', 'Supplier (third-party) risk', 'Another framework', 'Not sure yet'];

function enquiryForm({ kind, heading, intro, partnership = false }) {
  const partnerSelect = partnership ? `<div class="field"><label for="partnership">Type of partnership <span class="opt">(optional)</span></label>
<select id="partnership" name="partnership"><option value="">Choose one</option><option>Managed service provider</option><option>Technology partner</option><option>Independent assurance professional</option><option>Other collaboration</option></select></div>` : `<div class="field"><label for="topic">What do you need help with? <span class="opt">(optional)</span></label>
<select id="topic" name="topic"><option value="">Choose one</option>${TOPICS.map((t) => `<option>${esc(t)}</option>`).join('')}</select></div>`;
  return `<div class="form-panel" id="enquiry">
<h2>${esc(heading)}</h2>
<p>${esc(intro)}</p>
<form class="business-form" data-kind="${kind}">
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
<div class="field"><label for="info">What are you working on? <span class="opt">(optional)</span></label><textarea id="info" name="info" maxlength="2000" placeholder="For example: a customer wants ISO 27001 by next spring. We have some policies but no risk assessment."></textarea></div>
<div class="form-trap" aria-hidden="true"><label for="website">Leave this field empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<p class="form-privacy">Please leave out passwords, confidential documents and sensitive personal details. <a href="website-information.html">How we handle your details</a></p>
<p class="form-status" role="alert" hidden></p>
<button class="btn" type="submit">Send enquiry</button>
</form>
<div class="enquiry-success" tabindex="-1" hidden>
<span class="tick">${ICON.tick}</span>
<h3>Thank you. Your enquiry has been sent.</h3>
<p>It has reached CIASecured, and we will reply to <strong class="success-email">the email address you gave</strong>.</p>
<p class="success-receipt" hidden>We have also emailed you a confirmation. If it is not in your inbox within a few minutes, please check your spam or junk folder.</p>
<ol><li>We read your enquiry and reply by email, usually with a few questions.</li><li>We arrange a short call to understand your scope and timing.</li><li>If it makes sense for both of us, we send a written proposal with a fixed scope and fee.</li></ol>
<button class="text-btn edit-enquiry" type="button">Send another enquiry</button>
</div>
</div>`;
}

const directContacts = `<ul class="direct">
<li><span>Email</span><a href="mailto:${SITE.email}">${SITE.email}</a></li>
</ul>`;

/* ---------------- Home ---------------- */
// Homepage slides: sharp, untinted photos with a solid text panel.
const SLIDES = [
  { photo: 'slide-engineer', focus: '70% 12%', h1: true, title: '<span>Scope it.</span><span>Fix it.</span><span class="hl">Prove it.</span>',
    text: 'CIASecured gets growing businesses ready for ISO/IEC 27001, ISO/IEC 42001, ISO/IEC 27701 and other security and privacy requirements. We work alongside your team, so the controls still run after we leave.',
    actions: [['#conversation', 'Get a proposal', 'A proposal'], ['services.html', 'Our services']] },
  { photo: 'slide-review', focus: '60% 22%', title: 'ISO/IEC 27001, explained step by step.',
    text: 'What the standard asks for, how to implement it, and what the auditor checks at Stage 1 and Stage 2.',
    actions: [['iso-27001-guide.html', 'Read the ISO 27001 guide'], ['certification-process.html', 'How certification works']] },
  { photo: 'slide-analyst', focus: '75% 18%', title: 'Using AI? Govern it with ISO/IEC 42001.',
    text: 'How to assess AI risks and impacts, control the AI life cycle and prepare for certification.',
    actions: [['iso-42001-guide.html', 'Read the ISO 42001 guide'], ['implementation-techniques.html', 'Implementation techniques']] },
  { photo: 'slide-datacentre', focus: '80% 30%', title: 'Show you handle personal data properly with ISO/IEC 27701.',
    text: 'Build a privacy information management system on its own or alongside ISO/IEC 27001.',
    actions: [['iso-27701-guide.html', 'Read the ISO 27701 guide'], ['#conversation', 'Talk to us', 'ISO/IEC 27701']] },
];
SLIDES.forEach((s) => { photo(s.photo); photo(s.photo + '-1280'); });

const slideAction = ([href, label, plan], i) => `<a class="btn${i ? ' btn-line' : ''}" href="${href}"${plan ? ` data-plan="${esc(plan)}"` : ''}>${label}</a>`;
const slider = `<section class="slider" aria-roledescription="carousel" aria-label="Highlights">
<div class="slides">
${SLIDES.map((s, i) => `<div class="slide${i === 0 ? ' is-active' : ''}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${SLIDES.length}"${i === 0 ? '' : ' inert'}>
<picture><source media="(max-width: 900px)" srcset="assets/photos/${s.photo}-1280.jpg"><img src="assets/photos/${s.photo}.jpg" alt="" width="2560" height="1709" style="object-position: ${s.focus}"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy"'}></picture>
<div class="wrap slide-inner"><div class="slide-panel">
${s.h1 ? `<h1 class="slide-title big">${s.title}</h1>` : `<h2 class="slide-title">${s.title}</h2>`}
<div class="slide-copy"><p>${s.text}</p>
<div class="actions">${s.actions.map(slideAction).join('')}</div></div>
</div></div>
</div>`).join('\n')}
</div>
<div class="slider-controls" hidden>
<button class="slider-prev" type="button" aria-label="Previous slide"></button>
<div class="slider-dots">${SLIDES.map((_, i) => `<button type="button" aria-label="Show slide ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('')}</div>
<button class="slider-next" type="button" aria-label="Next slide"></button>
</div>
</section>`;

// Resource cards, used on the homepage and the Resources page.
const RES_CARDS = [
  ...RESOURCE_GUIDES.map((g) => ({ href: `${g.slug}.html`, title: `${g.code} guide`, text: g.short, photo: g.photo })),
  { href: `${TECHNIQUES.slug}.html`, title: 'Implementation techniques', text: TECHNIQUES.short, photo: 'team-table' },
  { href: `${CERTIFICATION.slug}.html`, title: 'The certification process', text: CERTIFICATION.short, photo: 'agreement' },
];
const resourceGrid = () => `<div class="res-grid">${RES_CARDS.map((c) => `<a class="res-card" href="${c.href}"><div class="img"><img src="${photo(c.photo)}" alt="" loading="lazy" width="1920" height="1280"></div><div class="body"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><span class="more">Read the guide</span></div></a>`).join('')}</div>`;

// The situations that usually bring a business to us, and where we start.
// These are typical requests, not quotes from named clients.
const SITUATIONS = [
  ['Our biggest customer wants ISO 27001 before the contract renews.', 'A gap assessment against ISO/IEC 27001:2022', 'iso-27001-guide.html'],
  ['We have started using AI and need to show it is governed properly.', 'An AI system inventory and ISO/IEC 42001 gap assessment', 'iso-42001-guide.html'],
  ['We are expanding into Europe and need to get privacy right.', 'Mapping the personal data you hold, then ISO/IEC 27701', 'iso-27701-guide.html'],
  ['A tender asks how we manage the security of our suppliers.', 'A supplier inventory and simple risk tiers', 'third-party-risk-management.html'],
];

const VALUES = [
  ['chat', 'Plain English', 'No jargon. No template packs.', 'We explain what each requirement means for your business, and write documents around how you actually work.'],
  ['team', 'Your team, involved', 'Built to keep running.', 'Every action has an owner on your side, so the controls still work after we hand over.'],
  ['folder', 'Evidence as you go', 'No scramble in audit week.', 'Evidence is gathered while the work happens and filed against each requirement an auditor will check.'],
];

const TRUST = [
  { id: 'independent', tab: 'Independent by design', photo: 'compliance-meeting', title: 'We prepare you. An independent body certifies you.',
    text: ['We never issue the certificate or the SOC 2 report ourselves. That is done by an accredited certification body or a licensed CPA firm, and keeping the roles separate is what makes the result worth having.', 'It also means we can tell you plainly where you stand, before you pay for an external audit.'],
    link: ['certification-process.html', 'How certification works'] },
  { id: 'scope', tab: 'Scope agreed up front', photo: 'agreement', title: 'A written scope and fee before any work starts.',
    text: ['We do not sell fixed packages. After a first conversation you get a written proposal with the scope, the deliverables and the fee.', 'We start from what you already have, so you do not pay twice for policies or controls that already work.'],
    link: ['pricing.html', 'How we price'] },
  { id: 'method', tab: `One method, ${FW.length} frameworks`, photo: 'analyst-monitors', title: 'The same five stages, whichever framework you need.',
    text: ['ISO/IEC 27001, ISO/IEC 42001, ISO/IEC 27701, SOC 2, GDPR, NIST CSF, PCI DSS and the rest all run through Scope, Assess, Treat, Document and Verify.', 'Each framework page states plainly how deep our coverage goes.'],
    link: ['solutions.html', `See all ${FW.length} frameworks`] },
];

const STAGE_LINES = {
  Scope: 'Agree what is in and out, and record what you already have.',
  Assess: 'Check every requirement and attach the evidence that exists.',
  Treat: 'Turn the gaps into owned actions and work through them with you.',
  Document: 'Write policies and procedures that match how you work.',
  Verify: 'Review the evidence as an auditor would, then hand over.',
};

// Homepage card: the next few free call times (filled in by site.js), linking to the booking page.
const callTeaser = `<div class="call-teaser" data-next-slots>
<div class="call-teaser-head"><span class="call-teaser-icon">${ICON.video}</span><div><p class="call-teaser-title">Prefer to talk it through?</p><p class="call-teaser-sub">Book a free 30-minute Google Meet call.</p></div></div>
<ul class="slot-chips" hidden></ul>
<a class="btn btn-light btn-small" href="book-a-call.html">Choose a time</a>
</div>`;

const stripLinks = (hidden) => FW.map((f) => `<li><a href="${f.href}"${hidden ? ' tabindex="-1"' : ''}>${esc(f.label)}</a></li>`).join('');

page({
  file: 'index.html',
  title: 'CIASecured | Security, AI and privacy compliance consultancy',
  seoTitle: 'CIASecured | ISO 27001, AI & Privacy Compliance Consultancy',
  description: 'UK-based consultancy helping organisations implement ISO/IEC 27001, 42001 and 27701, SOC 2 and GDPR, and prepare for certification. Free guides to each standard.',
  schema: [faqData(HOME_FAQ)],
  closingBand: false,
  preload: photo(SLIDES[0].photo),
  body: `${slider}

<div class="fw-strip">
<p class="fw-strip-label">Frameworks we prepare you for</p>
<div class="fw-strip-track"><ul class="fw-strip-list">${stripLinks(false)}</ul><ul class="fw-strip-list" aria-hidden="true">${stripLinks(true)}</ul></div>
</div>

<section class="section bg-white" aria-labelledby="value-title">
<div class="wrap split-block">
<div class="framed"><img class="photo" src="${photo('laptop-collaboration')}" alt="" loading="lazy" width="1920" height="1282"></div>
<div>
<h2 id="value-title">Security compliance, without it becoming a second job.</h2>
<p>Customers, tenders and regulators now ask for proof that you protect data and use AI responsibly. In a growing business, that work usually lands on someone who already has a full-time role.</p>
<p>We take the weight off. We work out what actually applies to you, close the gaps with your team and organise the evidence so a customer or an auditor can follow it.</p>
<p>We are a UK consultancy working with organisations in the UK and internationally.</p>
<div class="actions"><a class="btn" href="#conversation" data-plan="A proposal">Get a proposal</a><a class="btn btn-ink" href="book-a-call.html">Book a free call</a></div>
</div>
</div>
</section>

<section class="section bg-mist" aria-labelledby="familiar-title">
<div class="wrap familiar">
<div class="familiar-intro">
<h2 id="familiar-title">Sound familiar?</h2>
<p>These are the situations that most often bring businesses to us. Each one has a sensible first step.</p>
<p><a class="link" href="#conversation">Tell us about yours</a></p>
</div>
<div class="familiar-grid">${SITUATIONS.map(([quote, start, href]) => `<article class="situation"><span class="mark" aria-hidden="true">&ldquo;</span><blockquote>${esc(quote)}</blockquote><p class="start">Where we start<br><a href="${href}">${esc(start)}</a></p></article>`).join('')}</div>
</div>
</section>

<section class="section bg-white values-band" aria-labelledby="values-title">
<div class="wrap">
<div class="head center"><h2 id="values-title">How we work with you</h2></div>
<ul class="values">${VALUES.map(([icon, title, tagline, text]) => `<li class="value">${ICON[icon]}<h3>${title}</h3><p class="tagline">${tagline}</p><p>${text}</p></li>`).join('')}</ul>
</div>
</section>

<section class="section dark" aria-labelledby="trust-title">
<div class="wrap trust-tabs" data-tabs>
<div class="head"><h2 id="trust-title">Why businesses trust CIASecured</h2></div>
<div role="tablist" aria-label="Why businesses trust CIASecured">${TRUST.map((t, i) => `<button role="tab" type="button" id="trust-tab-${t.id}" aria-controls="trust-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t.tab}</button>`).join('')}</div>
${TRUST.map((t, i) => `<div class="trust-panel" role="tabpanel" id="trust-${t.id}" aria-labelledby="trust-tab-${t.id}"${i === 0 ? '' : ' hidden'}>
<img src="${photo(t.photo)}" alt="" loading="lazy" width="1920" height="1280">
<div><h3>${t.title}</h3>${t.text.map((p) => `<p>${p}</p>`).join('')}<div class="actions"><a class="btn btn-light" href="${t.link[0]}">${t.link[1]}</a></div></div>
</div>`).join('\n')}
</div>
</section>

<section class="section bg-white" id="how" aria-labelledby="how-title">
<div class="wrap">
<div class="head split"><div><h2 id="how-title">From first call to audit-ready</h2></div><p>The same five stages run under every project, whichever standard you need. How long each takes depends on your size and what already exists, so we plan it with you.</p></div>
<ol class="timeline">${STAGES.map((s) => `<li><h3>${s.name}</h3><p>${esc(STAGE_LINES[s.name])}</p><p class="leave"><strong>You come away with</strong>${esc(s.leave)}</p></li>`).join('')}</ol>
<div class="actions"><a class="btn btn-line" href="our-approach.html">More on how we work</a><a class="btn btn-line" href="certification-process.html">The certification process</a></div>
</div>
</section>

<section class="section bg-mist" aria-labelledby="faq-title">
<div class="wrap faq-grid">
<div><h2 id="faq-title">Common questions</h2><p class="muted" style="margin-top:16px">Anything else, just ask. <a class="link" href="#conversation">Start a conversation</a></p></div>
<div>${faqBlock(HOME_FAQ)}</div>
</div>
</section>

<section class="section dark" id="conversation" aria-labelledby="conversation-title">
<div class="wrap talk">
<div>
<h2 id="conversation-title">Start a conversation</h2>
<p class="lead">Tell us what is driving it and where you are now. A few lines is enough, and you do not need to know which standard to ask for.</p>
<ul class="talk-points">
<li><strong>Your enquiry comes straight to us</strong><span>Send it here and you will see a confirmation on screen straight away, followed by a confirmation email.</span></li>
<li><strong>A useful first reply</strong><span>We reply by email to understand your situation and arrange a call if it helps.</span></li>
<li><strong>No commitment</strong><span>Nothing is agreed until you accept a written proposal.</span></li>
</ul>
${callTeaser}
<ul class="contact-lines">
<li><span>Prefer email?</span><a href="mailto:${SITE.email}">${SITE.email}</a></li>
</ul>
</div>
${enquiryForm({ kind: 'contact', heading: 'Send us an enquiry', intro: 'It takes about a minute. We reply to the email address you give.' })}
</div>
</section>`,
});

/* ---------------- Services index ---------------- */
page({
  file: 'services.html',
  title: 'Services | CIASecured',
  seoTitle: 'Security, Privacy & Compliance Consulting Services | CIASecured',
  pageType: 'CollectionPage',
  description: 'Audit and compliance, third-party risk, governance and risk, security implementation, privacy programmes and assurance preparation.',
  interest: 'Services',
  body: `${pageHead({ bg: 'technology-infrastructure', crumbItems: [['services.html', 'Services']], h1: 'Services', lead: 'Six kinds of work, usually combined. Each one is scoped to what you already have, so you only pay for what is missing.', actions: `<a class="btn btn-light" href="contact.html">Describe your situation</a><a class="btn btn-line" href="our-approach.html">How a project runs</a>` })}
<section class="section bg-ivory"><div class="wrap">
<div class="card-grid three">${SERVICES.map(serviceCard).join('')}</div>
<p class="callout" style="margin-top:36px"><strong>Not included unless agreed.</strong> ${esc(NOT_INCLUDED)}</p>
</div></section>`,
});

/* ---------------- Service pages ---------------- */
const SERVICE_TITLES = {
  'audit-compliance': 'Audit & Compliance Readiness Consultancy | CIASecured',
  'third-party-risk-management': 'Third-Party Risk Management (TPRM) Consultancy | CIASecured',
  'governance-risk': 'Governance, Risk & Compliance (GRC) Consultancy | CIASecured',
  'security-implementation': 'Security Controls Implementation Consultancy | CIASecured',
  'privacy-programmes': 'Privacy Programme & GDPR Compliance Consultancy | CIASecured',
  'assurance-preparation': 'Audit Evidence & Assurance Preparation | CIASecured',
};
// Written from each service's own page copy; at most 160 characters.
const SERVICE_DESCRIPTIONS = {
  'audit-compliance': 'Audit readiness for ISO/IEC 27001, SOC 2, PCI DSS and more: gap assessment, remediation plan, policies and an evidence register your auditor can follow.',
  'third-party-risk-management': 'Third-party risk management: list your suppliers, decide which ones matter, review them in proportion to the risk and keep the reviews going.',
  'governance-risk': 'Governance and risk set-up: an agreed scope, a risk method and register, and clear owners, so later security and compliance decisions are easier to defend.',
  'security-implementation': 'Security controls your team can keep running: access reviews, change management, backups, logging and incident handling, with procedures that fit your systems.',
  'privacy-programmes': 'Privacy programmes for GDPR, UK GDPR and similar laws: map the personal data you hold, then put records of processing, notices and procedures in place.',
  'assurance-preparation': 'Assurance preparation: we gather your scattered evidence, check it against each requirement and tell you plainly what is ready for the auditor and what is not.',
};
for (const s of SERVICES) {
  if (!SERVICE_TITLES[s.slug]) throw new Error('No search title for service ' + s.slug);
  if (!SERVICE_DESCRIPTIONS[s.slug] || SERVICE_DESCRIPTIONS[s.slug].length > 160) throw new Error('Search description missing or too long for ' + s.slug);
}
for (const s of SERVICES) {
  const related = SERVICES.filter((o) => o.slug !== s.slug).slice(0, 3);
  page({
    file: `${s.slug}.html`,
    title: `${s.title} | CIASecured`,
    seoTitle: SERVICE_TITLES[s.slug],
    description: SERVICE_DESCRIPTIONS[s.slug],
    schema: [serviceData(s.title, SERVICE_DESCRIPTIONS[s.slug], urlFor(`${s.slug}.html`))],
    interest: s.title,
    body: `${pageHead({ bg: s.photo, crumbItems: [['services.html', 'Services'], [`${s.slug}.html`, s.title]], h1: s.h1, lead: s.lead,
      actions: `<a class="btn btn-light" href="${interestHref(s.title)}">Talk to us about this</a><a class="btn btn-line" href="pricing.html">How we price</a>`,
      aside: asideBox('Usually needed when', s.when) })}
<section class="section bg-ivory"><div class="wrap cols-2">
<div><h2>The work, step by step</h2><p class="muted" style="margin-top:14px">The same five stages run underneath every project. These are the parts that matter most for ${esc(s.title.toLowerCase())}.</p></div>
<ol class="steps">${s.steps.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
</div></section>
<section class="section bg-white"><div class="wrap cols-even">
<div class="rounded-photo"><img src="${photo(s.photo)}" alt="" loading="lazy"></div>
<div><h2>What you will have at the end</h2><p class="muted" style="margin:14px 0 22px">We confirm the exact list in the proposal, before any work starts.</p>
<ul class="tick-list">${s.outputs.map(([h, p]) => `<li><strong>${esc(h)}</strong><span>${esc(p)}</span></li>`).join('')}</ul></div>
</div></section>
<section class="section bg-ivory"><div class="wrap">
<p class="callout"><strong>Not included unless agreed.</strong> ${esc(NOT_INCLUDED)}</p>
<div class="head" style="margin-top:56px"><h2>Often combined with</h2></div>
<div class="card-grid three">${related.map(serviceCard).join('')}</div>
</div></section>`,
  });
}

/* ---------------- How we work ---------------- */
page({
  file: 'our-approach.html',
  title: 'How we work | CIASecured',
  seoTitle: 'How We Work: Scope, Assess, Treat, Document, Verify | CIASecured',
  description: 'How a CIASecured project runs: scope, assess, treat, document and verify, with what we do and what we need from you at each stage.',
  interest: 'How we work',
  body: `${pageHead({ bg: 'implementation-engineer', crumbItems: [['our-approach.html', 'How we work']], h1: 'How a project runs, from the first call to handover', lead: 'The same five stages for every framework. Here is what happens in each one, what we need from you, and what you will have at the end.', actions: `<a class="btn btn-light" href="contact.html">Start with a conversation</a><a class="btn btn-line" href="pricing.html">How we price</a>` })}
<section class="section bg-ivory"><div class="wrap">${stageRows()}</div></section>
<section class="section bg-white"><div class="wrap cols-even">
<div><h2>Things we hold to</h2>
<ul class="tick-list" style="margin-top:26px">
<li><strong>We start from what you already have.</strong><span>Existing policies, tools and habits are kept where they work. You should not pay twice for the same thing.</span></li>
<li><strong>Every action has one owner.</strong><span>Each action has a name and a date next to it.</span></li>
<li><strong>Documents describe how you really work.</strong><span>If a procedure does not match practice, an auditor will notice, and so will your staff.</span></li>
<li><strong>You can run it without us afterwards.</strong><span>The handover covers what is done, what is open and who looks after it next.</span></li>
</ul></div>
<div class="rounded-photo"><img src="${photo('team-table')}" alt="" loading="lazy"></div>
</div></section>`,
});

/* ---------------- About ---------------- */
const ABOUT_WORK = [
  ['ISO/IEC 27001', 'Information security management and risk-based controls.', 'iso-27001-guide.html'],
  ['ISO/IEC 27701', 'Privacy information management and responsibilities for personal information.', 'iso-27701-guide.html'],
  ['ISO/IEC 42001', 'AI management, accountability and responsible organisational oversight.', 'iso-42001-guide.html'],
  ['ISO/IEC 27090', 'Guidance on understanding and addressing security threats to AI systems.', ''],
  ['Cyber Essentials Plus', 'Readiness support and practical improvements across the five technical control areas.', 'framework-cyber-essentials-plus.html'],
  ['SOC 2 and wider GRC', 'Organising controls, responsibilities and supporting evidence.', 'framework-checkpoint-soc2.html'],
];
const ABOUT_PRINCIPLES = [
  ['Clear ownership', 'People know what they are responsible for and when action is required.'],
  ['Practical controls', 'Improvements fit your risks and the way you work.'],
  ['Operational evidence', 'Records show what was done, what was decided and how issues were followed through.'],
  ['Review and improvement', 'Controls are checked for effectiveness and adjusted as circumstances change.'],
  ['Sustainable handover', 'Your team can keep the arrangements running after the engagement ends.'],
];
const FOUNDER_CREDENTIALS = ['ISO/IEC 27001 Lead Auditor', 'ISO/IEC 27701 Lead Auditor', 'ISO/IEC 42001 Lead Auditor', 'SOC 2 Lead Implementer', 'ISC2 Certified in Cybersecurity'];

page({
  file: 'about.html',
  title: 'About | CIASecured',
  seoTitle: 'About CIASecured | Security & Privacy Compliance Consultancy',
  pageType: 'AboutPage',
  description: 'CIASecured Ltd is a UK-based consultancy helping organisations strengthen information security, privacy and AI governance with controls that work in practice.',
  closingBand: false,
  body: `<div class="about-page">${pageHead({ bg: 'team-table', crumbItems: [['about.html', 'About']], h1: 'Security embedded in everyday work.', lead: 'Evidence that it operates in practice. CIASecured Ltd is a UK-based consultancy helping organisations strengthen information security, privacy management and AI governance.' })}

<section class="section bg-ivory" aria-labelledby="founder-title"><div class="wrap">
<div class="founder">
<div class="founder-id">
<span class="founder-avatar" aria-hidden="true">AF</span>
<div><p class="kicker">Meet our founder</p><h2 id="founder-title">Adeyemi Famojuro</h2><p class="founder-role">Founder, CIASecured</p></div>
</div>
<div class="founder-body">
<p class="founder-lead">An information security and governance, risk and compliance professional with experience in cyber risk assessment, ISO 27001 alignment, control reviews, technology project delivery and operational leadership.</p>
<ul class="badge-list" aria-label="Credentials">${FOUNDER_CREDENTIALS.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
<details class="reveal">
<summary>Read Adeyemi's background</summary>
<div class="reveal-body">
<p>Across more than 20 technology project and web application reviews, he has assessed threats, vulnerabilities and business impacts, working with technical stakeholders to agree proportionate treatment actions.</p>
<p>As Information Security and GRC Lead in a healthcare SaaS organisation, his work includes developing an ISO 27001 alignment roadmap, preparing policies and risk records, reviewing selected control evidence and advising senior leadership on material risks and improvement priorities.</p>
<p>His earlier experience includes technology project management and operational responsibilities supporting up to 100 employees. That background shapes his practical approach: understanding business needs, explaining requirements clearly and helping people adopt security processes in their daily work.</p>
<p>He founded CIASecured to help organisations build security that is understood, practised and supported by evidence, not simply documented for an assessment.</p>
</div>
</details>
</div>
</div>
</div></section>

<section class="section bg-white" aria-labelledby="purpose-title"><div class="wrap cols-even">
<div>
<p class="kicker">Why we exist</p>
<h2 id="purpose-title">Implementation has to go beyond documents.</h2>
<div class="copy" style="margin-top:20px">
<p>Policies matter, but their value comes from what people do: how access is managed, information is protected, risks are addressed and decisions are reviewed.</p>
<p>We connect requirements with practical controls, clear responsibilities and evidence that those controls work. Whether you are answering a customer, preparing for certification or improving what you already have, we help turn expectations into manageable actions.</p>
</div>
</div>
<div class="rounded-photo"><img src="${photo('compliance-meeting')}" alt="" loading="lazy"></div>
</div></section>

<section class="section bg-mist" aria-labelledby="work-title"><div class="wrap">
<div class="head split"><div><p class="kicker">What we do</p><h2 id="work-title">Assessment to assurance, scoped around you.</h2></div><p>Gap assessments, risk management, policies and procedures, control implementation, evidence review and assurance preparation. We agree the scope around your needs, what you already have and the resources available.</p></div>
<ul class="work-grid">${ABOUT_WORK.map(([name, text, href]) => `<li>${href ? `<a href="${href}">` : '<div>'}<h3>${esc(name)}</h3><p>${esc(text)}</p>${href ? '<span class="more">Learn more</span></a>' : '</div>'}</li>`).join('')}</ul>
</div></section>

<section class="section bg-white" aria-labelledby="approach-title"><div class="wrap">
<div class="head split"><div><p class="kicker">Our approach</p><h2 id="approach-title">Implementation that becomes daily practice.</h2></div><p>A completed policy is a starting point. We work alongside your team to turn it into activities people understand, carry out and can demonstrate.</p></div>
<ol class="principles">${ABOUT_PRINCIPLES.map(([title, text], i) => `<li><span class="num">${i + 1}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></li>`).join('')}</ol>
<details class="reveal">
<summary>See an example: access control</summary>
<div class="reveal-body">
<p>An access-control policy should show up as appropriate permissions, regular access reviews and prompt removal of accounts when people leave.</p>
<p>The supporting records should show that these activities happened, who completed them and how exceptions were handled. That is the connection we help you build between what the policy says and what actually happens.</p>
</div>
</details>
<p class="callout about-note"><strong>A note on evidence.</strong> Evidence does not mean an organisation is completely secure. It shows what is working, exposes weaknesses and supports informed decisions.</p>
</div></section>


<section class="section dark" aria-labelledby="independent-title"><div class="wrap">
<div class="head split"><div><h2 id="independent-title">Independent preparation and assurance</h2></div><p>We provide consultancy, implementation and readiness support. Our role is to help you understand the requirements, put appropriate arrangements in place and prepare evidence that reflects how you operate.</p></div>
<div class="pricing-grid">
<article class="stage-card"><h3>We do not certify or attest</h3><p style="margin-top:10px">We do not issue certifications or SOC 2 reports. Those decisions stay with certification bodies and qualified assessors.</p></article>
<article class="stage-card"><h3>We do not give legal advice</h3><p style="margin-top:10px">Where a question needs a lawyer, we will tell you, and work alongside your legal adviser if you have one.</p></article>
<article class="stage-card"><h3>We do not sell fixed packages</h3><p style="margin-top:10px">Every proposal is scoped to your situation. <a class="link" href="pricing.html">How we price</a></p></article>
</div>
</div></section>

<section class="section bg-ivory about-close" aria-labelledby="about-close-title"><div class="wrap">
<div class="about-close-card">
<div>
<h2 id="about-close-title">Start a conversation</h2>
<p>Tell us what is driving your requirements and where you are today. We will help you identify a sensible next step.</p>
<div class="actions"><a class="btn" href="book-a-call.html">Book a free introductory call</a><a class="btn btn-line" href="contact.html">Send an enquiry</a></div>
</div>
<p class="about-tagline">Security understood.<br><span>Responsibility shared.</span></p>
</div>
<p class="about-partners">We also partner with managed service providers, technology vendors and independent assessors. <a class="link" href="partnerships.html">About partnerships</a></p>
</div></section></div>`,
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
  seoTitle: 'Pricing: Fixed-Scope Compliance Proposals | CIASecured',
  schema: [faqData(PRICING_FAQ)],
  description: 'How CIASecured prices security and compliance work: a written proposal with a fixed scope, deliverables and fee after a first conversation.',
  closingBand: false,
  body: `${pageHead({ bg: 'team-review', crumbItems: [['pricing.html', 'Pricing']], h1: 'Pricing', lead: 'We do not publish package prices, because two projects for the same framework rarely need the same work. After a first conversation we send a written proposal with a fixed scope, deliverables and fee.', actions: `<a class="btn btn-light" href="#enquiry">Ask for a proposal</a>`, aside: asideBox('What affects the fee', ['How many services, sites and systems are in scope', 'What is already in place', 'How much your own team does', 'Whether you want support afterwards']) })}
<section class="section bg-ivory"><div class="wrap">
<div class="head split"><div><h2>Three ways to work with us</h2></div><p>Most clients start with an assessment. The fee for each is quoted after we understand your scope.</p></div>
<div class="pricing-grid">${OFFERS.map((o) => `<article class="offer${o.featured ? ' featured' : ''}">
<div><h3>${o.name}</h3><p class="muted">${o.line}</p></div>
<ul class="check-list">${o.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
<button class="btn${o.featured ? ' btn-light' : ' btn-line'}" type="button" data-plan="${esc(o.plan)}">Ask about ${o.name.toLowerCase()}</button>
</article>`).join('')}</div>
</div></section>
<section class="section bg-stone"><div class="wrap form-layout">
<div class="stack"><h2>Ask for a proposal</h2><p class="muted">Tell us a little about your organisation and what you need. We will come back to arrange a conversation, then send a written proposal.</p>${directContacts}</div>
${enquiryForm({ kind: 'pricing', heading: 'Your details', intro: 'Send your details securely and we will reply by email. Nothing is committed until you agree a proposal.' })}
</div></section>
<section class="section bg-ivory"><div class="wrap faq-grid"><div><h2>Questions about fees</h2></div><div>${faqBlock(PRICING_FAQ)}</div></div></section>`,
});

/* ---------------- Contact ---------------- */
page({
  file: 'contact.html',
  title: 'Contact | CIASecured',
  seoTitle: 'Contact CIASecured | Security & Compliance Enquiries',
  pageType: 'ContactPage',
  description: 'Contact CIASecured about ISO/IEC 27001, SOC 2, GDPR, AI governance, audit readiness and other security and privacy compliance support. We reply by email.',
  closingBand: false,
  body: `${pageHead({ bg: 'code-review', crumbItems: [['contact.html', 'Contact']], h1: 'Get in touch', lead: 'Tell us what you are working on. Your enquiry comes straight to our inbox, and we reply by email.' })}
<section class="section bg-ivory"><div class="wrap form-layout">
<div class="stack">
${directContacts}
<div class="aside-box light" style="margin-top:24px"><h2>Useful to mention</h2><ul><li>What is driving it: a customer, an audit date, a regulator</li><li>The framework, if you know it</li><li>Rough size: people, locations, main systems</li><li>Any deadline</li></ul></div>
</div>
${enquiryForm({ kind: 'contact', heading: 'Send us an enquiry', intro: 'Your message comes straight to CIASecured. We will reply by email.' })}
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
  seoTitle: 'Partnerships for MSPs, Vendors & Assessors | CIASecured',
  description: 'Partner with CIASecured: managed service providers, technology vendors and independent assessors working together on security and compliance projects.',
  current: 'about.html',
  closingBand: false,
  body: `${pageHead({ bg: 'agreement', crumbItems: [['about.html', 'About'], ['partnerships.html', 'Partnerships']], h1: 'Working with other firms', lead: 'We partner with firms whose work complements ours. If that sounds like you, tell us how you work and what your clients need.' })}
<section class="section bg-ivory"><div class="wrap">
<div class="card-grid three">${PARTNERS.map(([h, p, v, img]) => `<article class="photo-card"><div class="img"><img src="${photo(img)}" alt="" loading="lazy"></div><div class="body"><h3>${h}</h3><p>${p}</p><button class="btn btn-line" type="button" data-partner="${v}" style="align-self:flex-start;margin-top:auto">Start a conversation</button></div></article>`).join('')}</div>
<p class="note">Any assurance work stays subject to the relevant independence rules and the roles we agree.</p>
</div></section>
<section class="section bg-white"><div class="wrap cols-2">
<div><h2>How a partnership works</h2></div>
<ol class="steps">
<li><h3>Talk it through</h3><p>Your expertise, your clients' needs and where we would fit.</p></li>
<li><h3>Agree the roles</h3><p>Scope, communication, commercial terms and any independence boundaries, in writing.</p></li>
<li><h3>Deliver</h3><p>Ownership and client communication stay clear throughout each engagement.</p></li>
<li><h3>Review</h3><p>What worked, what to change and whether to continue.</p></li>
</ol>
</div></section>
<section class="section bg-stone"><div class="wrap form-layout">
<div class="stack"><h2>Tell us about your firm</h2><p class="muted">A short description is enough. We will reply to arrange a conversation.</p>${directContacts}</div>
${enquiryForm({ kind: 'partnership', heading: 'Partnership enquiry', intro: 'Your message comes straight to CIASecured. We will reply by email.', partnership: true })}
</div></section>`,
});

/* ---------------- Framework directory ---------------- */
function directory({ file, title, h1, lead, crumb, canonical }) {
  page({
    file, title, canonical,
    seoTitle: file === 'solutions.html' ? 'Security, Privacy & AI Frameworks We Support | CIASecured' : undefined,
    pageType: 'CollectionPage',
    schema: [{ '@type': 'ItemList', name: 'Frameworks and regulations', numberOfItems: FW.length, itemListElement: FW.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.name, url: urlFor(f.href) })) }],
    description: `All ${FW.length} frameworks and regulations in the CIASecured library, with the coverage of each stated plainly.`,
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
<div><h2>What the coverage labels mean</h2></div>
<div><ul class="tick-list">${Object.values(COVERAGE).map((c) => `<li><strong>${c.tag}</strong><span>${esc(c.text)}</span></li>`).join('')}</ul>
<p class="note">Being in our library does not mean full assessment coverage, accreditation or a certification guarantee. ISO/IEC 27090 is planned and not yet available.</p></div>
</div></section>`,
  });
}
directory({ file: 'solutions.html', title: 'Frameworks | CIASecured', h1: 'Frameworks', crumb: 'Frameworks', lead: `All ${FW.length} frameworks and regulations in our library. Search by name or filter by area. Each page explains what the framework involves and how deeply we cover it.` });
directory({ file: 'standards.html', title: 'Standards and regulations | CIASecured', h1: 'Standards and regulations', crumb: 'Standards', canonical: 'solutions.html', lead: 'The standards and regulations we work with, and how deeply we cover each. This is the same list as our frameworks page.' });

/* ---------------- Framework pages ---------------- */
// Honest search wording: ISO standards are implemented, attestations prepared for, laws complied with.
const fwKind = (f) => /^ISO/.test(f.label) ? 'Implementation Consultancy' : ['SOC 2', 'SOX ITGC', 'Cyber Essentials Plus'].includes(f.label) ? 'Readiness Consultancy' : 'Compliance Consultancy';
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
    seoTitle: `${f.label} ${fwKind(f)} | CIASecured`,
    description: `Consultancy for ${f.label}${nameLine ? ` (${f.name})` : ''}: what it involves, who needs it and how CIASecured helps you prepare. ${copy.who}`,
    schema: [serviceData(`${f.label} ${fwKind(f).toLowerCase()}`, `${copy.about}`.slice(0, 300), urlFor(f.href), { '@type': 'Thing', name: f.name })],
    current: 'solutions.html',
    interest: f.label,
    body: `${pageHead({ bg: GROUP_PHOTO[f.group], crumbItems: [['solutions.html', 'Frameworks'], [f.href, f.label]], h1: f.label, lead: nameLine,
      extra: `<p class="ref-line"><span class="ref">Edition in our library: ${esc(f.edition)}</span> ${tag}</p>`,
      actions: `<a class="btn btn-light" href="${interestHref(f.label)}">Talk to us about ${esc(f.label)}</a><a class="btn btn-line" href="solutions.html">All frameworks</a>`,
      aside: asideBox('Questions we will ask first', f.questions) })}
<section class="section bg-ivory"><div class="wrap cols-2">
<div><h2>What it involves</h2></div>
<div class="copy measure"><p class="lead" style="font-size:1.1875rem">${esc(copy.about)}</p><p class="callout" style="margin-top:22px"><strong>Who usually needs it.</strong> ${esc(copy.who)}</p></div>
</div></section>
<section class="section bg-white"><div class="wrap cols-2">
<div><h2>How we would approach it</h2><p class="muted" style="margin-top:14px">The same five stages as every project, applied to ${esc(f.label)}.</p></div>
<ol class="steps">${STAGES.map((s) => `<li><h3>${s.name}</h3><p>${esc(s.leave)}</p></li>`).join('')}</ol>
</div></section>
<section class="section bg-stone"><div class="wrap cols-2">
<div><h2>How deeply we cover it</h2></div>
<div class="stack"><div class="panel"><p>${tag}</p><p style="margin-top:12px">${esc(cov.text)}</p></div>
<p class="callout">Framework names describe the area we can support. They do not imply accreditation, legal advice or a certification guarantee. The authoritative criteria and any independent assessment are confirmed for each project.</p></div>
</div></section>
<section class="section bg-ivory"><div class="wrap">
<div class="head"><h2>Related frameworks</h2></div>
<ul class="fw-table">${related.map((r) => `<li><a href="${r.href}"><h3>${esc(r.label)}</h3><span class="full">${esc(r.name !== r.label ? r.name : r.edition)}</span><span class="meta"><span class="small muted">${r.group}</span><span><span class="tag${r.coverage === 'checkpoint' ? '' : ' tag-strong'}">${COVERAGE[r.coverage].tag}</span></span></span></a></li>`).join('')}</ul>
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
<div><h2>What happens to an enquiry</h2></div>
<ul class="tick-list">
<li><strong>Your message is sent to CIASecured.</strong><span>The form sends the details you enter to us by email through our website host and our email provider. We do not save a separate copy in a website database.</span></li>
<li><strong>We use your details to respond.</strong><span>Your name, work email, organisation and enquiry are used to reply and discuss whether we can help. Please leave out passwords, confidential documents and sensitive personal information.</span></li>
<li><strong>You will see and receive a confirmation.</strong><span>After the message has been accepted for delivery, the form confirms submission on screen and we send a short confirmation email to the address you gave. That email does not repeat what you wrote. If the enquiry cannot be sent, the form will explain that and let you try again or contact us directly.</span></li>
<li><strong>Hosting and links.</strong><span>The website is hosted on Vercel, which may process technical request information such as IP addresses. Enquiries are sent using our email delivery provider. There are no advertising, analytics or third-party tracking scripts. Email links open your own email app.</span></li>
<li><strong>Questions about your details.</strong><span>Email <a class="link" href="mailto:${SITE.email}">${SITE.email}</a>.</span></li>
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
  body: `<section class="not-found"><div class="wrap measure">
<p class="ref">Error 404</p>
<h1 style="margin-top:12px">We could not find that page</h1>
<p class="lead" style="margin-top:20px">The link may have changed. Try a search, or carry on from one of these.</p>
<div class="actions"><button class="btn" type="button" data-site-search hidden>Search the site</button><a class="link" href="index.html">Home</a><a class="link" href="services.html">Services</a><a class="link" href="solutions.html">Frameworks</a><a class="link" href="contact.html">Contact</a></div>
</div></section>`,
});

/* ---------------- Resources ---------------- */
const RES_NAV = [['resources.html', 'Resources']];
// The guides were first published on 9 December 2026.
const articleData = (headline, description, about) => ({ '@type': 'Article', headline: fit(headline, 110), description: fit(description), author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID },
  datePublished: '2026-12-09', dateModified: today, image: SHARE_IMAGE, inLanguage: 'en-GB', ...(about ? { about: { '@type': 'Thing', name: about } } : {}) });
const factsBox = (facts) => `<aside class="aside-box facts" aria-label="Key facts"><h2>Key facts</h2><dl>${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></aside>`;
const otherGuides = (exceptHref) => `<div class="res-grid">${RES_CARDS.filter((c) => c.href !== exceptHref).map((c) => `<a class="res-card" href="${c.href}"><div class="img"><img src="${photo(c.photo)}" alt="" loading="lazy" width="1920" height="1280"></div><div class="body"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p><span class="more">Read the guide</span></div></a>`).join('')}</div>`;
const certSummary = `<ol class="cert-mini">
<li><strong>Stage 1</strong><span>The auditor reviews your documented system and confirms you are ready.</span></li>
<li><strong>Stage 2</strong><span>The auditor checks the system is implemented and working.</span></li>
<li><strong>Certificate</strong><span>Issued after any major nonconformities are closed, normally valid for three years.</span></li>
<li><strong>Surveillance</strong><span>Audits at least once a year in years one and two, then recertification.</span></li>
</ol>`;

page({
  file: 'resources.html',
  title: 'Resources: ISO/IEC 27001, 42001 and 27701 guides | CIASecured',
  seoTitle: 'Free ISO 27001, ISO 42001 & ISO 27701 Guides | CIASecured',
  pageType: 'CollectionPage',
  description: 'Free, plain-English guides to ISO/IEC 27001, ISO/IEC 42001 and ISO/IEC 27701: implementation steps, techniques and the certification process.',
  interest: 'Resources',
  body: `${pageHead({ bg: 'slide-review', crumbItems: RES_NAV, h1: 'Resources', lead: 'Plain-English guides to the standards our clients ask about most: what each one requires, how to implement it step by step, and how certification works.' })}
<section class="section bg-white"><div class="wrap">
<div class="head"><h2>Standard guides and how-tos</h2></div>
${resourceGrid()}
</div></section>
<section class="section bg-mist"><div class="wrap cols-2">
<div><h2>Which standard do you need?</h2></div>
<ul class="tick-list">
<li><strong>ISO/IEC 27001</strong><span>You need to show customers or regulators that information is protected. The most widely requested security certification. <a class="link" href="iso-27001-guide.html">Read the guide</a></span></li>
<li><strong>ISO/IEC 42001</strong><span>You build, provide or rely on AI and need to show it is governed responsibly. <a class="link" href="iso-42001-guide.html">Read the guide</a></span></li>
<li><strong>ISO/IEC 27701</strong><span>You handle personal data, as a controller or a processor, and need to show privacy is managed. <a class="link" href="iso-27701-guide.html">Read the guide</a></span></li>
<li><strong>Not sure?</strong><span>Tell us what is driving it, such as a customer, a tender or a regulator, and we will suggest where to start. <a class="link" href="index.html#conversation">Start a conversation</a></span></li>
</ul>
</div></section>`,
});

for (const g of RESOURCE_GUIDES) {
  page({
    file: `${g.slug}.html`,
    title: `${g.code} guide: implementation steps and certification | CIASecured`,
    seoTitle: `${g.code} Implementation Guide, Step by Step | CIASecured`,
    description: `${g.short} A practical guide from CIASecured.`,
    ogType: 'article',
    schema: [articleData(g.title, `${g.short} A practical guide from CIASecured.`, g.code)],
    current: 'resources.html',
    interest: g.code,
    body: `${pageHead({ bg: g.photo, crumbItems: [...RES_NAV, [`${g.slug}.html`, `${g.code} guide`]], h1: g.title, lead: g.lead,
      actions: `<a class="btn btn-light" href="${interestHref(g.code)}">Talk to us about ${esc(g.code)}</a><a class="btn btn-line" href="#steps">Jump to the steps</a>`,
      aside: factsBox(g.facts) })}
<section class="section bg-white"><div class="wrap cols-2">
<div><h2>What it is</h2></div>
<div class="copy measure">${g.about.map((p) => `<p>${esc(p)}</p>`).join('')}<p class="callout"><strong>Who usually needs it.</strong> ${esc(g.who)}</p></div>
</div></section>
<section class="section bg-mist"><div class="wrap">
<div class="head split"><div><h2>How the standard is structured</h2></div><p>${esc(g.structure.intro)}</p></div>
<div class="clause-table">${g.structure.clauses.map(([n, name, text]) => `<div class="clause-row"><span class="clause-no">${n}</span><h3>${esc(name)}</h3><p>${esc(text)}</p></div>`).join('')}</div>
<h3 class="sub-head">${esc(g.structure.annexTitle)}</h3>
<div class="clause-table">${g.structure.annex.map(([n, name, text]) => `<div class="clause-row"><span class="clause-no">${esc(n)}</span><h3>${esc(name)}</h3><p>${esc(text)}</p></div>`).join('')}</div>
<p class="note">${esc(g.structure.annexNote)}</p>
</div></section>
<section class="section bg-white" id="steps"><div class="wrap">
<div class="head split"><div><h2>Implementation, step by step</h2></div><p>The order most organisations follow. Each step names the clauses it relates to and what you should have at the end of it.</p></div>
<ol class="guide-steps">${g.steps.map(([title, ref, text, out]) => `<li><div class="step-head"><h3>${esc(title)}</h3><span class="ref">${esc(ref)}</span></div><p>${esc(text)}</p><p class="out"><strong>You end up with</strong> ${esc(out)}</p></li>`).join('')}</ol>
</div></section>
<section class="section bg-mist"><div class="wrap cols-2">
<div><h2>Implementation techniques</h2><p class="muted" style="margin-top:14px">What makes ${esc(g.code)} easier in practice. <a class="link" href="${TECHNIQUES.slug}.html">Techniques for all three standards</a></p></div>
<ul class="tick-list">${g.techniques.map(([h, p]) => `<li><strong>${esc(h)}</strong><span>${esc(p)}</span></li>`).join('')}</ul>
</div></section>
<section class="section dark"><div class="wrap">
<div class="head split"><div><h2>How certification works</h2></div><p>Certification is carried out by an independent certification body, not by us. We get you ready for it.</p></div>
${certSummary}
<div class="actions"><a class="btn btn-light" href="${CERTIFICATION.slug}.html">The certification process in full</a></div>
</div></section>
<section class="section bg-white"><div class="wrap faq-grid">
<div><h2>Questions about ${esc(g.code)}</h2><p class="muted" style="margin-top:16px"><a class="link" href="${g.framework}">${esc(g.code)} on our frameworks page</a></p></div>
<div>${faqBlock(g.faq.map(([q, a]) => [esc(q), esc(a)]))}</div>
</div></section>
<section class="section bg-mist"><div class="wrap">
<div class="head"><h2>More resources</h2></div>
${otherGuides(`${g.slug}.html`)}
</div></section>`,
  });
}

page({
  file: `${TECHNIQUES.slug}.html`,
  title: 'Implementation techniques for ISO/IEC 27001, 42001 and 27701 | CIASecured',
  seoTitle: 'ISO 27001, 42001 & 27701 Implementation Techniques | CIASecured',
  description: TECHNIQUES.short,
  ogType: 'article',
  schema: [articleData('Implementation techniques for ISO/IEC 27001, 42001 and 27701', TECHNIQUES.short)],
  current: 'resources.html',
  interest: 'Implementation support',
  body: `${pageHead({ bg: 'team-table', crumbItems: [...RES_NAV, [`${TECHNIQUES.slug}.html`, 'Implementation techniques']], h1: TECHNIQUES.title, lead: TECHNIQUES.lead })}
<section class="section bg-white"><div class="wrap cols-2">
<div><h2>Techniques that work</h2><p class="muted" style="margin-top:14px">They apply to all three standards, because they share the same management system clauses.</p></div>
<ol class="steps">${TECHNIQUES.techniques.map(([h, p]) => `<li><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>
</div></section>
<section class="section bg-mist"><div class="wrap cols-2">
<div><h2>Pitfalls that slow projects down</h2></div>
<div class="panel"><ul class="check-list">${TECHNIQUES.pitfalls.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
</div></section>
<section class="section bg-white"><div class="wrap">
<div class="head"><h2>More resources</h2></div>
${otherGuides(`${TECHNIQUES.slug}.html`)}
</div></section>`,
});

page({
  file: `${CERTIFICATION.slug}.html`,
  title: 'The ISO certification process, step by step | CIASecured',
  seoTitle: 'ISO Certification Process, Step by Step | CIASecured',
  description: CERTIFICATION.short,
  ogType: 'article',
  schema: [articleData('The ISO certification process, step by step', CERTIFICATION.short, 'ISO certification')],
  current: 'resources.html',
  interest: 'Preparing for certification',
  body: `${pageHead({ bg: 'agreement', crumbItems: [...RES_NAV, [`${CERTIFICATION.slug}.html`, 'Certification process']], h1: CERTIFICATION.title, lead: CERTIFICATION.lead })}
<section class="section bg-white"><div class="wrap">
<div class="head split"><div><h2>From application to certificate</h2></div><p>Each step, what happens in it and one thing to watch.</p></div>
<ol class="guide-steps">${CERTIFICATION.steps.map(([title, text, tip]) => `<li><div class="step-head"><h3>${esc(title)}</h3></div><p>${esc(text)}</p><p class="out"><strong>Worth knowing</strong> ${esc(tip)}</p></li>`).join('')}</ol>
</div></section>
<section class="section bg-mist"><div class="wrap cols-2">
<div><h2>Good to know</h2></div>
<div class="stack">${CERTIFICATION.notes.map((n) => `<p class="callout">${esc(n)}</p>`).join('')}</div>
</div></section>
<section class="section bg-white"><div class="wrap">
<div class="head"><h2>More resources</h2></div>
${otherGuides(`${CERTIFICATION.slug}.html`)}
</div></section>`,
});

/* ---------------- Book a call ---------------- */
const BOOKING_FAQ = [
  ['Is the call really free?', 'Yes. The introductory call is free and there is no obligation. Nothing is agreed until you accept a written proposal.'],
  ['Who will I speak to?', 'A CIASecured consultant who works on security and privacy compliance projects, not a salesperson.'],
  ['What should I prepare?', 'Nothing is required. If a customer has sent you a security questionnaire or a list of requirements, have it to hand, as it helps us see what is being asked.'],
  ['Do I need to know which standard I need?', 'No. Many calls start with a customer request or a tender question. Working out what applies to you is part of the conversation.'],
  ['How do I join?', 'Through Google Meet in any modern browser, on a computer or a phone. You do not need a Google account or any software. The link is shown when you book and is in your confirmation email.'],
  [`Can I change or cancel the time?`, `Yes. Reply to your confirmation email, or write to <a href="mailto:${SITE.email}">${SITE.email}</a>, and we will find another slot.`],
];

page({
  file: 'book-a-call.html',
  title: 'Book a free call | CIASecured',
  seoTitle: 'Book a Free 30-Minute Compliance Call | CIASecured',
  pageType: 'ContactPage',
  description: 'Book a free 30-minute introductory call with CIASecured. Pick a time that suits you and get a Google Meet link straight away.',
  closingBand: false,
  scripts: ['booking.js'],
  body: `<section class="book-hero">
<div class="wrap">
${crumbs([['book-a-call.html', 'Book a call']])}
<div class="book-hero-grid">
<div>
<p class="eyebrow-pill">Free introductory call</p>
<h1>Talk it through with a compliance specialist.</h1>
<p class="lead">Pick a time that suits you. You get a Google Meet link straight away, and the call is free with no obligation.</p>
</div>
<ul class="book-facts">
<li><span class="ico">${ICON.clock}</span><strong>30 minutes</strong><span>Long enough to understand where you are</span></li>
<li><span class="ico">${ICON.video}</span><strong>Google Meet</strong><span>Join from any browser, nothing to install</span></li>
<li><span class="ico">${ICON.shield}</span><strong>No obligation</strong><span>Nothing is agreed until you accept a proposal</span></li>
</ul>
</div>
</div>
</section>

<section class="book-stage" aria-label="Booking">
<div class="wrap">
<div class="booker" data-booker>
<aside class="booker-side">
<img class="booker-logo" src="assets/favicon.png" alt="" width="44" height="44">
<p class="booker-kicker">CIASecured</p>
<h2 class="booker-name">Introductory call</h2>
<ul class="booker-meta">
<li>${ICON.clock}<span>30 minutes</span></li>
<li>${ICON.video}<span>Google Meet video call</span></li>
<li class="booker-picked" hidden>${ICON.calendar}<span data-picked-text></span></li>
<li>${ICON.globe}<span data-zone-text>Times in your time zone</span></li>
</ul>
<div class="booker-agenda">
<h3>What we will cover</h3>
<ol>
<li>What is driving it: a customer, a tender or a regulator</li>
<li>Where you are today, and what already works</li>
<li>A sensible first step, and what it would involve</li>
</ol>
</div>
<ol class="booker-steps" aria-label="Booking steps">
<li data-step-dot="pick" aria-current="step"><span>1</span>Choose a time</li>
<li data-step-dot="details"><span>2</span>Your details</li>
<li data-step-dot="done"><span>3</span>Confirmed</li>
</ol>
</aside>

<div class="booker-main">
<div class="booker-step" data-step="pick">
<div class="booker-pick">
<div class="cal">
<div class="cal-head">
<h2 class="cal-title" id="cal-title" aria-live="polite">Choose a day</h2>
<div class="cal-nav"><button class="cal-prev" type="button" aria-label="Previous month" disabled></button><button class="cal-next" type="button" aria-label="Next month" disabled></button></div>
</div>
<div class="cal-body" aria-busy="true">
<table class="cal-grid" aria-labelledby="cal-title">
<thead><tr><th scope="col" abbr="Monday">Mon</th><th scope="col" abbr="Tuesday">Tue</th><th scope="col" abbr="Wednesday">Wed</th><th scope="col" abbr="Thursday">Thu</th><th scope="col" abbr="Friday">Fri</th><th scope="col" abbr="Saturday">Sat</th><th scope="col" abbr="Sunday">Sun</th></tr></thead>
<tbody>${Array.from({ length: 5 }, () => `<tr>${'<td><span class="cal-skel"></span></td>'.repeat(7)}</tr>`).join('')}</tbody>
</table>
</div>
<div class="cal-zone">
<label for="booking-zone">${ICON.globe}<span>Time zone</span></label>
<select id="booking-zone"></select>
</div>
</div>
<div class="times" aria-live="polite">
<h3 class="times-title">Pick a day</h3>
<p class="times-hint">Days with free times are highlighted. Times are shown in your time zone.</p>
<div class="times-list"></div>
</div>
</div>
<div class="booker-problem" role="alert" hidden><p></p><button class="btn btn-small" type="button" data-retry>Try again</button></div>
</div>

<div class="booker-step" data-step="details" hidden>
<button class="booker-back" type="button">Change time</button>
<h2 class="step-title" tabindex="-1">Your details</h2>
<p class="details-when" data-picked-long></p>
<form class="booking-form" novalidate>
<div class="field-row">
<div class="field"><label for="b-first">First name</label><input id="b-first" name="first" autocomplete="given-name" required maxlength="80"></div>
<div class="field"><label for="b-last">Last name</label><input id="b-last" name="last" autocomplete="family-name" required maxlength="80"></div>
</div>
<div class="field-row">
<div class="field"><label for="b-email">Work email</label><input id="b-email" name="email" type="email" autocomplete="email" required maxlength="254"></div>
<div class="field"><label for="b-company">Organisation</label><input id="b-company" name="company" autocomplete="organization" required maxlength="120"></div>
</div>
<div class="field"><label for="b-topic">What would you like to talk about? <span class="opt">(optional)</span></label>
<select id="b-topic" name="topic"><option value="">Choose one</option>${TOPICS.map((t) => `<option>${esc(t)}</option>`).join('')}</select></div>
<div class="field"><label for="b-info">Anything we should know before the call? <span class="opt">(optional)</span></label><textarea id="b-info" name="info" maxlength="1000" placeholder="For example: a customer has asked for ISO 27001 by the summer."></textarea></div>
<div class="form-trap" aria-hidden="true"><label for="b-website">Leave this field empty</label><input id="b-website" name="website" tabindex="-1" autocomplete="off"></div>
<p class="form-privacy">We use these details only to arrange and prepare for the call. <a href="website-information.html">How we handle your details</a></p>
<p class="form-status" role="alert" hidden></p>
<button class="btn" type="submit">Confirm booking</button>
</form>
</div>

<div class="booker-step booker-done" data-step="done" hidden>
<div class="done-burst"><span class="tick">${ICON.tick}</span></div>
<h2 class="step-title" tabindex="-1" data-done-title>You are booked</h2>
<p class="done-when" data-done-when></p>
<div class="meet-box" hidden>
<div class="meet-box-text"><span>Join with Google Meet</span><a class="meet-link" href="#" target="_blank" rel="noopener"></a></div>
<div class="meet-box-actions"><button class="btn btn-line btn-small" type="button" data-copy-meet>Copy link</button><a class="btn btn-small" data-join-meet href="#" target="_blank" rel="noopener">Join call</a></div>
</div>
<p class="done-note" data-done-note></p>
<div class="done-next">
<h3>Make the most of your call</h3>
<div class="prep-cards" data-prep></div>
</div>
<button class="text-btn booker-again" type="button">Book another time</button>
</div>
</div>
</div>
<p class="book-alt">Prefer to write? <a class="link" href="contact.html">Send an enquiry</a> or email <a class="link" href="mailto:${SITE.email}">${SITE.email}</a>.</p>
</div>
</section>

<section class="section bg-white" aria-labelledby="expect-title">
<div class="wrap">
<div class="head split"><div><h2 id="expect-title">What to expect</h2></div><p>A short, practical conversation. You leave knowing what applies to you and what a sensible first step looks like, whether or not we work together.</p></div>
<ol class="expect">
<li><span class="num">1</span><h3>Before the call</h3><p>You get a confirmation email and a calendar invitation with the Google Meet link. If something comes up, reply and we will move it.</p></li>
<li><span class="num">2</span><h3>On the call</h3><p>We listen first: what is driving the requirement, who is asking, by when, and what you already have in place.</p></li>
<li><span class="num">3</span><h3>After the call</h3><p>We follow up by email with what we heard and, if it helps, a written proposal with a fixed scope and fee.</p></li>
</ol>
</div>
</section>

<section class="section bg-mist" aria-labelledby="book-faq-title">
<div class="wrap cols-2">
<div><h2 id="book-faq-title">Questions about the call</h2><p class="muted" style="margin-top:14px">Anything else? Email <a class="link" href="mailto:${SITE.email}">${SITE.email}</a>.</p></div>
${faqBlock(BOOKING_FAQ)}
</div>
</section>`,
});

/* ---------------- Write ---------------- */
const seen = new Set();
for (const p of pages) {
  if (seen.has(p.file)) throw new Error('Duplicate page ' + p.file);
  seen.add(p.file);
  writeFileSync(join(ROOT, p.file), p.html, 'utf8');
}
const order = ['resources.html', 'iso-27001-guide.html', 'iso-42001-guide.html', 'iso-27701-guide.html', 'services.html', 'solutions.html', 'audit-compliance.html', 'third-party-risk-management.html', 'pricing.html', 'contact.html', 'book-a-call.html'];
const searchIndex = pages.filter((p) => p.index).map((p) => ({ title: p.title.replace(/ \| CIASecured$/, '').replace(/^CIASecured \| /, ''), description: p.description, url: p.file }))
  .sort((a, b) => ((order.indexOf(a.url) + 1 || 99) - (order.indexOf(b.url) + 1 || 99)));
writeFileSync(join(ROOT, 'assets', 'site-index.json'), JSON.stringify(searchIndex, null, 2) + '\n', 'utf8');

// Search engines: every public page except duplicates (standards.html points
// at solutions.html) and the 404 page.
const canonicalOf = (p) => (p.html.match(/rel="canonical" href="([^"]+)"/) || [])[1];
const listed = pages.filter((p) => p.index && canonicalOf(p) === urlFor(p.file));
const priority = (f) => (f === 'index.html' ? '1.0' : SERVICES.some((s) => `${s.slug}.html` === f) || ['services.html', 'solutions.html', 'contact.html', 'book-a-call.html', 'pricing.html', 'resources.html', 'iso-27001-guide.html', 'iso-42001-guide.html', 'iso-27701-guide.html', 'certification-process.html', 'implementation-techniques.html'].includes(f) ? '0.8' : '0.6');
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((p) => `  <url><loc>${urlFor(p.file)}</loc><lastmod>${today}</lastmod><priority>${priority(p.file)}</priority></url>`).join('\n')}
</urlset>
`, 'utf8');
// llms.txt: a plain summary for AI assistants and answer engines (llmstxt.org).
const llmsGroups = [
  ['Services', (f) => SERVICES.some((s) => `${s.slug}.html` === f) || f === 'services.html'],
  ['Free guides', (f) => /guide|resources|techniques|certification-process/.test(f)],
  ['Frameworks and regulations', (f) => f.startsWith('framework-') || f === 'solutions.html'],
  ['Company', () => true],
];
const llmsSeen = new Set();
const llmsLines = llmsGroups.map(([name, match]) => {
  const rows = listed.filter((p) => !llmsSeen.has(p.file) && match(p.file));
  rows.forEach((p) => llmsSeen.add(p.file));
  return rows.length ? `## ${name}\n\n${rows.map((p) => `- [${p.title.replace(/ \| CIASecured$/, '').replace(/^CIASecured \| /, '')}](${urlFor(p.file)}): ${p.description}`).join('\n')}\n` : '';
}).join('\n');
writeFileSync(join(ROOT, 'llms.txt'), `# CIASecured

> ${ORGANISATION.description} CIASecured scopes, assesses, treats, documents and verifies security and privacy programmes, and prepares organisations for independent audits. It does not issue certificates or give legal advice.

Contact: ${SITE.email} or ${SITE_URL}contact.html. Free introductory call: ${SITE_URL}book-a-call.html.

${llmsLines}`);

writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *
Allow: /
Disallow: /business-hub

Sitemap: ${SITE_URL}sitemap.xml
`, 'utf8');
console.log(`Built ${pages.length} pages; search index has ${searchIndex.length} entries; sitemap lists ${listed.length} pages.`);
