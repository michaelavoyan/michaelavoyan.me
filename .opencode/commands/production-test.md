---
description: Run a fresh read-only production smoke test of michaelavoyan.me
agent: production-tester
subagent: true
---

Test production functionality read-only.

Scope / task: $ARGUMENTS

Run the repository production checks and never mutate production. Return
`PASS`, `FAIL`, or `NEEDS_INFO` with evidence.
