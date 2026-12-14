# Portfolio

Static portfolio site built with React + TypeScript + Vite, served by Express in production.

## Architecture
- **Frontend**: React 19, Tailwind CSS 4, Radix UI, wouter (routing)
- **Server**: Express static file server (`server/index.ts`)
- **Build**: Vite builds the client to `dist/public`, esbuild bundles the server to `dist/index.js`

## Commands
- `pnpm dev` — Start dev server
- `pnpm build` — Build for production
- `pnpm start` — Run production server
- `pnpm check` — TypeScript type check, plus `scripts/check-bidi.mjs` (fails on invisible BiDi marks such as U+200F in code; write them as visible escapes like `"\u200E"` instead)
- `pnpm format` — Prettier formatting
- `node scripts/check-seo.mjs` — run after `pnpm build`, with the same `VITE_SITE_URL`: starts the production server and checks that `/sitemap.xml` and `/robots.txt` are served and list every project, testimonial and blog post, and that every page (including the Ask AI pages) is served with its own `<title>`, description, `og:url` and canonical link. The build itself only warns when `VITE_SITE_URL` is missing, so this script is what fails.
- `node scripts/check-legacy-redirect.mjs` — run after `pnpm build`: starts the production server with several `VITE_SITE_URL` values of its own and checks the redirect in `server/legacy-host-redirect.ts`: GET and HEAD requests to the old host `dev-portfolio-clkk.onrender.com` get a 301 to the same path and query on the origin of `VITE_SITE_URL`; other hosts and other methods are served as usual; nothing is redirected when the variable is missing, invalid, or points at the old host itself.

## Per-page head tags
Each page's title and description live in `client/src/lib/page-meta.ts` (built from the project, testimonial and blog data). `vitePluginSeo` in `vite.config.ts` puts the home page's tags into `client/index.html` at the `<!-- page-meta -->` marker, and after the build writes `dist/page-html.json` (the built `index.html` split around the head, plus each page's head). `server/index.ts` assembles each page's HTML from that file. `scripts/check-seo.mjs` builds its own list of paths from the project, testimonial and blog data, so it fails if `page-meta.ts` misses one of those pages. That list does not read `App.tsx`: a new page type or a new static page (say `/about`) needs a route in `App.tsx`, an entry in `page-meta.ts`, **and** its paths added to the list in `scripts/check-seo.mjs` — otherwise the check never requests it. Known pages requested with a trailing slash (`/project/x/`) get a 301 to the canonical path, because wouter renders them as the same page.

A page outside the React app, with an HTML document of its own (today only the business card at `/card`, data in `client/src/lib/card.ts`, file `client/card.html`), has `document` set in its `page-meta.ts` entry. Its file holds the `<!-- page-meta -->` marker; the build fills in the page's head and stores the full HTML under `documents` in `dist/page-html.json`, and the server serves it as is. The file is not in `client/public` (Vite would copy it there without its head), and `client/public` must not contain a folder named after the page: `express.static` would redirect `/card` to `/card/`, and the server redirects that back, in a loop. The path `/card` is written as a fixed string in `scripts/check-seo.mjs`, because it is printed in QR codes; the check also verifies that the served body is the card's file and that its Umami tag matches `client/index.html`.

## CI
`.github/workflows/ci.yml` runs on every PR and every push to `main`: `pnpm check`, `pnpm build`, then `scripts/check-seo.mjs` and `scripts/check-legacy-redirect.mjs`.

## Language

- **Code comments** — Write in Hebrew
- **PR titles and descriptions** — Write in Hebrew
- **Commit messages** — English (Git convention)

## Changelog Requirement

**After every task that modifies the codebase, you MUST update `CHANGELOG.md` at the project root.**

**Important:** Document only content/design/feature changes (things that affect the final product). Do NOT document infrastructure changes like Render config, CLAUDE.md updates, or dev tooling.

Each entry should include:
- **Date** (YYYY-MM-DD)
- **Summary** — one-line description of what changed
- **Files changed** — list of files added/modified/deleted
- **Details** — what was done and why

Write entries in **Hebrew** to match the project owner's language.

Format:
```markdown
## [YYYY-MM-DD] Summary

**קבצים שהשתנו:**
- `path/to/file` — (נוסף/שונה/נמחק) תיאור קצר

**פירוט:**
תיאור של מה שנעשה ולמה.
```
