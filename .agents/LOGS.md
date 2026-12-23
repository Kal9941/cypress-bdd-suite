# LOGS.md — Changelog de Validações e Entregas · QA Cypress Portfolio

> **Só escrita:** nunca é lido na abertura da sessão; consultar por `Grep` de issue, PR, arquivo (`2.cart.feature`, `P1-04`) ou data. Regras de escrita em `AGENTS.md` §0.1 `[R-DOC]` e §6.2.
> **Gatilhos de leitura (Mapa do `AGENTS.md`):** (1) operador citou issue/PR → `Grep` pelo número antes de agir: já validada? parcialmente coberta? (2) `[F-CRIAR]` passo 1 → item removido/descartado de propósito não é recriado; (3) item documentado como validado está quebrando → em que data e como foi validado, com que ressalva; (4) pergunta sobre o que foi feito numa issue/sessão; (5) `atualiza-context` antes de escrever → completar a entrada existente, não duplicar.
> **O que vai onde:** §1 = uma linha por evento (validação, homologação, revalidação, pedido fechado, correção ou regra fora do backlog) · §2 = só **itens do backlog** entregues (≤ 3 linhas; o detalhe fica no PR/commit) · §3 = histórico sem data ou anterior ao ACF. Toda entrada de §1/§2 começa com `- AAAA-MM-DD`, mais recente primeiro; linhas ≤ 600 caracteres (o lint confere tudo).

