---
name: trunk-based-development
description: Work in this repository the trunk-based way — short-lived branches, one concern per change, flags instead of half-finished features, and releases only as tags on main. Use before starting any change, when a task feels too large for a day, or when deciding whether to branch, flag, revert or tag.
---

# Trunk-based development in michaelavoyan.me

`main` is the only long-lived branch. Every change is small enough to merge
today, or ships dark behind a flag.

## Before writing code

1. `git checkout main && git pull` — trunk must be green (`npm run verify`).
2. State the one concern. If you cannot, the change is two changes.
3. Branch from `main`; never from another feature branch.

## While building

- Keep the branch under two days. Past one day, split: refactor first, then
  behaviour.
- A refactor and a behaviour change never share a PR.
- Unfinished behaviour goes behind an env/config flag, default off, with both
  paths tested.
- Long refactors: add the seam in trunk, move callers, delete the old path.
  Branch by abstraction, not by branch.

## Before merging

- Merge `main` into the branch to resolve drift.
- `npm run verify` — typecheck, lint, format check, tests and the prerendered
  build, offline.
- Browser QA for UI changes: `npm run build`, serve `dist/`, then `npm run qa`.
- The PR states: what changed, why, what was verified, what was not.
- Open implementation PRs with `open_pr` and run the `code-reviewer` loop until
  `APPROVE`; reviewer approval is a quality gate, not merge authorization —
  merge when the user has approved it and CI is green
  (see `AGENTS.md` delivery review workflow).
- Roughly 400 changed lines or fewer, excluding tests and lockfiles.
- Delete the branch after merge.

## When trunk is red

Revert the change that broke it first. Fix forward in a new PR. Never stack
work on red, and never bypass CI as a routine.

## Releasing

- A release is a tag on `main`: `vX.Y.Z`.
- `package.json` and the tag must match; the deploy workflow checks the tag is
  on `main` and `docs/releases/vX.Y.Z.md` exists.
- Write `docs/releases/vX.Y.Z.md` before tagging. State what was not verified.
- No release branch, no hotfix branch. Fix on trunk, release again.

## Never

- merge one short-lived branch into another
- share a branch between two people or two agents
- keep a branch open because it is almost done
- create a `develop` or release branch
- push directly to `main`, force-push, or merge with a red check
