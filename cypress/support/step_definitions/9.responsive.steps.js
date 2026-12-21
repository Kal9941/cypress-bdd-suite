import { When, Then } from '@badeball/cypress-cucumber-preprocessor';
import inventoryPage from '../../pages/5.InventoryPage';

// Login, add to cart and badge steps are shared from 2.cart.steps.js (global step registry)

When('the screen is set to the {string} preset', (preset) => {
  cy.viewport(preset);
});

Then('the window should be {int} pixels wide', (width) => {
  cy.window().its('innerWidth').should('eq', width);
});

Then('the inventory should show {int} product\\(s) per row', (columns) => {
  inventoryPage.getItemsPerRow().should('eq', columns);
});

When('the user opens and closes the side menu', () => {
  inventoryPage.openAndCloseMenu();
});

Then('the side menu should be closed', () => {
  inventoryPage.elements.menuContainer().should('have.attr', 'aria-hidden', 'true');
  inventoryPage.elements.logoutLink().should('not.be.visible');
});
