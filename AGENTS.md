# michaelavoyan.me — rules and workflows

Binding for every change. If a change needs to break a rule, change the rule first, deliberately,
in this file.

## Stack and architecture

- **Site**: one prerendered page. Vite + React 19 + strict TypeScript, CSS Modules over design
  tokens, static data colocated with each feature. No runtime data fetching, no global store and
  no `useEffect` hooks; every component is pure and deterministic. The only client state is the
  colour-theme preference (`system`/`light`/`dark`, `src/features/site/theme.ts`), defaulting to
  the system preference via `color-scheme` + `light-dark()` tokens and persisted in localStorage;
  `public/theme.js` applies a stored explicit choice before first paint (the build also inlines the
  stylesheet and this script into the home page with CSP hashes; the 404 page keeps the external
  files).
- **Build**: `npm run build` runs `tsc --noEmit`, the client Vite build, the SSR build
  (`src/entry-server.tsx`) and `scripts/prerender.mjs`, which injects the rendered HTML into
  `dist/index.html`. `src/main.tsx` hydrates the prerendered root (and mounts fresh in `vite dev`).
- **Hosting**: Cloudflare Pages project `michaelavoyan-me` (custom domain `https://michaelavoyan.me/`).
  `npm run deploy` builds and uploads only `dist/`. GitHub Pages is not used; deployment is
  Cloudflare Pages only.
- **Language**: English only, `lang="en"`. Content lives in plain data modules or JSX; no CMS.

### Layers and allowed dependencies

```
src/
  main.tsx                 browser entry: hydrate or mount <App />
  entry-server.tsx         build-time renderToString for prerendering
  App.tsx                  composes the single route
  shared/                  site-wide constants and typed contracts (no UI, no imports)
  components/              shared primitives: ButtonLink, ExternalLink, SectionIntro, ErrorBoundary, cx
  features/<name>/         hero, experience, expertise, work, writing, about, contact, site
  styles/                  tokens.css, base.css (elements + skip link), layout.module.css
  test/                    Vitest setup
public/                    static files served as-is (assets, fonts, PDF, robots, sitemap, 404)
scripts/                   dev-only tooling: qa, prerender, og render, asset generation, deploy
```

- `shared/` imports nothing from the app.
- `components/` imports only its own files, `shared/` and `styles/` — never `features/`.
- A feature imports only its own files plus `components/`, `shared/` and `styles/`. Features never
  import another feature's internals; move genuinely shared things to `shared/` or `components/`.
- `src/structure.test.ts` enforces these edges mechanically. A violation fails the suite.

| Adding                                  | Goes to                                                                                                        |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Global site constants, links, nav items | `src/shared/site.ts`                                                                                           |
| A reusable presentational primitive     | `src/components/<Name>.tsx` + colocated `.module.css`                                                          |
| Section content or copy                 | the feature's data module + component + module CSS + test                                                      |
| A design token                          | `src/styles/tokens.css` (never a raw colour literal; shared font families, radii and shadows come from tokens) |
| Static file served verbatim             | `public/` (keep stable URLs under `/assets/`, `/files/`)                                                       |
| Browser QA or deploy tooling            | `scripts/`                                                                                                     |

## Component and state rules

- **Purity.** Never mutate props, state or module variables during render. Derive values during
  render instead of syncing them with effects. There are no `useEffect` hooks in this app; external
  state (such as the theme preference) uses `useSyncExternalStore` with cleanup. Adding an effect
  needs a concrete reason (subscription, focus management, third-party DOM) and cleanup.
- **Composition over configuration.** Prefer children/slots and small focused components over
  boolean-prop sprawl. `tone` and `variant` are single narrow unions, not flags.
- **Colocate by feature.** Component, styles, data, types and tests live together under
  `src/features/<name>/`.
- **Error surfaces.** `ErrorBoundary` wraps the route (`<main>`); it renders an actionable fallback
  (reload, direct email) and calls `onError`, which defaults to `console.error` until a real
  telemetry reporter is wired. Wrap new major widgets in their own boundary.
- **State and data classification (when data appears).** URL state stays in the URL; server state
  goes through TanStack Query with explicit keys/invalidation (never mirrored into global stores);
  local UI state stays in `useState`/`useReducer` at its leaf; global state only in a selector-based
  store when genuinely shared. Handle idle/loading/error/empty/success explicitly and cancel
  requests with `AbortSignal`. Do not add fetch-on-mount waterfalls or effects for derived state.
