describe('Sauce Demo E2E Tests - Complete Test Suite', () => {
  const baseUrl = 'https://www.saucedemo.com';
  const validUsername = 'standard_user';
  const validPassword = 'secret_sauce';
  const invalidUsername = 'invalid_user';
  const invalidPassword = 'invalid_password';

  beforeEach(() => {
    cy.visit(baseUrl);
  });

  // ==========================================
  // Exercise 1: Verify Login Page
  // ==========================================
  it('Exercise 1: Verify that the login page loads correctly', () => {
    // Visit the SauceDemo website
    // (already visited in beforeEach)

    // Verify that the login form is displayed
    cy.get('.login_container').should('be.visible');

    // Expected Assertions:
    // URL contains saucedemo.com
    cy.url().should('include', 'saucedemo.com');

    // Username field exists
    cy.get('[data-test="username"]').should('exist').and('be.visible');

    // Password field exists
    cy.get('[data-test="password"]').should('exist').and('be.visible');

    // Login button exists
    cy.get('[data-test="login-button"]').should('exist').and('be.visible');

    // "Swag Labs" logo is visible
    cy.get('.login_logo').should('be.visible');
  });

  // ==========================================
  // Exercise 2: Successful Login
  // ==========================================
  it('Exercise 2: Verify that a valid user can log in successfully', () => {
    // Enter Username: standard_user
    cy.get('[data-test="username"]').clear().type(validUsername, { force: true });

    // Enter Password: secret_sauce
    cy.get('[data-test="password"]').clear().type(validPassword, { force: true });

    // Click Login
    cy.get('[data-test="login-button"]').click();

    // Expected Assertions:
    // User is redirected to the inventory page
    cy.url().should('include', '/inventory');

    // Inventory items are displayed
    cy.get('.inventory_list').should('be.visible');
    cy.get('.inventory_item').should('have.length.greaterThan', 0);

    // Shopping cart icon is visible
    cy.get('[data-test="shopping-cart-link"]').should('be.visible');
  });

  // ==========================================
  // Exercise 3: Invalid Login
  // ==========================================
  it('Exercise 3: Verify that invalid credentials are rejected', () => {
    // Enter Username: invalid_user
    cy.get('[data-test="username"]').clear().type(invalidUsername, { force: true });

    // Enter Password: invalid_password
    cy.get('[data-test="password"]').clear().type(invalidPassword, { force: true });

    // Click Login
    cy.get('[data-test="login-button"]').click();

    // Expected Assertions:
    // Error message is displayed
    cy.get('[data-test="error"]').should('be.visible');
    cy.get('[data-test="error"]').should('contain.text', 'Epic sadface');

    // User remains on the login page
    cy.url().should('not.include', '/inventory');
    cy.get('[data-test="login-button"]').should('be.visible');
  });

  // ==========================================
  // Exercise 4: Logout
  // ==========================================
  it('Exercise 4: Verify that the user can log out successfully', () => {
    // Login using valid credentials
    cy.get('[data-test="username"]').clear().type(validUsername, { force: true });
    cy.get('[data-test="password"]').clear().type(validPassword, { force: true });
    cy.get('[data-test="login-button"]').click();

    // Wait for inventory page to load
    cy.url().should('include', '/inventory');

    // Open the menu
    cy.get('#react-burger-menu-btn').click();

    // Click Logout
    cy.get('#logout_sidebar_link').should('be.visible').click();

    // Expected Assertions:
    // User is redirected to the login page
    cy.url().should('not.include', '/inventory');

    // Login button is visible
    cy.get('[data-test="login-button"]').should('be.visible');
  });

  // ==========================================
  // Exercise 5: Verify Inventory Items
  // ==========================================
  it('Exercise 5: Verify that products are displayed after login', () => {
    // Login
    cy.get('[data-test="username"]').clear().type(validUsername, { force: true });
    cy.get('[data-test="password"]').clear().type(validPassword, { force: true });
    cy.get('[data-test="login-button"]').click();

    // Navigate to the inventory page
    cy.url().should('include', '/inventory');

    // Expected Assertions:
    // At least one inventory item is displayed
    cy.get('.inventory_item').should('have.length.greaterThan', 0);

    // Each product has: Name, Price, Image, Add to Cart button
    cy.get('.inventory_item').each(($item) => {
      // Product name
      cy.wrap($item).find('.inventory_item_name').should('be.visible');

      // Product price
      cy.wrap($item).find('.inventory_item_price').should('be.visible');

      // Product image
      cy.wrap($item).find('img').should('be.visible');

      // Add to Cart button
      cy.wrap($item).find('[data-test^="add-to-cart"]').should('be.visible');
    });
  });

  // ==========================================
  // Exercise 6: Sort Products
  // ==========================================
  it('Exercise 6: Verify that product sorting works correctly', () => {
    // Login
    cy.get('[data-test="username"]').clear().type(validUsername, { force: true });
    cy.get('[data-test="password"]').clear().type(validPassword, { force: true });
    cy.get('[data-test="login-button"]').click();

    cy.url().should('include', '/inventory');

    // Get initial product names (default sorting)
    cy.get('.inventory_item_name').then(($items) => {
      const initialNames = Array.from($items).map(el => el.textContent);

      // Change sorting to Name (Z to A)
      cy.get('[data-test="product-sort-container"]').select('za');

      // Wait for products to reorder
      cy.get('.inventory_item_name').should('have.length', initialNames.length);

      // Verify products are reordered
      cy.get('.inventory_item_name').then(($reorderedItems) => {
        const reorderedNames = Array.from($reorderedItems).map(el => el.textContent);
        // The list should be different after sorting Z to A
        expect(reorderedNames).not.to.deep.equal(initialNames);
      });
    });

    // Change sorting to Price (Low to High)
    cy.get('[data-test="product-sort-container"]').select('lohi');

    // Expected Assertions:
    // Products are reordered according to the selected option
    cy.get('.inventory_item_price').then(($prices) => {
      const prices = Array.from($prices).map(el => parseFloat(el.textContent.replace('$', '')));
      // Verify prices are in ascending order
      for (let i = 1; i < prices.length; i++) {
        expect(prices[i]).to.be.at.least(prices[i - 1]);
      }
    });
  });

  // ==========================================
  // Exercise 7: View Product Details
  // ==========================================
  it('Exercise 7: Verify that product details are displayed correctly', () => {
    // Login
    cy.get('[data-test="username"]').clear().type(validUsername, { force: true });
    cy.get('[data-test="password"]').clear().type(validPassword, { force: true });
    cy.get('[data-test="login-button"]').click();

    cy.url().should('include', '/inventory');

    // Click any product
    cy.get('.inventory_item_name').first().click();

    // Expected Assertions:
    // Product image is displayed
    cy.get('.inventory_details img').should('be.visible');

    // Product name is displayed
    cy.get('[data-test="inventory-item-name"]').should('be.visible');

    // Product description is displayed
    cy.get('[data-test="inventory-item-desc"]').should('be.visible');

    // Product price is displayed
    cy.get('[data-test="inventory-item-price"]').should('be.visible');
  });

  // ==========================================
  // Exercise 8: Add Product to Cart
  // ==========================================
  it('Exercise 8: Verify that a product can be added to the cart', () => {
    // Login
    cy.get('[data-test="username"]').clear().type(validUsername, { force: true });
    cy.get('[data-test="password"]').clear().type(validPassword, { force: true });
    cy.get('[data-test="login-button"]').click();

    cy.url().should('include', '/inventory');

    // Click Add to Cart for any product
    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    // Expected Assertions:
    // Cart badge displays 1
    cy.get('[data-test="shopping-cart-badge"]').should('contain', '1');

    // Open the shopping cart
    cy.get('[data-test="shopping-cart-link"]').click();

    // Selected product appears in the cart
    cy.get('.cart_item').should('have.length', 1);
    cy.get('.inventory_item_name').should('contain', 'Sauce Labs Backpack');
  });

  // ==========================================
  // Exercise 9: Remove Product from Cart
  // ==========================================
  it('Exercise 9: Verify that a product can be removed from the cart', () => {
    // Login
    cy.get('[data-test="username"]').clear().type(validUsername, { force: true });
    cy.get('[data-test="password"]').clear().type(validPassword, { force: true });
    cy.get('[data-test="login-button"]').click();

    // Add a product to the cart
    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    // Open the cart
    cy.get('[data-test="shopping-cart-link"]').click();

    // Click Remove
    cy.get('[data-test="remove-sauce-labs-backpack"]').click();

    // Expected Assertions:
    // Product is removed
    cy.get('.cart_item').should('have.length', 0);

    // Cart badge disappears or shows zero items
    cy.get('[data-test="shopping-cart-badge"]').should('not.exist');
  });

  // ==========================================
  // Exercise 10: Complete Checkout
  // ==========================================
  it('Exercise 10: Verify that a customer can complete the checkout process', () => {
    // Login
    cy.get('[data-test="username"]').clear().type(validUsername, { force: true });
    cy.get('[data-test="password"]').clear().type(validPassword, { force: true });
    cy.get('[data-test="login-button"]').click();

    // Add a product to the cart
    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    // Open the cart
    cy.get('[data-test="shopping-cart-link"]').click();

    // Click Checkout
    cy.get('[data-test="checkout"]').click();

    // Enter First Name
    cy.get('[data-test="firstName"]').type('John', { force: true });

    // Enter Last Name
    cy.get('[data-test="lastName"]').type('Doe', { force: true });

    // Enter Postal Code
    cy.get('[data-test="postalCode"]').type('12345', { force: true });

    // Click Continue
    cy.get('[data-test="continue"]').click();

    // Click Finish
    cy.get('[data-test="finish"]').click();

    // Expected Assertions:
    // Checkout completes successfully
    cy.url().should('include', '/checkout-complete');

    // "Thank you for your order!" message is displayed
    cy.get('.complete-header').should('contain', 'Thank you');
  });

  // ==========================================
  // Exercise 11: Verify Cancel Checkout
  // ==========================================
  it('Exercise 11: Verify that a user can cancel the checkout process', () => {
    // Login
    cy.get('[data-test="username"]').clear().type(validUsername, { force: true });
    cy.get('[data-test="password"]').clear().type(validPassword, { force: true });
    cy.get('[data-test="login-button"]').click();

    // Add a product to the cart
    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    // Proceed to checkout
    cy.get('[data-test="shopping-cart-link"]').click();
    cy.get('[data-test="checkout"]').click();

    // Click Cancel
    cy.get('[data-test="cancel"]').click();

    // Expected Assertions:
    // User returns to the previous page
    cy.url().should('include', '/cart.html');

    // Cart contents remain intact
    cy.get('.cart_item').should('have.length', 1);
    cy.get('.inventory_item_name').should('contain', 'Sauce Labs Backpack');
  });

  // ==========================================
  // Exercise 12: Verify Shopping Cart Badge
  // ==========================================
  it('Exercise 12: Verify that the cart badge updates correctly', () => {
    // Login
    cy.get('[data-test="username"]').clear().type(validUsername, { force: true });
    cy.get('[data-test="password"]').clear().type(validPassword, { force: true });
    cy.get('[data-test="login-button"]').click();

    // Add first product to the cart
    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]').click();

    // Add second product to the cart
    cy.get('[data-test="add-to-cart-sauce-labs-bike-light"]').click();

    // Expected Assertions:
    // Cart badge displays 2
    cy.get('[data-test="shopping-cart-badge"]').should('contain', '2');

    // Verify by opening the cart
    cy.get('[data-test="shopping-cart-link"]').click();
    cy.get('.cart_item').should('have.length', 2);
  });
});