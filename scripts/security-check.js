#!/usr/bin/env node
/* Security verification (SEO-LAUNCH.md phase 3). Dependency-free.
   Usage:  node scripts/security-check.js [baseUrl]      default http://localhost/sevacoins
   The site has no forms or API endpoints, so the form-abuse tests in the launch document do not apply; this script
   asserts the headers, the redirects, the blocked paths, the absence of secrets in the served files, the escaped JSON-LD,
   the pinned third-party scripts and that the verified crawlers still get 200 on content pages. Exit code 1 on any failure. */
const base = (process.argv[2] || "http://localhost/sevacoins").replace(/\/$/, "");
const isLocal = /localhost|127\.0\.0\.1/.test(base);
let failures = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { failures++; console.log("  FAIL  " + msg); } else console.log("  ok    " + msg); };
const head = (p, headers = {}) => fetch(base + p, { method: "GET", redirect: "manual", headers });

(async () => {
  console.log("headers on " + base + "/");
  const r = await head("/");
  const h = (n) => r.headers.get(n);
  ok(r.status === 200, "home is 200");
  ok(h("x-content-type-options") === "nosniff", "X-Content-Type-Options: nosniff");
  ok(/strict-origin-when-cross-origin/.test(h("referrer-policy") || ""), "Referrer-Policy");
  ok(h("x-frame-options") === "DENY", "X-Frame-Options: DENY");
  ok(/camera=\(\)/.test(h("permissions-policy") || ""), "Permissions-Policy");
  ok(h("cross-origin-opener-policy") === "same-origin", "Cross-Origin-Opener-Policy");
  ok(h("cross-origin-resource-policy") === "same-site", "Cross-Origin-Resource-Policy");
  const csp = h("content-security-policy") || h("content-security-policy-report-only") || "";
  ok(/frame-ancestors 'none'/.test(csp) && /object-src 'none'/.test(csp) && /base-uri 'self'/.test(csp) && /form-action 'self'/.test(csp), "CSP has frame-ancestors, object-src, base-uri, form-action" + (h("content-security-policy") ? "" : " (report-only)"));
  ok(!h("x-powered-by"), "no X-Powered-By header");
  const server = h("server") || "";
  if (/[0-9]\.[0-9]/.test(server)) console.log("  warn  Server header shows a version: \"" + server + "\" (set ServerTokens Prod in the server config: see docs/SECURITY.md)");
  if (isLocal) console.log("  skip  HSTS and the https redirect are only testable over https (run against the live domain)");
  else { ok(/max-age=\d{6,}/.test(h("strict-transport-security") || ""), "Strict-Transport-Security"); }

  console.log("\nredirects and blocked paths");
  const idx = await head("/index.html"); ok(idx.status === 301 && /\/$/.test(idx.headers.get("location") || ""), "/index.html -> / (301)");
  if (!isLocal) {
    const http = await fetch(base.replace("https://", "http://") + "/", { redirect: "manual" }); ok(http.status === 301 && /^https:/.test(http.headers.get("location") || ""), "http -> https (301)");
    const www = await fetch(base.replace("https://", "https://www.") + "/", { redirect: "manual" }).catch(() => null); ok(www && www.status === 301, "www -> non-www (301)");
  }
  for (const p of ["/.env", "/.git/config", "/.git/HEAD", "/.htaccess", "/.gitignore", "/SEO-LAUNCH.md", "/docs/SECURITY.md", "/scripts/seo-check.js", "/backup.zip", "/db.sql", "/assets/js/main.js.map"]) {
    const x = await head(p); ok(x.status === 403 || x.status === 404, p + " is " + x.status);
  }
  const nf = await head("/no-such-page-" + Date.now()); ok(nf.status === 404, "unknown page is 404");
  const nfBody = await nf.text(); ok(!/C:\\|\/var\/www|stack|Exception/i.test(nfBody), "404 body leaks no paths or stack traces");
  const dir = await head("/assets/img/"); ok(dir.status === 403 || dir.status === 404, "directory listing disabled (" + dir.status + ")");

  console.log("\nserved files");
  const html = await (await fetch(base + "/")).text();
  const secretPattern = /(AKIA[0-9A-Z]{16}|sk_live_[0-9a-zA-Z]{10,}|ghp_[0-9A-Za-z]{30,}|AIza[0-9A-Za-z_-]{30,}|-----BEGIN (RSA |EC )?PRIVATE KEY|SECRET_KEY\s*[:=]\s*["'][^"']+)/;
  for (const f of ["/", "/assets/js/main.js", "/assets/js/scene.js", "/assets/js/site-config.js", "/assets/coin/seva-coin.js", "/assets/css/style.css"]) {
    const t = await (await fetch(base + f)).text(); ok(!secretPattern.test(t), f + " contains no key-like secrets");
  }
  const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  ok(ld && !/<\//.test(ld[1]), "JSON-LD escapes '<' (no raw '</' inside the block)");
  ok(!/innerHTML\s*=\s*[^"'`]*\b(location|search|hash|params)/.test(await (await fetch(base + "/assets/js/main.js")).text()), "main.js never writes URL data with innerHTML");
  const thirdParty = [...html.matchAll(/<script[^>]+src="(https?:[^"]+)"/g)].map((m) => m[1]);
  for (const s of thirdParty) {
    const pinned = /@\d+\.\d+\.\d+\//.test(s) || /googletagmanager\.com/.test(s);
    if (!pinned) console.log("  warn  unpinned third-party script (no SRI possible): " + s);
  }
  ok(/"integrity":\s*\{/.test(html), "import map carries Subresource Integrity hashes for Three.js");
  ok(!/<form\b/i.test(html), "no forms on the page (form-abuse checks not applicable)");
  ok(!/lorem ipsum/i.test(html), "no lorem ipsum");
  ok(!/http:\/\/(?!localhost|127\.0\.0\.1|www\.w3\.org|schema\.org)/.test(html.replace(/<!--[\s\S]*?-->/g, "")), "no mixed-content http:// references in the page");

  console.log("\ncrawlers");
  for (const ua of ["Googlebot/2.1 (+http://www.google.com/bot.html)", "bingbot/2.0", "GPTBot/1.0", "ClaudeBot/1.0", "PerplexityBot/1.0"]) {
    const x = await fetch(base + "/", { headers: { "User-Agent": "Mozilla/5.0 (compatible; " + ua + ")" } }); ok(x.status === 200, ua.split("/")[0] + " gets 200");
  }
  console.log("\n" + (failures ? failures + " of " + checks + " checks FAILED" : "all " + checks + " checks passed"));
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
