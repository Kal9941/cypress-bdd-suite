# ROADMAP.md — Status, Backlog Priorizado e Coordenação · cypress-bdd-suite

> **Atualizado:** 2026-12-28 · **Como ler:** quente até `<!-- fim-quente -->` — §1 números, §2 tabela do backlog (título + 1 linha), §3 ponteiro, §4 multi-sessão. Frio: §5 corpo de cada item (abrir por `Grep "#### P1-01"`). Histórico de validações e entregas: `LOGS.md`.

## 1. Status
- **149 blocos de teste** — 2 visuais (`12.visual`, `npm run test:visual`, só Linux + Chrome) + 91 Scenarios BDD ativos em `npm test` (`1.login` 12 · `2.cart` 6 · `3.checkout` 5 · `4.user_api` 11 · `5.inventory` 5 · `6.storage` 4 · `7.node_files` 3 · `8.network` 7 · `9.responsive` 3 · `10.interactions` 5 · `11.accessibility` 10 · `13.alternative_users` 20) + 21 `it()` legados em `v1_legacy/`, fora do run padrão + os unitários abaixo. Mesma fonte de `PROJECT_CONTEXT.md` §1. <!-- R-COUNT --> <!-- R-COUNT: BDD --> <!-- R-COUNT: visual --> <!-- R-COUNT: legado -->
- Desse total, 35 são unitários do framework (`cypress/unit/`, `npm run test:unit`), fora do `npm test`. <!-- R-COUNT: unitário -->
- Exceções ativas (`.only`/`.skip`/`@focus`, desativados, vermelhos propositais): nenhuma (Grep em `cypress/e2e/` e `cypress/support/`, 2026-12-28).
- Versão do projeto: v5.0.0 (`package.json`). Releases: tags `v1.0.0`…`v5.0.0` no GitHub (`LOGS.md` §2).

---

## 2. Backlog Ativo Priorizado
> Uma linha por item: prioridade no ID (`P0` fluxo crítico de negócio · `P1` regra/validação/erro pendente · `P2` infraestrutura, relatórios, carga e contrato), título, resumo de 1 linha e onde está o corpo (§5, frio). Item entregue sai daqui e vira ≤ 3 linhas em `LOGS.md` §2. Nunca escrever investigação nesta tabela — vai no §5.

| ID | Item | Resumo | Detalhe |
|---|---|---|---|
| — | Nenhum item aberto | | |

---

## 3. Log de Entregas
> Vive em `LOGS.md` §2 (só escrita; consultar por Grep de issue/PR). Entrega nova: ≤ 3 linhas lá, nunca aqui.

---

## 4. Mudanças Não Commitadas por Sessão (coordenação multi-sessão, `AGENTS.md` `[R-MULTI]`)
> Sessão que fecha sem commit registra aqui os arquivos tocados, o estado (`pronto para commit` / `NÃO COMMITAR ainda: <motivo>`) e o `Commit sugerido:`. A linha sai no mesmo commit que leva os arquivos dela (`[R-FRESH]`).

| Sessão | Quando (ISO) | Arquivos | Resumo |
|---|---|---|---|

---

<!-- fim-quente -->

## 5. Detalhe dos Itens do Backlog (frio — corpo integral de cada ID da tabela §2)
> Abrir por `Grep "#### <ID>"`. Ao atualizar um item: o corpo muda aqui, a linha da tabela §2 só se o título/resumo mudar.

### 🔴 P0 — Cobertura de fluxos críticos de negócio
- Nenhuma lacuna crítica de caminho feliz identificada nos módulos existentes (login, carrinho, checkout, API CRUD já cobrem os fluxos principais do SauceDemo/JSONPlaceholder). Reavaliar caso o escopo da AUT mude.

### 🟡 P1 — Regras de negócio intermediárias, validações de formulário e erro/exceção
- Nenhum item aberto.

### 🟢 P2 — Infraestrutura, relatórios e testes de carga/contrato

- Nenhum item aberto.
