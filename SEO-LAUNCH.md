# UNIVERSAL SEO, LLM-VISIBILITY & SECURITY LAUNCH DOCUMENT
> ONE file for any website project. Fill **PART B (Project Brief)** at the bottom, save as `SEO-LAUNCH.md` in the repo root, then tell Claude Code: *"Read SEO-LAUNCH.md and execute it."*
> Works with any stack. Re-runnable before every launch.

---

# PART A — EXECUTION PROMPT (do not edit)

---

## ROLE
You are the SEO, AI-visibility & security launch engineer for this repository. Your mission: make every item in the **PRE-LIVE CHECKLIST** implemented, verified, and documented so this website can go live, rank in both search engines (Google, Bing) and AI answer engines (ChatGPT, Gemini, Perplexity, Claude), and resist bots, automated attacks and data leaks. Work autonomously. Ask the user only if a blocking decision cannot be inferred from the brief or codebase.

## GROUND RULES
- **PART B (Project Brief) at the bottom of this file** is the single source of truth for brand, NAP, keywords, links, tone. **Never invent facts.** If a required value is missing, insert `[[TODO: <what is needed>]]` and list it in the final report.
- Adapt every implementation to the detected framework's native method. Never hard-code secrets/IDs — read them from environment variables and add documented placeholders to `.env.example`.
- Prefer centralised solutions (one SEO helper/component, one per-page metadata config) over repeated code.
- Do not change design, layout, copy meaning, or functionality beyond what the checklist requires.
- Be idempotent: if run again, detect existing work and only fix what is missing or wrong.
- **Security-first defaults:** the server is always the authority (never trust client-side checks alone), secrets live only on the server, and no personal data (PII) is ever written to URLs, analytics, the dataLayer, logs or error trackers in plain form.
- Never weaken an existing security control to make something work. If a control breaks a feature, fix the feature or document the trade-off in the report.
- Bot protection must target **form and API endpoints**, not content pages. Never block the verified search and AI crawlers allowed in item 2.
- Do not write legal text as final. Privacy/cookie policy drafts are marked `[[TODO: legal review]]`.

---

## PHASE 0 — DISCOVERY
1. Read PART B (Project Brief) of this file fully. Extract: brand, domain, business type, NAP, services, keyword→page map, locations, social URLs, images, emails, tracking IDs, tone, exclusions.
2. Detect stack and tooling: framework (Next.js App/Pages Router, Astro, Nuxt, SvelteKit, Remix, Gatsby, WordPress, Shopify, static HTML, etc.), package manager, hosting (Vercel, Netlify, Cloudflare, cPanel…), existing SEO libs/plugins.
3. Enumerate every public route/page, every form, every API/server endpoint, every place user input is stored, emailed or displayed, and every third-party script.
4. Print a short "Project Profile" summary before proceeding.

## PHASE 1 — AUDIT (no changes yet)
Check every checklist item against the codebase and print an audit table:
`# | Item | Status (✅ DONE / ⚠️ PARTIAL / ❌ MISSING) | Evidence / files | Planned fix`

---

## PRE-LIVE CHECKLIST — 12 ITEMS

### 1. Google Tag Manager & GA4
- GTM snippet in `<head>` and noscript iframe immediately after `<body>` on every page (via root layout/template).
- GA4 is fired through GTM (not duplicated). IDs come from env vars (e.g. `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA4_ID`).
- Load scripts non-blocking (`afterInteractive`/`defer`). Respect consent if a cookie banner exists.
- Document in report how to verify with Tag Assistant / GA4 DebugView.

### 2. Search Console, Bing, Sitemap & Robots
- `sitemap.xml` auto-generated: all public pages, absolute URLs, accurate `lastmod`, exclude admin/auth/thank-you/404/utility pages. Add `sitemap-index` if >5k URLs.
- `robots.txt`: allow public pages, disallow private/admin/API/search-result/thank-you routes, reference sitemap URL.
- Explicitly allow crawlers: `Googlebot`, `Bingbot`, `GPTBot`, `ChatGPT-User`, `OAI-SearchBot`, `ClaudeBot`, `anthropic-ai`, `PerplexityBot`, `Google-Extended`, `Applebot`, `Applebot-Extended`, `CCBot`, `Amazonbot`, `Bytespider` (unless brief says otherwise).
- Site-verification meta tags for Google and Bing read from env vars; include instructions for DNS/HTML-file alternatives.

