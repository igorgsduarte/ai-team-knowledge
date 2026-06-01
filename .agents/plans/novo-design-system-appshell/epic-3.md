---
name: "Epico 3: Cobertura, responsividade e validacao visual"
todos:
  - id: T3.1
    content: "Cobrir tema, shell e i18n em testes"
    status: completed
  - id: T3.2
    content: "Cobrir convites em lote e regressao de membros"
    status: completed
  - id: T3.3
    content: "Executar validacao tecnica e visual"
    status: completed
decisions: D-01,D-02,D-04,D-05,D-06,D-08,D-10
goal: "A mudanca visual e funcional passa nos testes relevantes e foi verificada visualmente em light/dark e desktop/mobile."
---

# Epico 3: Cobertura, responsividade e validacao visual

> **Goal observavel:** A mudanca visual e funcional passa nos testes relevantes e foi verificada visualmente em light/dark e desktop/mobile.
>
> **Covers decisions:** D-01,D-02,D-04,D-05,D-06,D-08,D-10

- [x] **T3.1** — Cobrir tema, shell e i18n em testes

  ```yaml
  id: T3.1
  title: "Cobrir tema, shell e i18n em testes"
  action: |
    Atualize os testes existentes para verificar que o layout autenticado continua exigindo sessao, o tema persiste por data-theme/.dark e o seletor de idioma da sidebar respeita os locales suportados. Quando teste DOM nao for adequado para uma parte visual, cubra a logica de persistencia e mensagens envolvidas.
  files:
    - src/tests/integration/app-layout-auth.test.ts
    - src/tests/integration/profile-locale-action.test.ts
    - src/tests/integration/i18n.test.ts
    - src/components/app-shell.tsx
    - src/components/layout/sidebar-language-selector.tsx
  depends_on: T1.4
  refs:
    - D-01
    - D-02
    - D-04
    - D-05
    - D-06
  verify: "corepack pnpm test -- src/tests/integration/app-layout-auth.test.ts src/tests/integration/profile-locale-action.test.ts src/tests/integration/i18n.test.ts"
  done: "Testes relevantes passam para contrato de shell, tema e idioma, e a validacao visual de T3.3 registra rotas, viewports e modos verificados."
  ```

- [x] **T3.2** — Cobrir convites em lote e regressao de membros

  ```yaml
  id: T3.2
  title: "Cobrir convites em lote e regressao de membros"
  action: |
    Atualize testes de workspace invites e team members para cobrir lista de multiplos e-mails, normalizacao, duplicados, role permitido, erro parcial quando aplicavel e preservacao de workspaceId. Garanta que convites pendentes e membros existentes continuam renderizados pela tela de administracao.
  files:
    - src/tests/integration/workspace-invites.test.ts
    - src/tests/integration/team-members.test.ts
    - src/app/actions/workspace-invites.ts
    - src/app/actions/team-members.ts
    - src/lib/workspace/invite-delivery.ts
    - src/lib/workspace/member-management.ts
  depends_on: T2.4
  refs:
    - D-08
    - D-10
  verify: "corepack pnpm test -- src/tests/integration/workspace-invites.test.ts src/tests/integration/team-members.test.ts"
  done: "Testes confirmam envio em lote, validacao server-side e isolamento por workspace sem regressao do fluxo de membros."
  ```

- [x] **T3.3** — Executar validacao tecnica e visual

  ```yaml
  id: T3.3
  title: "Executar validacao tecnica e visual"
  action: |
    Execute corepack pnpm type-check e a suite de testes impactada. Inicie o dev server e use browser verification nas rotas autenticadas viaveis ou em estado local equivalente para conferir Knowledge, Skills, Agents, Workspace Settings/Admin e Profile em desktop e mobile, light e dark mode. Registre separadamente qualquer falha causada por configuracao Firebase local.
  files:
    - src/app/globals.css
    - src/components/app-shell.tsx
    - src/components/page-header.tsx
    - src/components/knowledge/knowledge-card.tsx
    - src/components/skills/skill-card.tsx
    - src/components/agents/agent-card.tsx
    - src/app/(app)/workspace/settings/page.tsx
    - src/components/workspace/workspace-members-panel.tsx
  depends_on: T3.1,T3.2
  refs:
    - D-01
    - D-02
    - D-04
    - D-05
    - D-08
  verify: "corepack pnpm type-check && corepack pnpm test"
  done: "Validacao tecnica executada, rotas principais verificadas visualmente e eventuais bloqueios de ambiente documentados com causa concreta."
  ```
