import { When, Then } from '@badeball/cypress-cucumber-preprocessor';
import loginPage from '../../pages/1.LoginPage';
import inventoryPage from '../../pages/5.InventoryPage';

// Shared steps: login page (1.login.steps.js), logged-in inventory and cart badge (2.cart.steps.js),
// price order (5.inventory.steps.js)

When('the user presses Tab {int} times', (times) => {
  const tabOrder = [];
  Cypress._.times(times, () => {
    loginPage.pressTabAndGetFocusedTestId().then((testId) => tabOrder.push(testId));
  });
  cy.wrap(tabOrder).as('tabOrder');
});

Then('the focus should have moved through {string}', (expectedPath) => {
  cy.get('@tabOrder').should('deep.equal', expectedPath.split(', '));
});

When('the user adds {string} to the cart from within its card', (productName) => {
  inventoryPage.addToCartWithinCard(productName);
});

Then('only the card of {string} should offer {string}', (productName, label) => {
  inventoryPage.getCardButtonText(productName).should('eq', label);
  inventoryPage.getAllCardButtonTexts().should((labels) => {
    expect(labels.filter((text) => text === label), `cards offering "${label}"`).to.have.length(1);
  });
});

// Expected prices come from the catalog fixture, matched by product name
Then('every product card should show the catalog price of its product', () => {
  cy.fixture('products').as('catalog');
  cy.get('@catalog').then(({ products }) => {
    const expected = Cypress._.mapValues(Cypress._.keyBy(products, 'name'), 'price');
    inventoryPage.getCardNamesAndPrices().then((cards) => {
      expect(cards, 'one card per catalog product').to.have.length(Object.keys(expected).length);
      cards.forEach(({ name, price }) => {
        expect(price, `price of ${name}`).to.eq(expected[name]);
      });
    });
  });
});

When('the user types the default credentials without submitting', () => {
  loginPage.fillCredentials(Cypress.expose('CURRENT_USER'), Cypress.expose('DEFAULT_PASSWORD'));
});

// The password is compared by length only, so its value never shows in the Command Log
Then('the username and password fields should hold the typed values', () => {
  loginPage.elements.usernameInput().invoke('val').should('eq', Cypress.expose('CURRENT_USER'));
  loginPage.elements.passwordInput().invoke('val').its('length').should('eq', Cypress.expose('DEFAULT_PASSWORD').length);
});

When('the sort option {string} is set and a change event is triggered', (optionValue) => {
  inventoryPage.sortByTriggeredChange(optionValue);
});
