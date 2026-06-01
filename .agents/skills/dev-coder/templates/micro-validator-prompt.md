# Micro-validator

Validate only the evidence below. Do not request broader context.

Task: `{{id}}` — `{{title}}`

```text
VERIFY:
{{verify_verbatim}}

DONE:
{{done_verbatim}}

FILES_CHANGED:
{{files_changed}}

VALIDATION_OUTPUT:
{{validation_output}}

DIFF_OR_EXCERPTS:
{{diff_or_excerpts}}
```

Reply exactly:

```text
COMPLETE
```

or:

```text
INCOMPLETE
- objective gap
```
