---
name: "Epico 1: Contrato de dominio e persistencia"
todos:
  - id: T1.1
    content: "Atualizar tipos de dominio"
    status: pending
  - id: T1.2
    content: "Persistir novos campos em skills"
    status: pending
  - id: T1.3
    content: "Persistir novos campos em agents"
    status: pending
decisions: D-01,D-02,D-03,D-04,D-05,D-06
goal: "Skill e Agent possuem contrato canonico tipado e repositorios persistem os novos campos com fallback legado."
---

# Epico 1: Contrato de dominio e persistencia

> **Goal observavel:** Skill e Agent possuem contrato canonico tipado e repositorios persistem os novos campos com fallback legado.
>
> **Covers decisions:** D-01, D-02, D-03, D-04, D-05, D-06

- [ ] **T1.1** — Atualizar tipos de dominio

  ```yaml
  id: T1.1
  title: "Atualizar tipos de dominio"
  action: |
    Em src/lib/types/domain.ts, adicionar title, description e installationNotes a Skill e Agent.
    Manter name, prompt e summary opcionais quando forem necessarios como compatibilidade de leitura.
    Garantir que Comment continue aceitando entityType "agent" e "skill" sem criar novo tipo de comentario.
  files:
    - src/lib/types/domain.ts
  depends_on: nenhum
  refs:
    - D-01
    - D-02
    - D-03
    - D-04
  verify: "corepack pnpm type-check valida os novos tipos sem erros de contrato."
  done: "Skill e Agent expoem title, description e installationNotes, com campos legados opcionais documentados no tipo."
  ```

- [ ] **T1.2** — Persistir novos campos em skills

  ```yaml
  id: T1.2
  title: "Persistir novos campos em skills"
  action: |
    Atualizar skillsRepository para aceitar title, description, installationNotes, body, tags e category na criacao e edicao.
    Salvar title, description e installationNotes no documento Firestore e salvar body via saveEntityContent.
    Implementar normalizacao de leitura para registros antigos usando title ?? name, description ?? buildSummary(prompt/content), e installationNotes vazio quando ausente.
    Preservar assertWorkspaceAllowsWrites e verificacoes de workspaceId em get, list, create, update e delete.
  files:
    - src/lib/repositories/skills-repository.ts
    - src/lib/types/domain.ts
  depends_on: T1.1
  refs:
    - D-01
    - D-02
    - D-03
    - D-05
    - D-06
  verify: "Testes de repositorio ou integracao demonstram create/update/list/get de Skill com campos novos e fallback legado."
  done: "Skills novas persistem title, description e installationNotes; skills antigas continuam legiveis por workspace."
  ```

- [ ] **T1.3** — Persistir novos campos em agents

  ```yaml
  id: T1.3
  title: "Persistir novos campos em agents"
  action: |
    Atualizar agentsRepository para aceitar title, description, installationNotes, body e tags na criacao e edicao.
    Salvar title, description e installationNotes no documento Firestore e salvar body via saveEntityContent.
    Implementar normalizacao de leitura para registros antigos usando title ?? name, description ?? summary, e installationNotes vazio quando ausente.
    Preservar filtro isLegacyAgentRecord, assertWorkspaceAllowsWrites e verificacoes de workspaceId.
  files:
    - src/lib/repositories/agents-repository.ts
    - src/lib/types/domain.ts
  depends_on: T1.1
  refs:
    - D-01
    - D-02
    - D-03
    - D-05
    - D-06
  verify: "Testes de repositorio ou integracao demonstram create/update/list/get de Agent com campos novos e fallback legado."
  done: "Agents novos persistem title, description e installationNotes; agents antigos continuam legiveis por workspace."
  ```
