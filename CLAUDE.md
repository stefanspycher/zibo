# Zingge-Bott website

German website of the Ormalingen village newspaper. Stefan asks for edits in chat and never opens a file.
Nothing reaches `main` without his OK in chat, because Cloudflare publishes `main` automatically to https://zingge-bott.stefan-028.workers.dev.

## Carrying out an edit

1. Start from the latest `main` on your own branch. Change only the content the request names. Keep the German wording as he gives it, with Swiss spelling (ss, never ß).
2. Run `npm test` and `npm run build`. They refuse wrong weekdays, deadlines out of order, missing pictures, dead page links and empty text. Fix the content, never the check.
3. Commit, push and open a pull request.
4. Show him the change in chat: page, old text, new text. Add the Cloudflare preview link if the pull request has one. Don't wait for a slow preview when the change is only text.
5. Ask for his OK. Merge only after he gives it. Changes he asks for go into the same pull request.
6. After the merge, tell him it is published once the Cloudflare build has passed.

Undo: `git revert` the edit's commit and follow the same steps.

## Where things are

| Request | File |
|---|---|
| Issue dates (Ausgaben, Redaktionsschluss) | `content/data/ausgaben.json` |
| Team members | `content/data/team.json`, portraits in `public/assets/team/` (800 px wide) |
| Ad templates | `content/data/vorlagen.json` |
| Contact form link | `content/data/kontaktformular.json` |
| Address, phone, email, IBAN, menu | `content/site.json` |
| Text on a page, advertisement prices | `content/pages/` |

- Deadlines are written `Dienstag, 20/01/2026`, in date order. `highlight` prints a deadline in bold.
- Some facts appear more than once, such as "11 mal jährlich" and info@zingge-bott.ch. Search all of `content/` before you finish.
- Text supports `**bold**` and `[label](/page)`. Everything else is plain text.
- `draft` in `content/site.json` shows the draft banner and hides the site from search engines. Leave it on until the domain moves.
- Layout and new block types are code in `src/`. Say so before you change them for a content request.
