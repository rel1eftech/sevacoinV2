#!/usr/bin/env node
/* SEO verification (SEO-LAUNCH.md phase 3). Dependency-free.
   Usage:  node scripts/seo-check.js [baseUrl]      default http://localhost/sevacoins
   Checks every public page for: one <h1>, unique title 50-60 chars, unique description 140-155 chars, absolute canonical,
   complete Open Graph + Twitter tags, parseable JSON-LD with the required types, alt on every <img>, no broken internal
   links or assets, and that robots.txt, sitemap.xml, llms.txt and llms-full.txt are reachable. Exit code 1 on any failure. */
const base = (process.argv[2] || "http://localhost/sevacoins").replace(/\/$/, "");
const pages = ["/", "/privacy.html", "/cookies.html"];
let failures = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { failures++; console.log("  FAIL  " + msg); } else console.log("  ok    " + msg); };
const attr = (html, re) => { const m = html.match(re); return m ? m[1] : null; };
const metaName = (html, n) => attr(html, new RegExp('<meta name="' + n + '" content="([^"]*)"'));
const metaProp = (html, n) => attr(html, new RegExp('<meta property="' + n + '" content="([^"]*)"'));

async function get(url) {
  const r = await fetch(url, { redirect: "manual", headers: { "User-Agent": "seo-check" } });
  return { status: r.status, text: r.headers.get("content-type")?.includes("text") || r.headers.get("content-type")?.includes("xml") || r.headers.get("content-type")?.includes("json") ? await r.text() : "", type: r.headers.get("content-type") || "" };
}

(async () => {
  const titles = new Set(), descs = new Set();
  const assets = new Set();
  for (const p of pages) {
    console.log("\n" + base + p);
    const { status, text: html } = await get(base + p);
    ok(status === 200, "status 200 (got " + status + ")");
    if (status !== 200) continue;
    const h1s = (html.match(/<h1[\s>]/g) || []).length;
    ok(h1s === 1, "exactly one <h1> (found " + h1s + ")");
    const title = attr(html, /<title>([^<]*)<\/title>/) || "";
    ok(title.length >= 50 && title.length <= 60, "title 50-60 chars (" + title.length + "): " + title);
    ok(!titles.has(title), "title unique"); titles.add(title);
    const desc = metaName(html, "description") || "";
    ok(desc.length >= 140 && desc.length <= 155, "description 140-155 chars (" + desc.length + ")");
    ok(!descs.has(desc), "description unique"); descs.add(desc);
    const canon = attr(html, /<link rel="canonical" href="([^"]*)"/) || "";
    ok(/^https:\/\/[^/]+\//.test(canon), "canonical absolute: " + canon);
    for (const t of ["og:title", "og:description", "og:url", "og:type", "og:image", "og:site_name", "og:locale"]) ok(!!metaProp(html, t), "has " + t);
    ok(/^https?:\/\//.test(metaProp(html, "og:image") || ""), "og:image is absolute");
    for (const t of ["twitter:card", "twitter:title", "twitter:description", "twitter:image"]) ok(!!metaName(html, t), "has " + t);
    ok(metaName(html, "twitter:card") === "summary_large_image", "twitter:card is summary_large_image");
    ok(/<meta name="viewport"/.test(html), "viewport meta present");
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    ok(ld.length >= 1, "JSON-LD present (" + ld.length + " block)");
    for (const m of ld) {
      let data = null; try { data = JSON.parse(m[1]); } catch (e) { ok(false, "JSON-LD parses: " + e.message); continue; }
      ok(true, "JSON-LD parses");
      const types = (data["@graph"] || [data]).map((n) => n["@type"]);
      if (p === "/") { for (const t of ["Organization", "WebSite", "WebPage", "FAQPage"]) ok(types.includes(t), "JSON-LD has " + t); const org = data["@graph"].find((n) => n["@type"] === "Organization"); ok(org && org.name && org.url && org.logo, "Organization has name, url, logo"); }
      else { for (const t of ["WebPage", "BreadcrumbList"]) ok(types.includes(t), "JSON-LD has " + t); }
      ok(!m[1].includes("</script"), "JSON-LD cannot close its own script tag");
    }
    const imgs = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
    ok(imgs.every((i) => /\balt=/.test(i)), "every <img> has alt (" + imgs.length + " images)");
    ok(imgs.filter((i) => !/cdn\.gtranslate/.test(i)).every((i) => /\bwidth=/.test(i) && /\bheight=/.test(i)), "every local <img> has width and height");
    // internal links and assets
    const hrefs = [...html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)].map((m) => m[1].split(" ")[0]);
    for (const h of hrefs) {
      if (/^(https?:|mailto:|tel:|data:|#|javascript:)/.test(h)) continue;
      const clean = h.split("?")[0].split("#")[0];
      if (!clean) continue;
      assets.add(clean.startsWith("/") ? clean : (p.replace(/[^/]*$/, "") + clean).replace(/^\.?\//, "/"));
    }
    const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
    const missing = anchors.filter((a) => !ids.has(a) && !/^read-/.test(a));
    ok(missing.length === 0, "in-page anchors resolve" + (missing.length ? ": missing " + missing.join(", ") : ""));
    const dead = (html.match(/href="#"/g) || []).length;
    if (dead) console.log("  warn  " + dead + ' placeholder href="#" links (see report TODOs)');
  }
  console.log("\nassets and internal links (" + assets.size + ")");
  let broken = 0;
  for (const a of [...assets].sort()) { const r = await fetch(base + a, { method: "HEAD" }); if (r.status !== 200) { broken++; console.log("  FAIL  " + r.status + " " + a); } }
  ok(broken === 0, "no broken internal links or assets");
  console.log("\ncrawl files");
  for (const f of ["/robots.txt", "/sitemap.xml", "/llms.txt", "/llms-full.txt", "/site.webmanifest", "/favicon.ico", "/.well-known/security.txt", "/assets/brand/og-image.jpg"]) {
    const r = await fetch(base + f); ok(r.status === 200, f + " reachable (" + r.status + ")");
  }
  const robots = await (await fetch(base + "/robots.txt")).text();
  for (const bot of ["Googlebot", "Bingbot", "GPTBot", "ClaudeBot", "PerplexityBot"]) ok(new RegExp("User-agent: " + bot + "\\s+Allow: /").test(robots), "robots.txt allows " + bot);
  ok(/Sitemap: https:\/\//.test(robots), "robots.txt references the sitemap");
  const sm = await (await fetch(base + "/sitemap.xml")).text();
  ok(/<loc>https:\/\/[^<]+<\/loc>/.test(sm) && !/localhost/.test(sm), "sitemap uses absolute production URLs");
  ok((sm.match(/<url>/g) || []).length === pages.length, "sitemap lists every public page");
  console.log("\n" + (failures ? failures + " of " + checks + " checks FAILED" : "all " + checks + " checks passed"));
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
