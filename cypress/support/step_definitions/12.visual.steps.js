import { Before, Given, Then } from '@badeball/cypress-cucumber-preprocessor';

// Note: login, inventory and sorting steps are reused from the 1, 2 and 5 step files.

// The stylesheet SauceDemo links. Exact on purpose: another font choice must reach the screenshot.
const STYLESHEET = 'https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500';
// The Latin files named by the recorded stylesheet, the only ones the pages use
const FONT_FILES = [
  'rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K4.woff2', // DM Sans 400 and 500 (one variable font)
  'aFTU7PB1QTsUX8KYthqQBA.woff2', // DM Mono 400
  'aFTR7PB1QTsUX8KYvumzEYOtbQ.woff2' // DM Mono 500
];
// Font files are cross-origin for the page: without this header the browser rejects them
const CORS = { 'access-control-allow-origin': '*' };

// Text is drawn differently by each operating system: anywhere else every comparison would fail (or a
// useless baseline would be written)
Before({ tags: '@visual' }, () => {
  if (Cypress.platform !== 'linux' || Cypress.browser.name !== 'chrome') {
    throw new Error('Visual tests run only on Linux + Chrome: use the Docker command in the README');
  }
});

Given('the web fonts are pinned', () => {
  cy.intercept(
    // A RegExp because `?` is a wildcard in a string URL
    new RegExp(`^${Cypress._.escapeRegExp(STYLESHEET)}$`),
    { fixture: 'fonts/google-fonts.css', headers: { ...CORS, 'content-type': 'text/css' } }
  ).as('fontStylesheet');
  FONT_FILES.forEach((file) => {
    cy.intercept('GET', `https://fonts.gstatic.com/**/${file}`, {
      fixture: `fonts/${file},null`,
      headers: { ...CORS, 'content-type': 'font/woff2' }
    });
  });
});

Given('the screen is set to {int} by {int}', (width, height) => {
  cy.viewport(width, height);
});

Then('the page should match the {string} baseline', (name) => {
  // Stable page first: pinned fonts in use and every image drawn
  cy.get('@fontStylesheet.all').should('have.length.greaterThan', 0);
  cy.document().should((doc) => {
    const loaded = [...doc.fonts].filter(({ status }) => status === 'loaded').map(({ family }) => family.replace(/"/g, ''));
    expect(loaded, 'loaded web fonts').to.include('DM Sans');
    expect(doc.fonts.status, 'font loading').to.eq('loaded');
    const pending = [...doc.images].filter((img) => !img.complete || img.naturalWidth === 0);
    expect(pending, 'images not drawn yet').to.have.length(0);
  });

  // Actions such as `select` scroll the page
  cy.scrollTo('top', { ensureScrollable: false });

  // Zero tolerance: with pinned fonts, any different pixel is a real change
  cy.matchImageSnapshot(name, { capture: 'viewport' });
});