## 1. Validações e incrementos
> Uma linha por evento, mais recente primeiro: `- <AAAA-MM-DD> (<sessão>) · <arquivo/identificadores> · Issue/PR · resultado`.
- 2026-12-23 · P2-08.11 · contêiner `cypress/included` 15.21.2 (Chrome 152), `retries=0`: 4 gerações idênticas byte a byte; provas de falha: sem referência, `letter-spacing` de 0,2 px (59 e 129 pixels), fontes não fixadas e captura travada reprovam; evidência travada continua passando.
- 2026-12-23 · P2-08.12 e P2-11 · suíte completa local em Chrome 159, Firefox 160 e Edge 159: 69/69 em cada, sem retry; Allure dos 3 juntos = 207 resultados. P2-11: com cada captura atrasada em 7 s, `5.inventory` 5/5 com `retries=0` (a captura atrasada não afeta o cenário seguinte).
- 2026-12-23 · relatório Allure no GitHub Pages · pedido do operador · padrão dos outros repositórios; achado: o Allure anulava o guard do screenshot (hang de 30 s derrubou `13.alternative_users`); com `timeout: 1`, `5.inventory` 0/5 antes e 5/5 depois; falha proposital (`zz-*`, apagada) continua vermelha e sai com screenshot no relatório.
- 2026-12-23 · P2-08.10 · `11.accessibility` 4/4 em Electron e Firefox, `retries=0`; controles negativos: botão sem nome injetado reprovou as 4 páginas (`button-name`, critical) e tirar `region` da lista reprovou o login.
- 2026-12-23 · P1-02, P1-03, P2-04, P2-03 · triagem aprovada pelo operador; `4.user_api` 11/11 (Electron), `13.alternative_users` 4/4 em Electron e Firefox, `retries=0`; controle negativo (`zz-*`, apagado: `standard_user` e ids trocados) reprovou os 8; k6 350/350 checks, p95 GET 147, POST 199, PUT 283, DELETE 213 ms.
- 2026-12-22 · P2-13/P1-04 · sonda `zz-*` (apagada; página muda 1,5 s após a leitura, `retries=0`): RED 3/3 antes, GREEN 3/3 depois; `2.cart`, `3.checkout`, `5.inventory`, `7.node_files`, `9.responsive` e `10.interactions` 27/27 com `retries=0` (Electron).
- 2026-12-22 · `.agents/` · pedido do operador · ACF v2.9.0: lint exige linha no Mapa para cada seção fria e conta `[QUENTE]` entre crases; correções nos guards e no `pre-commit`.
- 2026-12-22 · `.agents/`, `.github/` · pedido do operador · ACF v2.8.0: política de merge `auto-on-green`, `main` só por PR com squash, commits em inglês checados no CI; repositório e pasta renomeados de `qa-cypress-portfolio` para `cypress-bdd-suite`.
- 2026-12-22 · `.agents/`, `scripts/lint-agents.js` · pedido do operador · ACF v2.7.0: `ask-destructive.js` não pergunta quando nada se perde (temporários, build, texto); `[R-DESTRUCT]` ajustada; lint verde.
- 2026-12-21 · `8.network`, `getImageStates` · run 50938632972 · `[R-FLAKY]`: 'every product image to load' vermelho 3× na `main` e verde na nova rodada, mesmo conteúdo; causa: largura lida em `.then` (uma vez só); vira query `imageStates`. Sonda `zz-*` (apagada, imagem +1,5 s, sem retry): RED antes, GREEN depois; imagem 404 ainda reprova; `8.network` 7/7 sem retry.
- 2026-12-21 · `.agents/`, `scripts/lint-agents.js` · pedido do operador · ACF v2.6.0: `[R-RESULT]`, `[R-TESTGUARD]`, `[R-DESTRUCT]`, `[R-REUSE]`, `[R-DEPS]` e `[R-FLAKY]` novas, regras de QA revisadas, `guards/`; lint verde.
- 2026-12-21 · `.agents/`, `scripts/lint-agents.js`, `cypress.yml` · pedido do operador · ACF v2.5.0: linter novo, skills em pt-BR com as mudanças da 2.4.0 e 2.5.0, `[R-FRESH]` e `[R-COUNT]`, lint de docs no CI; lint verde.
- 2026-12-21 · Task 9 · probe `zz-*` (apagado): ordem do Tab, `trigger('click')` abre o menu, `trigger('change')` ordena, menu esconde com relógio congelado, `mouseover` sem efeito; RED 5/5 por step indefinido; GREEN 5/5; `1.login` + `5.inventory` 17/17.
- 2026-12-21 · Task 8 · layout medido nos 3 presets antes de escrever (spec `zz-*` apagado); RED 3/3 por step indefinido; 1ª rodada vermelha: `img[data-test="close-menu"]` coberto pelo botão transparente → `#react-burger-cross-btn`; GREEN 3/3; `5.inventory` 5/5.
- 2026-12-21 · `AGENTS.md` §0 `[R-COMMITOK]` e §6.3, skill `pre-commit` · regra nova (operador): o agente faz o merge da PR com CI verde e sem review pendente.
- 2026-12-21 · `ROADMAP.md`, PR #11 · sub-tarefas P2-08.01–07 saíram da tabela; nota de progresso do P2-08 atualizada; 0 `.only`/`.skip`/`@focus` (Grep); commit do ACF 2.3.0 reescrito em pt-BR.
- 2026-12-11 · P2-12 · prefs de cache: 3→1 falha; `image.cache.size=0` travou o Firefox (descartado); medição de tempos mostrou `cy.visit` preso ao `load` até as imagens atrasadas (5,6 s); após navegação pela SPA, `8.network` 7/7 em Firefox e Chrome.
- 2026-12-11 · P2-09 · reproduzido com qualquer par de specs e num projeto mínimo sem plugin (Chrome e Edge 158); some com Cypress 15.21.2 no mesmo projeto mínimo; suíte 49/49 em Chrome, Electron e Edge.
- 2026-12-11 · Task 7 · RED 7/7 por steps indefinidos; flaky de cache achado (`No request ever occurred`) e resolvido via CDP; `res.body =` ignorado (4 variantes) → `res.send`; feature 2× 7/7; `npm test` 49/49.
- 2026-12-11 · Task 6 · `7.node_files` 3/3 (RED antes); `npm test` 42/42. Observação: `5.inventory` levou 35 s numa rodada (cenários < 3 s; tempo fora dos testes, todos os `PASS-*` gravados) — não reproduzido, sem falha.
- 2026-12-11 · Task 5 · `6.storage.feature` 4/4 (RED por steps indefinidos antes); ids de `cart-contents` medidos pela UI (backpack 4, bike light 0, bolt 1, fleece 5, onesie 2, red 3); `npm test` 39/39.
- 2026-12-11 · Task 4 · features 2/3/5: baseline 16/16 em 36 s → 16/16 em 23 s com `cy.session`; vazamento de carrinho coberto pelo cenário 4 de `2.cart` (clica "add" da mochila deixada no cenário 3).
- 2026-12-11 · Task 3 (P2-07/P2-10) · Electron/Windows: vídeo off 3/3 verdes (antes 2/3 vermelhas com vídeo); P2-10 reproduzido com `timeout: 1` no screenshot e zerado pelo guard; prova de falha (cenário `@focus` temporário, removido) gerou screenshot por tentativa, vídeo e `.txt`; `npm test` 3× 35/35.
- 2026-12-10 · Releases por commit: tags `v1.0.0` (`faf4a90`), `v2.0.0` (`9d7a49e`), `v3.0.0` (`1fa1fda`) e `v4.0.0` (`e0783e5`, merge do PR #3; CI 35/35) com GitHub Releases e notas derivadas do `git log` entre tags.
- 2026-12-10 · 14 cenários novos (v4.0) · `npx cypress run` Electron: 35/35 na rodada completa final; sonda negativa (`taxRate` 0.09) derruba só o cenário de totais; 1 rodada anterior com timeout do `cy.screenshot()` no `afterEach` (`ROADMAP.md` P2-07).
- 2026-12-10 · `.agents/` · inventário revarrido por Grep: 21 `Scenario` + 21 `it()`, todos os `L:` conferem; 0 `.only`/`.skip`/`@focus`; P1-04 corrigido (linha 45 de `2.cart.steps.js` não tem mais `cy.get`).

## 2. Log Executivo de Entregas (mais recente primeiro)
> Item entregue do backlog vira ≤ 3 linhas aqui (data, PR, resultado, o que cobre) — `AGENTS.md` `[R-SYNC]`.
- 2026-12-23 · **P2-08.11 (v5 F5, Task 11)** · `12.visual.feature` `@visual` (2) com `@simonsmith/cypress-image-snapshot`, tolerância zero; job `visual` em contêiner fixo, que também gera as referências por disparo manual. 71 cenários BDD.
- 2026-12-23 · **P2-08.12 (v5 F6, Task 12)** · CI com matriz Chrome/Firefox/Edge (`cypress-io/github-action@v7`), lint de docs em job próprio, artefatos por navegador. Os jobs visuais foram para a P2-08.11.
- 2026-12-23 · **P2-11** · spec ~30 s mais lenta: `cy.screenshot()` travado; captura `PASS-*` com `timeout: 5000`.
- 2026-12-23 · **P2-08.10 (v5 F5, Task 10)** · `11.accessibility.feature` `@a11y` (4) com `cypress-axe`. Desvio do plano: verifica todos os níveis, não só crítico/sério (o SauceDemo não tem nenhum desses e a lista ficaria vazia). 69 cenários BDD.
- 2026-12-23 · **P1-03** · `13.alternative_users.feature` (4): defeitos propositais de `problem_user`, `error_user`, `visual_user` e `performance_glitch_user`. 65 cenários BDD.
- 2026-12-23 · **P1-02** · `4.user_api`: `PUT` em id inexistente → 404; `DELETE` → 200 (caracterização).
- 2026-12-23 · **P2-04** · contrato JSON Schema (`user.schema.json`, `ajv` 8) em `GET /users` e `GET /users/{id}`.
- 2026-12-23 · **P2-03** · k6 com GET/POST/PUT/DELETE e limite de p95 por verbo (500 ms leitura, 800 ms escrita).
- 2026-12-22 · **P2-13** · `.texts()` e `firstRowCount` (usado por `getItemsPerRow()`) viram queries e releem a tela a cada tentativa; `getPrices()` converte dentro da query; steps de ordenação e de botões trocam `.then` por `.should`.
- 2026-12-22 · **P1-04** · `2.cart.steps.js` sem `cy.get`: usa `InventoryPage` e `CartPage`, sem mudar asserção.
- 2026-12-21 · **P2-08.09 (v5 F4, Task 9)** · `10.interactions.feature` (5): `cy.press('Tab')` no login, `.within` no card, `.each` preço × catálogo, `.invoke`/`.its` nos campos, `invoke('val')` + `trigger('change')` na ordenação. `cy.clock` omitido (sem timer no app). 57 cenários BDD.
- 2026-12-21 · **P2-08.08 (v5 F4, Task 8)** · `9.responsive.feature` (3, `Scenario Outline`): `cy.viewport` em iphone-x/ipad-2/macbook-15 prova `innerWidth`, produtos por linha (1/1/2), menu lateral abre e fecha, carrinho com badge 1. 52 cenários BDD.
- 2026-12-11 · **P2-12** · `8.network` verde no Firefox: cache HTTP desligado por preferência no `before:browser:launch`; cenário de atraso via navegação da SPA e prova pela rede. Libera o Firefox na matriz (P2-08.12).
- 2026-12-11 · **P2-09** · Cypress `15.19.0` → `15.21.2`: fim do `Error: * is not a valid URL` na 2ª spec em Chrome/Edge 158. Destrava a matriz de navegadores (P2-08.12).
- 2026-12-11 · **P2-08.07 (v5 F3, Task 7)** · `8.network.feature` `@mocked` (7): spy/stub/404/delay de imagens, relatório de erro do `error_user` stubado, 500 stubado e resposta real modificada; `[R-MOCK]` reescrita. 49 cenários BDD.
- 2026-12-11 · **P2-08.05/06 (v5 F2, Tasks 5–6)** · `6.storage.feature` (4) e `7.node_files.feature` (3, task `readCatalogFromDisk`); `countFiles` do plano não criada (nenhum cenário a usaria). 42 cenários BDD.
- 2026-12-11 · **P2-08.04 (v5 F2, Task 4)** · `cy.loginBySession` (`cy.session` + `validate` do cookie `session-username`) no Background das features 2/3/5; `1.login` sem cache. Fecha P2-01.
- 2026-12-11 · **P2-08.03 (v5 F1, Task 3)** · evidência em falha (screenshot nativo + `.txt` de diagnóstico), `PASS-*` só UI/headless e à prova de hang (`cy.once('fail')`), vídeo por flag, eventos Node com `cypress-on-fix`. Fecha P2-02, P2-06, P2-07 e P2-10.
- 2026-12-11 · **P2-08.01/02 (v5 F1, Tasks 1–2, PR #6)** · comandos customizados (`getByTestId`, `texts`, `login`, overwrite do `type` com `sensitive`); tags `@smoke`/`@regression`/`@api` com `filterSpecs` + `omitFiltered` (config renomeada para `.cypress-cucumber-preprocessorrc.json`), `retries` 2/0.
- 2026-12-10 · **v4.0.0** · paridade funcional com `playwright-e2e-portfolio`: 21 → 35 cenários BDD (+2 login, +5 `5.inventory`, +1 cart, +3 checkout, +3 API), oráculo `fixtures/products.json`, `5.InventoryPage.js`. Entregues P0-01 (checkout multi-item), P1-01 (campos obrigatórios parciais), P2-05 (`example.json` removido); P1-03 parcial (`locked_out_user`).

## 3. Notas históricas
> Formato livre: criação do projeto, migrações, histórico anterior a este log.
- 2026-12-10 · Migração de `.agents/` para o Agents Context Framework (ACF), padrão do `cypress-enterprise-suite`: quente/frio com `<!-- fim-quente -->`, Mapa de leitura, âncoras `[R-*]`/`[F-*]`, backlog em tabela + §5, `LOGS.md`, skills genéricas em `.agents/skills/` e `npm run docs:lint`.
- 2026-09-26 · Inicialização da estrutura de inteligência `.agents/` (`AGENTS.md`, `PROJECT_CONTEXT.md`, `ROADMAP.md`) via varredura técnica completa do repositório.
- (histórico, ver README) · v3.0 — Integração de scripts de performance k6, thresholds de SLA, preservação da suíte legada, documentação enterprise.
- (histórico, ver README) · v2.0 — Migração para BDD (Gherkin/Cucumber), compilação via Esbuild, dados dinâmicos com Faker.js.
- (histórico, ver README) · v1.0 — Fundação arquitetural: cobertura E2E Web & REST API com POM e CI/CD via GitHub Actions.
- Até 2026-12-10, `.agents/` seguia um formato livre (seções numeradas §1–§6 + "Lições Aprendidas" no `AGENTS.md`; inventário em `PROJECT_CONTEXT.md` §4). A migração moveu o texto sem reescrevê-lo; o formato antigo fica no histórico do git (commit `0104ef4`).
