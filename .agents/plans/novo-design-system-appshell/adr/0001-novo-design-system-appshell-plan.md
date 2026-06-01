# ADR 0001: Planejar Design System Purple e AppShell minimalista sobre a stack atual

## Status

Aceito

## Contexto

O prototype Team AI Knowledge define um visual com sidebar minimalista de 64px, superficies neutras, accent roxo em OKLch, dark mode por `data-theme="dark"`, cards de listagem com icones destacados, administracao com abas e drawer de convites em lote. A aplicacao atual ja usa Next.js App Router, SSR, Server Actions, `next-intl`, ThemeProvider proprio, Tailwind v4/shadcn e componentes Radix para drawer.

## Decisao

Implementar o novo sistema visual dentro da stack existente, usando CSS custom properties OKLch mapeadas para os tokens atuais, mantendo `data-theme` e `.dark` em paralelo, evoluindo o AppShell e compondo novos componentes reutilizaveis para cards, tabs e drawer. O plano mantem rotas atuais e Server Actions existentes, com extensao pontual apenas quando o batch invite exigir lista de e-mails no fluxo de administracao.

## Consequencias

- A mudanca visual fica incremental e testavel, com menor risco de quebrar SSR ou i18n.
- A compatibilidade com shadcn/Tailwind reduz retrabalho nos componentes existentes.
- O CSS global legado precisa de atencao, pois seletores amplos podem interferir no novo AppShell.
- A divergencia entre o pedido de tracking levemente negativo e a restricao do ambiente sera resolvida mantendo `letter-spacing: 0` e usando Inter, peso e line-height para aproximar a densidade visual.
