# Plan Contract

## Roots

- New plans: `.agents/plans/<slug>/`
- Legacy continuation: `.cursor/memory/<slug>/`
- Archives: `docs/plan/<slug>/`

## Required Files

- `plan.md`
- `epic-<n>.md` for every listed epic
- `session.md`
- `adr/README.md`
- `adr/0001-<slug>-plan.md`

## plan.md

Frontmatter: `name`, `status`, `overview`, `todos`, `epics`, `isProject`.

Body sections:

- Problema / objetivo
- Proposta de solução
- Critérios globais de sucesso
- Decisões travadas
- Ideias deferidas
- Restrições técnicas conhecidas
- Épicos
- Organização de ficheiros alvo

## epic-<n>.md

Frontmatter: `name`, `todos`, `decisions`, `goal`.

Each task:

```yaml
id: T<e>.<t>
title: "titulo"
action: |
  instrucao deterministica
files:
  - src/...
depends_on: nenhum
refs:
  - D-01
verify: "criterio verificavel"
done: "estado observavel"
```

## Review Checklist

- Every `D-XX` is referenced by at least one task.
- Deferred ideas are not planned.
- Every global criterion has task coverage.
- Every task path appears in target layout or is a direct child of a listed path.
- Dependencies exist and are acyclic.
- Reject scope-cut wording: `placeholder`, `v1`, `v2`, `hardcoded for now`, `future enhancement`, `skip for now`, `wired later`, `minimal implementation`.
