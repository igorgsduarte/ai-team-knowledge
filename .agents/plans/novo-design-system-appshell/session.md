# Session: novo-design-system-appshell

## Estado

- status: rascunho
- criado_em: 2026-06-01
- ultimo_evento: plano criado para aprovacao antes da implementacao

## Contexto usado

- AGENTS.md do projeto fornecido pelo usuario.
- handoff.md com tokens, AppShell, cards, tabs e drawer.
- Screenshots do prototype Team AI Knowledge anexadas pelo usuario.
- Discovery minimo em `src/app/globals.css`, `src/components/app-shell.tsx`, tema, cards, workspace settings, drawers, i18n e testes.

## Proxima acao

Aguardar aprovacao do usuario. Depois de aprovado, executar uma tarefa por vez a partir de `epic-1.md`, preservando o worktree e validando com `corepack pnpm`.

## Observacoes

- `handoff.md` esta nao rastreado e deve permanecer como entrada do usuario.
- O plano decidiu usar Inter, mas manter `letter-spacing: 0` por restricao de UI do ambiente.
- Qualquer divida tecnica real encontrada durante a implementacao deve ser oferecida ao usuario como GitHub Issue com impacto e plano de remediacao.