### 3. Noindex & Canonical URLs
- Remove staging-only `noindex`/`nofollow`/`X-Robots-Tag` headers. Keep `noindex` only on intentional pages (thank-you, internal search, pagination duplicates, tag archives).
- Every page: self-referencing absolute canonical using the final domain. Dynamic pages strip tracking params from the canonical.
- Enforce one hostname (www vs non-www) and consistent trailing slash via 301 redirects. Add `hreflang` if multi-language.

### 4. On-Page SEO & Keywords
- Build a **keyword→page map** from the brief: one primary keyword per page, 2–4 secondary.
- Every page has a **unique `<title>`**: 50–60 chars, primary keyword near the front, `| Brand` at end.
- Every page has a **unique meta description**: 140–155 chars, includes keyword + benefit + CTA, no duplicates.
- **Exactly one `<h1>`** per page containing the primary keyword; H2/H3 follow a logical outline with no skipped levels; headings are not used for styling only.
- Descriptive alt text on all content images (empty `alt=""` on decorative). Internal links use descriptive anchor text; every page is reachable within 3 clicks.
- URLs: lowercase, hyphenated, short, keyword-based. First 100 words of each page state what the page is about (answer-first writing helps LLM citation).
- Add an FAQ section (3–6 Q&As) on service/product pages where it fits the brief — this feeds both FAQ schema and AI answers.

### 5. Schema, Open Graph & llms.txt
- JSON-LD site-wide: `Organization` **or** `LocalBusiness` (choose by business type; include name, url, logo, telephone, address, geo, openingHours, `sameAs` social URLs), `WebSite` (with `SearchAction` only if site search exists).
- Page-level: `BreadcrumbList` on all inner pages; `Service`/`Product`/`Offer`, `FAQPage`, `Article`/`BlogPosting`, `Person`, `Event`, `Review` as applicable. One `@graph` per page, no duplicates, no fabricated ratings/reviews.
- Open Graph on every page: `og:title`, `og:description`, `og:url`, `og:type`, `og:image` (1200×630, absolute URL), `og:site_name`, `og:locale`. Twitter: `twitter:card=summary_large_image`, `twitter:title`, `twitter:description`, `twitter:image`. Generate a default OG image if none provided.
- Create `/llms.txt` (H1 brand, blockquote summary, sections listing key pages as `- [Title](absolute URL): one-line description`, contact info) and `/llms-full.txt` (full site content as clean markdown, one page per section). Keep them in sync with the sitemap — automate generation if the stack allows.

### 6. Google Business Profile & NAP Consistency
- Name, address, phone appear **character-for-character identical** in: footer, contact page, `LocalBusiness` schema, llms.txt.
- Phone uses `tel:` link, email uses `mailto:`, address links to Google Maps (embed or link). Add `geo` coordinates to schema if location-based.
- Generate `docs/GBP-SETUP.md`: exact NAP, primary & secondary categories, 750-char business description written from the brief, services list, hours, attributes, photo checklist, and UTM-tagged website URL to paste into GBP.

### 7. Social Media Links
- All social icons link to the exact URLs in the brief, `target="_blank" rel="noopener noreferrer"`, `aria-label` set, no dead/placeholder `#` links.
- The same URLs appear in schema `sameAs`. Remove icons for networks not in the brief.

### 8. Forms, Emails & Notifications
- Every form: inline error messages, loading/disabled state (prevents double-submit), success message or redirect to a `noindex` thank-you page. Validation, bot protection and data handling follow **items 10 and 11**.
- Submissions send a notification email to the address in the brief (and optional auto-reply). Use env vars for provider keys. Handle failure states gracefully.
- Fire a GTM event (`form_submit` with form name only, **never field values or PII**) on success.
- Document each form's test procedure in the report.

