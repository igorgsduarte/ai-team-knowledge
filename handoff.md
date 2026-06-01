# Handoff Design System | Team AI Knowledge

Este guia contém as especificações técnicas necessárias para transitar o prototype HTML/CSS para uma aplicação em produção (React, Vue, Angular, etc.).

## 1. Design Tokens (Visual System)

### Cores (OKLch)
Utilizamos o sistema `oklch` para garantir cores vibrantes e acessíveis em ambos os temas.

| Token | Light Mode | Dark Mode | Papel |
| :--- | :--- | :--- | :--- |
| `--bg` | `oklch(98% 0.005 250)` | `oklch(15% 0.02 250)` | Background Principal |
| `--surface` | `oklch(100% 0 0)` | `oklch(18% 0.02 250)` | Cards e Sidebar |
| `--accent` | `oklch(55% 0.18 280)` | `oklch(70% 0.16 280)` | **Purple System** (Primária) |
| `--fg` | `oklch(22% 0.02 240)` | `oklch(95% 0.01 250)` | Texto Primário |
| `--muted` | `oklch(50% 0.018 240)` | `oklch(65% 0.01 250)` | Texto Secundário |
| `--border` | `oklch(92% 0.008 240)` | `oklch(25% 0.02 250)` | Bordas e Divisores |

### Tipografia e Espaçamento
*   **Font Stack:** `-apple-system, BlinkMacSystemFont, 'Inter', system-ui, sans-serif`.
*   **Sidebar Width:** `64px` (Minimalista, expande label no hover).
*   **Radii:** `4px` (sm), `8px` (default), `12px` (lg/cards).

---

## 2. Arquitetura de Layout (AppShell)

O layout é composto por uma `aside` fixa e um `main` content com scroll independente.

*   **Sidebar Minimalista:** Ícones centralizados com `44x44px`. O avatar do usuário fica no fundo, levando à página de Perfil.
*   **Header de Página:** Inclui breadcrumbs (ex: `Workspace / Admin / Members`) e ações principais à direita.

---

## 3. Componentes-Chave

### A. Card Grid (Listagens)
Utilizado nas páginas de Knowledge Base, Skills e Agentes.
*   **Estrutura:** Ícone em caixa separada + Título + Descrição + Footer com metadata (Data, Autor, Tags).
*   **Hover:** `oklch` accent na borda e leve elevação (`translateY(-2px)`).

### B. Tabbed Card (Asset Detail & Admin)
Para densidade de informação, usamos abas dentro do card principal.
*   **Admin:** Abas para "Workspace" e "Members".
*   **Asset Detail:** Abas para "Overview", "Installation" e "Content".

### C. Batch Invite Drawer (Admin)
Ao convidar membros, abre-se um Drawer (direita).
*   **Fluxo:** Input de e-mail + Select de Role -> Adicionar à lista temporária -> Botão "Send Invites" para processar o lote.

---

## 4. Lógica e Internacionalização (i18n)

A aplicação suporta **EN, PT, ES**.
*   **Persistência:** O tema e o idioma devem ser salvos no `localStorage`.
*   **Dicionário:** Mapear as chaves `data-i18n` para o seu sistema de tradução real (ex: `react-i18next`).

---

## 5. Referências Implementadas
*   **Ref 1:** Sidebar minimalista com seletor de idioma e tema integrados.
*   **Ref 2:** Layout de página de conteúdo com breadcrumbs e duas colunas.
*   **Ref 3:** Grid de cards com ícones boxed e tipografia limpa.
*   **Ref 4:** Drawer lateral para ações complexas (convites).