- **Lists and keys.** Stable semantic keys from data ids, never array indices.
- **Performance.** No manual `useMemo`/`useCallback`/`React.memo` without a measured reason. Push
  frequent state to leaves, pass JSX as children to keep static subtrees out of re-renders,
  code-split heavy widgets behind `Suspense`, and keep `startTransition`/`useDeferredValue` for
  expensive interactions. The single page has one route, so there is no route-level split.
- **TypeScript.** `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`,
  `noUnusedLocals/Parameters`. Explicit interfaces for props and data; discriminated unions for
  variant state; **no `any`** and no unsafe casts (`as`, `!` on nullable values). Validate untrusted
  boundaries (network, storage, URL params) at runtime — Zod once such a boundary exists.
- **Accessibility.** Semantic HTML first (`header`, `nav`, `main`, `section` + `aria-labelledby`,
  `article`, `dl`, `footer`), skip link, logical heading order, visible focus, native controls,
  reduced-motion handling, WCAG 2.2 AA contrast. axe-core runs in `npm run qa`.
- **Security and styling.** No `dangerouslySetInnerHTML`; user input is untrusted; no secrets in the
  client or repo. Style only through CSS Modules; colours, font families, shared radii and
  shadows come from tokens, spacing uses the `--space-*` scale where it fits, and component typography scales and
  layout metrics (clamp sizes, weights, tracking) may stay in the module next to their layout; no
  inline style objects, no unlayered global overrides beyond
  `tokens.css`/`base.css`/`layout.module.css`. External http(s) links always go through
  `components/ExternalLink` (or `ButtonLink`), which derives `target`/`rel` from the URL.

## Content and public surface

- The repository is public under the [MIT License](./LICENSE). Never commit secrets, tokens, machine-specific absolute
  paths, `.env*` files or personal data beyond the public CV/contact details the site already shows.

- Every claim must be traceable to `~/Documents/Michael_Avoyan_CV.pdf` (copy changes update the CV
  first) and defensible in an interview. No invented metrics, quotes or logos.
- No testimonials without written permission; no placeholder text ships.
- No signature asset anywhere in the repo, docs or history.
- `public/files/michael-avoyan-resume.pdf` is a copy of the current CV. When the owner provides an
  updated CV, treat it as a full content-sync request: copy the PDF over and audit/update every
  fact on the site in the same PR — hero stats, role line and intro, section leads/intros,
  `index.html` metadata, page title, OG alt and JSON-LD, `scripts/og.html` + regenerated
  `og-image.jpg`, experience roles (dates, titles, team sizes, products), expertise areas
  and toolkit, work project copy, about prose and facts, contact copy, `CV_VERSION` in
  `src/shared/site.ts` (first 8 hex chars of the PDF sha256, enforced by `tests/cv-sync.test.ts`
  so the resume URL bypasses browser cache), and the tests that pin them. Historical release
  notes (`docs/releases/vX.Y.Z.md`) describe past tag trees and are not rewritten. Run `npm run verify`, `npm run qa`, and `npm run og` when metrics or the role line
  change.
- Canonical/OG/JSON-LD, `robots.txt`, `sitemap.xml` and the OG template use `https://michaelavoyan.me/`;
  the self-contained `404.html` links home to `/`. Keep the SEO surfaces in sync (title,
  description, Open Graph/Twitter, JSON-LD Person/Organization/ProfilePage/WebSite/WebPageElement,
  sitemap `lastmod` + image entries) and extend `htmlProblems` when adding a new required SEO tag;
  details in [`docs/SEO.md`](./docs/SEO.md).

## Testing and tooling

- Tests are offline and deterministic. Cover behavior through accessible queries
  (`getByRole`, `getByLabelText`, `getByText`) — never internal state or CSS class names. Each
  feature and shared primitive has a colocated `*.test.tsx`; `App.test.tsx` covers page-level
  contracts (skip link, landmarks, heading levels, external-link safety).
- `src/structure.test.ts` guards module boundaries with resolved-path import analysis (including
  side-effect and dynamic imports); `tests/agent-policy.test.ts`, `tests/agents-orchestrator.test.ts`
  and `tests/production-checks.test.ts` cover the agent policy, orchestrator runtime/workflows and
  production-check helpers.