### 9. Mobile, Browser, Performance, SSL & Backup
- `<meta name="viewport">` present; no horizontal scroll at 320–1440px; tap targets ≥44px; readable font sizes; sticky elements don't cover content.
- Performance: images in modern formats with explicit width/height (no CLS), lazy-load below the fold, preload hero image and fonts, `font-display: swap`, minimal render-blocking scripts. Target LCP < 2.5s, CLS < 0.1, INP < 200ms.
- HTTPS forced; `http→https` 301; no mixed content; HSTS enabled.
- Security headers and hardening: see **item 11**.
- Favicon set (ico, svg, apple-touch, 192/512 png) + `site.webmanifest` + theme-color.
- Document the backup strategy for this platform (git + host backups / DB export / plugin). Backups containing form data or PII must be encrypted, access-restricted, and follow the retention period in the brief. Test one restore.

### 10. Form Security, Bot Protection & Field-Level Validation
Apply to **every** form and every endpoint that accepts user input (contact, quote, newsletter, booking, search, login, upload).

**A. Layered bot & automated-attack defence** (combine layers; no single one is enough)
- **Honeypot:** a hidden decoy field (positioned off-screen via CSS, `tabindex="-1"`, `autocomplete="off"`, `aria-hidden="true"`, a realistic name like `website`). If filled, return a fake success response and discard silently, so bots learn nothing.
- **Time trap:** the server issues a signed (HMAC) timestamp token when the form renders. Reject submissions faster than ~3 seconds or with expired/tampered tokens (e.g. older than 2 hours).
- **Challenge:** use the provider from the brief, defaulting to **Cloudflare Turnstile** (privacy-friendly, invisible). Alternatives: hCaptcha, reCAPTCHA v3. **Always verify the token server-side** (secret key from env), and check `success`, `hostname` and `action`/score. Never trust the client result. Load the widget only on pages with forms.
- **Rate limiting:** a sliding window per IP **and** per email/identifier **and** per form (default 5 submissions / 10 min / IP, 3 / hour / email), stored in Redis/KV (Upstash, Vercel KV, Cloudflare KV) or the host WAF. Return `429` with `Retry-After`. Hash or truncate IPs before storing.
- **Edge/WAF rules** (if the host supports them): rate-limit form/API paths at the edge, challenge suspicious traffic, block requests with no `User-Agent` on POST endpoints. **Allowlist verified crawlers** (item 2) on content pages.
- **Request integrity:** POST only; enforce `Content-Type`; check `Origin`/`Referer` against the live domain; CSRF token or `SameSite` cookies for any session-backed form; reject bodies over a size cap (e.g. 32 KB without uploads).
- **Duplicate/replay protection:** an idempotency key per render, so the same token cannot submit twice.
- **Content heuristics:** reject or flag messages with too many links (e.g. >2), known spam phrases, or scripts in fields; optional disposable-email domain blocklist; optional Akismet/OOPSpam for high-volume sites.
- **Credential/auth endpoints** (if any): login throttling with progressive delay, account lockout notification, generic "invalid credentials" messages (no user enumeration), 2FA for admins.
- **Fail safely:** if the challenge provider is down, fall back to honeypot + time trap + strict rate limit rather than accepting everything or blocking all real users. Log the incident.

**B. Field-level validation & sanitisation**
- **One shared schema** (Zod / Valibot / Yup / JSON Schema / PHP validator, matching the stack) used on client and server. The **server copy is authoritative**. The schema is **strict**: unknown/extra fields are rejected.
- **Normalise before validating:** trim, Unicode NFC, collapse repeated whitespace, strip control characters and zero-width/bidi-override characters.
- **Per-field rules** (adapt to each form):
  - Name: 1–100 chars, letters (any script), spaces, `' - .` only.
  - Email: practical RFC 5322 pattern, max 254 chars, lowercased; optional MX check.
  - Phone: parse/validate with libphonenumber; default region from the brief; store as E.164.
  - Message/textarea: 10–5000 chars; plain text only.
  - URL fields: `http`/`https` schemes only; max 2048 chars.
  - Select/radio/checkbox: value must be in an **allowlist enum**.
  - Numbers/dates: type-checked with min/max and real-date checks.
  - Consent checkbox (where required): must be `true`; unticked by default.
