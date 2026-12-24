# Zingge-Bott website

Static site, no runtime dependencies. Cloudflare publishes `main` to https://www.zingge-bott.ch (Cloudflare Pages, also at https://zingge-bott.pages.dev). DNS and email stay at Hostpoint: `www` is a CNAME to `zingge-bott.pages.dev`, and `zingge-bott.ch` without `www` is a Hostpoint domain redirect.

- `content/site.json`: navigation, footer, logo, draft flag (banner and noindex)
- `content/data/`: issue dates, team, templates, contact form
- `content/pages/`: one file per page, made of sections and blocks
- `src/`: block components, layout, styles
- `crawl/`: the original HTML and images, crawled 2026-12-23
- `tools/crawl.py`, `tools/compare.py`: crawl the live site; compare the crawl with `dist/` (differences are expected once the content has been edited)

Edits are requested in chat. `CLAUDE.md` describes how they are carried out.

- `src/check.mjs`: content rules; the build stops if the content breaks one
- `npm test`: tests for those rules

`npm run build` (or `node build.mjs`) builds `dist/`, `node build.mjs --preview` builds `preview/`.
Cloudflare Pages project `zingge-bott`: build command `npm run build`, output folder `dist`. `wrangler.jsonc` only serves the old Worker at workers.dev.

Google's image links expire. If the crawler reports a 403 for an image, run it again.
