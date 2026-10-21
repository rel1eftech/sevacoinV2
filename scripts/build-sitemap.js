#!/usr/bin/env node
/* Rebuilds sitemap.xml from the public pages (SEO-LAUNCH.md item 2). Dependency-free: node scripts/build-sitemap.js
   lastmod comes from the last git commit that touched each file (falls back to the file's mtime). */
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const root = path.join(__dirname, "..");
const SITE = "https://sevacoin.com";

const pages = [
  { file: "index.html", loc: "/", changefreq: "weekly", priority: "1.0", image: { loc: "/assets/brand/og-image.jpg", title: "SevaCoin: Building Healthcare Equity" } },
  { file: "privacy.html", loc: "/privacy.html", changefreq: "yearly", priority: "0.2" },
  { file: "cookies.html", loc: "/cookies.html", changefreq: "yearly", priority: "0.2" },
];
function lastmod(file) {
  try { const d = execSync('git log -1 --format=%cs -- "' + file + '"', { cwd: root }).toString().trim(); if (d) return d; } catch {}
  return fs.statSync(path.join(root, file)).mtime.toISOString().slice(0, 10);
}
const urls = pages.map((p) => {
  const img = p.image ? `\n    <image:image>\n      <image:loc>${SITE}${p.image.loc}</image:loc>\n      <image:title>${p.image.title}</image:title>\n    </image:image>` : "";
  return `  <url>\n    <loc>${SITE}${p.loc}</loc>\n    <lastmod>${lastmod(p.file)}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>${img}\n  </url>`;
});
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<!-- SevaCoin sitemap (SEO-LAUNCH.md item 2). Regenerate with: node scripts/build-sitemap.js -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>\n`;
fs.writeFileSync(path.join(root, "sitemap.xml"), xml);
console.log("wrote sitemap.xml with", pages.length, "urls");