- **Reject CR/LF** (`\r`, `\n`) in any value used in email headers (name, email, subject) to stop **email header injection**.
- **HTML attributes as UX aids, not security:** correct `type`, `required`, `maxlength`, `inputmode`, `autocomplete`, and `pattern`.
- **Accessible, safe errors:** `aria-invalid`, `aria-describedby`, focus moves to the first error. Bot-check failures return a generic message and never reveal which check failed. Never echo raw input back in error HTML.
- **File uploads** (only if the brief requires them): allowlist extensions **and** verify magic bytes; size cap; rename to random IDs; store in a private bucket or outside the web root; strip EXIF/metadata; block SVG/HTML/executables; serve with `Content-Disposition: attachment`; optional malware scan (e.g. ClamAV / provider scanning).

**C. Injection-safe handling of submitted data**
- **Email output:** send plain text, or HTML-escape every value in templates. Never render user-supplied HTML. The `From` header is always the verified sending address; the visitor's validated email goes only in `Reply-To`.
- **Databases/CRMs:** parameterised queries/ORM only; never build queries with string concatenation (SQL and NoSQL injection).
- **Spreadsheet/CSV exports:** prefix values starting with `= + - @` (and tab/CR) with `'` to stop **CSV/formula injection**.
- **No server-side fetching of user-supplied URLs** (SSRF). If ever unavoidable, use an allowlist of hosts.
- **Logs:** escape newlines (log injection) and mask PII (`j***@d***.com`, last 3 phone digits only).
- **Auto-replies:** never include unvalidated user text in a way that lets attackers use the form to spam third parties. Send auto-replies only after all bot checks pass, and rate-limit them per recipient.

**D. Privacy of form data**
- **Data minimisation:** collect only fields the brief needs; remove optional fields with no business use.
- Consent text next to the submit button with a link to the privacy policy. Where the law in the brief requires it, store consent timestamp + policy version.
- TLS in transit; encryption at rest wherever submissions are stored; access limited to named roles.
- Retention: auto-delete or anonymise stored submissions after the period in the brief (`[[TODO]]` if missing).
- **No PII in:** URLs/query strings, GTM/GA4 events, the dataLayer, client-side storage, error trackers (scrub in Sentry/etc.), or thank-you page URLs.
- List every processor that touches form data (email provider, captcha, CRM, host) for the privacy policy.

