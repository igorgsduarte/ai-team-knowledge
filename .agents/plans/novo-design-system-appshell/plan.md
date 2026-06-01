---
name: "novo-design-system-appshell"
status: rascunho
overview: "Implementar Design System Purple e AppShell minimalista conforme prototype Team AI Knowledge."
todos:
  - id: epic-1
    content: "Design tokens, tema e AppShell"
    status: pending
  - id: epic-2
    content: "Cards, Admin tabs e Batch Invite Drawer"
    status: completed
  - id: epic-3
    content: "Cobertura, responsividade e validacao visual"
    status: completed
epics:
  - id: epic-1
    file: ./epic-1.md
  - id: epic-2
    file: ./epic-2.md
  - id: epic-3
    file: ./epic-3.md
isProject: false
---

# Plano: novo-design-system-appshell

## Problema / objetivo

Aplicar o novo Design System Purple e o layout shell do prototype Team AI Knowledge na aplicacao Next.js existente, preservando SSR, Server Actions, i18n e isolamento por workspace.

## Proposta de solucao

Converter os tokens globais para OKLch, alinhar Tailwind/shadcn aos tokens sem quebrar os componentes existentes e substituir a sidebar larga por um AppShell fixo de 64px com navegacao por icones. Em seguida, extrair um card reutilizavel para listagens de Knowledge, Skills e Agents, consolidar a tela de Administracao em abas Workspace/Members dentro de um container unico e evoluir o fluxo de convites para um drawer lateral de lote. A implementacao deve manter as rotas atuais, reaproveitar componentes `ui/*`, preservar Server Actions existentes e validar em light/dark mode. A regra de implementacao sera: priorizar classes utilitarias Tailwind v4 e componentes shadcn/ui, deixando CSS customizado apenas para tokens globais, casos sem utilitario equivalente e overrides realmente necessarios.

## Criterios globais de sucesso

- Tokens de tema usam OKLch para background, surface, accent, foreground, muted e border, com suporte a `data-theme="dark"` e compatibilidade com `.dark`.
- AppShell autenticado possui sidebar fixa de 64px em desktop, links por icone com labels acessiveis/tooltip ou reveladas no hover, seletor de idioma, toggle de tema e avatar na base.
- MainContent ocupa a largura restante, usa padding desktop de 32px 48px, max-width de 1400px e mantem comportamento responsivo sem sobreposicao.
- Knowledge, Skills e Agents usam um card de listagem consistente com icone destacado, tags/metadados, foco acessivel e hover com borda accent, elevacao e `translateY(-2px)`.
- Administracao renderiza abas "Workspace" e "Members" no mesmo container visual, mantendo configuracoes, membros, convites, MCP e zona de perigo organizados sem regressao de permissao owner.
- Batch Invite Drawer permite montar lista local de multiplos e-mails com role antes de disparar a Server Action final, com duplicados e e-mails invalidos bloqueados no cliente.
- Textos novos existem em EN, PT-BR e ES, e tema/idioma continuam persistidos de forma compativel com o app atual.
- `corepack pnpm type-check` e os testes de integracao relevantes passam; validacao visual cobre desktop e mobile em light/dark mode.

## Decisoes travadas (NON-NEGOTIABLE)

- D-01: Tokens globais serao declarados em CSS custom properties OKLch e mapeados no `@theme inline` existente — motivo: preserva Tailwind v4/shadcn e permite aplicar `data-theme` sem trocar stack — origem: handoff/discovery.
- D-02: Dark mode sera aplicado por `document.documentElement.dataset.theme` e tambem mantera a classe `.dark` — motivo: o requisito pede `data-theme="dark"` e o codigo atual ja depende de `.dark`/custom variant — origem: humano/discovery.
- D-03: Purple sera accent/primary, nao cor dominante de todos os elementos — motivo: o prototype usa superficies neutras com destaque roxo e isso evita perda de legibilidade — origem: prototype/handoff.
- D-04: A sidebar autenticada tera largura desktop fixa de 64px, icones em alvos 44x44px e labels expostas por tooltip/hover sem alterar a largura do layout principal — motivo: especificacao do AppShell — origem: humano/handoff.
- D-05: O conteudo principal autenticado tera container interno com max-width 1400px e padding desktop 32px 48px — motivo: especificacao visual e limite de leitura em telas largas — origem: humano/prototype.
- D-06: O seletor de idioma da sidebar deve usar o sistema i18n existente de EN, PT-BR e ES e persistir a preferencia sem criar uma nova biblioteca — motivo: ja ha `next-intl`, actions de perfil e mensagens por locale — origem: discovery.
- D-07: A tipografia usara Inter como fonte sans-serif moderna, mas `letter-spacing` permanecera `0` nos estilos implementados — motivo: o pedido especifica Inter, enquanto as regras de UI do projeto impedem tracking negativo — origem: humano/instrucao do ambiente.
- D-08: Mutações de workspace, membros e convites continuarao em Server Actions — motivo: convencao do projeto e preservacao de SSR — origem: AGENTS.md.
- D-09: O novo card de listagem sera compartilhado por composicao, sem forcar uma hierarquia de dominio unica para Knowledge, Skills e Agents — motivo: reduz duplicacao visual mantendo diferencas de metadados e acoes — origem: discovery.
- D-10: Convites em lote serao enviados por uma Server Action final unica recebendo a lista normalizada de e-mails e uma role — motivo: atende o fluxo de lote e reaproveita validacoes de workspace existentes — origem: humano/discovery.
- D-11: Implementacao visual deve usar o maximo possivel de Tailwind v4 + shadcn/ui, com CSS customizado minimo e justificado — motivo: reduzir superficie de manutencao e evitar regressao de consistencia entre componentes — origem: humano.

