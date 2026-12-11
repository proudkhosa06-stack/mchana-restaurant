#!/usr/bin/env node
/**
 * Writes public/robots.txt and public/sitemap.xml from `url` in
 * src/lib/og/site.json, so switching to the owner's own domain is a one-line
 * change (then run `npm run build`).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = JSON.parse(readFileSync(join(root, "src/lib/og/site.json"), "utf8"));
const base = String(site.url ?? "").replace(/\/+$/, "");
if (!/^https:\/\/[^/\s]+$/.test(base)) {
  console.error(
    `generate-seo: site.json "url" must look like https://example.co.za (got "${site.url}")`,
  );
  process.exit(1);
}

const robots = `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`;
const pages = ["/"];
const lastmod = process.env.SEO_LASTMOD || new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (page) => `  <url>\n    <loc>${base}${page}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
  )
  .join("\n")}
</urlset>
`;

writeFileSync(join(root, "public/robots.txt"), robots);
writeFileSync(join(root, "public/sitemap.xml"), sitemap);
console.log(`generate-seo: wrote robots.txt and sitemap.xml for ${base}`);
