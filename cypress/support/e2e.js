// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'
// Register the cypress-mochawesome-reporter plugin
import 'cypress-mochawesome-reporter/register';
// Adds cy.injectAxe and cy.checkA11y (accessibility feature)
import 'cypress-axe';
// Records every test for the Allure report
import 'allure-cypress';
import { parameter } from 'allure-js-commons';
// Adds cy.matchImageSnapshot (visual feature)
import { addMatchImageSnapshotCommand } from '@simonsmith/cypress-image-snapshot/command';

import { writeFailureDiagnostic } from './failureDiagnostics';

// Keep the original file: other handlers of `after:screenshot` still read it (Allure, Cypress itself)
addMatchImageSnapshotCommand({ isDeleteScreenshot: false });

// API specs have no page to capture (BDD feature and its legacy mirror)
const API_SPEC = /(^|[/\\])4\.user_api\.(feature|cy\.js)$/;

// PASS evidence is best effort: a capture hang in Electron (ROADMAP P2-07) must not fail a test that
// already passed — a failing hook plus retries corrupts the Cucumber preprocessor (P2-10). Only the
// evidence capture is covered: a hung screenshot of the visual feature must fail, nothing was compared.
// It has to be a `Cypress.on` handler registered after allure-cypress: Allure's own handler rethrows
// when it is the last one, and a `cy.once('fail')` inside the hook would never be reached.
let capturingEvidence = false;
Cypress.on('fail', (err) => {
  if (!capturingEvidence || !err.message.includes('cy.screenshot()')) throw err;
  Cypress.log({ name: 'evidence', message: `PASS screenshot skipped: ${err.message}` });
  return false;
});

// Tells the runs of one test apart when the results of several browsers are merged in one Allure report:
// without it, they are read as retries of the same test
beforeEach(() => {
  capturingEvidence = false;
  parameter('browser', Cypress.browser.name);
});

// Global hook executed automatically after each individual test run
afterEach(function () {
  const test = this.currentTest;

  // PASS-* evidence: headless runs only (capturing in `cypress open` freezes the runner UI),
  // UI specs only — filtered by the exact spec path, not by a substring of the suite title
  if (test.state === 'passed' && !Cypress.config('isInteractive') && !API_SPEC.test(Cypress.spec.relative)) {
    capturingEvidence = true;

    // Short stabilization pause to allow I/O buffer clearance before file writing
    cy.wait(300);

    // Sanitize test title by replacing special characters
    const safeName = test.title.replace(/[^a-zA-Z0-9]/g, '-').substring(0, 60);

    cy.screenshot(`PASS-${safeName}`, {
      capture: 'viewport',
      // A capture takes about 0.2 s on CI: 5 s is enough, and a hung one no longer costs the default 30 s
      timeout: 5000,
      overwrite: true,
    });
  }

  // Failures: Cypress takes the native screenshot (screenshotOnRunFailure); this adds error + URL + DOM
  if (test.state === 'failed') {
    writeFailureDiagnostic(test);
  }
});
