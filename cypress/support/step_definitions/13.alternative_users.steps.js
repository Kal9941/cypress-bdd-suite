import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import loginPage from '../../pages/1.LoginPage';
import inventoryPage from '../../pages/5.InventoryPage';

// Note: login, catalog, cart and checkout steps are reused from the 1, 2, 3 and 5 step files.
// Defects measured on 2026-12-22 (AGENTS.md §4.1).

// Every broken product picture is served from this file
const PLACEHOLDER_IMAGE = 'sl-404';

// Message wording differs between Chromium and Firefox
const TYPING_ERROR = /cannot read propert|can't access property|is undefined/i;
const FINISH_ERROR = /cesetRart is not a function/;

let loginStartedAt;

const isPlaceholder = (img) => img.getAttribute('src').includes(PLACEHOLDER_IMAGE);

Given('only the known checkout errors of the app are tolerated', () => {
  const appErrors = [];
  cy.wrap(appErrors, { log: false }).as('appErrors');
  cy.on('uncaught:exception', ({ message }) => {
    appErrors.push(message);
    // Any other uncaught application error still fails the test
    return !(TYPING_ERROR.test(message) || FINISH_ERROR.test(message));
  });
});

Given('the browser alerts are recorded', () => {
  cy.on('window:alert', cy.stub().as('alert'));
});

When('the user logs in as {string} and the login is timed', (username) => {
  cy.wrap(null, { log: false }).then(() => {
    loginStartedAt = Date.now();
  });
  loginPage.login(username, Cypress.expose('DEFAULT_PASSWORD'));
});

Then('the inventory should have opened after {int} to {int} seconds', (min, max) => {
  cy.location('pathname', { timeout: max * 1000 }).should('eq', '/inventory.html');
  inventoryPage.elements.items().should('have.length.greaterThan', 0).then(() => {
    const seconds = (Date.now() - loginStartedAt) / 1000;
    expect(seconds, 'login duration in seconds').to.be.within(min, max);
  });
});

Then('every product should show the placeholder image', () => {
  cy.fixture('products').then(({ products }) => {
    inventoryPage.getProductImages().should(($images) => {
      expect($images).to.have.length(Object.keys(products).length);
      expect($images.toArray().filter(isPlaceholder), 'placeholder images').to.have.length($images.length);
    });
  });
});

Then('only the image of {string} should be the placeholder', (productName) => {
  cy.fixture('products').then(({ products }) => {
    const slug = Cypress._.findKey(products, { name: productName });
    inventoryPage.getProductImages().should(($images) => {
      expect($images).to.have.length(Object.keys(products).length);
      expect($images.toArray().filter(isPlaceholder), 'placeholder images').to.have.length(1);
    });
    inventoryPage.getProductImage(slug).should('have.attr', 'src').and('include', PLACEHOLDER_IMAGE);
  });
});

Then('the product prices should differ from the catalog', () => {
  cy.fixture('products').then(({ products }) => {
    // The default order is by name, the same order of the catalog names
    const catalogPrices = Cypress._.map(Cypress._.sortBy(products, 'name'), 'price');
    inventoryPage.getPrices().should((prices) => {
      expect(prices).to.have.length(catalogPrices.length);
      prices.forEach((price) => expect(price, 'displayed price').to.be.greaterThan(0));
      expect(prices, 'displayed prices').to.not.deep.equal(catalogPrices);
    });
  });
});

Then('an alert containing {string} should be shown', (message) => {
  cy.get('@alert').should('have.been.calledWithMatch', message);
});

// Proves that the click was processed, so staying on the overview is not just "nothing happened yet"
Then('finishing the order should fail with an app error', () => {
  cy.get('@appErrors').should((errors) => {
    expect(errors.filter((message) => FINISH_ERROR.test(message)), 'errors thrown by Finish').to.have.length(1);
  });
});

Then('the user should remain on the order overview', () => {
  cy.location('pathname').should('eq', '/checkout-step-two.html');
});
