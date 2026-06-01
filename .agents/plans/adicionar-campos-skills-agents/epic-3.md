---
name: "Epico 3: Cobertura de testes e validacao"
todos:
  - id: T3.1
    content: "Cobrir repositorios e fallbacks"
    status: pending
  - id: T3.2
    content: "Cobrir loaders, busca e comentarios"
    status: pending
  - id: T3.3
    content: "Validar fluxo completo"
    status: pending
decisions: D-01,D-02,D-03,D-04,D-05,D-06
goal: "A feature possui cobertura automatizada objetiva e validacao local documentada."
---

# Epico 3: Cobertura de testes e validacao

> **Goal observavel:** A feature possui cobertura automatizada objetiva e validacao local documentada.
>
> **Covers decisions:** D-01, D-02, D-03, D-04, D-05, D-06

- [ ] **T3.1** — Cobrir repositorios e fallbacks

  ```yaml
  id: T3.1
  title: "Cobrir repositorios e fallbacks"
  action: |
    Adicionar ou atualizar testes para verificar que Skill e Agent persistem title, description e installationNotes no documento Firestore.
    Cobrir leitura de registros legados usando name/prompt/summary e garantir que workspaceId incorreto nao retorna entidade.
    Cobrir que body continua sendo salvo e lido via getLatestEntityContent/saveEntityContent.
  files:
    - src/tests/integration/entity-content.test.ts
    - src/lib/repositories/skills-repository.ts
    - src/lib/repositories/agents-repository.ts
  depends_on: T1.2,T1.3
  refs:
    - D-01
    - D-02
    - D-03
    - D-06
  verify: "corepack pnpm test -- src/tests/integration/entity-content.test.ts passa com casos novos e existentes."
  done: "Persistencia e fallback legado de Skill e Agent estao cobertos por testes automatizados."
  ```

- [ ] **T3.2** — Cobrir loaders, busca e comentarios

  ```yaml
  id: T3.2
  title: "Cobrir loaders, busca e comentarios"
  action: |
    Atualizar workspace-data tests para validar searchText, cards e detalhes usando title, description, installationNotes e conteudo.
    Cobrir que commentCount e initialComments sao carregados para entityType skill e agent com workspaceId correto.
    Cobrir que autores dos comentarios continuam resolvidos via members do workspace quando disponiveis.
  files:
    - src/tests/integration/workspace-data.test.ts
    - src/tests/integration/entity-content.test.ts
    - src/lib/dal/workspace-data.ts
    - src/lib/dal/entity-data.ts
  depends_on: T2.2,T2.3,T2.4
  refs:
    - D-01
    - D-02
    - D-03
    - D-04
    - D-06
  verify: "corepack pnpm test -- src/tests/integration/workspace-data.test.ts src/tests/integration/entity-content.test.ts passa."
  done: "Loaders e busca usam os novos campos, e comentarios de skill/agent permanecem isolados por workspace."
  ```

- [ ] **T3.3** — Validar fluxo completo

  ```yaml
  id: T3.3
  title: "Validar fluxo completo"
  action: |
    Executar type-check e testes focados da feature com corepack pnpm.
    Quando um dev server estiver disponivel, verificar manualmente /skills e /agents criando uma entidade, editando campos, adicionando comentario com outro colaborador quando houver sessao apropriada, e confirmando exibicao em card e drawer.
    Registrar no session.md comandos executados, resultado, falhas de ambiente Firebase e pendencias reais.
  files:
    - .agents/plans/adicionar-campos-skills-agents/session.md
    - src/components/skills/skills-page-client.tsx
    - src/components/agents/agents-page-client.tsx
    - src/app/actions/comments.ts
  depends_on: T3.1,T3.2,T2.5
  refs:
    - D-01
    - D-02
    - D-03
    - D-04
    - D-05
    - D-06
  verify: "corepack pnpm type-check e testes focados passam, ou session.md registra falha de ambiente separada de falha estrutural."
  done: "Validacao automatizada e verificacao funcional da feature estao registradas no session.md."
  ```
