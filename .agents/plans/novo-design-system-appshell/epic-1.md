---
name: "Epico 1: Design tokens, tema e AppShell"
todos:
  - id: T1.1
    content: "Aplicar tokens OKLch Purple e dark mode por data-theme"
    status: pending
  - id: T1.2
    content: "Atualizar fonte, bootstrap e controles de tema"
    status: pending
  - id: T1.3
    content: "Implementar AppShell 64px com idioma, tema e avatar"
    status: pending
  - id: T1.4
    content: "Adicionar breadcrumbs e main content responsivo"
    status: pending
decisions: D-01,D-02,D-03,D-04,D-05,D-06,D-07,D-11
goal: "Tema Purple e AppShell base renderizam em paginas autenticadas com layout igual ao prototype em desktop e sem regressao mobile."
---

# Epico 1: Design tokens, tema e AppShell

> **Goal observavel:** Tema Purple e AppShell base renderizam em paginas autenticadas com layout igual ao prototype em desktop e sem regressao mobile.
>
> **Covers decisions:** D-01,D-02,D-03,D-04,D-05,D-06,D-07,D-11

- [ ] **T1.1** — Aplicar tokens OKLch Purple e dark mode por data-theme

  ```yaml
  id: T1.1
  title: "Aplicar tokens OKLch Purple e dark mode por data-theme"
  action: |
    Atualize src/app/globals.css para declarar tokens light e dark em OKLch com --bg/--surface/--accent/--fg/--muted/--border e aliases compatíveis com os nomes atuais de shadcn/Tailwind. Garanta que :root represente light mode e [data-theme="dark"], .dark representem dark mode com os valores do handoff. Ajuste radii para 4px, 8px e 12px, sombras neutras e estados focus/hover para usar accent sem dominar a interface.
  files:
    - src/app/globals.css
  depends_on: nenhum
  refs:
    - D-01
    - D-02
    - D-03
    - D-11
  verify: "corepack pnpm type-check && rg 'oklch\\(|data-theme=\"dark\"|\\[data-theme=\"dark\"\\]' src/app/globals.css"
  done: "Tokens light/dark OKLch existem, aliases atuais continuam definidos e o app aceita data-theme=\"dark\" sem perder cores de componentes existentes."
  ```

- [ ] **T1.2** — Atualizar fonte, bootstrap e controles de tema

  ```yaml
  id: T1.2
  title: "Atualizar fonte, bootstrap e controles de tema"
  action: |
    Ajuste src/app/layout.tsx para carregar Inter como fonte sans-serif moderna e manter o bootstrap inline aplicando dataset theme e classe dark antes da hidratacao. Atualize ThemeProvider para continuar persistindo em localStorage e ThemeToggle para operar como botao compacto de sidebar com label acessivel. Preserve letter-spacing 0 nos estilos implementados.
  files:
    - src/app/layout.tsx
    - src/components/theme/theme-provider.tsx
    - src/components/theme/theme-toggle.tsx
    - src/app/globals.css
  depends_on: T1.1
  refs:
    - D-02
    - D-07
    - D-11
  verify: "corepack pnpm type-check"
  done: "Inter e tema inicial sao aplicados sem hydration mismatch; ThemeToggle alterna light/dark atualizando data-theme e .dark."
  ```

- [ ] **T1.3** — Implementar AppShell 64px com idioma, tema e avatar

  ```yaml
  id: T1.3
  title: "Implementar AppShell 64px com idioma, tema e avatar"
  action: |
    Reestruture src/components/app-shell.tsx para desktop com aside fixa/sticky de 64px, logo no topo, navegacao por icones lucide em botoes 44x44px, labels por tooltip ou revelacao no hover, divisor antes de administracao, e footer com seletor de idioma, ThemeToggle e avatar/profile. Crie src/components/layout/sidebar-language-selector.tsx se a logica de idioma precisar ficar client-side; use mensagens existentes e Server Actions/perfil quando aplicavel.
  files:
    - src/components/app-shell.tsx
    - src/components/layout/sidebar-language-selector.tsx
    - src/components/ui/tooltip.tsx
    - messages/en.json
    - messages/pt-BR.json
    - messages/es.json
  depends_on: T1.2
  refs:
    - D-04
    - D-06
    - D-11
  verify: "corepack pnpm type-check"
  done: "Sidebar autenticada mede 64px em desktop, links tem nome acessivel, idioma/tema/avatar ficam na base e labels aparecem sem deslocar o main."
  ```

- [ ] **T1.4** — Adicionar breadcrumbs e main content responsivo

  ```yaml
  id: T1.4
  title: "Adicionar breadcrumbs e main content responsivo"
  action: |
    Atualize AppShell e PageHeader para que o main ocupe o restante da tela com container interno max-width 1400px, padding desktop 32px 48px e padding mobile proporcional. Adicione suporte a breadcrumbs no PageHeader para reproduzir o padrao Workspace > Secao, mantendo acoes no lado direito e titulo com escala adequada ao contexto.
  files:
    - src/components/app-shell.tsx
    - src/components/page-header.tsx
    - src/app/globals.css
    - messages/en.json
    - messages/pt-BR.json
    - messages/es.json
  depends_on: T1.3
  refs:
    - D-05
    - D-07
    - D-11
  verify: "corepack pnpm type-check"
  done: "Paginas autenticadas usam main com max-width 1400px, padding correto e PageHeader com breadcrumbs/acoes sem sobreposicao em desktop e mobile."
  ```
