---
name: "adicionar-campos-skills-agents"
status: rascunho
overview: "Adicionar titulo, descricao, notas de instalacao, conteudo e comentarios colaborativos em skills e agents."
todos:
  - id: epic-1
    content: "Contrato de dominio e persistencia"
    status: pending
  - id: epic-2
    content: "Forms, drawers e exibicao"
    status: pending
  - id: epic-3
    content: "Cobertura de testes e validacao"
    status: pending
epics:
  - id: epic-1
    file: ./epic-1.md
  - id: epic-2
    file: ./epic-2.md
  - id: epic-3
    file: ./epic-3.md
isProject: false
---

# Plano: adicionar-campos-skills-agents

## Problema / objetivo

Skills e agents precisam registrar campos editoriais claros para titulo, descricao, notas de instalacao e conteudo, mantendo comentarios colaborativos por workspace para discussao entre membros.

## Proposta de solucao

Padronizar `Skill` e `Agent` com `title`, `description`, `installationNotes` e conteudo markdown persistido no armazenamento versionado ja existente. Manter compatibilidade de leitura com `name`, `prompt` e `summary` durante a migracao de codigo, mas fazer os novos fluxos de criacao, edicao, listagem e busca dependerem dos campos canonicos. Reaproveitar `EntityCommentsSection` e `commentsRepository` para comentarios de colaboradores, porque o dominio ja possui isolamento por `workspaceId`, tipos `skill` e `agent`, e invalidacao de cache por entidade.

## Criterios globais de sucesso

- Skills e agents podem ser criados e editados com titulo, descricao curta, notas de instalacao, conteudo markdown e tags, com validacao minima de titulo obrigatorio.
- Cards, busca, drawers de detalhe e markdown preview usam titulo e descricao como resumo editorial, enquanto o conteudo completo permanece versionado.
- Comentarios de outros colaboradores aparecem e podem ser criados, editados e removidos nas telas de skill e agent sem quebrar isolamento por `workspaceId`.
- Registros antigos que possuem `name`, `prompt` ou `summary` continuam legiveis nas telas e nos loaders.
- Testes de dominio, Server Actions/DAL e componentes cobrem persistencia, fallback legado, comentarios e invalidacao de cache.

## Decisoes travadas (NON-NEGOTIABLE)

- D-01: `title` sera o campo canonico de nome para `Skill` e `Agent`; `name` fica apenas como fallback de leitura legado — motivo: alinha o modelo ao requisito e reduz ambiguidade de UI — origem: humano/discovery.
- D-02: `description` sera uma descricao curta editavel, nao derivada automaticamente do conteudo markdown quando o usuario informar o campo — motivo: separa resumo editorial de conteudo operacional — origem: humano/discovery.
- D-03: `installationNotes` sera persistido no documento Firestore da entidade, separado do conteudo markdown versionado — motivo: notas de instalacao devem ser consultaveis nos cards/drawers sem buscar o blob completo — origem: discovery.
- D-04: comentarios colaborativos continuarao no agregado `comments`, vinculados por `entityType` e `entityId` — motivo: ja existe modelo com isolamento por workspace e permissoes de autor — origem: discovery.
- D-05: alteracoes devem manter SSR por padrao e mutacoes via Server Actions — motivo: convencao do projeto — origem: AGENTS.md.
- D-06: repositorios e loaders devem preservar `workspaceId` em todas as leituras e escritas — motivo: isolamento multi-workspace e regra do projeto — origem: AGENTS.md.

## Ideias deferidas (NAO planejar)

- Migracao administrativa em lote para regravar todos os documentos historicos — razao: fallbacks de leitura entregam compatibilidade sem operacao destrutiva.
- Historico estruturado de comentarios com mencoes, reacoes ou anexos — razao: o requisito pede comentarios de colaboradores, ja atendidos pelo fluxo existente.
- Permissoes granulares por campo — razao: a regra atual de edicao por criador e comentarios por colaborador cobre o fluxo solicitado.
- Editor rich text alternativo ao markdown atual — razao: o projeto ja padronizou `MarkdownEditor` e conteudo versionado.

## Restricoes tecnicas conhecidas

- O worktree atual contem muitas alteracoes nao relacionadas; a implementacao deve preservar edicoes existentes e evitar reversoes.
- `Agent` usa `summary` e `Skill` usa `description`/`prompt` em pontos diferentes; a migracao precisa ser incremental e tipada.
- Conteudo completo ja e salvo via `saveEntityContent`; duplicar o corpo no documento Firestore aumentaria divergencia e custo de leitura.
- Comentarios ja existem para `agent` e `skill`; o risco principal e regressao de renderizacao/invalidation, nao criacao de um novo agregado.
- Validacao de build pode depender de configuracao Firebase local; registrar separadamente falhas por ambiente e falhas estruturais.

