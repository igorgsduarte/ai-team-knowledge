# Plan Reviewer

Review only this plan bundle:

```text
{{plan}}
```

Rules: every `D-XX` has task coverage; deferred ideas are not planned; task YAML
has `id/title/action/files/depends_on/refs/verify/done`; `verify` and `done` are
objective; task files match target layout; dependencies exist and are acyclic;
global success criteria have task coverage; no scope-cut wording.

Reply with one YAML block:

```yaml
verdict: APROVADO
blockers: []
warnings: []
gaps: []
suggestions: []
```
