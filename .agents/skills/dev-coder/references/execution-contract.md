# Execution Contract

## Task Preconditions

- `depends_on` is `none`/`nenhum` or already marked `[x]`.
- Every `refs` item exists under `Decisões travadas` in `plan.md`.
- Every path in task `files` appears in target layout or is a direct child of a listed path.
- Stop before editing on public contract, schema, auth, workspace isolation, MCP, billing, new path, TODO/hack, or decision conflict outside explicit task scope.

## Executor Payload

Send only:

- plan root, slug, task id/title
- `action`, `files`, `depends_on`, `refs`, `verify`, `done`
- referenced `D-XX` text
- minimal `AGENTS.md` guidance when needed

Do not send full chat, unrelated epics, broad docs, archived plans, or unrelated files.

## Executor Duties

- Read only required source/config files.
- Patch only task-scoped files.
- Run the smallest validation proving `verify`; expand to `corepack pnpm type-check`, `corepack pnpm test`, or `corepack pnpm build` when risk requires.
- Spawn micro-validator with only validation evidence.
- Return `DONE` only after `COMPLETE`.

## Micro-validator Context

Only task id/title, `verify`, `done`, files changed, minimal diff/excerpts, and validation output.

Allowed output:

```text
COMPLETE
```

or:

```text
INCOMPLETE
- objective gap
```

## Bookkeeping After DONE

- Mark task checkbox `[x]`.
- Set task frontmatter todo to `completed`.
- If epic complete, set plan epic todo to `completed`.
- If plan complete, set status to `completed`.
- Append `session.md`.
- Create next ADR from `templates/adr-template.md`.
- Update plan index.
- Archive completed `.agents/plans/<slug>` to `docs/plan/<slug>/`; add timestamp suffix on conflict.
