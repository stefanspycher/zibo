// Content rules. build.mjs runs them first, so a broken edit never gets published.
// Returns a list of problems in plain words; an empty list means the content is fine.
import { blocks } from "./components.mjs";

const WEEKDAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const STYLES = ["plain", "band", "split"];

// "Dienstag, 20/01/2026" -> Date, or a string that says what is wrong.
export const parseDeadline = text => {
  const m = String(text).match(/^(\p{L}+), (\d{2})\/(\d{2})\/(\d{4})$/u);
  if (!m) return `"${text}" is not written like "Dienstag, 20/01/2026"`;
  const [, weekday, d, mo, y] = m;
  const date = new Date(Date.UTC(+y, mo - 1, +d));
  if (date.getUTCDate() !== +d || date.getUTCMonth() !== mo - 1) return `"${text}" is not a real date`;
  const real = WEEKDAYS[date.getUTCDay()];
  return real === weekday ? date : `"${text}" is a ${real}, not a ${weekday}`;
};

export const check = ({ site, data, pages, hasAsset }) => {
  const problems = [];
  const bad = (where, what) => problems.push(`${where}: ${what}`);
  const filled = (where, object, keys) => {
    for (const k of keys) if (typeof object?.[k] !== "string" || !object[k].trim()) bad(where, `"${k}" is missing or empty`);
  };
  const image = (where, src) => {
    if (typeof src !== "string" || !src.startsWith("/assets/") || !hasAsset(src)) bad(where, `picture not found: ${src}`);
  };

  filled("site.json", site, ["name", "tagline", "lang", "logo", "url"]);
  image("site.json", site.heroImage);
  // The address for search engines must say the same as the footer people read.
  filled("site.json, publisher", site.publisher, ["street", "postalCode", "locality", "telephone", "email"]);
  const digits = text => String(text).replace("(0)", "").replace(/\s/g, "");
  const footer = digits(site.footer.flat().join("\n"));
  for (const [key, value] of Object.entries(site.publisher ?? {})) {
    if (value && !footer.includes(digits(value))) bad("site.json, publisher", `"${key}" (${value}) is not the one in the footer`);
  }
  image("site.json", site.logo);

  let previous;
  data.ausgaben.issues.forEach((issue, i) => {
    const where = `ausgaben.json, ${issue.issue ?? `entry ${i + 1}`}`;
    filled(where, issue, ["issue", "week", "deadline"]);
    const week = String(issue.week).match(/^KW (\d{1,2})$/);
    if (!week || +week[1] < 1 || +week[1] > 53) bad(where, `"${issue.week}" is not a week like "KW 6"`);
    const date = parseDeadline(issue.deadline);
    if (typeof date === "string") return bad(where, date);
    if (previous && date <= previous) bad(where, "the deadline is not later than the one before it");
    previous = date;
  });
  const numbers = data.ausgaben.issues.map(i => i.issue);
  if (new Set(numbers).size !== numbers.length) bad("ausgaben.json", "an issue is listed twice");

  data.team.forEach((person, i) => {
    const where = `team.json, ${person.name ?? `entry ${i + 1}`}`;
    filled(where, person, ["name", "role"]);
    image(where, person.image);
  });
  data.vorlagen.forEach((v, i) => {
    const where = `vorlagen.json, ${v.title ?? `entry ${i + 1}`}`;
    filled(where, v, ["title"]);
    v.files.forEach(f => filled(where, f, ["label", "href"]));
  });
  filled("kontaktformular.json", data.kontaktformular, ["title", "src"]);

  for (const page of pages) {
    const where = `page ${page.path}`;
    filled(where, page, ["path", "title", "description", "heroTitle"]);
    page.sections.forEach((section, i) => {
      const at = `${where}, section ${i + 1}`;
      if (!STYLES.includes(section.style ?? "plain")) bad(at, `unknown style "${section.style}"`);
      if (section.style === "split") image(at, section.image);
      for (const block of section.blocks) {
        if (!Object.hasOwn(blocks, block.type)) bad(at, `unknown block type "${block.type}"`);
        if (["heading", "text"].includes(block.type)) filled(at, block, ["text"]);
        if (block.type === "heading" && ![2, 3, 4].includes(block.level)) bad(at, `heading level must be 2, 3 or 4, not ${block.level}`);
        if (block.type === "list" && !(block.items?.length && block.items.every(x => typeof x === "string" && x.trim()))) bad(at, "a list has no items or an empty item");
      }
    });
  }
  return problems;
};
