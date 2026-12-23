import { Given, Then } from '@badeball/cypress-cucumber-preprocessor';
import loginPage from '../../pages/1.LoginPage';
import cartPage from '../../pages/2.CartPage';
import inventoryPage from '../../pages/5.InventoryPage';

// Pages behind the login: path and the title that proves the right page is on screen
const PROTECTED_PAGES = {
  inventory: { path: '/inventory.html', title: 'Products' },
  cart: { path: '/cart.html', title: 'Your Cart' },
  checkout: { path: '/checkout-step-one.html', title: 'Checkout: Your Information' }
};

// Prints rule, impact and elements to the terminal: the assertion message only has the count
const logViolations = (violations) => {
  violations.forEach(({ id, impact, help, nodes }) => {
    const targets = nodes.map(({ target }) => target.join(' ')).join(', ');
    cy.task('log', `[a11y] ${impact} · ${id} · ${help} · ${targets}`);
  });
};

Given('the {string} page is ready to be audited', (page) => {
  if (page === 'login') {
    loginPage.visit();
    loginPage.elements.loginButton().should('be.visible');
    return;
  }

  const { path, title } = PROTECTED_PAGES[page];
  cy.loginBySession(Cypress.expose('CURRENT_USER'), Cypress.expose('DEFAULT_PASSWORD'));
  cy.fixture('products').then(({ products }) => {
    loginPage.visitProtected(path);
    // One product in the cart, so the badge and the cart line are audited too
    cartPage.seedCart([products['sauce-labs-backpack'].id]);
    loginPage.visitProtected(path);
  });
  inventoryPage.elements.title().should('have.text', title);
  cartPage.elements.cartBadge().should('have.text', '1');
});

Then('the {string} page should have no unknown accessibility violations', (page) => {
  cy.fixture('a11y-known-violations').then((knownViolations) => {
    expect(knownViolations, 'pages with a known violations list').to.have.property(page);
    const rules = Cypress._.mapValues(knownViolations[page], () => ({ enabled: false }));

    cy.injectAxe();
    cy.checkA11y(null, { rules }, logViolations);
  });
});
