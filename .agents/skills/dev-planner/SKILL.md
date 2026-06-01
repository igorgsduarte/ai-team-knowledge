---
name: dev-planner
description: Create Codex development plans in .agents/plans with isolated reviewer subagent validation; supports legacy .cursor/memory plans.
---

# Dev Planner

Use para `/plan`, `/planner`, quebrar feature em tarefas, criar ou revisar um
plano de implementação.

## Core Rules

- Português por padrão.
- Novos planos vivem em `.agents/plans/<slug>/`; planos legados em `.cursor/memory/<slug>/` são só continuidade.
- `plan.md` guarda problema, proposta, decisões `D-XX`, critérios, deferidos, restrições, épicos e layout alvo.
- Tarefas ficam só em `epic-<n>.md`, uma checkbox + um bloco `yaml` por tarefa.
- Caminhos em tarefas são relativos à raiz do repo.
- Não use contratos do Cursor: sem `CreatePlan`, `AskQuestion` ou docs-canvas.
- Revisão isolada por subagente é obrigatória antes da entrega.

## Workflow

1. Leia `AGENTS.md`; faça discovery mínimo em `docs/`, configs e código apenas quando necessário.
2. Se faltar decisão bloqueante, pergunte em texto curto.
3. Crie `.agents/plans/index.md` se necessário.
4. Escreva `plan.md`, `epic-<n>.md`, `session.md`, `adr/README.md` e `adr/0001-<slug>-plan.md`.
5. Valide o pacote com subagente usando `templates/review-prompt.md`.
6. Se aprovado, atualize índice e responda com caminho, riscos e próximos passos. Se não houver subagente, pare como `BLOCKED`.

## Load Only When Needed

- Formato completo do plano e checklist: `references/plan-contract.md`.
- Templates de artefatos: `templates/plan.template.md` e `templates/epic.template.md`.
- Prompt do revisor: `templates/review-prompt.md`.

## Done

Plano pronto exige artefatos duráveis, cobertura de decisões/critérios, layout
alvo coerente, revisão isolada aprovada e índice atualizado.