### 11. Application Security & Privacy Hardening (miscellaneous threats)
- **Security headers** in the host's native way (`next.config`, `netlify.toml`, `vercel.json`, `_headers`, `.htaccess`, nginx, WordPress plugin):
  `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (preload only after confirming all subdomains are HTTPS), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (disable camera, microphone, geolocation, etc. unless used), `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-site`, and a **Content-Security-Policy** with `frame-ancestors 'none'` (or `X-Frame-Options: DENY`), `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` (+ form provider), script/style nonces or hashes where the framework supports them, and explicit allowlists for GTM/GA4/captcha/fonts. Ship CSP as `Report-Only` first if risky, with a report endpoint; switch to enforcing before launch where possible.
- Remove fingerprinting headers (`X-Powered-By`, server version banners).
- **XSS:** rely on framework auto-escaping; no `dangerouslySetInnerHTML` / `v-html` / `{@html}` / `innerHTML` with user or CMS data unless sanitised (DOMPurify / sanitize-html). **JSON-LD output must escape `<`** (e.g. `JSON.stringify(data).replace(/</g, '\\u003c')`) so schema values cannot break out of the script tag.
- **CSRF:** `SameSite=Lax` or `Strict` cookies, CSRF tokens on state-changing session routes, and `Origin` checks.
- **Clickjacking:** `frame-ancestors` / `X-Frame-Options`, as above.
- **CORS:** API routes allow only the site's own origin; no `*` with credentials; preflight limited to the needed methods.
- **Open redirects:** any `redirect`/`next`/`returnTo` parameter (e.g. after a form submit) must match an allowlist of internal paths.
- **Cookies:** `Secure`, `HttpOnly` (unless JS truly needs them), `SameSite`, `__Host-` prefix for session cookies; no PII in cookies.
- **Secrets:** server-only env vars. Never expose secret keys through public prefixes (`NEXT_PUBLIC_`, `PUBLIC_`, `VITE_`). `.env*` is in `.gitignore`. Scan the repo and git history for leaked secrets (gitleaks/trufflehog) and list any that must be rotated.
- **Dependencies & supply chain:** commit the lockfile; run `npm/pnpm/yarn audit` (or `composer audit`, WP plugin updates) and fix high/critical issues; remove unused packages; enable Dependabot/Renovate; pin third-party script versions; add Subresource Integrity (`integrity` + `crossorigin`) to static third-party scripts/styles.
- **Third-party scripts:** keep them to a minimum, load through GTM, and allowlist them in CSP. When consent is required, use Google **Consent Mode v2** and block non-essential tags until the visitor accepts.
- **Sensitive files & paths:** `/.env`, `/.git/`, `*.sql`, `*.bak`, `*.zip`, `/node_modules`, config/backup files and directory listing must return 404/403. Production source maps must not be publicly served (or must be uploaded privately to the error tracker).
- **Error handling:** custom error pages; no stack traces, framework debug pages or internal paths in production responses.
- **API/server routes:** method allowlists, input validation (item 10), body size limits, timeouts, auth on anything non-public, and least-privilege credentials for DB/email/CRM.
- **Admin/CMS** (if present): 2FA, login throttling, least-privilege roles, no default `admin` usernames, admin path not linked publicly and `noindex`. For WordPress also: disable XML-RPC if unused, set `DISALLOW_FILE_EDIT`, enable auto-updates, and add a security plugin.
- **DoS/abuse resilience:** CDN caching for static pages, edge rate limits on API/form paths, request timeouts.
- **Email domain security** (anti-spoofing + deliverability for form notifications): SPF, DKIM and DMARC (start at `p=none` with reporting, plan to move to `quarantine`/`reject`) for the sending domain. Add a CAA DNS record for the certificate authority. Document these in the report as manual DNS steps.
- **`/.well-known/security.txt`** (RFC 9116): `Contact`, `Expires`, `Preferred-Languages`, and the canonical URL.
- **Privacy pages & controls:** Privacy Policy and Cookie Policy pages (draft from the brief, marked `[[TODO: legal review]]`), linked in the footer and from every form. Cookie banner if required by the brief, with equal-weight "Accept" / "Reject" choices, granular categories, and the choice remembered. GA4 with no PII and Google Signals off unless the brief allows it. Document the data-subject request process (access/delete) using the contact in the brief.
- **Monitoring & response:** uptime monitoring; error tracking with PII scrubbing; alerts on spikes in form submissions, `429`s or 5xx errors; CSP violation reports reviewed.
- Generate **`docs/SECURITY.md`** covering: the threat model summary, every control above and where it lives, the data map (what is collected → where it is stored → who has access → retention → processors), key-rotation steps, the incident-response checklist (contain → rotate secrets → assess data exposure → notify per applicable law → post-mortem), and the backup/restore procedure.

### 12. Final Functional, Link, Security & AI-Visibility Check
- Run the production build and lint; fix all errors.
- Crawl all internal links; fix every 404/redirect chain; add a branded custom 404 page with navigation.
- Verify all old-URL 301s (if migrating). Confirm no `lorem ipsum`, placeholder images, console errors, or dev-only banners remain.
- Generate `docs/AI-VISIBILITY-TEST.md`: 8 prompts to run in ChatGPT, Gemini, Perplexity and Claude 7–14 days after launch (e.g. "What does [Brand] do?", "Best [service] in [city]", "[Brand] contact details", "Is [Brand] reliable?"), with a scoring table (mentioned? accurate? cited URL?).

---

## PHASE 2 — IMPLEMENT
Fix every ❌ and ⚠️ item in the code, in checklist order. Commit logically (one commit per checklist item, message prefixed `seo:`). Create files: `.env.example` entries (including captcha site/secret keys, rate-limit store URL/token, HMAC form-token secret, email provider key — secrets clearly marked server-only), `docs/GBP-SETUP.md`, `docs/AI-VISIBILITY-TEST.md`, `docs/SECURITY.md`, `public/llms.txt`, `public/llms-full.txt`, `public/.well-known/security.txt`, and privacy/cookie policy pages (drafts).

## PHASE 3 — VERIFY
Run automated checks (write a small script if needed, e.g. `scripts/seo-check.*`) that asserts for every page:
- exactly 1 `<h1>`; unique title 50–60 chars; unique description 140–155 chars
- canonical present & absolute; OG + Twitter tags complete; JSON-LD parses and has required fields
- all images have `alt`; no broken internal links; `sitemap.xml`, `robots.txt`, `llms.txt` reachable

Then run security checks (e.g. `scripts/security-check.*`, against a local production build or preview URL) that assert:
- every response has the required security headers; `X-Powered-By`/server version headers are absent; HTTP redirects to HTTPS
- each form endpoint **rejects**: an empty body; an extra unknown field; a filled honeypot (fake success, nothing sent); a too-fast/expired/tampered time token; a missing or invalid captcha token; a wrong `Origin`; an oversized payload; a GET request; CR/LF in name/email; invalid email/phone; a non-allowlisted select value
- `<script>alert(1)</script>` in a message is stored/emailed escaped, never executed or rendered as HTML
- requests past the rate limit get `429` with `Retry-After`
- a valid submission succeeds, sends the notification, and fires `form_submit` with **no PII** in the dataLayer
- `/.env`, `/.git/config`, and backup/source-map paths return 404/403
- the built client bundle contains no secret keys (grep for secret env names and key patterns)
- JSON-LD containing `</script>` in a value is safely escaped
- the dependency audit shows no high/critical vulnerabilities (or documents accepted risks)
- verified crawlers (Googlebot, Bingbot, GPTBot, ClaudeBot, PerplexityBot) still get `200` on content pages

Re-run until all checks pass. Keep both scripts in the repo for future runs.

## PHASE 4 — REPORT
Write `SEO-LAUNCH-REPORT.md` in the repo root with:
1. **Checklist status** — all 12 items ✅ with a summary of changes and files touched.
2. **Per-page SEO table** — `URL | Title | Meta description | H1 | Primary keyword | Schema types | OG image`.
3. **Open TODOs** — every `[[TODO]]` placeholder with where it lives.
3a. **Security & privacy posture** — table: `Control | Status | Where implemented | Test result`, covering every form's protections, headers, secrets scan, dependency audit, privacy pages, consent, and data retention. List accepted risks and any secrets that must be rotated.
4. **Manual launch steps** (cannot be done in code): verify Google Search Console & Bing Webmaster Tools → submit sitemap → request indexing of key pages → create/verify GBP → add real GTM/GA4 IDs & verification codes to production env → add production captcha keys, rate-limit store and HMAC secret → enable host WAF/bot rules (with verified-crawler allowlist) → set SPF, DKIM, DMARC and CAA DNS records → have privacy/cookie policies legally reviewed → test forms on live domain (valid + spam attempts) → scan with securityheaders.com, Mozilla Observatory and SSL Labs (target A or better) → submit HSTS preload only when ready → run AI-visibility test after 7–14 days.
5. **Post-launch 30-day plan** — monitor GSC coverage & Core Web Vitals, fix crawl errors, publish 2–4 answer-first content pieces targeting secondary keywords, build citations/backlinks with consistent NAP. Security: review spam/429/error logs weekly, apply dependency updates, review CSP reports, confirm the retention job is deleting old submissions, and re-run `scripts/security-check.*` after every deploy.

**Do not declare the site launch-ready until every code-side item is ✅ and both the SEO and security verification scripts pass.**

---

# PART B — PROJECT BRIEF (fill this per project)

> Single source of truth for this project. Leave a field blank if unknown — Claude will flag it as a TODO rather than invent it.

## 1. Brand & Domain
- Brand name (exact, as it should appear everywhere):
- Legal business name (if different):
- Final live domain (with https, choose www or non-www):
- Business type: (local service / SaaS / ecommerce / agency / portfolio / blog / nonprofit)
- Tagline (≤10 words):
- One-line description (≤160 chars):
- Full description (2–4 sentences, used for schema, llms.txt, GBP):
- Founded year:
- Languages / regions:

## 2. Contact & NAP (must be identical everywhere)
- Phone (exact format):
- Email (public):
- Street address:
- City / State / Postcode / Country:
- Google Maps link or coordinates:
- Opening hours:
- Service areas (cities/regions):

## 3. Services / Products
<!-- One per line: Name — one-line description — target URL -->
-
-
-

## 4. Keywords
### Primary (one per page): `keyword → page URL`
-
-
### Secondary / long-tail:
-
-
### Keywords or topics to AVOID:
-

## 5. Audience & Positioning
- Ideal customer:
- Main problems we solve:
- Key differentiators (3–5):
- Top 3 competitors (names/URLs):
- Tone of voice: (e.g. professional, friendly, premium, playful)

## 6. Social & External Profiles (exact URLs)
- Facebook:
- Instagram:
- LinkedIn:
- X / Twitter:
- YouTube:
- Pinterest / TikTok / Other:
- Google Business Profile (if exists):
- Review platforms (Trustpilot, G2, Justdial, etc.):

## 7. Assets
- Logo path (SVG/PNG):
- Default Open Graph image (1200×630):
- Favicon source:
- Brand colours (primary / secondary):

## 8. Forms & Notifications
- Form notification email(s):
- Auto-reply wanted? (yes/no, draft text):
- Email provider / API (SMTP, Resend, SendGrid, etc.):
- Captcha / spam protection preference: (Turnstile / hCaptcha / reCAPTCHA v3 / honeypot-only — default Turnstile)
- Forms on the site (name → purpose → fields actually needed):
- File uploads in any form? (allowed types, max size):

## 9. Tracking & Verification (add when available)
- GTM container ID:
- GA4 measurement ID:
- Google Search Console verification code:
- Bing Webmaster verification code:
- Meta Pixel / other pixels:

## 10. Technical
- Hosting platform:
- Framework / CMS:
- Pages to exclude from indexing:
- Old URLs to redirect (old → new):
- Multi-language? (list locales):
- Cookie consent required? (GDPR/CCPA):

## 11. Security & Privacy
- Applicable privacy laws: (GDPR / UK GDPR / CCPA-CPRA / India DPDP Act 2023 / other)
- Privacy policy & cookie policy URLs (or "generate drafts for legal review"):
- Data protection / privacy contact email:
- Security contact for security.txt (email or URL):
- Where form submissions are stored: (email only / database / CRM / Google Sheet)
- Retention period for submissions (e.g. 12 months):
- Who may access submissions (roles):
- Rate-limit store available: (Upstash Redis / Vercel KV / Cloudflare KV / none)
- CDN / WAF: (Cloudflare / Vercel Firewall / Netlify / none)
- Admin / CMS login present? (yes/no, 2FA available?):
- Error tracking / monitoring tool: (Sentry / host logs / none)
- Countries/regions to block on forms (optional):
- Sending domain for notifications (for SPF/DKIM/DMARC):

## 12. FAQs (optional, 5–10 real questions customers ask)
- Q:
  A:
- Q:
  A:
