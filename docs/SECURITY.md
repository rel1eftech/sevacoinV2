# SevaCoin website: security and privacy

Status on 21 October 2026, after the SEO-LAUNCH.md pass. This is a static, single-page site served by Apache. It has no forms, API endpoints, database, sessions, logins, uploads or email sending. Those were removed in commit `4e2ece8`, which also removed the PHP backend and MySQL schema.

## Threat model in one paragraph

With no user input accepted anywhere, the realistic threats are: someone framing or impersonating the site (clickjacking, phishing copies), a compromised or swapped third-party script (jsDelivr, GTranslate, Google Fonts, later GTM), leaked repository files on the web server (`.git`, documents, scripts), downgrade to plain HTTP, and privacy exposure through third-party requests and analytics. Denial of service is the host's concern (CDN caching) and has no application-level surface beyond serving static files.

## Controls and where they live

| Control | Where | Notes |
|---|---|---|
| HTTPS forced, www → non-www, `/index.html` → `/` | `.htaccess` (mod_rewrite) | Skipped on localhost for testing. Behind a proxy the `X-Forwarded-Proto` header is honoured. |
| HSTS `max-age=63072000; includeSubDomains` | `.htaccess` (mod_headers, only when the request is HTTPS) | Add `; preload` and submit to hstspreload.org only once every subdomain of the final domain is HTTPS. |
| `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, COOP, CORP | `.htaccess` | Verified with `scripts/security-check.js`. |
| Content-Security-Policy | `.htaccess`, **Report-Only** | Allow-lists jsDelivr, GTranslate / Google Translate hosts, Google Fonts, GTM/GA4. `'unsafe-inline'` is needed by the inline import map, the GTM loader and the translate widget. Switch to enforcing after a week of clean console output on the live domain. `[[TODO: CSP report endpoint]]` |
| Clickjacking | `frame-ancestors 'none'` + `X-Frame-Options: DENY` | |
| Fingerprinting headers | `.htaccess` removes `X-Powered-By`; `ServerSignature Off` | The `Server` version banner can only be removed in the main server config: set `ServerTokens Prod` in `httpd.conf` (XAMPP: `C:\xampp\apache\conf\httpd.conf`). `[[TODO on the production host]]` |
| Sensitive files | `.htaccess` `FilesMatch` denies dotfiles, `.md`, `.sql`, `.bak`, `.zip`, `.log`, `.map`, `.yml`, `.lock`; `docs/`, `scripts/`, `.git/`, `node_modules/` return 404; directory listing off | Verified: `/.env`, `/.git/config`, `/.htaccess`, `/SEO-LAUNCH.md`, `/docs/…`, `/scripts/…` are 403/404. |
| Custom error pages | `404.html` via `ErrorDocument` | No stack traces are possible on a static site. |
| Third-party scripts | `index.html` | Three.js is pinned to 0.170.0 and the import map carries SRI hashes (honoured by browsers that support import-map integrity). GTranslate loads `widgets/latest/dwf.js`, which cannot be pinned or hashed: **accepted risk**, see below. Google Fonts is a stylesheet with no script. |
| XSS | no user data is rendered; `main.js` only builds DOM from its own constants; JSON-LD is written with `<` escaped | |
| CSRF / CORS / cookies / open redirects / uploads / auth | not applicable: no state-changing requests, no API, no cookies set by the site itself, no redirect parameters | The only cookie is `googtrans`, set by the translate widget when a language is chosen. |
| Secrets | none exist. `assets/js/site-config.js` holds public IDs only; `.env*` is git-ignored; `git log -p` scanned for key patterns: nothing found | |
| Dependencies | none at runtime beyond the CDN scripts above; no package manager in the repo | `scripts/*.js` are dependency-free Node. |
| Caching / abuse resilience | `.htaccess` sets one-year immutable caching on versioned assets and `no-cache` on HTML; put the host's CDN in front (Cloudflare proxy or equivalent) `[[TODO: hosting decision]]` | |
| Monitoring | `[[TODO: uptime monitor on https://sevacoin.com/ and alerting on 5xx spikes]]` | |
| security.txt | `/.well-known/security.txt` | `[[TODO: security contact address]]`; expiry 2027-10-21. |
| Privacy pages | `privacy.html`, `cookies.html`, linked from the footer | Drafts: `[[TODO: legal review]]`. |

## Accepted risks

1. **GTranslate widget is unpinned.** `https://cdn.gtranslate.net/widgets/latest/dwf.js` is the vendor's only supported URL; it then loads Google Translate code. A compromise of that CDN would run script on the page. Mitigations: CSP allow-list limits where that script can send data; no secrets or user data exist on the page to steal. Alternative if the risk is unacceptable: remove the widget and rely on browsers' built-in translation.
2. **`'unsafe-inline'` scripts in CSP.** Required by the import map, the GTM loader and the translate widget. Nonces would need a server-side template, which a static host does not have.
3. **`Server` header still shows the Apache version** until `ServerTokens Prod` is set on the production server.

## Data map

| Data | Collected by | Stored where | Who can access | Retention | Processor |
|---|---|---|---|---|---|
| Request logs (IP, user agent, URL, time) | web server | host's log files | hosting admins `[[TODO: names/roles]]` | `[[TODO: e.g. 30 days]]` | hosting provider `[[TODO]]` |
| Language choice | `googtrans` cookie in the visitor's browser | visitor's browser only | visitor | until changed or cleared | GTranslate / Google |
| Analytics events (page views, device, approximate location) | GA4 via GTM, **not yet enabled** | Google Analytics property | GA4 property users `[[TODO]]` | GA4 default 2 months (set to 14 months at most) | Google LLC |
| Form submissions | none: there are no forms | | | | |

No personal data is written to URLs, the dataLayer, browser storage or error trackers. If GA4 is enabled, keep Google Signals off and never push identifiers into the dataLayer.

## Key rotation

There are no keys today. When GTM goes live, the only "key" is the public container ID, which is not secret. If forms return, follow SEO-LAUNCH.md item 10 and put every secret in the server environment, never in `assets/js/site-config.js`.

## Incident response checklist

1. **Contain:** take the page offline or roll back to the last known-good commit (`git revert`, redeploy). If a third-party script is suspected, remove its `<script>` tag first.
2. **Rotate:** if any credential existed (hosting panel, DNS registrar, GTM account), rotate it and enable 2FA.
3. **Assess exposure:** with no stored user data, exposure is limited to visitors of the compromised page during the window. Check server logs for the window and the requests made.
4. **Notify:** if visitor data could have been captured by injected script, notify per the applicable law `[[TODO: GDPR / CCPA / other]]` using the privacy contact.
5. **Post-mortem:** record what happened, fix the root cause (pin the script, tighten CSP, fix the host), and re-run `node scripts/security-check.js https://sevacoin.com`.

## Backup and restore

- **Source of truth is git.** Every file served is in the repository; the production server holds nothing that is not committed. Keep the remote (GitHub) as the off-site copy and protect the `main` branch.
- **Host backup:** enable the host's file-level snapshots as a second copy `[[TODO: hosting decision]]`. No database exists.
- **PII in backups:** none (no submissions are stored).
- **Restore test:** `git clone` the repository into an empty folder, copy it to the web root (including `.htaccess` and `.well-known/`), and run `node scripts/seo-check.js <url>` and `node scripts/security-check.js <url>`. Both passing means the restore is complete. Last tested: 21 October 2026 on XAMPP (`http://localhost/sevacoins`).

## Email domain security (manual DNS)

The site sends no email, but the domain can still be spoofed. Set on the DNS for sevacoin.com:

- `SPF`: `v=spf1 -all` if nothing sends mail from the domain, otherwise include the provider.
- `DKIM`: from the mail provider, if any.
- `DMARC`: `v=DMARC1; p=none; rua=mailto:[[TODO]]` to start, then `p=quarantine`, then `p=reject`.
- `CAA`: `0 issue "letsencrypt.org"` (or the certificate authority the host uses).

## Re-running the checks

```
node scripts/seo-check.js https://sevacoin.com
node scripts/security-check.js https://sevacoin.com
```

Run both after every deploy. Locally: start XAMPP Apache and run them with no argument (they default to `http://localhost/sevacoins`).
