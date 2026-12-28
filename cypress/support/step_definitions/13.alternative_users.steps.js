import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import loginPage from '../../pages/1.LoginPage';
import cartPage from '../../pages/2.CartPage';
import checkoutPage from '../../pages/3.CheckoutPage';
import inventoryPage from '../../pages/5.InventoryPage';
import productPage from '../../pages/13.ProductPage';

// Note: login, catalog, cart, checkout, storage and viewport steps are reused from the 1, 2, 3, 5, 6 and 9
// step files. Defects measured on 2026-12-22 and 2026-12-28, with standard_user as control (AGENTS.md §4.1).

// Every broken product picture is served from this file
const PLACEHOLDER_IMAGE = 'sl-404';

// Message wording differs between Chromium and Firefox
const TYPING_ERROR = /cannot read propert|can't access property|is undefined/i;
const FINISH_ERROR = /cesetRart is not a function/;

let loginStartedAt;
let sortStartedAt;

// Misplaced elements are off by 30 px or more; the healthy ones are aligned to the pixel
const MISPLACED_BY = 10;

const centerY = ($el) => {
  const { top, height } = $el[0].getBoundingClientRect();
  return top + height / 2;
};

const splitNames = (list) => list.split(',').map((name) => name.trim());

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

Given('only the app error {string} is tolerated', (expectedMessage) => {
  const appErrors = [];
  cy.wrap(appErrors, { log: false }).as('appErrors');
  cy.on('uncaught:exception', ({ message }) => {
    appErrors.push(message);
    return !message.includes(expectedMessage);
  });
});

Then('the app should have thrown {string} {int} time(s)', (expectedMessage, times) => {
  cy.get('@appErrors').should((errors) => {
    expect(errors.filter((message) => message.includes(expectedMessage)), 'errors thrown').to.have.length(times);
  });
});

Then('typing the last name should have failed with an app error', () => {
  cy.get('@appErrors').should((errors) => {
    expect(errors.filter((message) => TYPING_ERROR.test(message)), 'errors thrown while typing').to.not.be.empty;
  });
});

When('the user removes {string} from the inventory page', (productList) => {
  cy.fixture('products').then(({ products }) => {
    splitNames(productList).forEach((name) => {
      inventoryPage.elements.removeButton(Cypress._.findKey(products, { name })).click();
    });
  });
});

Then('the cards of {string} should offer {string}', (productList, label) => {
  splitNames(productList).forEach((name) => {
    inventoryPage.getCardButtonText(name).should('eq', label);
  });
});

When('the user opens the product page of {string}', (productName) => {
  inventoryPage.openProduct(productName);
});

Then('the product page should show {string} with its catalog price', (productName) => {
  cy.fixture('products').then(({ products }) => {
    productPage.elements.backButton().should('be.visible');
    productPage.elements.name().should('have.text', productName);
    productPage.elements.price().should('have.text', `$${Cypress._.find(products, { name: productName }).price}`);
  });
});

Then('the product description should be missing', () => {
  productPage.elements.description().should('not.exist');
});

Then('the About link should point to {string}', (url) => {
  inventoryPage.openMenu();
  inventoryPage.elements.aboutLink().should('have.attr', 'href', url);
});

Then('the order should charge twice the catalog price of {string}', (productList) => {
  cy.fixture('products').then(({ products, taxRate }) => {
    const toCents = (value) => Math.round(value * 100);
    const itemTotal = 2 * Cypress._.sumBy(splitNames(productList), (name) => toCents(Cypress._.find(products, { name }).price));
    const tax = Math.round(itemTotal * taxRate);
    checkoutPage.getSummary().then((summary) => {
      expect(Cypress._.mapValues(summary, toCents), 'order summary (cents)').to.deep.equal({ itemTotal, tax, total: itemTotal + tax });
    });
  });
});

Then('the cart icon should be out of the header row', () => {
  inventoryPage.elements.menuButton().then(($menu) => {
    cartPage.elements.cartContainer().should(($cart) => {
      expect(Math.abs(centerY($cart) - centerY($menu)), 'vertical distance to the menu button').to.be.greaterThan(MISPLACED_BY);
    });
  });
});

Then('the menu icon should be tilted', () => {
  inventoryPage.elements.menuIcon().should('have.css', 'transform').and('match', /^matrix/);
});

// The grid has two columns: the last card sits right below the fourth one
Then('the last product button should be out of its column', () => {
  inventoryPage.elements.items().should('have.length', 6).find('button').should(($buttons) => {
    const left = (index) => $buttons[index].getBoundingClientRect().left;
    expect(Math.abs(left(3) - left(1)), 'distance between the 2nd and the 4th button').to.be.lessThan(1);
    expect(Math.abs(left(5) - left(3)), 'distance between the 4th and the 6th button').to.be.greaterThan(MISPLACED_BY);
  });
});

Then('the Checkout button should be out of the cart footer', () => {
  cartPage.elements.continueShoppingButton().should('be.visible').then(($continue) => {
    cartPage.elements.checkoutButton().should(($checkout) => {
      expect(Math.abs(centerY($checkout) - centerY($continue)), 'vertical distance to Continue Shopping').to.be.greaterThan(MISPLACED_BY);
    });
  });
});

When('the user sorts the products by {string} and the sorting is timed', (optionLabel) => {
  inventoryPage.elements.items().should('have.length.greaterThan', 0).then(() => {
    sortStartedAt = Date.now();
  });
  inventoryPage.sortBy(optionLabel);
});

Then('the sorting should have taken {int} to {int} seconds', (min, max) => {
  cy.wrap(null, { log: false }).then(() => {
    expect((Date.now() - sortStartedAt) / 1000, 'sorting duration in seconds').to.be.within(min, max);
  });
});
