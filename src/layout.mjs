import { esc, inline, section, anchor } from "./components.mjs";
export const nav = (site, ctx, current) => {
  const item = i => i.children
    ? `<li><span>${esc(i.label)}</span><ul>${i.children.map(item).join("")}</ul></li>`
    : `<li>${anchor(ctx, i.href, esc(i.label), i.href === current ? "on" : "")}</li>`;
  return `<header><div class="wrap">${anchor(ctx, "/startseite", `<img src="${esc(ctx.asset(site.logo))}" alt="${esc(`${site.name}, ${site.tagline}`)}" width="418" height="70">`, "logo")}<nav aria-label="Hauptnavigation"><ul>${site.nav.map(item).join("")}</ul></nav></div></header>`;
};
export const main = (page, ctx) => `<div class="hero"><h1>${esc(page.heroTitle)}</h1></div>\n${page.sections.map(s => section(s, ctx)).join("\n")}`;
export const footer = (site, ctx) => `<footer><div class="wrap">${site.footer.map(col => `<div>${col.map(l => `<p>${inline(ctx, l)}</p>`).join("")}</div>`).join("")}</div></footer>`;
export const draft = site => site.draft ? `<p class="draft">Entwurf: nicht die offizielle Website</p>` : "";
// What search engines and AI assistants read: description, one address per page, and who publishes the paper.
export const canonical = (site, page) => site.url + encodeURI(page.aliases?.includes("/") ? "/" : page.path);
const jsonLd = site => {
  const p = site.publisher;
  const data = {
    "@context": "https://schema.org",
    "@type": "Periodical",
    name: site.name,
    alternateName: site.tagline,
    url: `${site.url}/`,
    inLanguage: site.lang,
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: `${site.url}/`,
      logo: site.url + site.logo,
      email: p.email,
      telephone: p.telephone,
      address: { "@type": "PostalAddress", streetAddress: p.street, postalCode: p.postalCode, addressLocality: p.locality, addressCountry: "CH" },
    },
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
};
const meta = (site, page) => !page.path ? "" : [
  `<meta name="description" content="${esc(page.description)}">`,
  `<link rel="canonical" href="${esc(canonical(site, page))}">`,
  `<meta property="og:type" content="website">`,
  `<meta property="og:title" content="${esc(page.title)}">`,
  `<meta property="og:description" content="${esc(page.description)}">`,
  `<meta property="og:url" content="${esc(canonical(site, page))}">`,
  `<meta property="og:image" content="${esc(site.url + site.heroImage)}">`,
  jsonLd(site),
].join("\n") + "\n";
export const layout = (site, page, ctx) => `<!DOCTYPE html>
<html lang="${esc(site.lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
${meta(site, page)}${site.draft ? '<meta name="robots" content="noindex">\n' : ""}<link rel="stylesheet" href="/style.css">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
</head>
<body>
${draft(site)}
${nav(site, ctx, page.path)}
<main>
${main(page, ctx)}
</main>
${footer(site, ctx)}
</body>
</html>
`;
