import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import { check, parseDeadline } from "../src/check.mjs";

const url = p => new URL(`../${p}`, import.meta.url);
const json = async p => JSON.parse(await readFile(url(p), "utf8"));
const content = async () => ({
  site: await json("content/site.json"),
  data: Object.fromEntries(await Promise.all(["ausgaben", "team", "vorlagen", "kontaktformular"].map(async n => [n, await json(`content/data/${n}.json`)]))),
  pages: await Promise.all((await readdir(url("content/pages"))).map(f => json(`content/pages/${f}`))),
  hasAsset: p => existsSync(url(`public${p}`)),
});
// Each case breaks one thing in the real content and expects one matching problem.
const breaks = (name, edit, expected) => test(name, async () => {
  const c = await content();
  edit(c);
  const problems = check(c);
  assert.equal(problems.length, 1, problems.join("\n"));
  assert.match(problems[0], expected);
});

test("the content in the repository is fine", async () => assert.deepEqual(check(await content()), []));
test("a correct deadline is read as a date", () => assert.equal(parseDeadline("Donnerstag, 14/01/2027").toISOString().slice(0, 10), "2027-01-14"));
breaks("wrong weekday", c => { c.data.ausgaben.issues[0].deadline = "Montag, 20/01/2026"; }, /is a Dienstag, not a Montag/);
breaks("impossible date", c => { c.data.ausgaben.issues[0].deadline = "Montag, 31/02/2026"; }, /not a real date/);
breaks("wrong date format", c => { c.data.ausgaben.issues[0].deadline = "20.1.2026"; }, /is not written like/);
breaks("deadlines out of order", c => { c.data.ausgaben.issues[10].deadline = "Dienstag, 17/11/2026"; }, /not later/);
breaks("missing picture", c => { c.data.team[0].image = "/assets/team/nobody.jpg"; }, /picture not found/);
breaks("empty text", c => { c.pages.find(p => p.path === "/startseite").sections[0].blocks[0].text = " "; }, /"text" is missing or empty/);
breaks("unknown block type", c => { c.pages[0].sections[0].blocks.push({ type: "video" }); }, /unknown block type "video"/);
breaks("page without description", c => { delete c.pages[0].description; }, /"description" is missing or empty/);
breaks("publisher address differs from the footer", c => { c.site.publisher.street = "Hauptstrasse 1"; }, /is not the one in the footer/);
