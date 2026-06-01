---
name: "Epico 2: Forms, drawers e exibicao"
todos:
  - id: T2.1
    content: "Atualizar Server Actions"
    status: pending
  - id: T2.2
    content: "Atualizar UI de skills"
    status: pending
  - id: T2.3
    content: "Atualizar UI de agents"
    status: pending
  - id: T2.4
    content: "Garantir comentarios colaborativos"
    status: pending
  - id: T2.5
    content: "Atualizar mensagens"
    status: pending
decisions: D-01,D-02,D-03,D-04,D-05,D-06
goal: "Usuarios conseguem criar, editar, visualizar, buscar e comentar skills e agents usando os novos campos."
---

# Epico 2: Forms, drawers e exibicao

> **Goal observavel:** Usuarios conseguem criar, editar, visualizar, buscar e comentar skills e agents usando os novos campos.
>
> **Covers decisions:** D-01, D-02, D-03, D-04, D-05, D-06

- [ ] **T2.1** — Atualizar Server Actions

  ```yaml
  id: T2.1
  title: "Atualizar Server Actions"
  action: |
    Em actions de skills e agents, ler title, description, installationNotes, body e tags do FormData.
    Validar titulo obrigatorio por trim antes de chamar o repositorio; retornar ActionState de erro nos fluxos de criacao quando o titulo estiver vazio.
    Preservar requireEnrichedAuthContext, requireWorkspaceMember, requireActiveWorkspace e revalidateWorkspaceCache com paths atuais.
  files:
    - src/app/actions/skills.ts
    - src/app/actions/agents.ts
  depends_on: T1.2,T1.3
  refs:
    - D-01
    - D-02
    - D-03
    - D-05
    - D-06
  verify: "src/tests/integration/server-actions-forms.test.ts cobre FormData valido e titulo vazio para Skill e Agent."
  done: "Server Actions enviam os novos campos aos repositorios e mantem invalidacao de cache por workspace."
  ```

- [ ] **T2.2** — Atualizar UI de skills

  ```yaml
  id: T2.2
  title: "Atualizar UI de skills"
  action: |
    Atualizar create drawer, detail drawer, card e client page de skills para usar title como titulo visivel.
    Expor description como campo curto e installationNotes como textarea separado do MarkdownEditor de conteudo.
    Ajustar busca para considerar title, description, installationNotes, conteudo e tags.
    Manter AddSkillButton, memberCount, TagList e comentarios existentes funcionando.
  files:
    - src/components/skills/skill-create-drawer.tsx
    - src/components/skills/skill-detail-drawer.tsx
    - src/components/skills/skill-card.tsx
    - src/components/skills/skills-page-client.tsx
    - src/lib/dal/workspace-data.ts
  depends_on: T2.1
  refs:
    - D-01
    - D-02
    - D-03
    - D-04
    - D-05
    - D-06
  verify: "corepack pnpm test -- src/tests/integration/workspace-data.test.ts valida cards e busca de skills com novos campos."
  done: "Tela de skills cria, lista, abre e edita title, description, installationNotes e conteudo markdown."
  ```

- [ ] **T2.3** — Atualizar UI de agents

  ```yaml
  id: T2.3
  title: "Atualizar UI de agents"
  action: |
    Atualizar create drawer, detail drawer, card e client page de agents para usar title como titulo visivel.
    Expor description como campo curto e installationNotes como textarea separado do MarkdownEditor de conteudo.
    Ajustar busca para considerar title, description, installationNotes, conteudo e tags.
    Manter delete, TagList e comentarios existentes funcionando.
  files:
    - src/components/agents/agent-create-drawer.tsx
    - src/components/agents/agent-detail-drawer.tsx
    - src/components/agents/agent-card.tsx
    - src/components/agents/agents-page-client.tsx
    - src/lib/dal/workspace-data.ts
  depends_on: T2.1
  refs:
    - D-01
    - D-02
    - D-03
    - D-04
    - D-05
    - D-06
  verify: "corepack pnpm test -- src/tests/integration/workspace-data.test.ts valida cards e busca de agents com novos campos."
  done: "Tela de agents cria, lista, abre e edita title, description, installationNotes e conteudo markdown."
  ```

- [ ] **T2.4** — Garantir comentarios colaborativos

  ```yaml
  id: T2.4
  title: "Garantir comentarios colaborativos"
  action: |
    Revisar EntityMarkdownDrawer, SkillDetailDrawer e AgentDetailDrawer para confirmar que EntityCommentsSection recebe entityType, entityId, currentUserId, authorNames e initialComments.
    Ajustar o layout do drawer para que comentarios fiquem visiveis apos os campos de conteudo e nao dependam de permissao de edicao da entidade.
    Confirmar que comments actions continuam revalidando paths de /skills e /agents para comentarios novos, editados e removidos.
  files:
    - src/components/ui/entity-markdown-drawer.tsx
    - src/components/skills/skill-detail-drawer.tsx
    - src/components/agents/agent-detail-drawer.tsx
    - src/app/actions/comments.ts
    - src/lib/dal/entity-data.ts
    - src/lib/dal/workspace-data.ts
  depends_on: T2.2,T2.3
  refs:
    - D-04
    - D-05
    - D-06
  verify: "Testes de dados confirmam listByEntity/countByEntities para skill e agent e a UI renderiza EntityCommentsSection para nao autores."
  done: "Colaboradores visualizam e adicionam comentarios em skills e agents mesmo quando nao podem editar os campos principais."
  ```

- [ ] **T2.5** — Atualizar mensagens

  ```yaml
  id: T2.5
  title: "Atualizar mensagens"
  action: |
    Atualizar messages/en.json, messages/pt-BR.json e messages/es.json com labels e textos auxiliares para titulo, descricao, notas de instalacao, conteudo, salvar e erros de validacao.
    Usar chaves equivalentes nos namespaces Skills e Agents para evitar divergencia entre componentes.
  files:
    - messages/en.json
    - messages/pt-BR.json
    - messages/es.json
  depends_on: T2.2,T2.3
  refs:
    - D-01
    - D-02
    - D-03
  verify: "corepack pnpm type-check confirma que todas as chaves usadas pelos componentes existem no tipo inferido de next-intl."
  done: "Labels e textos auxiliares dos novos campos aparecem nos tres locales suportados."
  ```
