# Differences from www.zingge-bott.ch (crawl of 2026-12-23)

## Pages
| URL | Words | Pictures | Links |
|---|---|---|---|
| `/` and `/startseite` (identical on the live site) | same | same | same |
| `/publizieren` | same | same | same |
| `/kontakt/formular` | same | same | same |
| `/kontakt/über-uns` | same | same | same |

Checked with `tools/compare.py`. It compares main content and footer, ignores spacing, and does not judge appearance.
The URLs, including `über-uns`, were tested on Cloudflare's local server, not on Cloudflare itself.

## Changed
- Footer: same words, arranged in columns, so the reading order differs.
- The issue dates were a pasted HTML snippet. They are now data in `content/data/ausgaben.json`.
- The advertisement prices are a small table instead of tab-separated list items.
- "Leserbrief" and "Inserat" on the home page are real headings now.
- Images and the Lato font are stored with the site. Portraits are reduced to 800 px and the header photo to 1800 px.
- Google's search box, "Report abuse" and page details are gone.
- "Kontakt" in the menu is a label with both sub-pages always visible.
- Added: draft banner, noindex, description text on portraits and logo.

## Guesses
- Colours, spacing and section layout were rebuilt from the page code, because the live page did not render in the crawl environment.
- Home page heading and picture proportions may differ slightly.

## Not captured
- The six templates (InDesign, PowerPoint, Word) still link to Google Drive. They were not copied.
- The contact form is still the existing Google Form (Name, Vorname; Email; Nachricht; all required). Who receives the answers is not visible publicly. It was not submitted.
- Anything on the site that no page links to.

## Left as on the live site
- "Maxmimale Zeichenvorgabe" and "Zeitunabhängig" (spelling)
- "Vorlage 1/4-Seite hoch:" and "unsere Vorlagen" end without a link
- The issue table ends with 405 - Jan (deadline 17/12/2026), so every listed deadline has passed
