# PROJECT_CONTEXT.md — Contexto Mestre de Arquitetura e Domínio · cypress-bdd-suite

> **Atualizado:** 2026-12-28 (última varredura factual do inventário: 2026-12-23; unitários e features 11 e 13: 2026-12-28, `L:` conferido por Grep) · Versão do projeto: `v5.0.0` (`package.json`) · Regras de trabalho: `AGENTS.md` · Status e backlog: `ROADMAP.md` · Histórico: `LOGS.md`.
> **Como ler:** quente até `<!-- fim-quente -->` (§1–§5) mais o §10.0 `[QUENTE]`; o resto é frio, aberto sob demanda pelo **Mapa** abaixo. Numeração preservada.

## Mapa de leitura sob demanda
> **Quente** = §1–§5 + §10.0 (índice, `[QUENTE]`). **Frio** = §6–§9 e §10.1+; abrir por `Grep` (rota, arquivo, nome do cenário).

| Seção (frio) | O que responde | Ler quando |
|---|---|---|
| §6 Regras de negócio | comportamento confirmado da AUT (SauceDemo) | a tarefa toca essa regra; antes de afirmar o comportamento esperado |
| §7 Permissões e acessos | usuários do SauceDemo e o que cada um pode | tarefa/teste liga usuário/permissão a comportamento |
| §8 Contratos por rota / interface | método, rota, status e campos validados no JSONPlaceholder | **sempre** antes de escrever contra uma rota: `Grep` pela rota |
| §9 Performance (k6) | cenário de carga, estágios e thresholds de SLA | a tarefa toca `performance/` ou SLA |
| §10.1+ Inventário | cada cenário/`it()` com `L:` e o que valida | duplicidade antes de criar; impacto de uma mudança; localizar pelo sintoma |

---

## 1. Visão Geral e Contagem Canônica
Este repositório **não é** uma aplicação frontend própria — é um **framework de automação de testes (QA Portfolio)** construído em Cypress + Cucumber (BDD) + k6, que exerce como Aplicação Sob Teste (AUT):