- Required checks (also CI, `.github/workflows/ci.yml` on PRs and `main`):
  `npm run typecheck && npm run lint && npm run format:check && npm run check:agents && npm test && npm run build`
  (run all with `npm run verify`).
- Browser QA before shipping visual or content changes:
  `npm run build && (python3 -m http.server 3000 --directory dist &) && npm run qa` — screenshots,
  overflow at 320/390/768/1024/1440, console errors, axe-core WCAG 2.0/2.1/2.2 A+AA, link checks and
  print-media checks; it exits non-zero on any problem.
- Read-only production checks after deploy: `npm run health` and `npm run test:production`
  (`scripts/health-check.ts`, `scripts/production-smoke.ts`; `--no-browser` skips Chrome).
- Lint: ESLint flat config with typescript-eslint strictTypeChecked + stylisticTypeChecked,
  react-hooks and jsx-a11y. Formatting: Prettier (`format:check` is a gate).
- No skipped or deleted tests to make a check pass; a defect fix ships with the regression test that
  would have caught it. Report what was verified and what was not.

## Delivery review workflow

The orchestration runtime lives in `.opencode/plugins/agents-orchestrator/` (generic `runtime.js`,
mission workflows under `workflows/`). The review overview is [`docs/AGENTIC_FLOW.md`](./docs/AGENTIC_FLOW.md).
Agent permissions are generated from `scripts/agent-policy.ts` into `.opencode/agents/*.md` by
`scripts/sync-agent-permissions.ts`; edit the policy, run `npm run sync:agents`, never hand-edit the
permission blocks. `npm run check:agents` (in CI) fails on drift.

Before asking the user for merge approval on an implementation PR:

1. Push the branch, then create the PR with `open_pr({title, body, task})` (tool provided by the
   plugin) instead of shell `gh pr create`. It creates the PR, stores review state and starts a fresh
   read-only `code-reviewer` child session with the original task and acceptance criteria. Never
   pass the implementation conversation, rationale or draft defense. Draft PRs and
   `review: false` skip automatic review.
2. If the PR was created outside OpenCode or review failed to start, call
   `request_pr_review({url, task})` after checking out the PR branch; `/review-pr` is the manual
   fallback.
3. The project architect and code reviewer work locally and read-only: no `gh`, GitHub comments,
   edits, commits, pushes, merges, test execution, network or subagents. They inspect diff, code,
   tests, docs and rules through read-only file tools and an allowlisted set of read-only git
   commands, and return `APPROVE`, `REQUEST_CHANGES` or `NEEDS_INFO` with evidence. They own
   architectural integrity and block on design-practice violations (SOLID, separation of concerns,
   dependency inversion/abstractions, DRY/single source of truth, copied bad patterns), broken
   module boundaries or weakened `structure.test.ts`, duplicated implementations or rules that
   weaken `AGENTS.md`. They cannot run branch code; the implementer runs tests and reports results.
4. On `REQUEST_CHANGES` or `NEEDS_INFO`, fix the blocking items, push to the PR branch, then call
   `request_pr_review({url, message})` to continue the same reviewer session with the next round.
   Repeat until `APPROVE` with nothing left to fix; there is no fixed round cap. Escalate only on
   unresolved disagreement or a user decision.
5. Reviewer approval is a quality gate, not merge authorization. Present the final summary and wait
   for explicit user approval before merging, unless the user has already authorized merging that
   PR (a standing approval for all PRs counts until withdrawn).

### Specialist missions

The same runtime and iterative read-only workflow serve additional specialists (each has its own
session keyed by workflow default scope):

- `security_review({target?, task?, message?})` → `security-reviewer`
  (`.opencode/agents/security-reviewer.md`), default key current branch or `detached@sha`;
  `/security-review` is the manual fallback.
- `docs_review({target?, task?, message?})` → `docs-reviewer`
  (`.opencode/agents/docs-reviewer.md`); `/docs-review` is the manual fallback.
- `release_audit({version?, task?, message?})` → `release-auditor`
  (`.opencode/agents/release-auditor.md`); default key is the `package.json` version;
  `/release-audit` is the manual fallback.
- `production_test({scope?, task?, message?})` → `production-tester`
  (`.opencode/agents/production-tester.md`); runs only `scripts/health-check.ts` and
  `scripts/production-smoke.ts` read-only against `https://michaelavoyan.me` (or
  `https://michaelavoyan-me.pages.dev` only when the custom domain is not resolvable); `/production-test`
  is the manual fallback. It returns `PASS`/`FAIL`/`NEEDS_INFO`, never mutates anything, and must
  run only on a trusted checkout.

