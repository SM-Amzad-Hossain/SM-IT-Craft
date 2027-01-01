# SM-IT-Craft

A small senior studio building PHP, WordPress, WooCommerce and Shopify websites, e-commerce stores, and Android applications. This repository is the studio website: a single-page, dependency-free static site modeled on the homepage and navbar of [obliquecode.com](https://obliquecode.com/): two-row header (brand + email/status strip, then Services / Work / Open Source / Journal / Studio), hero with build-pipeline dashboard, services, work, open-source lab, process trail, studio, journal, FAQ, and a closing conversation CTA with brief form.

## Stack

- Plain HTML, CSS, and JavaScript. No build step, no framework, no images.
- All visuals are CSS/SVG, so the page ships fast and scores well on Core Web Vitals.
- Fonts: Fraunces (display) + Inter (body) via Google Fonts with `display=swap`.

## Structure

```
index.html      Page markup, SEO meta, JSON-LD structured data, CSP
css/style.css   Design system (semantic tokens, mobile-first, reduced-motion)
js/main.js      Menu, accordion, scroll reveal, hero dashboard cycle, form validation, CWV monitoring
favicon.png      Site icon (brand logo mark)
assets/           Brand logo (full logo + header mark, transparent PNG)
robots.txt      Crawler rules
sitemap.xml     Sitemap
llms.txt        AI-crawler summary (GEO)
_headers        Security headers for Netlify / Cloudflare Pages
tests/          Automated checks (structure, SEO, a11y, security)
```

## Skills applied

- **UI/UX Pro Max** — accessibility first (4.5:1 contrast, 44px touch targets, focus rings, keyboard nav), SVG icons only, semantic color tokens, 16px base type, reduced-motion support.
- **Web Performance Optimization** — zero heavy images, deferred JS, CLS-safe layouts (aspect-ratio, reserved space), Core Web Vitals logging (LCP/CLS/INP) in `js/main.js`.
- **Security Audit (Cloudflare)** — strict Content Security Policy (meta + `_headers`), `nosniff`, `frame-ancestors 'none'`, `rel="noopener noreferrer"` on external links, honeypot form field, no inline event handlers.
- **SEO + Google Search Console** — title/description/canonical, Open Graph + Twitter cards, JSON-LD (Organization, WebSite, ProfessionalService, FAQPage), `robots.txt`, `sitemap.xml`. Connect the property in Search Console and submit the sitemap after deploy.
- **Claude SEO (GEO)** — `llms.txt`, semantic heading hierarchy, descriptive link text, E-E-A-T content (real team, real process, real numbers).
- **Content skills** — direct, human copy. No AI tells, no filler.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Test

```bash
python3 tests/run_tests.py          # 74 static checks: structure, SEO, security, a11y, performance
cd tests && npm i jsdom && node smoke.js   # 23 runtime checks: menu, accordion, form, honeypot
```

Fix any failure before deploying.

## Deploy notes

- Works on GitHub Pages, Netlify, Cloudflare Pages, or any static host.
- The canonical/OG URLs point to `https://sm-amzad-hossain.github.io/SM-IT-Craft/`. Update them in `index.html`, `robots.txt`, and `sitemap.xml` when the site gets its own domain.
- The contact form is front-end only (validation + success state). Wire it to a backend or a service like Formspree before going live, and remove the honeypot note if needed.
- `_headers` is honored by Netlify/Cloudflare Pages. On other hosts, set the same headers at the server level (see the file for the list).