## Ideias deferidas (NAO planejar)

- Criar uma biblioteca externa de design tokens ou pacote separado — razao: o app e monolito Next.js e os tokens CSS entregam o requisito com menor superficie.
- Migrar todo o produto para uma nova arquitetura de rotas — razao: o objetivo e Design System/AppShell, nao reorganizacao estrutural.
- Reescrever i18n para outro provider — razao: `next-intl` ja cobre EN, PT-BR e ES.
- Criar drag-and-drop, upload ou criacao real de assets no botao de listagem — razao: fora do requisito de layout e sistema visual.
- Implementar permissoes granulares de membros alem do fluxo de invite/role atual — razao: a solicitacao foca UI de administracao e drawer de convites.

## Restricoes tecnicas conhecidas

- `handoff.md` esta nao rastreado no worktree e deve ser preservado como entrada do usuario.
- O CSS global tem estilos legados amplos para `button`, `nav a`, `.app-layout` e classes antigas que podem interferir no novo shell se nao forem consolidados com cuidado.
- O plano deve evitar criar novas classes globais fora de tokens/base; estilos de componente devem ser resolvidos preferencialmente com utilitarios Tailwind v4 e variantes shadcn/ui.
- O app ja possui `ThemeProvider`, bootstrap inline e `data-theme`; a mudanca deve ser compativel para evitar flash visual e hydration mismatch.
- A tela atual de administracao vive em `/workspace/settings` e agrupa settings, members, MCP e danger zone em secoes separadas; o plano deve preservar funcionalidade enquanto muda a composicao visual.
- Existem dois fluxos de convite (`workspace-invites` em settings e `team-members` no Team); o Batch Invite Drawer deve escolher o fluxo correto por pagina e nao duplicar regras de dominio.
- Validacao de build pode depender de configuracao Firebase local; falhas por `FIREBASE_CONFIG_MISSING` devem ser registradas separadamente de falhas estruturais.

## Divida tecnica e acompanhamento

- Se a limpeza dos estilos globais revelar seletores legados afetando paginas autenticadas sem dono claro, abrir uma GitHub Issue para remover CSS historico com inventario de impacto e screenshots antes/depois.
- Se os fluxos de invite de Team e Workspace Settings estiverem divergentes em regras de role ou validacao, abrir uma GitHub Issue para unificar o contrato de convite em `src/lib/workspace`.
- Se a validacao visual identificar paginas autenticadas fora do AppShell novo, abrir uma GitHub Issue para migrar essas telas com prioridade e criterio de aceite.
- Se surgir necessidade de CSS customizado significativo em componente (alem de tokens/base), abrir uma GitHub Issue justificando lacuna de utilitarios e proposta de reducao futura.

## Epicos

- [Epico 1 — Design tokens, tema e AppShell](./epic-1.md)
- [Epico 2 — Cards, Admin tabs e Batch Invite Drawer](./epic-2.md)
- [Epico 3 — Cobertura, responsividade e validacao visual](./epic-3.md)

## Organizacao de ficheiros alvo

Os caminhos sao relativos a raiz do repositorio.

### Criar (novos)

| Caminho | Tipo | Nota |
| ------- | ---- | ---- |
| .agents/plans/novo-design-system-appshell/plan.md | plano | Plano executivo da mudanca visual. |
| .agents/plans/novo-design-system-appshell/epic-1.md | plano | Tarefas de tokens, tema e shell. |
| .agents/plans/novo-design-system-appshell/epic-2.md | plano | Tarefas de componentes e fluxos de administracao. |
| .agents/plans/novo-design-system-appshell/epic-3.md | plano | Tarefas de testes, responsividade e validacao visual. |
| .agents/plans/novo-design-system-appshell/session.md | bookkeeping | Estado operacional do plano. |
| .agents/plans/novo-design-system-appshell/adr/README.md | ADR | Indice de decisoes arquiteturais. |
| .agents/plans/novo-design-system-appshell/adr/0001-novo-design-system-appshell-plan.md | ADR | Decisao inicial do plano. |
| src/components/ui/tooltip.tsx | UI | Tooltip acessivel para labels de sidebar se ainda nao existir equivalente local. |
| src/components/ui/tabs.tsx | UI | Abas acessiveis para Admin se ainda nao existir equivalente local. |
| src/components/ui/listing-card.tsx | UI | Card base compartilhado por Knowledge, Skills e Agents. |
| src/components/layout/sidebar-language-selector.tsx | componente | Seletor de idioma persistido para a base da sidebar. |

