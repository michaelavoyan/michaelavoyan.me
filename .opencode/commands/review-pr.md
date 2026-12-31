---
description: Launch a fresh local project-architect review of the current PR
agent: code-reviewer
subagent: true
---

Review the current branch/PR locally as the project architect and independent
code reviewer.

Task and acceptance criteria: $ARGUMENTS

Inspect the diff against `main`, surrounding code, tests, docs and architecture.
Treat design best practices and architecture as primary review areas: SOLID,
abstractions/dependency inversion, separation of concerns, module boundaries
(`shared/`, `components/`, `features/`, `styles/`), dependency direction, file
placement, consolidation and consistency. Apply the `AGENTS.md` React and
styling rules: feature boundaries without sibling-feature imports, composition
over configuration, pure render without effects for derived state, state
ownership, `ExternalLink` owning target/rel, tokenized CSS Modules, strict
TypeScript without `any`, accessibility and behaviour tests. Existing bad
patterns are not precedent. Require refactoring of violations rather than
copying them, and make sure nothing weakens the rules in `AGENTS.md` or the
guards in `src/structure.test.ts`.

Do not use GitHub or edit anything. Return `APPROVE`, `REQUEST_CHANGES`, or
`NEEDS_INFO` with evidence.
