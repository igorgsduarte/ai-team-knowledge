---
name: "Epico 2: Cards, Admin tabs e Batch Invite Drawer"
todos:
  - id: T2.1
    content: "Criar card de listagem compartilhado"
    status: completed
  - id: T2.2
    content: "Migrar Knowledge, Skills e Agents para o novo grid"
    status: completed
  - id: T2.3
    content: "Consolidar Administracao em abas"
    status: completed
  - id: T2.4
    content: "Implementar Batch Invite Drawer em administracao"
    status: completed
decisions: D-03,D-08,D-09,D-10,D-11
goal: "Listagens e administracao usam os novos componentes visuais e o fluxo de convites em lote preserva Server Actions."
---

# Epico 2: Cards, Admin tabs e Batch Invite Drawer

> **Goal observável:** Listagens e administracao usam os novos componentes visuais e o fluxo de convites em lote preserva Server Actions.
>
> **Covers decisions:** D-03,D-08,D-09,D-10,D-11

- [x] **T2.1** — Criar card de listagem compartilhado

  ```yaml
  id: T2.1
  title: "Criar card de listagem compartilhado"
  action: |
    Crie src/components/ui/listing-card.tsx com slots por composicao para icone destacado, titulo, descricao, tags, metadados, acoes e footer. O card deve ter radius 12px, icone boxed, focus-visible acessivel e hover com border accent, shadow refinada e translateY(-2px), sem aninhar cards. Ajuste src/components/ui/card.tsx apenas quando necessario para alinhar tokens base.
  files:
    - src/components/ui/listing-card.tsx
    - src/components/ui/card.tsx
    - src/app/globals.css
  depends_on: T1.1
  refs:
    - D-03
    - D-09
    - D-11
  verify: "corepack pnpm type-check"
  done: "ListingCard compila, aceita conteudo por slots e implementa estados hover/focus com tokens Purple."
  ```

- [x] **T2.2** — Migrar Knowledge, Skills e Agents para o novo grid

  ```yaml
  id: T2.2
  title: "Migrar Knowledge, Skills e Agents para o novo grid"
  action: |
    Atualize os cards e page clients de Knowledge, Skills e Agents para usar ListingCard mantendo selecao por teclado, deletes/acoes existentes, comentarios, tags e metadados especificos. Garanta grids responsivos com espacamento base 8px, largura consistente e comportamento visual equivalente ao prototype.
  files:
    - src/components/knowledge/knowledge-card.tsx
    - src/components/knowledge/knowledge-page-client.tsx
    - src/components/skills/skill-card.tsx
    - src/components/skills/skills-page-client.tsx
    - src/components/agents/agent-card.tsx
    - src/components/agents/agents-page-client.tsx
    - messages/en.json
    - messages/pt-BR.json
    - messages/es.json
  depends_on: T2.1
  refs:
    - D-09
    - D-11
  verify: "corepack pnpm type-check"
  done: "As tres listagens exibem cards consistentes com icones destacados, metadados preservados e interacao por mouse/teclado."
  ```

- [x] **T2.3** — Consolidar Administracao em abas

  ```yaml
  id: T2.3
  title: "Consolidar Administracao em abas"
  action: |
    Crie ou adapte um componente Tabs em src/components/ui/tabs.tsx usando Radix quando disponivel, e reorganize /workspace/settings em um container unificado com abas Workspace e Members. A aba Workspace deve conter nome do workspace, metricas, MCP e Danger Zone de forma coesa; a aba Members deve conter tabela/lista de membros, convites pendentes e acao de convite. Preserve owner guard, SSR loader e Server Actions existentes.
  files:
    - src/components/ui/tabs.tsx
    - src/app/(app)/workspace/settings/page.tsx
    - src/components/workspace/workspace-settings-panel.tsx
    - src/components/workspace/workspace-members-panel.tsx
    - src/components/workspace/workspace-danger-zone.tsx
    - src/components/mcp/mcp-activation-form.tsx
    - src/components/mcp/mcp-key-panel.tsx
    - messages/en.json
    - messages/pt-BR.json
    - messages/es.json
  depends_on: T1.4
  refs:
    - D-08
    - D-11
  verify: "corepack pnpm type-check"
  done: "Administracao renderiza um unico container com abas Workspace e Members, mantendo dados e acoes atuais acessiveis ao owner."
  ```

- [x] **T2.4** — Implementar Batch Invite Drawer em administracao

  ```yaml
  id: T2.4
  title: "Implementar Batch Invite Drawer em administracao"
  action: |
    Evolua o drawer de convite para aceitar multiplos e-mails em lista local antes do envio final, com normalizacao, bloqueio de duplicados, remocao individual e select de role permitido pelo papel do ator. Integre esse drawer na aba Members da administracao e reaproveite a action de envio em lote quando possivel; se o fluxo de settings depender de workspace-invites, estenda a action correspondente para receber lista de e-mails com validacao server-side.
  files:
    - src/components/workspace/workspace-members-panel.tsx
    - src/components/team/team-invite-drawer.tsx
    - src/components/ui/drawer.tsx
    - src/components/ui/sheet.tsx
    - src/app/actions/workspace-invites.ts
    - src/app/actions/team-members.ts
    - src/lib/workspace/invite-delivery.ts
    - src/lib/workspace/member-management.ts
    - messages/en.json
    - messages/pt-BR.json
    - messages/es.json
  depends_on: T2.3
  refs:
    - D-08
    - D-10
    - D-11
  verify: "corepack pnpm type-check"
  done: "Drawer permite montar e editar uma lista local de e-mails, envia lote em uma acao final e exibe erros sem fechar indevidamente."
  ```
