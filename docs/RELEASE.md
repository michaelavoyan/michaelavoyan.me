# Releases

The site ships from `main` (trunk). A release is a Git tag on `main`; no release
branches, no hotfix branches. Bugs are fixed on trunk and released again.

## Rules

| Rule                  | In this repository                                                                                                                                                            |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One trunk             | `main`; a tag must be an ancestor of `main`                                                                                                                                   |
| Version match         | `vX.Y.Z` tag equals `package.json` version                                                                                                                                    |
| Release notes first   | `docs/releases/vX.Y.Z.md` exists and states what changed, what was verified, what was not verified, and known limits                                                          |
| Tag deploy            | `.github/workflows/deploy.yml` runs on `v*` tags and `workflow_dispatch` with an existing tag                                                                                 |
| Shared tag validation | `.github/actions/validate-release-tag` checks format, existence on `main`, `package.json` version and release notes from the tag tree; used by `release.yml` and `deploy.yml` |
| GitHub release        | `.github/workflows/release.yml` publishes `docs/releases/vX.Y.Z.md` as the GitHub release after validation and `npm run verify`                                               |
| Production monitor    | `.github/workflows/monitor.yml` runs the read-only `scripts/health-check.ts` every 6 hours (secret-free; optional `HEALTH_URL` repository variable)                           |
| No secrets on PRs     | only the tag deploy job reads `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`                                                                                              |
| No manual hotfix      | fix on trunk, bump the version, tag again                                                                                                                                     |
| Local fallback        | `npm run deploy` builds and publishes `dist/` with a logged-in Wrangler                                                                                                       |

## Cutting a release

1. Bump `package.json` (and lockfile root) to the new `X.Y.Z`.
2. Add `docs/releases/vX.Y.Z.md` with changes, verified, not verified and limits.
3. Merge the release PR to `main` after CI is green.
4. Tag that commit on `main` and push the tag:

   ```sh
   git tag -a vX.Y.Z -m "michaelavoyan.me X.Y.Z"
   git push origin vX.Y.Z
   ```

5. The `release` workflow validates the tag, runs `npm run verify` and
   publishes the GitHub release from `docs/releases/vX.Y.Z.md`. The `deploy`
   workflow validates the same tag, runs `npm run verify`, deploys `dist/` to
   Cloudflare Pages (project `michaelavoyan-me`) and health-checks the live
   site. If the Cloudflare repository secrets are not configured the deploy
   step warns and skips; use `npm run deploy` locally instead.
   The `release` workflow validates the tag tree but publishes the notes file
   from `main`, so a failed publication can be retried after fixing a typo in
   the notes without moving the tag; `gh release create --verify-tag` refuses to
   publish against a tag that does not exist.

6. Run the read-only production checks against the live site:

   ```sh
   npm run health
   npm run test:production
   ```

## Versioning

`MAJOR.MINOR.PATCH`: a content or design change is a minor bump; a dependency or
tooling upgrade is a patch; an architecture replacement is a major bump. Before
tagging a new release, the `release-auditor` specialist checks all of the above.

## Monitor and production checks

`monitor.yml` runs the read-only `scripts/health-check.ts` every 6 hours; it
does not cover security headers or the `www` redirect. Run
`npm run test:production` (headers, redirects, assets, 404, browser) against
the canonical domain after each deploy; its `www` → apex check expects the 301
served by the `michaelavoyan-www-redirect` Worker route (`cloudflare/www-redirect/`).
