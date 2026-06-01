---
name: "Épico 1: [nome]"
todos:
  - id: T1.1
    content: "[titulo curto]"
    status: pending
decisions: D-01
goal: "[outcome observavel]"
---

# Épico 1: [nome]

> **Goal observável:** [outcome observavel]
>
> **Covers decisions:** D-01

- [ ] **T1.1** — [titulo curto]

  ```yaml
  id: T1.1
  title: "[titulo]"
  action: |
    [instrucoes deterministicas; sem placeholder e sem cortes de escopo]
  files:
    - src/...
  depends_on: nenhum
  refs:
    - D-01
  verify: "[comando ou criterio verificavel curto]"
  done: "[estado observavel mensuravel]"
  ```