## Divida tecnica e acompanhamento

- Se a implementacao encontrar registros legados inconsistentes alem de `name`, `prompt` e `summary`, abrir uma GitHub Issue para mapear saneamento de dados historicos com amostra, impacto e estrategia de migracao.
- Se os drawers compartilhados crescerem com condicionais especificas de Skill/Agent, abrir uma GitHub Issue para extrair um contrato de campos editoriais reutilizavel.

## Epicos

- [Epico 1 — Contrato de dominio e persistencia](./epic-1.md)
- [Epico 2 — Forms, drawers e exibicao](./epic-2.md)
- [Epico 3 — Cobertura de testes e validacao](./epic-3.md)

## Organizacao de ficheiros alvo

Os caminhos sao relativos a raiz do repositorio.

### Criar (novos)

| Caminho | Tipo | Nota |
| ------- | ---- | ---- |
| .agents/plans/adicionar-campos-skills-agents/plan.md | plano | Plano executivo da feature. |
| .agents/plans/adicionar-campos-skills-agents/epic-1.md | plano | Tarefas de dominio e persistencia. |
| .agents/plans/adicionar-campos-skills-agents/epic-2.md | plano | Tarefas de interface e fluxos de usuario. |
| .agents/plans/adicionar-campos-skills-agents/epic-3.md | plano | Tarefas de testes e validacao. |
| .agents/plans/adicionar-campos-skills-agents/session.md | bookkeeping | Estado operacional do plano. |
| .agents/plans/adicionar-campos-skills-agents/adr/README.md | ADR | Indice de decisoes arquiteturais. |
| .agents/plans/adicionar-campos-skills-agents/adr/0001-adicionar-campos-skills-agents-plan.md | ADR | Decisao inicial do plano. |

### Alterar (existentes)

| Caminho | Nota |
| ------- | ---- |
| src/lib/types/domain.ts | Adicionar campos canonicos e manter fallbacks legados opcionais. |
| src/lib/repositories/skills-repository.ts | Persistir e ler titulo, descricao, notas de instalacao e conteudo com fallback legado. |
| src/lib/repositories/agents-repository.ts | Persistir e ler titulo, descricao, notas de instalacao e conteudo com fallback legado. |
| src/lib/dal/workspace-data.ts | Alimentar cards, busca, comentarios e contagens com os campos canonicos. |
| src/lib/dal/entity-data.ts | Carregar detalhes de skill/agent com fallbacks e comentarios. |
| src/app/actions/skills.ts | Receber novos campos no FormData e revalidar cache. |
| src/app/actions/agents.ts | Receber novos campos no FormData e revalidar cache. |
| src/components/skills/skill-create-drawer.tsx | Expor campos editoriais de skill no formulario de criacao. |
| src/components/skills/skill-detail-drawer.tsx | Expor campos editoriais de skill no detalhe/edicao. |
| src/components/skills/skill-card.tsx | Exibir titulo/descricao/notas quando aplicavel. |
| src/components/skills/skills-page-client.tsx | Garantir selecao e busca usando campos canonicos. |
| src/components/agents/agent-create-drawer.tsx | Expor campos editoriais de agent no formulario de criacao. |
| src/components/agents/agent-detail-drawer.tsx | Expor campos editoriais de agent no detalhe/edicao. |
| src/components/agents/agent-card.tsx | Exibir titulo/descricao/notas quando aplicavel. |
| src/components/agents/agents-page-client.tsx | Garantir selecao e busca usando campos canonicos. |
| src/components/ui/entity-markdown-drawer.tsx | Suportar campos extras de descricao e notas sem quebrar comentarios. |
| messages/en.json | Adicionar labels, textos auxiliares e textos de validacao. |
| messages/pt-BR.json | Adicionar labels, textos auxiliares e textos de validacao. |
| messages/es.json | Adicionar labels, textos auxiliares e textos de validacao. |
| src/tests/integration/entity-content.test.ts | Cobrir fallback e conteudo detalhado. |
| src/tests/integration/workspace-data.test.ts | Cobrir cards, busca e comentarios por workspace. |
| src/tests/integration/server-actions-forms.test.ts | Cobrir FormData dos novos campos. |

### Deletar (quando aplicavel)

| Caminho | Nota |
| ------- | ---- |
| Nenhum | A feature exige compatibilidade legado; nao ha delecao planejada. |
