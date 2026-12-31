# Agentic delivery flow

[`AGENTS.md`](../AGENTS.md) is authoritative for the binding rules. This page is
a short onboarding overview of how changes move through the repository.

## Actors

| Actor                               | Where                                    | Role                                                                                                                             | Can change the repo or GitHub?                                                        |
| ----------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `build` (implementer)               | Primary session                          | Team lead: implements, tests, commits, pushes, opens the PR, fixes review blockers                                               | Yes                                                                                   |
| `developer` (scoped helper)         | `.opencode/agents/developer.md`          | Implements a delegated task in an isolated worktree, runs the allowlisted verification scripts, reports files/commands/results   | Scoped edits only; leaves changes uncommitted; no commits, pushes, network or secrets |
| `agents-orchestrator`               | `.opencode/plugins/agents-orchestrator/` | Stores run state, starts child sessions, routes follow-up rounds; `open_pr` creates PRs via `gh`                                 | GitHub PR creation only; no repo edits, commits, pushes, merges or tags               |
| `code-reviewer` (project architect) | `.opencode/agents/code-reviewer.md`      | Owns architecture and correctness review: design practices, layer boundaries, consolidation, React/styling rules, tests and docs | No — read-only, file tools plus allowlisted read-only git commands                    |
| `security-reviewer`                 | `.opencode/agents/security-reviewer.md`  | Reviews trust boundaries, secrets, permissions, CI, dependencies and link safety                                                 | No                                                                                    |
| `docs-reviewer`                     | `.opencode/agents/docs-reviewer.md`      | Checks docs and rules against implementation                                                                                     | No                                                                                    |
| `release-auditor`                   | `.opencode/agents/release-auditor.md`    | Checks version, release notes, tag workflow and scope                                                                            | No                                                                                    |
| `production-tester`                 | `.opencode/agents/production-tester.md`  | Runs read-only production checks against `https://michaelavoyan.me`                                                              | No                                                                                    |
| User                                | Primary conversation                     | Grants merge approval and decides releases                                                                                       | Yes                                                                                   |

Only the primary `build` session may call orchestrator tools. Permissions for
every agent are generated from `scripts/agent-policy.ts` by
`scripts/sync-agent-permissions.ts`; `npm run check:agents` (part of
`npm run verify` and CI) fails when an agent file drifts.

## The loop

1. **Implement.** Branch from `main` for one concern, run `npm run verify`
   (and `npm run qa` for UI changes), commit and push.
2. **Open the PR.** Call `open_pr({title, body, task})` instead of shell
   `gh pr create`; it creates the PR and starts a fresh read-only
   `code-reviewer` session with the original task and acceptance criteria.
3. **Review.** The reviewer works locally and read-only and returns `APPROVE`,
   `REQUEST_CHANGES` or `NEEDS_INFO` with evidence.
4. **Fix and repeat.** Fix blocking items, push, then call
   `request_pr_review({url, message})` to continue the same reviewer session.
   There is no fixed round cap; stop on `APPROVE` or when the user escalates.
5. **Specialist missions.** Run `security_review`, `docs_review`,
   `release_audit` or `production_test` when the change touches their surface.
6. **Ask the user.** Reviewer and specialist approval are quality gates, not
   merge authorization. Present the summary and wait for explicit approval
   unless the user has already authorized the merge.
7. **Merge and ship.** Merge after required CI is green, delete the branch.
   Deployment is separate: `npm run deploy` (or push a `vX.Y.Z` tag for the
   deploy workflow), then verify with `npm run health` / `npm run test:production`.

Manual slash commands (`/review-pr`, `/security-review`, `/docs-review`,
`/release-audit`, `/production-test`) remain as fallbacks.

## State and keys

Each mission persists its run under
`orchestrator:<repo-hash>:<workflow>:<key>`: PR URL for `pr-review`, package
version for `release-audit`, and branch/target/scope for the other missions. A
follow-up call reuses the same session until the specialist reports no
remaining blockers.

## Production mission safety

`production_test` runs `scripts/health-check.ts` and
`scripts/production-smoke.ts` against the allowed origins only
(`https://michaelavoyan.me`, or `https://michaelavoyan-me.pages.dev` while the
custom domain is not reachable, through the allowlisted env override). The
scripts issue GET requests only (same-origin pages/assets plus the documented
http and www redirect probes), never submit forms or mutate data, and the
tester has no webfetch, websearch, edit or subagent permission. Because the scripts execute branch
code under Node, run this mission only from a trusted checkout.

## Workflows and automation

- `ci.yml` — required gates on PRs and `main`: typecheck, lint, format:check,
  check:agents, tests, build, plus the PR size advisory.
- `release.yml` — on `v*` tags or manual tag dispatch: shared tag validation,
  `npm run verify`, then publishes `docs/releases/vX.Y.Z.md` as a GitHub
  release (`contents: write` only in the publish job).
- `deploy.yml` — on `v*` tags or manual tag dispatch: shared tag validation,
  `npm run verify`, Cloudflare Pages deploy when repository secrets exist, then
  a live health check.
- `monitor.yml` — every 6 hours and on manual dispatch: secret-free read-only
  production health check.

## Out of scope

The JobJade `github-agent` (a model-backed GitHub Actions workflow that opens
draft fix PRs for failed operational workflows) is not configured here: this
repository has no scheduled secret-bearing operational workflows for it to
repair, and deploy is tag-gated. The JobJade `localization-he-ru` skill is not
applicable: the site is English-only. A release is a tag on `main` with notes
in `docs/releases/`; see [`RELEASE.md`](./RELEASE.md) and
[`DECISIONS.md`](./DECISIONS.md).