### Alterar (existentes)

| Caminho | Nota |
| ------- | ---- |
| src/app/globals.css | Converter tokens para OKLch, alinhar `data-theme`, radii, sombras, surfaces, estados e remover interferencias legadas quando necessario. |
| src/app/layout.tsx | Ajustar bootstrap de tema e fonte Inter sem quebrar `NextIntlClientProvider`. |
| src/components/theme/theme-provider.tsx | Garantir persistencia e aplicacao consistente de `data-theme` e `.dark`. |
| src/components/theme/theme-toggle.tsx | Refinar tamanho/estado visual para uso compacto na sidebar. |
| src/components/app-shell.tsx | Implementar sidebar fixa 64px, navegacao por icones, footer com idioma/tema/avatar e main responsivo. |
| src/components/page-header.tsx | Suportar breadcrumbs e acoes alinhadas ao prototype. |
| src/components/ui/button.tsx | Alinhar variantes, radii e foco aos tokens Purple. |
| src/components/ui/card.tsx | Alinhar surfaces, radii, sombra e composicao base. |
| src/components/ui/sheet.tsx | Refinar Drawer lateral para convites e detalhe sem quebrar Radix Dialog. |
| src/components/ui/drawer.tsx | Ajustar API visual do drawer compartilhado. |
| src/components/knowledge/knowledge-card.tsx | Usar card de listagem com icone destacado e hover refinado. |
| src/components/knowledge/knowledge-page-client.tsx | Garantir grid e spacing responsivos com novo card. |
| src/components/skills/skill-card.tsx | Usar card de listagem com icone destacado e metadados especificos. |
| src/components/skills/skills-page-client.tsx | Garantir grid e spacing responsivos com novo card. |
| src/components/agents/agent-card.tsx | Usar card de listagem com icone destacado e metadados especificos. |
| src/components/agents/agents-page-client.tsx | Garantir grid e spacing responsivos com novo card. |
| src/app/(app)/workspace/settings/page.tsx | Reorganizar Administracao em container com abas Workspace e Members. |
| src/components/workspace/workspace-settings-panel.tsx | Adaptar conteudo da aba Workspace ao novo container unificado. |
| src/components/workspace/workspace-members-panel.tsx | Adaptar conteudo da aba Members e integrar drawer de convite em lote. |
| src/components/workspace/workspace-danger-zone.tsx | Ajustar composicao visual da zona de perigo dentro da aba Workspace. |
| src/components/mcp/mcp-activation-form.tsx | Preservar controles MCP dentro da aba Workspace com tokens atualizados. |
| src/components/mcp/mcp-key-panel.tsx | Preservar painel de chaves MCP dentro da aba Workspace com tokens atualizados. |
| src/components/team/team-invite-drawer.tsx | Reusar ou alinhar o fluxo de lista local de e-mails antes do envio final. |
| src/app/actions/workspace-invites.ts | Suportar envio em lote se o fluxo de settings usar action diferente da tela Team. |
| src/app/actions/team-members.ts | Preservar contrato de envio em lote e mensagens de erro para o drawer. |
| src/lib/workspace/invite-delivery.ts | Manter entrega de convites compativel com lote e validacao server-side. |
| src/lib/workspace/member-management.ts | Manter regras de membros, roles e workspaceId compativeis com lote. |
| messages/en.json | Adicionar labels, tooltips, abas, drawer e mensagens de validacao. |
| messages/pt-BR.json | Adicionar labels, tooltips, abas, drawer e mensagens de validacao. |
| messages/es.json | Adicionar labels, tooltips, abas, drawer e mensagens de validacao. |
| src/tests/integration/app-layout-auth.test.ts | Cobrir shell autenticado, tema e controles de navegacao quando viavel em teste de componente/SSR. |
| src/tests/integration/profile-locale-action.test.ts | Garantir compatibilidade da persistencia de idioma com o seletor da sidebar. |
| src/tests/integration/i18n.test.ts | Cobrir mensagens e locales novos usados pelo shell e administracao. |
| src/tests/integration/workspace-invites.test.ts | Cobrir normalizacao e envio em lote do drawer de administracao. |
| src/tests/integration/team-members.test.ts | Cobrir fluxo de convites em lote se a action compartilhada for usada. |

### Deletar (quando aplicavel)

| Caminho | Nota |
| ------- | ---- |
| Nenhum | O plano prioriza migracao visual incremental e compatibilidade com rotas/componentes existentes. |
