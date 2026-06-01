# ADR 0001: Campos editoriais canonicos para skills e agents

## Status

Aceito

## Contexto

Skills e agents ja possuem conteudo markdown versionado e comentarios por entidade, mas os campos principais estao inconsistentes: skills usam `name`, `prompt` e `description`, enquanto agents usam `name` e `summary`. O novo requisito pede titulo, descricao, notas para instalacao, conteudo e comentarios de colaboradores.

## Decisao

Usar `title`, `description` e `installationNotes` como campos canonicos persistidos no documento Firestore de Skill e Agent. Manter o conteudo markdown em storage versionado por entidade. Reaproveitar o agregado existente de comentarios com `entityType` `skill` e `agent`.

## Consequencias

- A UI passa a ter campos editoriais consistentes para Skill e Agent.
- A busca e os cards podem usar descricao e notas sem buscar o conteudo completo em storage.
- Registros legados continuam legiveis por fallback de `name`, `prompt` e `summary`.
- Uma migracao em lote pode ser planejada depois se houver necessidade operacional, mas nao e requisito para entregar a feature.