Each mission persists state under `orchestrator:<repo-hash>:<workflow>:<key>` and reuses the same
session for follow-up `message` rounds until `APPROVE` (reviewers) or `PASS` (production tester).
Only the primary `build` session may call orchestrator tools. Specialist agents never edit, commit,
push, tag or merge, and specialist approval never replaces user merge approval.

### Developer subagent

`.opencode/agents/developer.md` is the scoped implementation helper launched by the primary `build`
session with a handoff brief in an isolated worktree. It may edit only `src/**`, `tests/**`, `public/**`,
`scripts/**`, `docs/**` and `README.md`, run the exact allowlisted commands (`npm test`,
`npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`, `npm run verify`,
`npm run check:agents`) and read-only git commands, and must leave changes uncommitted. It cannot
read `.env*`, `config/`, credentials or local personal data, edit `package.json` or `AGENTS.md`,
use network tools/subagents, or commit, push, merge, tag or call `gh`. The `build` session remains
team lead and integrates all work after review.

## Branching and delivery (trunk-based)

The full practice is in [`docs/RELEASE.md`](./docs/RELEASE.md) and the agent skill in
`.opencode/skills/trunk-based-development/SKILL.md`.

- `main` is the trunk and is always releasable. No long-lived branches, no `develop`, no release
  branches; a release is a `vX.Y.Z` tag on `main` with notes in `docs/releases/vX.Y.Z.md`.
- One branch = one concern, short-lived (hours, two days max), named for the outcome. Merge via PR
  and delete the branch; never push directly to `main`, never force-push.
  - `main` is protected by the repository ruleset `main` (same shape as JobJade): pull request
    required (0 approving reviews so solo PRs can merge, stale reviews dismissed, conversation
    resolution, extra approval for unattributed changes; merge/squash/rebase allowed), strict
    required GitHub Actions check `verify`, no force pushes, no deletions. Repository admins are the
    ruleset's bypass actor for emergencies only; never bypass as a routine.
- Keep PRs small (guidance: about 400 changed lines excluding tests, docs and lockfiles). Separate
  refactors from behaviour changes. Incomplete work ships dark behind a flag, not on a branch.
- Red trunk is reverted first, fixed forward in a new PR. Do not stack work on a red trunk.
- PR description states what changed, why, what was verified, and what was not. Before merging,
  CI must be green. After merging, pull `main` and run `npm run deploy`; verify the live site with
  `npm run health` and `npm run test:production`. Once the repo secrets are configured, a `v*` tag
  runs `release.yml` (publishes the release notes) and `deploy.yml` (validates the tag through
  `.github/actions/validate-release-tag`, verifies, deploys and health-checks); `monitor.yml`
  health-checks production every 6 hours. Decisions are recorded in
  [`docs/DECISIONS.md`](./docs/DECISIONS.md), secrets policy in [`docs/SECRETS.md`](./docs/SECRETS.md).
- The `deploy` workflow (`.github/workflows/deploy.yml`) runs only on `v*` tags or manual dispatch
  of an existing tag: it verifies the tag is on `main`, matches `package.json`, and has release
  notes, then runs `npm run verify` and deploys `dist/` to Cloudflare Pages. It skips the deploy
  with a warning when `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` repository secrets are unset.
- Deployment needs Wrangler auth (`npx wrangler login`) with Pages edit on the Cloudflare account.
  No secrets live in the repo; `.env*` files are gitignored and never read or committed. A secret
  exists only when a workflow consumes it, and secret-bearing jobs never run on `pull_request`.
- The Renovate bot may open dependency PRs (digest pinning configured in `renovate.json`); they go
  through the same gates.

## Secrets

- A repository secret exists only when a workflow consumes it (`CLOUDFLARE_API_TOKEN`,
  `CLOUDFLARE_ACCOUNT_ID` for the tag deploy). Nothing is stored "just in case".
- Jobs that use a secret run only on `workflow_dispatch`, a schedule on the default branch, or a
  `v*` tag deploy — never on `pull_request` or `pull_request_target`.
- Local keys live in `.env`, which is gitignored. No secret is needed for local development, tests,
  `npm run build`, `npm run qa` or `npm run deploy` beyond Wrangler's own login state.
