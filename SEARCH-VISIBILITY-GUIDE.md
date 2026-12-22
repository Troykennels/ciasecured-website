# Getting ciasecuredgrc.com seen: owner checklist

The website itself is now set up for search engines and AI assistants: every page has a search title, a description, structured data, a sitemap entry and a fast-loading first image. The steps below need your own accounts, so only you can do them. Each takes 5–15 minutes. Do them in this order.

## 1. Google Search Console (most important)

This is how Google is told the site exists, and how you see which searches show it.

1. Go to https://search.google.com/search-console and sign in with the Google account the business will keep.
2. Choose **Add property → Domain** and type `ciasecuredgrc.com`.
3. Google shows a TXT record (it starts with `google-site-verification=`). Add it where the domain's DNS is managed: Vercel → ciasecured-website → Settings → Domains, or your domain registrar. Then press **Verify**. DNS can take up to an hour.
4. Open **Sitemaps**, enter `sitemap.xml` and press **Submit**.
5. Open **URL inspection**, paste each of these and press **Request indexing**:
   - https://ciasecuredgrc.com/
   - https://ciasecuredgrc.com/iso-27001-guide.html
   - https://ciasecuredgrc.com/framework-iso27001-2022.html
   - https://ciasecuredgrc.com/services.html
   - https://ciasecuredgrc.com/book-a-call.html
6. Check **Pages** and **Performance** once a week. First results usually appear within 1–4 weeks.

## 2. Bing Webmaster Tools (Bing, Yahoo, DuckDuckGo, ChatGPT search, Copilot)

1. Go to https://www.bing.com/webmasters and sign in.
2. Choose **Import from Google Search Console**. This copies the site and sitemap over in one step.
3. The site already notifies Bing of changes automatically (IndexNow), so there is nothing else to do.

## 3. Google Business Profile (Google Maps and the panel beside search results)

1. Go to https://business.google.com and create a profile for **CIASecured**.
2. Category: *Business management consultant* (add *Computer security service* as a second category).
3. If clients do not visit an office, choose **service-area business** and hide the address.
4. Website: `https://ciasecuredgrc.com/`. Booking link: `https://ciasecuredgrc.com/book-a-call.html`.
5. Add the logo, a few photos and the six services. Ask each satisfied client to leave a review; reviews strongly affect who appears first.

## 4. LinkedIn and other profiles (where buyers look)

- Create or complete the **CIASecured company page** on LinkedIn, and link it from the founder's profile (Experience → CIASecured).
- Optional, free listings that buyers of compliance services use: Clutch (clutch.co), GoodFirms, Crunchbase.
- Use the same name, website and one-line description everywhere: *UK-based consultancy helping organisations prepare for ISO/IEC 27001, ISO/IEC 42001, ISO/IEC 27701, SOC 2, GDPR and other security, AI and privacy requirements.*
- **Send the profile web addresses to the developer.** They will be added to the site's structured data (`sameAs`), so Google knows the profiles and the website are the same company.

## 5. Keep it growing

- Share each guide on LinkedIn with a short note: what problem it solves and who it is for. Guides are the pages most likely to rank.
- Ask partners (MSPs, technology vendors, assessors) to link to the website from their partner pages. Links from real, related businesses are the strongest signal Google uses.
- Add a new guide or framework page every month or two. Fresh, useful pages are found faster.
- Never buy links or reviews. Google penalises both.
