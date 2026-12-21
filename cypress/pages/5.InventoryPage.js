class InventoryPage {
  elements = {
    title: () => cy.get('[data-test="title"]'),
    items: () => cy.get('[data-test="inventory-item"]'),
    itemNames: () => cy.get('[data-test="inventory-item-name"]'),
    itemPrices: () => cy.get('[data-test="inventory-item-price"]'),
    sortSelect: () => cy.get('[data-test="product-sort-container"]'),
    addToCartButton: (slug) => cy.get(`[data-test="add-to-cart-${slug}"]`),
    removeButton: (slug) => cy.get(`[data-test="remove-${slug}"]`),
    // Third-party side menu (react-burger-menu): no data-test on the button or the container
    menuButton: () => cy.get('#react-burger-menu-btn'),
    menuContainer: () => cy.get('.bm-menu-wrap'),
    // The `close-menu` data-test sits on an icon covered by this transparent button (the real click target)
    menuCloseButton: () => cy.get('#react-burger-cross-btn'),
    logoutLink: () => cy.get('[data-test="logout-sidebar-link"]'),
    // Product images: data-test is `inventory-item-<slug>-img`
    productImages: () => cy.get('[data-test^="inventory-item-"][data-test$="-img"]')
  };

  addToCart(slug) {
    this.elements.addToCartButton(slug).click();
  }

  sortBy(optionLabel) {
    this.elements.sortSelect().select(optionLabel);
  }

  // Resolves to the list of displayed product names, in screen order
  getItemNames() {
    return this.elements.itemNames().texts();
  }

  // Resolves to the list of displayed prices as numbers, in screen order
  getPrices() {
    return this.elements.itemPrices().texts().then((prices) => prices.map((price) => Number(price.replace('$', ''))));
  }

  // Yields the load state of every product image: `complete` (request settled) and `naturalWidth`
  // (0 while pending or when broken). Chain `.should(callback)` to retry until a state is reached.
  getImageStates() {
    return this.elements
      .productImages()
      .should('have.length.greaterThan', 0)
      .then(($images) => Cypress._.map($images, (img) => ({ complete: img.complete, width: img.naturalWidth })));
  }

  // Resolves to how many product cards share the first row of the grid (same top edge)
  getItemsPerRow() {
    return this.elements
      .items()
      .should('have.length.greaterThan', 0)
      .then(($items) => {
        const tops = Cypress._.map($items, (item) => Math.round(item.getBoundingClientRect().top));
        return tops.filter((top) => top === tops[0]).length;
      });
  }

  // Opens the side menu and proves it is open before closing it again
  openAndCloseMenu() {
    this.elements.menuContainer().should('have.attr', 'hidden');
    this.elements.menuButton().click();
    this.elements.menuContainer().should('have.attr', 'aria-hidden', 'false');
    this.elements.logoutLink().should('be.visible');
    this.elements.menuCloseButton().click();
  }

  logout() {
    // The menu library hides the closed menu shortly after load; clicking before that
    // settles can leave the menu hidden. Wait for the settled closed state, not a fixed time.
    this.elements.menuContainer().should('have.attr', 'hidden');
    this.elements.menuButton().click();
    this.elements.logoutLink().should('be.visible').click();
  }
}

export default new InventoryPage();
