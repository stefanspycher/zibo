// One renderer per block type. To add a block type, add a function to `blocks`.
// `ctx.data` holds content/data/*.json; `ctx.link` and `ctx.asset` map site paths to URLs.
export const esc = (s = "") => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const safe = u => {
  if (!/^(https:\/\/|mailto:|tel:|\/(?!\/)|#|assets\/)/.test(u)) throw new Error(`URL not allowed: ${u}`);
  return esc(u);
};
export const anchor = (ctx, href, label, cls = "") =>
  `<a${cls && ` class="${cls}"`} href="${safe(ctx.link(href))}">${label}</a>`;
// Inline text supports **bold** and [label](url); everything else is plain text.
export const inline = (ctx, s) => String(s).split(/(\[[^\]]+\]\([^)\s]+\)|\*\*.+?\*\*)/).map(part => {
  const l = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
  if (l) return anchor(ctx, l[2], esc(l[1]));
  const b = part.match(/^\*\*(.+)\*\*$/);
  return b ? `<strong>${esc(b[1])}</strong>` : esc(part);
}).join("");
const id = b => (b.id ? ` id="${esc(b.id)}"` : "");
const picture = (ctx, src, alt = "") => `<img src="${safe(ctx.asset(src))}" alt="${esc(alt)}" loading="lazy">`;

export const blocks = {
  heading: (b, c) => `<h${+b.level}${id(b)}>${inline(c, b.text)}</h${+b.level}>`,
  text: (b, c) => `<p>${inline(c, b.text)}</p>`,
  list: (b, c) => `<ul>${b.items.map(i => `<li>${inline(c, i)}</li>`).join("")}</ul>`,
  table: (b, c) => `<table class="prices">${b.rows.map(r => `<tr>${r.map(x => `<td>${inline(c, x)}</td>`).join("")}</tr>`).join("")}</table>`,
  ausgaben: (_, { data: { ausgaben: a } }) => `<table class="issues"><thead><tr>${a.columns.map(x => `<th scope="col">${esc(x)}</th>`).join("")}</tr></thead><tbody>${
    a.issues.map(i => `<tr><td>${esc(i.issue)}</td><td>${esc(i.week)}</td><td>${i.highlight ? `<strong>${esc(i.deadline)}</strong>` : esc(i.deadline)}</td></tr>`).join("")}</tbody></table>`,
  vorlagen: (_, c) => `<div class="cols">${c.data.vorlagen.map(v => `<div><h3${id(v)}>${esc(v.title)}</h3><ul>${
    v.files.map(f => `<li>${anchor(c, f.href, esc(f.label))}</li>`).join("")}</ul></div>`).join("")}</div>`,
  team: (_, c) => `<div class="team">${c.data.team.map(p => `<div>${picture(c, p.image, p.name)}<h2${id(p)}>${esc(p.name)}</h2><p>${esc(p.role)}</p></div>`).join("")}</div>`,
  // The form stays the existing Google Form. The preview cannot embed it, so it lists the fields.
  kontaktformular: (_, c) => {
    const f = c.data.kontaktformular;
    return c.preview
      ? `<div class="form-note"><p><strong>Vorschau:</strong> Hier wird das bestehende Google-Formular eingebettet. Felder: ${f.fields.map(x => esc(x.label) + (x.required ? " *" : "")).join(" · ")}</p><p>${anchor(c, f.src, "Google-Formular öffnen")}</p></div>`
      : `<iframe class="form" src="${safe(f.src + "?embedded=true")}" title="${esc(f.title)}"></iframe>`;
  },
};
const render = (list, ctx) => list.map(b => {
  if (!Object.hasOwn(blocks, b.type)) throw new Error(`Unknown block type: ${b.type}`);
  return blocks[b.type](b, ctx);
}).join("\n");
export const section = (s, ctx) => {
  const style = s.style ?? "plain";
  if (!["plain", "band", "split"].includes(style)) throw new Error(`Unknown section style: ${style}`);
  const body = render(s.blocks, ctx);
  return `<section class="${style}"><div class="wrap">${style === "split" ? `<div class="pic">${picture(ctx, s.image, s.alt)}</div><div>${body}</div>` : body}</div></section>`;
};
