class ProductPage {
  elements = {
    name: () => cy.get('[data-test="inventory-item-name"]'),
    description: () => cy.get('[data-test="inventory-item-desc"]'),
    price: () => cy.get('[data-test="inventory-item-price"]'),
    backButton: () => cy.get('[data-test="back-to-products"]')
  };
}

export default new ProductPage();
