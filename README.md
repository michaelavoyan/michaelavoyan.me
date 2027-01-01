# michaelavoyan.me

Personal site for Michael Avoyan — <https://michaelavoyan.me/>. One prerendered page built with
Vite + React 19 + strict TypeScript, hosted on Cloudflare Pages. Public repository, MIT licensed.

## Stack

- **UI**: React 19 function components, static data colocated by feature; the only client state is the
  persisted light/dark/system theme preference (defaults to the system setting)
- **Build**: Vite 8 client + SSR bundles, prerendered to static HTML (`scripts/prerender.mjs`)
- **Styling**: CSS Modules over design tokens (`src/styles/tokens.css`)
- **Tests**: Vitest + Testing Library, module-boundary guard (`src/structure.test.ts`)
- **Quality**: ESLint strict type-checked + react-hooks + jsx-a11y, Prettier
- **Hosting**: Cloudflare Pages (`michaelavoyan-me`); `www` 301s to the apex via a Worker
- **Agents**: `.opencode/` orchestrator + 6 subagents, permissions generated from `scripts/agent-policy.ts`

## Quick start

Requires Node 22.18+.

```sh
npm install
npm run dev
```

| Command                       | What it does                                                              |
| ----------------------------- | ------------------------------------------------------------------------- |
| `npm run verify`              | full gate: typecheck, lint, format:check, check:agents, tests, build      |
| `npm run build`               | typecheck + client/SSR builds + prerender to `dist/`                      |
| `npm run preview`             | serve `dist/` on <http://localhost:3000>                                  |
| `npm run qa`                  | browser QA (axe, overflow, console, links, print) against `:3000`         |
| `npm test`                    | Vitest (`npm run test:watch` to watch)                                    |
| `npm run health`              | read-only production health check                                         |
| `npm run test:production`     | read-only production smoke: headers, redirects, assets, Chrome            |
| `npm run deploy`              | build + upload `dist/` to Cloudflare Pages                                |
| `npm run deploy:www-redirect` | deploy the `www` -> apex Worker (`cloudflare/www-redirect/`)              |
| `npm run og`                  | re-render `public/assets/og-image.jpg` from `scripts/og.html`             |
| `npm run assets`              | regenerate logo, favicons and portrait from `~/Documents` sources         |
| `npm run sync:agents`         | regenerate `.opencode/agents` permissions (`npm run check:agents` checks) |

Browser QA:

```sh
npm run build
(python3 -m http.server 3000 --directory dist &)
npm run qa
```

## Layout

```
index.html                 head metadata, JSON-LD, #root, /src/main.tsx
public/                    copied verbatim: assets, files/resume PDF, 404, robots, sitemap
src/
  main.tsx                 hydrates #root (prerendered) or mounts fresh (dev)
  entry-server.tsx         renderToString entry used at build time
  App.tsx                  skip link, header, error-bounded main, footer
  shared/site.ts           links, CV_VERSION, nav and footer contracts
  components/              ButtonLink, ExternalLink, SectionIntro, ErrorBoundary, cx
  features/                hero, experience, expertise, work, writing, about, contact, site
  styles/                  tokens.css, base.css, layout.module.css
tests/                     agent-policy, orchestrator, production-check, CV-sync, www-redirect specs
scripts/                   prerender, deploy, qa, health-check, production-smoke, agents, assets, OG
cloudflare/www-redirect/   www -> apex Worker (index.js + wrangler.jsonc)
docs/                      RELEASE, SECRETS, DECISIONS, AGENTIC_FLOW, releases/
.opencode/                 orchestrator plugin, subagents, commands, skills
```

## Deploy

- **Site**: `npm run deploy` (needs `npx wrangler login` with Pages edit). Only `dist/` ships;
  source, scripts and docs never deploy. CI (`.github/workflows/ci.yml`) runs the same checks as `npm run verify` on PRs and
  `main`; it does not deploy.
- **Releases**: bump `package.json` and add `docs/releases/vX.Y.Z.md`, then tag `vX.Y.Z` on `main`. On a tag,
  `release.yml` publishes the notes and `deploy.yml` verifies, deploys and health-checks using
  repository secrets `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`; `monitor.yml` health-checks
  production every 6 hours. No secrets live in the repo. See [`docs/RELEASE.md`](./docs/RELEASE.md).
- **www**: `www.michaelavoyan.me/*` is a Worker route that 301s to the apex, preserving path and
  query. Redeploy it with `npm run deploy:www-redirect` when it changes.
- **Headers**: CSP, HSTS, nosniff, frame denial, referrer and permissions policy come from
  `public/_headers`.

## Content

- **CV**: `public/files/michael-avoyan-resume.pdf` is the checked-in copy of the current CV;
  `~/Documents/Michael_Avoyan_CV.pdf` is the source of truth for every claim (see `AGENTS.md`).
  `SITE.resume` carries `?v=<hash>` (`CV_VERSION` = first 8 hex chars of the PDF
  sha256, enforced by `tests/cv-sync.test.ts`), so replacing the CV bypasses the Pages browser
  cache. When the CV changes, copy the PDF and update every site surface in the same PR (see
  [`AGENTS.md`](./AGENTS.md)).
- **Assets**: `scripts/generate-assets.py` builds the logo, favicons and portrait from
  `~/Documents/my-logo.png` and `~/Documents/Me/LinkedIn-BEST.png`. `npm run og` renders the
  1200x630 social card from `scripts/og.html`.
- No signature asset and no placeholder testimonials anywhere.

## Design

- **Palette**: light theme uses navy `#1D4379` (deep `#12294A` for the work band and footer),
  paper `#F6F6F2`, ink `#0F1E36`, accent `#D9491D`; the dark theme swaps paper/ink and lifts the
  accent/link blue. Tokens use `light-dark()` in `src/styles/tokens.css`; the header toggle cycles
  System → Light → Dark (System follows `prefers-color-scheme`).
- **Type**: self-hosted Bricolage Grotesque (display) and Instrument Sans (body), both SIL OFL.
- **Hero**: single-line name beside the circular portrait on desktop; on mobile, the portrait comes
  directly after the name, before the role and body content. A full-width "At a glance" stats band
  sits directly below.
- **Motion**: one staggered hero entrance, disabled under `prefers-reduced-motion`.
- **Print**: header, footer, skip link, hero actions, portrait and proof band are hidden; the work
  band prints ink-on-white.

## Docs

- [`AGENTS.md`](./AGENTS.md) — binding engineering, content and delivery rules
- [`docs/RELEASE.md`](./docs/RELEASE.md) — release process
- [`docs/SECRETS.md`](./docs/SECRETS.md) — secrets and domain/DNS ownership
- [`docs/AGENTIC_FLOW.md`](./docs/AGENTIC_FLOW.md) — review workflow and subagents
- [`docs/DECISIONS.md`](./docs/DECISIONS.md) — decision log
- [`docs/SEO.md`](./docs/SEO.md) — SEO, structured data, sitemap and Search Console

## License

[MIT](./LICENSE) © 2026 Michael Avoyan.
