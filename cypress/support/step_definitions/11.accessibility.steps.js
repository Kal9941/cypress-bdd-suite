import { Given, Then } from '@badeball/cypress-cucumber-preprocessor';
import loginPage from '../../pages/1.LoginPage';
import cartPage from '../../pages/2.CartPage';
import checkoutPage from '../../pages/3.CheckoutPage';
import inventoryPage from '../../pages/5.InventoryPage';
import productPage from '../../pages/13.ProductPage';

// Pages behind the login: path, the title that proves the right page is on screen, and what is done on it
// before the audit
const PROTECTED_PAGES = {
  inventory: { path: '/inventory.html', title: 'Products' },
  'open menu': { path: '/inventory.html', title: 'Products', act: () => openMenuCompletely() },
  product: { path: '/inventory-item.html?id=4', act: () => productPage.elements.description().should('be.visible') },
  cart: { path: '/cart.html', title: 'Your Cart' },
  checkout: { path: '/checkout-step-one.html', title: 'Checkout: Your Information' },
  'checkout error': {
    path: '/checkout-step-one.html',
    title: 'Checkout: Your Information',
    act: () => {
      checkoutPage.clickContinue();
      checkoutPage.elements.errorMessage().should('be.visible');
    }
  },
  overview: { path: '/checkout-step-two.html', title: 'Checkout: Overview' },
  'order complete': {
    path: '/checkout-step-two.html',
    title: 'Checkout: Overview',
    act: () => {
      checkoutPage.clickFinish();
      checkoutPage.elements.completeHeader().should('be.visible');
    }
  }
};

// The menu slides in: audited only when it has stopped at the left edge
const openMenuCompletely = () => {
  inventoryPage.openMenu();
  inventoryPage.elements.menuContainer().should(($menu) => {
    expect($menu[0].getBoundingClientRect().left, 'left edge of the menu').to.eq(0);
  });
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
  if (page === 'login error') {
    loginPage.visit();
    loginPage.elements.loginButton().click();
    loginPage.elements.errorMessage().should('be.visible');
    return;
  }

  const { path, title, act } = PROTECTED_PAGES[page];
  cy.loginBySession(Cypress.expose('CURRENT_USER'), Cypress.expose('DEFAULT_PASSWORD'));
  cy.fixture('products').then(({ products }) => {
    loginPage.visitProtected(path);
    // One product in the cart, so the badge and the cart line are audited too
    cartPage.seedCart([products['sauce-labs-backpack'].id]);
    loginPage.visitProtected(path);
  });
  if (title) inventoryPage.elements.title().should('have.text', title);
  cartPage.elements.cartBadge().should('have.text', '1');
  if (act) act();
});

Then('the {string} page should have only the known accessibility violations', (page) => {
  cy.fixture('a11y-known-violations').then((knownViolations) => {
    expect(knownViolations, 'pages with a known violations list').to.have.property(page);
    const known = Object.keys(knownViolations[page]).sort();
    let found = [];

    cy.injectAxe();
    // The callback only runs when there is a violation; the comparison below decides the result
    cy.checkA11y(null, null, (violations) => {
      found = violations.map(({ id }) => id).sort();
      logViolations(violations.filter(({ id }) => !known.includes(id)));
    }, true);
    cy.wrap(null, { log: false }).then(() => {
      expect(found, `violations on the ${page} page`).to.deep.equal(known);
    });
  });
});
