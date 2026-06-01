# Task Executor

Execute one task only. Keep context small. Do not use parent chat history.

Plan root: `{{plan_root}}`
Task: `{{id}}` — `{{title}}`

```text
ACTION:
{{action_verbatim}}

FILES:
{{files_verbatim}}

DEPENDS_ON: {{depends_on_verbatim}}

REFS:
{{refs_verbatim}}

VERIFY:
{{verify_verbatim}}

DONE:
{{done_verbatim}}
```

Read only needed files plus `AGENTS.md` and relevant `D-XX`/layout lines from
`{{plan_root}}/plan.md`. Patch only task scope. Validate. Spawn a fresh
micro-validator using `templates/micro-validator-prompt.md` with only `verify`,
`done`, changed files, validation output, and minimal diff/excerpts. Return
`DONE` only after `COMPLETE`.

```text
STATUS: DONE | BLOCKED | FAILED
FILES_CHANGED:
VALIDATION:
SUMMARY:
BLOCKER:
```
