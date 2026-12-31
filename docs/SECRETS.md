# Secrets

Short version: **a secret exists only when a workflow consumes it.** The site
needs no secrets to build, test or run; CI, the monitor and the release notes
job are secret-free.

## Inventory

| Name                    | Purpose                                                                                                    | Where it runs                               | Kind                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ---------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | Deploy `dist/` to Cloudflare Pages (`michaelavoyan-me`)                                                    | `deploy` workflow, tag/manual dispatch only | Repository secret                  |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account for the deploy                                                                          | `deploy` workflow, tag/manual dispatch only | Repository secret                  |
| `HEALTH_URL`            | Optional override of the monitored origin (for example the `pages.dev` host while a domain is unavailable) | `monitor` workflow env                      | Repository variable (not a secret) |
| `GITHUB_TOKEN`          | Publish a GitHub release, read Actions metadata                                                            | `release` publish job, monitor              | Built in, not stored               |

Not secrets and never stored as such: node versions, the `michaelavoyan-me`
project name, canonical URLs, thresholds.

## Rules

1. **No unused secrets.** A credential in repository settings that no job reads
   is exposure without benefit.
2. **Secrets never run on `pull_request`.** Jobs that read
   `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` run only on a `v*` tag or a
   manual dispatch of an existing tag. CI (`ci.yml`) and `monitor.yml` use no
   repository secrets; the release `publish` job gets `contents: write` only
   and runs after tag validation and the full verify job.
3. **Least privilege per job.** Workflows declare `permissions`; checkouts in
   secret-bearing jobs use `persist-credentials: false`.
4. **Local keys never enter the repo.** `.env`, `.env.*`, `.dev.vars*` and
   `.wrangler/` are gitignored. Local deploys use Wrangler's own login store
   (`npx wrangler login`), not a checked-in token.
5. **Revoke first, create second.** On suspected exposure, revoke the token at
   Cloudflare and issue a new one.

## Cloudflare deploy token

Create the token in **Cloudflare dashboard → My Profile → API Tokens → Create
Token → Create Custom Token**:

- Permission: **Account → Cloudflare Pages → Edit** (scope to the account that
  owns `michaelavoyan-me`)
- Nothing else: no DNS, no Workers, no account settings.

Store it and the account ID:

```bash
gh secret set CLOUDFLARE_API_TOKEN
gh secret set CLOUDFLARE_ACCOUNT_ID
```

Without these secrets the tagged deploy prints a warning and skips the upload
(CI still passes); publish locally with `npm run deploy` after `npx wrangler
login` instead.

## Domain, DNS and the www redirect

The `michaelavoyan.me` zone lives in the same Cloudflare account. The Pages
project `michaelavoyan-me` serves the apex custom domain `michaelavoyan.me`.
`www.michaelavoyan.me` is a Worker route (`www.michaelavoyan.me/*` → Worker
`michaelavoyan-www-redirect`, source in `cloudflare/www-redirect/`) that returns
a 301 to `https://michaelavoyan.me/` preserving path and query; redeploy it with
`npm run deploy:www-redirect` using a Wrangler login with Workers Scripts/Routes
edit. On the machine that set this up, `npx wrangler whoami` reported
`workers_scripts (write)`, `workers_routes (write)`, `pages (write)` and
`zone (read)` — no DNS or Rulesets edit scope. The Worker config pins
`account_id`, sets `workers_dev: false` (route only), and is deployed manually;
tag deploys cover the static site only. No Cloudflare Redirect Rule is used. DNS records need Cloudflare dashboard access or a token with Zone → DNS →
Edit. `scripts/health-check.ts` and `scripts/production-smoke.ts` verify the
resulting public behaviour, including the `www` 301.

## Rotation

On suspected exposure or when a token holder leaves: revoke at Cloudflare,
create a replacement with the same scope, `gh secret set` it, run the `deploy`
workflow on an existing tag to confirm success.

## Guardrails

- Secret scanning and push protection: both enabled on this public repository.
- Repository ruleset `main` on `main` (same shape as JobJade): pull request
  required (0 approvals, stale reviews dismissed, conversation resolution,
  extra approval for unattributed changes; merge/squash/rebase allowed), strict
  required GitHub Actions check `verify`, no force pushes, no deletions.
  Repository admins are the bypass actor for emergencies only.
- `delete_branch_on_merge` is enabled; merge commits, squash and rebase are
  allowed and auto-merge stays off.
- Renovate digest pinning is configured in `renovate.json`; keep action pins
  as full commit SHAs.
