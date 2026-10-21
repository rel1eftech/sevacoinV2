#!/usr/bin/env node
/* Builds llms-full.txt from index.html so the AI-readable copy never drifts from the page (SEO-LAUNCH.md item 5).
   Dependency-free. Run from the repo root:  node scripts/build-llms.js
   llms.txt (the short index) is kept by hand because it is a curated list, not a dump. */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const SITE = "https://sevacoin.com";
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");

const decode = (t) => t.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ");
const strip = (t) => decode(t.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

// Turn a fragment of page HTML into markdown-ish text: headings, paragraphs, list items, definition pairs, FAQ details.
function toText(fragment) {
  let f = fragment.replace(/<(svg|script|style|canvas|picture|button)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<img[^>]*>/gi, " ")
    .replace(/<[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/(span|div|i|b)>/gi, " ")
    .replace(/<span class="sr-only">([^<]*)<\/span>/gi, "$1");
  const out = [];
  const re = /<(h[1-4])[^>]*>([\s\S]*?)<\/\1>|<p[^>]*>([\s\S]*?)<\/p>|<li[^>]*>([\s\S]*?)<\/li>|<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>|<summary>([\s\S]*?)<\/summary>|<div class="rd-(?:note|warn)">([\s\S]*?)<\/div>/gi;
  let m;
  while ((m = re.exec(f))) {
    if (m[1]) { const lvl = +m[1][1]; const t = strip(m[2]); if (t) out.push("\n" + "#".repeat(Math.min(lvl + 1, 4)) + " " + t + "\n"); }
    else if (m[3] !== undefined) { const t = strip(m[3]); if (t && !/^(Coming soon|To be announced)$/.test(t)) out.push(t + "\n"); }
    else if (m[4] !== undefined) { const inner = m[4]; if (!/<li[^>]*>/.test(inner)) { const t = strip(inner); if (t) out.push("- " + t); } }
    else if (m[5] !== undefined) out.push("- " + strip(m[5]) + ": " + strip(m[6]));
    else if (m[7] !== undefined) out.push("\n**Q: " + strip(m[7]) + "**");
    else if (m[8] !== undefined) out.push(strip(m[8]) + "\n");
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

const section = (id) => {
  const m = html.match(new RegExp('<section[^>]*id="' + id + '"[\\s\\S]*?<\\/section>'));
  if (!m) throw new Error("section not found: " + id);
  return m[0];
};
const article = (panel) => {
  const m = html.match(new RegExp('<article class="rd-article" data-panel="' + panel + '"[\\s\\S]*?<\\/article>'));
  if (!m) throw new Error("article not found: " + panel);
  return m[0];
};

const title = strip(html.match(/<title>([^<]*)<\/title>/)[1]);
const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];

const parts = [];
parts.push("# SevaCoin\n");
parts.push("> " + desc + "\n");
parts.push("Source: " + SITE + "/  (generated from index.html by scripts/build-llms.js on " + new Date().toISOString().slice(0, 10) + ")\n");
parts.push("SevaCoin (also written SEVA Coin) is backed by a pain management network in Tulsa, Dallas and New Mexico (https://www.sevahealthcare.com/), building healthcare equity. SevaWear medical apparel: https://www.sevawear.com/\n");

const pages = [
  ["Home: " + title, section("hero")],
  ["What is SevaCoin?", section("about")],
  ["Why SevaCoin", section("why")],
  ["Getting started: three steps to your first SevaCoin", section("get-started")],
  ["Coin supply", section("supply")],
  ["Mission", section("what-is-sevacoin")],
  ["Verified Human (coming soon)", section("verified")],
  ["SEVA Avatar (coming soon)", section("avatar")],
  ["Find out more", section("resources")],
  ["Apparel", section("apparel")],
  ["The Seva Foundation", article("foundation")],
  ["Blogs", article("blogs")],
  ["Announcements", article("announcements")],
  ["Frequently asked questions", article("faqs")],
  ["Step 1: Choose your wallet", article("wallet")],
  ["Step 2: Configure your wallet", article("setup")],
  ["Step 3: Get some SevaCoin", article("get")],
  ["Secure patient data exchange", article("data")],
  ["Wellness program incentives", article("wellness")],
  ["Community governance", article("governance")],
];
for (const [name, frag] of pages) {
  parts.push("\n---\n\n# " + name + "\n");
  parts.push(toText(frag));
}
parts.push("\n---\n\n# Policies\n\n- Privacy Policy: " + SITE + "/privacy.html\n- Cookie Policy: " + SITE + "/cookies.html\n");

const outPath = path.join(root, "llms-full.txt");
fs.writeFileSync(outPath, parts.join("\n").replace(/\n{3,}/g, "\n\n") + "\n");
console.log("wrote", path.relative(root, outPath), fs.statSync(outPath).size, "bytes");
