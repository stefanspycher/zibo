// node build.mjs            -> dist/     the site for Cloudflare
// node build.mjs --preview  -> preview/  all pages in one document, for a private preview
import { readFile, writeFile, readdir, mkdir, rm, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { layout, canonical, nav, main, footer, draft } from "./src/layout.mjs";
import { check } from "./src/check.mjs";
const root = dirname(fileURLToPath(import.meta.url)), at = (...p) => join(root, ...p);
const preview = process.argv.includes("--preview"), out = preview ? "preview" : "dist";
const json = async f => JSON.parse(await readFile(f, "utf8"));
const dir = async d => Promise.all((await readdir(at(d))).filter(f => f.endsWith(".json")).sort().map(async f => [f.slice(0, -5), await json(at(d, f))]));
const site = await json(at("content/site.json"));
const data = Object.fromEntries(await dir("content/data"));
const pages = (await dir("content/pages")).map(([, p]) => p);

const problems = check({ site, data, pages, hasAsset: p => existsSync(at("public", p)) });
if (problems.length) {
  console.error(`Not built, the content has ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}

const known = new Set();
for (const p of pages.flatMap(p => [p.path, ...(p.aliases ?? [])])) {
  if (!/^\/[^?#\\]*$/.test(p) || p.includes("..") || known.has(p)) throw new Error(`Bad or duplicate path: ${p}`);
  known.add(p);
}
const slug = p => p.split("/").pop().replace("ü", "ue");
const link = href => {
  if (!href.startsWith("/")) return href;
  if (!known.has(href)) throw new Error(`Link to unknown page: ${href}`);
  return preview ? `#${slug(href)}` : href;
};
const ctx = { data, preview, link, asset: p => (preview ? p.slice(1) : p) };

await rm(at(out), { recursive: true, force: true });
await cp(at("public"), at(out), { recursive: true });
await cp(at("src/style.css"), at(out, "style.css"));
if (preview) {
  // The start page is reached through the logo, so it is not in the menu.
  const order = [{ href: "/startseite" }, ...site.nav.flatMap(i => i.children ?? [i])].map(i => pages.find(p => p.path === i.href));
  await writeFile(at(out, "index.html"), `<!DOCTYPE html>
<html lang="${site.lang}"><head><meta charset="utf-8"><title>Entwurf Zingge-Bott</title>
<meta name="claude:search" content="Private draft preview of a rebuilt German village newspaper website with four pages: start, publishing guidelines, contact form and team. Switch pages with the navigation at the top.">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<link rel="stylesheet" href="style.css"></head><body>
${draft(site)}
${nav(site, ctx, "")}
<main>${order.map((p, i) => `<article data-page="${slug(p.path)}"${i ? " hidden" : ""}>${main(p, ctx)}</article>`).join("\n")}</main>
${footer(site, ctx)}
<script>{
const show = () => {
  const all = [...document.querySelectorAll("[data-page]")], hash = location.hash.slice(1);
  const page = all.find(a => a.dataset.page === hash) ?? all[0];
  all.forEach(a => { a.hidden = a !== page; });
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + page.dataset.page));
  scrollTo(0, 0);
};
addEventListener("hashchange", show); show();
}</script></body></html>
`);
} else {
  for (const p of pages) for (const path of [p.path, ...(p.aliases ?? [])]) {
    const f = at(out, path === "/" ? "index.html" : `${path.slice(1)}.html`);
    await mkdir(dirname(f), { recursive: true });
    await writeFile(f, layout(site, p, ctx));
  }
  // Without a 404.html, Cloudflare Pages answers every unknown address with the start page.
  const missing = { path: "", title: `Seite nicht gefunden - ${site.name}`, heroTitle: "Seite nicht gefunden", sections: [] };
  await writeFile(at(out, "404.html"), layout(site, missing, ctx));
  await writeFile(at(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `<url><loc>${canonical(site, p)}</loc></url>`).join("\n")}
</urlset>
`);
  // A draft keeps its noindex tag and is not advertised in a sitemap.
  await writeFile(at(out, "robots.txt"), `User-agent: *\nAllow: /\n${site.draft ? "" : `Sitemap: ${site.url}/sitemap.xml\n`}`);
}
console.log(`Built ${pages.length} pages into ${out}/`);
