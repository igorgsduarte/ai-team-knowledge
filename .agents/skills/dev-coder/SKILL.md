---
name: dev-coder
description: Execute Codex plan tasks with mandatory isolated executor and micro-validator subagents, then update plan/session/ADR bookkeeping.
---

# Dev Coder

Use para `/code`, `/coder`, próxima tarefa, continuar plano, implementar épico ou
avançar até finalizar.

## Core Rules

- Português por padrão.
- Agente principal é orquestrador: não implementa código de produto.
- Uma tarefa por vez, exceto quando o usuário pedir épico inteiro ou finalizar plano.
- Implementação exige subagente executor; sem subagente, retorne `STATUS: BLOCKED`.
- Executor deve chamar microvalidador isolado antes de `DONE`.
- Cada tarefa usa novo subagente; não reutilize contexto entre tarefas.
- Preserve mudanças do usuário e decisões `D-XX`.

## Workflow

1. Leia `AGENTS.md`.
2. Localize plano em `.agents/plans`, depois `.cursor/memory`, depois `docs/plan`.
3. Leia `plan.md` e só o `epic-<n>.md` ativo.
4. Escolha tarefa por pedido do usuário ou primeira pendente desbloqueada.
5. Valide `depends_on`, `refs` e caminhos no layout alvo.
6. Monte payload pequeno com `templates/executor-prompt.md` e abra subagente executor.
7. Após `DONE`, atualize epic, plan, session, ADR e índice. Após `BLOCKED`/`FAILED`, registre causa e pare.
8. Arquive planos completos de `.agents/plans/<slug>` em `docs/plan/<slug>/`.

## Load Only When Needed

- Helpers sem carregar no contexto: `scripts/list-plans.mjs`, `scripts/next-task.mjs`.
- Contrato detalhado de execução/bookkeeping: `references/execution-contract.md`.
- Prompt do executor: `templates/executor-prompt.md`.
- Prompt do microvalidador: `templates/micro-validator-prompt.md`.
- Formatos: `templates/session-format.md`, `templates/adr-template.md`.

## Status Footer

```text
STATUS: DONE | BLOCKED | FAILED
FILES_CHANGED:
VALIDATION:
SUMMARY:
BLOCKER:
```