- **AUT Web E2E:** [SauceDemo](https://www.saucedemo.com) — aplicação demo pública de e-commerce, stack não observável/não controlada por este repositório (fora do escopo de varredura de frontend).
- **AUT API:** [JSONPlaceholder](https://jsonplaceholder.typicode.com) — API REST fake pública, endpoint `/users`, sem persistência real de dados entre requisições.

Não há gerenciamento de estado de frontend, bibliotecas de componentes ou SSR a mapear, pois o repositório contém apenas o código de teste, não o código da aplicação.

Contagem estrita de blocos `Scenario` (BDD; cada linha de `Examples` conta) e `it()` (unitários e legado). Só testes entram na tabela; a linha Total é a fonte da contagem (`AGENTS.md` `[R-COUNT]`):

| Suíte / Arquivo | Qtd | Escopo | Observações |
|---|---|---|---|
| `1.login.feature` | 12 | Autenticação/Segurança | BDD ativo |
| `2.cart.feature` | 6 | Carrinho | BDD ativo |
| `3.checkout.feature` | 5 | Checkout | BDD ativo |
| `4.user_api.feature` | 11 | API REST `/users`, erros e contrato | BDD ativo |
| `5.inventory.feature` | 5 | Catálogo, ordenação, logout | BDD ativo |
| `6.storage.feature` | 4 | localStorage e cookie de sessão (v5) | BDD ativo |
| `7.node_files.feature` | 3 | `cy.writeFile`/`readFile`, `cy.task`, `cy.exec` (v5) | BDD ativo |
| `8.network.feature` | 7 | `cy.intercept` `@mocked`: spy, stub, delay, resposta modificada (v5) | BDD ativo |
| `9.responsive.feature` | 3 | `cy.viewport` em iphone-x, ipad-2 e macbook-15 (v5) | BDD ativo |
| `10.interactions.feature` | 5 | `cy.press`, `.within`, `.each`, `.invoke`/`.its`, `.trigger` (v5) | BDD ativo |
| `11.accessibility.feature` | 10 | Acessibilidade `@a11y` (v5) | BDD ativo |
| `13.alternative_users.feature` | 20 | Usuários com defeito proposital (caracterização) | BDD ativo |
| **Subtotal BDD** | **91** | executado por `npm test` | 35 de paridade com `playwright-e2e-suite` (login 12 · inventory 5 · cart 6 · checkout 5 · API 7) + 26 da vitrine v5 (storage 4 · node/arquivos 3 · rede 7 · responsivo 3 · interações 5 · acessibilidade 4) + 8 de 2026-12-23 (API 4 · usuários alternativos 4) + 22 de 2026-12-28 (usuários alternativos 16 · acessibilidade 6) |
| `v1_legacy/*.cy.js` (4 arquivos) | 21 | espelho 1:1 dos 21 cenários da v2/v3 | excluído do run padrão por `excludeSpecPattern` |
| `12.visual.feature` | 2 | Regressão visual `@visual` (v5) | fora do `npm test`; job `visual` do CI |
| **Subtotal visual** | **2** | | |
| **Subtotal legado** | **21** | | |
| `cypress/unit/*.cy.js` (5 arquivos) | 35 | comandos 10 · evidência 8 · eventos do Node 7 · diagnóstico de falha 5 · contrato da API 5 | página em branco, sem site; fora do `npm test`; job `unit` do CI (Chrome) |
| **Subtotal unitário** | **35** | | |
| **Total no repositório** | **149** | | <!-- R-COUNT --> |

Estado atual de exceções (desativados, `.only`/`.skip`): ver `ROADMAP.md` §1. Histórico: `LOGS.md` §1.

---

## 2. Stack Tecnológica
- Cypress `^15.21.2` (Node 24 no CI; 15.19 quebra no Chromium 158, ver `AGENTS.md` §2.3) · `@badeball/cypress-cucumber-preprocessor` `^28` + `@bahmutov/cypress-esbuild-preprocessor` + `esbuild` · `@faker-js/faker` `^10` (dados dinâmicos) · `ajv` `^8` (contrato da API) · `cypress-axe` `^1.7` + `axe-core` `^4.14` (acessibilidade) · `@simonsmith/cypress-image-snapshot` `^11` (visual).
- Relatórios: `cypress-multi-reporters` → `cypress-mochawesome-reporter` `^5` (HTML, pede Node 22+) + `mocha-junit-reporter` (XML); `allure-cypress` `^3.16` → Allure 2 no GitHub Pages (`AGENTS.md` §5). Eventos Node encadeados com `cypress-on-fix`.
- Performance: k6 (instalado fora do npm). CI: GitHub Actions (`.github/workflows/cypress.yml`: lint de docs + job `unit` + matriz `e2e` Chrome/Firefox/Edge com `cypress-io/github-action@v7`, artefatos por navegador, com o JUnit XML em `junit-<navegador>`, `junit-unit` e `junit-visual` por 90 dias; na `main`, job `report` publica o Allure).
- Governança de agentes: Agents Context Framework (`.agents/`, `scripts/lint-agents.js`).

---

## 3. Estrutura de Diretórios
```text
cypress/
├── e2e/
│   ├── 1.login.feature          # BDD — Autenticação & Segurança (12 cenários)
│   ├── 2.cart.feature           # BDD — Carrinho de compras (6 cenários)
│   ├── 3.checkout.feature       # BDD — Fluxo de checkout (5 cenários)
│   ├── 4.user_api.feature       # BDD — CRUD REST API, erros e contrato (11 cenários)
│   ├── 5.inventory.feature      # BDD — Catálogo, ordenação e logout (5 cenários)
│   ├── 6.storage.feature        # BDD — localStorage e cookie de sessão (4 cenários)
│   ├── 7.node_files.feature     # BDD — cy.task, arquivos e cy.exec (3 cenários)
│   ├── 8.network.feature        # BDD @mocked — cy.intercept (7 cenários)
│   ├── 9.responsive.feature     # BDD — cy.viewport por dispositivo (3 cenários)
│   ├── 10.interactions.feature  # BDD — press, within, each, invoke/its, trigger (5 cenários)
│   ├── 11.accessibility.feature # BDD @a11y — auditoria axe por página e estado (10 cenários)
│   ├── 12.visual.feature        # BDD @visual — imagem aprovada × tela, só Linux + Chrome (2 cenários)
│   ├── 13.alternative_users.feature # BDD — usuários com defeito proposital (20 cenários)
│   └── v1_legacy/                # Specs .cy.js tradicionais — EXCLUÍDAS do run padrão
├── unit/                         # Testes unitários do framework, em página em branco (npm run test:unit)
├── pages/                        # Page Object Model — locators + ações de UI
│   ├── 1.LoginPage.js
│   ├── 2.CartPage.js
│   ├── 3.CheckoutPage.js
│   ├── 5.InventoryPage.js        # catálogo, ordenação, menu lateral/logout
│   └── 13.ProductPage.js         # página do produto (nome, descrição, preço)
├── fixtures/
│   └── products.json             # Oráculo do catálogo (nome, preço, taxRate 0.08)
│   ├── fonts/                   # Google Fonts gravadas (OFL), usadas só pela 12.visual
│   ├── a11y-known-violations.json # Violações de acessibilidade conhecidas, por página e com motivo
│   └── user.schema.json         # Contrato JSON Schema do usuário da API (ajv)
├── snapshots/                    # Imagens de referência da 12.visual (geradas só pelo CI)
├── reports/                      # Relatórios gerados (html/ Mochawesome, junit/ JUnit XML) — não versionar conteúdo gerado
├── screenshots/                  # Evidências de execução (PASS-*.png), geradas pelo hook global
└── support/
    ├── commands.js                # Comandos customizados (getByTestId, imageStates, texts, firstRowCount, login, loginBySession, overwrite do type)
    ├── e2e.js                     # Hook global afterEach — PASS-* em sucesso, diagnóstico em falha
    ├── evidence.js                # Quando capturar PASS-*, erro tolerado e nome de arquivo pelo título
    ├── nodeEvents.js              # Regras dos eventos do Node (vídeo, abertura do navegador), usadas pelo cypress.config.js
    ├── failureDiagnostics.js      # .txt por teste falho (erro, URL, DOM) em cypress/reports/failures/
    └── step_definitions/          # Step definitions Cucumber, uma por feature
        ├── 1.login.steps.js
        ├── 2.cart.steps.js
        ├── 3.checkout.steps.js
        ├── 4.user_api.steps.js
        ├── 5.inventory.steps.js
        ├── 6.storage.steps.js … 8.network.steps.js
        ├── 9.responsive.steps.js
        ├── 10.interactions.steps.js
        ├── 11.accessibility.steps.js
        ├── 12.visual.steps.js
        └── 13.alternative_users.steps.js

performance/
└── user_api_load.js              # Script k6 — load test de GET/POST/PUT/DELETE em /users

scripts/
└── lint-agents.js                # Lint quente/frio de .agents/ (npm run docs:lint)

.agents/                          # Base de conhecimento para agentes (ACF) + skills genéricas
```

Regras de mapeamento arquivo-a-arquivo: cada `N.<nome>.feature` corresponde a `N.<nome>.steps.js` e, quando aplicável, a `N.<nome>Page.js`. A numeração de prefixo (`1.`, `2.`, `3.`, `4.`) reflete ordem de dependência funcional (login → carrinho → checkout → API), não ordem alfabética arbitrária — preservar ao criar novos arquivos. `5.inventory` (v4.0) entrou no fim para não renumerar arquivos citados nos docs; `4.user_api` não tem Page Object, por isso não existe `4.*Page.js`.

---

## 4. Variáveis de Ambiente e Configuração
Arquivo de referência: `.env.example` (raiz do repositório). Não existe `cypress.env.json` no repositório — as variáveis de ambiente de teste são injetadas via `process.env` dentro de `cypress.config.js` (bloco `e2e.env`), com defaults hardcoded caso a variável não esteja setada.

| Chave | Origem | Default (fallback em `cypress.config.js`) | Descrição |
|---|---|---|---|
| `BASE_URL` | `.env` / variável de ambiente do shell | `https://www.saucedemo.com` | URL base da AUT web, consumida em `e2e.baseUrl`. |
| `CURRENT_USER` | `.env` / `Cypress.expose('CURRENT_USER')` | `standard_user` | Usuário de login válido do SauceDemo (conta demo, não sensível). |
| `DEFAULT_PASSWORD` | `.env` / `Cypress.expose('DEFAULT_PASSWORD')` | `secret_sauce` | Senha de login válido do SauceDemo (credencial pública de demonstração, não é segredo real). |

Nenhuma credencial de produção ou dado sensível real está envolvido — trata-se de credenciais públicas de aplicações de demonstração.

Config relevante (`cypress.config.js`): `specPattern` = `cypress/e2e/*.feature` + `cypress/e2e/*.cy.js`; `excludeSpecPattern` = `cypress/e2e/v1_legacy/**`; `video: false` (ligar com `--config video=true`; vídeo de spec verde é apagado no `after:spec`); `screenshotOnRunFailure` no default `true`; `chromeWebSecurity: false`; `retries` `{ runMode: 2, openMode: 0 }`. Preprocessor: `.cypress-cucumber-preprocessorrc.json` (nome que o cosmiconfig do `@badeball` procura; o antigo `.cucumberrc.json` nunca foi lido) → steps em `cypress/support/step_definitions/**/*.{js,ts}`, `filterSpecs` + `omitFiltered` (tags via `--expose tags=...`). Tags: `@regression` (todas, menos a visual), `@visual` (`12.visual`), `@smoke` (1 por feature), `@api` (`4.user_api`), `@a11y` (`11.accessibility`).

---

## 5. Arquitetura
**Design patterns adotados:**
- **BDD (Gherkin/Cucumber):** `@badeball/cypress-cucumber-preprocessor` + `@bahmutov/cypress-esbuild-preprocessor`. Specs primárias em `cypress/e2e/*.feature`.
- **Page Object Model (POM):** classes em `cypress/pages/*.js`, uma por página/fluxo de UI.
- **Legado preservado:** `cypress/e2e/v1_legacy/*.cy.js` — specs tradicionais Mocha/Cypress (v1.0, pré-BDD), mantidas para referência histórica, **excluídas do run padrão**.

**Estratégia de autenticação:** o step `Given the user is logged in and on the inventory page` (`cypress/support/step_definitions/2.cart.steps.js`), usado pelas features 2, 3 e 5, chama `cy.loginBySession` (`cy.session` com `validate` pelo cookie `session-username` e `cacheAcrossSpecs`) e abre `/inventory.html`. A `1.login.feature` faz login via UI sem cache, para não mascarar regressão de autenticação.

**Oráculos independentes (v4.0):** preços, imposto de 8%, totais e ordenações são calculados a partir de `cypress/fixtures/products.json` (em centavos), nunca lidos da tela sob teste.

**Mocks/Intercepts:** só em feature `@mocked` (`[R-MOCK]`): `12.visual.feature` (só as fontes) e `8.network.feature`: spy, stub (404, 500, fixture `stub-product.png`), atraso e modificação de resposta real. As features 1–7 atingem os serviços reais.

**Ferramenta de performance:** k6 (`performance/user_api_load.js`), executado fora do Cypress via `npm run test:performance`, com thresholds de SLA por verbo (§9).

**Ordem de plugins em `setupNodeEvents`:** (1) `addCucumberPreprocessorPlugin`, (2) `file:preprocessor` com esbuild, (3) `allureCypress`, (4) `cypress-mochawesome-reporter/plugin` por último — para que o reporter capture o `after:run`.

---

<!-- fim-quente -->

# Seções sob demanda (frio) — abrir pelo Mapa; §10.0 é o único bloco quente abaixo daqui

## 6. Regras de Negócio e Domínio
### SauceDemo
- Erros de login têm o prefixo `Epic sadface:`; usuário é validado antes da senha. (2026-12-10)
- Página protegida sem sessão redireciona para `/` com `Epic sadface: You can only access '<path>' when you are logged in.` (2026-12-10)
- Checkout exige first name, last name e postal code, validados nessa ordem (`Error: <Campo> is required`). (2026-12-10)
- Imposto = 8% do item total, arredondado em centavos; total = item total + imposto. Backpack + Bike Light: 39.98 · 3.20 · 43.18. (2026-12-10)
- Carrinho persiste após reload (estado no `localStorage`). (2026-12-10)
- SPA: carga direta de rota interna (`/inventory.html`) responde HTTP **404** e a app ainda renderiza e aplica o guard — `cy.visit` precisa de `failOnStatusCode: false` (`AGENTS.md` §4.1). (2026-12-10)

## 7. Permissões e Acessos
- `standard_user` (base, via `CURRENT_USER`), `locked_out_user` (rejeitado no login, `1.login.feature:49`) e os 4 usuários com defeito proposital (`13.alternative_users.feature`; comportamento medido em `AGENTS.md` §4.1).

## 8. Contratos por Rota / Interface `[ROTA]`
> Base: `https://jsonplaceholder.typicode.com` (hardcoded em `4.user_api.steps.js`). Respostas simuladas, sem persistência (`AGENTS.md` §3.3).

| `[ROTA]` | Contrato validado hoje | Origem |
|---|---|---|
| `GET /users` | status 200; 10 usuários, todos no contrato `user.schema.json` | `4.user_api.feature:8`, `:54` |
| `GET /users/{id}` | status 200 (`id` = 1); usuário completo (`name`, `username`, `email`, `address`, `phone`, `website`, `company`) | `4.user_api.feature:25` |
| `GET /users/{id}` inexistente | status 404 (`id` = 999999); body `{}` | `4.user_api.feature:30` |
| `POST /users` | status 201; body ecoa `name`/`username` enviados (Faker) e traz `id` | `4.user_api.feature:11` |
| `PUT /users/{id}` | status 200 (`id` = 1); body reflete o `username` enviado | `4.user_api.feature:16` |
| `PUT /users/{id}` inexistente | status 404 (`id` = 999999); body `{}` | `4.user_api.feature:43` |
| `PATCH /users/{id}` | status 200 (`id` = 1); devolve o usuário completo com o `username` novo (merge) | `4.user_api.feature:35` |
| `DELETE /users/{id}` | status 200 (`id` = 1); body não validado | `4.user_api.feature:23` |
| `DELETE /users/{id}` inexistente | status 200 e body `{}` (`id` = 999999; caracterização: a API não confere se o id existe) | `4.user_api.feature:49` |
| `PATCH /users/{id}` inexistente | medido 2026-12-22, sem teste: status 200, ecoa só o que foi enviado | — |

## 9. Performance (k6)
- `performance/user_api_load.js`: rodada `GET` → `POST` → `PUT` → `DELETE` por iteração; estágios 5s → 5 VUs, 10s em 5 VUs, 5s → 0; thresholds `http_req_failed rate<0.01`, `checks rate>0.99`, `p(95)<500` no GET e `p(95)<800` por verbo de escrita; checks de status, array não vazio e eco do `username`.

## 10. Inventário Canônico de Cenários de Teste
> **Como usar:** Grep por arquivo, nome do cenário ou rota — o índice §10.0 diz onde está; cada linha do §10.x traz a localização (`L:` conferida por Grep), o nome e o status. Sincronização: `AGENTS.md` `[R-SYNC]`.

### 10.0 Índice `[QUENTE]`
| Arquivo · grupo | Identificadores | Qtd | Área | Rotas · PR |
|---|---|---|---|---|
| `1.login.feature` | §10.1 | 12 | Autenticação & Segurança | SauceDemo login → `/inventory.html` |
| `2.cart.feature` | §10.2 | 6 | Carrinho & badge | SauceDemo inventário/carrinho |
| `3.checkout.feature` | §10.3 | 5 | Checkout | SauceDemo checkout |
| `4.user_api.feature` | §10.4 | 11 | API REST | `GET/POST/PUT/PATCH/DELETE /users` |
| `5.inventory.feature` | §10.6 | 5 | Catálogo, ordenação, logout | SauceDemo inventário |
| `6.storage.feature` | §10.7 | 4 | localStorage, cookie de sessão | SauceDemo inventário/carrinho |
| `7.node_files.feature` | §10.8 | 3 | Node task, arquivos, shell | disco local (`cypress/reports/`) |
| `8.network.feature` | §10.9 | 7 | Rede `@mocked` | imagens `/assets/*-1200x1500-*.jpg`, `submit.backtrace.io`, `GET /users` |
| `9.responsive.feature` | §10.10 | 3 | Layout por viewport | SauceDemo inventário |
| `10.interactions.feature` | §10.11 | 5 | Comandos de interação | SauceDemo login e inventário |
| `11.accessibility.feature` | §10.13 | 10 | Acessibilidade `@a11y` | SauceDemo: todas as páginas, menu aberto, erros de login e checkout |
| `12.visual.feature` | §10.14 | 2 | Regressão visual `@visual` | SauceDemo login, inventário; `fonts.googleapis.com` <!-- R-COUNT: visual --> |
| `13.alternative_users.feature` | §10.12 | 20 | Usuários com defeito proposital | SauceDemo login, inventário, produto, carrinho, checkout |
| `v1_legacy/*.cy.js` | §10.5 | 21 | espelho legado (fora do `npm test`) | idem <!-- R-COUNT: legado --> |
| `cypress/unit/*.cy.js` | §10.15 | 35 | Unitários do framework (fora do `npm test`) | nenhuma: `about:blank` <!-- R-COUNT: unitário --> |

### 10.1 `1.login.feature` — Authentication & Security Tests
| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:11 | Should login successfully with valid credentials | Ativo |
| 2 | L:15 | Should display an error message when logging in with invalid credentials | Ativo |
| 3 | L:19 | Should display an error message when submitting empty credentials | Ativo |
| 4 | L:23 | Should display an error message when submitting only the username | Ativo |
| 5 | L:27 | Should display an error message when submitting only the password | Ativo |
| 6 | L:31 | Should handle special characters input gracefully without breaking the UI | Ativo |
| 7 | L:35 | Should prevent SQL Injection attempts and show authorization error | Ativo |
| 8 | L:39 | Should prevent XSS attacks and render script tags as plain text | Ativo |
| 9 | L:43 | Should handle excessively long input payloads gracefully | Ativo |
| 10 | L:47 | Should reject inputs containing only white spaces | Ativo |
| 11 | L:51 | Should reject a locked out user | Ativo |
| 12 | L:56 | Should block direct access to the inventory without a session | Ativo |

### 10.2 `2.cart.feature` — Shopping Cart & Badge Management Tests
| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:11 | Should add an item to the cart and display it in the cart page | Ativo |
| 2 | L:17 | Should remove an item from inside the cart page and clear badge count | Ativo |
| 3 | L:24 | Should increment cart badge count accurately when adding multiple items | Ativo |
| 4 | L:29 | Should toggle button state to "Remove" after adding an item to the cart | Ativo |
| 5 | L:33 | Should remove an item directly from the inventory page and restore the Add to Cart button | Ativo |
| 6 | L:39 | Should keep the cart after a page reload | Ativo |

### 10.3 `3.checkout.feature` — Checkout Journey Tests
> Background (v4.0): backpack + bike light no carrinho.

| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:14 | Should complete a purchase successfully from cart to order confirmation | Ativo |
| 2 | L:19 | Should display an error message when submitting empty personal info in checkout | Ativo |
| 3 | L:23 | Should calculate item total, 8% tax and grand total correctly | Ativo |
| 4 | L:28 | Should require the last name before continuing | Ativo |
| 5 | L:33 | Should require the postal code before continuing | Ativo |

### 10.4 `4.user_api.feature` — REST API - Users Endpoint Tests
| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:8 | Should fetch list of users successfully (GET) | Ativo |
| 2 | L:13 | Should create a new user successfully (POST) | Ativo |
| 3 | L:18 | Should update user information successfully (PUT) | Ativo |
| 4 | L:23 | Should delete a user successfully (DELETE) | Ativo |
| 5 | L:27 | Should fetch a single user by id (GET) | Ativo |
| 6 | L:32 | Should return 404 for a user that does not exist (GET) | Ativo |
| 7 | L:37 | Should partially update a user and keep the other fields (PATCH) | Ativo |
| 8 | L:43 | Should return 404 when updating a user that does not exist (PUT) | Ativo |
| 9 | L:49 | Should answer 200 when deleting a user that does not exist (DELETE) | Ativo (caracterização) |
| 10 | L:54 | Should match the user contract for every user of the list (GET) | Ativo |
| 11 | L:58 | Should match the user contract for a single user (GET) | Ativo |

### 10.5 `v1_legacy/*.cy.js` — suíte legada (excluída do run padrão via `excludeSpecPattern`)
| Arquivo | Local | Nome | Status |
|---|---|---|---|
| `1.login.cy.js` | L:9 | should login successfully with valid credentials | Ativo (Legado — não executa no `npm test`) |
| `1.login.cy.js` | L:21 | should display an error message when logging in with invalid credentials | Ativo (Legado) |
| `1.login.cy.js` | L:35 | should display an error message when submitting empty credentials | Ativo (Legado) |
| `1.login.cy.js` | L:45 | should display an error message when submitting only the username | Ativo (Legado) |
| `1.login.cy.js` | L:59 | should display an error message when submitting only the password | Ativo (Legado) |
| `1.login.cy.js` | L:73 | should handle special characters input gracefully without breaking the UI | Ativo (Legado) |
| `1.login.cy.js` | L:84 | should prevent SQL Injection attempts and show authorization error | Ativo (Legado) |
| `1.login.cy.js` | L:95 | should prevent XSS attacks and render script tags as plain text | Ativo (Legado) |
| `1.login.cy.js` | L:106 | should handle excessively long input payloads gracefully | Ativo (Legado) |
| `1.login.cy.js` | L:117 | should reject inputs containing only white spaces | Ativo (Legado) |
| `2.cart.cy.js` | L:12 | should add an item to the cart and display it in the cart page | Ativo (Legado) |
| `2.cart.cy.js` | L:25 | should remove an item from inside the cart page and clear badge count | Ativo (Legado) |
| `2.cart.cy.js` | L:38 | should increment cart badge count accurately when adding multiple items | Ativo (Legado) |
| `2.cart.cy.js` | L:51 | should toggle button state to "Remove" after adding an item to the cart | Ativo (Legado) |
| `2.cart.cy.js` | L:63 | should remove an item directly from the inventory page and restore the Add to Cart button | Ativo (Legado) |
| `3.checkout.cy.js` | L:13 | should complete a purchase successfully from cart to order confirmation | Ativo (Legado) |
| `3.checkout.cy.js` | L:30 | should display an error message when submitting empty personal info in checkout | Ativo (Legado) |
| `4.user_api.cy.js` | L:4 | should fetch list of users successfully (GET) | Ativo (Legado) |
| `4.user_api.cy.js` | L:18 | should create a new user successfully (POST) | Ativo (Legado) |
| `4.user_api.cy.js` | L:40 | should update user information successfully (PUT) | Ativo (Legado) |
| `4.user_api.cy.js` | L:60 | should delete a user successfully (DELETE) | Ativo (Legado) |

### 10.6 `5.inventory.feature` — Inventory Catalog, Sorting & Session Tests
| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:10 | Should list the full product catalog | Ativo |
| 2 | L:14 | Should sort products by price from low to high | Ativo |
| 3 | L:18 | Should sort products by price from high to low | Ativo |
| 4 | L:22 | Should sort products by name from Z to A | Ativo |
| 5 | L:26 | Should log out and return to the login page | Ativo |

### 10.7 `6.storage.feature` — Browser Storage & Session Cookie Tests
> Sem sessão cacheada. Ids do carrinho medidos em 2026-12-11 e gravados em `fixtures/products.json` (`id`).

| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:9 | Should render cart items seeded directly in localStorage | Ativo |
| 2 | L:18 | Should persist the cart in localStorage after adding items through the UI | Ativo |
| 3 | L:25 | Should redirect to login when the session cookie is removed | Ativo |
| 4 | L:33 | Should open the inventory when the session cookie is set manually | Ativo |

### 10.8 `7.node_files.feature` — Node Tasks, Files & Shell Tests
> Task `readCatalogFromDisk` em `cypress.config.js`; resumo do carrinho gravado em `cypress/reports/cart-summary.json`.

| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:7 | Should write the cart summary to disk and read it back | Ativo |
| 2 | L:15 | Should load the product catalog through a Node task | Ativo |
| 3 | L:19 | Should run a shell command and read its output | Ativo |

### 10.9 `8.network.feature` — Network Interception Tests (`@mocked`)
> Cache HTTP desligado por cenário (Chromium, CDP) ou por preferência (Firefox); stub em `fixtures/stub-product.png` (40×30). Verde em Electron, Chrome, Edge e Firefox.

| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:8 | Should wait for every product image to load | Ativo |
| 2 | L:14 | Should show broken images when image requests fail | Ativo |
| 3 | L:21 | Should replace product images with a stub fixture | Ativo |
| 4 | L:27 | Should render product names before slow images arrive | Ativo |
| 5 | L:35 | Should send the error report without reaching the real tracker | Ativo |
| 6 | L:44 | Should surface a server error from a stubbed users API | Ativo |
| 7 | L:50 | Should modify a real API response before the page reads it | Ativo |

### 10.10 `9.responsive.feature` — Responsive Layout by Device Viewport
> `Scenario Outline` (3 exemplos), sessão cacheada. Medido em 2026-12-21: 1 produto por linha em iphone-x (375) e ipad-2 (768), 2 em macbook-15 (1440); o dropdown de ordenação vira ícone (40 px) abaixo do desktop, não asseverado (depende de CSS).

| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:11 | Should keep the purchase flow usable on iphone-x | Ativo |
| 2 | L:11 | Should keep the purchase flow usable on ipad-2 | Ativo |
| 3 | L:11 | Should keep the purchase flow usable on macbook-15 | Ativo |

### 10.11 `10.interactions.feature` — Advanced Interaction Commands
> Medido em 2026-12-21: Tab a partir do `body` → username → password → login-button; `invoke('val','hilo')` + `trigger('change')` ordena de fato. `cy.clock`/`cy.tick` omitidos: o `hidden` do menu é aplicado mesmo com o relógio congelado (sem timer no app); `mouseover` não muda estilo.

| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:7 | Should move focus through the login form with the keyboard | Ativo |
| 2 | L:13 | Should add a product scoped within its card | Ativo |
| 3 | L:19 | Should match every listed price with the catalog | Ativo |
| 4 | L:23 | Should read form values through invoke and its | Ativo |
| 5 | L:28 | Should sort products through a triggered change event | Ativo |

### 10.12 `13.alternative_users.feature` — Alternative Users & Known Defects Tests
> Caracterização: os defeitos são propositais do SauceDemo (`AGENTS.md` §4.1). O caminho saudável é coberto com `standard_user` nas features 1, 2, 3 e 5.

| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:14 | Should show the wrong images and block the checkout for problem_user | Ativo |
| 2 | L:23 | Should fail to sort and to finish the order for error_user | Ativo |
| 3 | L:37 | Should show wrong prices and a wrong backpack image for visual_user | Ativo |
| 4 | L:42 | Should complete a purchase after a slow login for performance_glitch_user | Ativo |
| 5 | L:51 | Should keep the order whatever sort is chosen for problem_user | Ativo |
| 6 | L:61 | Should not add three of the products to the cart for problem_user | Ativo |
| 7 | L:71 | Should not remove products from the inventory page for problem_user | Ativo |
| 8 | L:81 | Should open the wrong product page for problem_user | Ativo |
| 9 | L:87 | Should point the About link to an error page for problem_user | Ativo |
| 10 | L:93 | Should charge twice the catalog prices for problem_user | Ativo |
| 11 | L:101 | Should keep the cart after the order is finished for problem_user | Ativo |
| 12 | L:111 | Should throw when three of the products are added to the cart for error_user | Ativo |
| 13 | L:122 | Should throw when a product is removed from the inventory page for error_user | Ativo |
| 14 | L:133 | Should open the product page without its description for error_user | Ativo |
| 15 | L:140 | Should continue the checkout without the last name for error_user | Ativo |
| 16 | L:150 | Should charge the catalog prices whatever prices are shown for visual_user | Ativo |
| 17 | L:161 | Should move the cart icon out of the header and tilt the menu icon for visual_user | Ativo |
| 18 | L:168 | Should push the last product button out of its column for visual_user | Ativo |
| 19 | L:174 | Should move the Checkout button out of the cart footer for visual_user | Ativo |
| 20 | L:182 | Should sort the products after a long delay for performance_glitch_user | Ativo |

### 10.13 `11.accessibility.feature` — Accessibility Tests (`@a11y`)
> Medido em 2026-12-28 (axe-core 4.14, Chrome e Firefox): nenhuma violação crítica ou séria. Conhecidas: `page-has-heading-one` (moderada) em tudo, `region` (moderada) no login, `aria-allowed-role` (leve, `<h3 role="alert">`) nas telas de erro. A lista, com motivo, é a fixture `a11y-known-violations.json`, comparada por igualdade: violação nova reprova, e conhecida que sumir também.

| # | Local | Nome | Status |
|---|---|---|---|
| 1–10 | L:10 | Should have only the known accessibility violations on the `<page>` page (login, inventory, open menu, product, cart, checkout, overview, order complete, login error, checkout error) | Ativo |

### 10.14 `12.visual.feature` — Visual Regression Tests (`@visual`, `@mocked`)
> Tolerância zero, tela 1280×720, fontes fixadas. Fora do `npm test`; regras em `AGENTS.md` §3.8.

| # | Local | Nome | Status |
|---|---|---|---|
| 1 | L:15 | Should match the login page baseline | Ativo |
| 2 | L:19 | Should match the inventory baseline sorted by price | Ativo |

### 10.15 `cypress/unit/*.cy.js` — Testes unitários do framework
> Página em branco, `baseUrl` nulo: nenhum site é aberto. Rodar com `npm run test:unit`; regras em `AGENTS.md` §3.7.

| # | Arquivo | Local | Nome | Status |
|---|---|---|---|---|
| 1 | `commands.cy.js` | L:12 | Should find only the exact data-test value | Ativo |
| 2 | `commands.cy.js` | L:17 | Should wait for an element that shows up later | Ativo |
| 3 | `commands.cy.js` | L:26 | Should tell a loaded image from a broken one | Ativo |
| 4 | `commands.cy.js` | L:34 | Should read again an image that finishes loading later | Ativo |
| 5 | `commands.cy.js` | L:43 | Should trim every text and keep the screen order | Ativo |
| 6 | `commands.cy.js` | L:48 | Should convert each text and read again a value that changes | Ativo |
| 7 | `commands.cy.js` | L:63 | Should count only the items of the first row | Ativo |
| 8 | `commands.cy.js` | L:68 | Should count one item in a single column | Ativo |
| 9 | `commands.cy.js` | L:84 | Should type a sensitive value and never show it in the log | Ativo |
| 10 | `commands.cy.js` | L:96 | Should keep the original command without the option | Ativo |
| 11 | `evidence.cy.js` | L:7 | Should capture a UI test that passed in a headless run | Ativo |
| 12 | `evidence.cy.js` | L:11 | Should not capture a test that failed | Ativo |
| 13 | `evidence.cy.js` | L:15 | Should not capture in the interactive runner | Ativo |
| 14 | `evidence.cy.js` | L:19 | Should not capture the API specs, whatever the path separator | Ativo |
| 15 | `evidence.cy.js` | L:29 | Should capture a spec whose name only looks like the API one | Ativo |
| 16 | `evidence.cy.js` | L:38 | Should tolerate a hung screenshot while the evidence is captured | Ativo |
| 17 | `evidence.cy.js` | L:42 | Should not tolerate the same error outside the evidence | Ativo |
| 18 | `evidence.cy.js` | L:46 | Should not tolerate any other error while the evidence is captured | Ativo |
| 19 | `failureDiagnostics.cy.js` | L:21 | Should write the test, the spec, the URL, the error and the DOM | Ativo |
| 20 | `failureDiagnostics.cy.js` | L:36 | Should clean the title and limit the file name to 60 characters | Ativo |
| 21 | `failureDiagnostics.cy.js` | L:45 | Should cut the DOM at 5000 characters | Ativo |
| 22 | `failureDiagnostics.cy.js` | L:55 | Should report an unknown error when the test has none | Ativo |
| 23 | `failureDiagnostics.cy.js` | L:62 | Should keep one file per test when long titles start the same way | Ativo |
| 24 | `nodeEvents.cy.js` | L:12 | Should delete the video of a spec with no failure | Ativo |
| 25 | `nodeEvents.cy.js` | L:16 | Should keep the video of a spec with a failed test | Ativo |
| 26 | `nodeEvents.cy.js` | L:20 | Should keep the video of a test that passed only on a retry | Ativo |
| 27 | `nodeEvents.cy.js` | L:24 | Should do nothing when the spec ended with no results or no video | Ativo |
| 28 | `nodeEvents.cy.js` | L:31 | Should open Firefox with the HTTP cache off | Ativo |
| 29 | `nodeEvents.cy.js` | L:39 | Should open headless Chrome in a 1600x1000 window | Ativo |
| 30 | `nodeEvents.cy.js` | L:47 | Should not change Chrome with a visible window | Ativo |
| 31 | `userContract.cy.js` | L:31 | Should accept a valid user | Ativo |
| 32 | `userContract.cy.js` | L:35 | Should refuse a user without a required field | Ativo |
| 33 | `userContract.cy.js` | L:41 | Should refuse an id sent as text | Ativo |
| 34 | `userContract.cy.js` | L:45 | Should refuse a malformed email | Ativo |
| 35 | `userContract.cy.js` | L:49 | Should refuse a latitude sent as a number | Ativo |
