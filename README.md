# 🌲 Cypress Portfolio — Web E2E, REST API & k6 Performance

[![CI](https://img.shields.io/github/actions/workflow/status/Kal9941/cypress-bdd-suite/cypress.yml?branch=main&label=CI&logo=github&style=for-the-badge)](https://github.com/Kal9941/cypress-bdd-suite/actions/workflows/cypress.yml)
![Cypress](https://img.shields.io/badge/Cypress-15-17202C?style=for-the-badge&logo=cypress&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Node%2020%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Cucumber](https://img.shields.io/badge/BDD-Cucumber-23D96C?style=for-the-badge&logo=cucumber&logoColor=white)
![k6](https://img.shields.io/badge/k6-Performance-7D64FF?style=for-the-badge&logo=k6&logoColor=white)
[![AI Governance](https://img.shields.io/badge/AI%20Governance-ACF-blueviolet?style=for-the-badge)](#-ai-agent-governance-agents)

> **92 tests · 209 executions** (69 BDD scenarios on Chrome, Firefox and Edge, 2 visual scenarios on Chrome + the 21-spec v1.0 suite kept as legacy) · [SauceDemo](https://www.saucedemo.com) (web) and [JSONPlaceholder](https://jsonplaceholder.typicode.com) (REST API) · Cypress + Cucumber + k6 · the Cypress counterpart of [playwright-e2e-suite](https://github.com/Kal9941/playwright-e2e-suite) and [selenium-java-cucumber-suite](https://github.com/Kal9941/selenium-java-cucumber-suite), with the same functional scope.

[![Allure Report](https://img.shields.io/badge/Allure%20report-view%20live%20%E2%86%92-FF6A00?style=for-the-badge)](https://kal9941.github.io/cypress-bdd-suite/)

---

## ⚡ Executive Summary

| Capability | Implementation | Result |
| :--- | :--- | :--- |
| **BDD coverage** | Gherkin features: Login 12 · Inventory 5 · Cart 6 · Checkout 5 · REST API 11 · Storage 4 · Node & files 3 · Network 7 · Responsive 3 · Interactions 5 · Accessibility 4 · Alternative users 4 · Visual 2 | **71 scenarios**, 69 of them in the default run |
| **Security & negative paths** | SQL injection, XSS and oversized inputs, protected-page guard, logout that proves the session is gone | 12 login scenarios, 5 of them security payloads |
| **Independent oracles** | Expected prices, 8% tax and totals computed from a catalog fixture, compared in cents | Checkout math is verified, not copied from the screen |
| **Performance SLA** | k6 load stages on `GET`, `POST`, `PUT` and `DELETE` of `/users` | The run fails when p95 goes above 500 ms on reads or 800 ms on writes, or the error rate above 1% |
| **Maintainable architecture** | Selectors only in Page Objects (`data-test`), thin steps, custom commands added only when a test uses them | 7 custom commands: 4 queries, 2 parent commands and 1 overwrite |
| **CI** | GitHub Actions on every push and pull request, one parallel job per browser (Chrome, Firefox, Edge) | [Allure report](https://kal9941.github.io/cypress-bdd-suite/) with trend history published from `main`; HTML (Mochawesome) and JUnit kept as artifacts |
| **AI agent governance** | [Agents Context Framework](https://github.com/Kal9941/agents-context-framework) hot/cold memory in `.agents/` | Rules, status and history linted on every pull request |

---

## 🔍 Code Tour

* **[`cypress/pages/`](cypress/pages/):** Page Objects. They are the only place that holds selectors and UI actions.
* **[`cypress/e2e/`](cypress/e2e/):** Gherkin specifications, one feature per business area.
* **[`cypress/support/step_definitions/`](cypress/support/step_definitions/):** thin step definitions that connect Gherkin steps to Page Objects and API calls.
* **[`cypress/support/commands.js`](cypress/support/commands.js):** custom commands (v5.0).
* **[`cypress/fixtures/products.json`](cypress/fixtures/products.json):** the catalog oracle (names, prices in cents, tax rate).
* **[`performance/user_api_load.js`](performance/user_api_load.js):** k6 load scenario with SLA thresholds.
* **[`cypress.config.js`](cypress.config.js):** reporters, retries, legacy exclusion and preprocessor setup.

---

## 🏗️ Architecture

Page Object Model + Cucumber: Gherkin features describe behavior, thin step definitions call Page Objects (UI) or `cy.request` (API), and the expected values come from the catalog fixture, never from the screen under test.

### 📁 Project Structure

```text
├── .github/workflows/cypress.yml        # CI pipeline (GitHub Actions)
├── .agents/                             # Rulebook and backlog for AI-assisted development
├── cypress/
│   ├── e2e/
│   │   ├── 1.login.feature              # Authentication & security
│   │   ├── 2.cart.feature               # Shopping cart
│   │   ├── 3.checkout.feature           # End-to-end checkout
│   │   ├── 4.user_api.feature           # REST API CRUD, errors & JSON Schema contract
│   │   ├── 5.inventory.feature          # Catalog, sorting & logout
│   │   ├── 6.storage.feature            # localStorage cart & session cookie
│   │   ├── 7.node_files.feature         # Node task, file I/O & shell
│   │   ├── 8.network.feature            # cy.intercept: spy, stub, delay (@mocked)
│   │   ├── 9.responsive.feature         # cy.viewport per device preset
│   │   ├── 10.interactions.feature      # cy.press, within, each, invoke/its, trigger
│   │   ├── 11.accessibility.feature     # axe-core audit per page (@a11y)
│   │   ├── 12.visual.feature            # Visual regression (@visual, Linux + Chrome)
│   │   ├── 13.alternative_users.feature # Users with planted defects
│   │   └── v1_legacy/                   # Original v1.0 .cy.js specs (excluded from default run)
│   ├── pages/                           # Page Object Model
│   ├── fixtures/                        # Catalog oracle, user contract and known accessibility violations
│   └── support/
│       ├── step_definitions/            # Cucumber step definitions
│       ├── commands.js                  # Custom commands
│       └── e2e.js                       # Global hooks
├── performance/user_api_load.js         # k6 load test
├── .cypress-cucumber-preprocessorrc.json # Step paths and tag filtering
└── cypress.config.js                    # Cypress, reporters and retries
```

### 🧩 Custom Commands (v5.0)

| Command | Type | Where it is used | Why |
| :--- | :--- | :--- | :--- |
| `cy.getByTestId(id)` | Query (`addQuery`) | [`1.LoginPage.js`](cypress/pages/1.LoginPage.js) | Retries like `cy.get`, so chained assertions keep retrying |
| `.imageStates()` | Query (`addQuery`) | [`5.InventoryPage.js`](cypress/pages/5.InventoryPage.js) | Re-reads the load state of the images while the chained assertion retries |
| `.texts()` | Query (`addQuery`) | Cart, Checkout and Inventory Page Objects | Re-reads the trimmed visible text of a list, in DOM order, while the chained assertion retries |
| `.firstRowCount()` | Query (`addQuery`) | [`5.InventoryPage.js`](cypress/pages/5.InventoryPage.js) | Counts the product cards in the first row of the grid |
| `cy.login(user, pass)` | Parent | [`2.cart.steps.js`](cypress/support/step_definitions/2.cart.steps.js) | Shared login step that still goes through the Page Object |
| `type(..., { sensitive: true })` | Overwrite | Password field | Types the real value but hides it in the Command Log |

Source: [`cypress/support/commands.js`](cypress/support/commands.js)

### 🛠️ Tech Stack

* **Testing:** Cypress 15, `@badeball/cypress-cucumber-preprocessor`, k6
* **Build:** esbuild (`@bahmutov/cypress-esbuild-preprocessor`)
* **Data:** `@faker-js/faker`, JSON fixtures
* **Reporting:** `cypress-multi-reporters`, `cypress-mochawesome-reporter`, `mocha-junit-reporter`
* **CI/CD:** GitHub Actions
* **Language:** JavaScript (Node.js)

---

## 🧪 Test Distribution

| Suite | Scenarios | What it validates |
| :--- | :---: | :--- |
| [`1.login.feature`](cypress/e2e/1.login.feature) | 12 | Valid login, locked-out and invalid users, empty fields, protected-page guard, SQL injection / XSS / oversized inputs |
| [`5.inventory.feature`](cypress/e2e/5.inventory.feature) | 5 | Full catalog compared with the fixture, sorting by price and name, logout with session invalidation |
| [`2.cart.feature`](cypress/e2e/2.cart.feature) | 6 | Adding and removing single and multiple items, badge counter, button state, cart kept after reload |
| [`3.checkout.feature`](cypress/e2e/3.checkout.feature) | 5 | Multi-item order, item total / 8% tax / grand total checked against the catalog, required-field validation |
| [`4.user_api.feature`](cypress/e2e/4.user_api.feature) | 11 | `GET` (list and by id), `POST`, `PUT`, `PATCH`, `DELETE`, status codes, unknown user on `GET`, `PUT` and `DELETE`, user contract validated with JSON Schema (`ajv`) |
| [`6.storage.feature`](cypress/e2e/6.storage.feature) | 4 | Cart seeded and read through `localStorage`, session cookie removed and set by hand (`cy.setCookie` / `cy.clearCookie`) |
| [`7.node_files.feature`](cypress/e2e/7.node_files.feature) | 3 | Cart summary written and read back (`cy.writeFile` / `cy.readFile`), catalog loaded by a Node task (`cy.task`), shell command output (`cy.exec`) |
| [`8.network.feature`](cypress/e2e/8.network.feature) | 7 | `cy.intercept` in the only mocked feature: image spying, 404 and stub images, delayed responses, error report to a stubbed tracker, stubbed 500 and a modified real API response |
| [`9.responsive.feature`](cypress/e2e/9.responsive.feature) | 3 | `cy.viewport` on iphone-x, ipad-2 and macbook-15: window width, products per row (1 / 1 / 2), side menu open and close, add to cart |
| [`10.interactions.feature`](cypress/e2e/10.interactions.feature) | 5 | Keyboard focus order (`cy.press`), a click scoped to one card (`.within`), every card price checked against the catalog (`.each`), field values (`.invoke` / `.its`), sorting through a triggered `change` event |
| [`11.accessibility.feature`](cypress/e2e/11.accessibility.feature) | 4 | `cypress-axe` audit of login, inventory, cart and checkout at every impact level; only the violations listed with a reason in the fixture are accepted |
| [`12.visual.feature`](cypress/e2e/12.visual.feature) | 2 | Login and sorted inventory compared with approved images, zero pixel tolerance, web fonts pinned; own CI job in a fixed Docker image |
| [`13.alternative_users.feature`](cypress/e2e/13.alternative_users.feature) | 4 | Planted defects of `problem_user`, `error_user`, `visual_user` and `performance_glitch_user`: wrong images and prices, broken sorting, blocked checkout, slow login |
| [`performance/user_api_load.js`](performance/user_api_load.js) | k6 | Load stages on `GET`, `POST`, `PUT` and `DELETE` with SLA thresholds per verb (p95 < 500 ms on reads, < 800 ms on writes, errors < 1%) |
| **Total** | **71** | BDD scenarios, 69 of them in the default run; with the 21 legacy specs below, 92 tests in the repository |

The repository also keeps the original **v1.0 suite** (21 plain `.cy.js` specs in [`cypress/e2e/v1_legacy/`](cypress/e2e/v1_legacy/)) to show how the architecture evolved. It is excluded from the default run.

---

## ⚙️ Getting Started

**Prerequisites:** Node.js 20+, Git and [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) (only for the performance test).

```bash
git clone https://github.com/Kal9941/cypress-bdd-suite.git
cd cypress-bdd-suite
npm install
```

On Windows, k6 can be installed with `winget install k6 --source winget`.

### Running the Tests

| Command | What it runs |
| :--- | :--- |
| `npm test` | Full BDD suite, headless (cleans old reports first) |
| `npm run test:smoke` | `@smoke`: one critical path per feature |
| `npm run test:regression` | `@regression`: every BDD feature except the visual one |
| `npx cypress run --env tags="@api"` | Any Cucumber tag expression |
| `npx cypress run --spec "cypress/e2e/4.user_api.feature"` | A single feature |
| `npm run test:performance` | k6 load test with SLA thresholds |
| `npx cypress run --spec "cypress/e2e/v1_legacy/*.cy.js"` | Legacy v1.0 suite |
| `npx cypress open` | Interactive Test Runner |

**Visual tests** compare pixels, and each system draws text differently, so they run only on Linux + Chrome. On any machine with Docker:

```bash
docker run --rm -v "${PWD}:/e2e" -v /e2e/node_modules -w /e2e --entrypoint bash cypress/included:cypress-15.21.2-node-24.20.0-chrome-152.0.7977.64-1-ff-154.0.1-edge-151.0.4129.107-1 -c "npm ci && npm run test:visual"
```

The baselines in [`cypress/snapshots/`](cypress/snapshots/) come only from CI: **Actions → Run workflow** with `update_visual_baselines` checked, then the images are reviewed and committed.

Scenarios removed by a tag filter are left out of the run (they do not show up as pending). In headless runs, failed tests are retried up to 2 times.

### 📊 Test Reports

Each `npm test` run produces:

* **HTML report** (Mochawesome) in `cypress/reports/html/`, with charts, timestamped as `report_YYYY-MM-DD_HH-mm-ss`, and screenshots of passed UI tests embedded;
* **JUnit XML** in `cypress/reports/junit/`, ready for any CI dashboard;
* **Allure results** in `cypress/reports/allure-results/`, with every Gherkin step, its commands and the screenshots. To open them (needs Java): `npx allure-commandline@2.46.2 serve cypress/reports/allure-results`.

Failed tests also leave a screenshot and a text file with the error, the URL and the DOM in `cypress/reports/failures/`.

---

## 🔄 CI/CD

[GitHub Actions](.github/workflows/cypress.yml) runs the suite on every `push` and `pull_request` to `main`, on Ubuntu with Node.js 24, in three parallel jobs: **Chrome, Firefox and Edge** (official `cypress-io/github-action`). A failure in one browser does not stop the others. A fourth job runs the visual regression in a fixed Docker image and uploads the difference images when it fails. Mochawesome HTML and JUnit XML reports and the screenshots are uploaded as build artifacts, one set per browser. On `main`, a last job merges the results of every job and publishes the [Allure report](https://kal9941.github.io/cypress-bdd-suite/) with its trend history on GitHub Pages, also when a test is red. You can also start a run manually: open the **[Actions tab](https://github.com/Kal9941/cypress-bdd-suite/actions/workflows/cypress.yml)** → **Run workflow** → `main`.

---

## 🤖 AI Agent Governance (`.agents/`)

AI coding agents work on this repository under the [Agents Context Framework](https://github.com/Kal9941/agents-context-framework): rules, system facts, backlog and history live in four files, each split into a hot part read at every session start and a cold part opened on demand.

| File | Holds |
| :--- | :--- |
| [`AGENTS.md`](.agents/AGENTS.md) | operating rules with stable anchors (`[R-*]`): evidence before any fix, a diagnostic budget, strict POM, no static waits, the README standard |
| [`PROJECT_CONTEXT.md`](.agents/PROJECT_CONTEXT.md) | system facts, API contracts and an inventory that maps each scenario to its line |
| [`ROADMAP.md`](.agents/ROADMAP.md) | prioritized backlog (P0–P2) and work in progress |
| [`LOGS.md`](.agents/LOGS.md) | what was validated and delivered, and what was removed on purpose |

Session skills in `.agents/skills/`: `inicia-contexto-projeto`, `atualiza-context`, `pre-commit`. `npm run docs:lint` checks the structure in CI.

---

## 🔮 Roadmap

* [x] **v1.0 — Foundation:** Web E2E & REST API coverage with Page Object Model and GitHub Actions CI/CD.
* [x] **v2.0 — BDD & dynamic data:** Gherkin `.feature` specs with Cucumber, esbuild compilation, Faker test data and HTML reports.
* [x] **v3.0 — Performance & maturity:** k6 load scripts with SLA thresholds and the v1.0 suite kept as legacy.
* [x] **v4.0 — Coverage parity & agent governance:** 35 BDD scenarios matching the functional coverage of [playwright-e2e-suite](https://github.com/Kal9941/playwright-e2e-suite), catalog-based oracles and the `.agents/` base.
* [ ] **v5.0 — Cypress feature depth:** seven phases, each one exercising more of Cypress inside real-domain tests:
  * **F1 Foundation:** custom commands (query, parent, overwrite), tags + filtering, retries, failure evidence, Node events.
  * **F2 Session & state:** `cy.session` cached login, `localStorage` and cookies, `cy.task`, file I/O and `cy.exec`.
  * **F3 Network:** `cy.intercept` spying, stubbing, forced errors, delays and modified responses in a dedicated `@mocked` feature.
  * **F4 Responsive & interaction:** `cy.viewport` presets, `cy.press`, `.within`, `.each`, `.invoke`/`.its`, `.trigger`.
  * **F5 Quality layers:** accessibility with `cypress-axe`, visual regression baselines.
  * **F6 Cross-browser CI:** official `cypress-io/github-action` with a Chrome / Firefox / Edge matrix.
  * **F7 Release:** Cypress feature index (feature → file → scenario) and `v5.0.0`.

Release notes: [GitHub Releases](https://github.com/Kal9941/cypress-bdd-suite/releases)

---

## 👤 Author

**Klismam Monteiro** — QA Automation Engineer
* **LinkedIn:** [klismam-monteiro](https://www.linkedin.com/in/klismam-monteiro-17bb37201)
* **GitHub:** [@Kal9941](https://github.com/Kal9941)
* **Email:** [klismammonteiro1994@gmail.com](mailto:klismammonteiro1994@gmail.com)

**License:** distributed under the MIT License — see [LICENSE](LICENSE).
