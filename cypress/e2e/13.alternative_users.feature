@regression
Feature: Alternative Users & Known Defects Tests
  As a QA engineer
  I want to log in with the SauceDemo users that carry intentional defects
  So that the suite proves it detects each defect instead of passing over it

  # Characterization: these defects are planted by SauceDemo on purpose. The healthy behavior of the
  # same flows is covered with standard_user in the login, inventory, cart and checkout features.

  Background:
    Given the user navigates to the login page

  @smoke
  Scenario: Should show the wrong images and block the checkout for problem_user
    When the user logs in as "problem_user" with the default password
    Then every product should show the placeholder image
    When the user adds "Sauce Labs Backpack" to the cart
    And the user navigates to the checkout page
    And the user fills the checkout information with dynamic valid data
    Then an error message containing "Last Name is required" should be displayed on the checkout page
    And the user should remain on the checkout information step

  Scenario: Should fail to sort and to finish the order for error_user
    Given only the known checkout errors of the app are tolerated
    And the browser alerts are recorded
    When the user logs in as "error_user" with the default password
    And the user sorts the products by "Name (Z to A)"
    Then an alert containing "Sorting is broken!" should be shown
    And the inventory should list every product of the catalog
    When the user adds "Sauce Labs Backpack" to the cart
    And the user navigates to the checkout page
    And the user fills the checkout information with dynamic valid data
    And the user finishes the checkout process
    Then finishing the order should fail with an app error
    And the user should remain on the order overview

  Scenario: Should show wrong prices and a wrong backpack image for visual_user
    When the user logs in as "visual_user" with the default password
    Then the product prices should differ from the catalog
    And only the image of "Sauce Labs Backpack" should be the placeholder

  Scenario: Should complete a purchase after a slow login for performance_glitch_user
    When the user logs in as "performance_glitch_user" and the login is timed
    Then the inventory should have opened after 3 to 15 seconds
    When the user adds "Sauce Labs Backpack" to the cart
    And the user navigates to the checkout page
    And the user fills the checkout information with dynamic valid data
    And the user finishes the checkout process
    Then a confirmation message "Thank you for your order!" should be displayed

  Scenario: Should keep the order whatever sort is chosen for problem_user
    Given the session cookie is set for "problem_user"
    When the user visits "/inventory.html"
    And the user sorts the products by "Name (Z to A)"
    Then the inventory should list every product of the catalog
    When the user sorts the products by "Price (low to high)"
    Then the inventory should list every product of the catalog
    When the user sorts the products by "Price (high to low)"
    Then the inventory should list every product of the catalog

  Scenario: Should not add three of the products to the cart for problem_user
    Given the session cookie is set for "problem_user"
    When the user visits "/inventory.html"
    And the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bolt T-Shirt" to the cart
    And the user adds "Sauce Labs Fleece Jacket" to the cart
    And the user adds "Test.allTheThings() T-Shirt (Red)" to the cart
    Then the cart badge should display "1"
    And the cards of "Sauce Labs Bolt T-Shirt, Sauce Labs Fleece Jacket, Test.allTheThings() T-Shirt (Red)" should offer "Add to cart"

  Scenario: Should not remove products from the inventory page for problem_user
    Given the session cookie is set for "problem_user"
    When the user visits "/inventory.html"
    And the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    And the user adds "Sauce Labs Onesie" to the cart
    And the user removes "Sauce Labs Backpack, Sauce Labs Bike Light, Sauce Labs Onesie" from the inventory page
    Then the cart badge should display "3"
    And the cards of "Sauce Labs Backpack, Sauce Labs Bike Light, Sauce Labs Onesie" should offer "Remove"

  Scenario: Should open the wrong product page for problem_user
    Given the session cookie is set for "problem_user"
    When the user visits "/inventory.html"
    And the user opens the product page of "Sauce Labs Backpack"
    Then the product page should show "Sauce Labs Fleece Jacket" with its catalog price

  Scenario: Should point the About link to an error page for problem_user
    Given the session cookie is set for "problem_user"
    When the user visits "/inventory.html"
    Then the About link should point to "https://saucelabs.com/error/404"

  # The missing last name blocks the checkout form, so the overview is opened directly
  Scenario: Should charge twice the catalog prices for problem_user
    Given the session cookie is set for "problem_user"
    When the user visits "/inventory.html"
    And the cart is seeded in localStorage with "Sauce Labs Backpack, Sauce Labs Bike Light"
    And the user visits "/checkout-step-two.html"
    Then the order overview should list exactly "Sauce Labs Backpack, Sauce Labs Bike Light"
    And the order should charge twice the catalog price of "Sauce Labs Backpack, Sauce Labs Bike Light"

  Scenario: Should keep the cart after the order is finished for problem_user
    Given the session cookie is set for "problem_user"
    When the user visits "/inventory.html"
    And the cart is seeded in localStorage with "Sauce Labs Backpack, Sauce Labs Bike Light"
    And the user visits "/checkout-step-two.html"
    And the user finishes the checkout process
    Then a confirmation message "Thank you for your order!" should be displayed
    And the cart badge should display "2"
    And localStorage should hold exactly "Sauce Labs Backpack, Sauce Labs Bike Light" in the cart

  Scenario: Should throw when three of the products are added to the cart for error_user
    Given only the app error "Failed to add item to the cart." is tolerated
    And the session cookie is set for "error_user"
    When the user visits "/inventory.html"
    And the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bolt T-Shirt" to the cart
    And the user adds "Sauce Labs Fleece Jacket" to the cart
    And the user adds "Test.allTheThings() T-Shirt (Red)" to the cart
    Then the app should have thrown "Failed to add item to the cart." 3 times
    And the cart badge should display "1"

  Scenario: Should throw when a product is removed from the inventory page for error_user
    Given only the app error "Failed to remove item from cart." is tolerated
    And the session cookie is set for "error_user"
    When the user visits "/inventory.html"
    And the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    And the user adds "Sauce Labs Onesie" to the cart
    And the user removes "Sauce Labs Backpack, Sauce Labs Bike Light, Sauce Labs Onesie" from the inventory page
    Then the app should have thrown "Failed to remove item from cart." 3 times
    And the cart badge should display "3"

  Scenario: Should open the product page without its description for error_user
    Given the session cookie is set for "error_user"
    When the user visits "/inventory.html"
    And the user opens the product page of "Sauce Labs Backpack"
    Then the product page should show "Sauce Labs Backpack" with its catalog price
    And the product description should be missing

  Scenario: Should continue the checkout without the last name for error_user
    Given only the known checkout errors of the app are tolerated
    And the session cookie is set for "error_user"
    When the user visits "/inventory.html"
    And the user adds "Sauce Labs Backpack" to the cart
    And the user navigates to the checkout page
    And the user fills the checkout information with dynamic valid data
    Then typing the last name should have failed with an app error
    And the user should remain on the order overview

  Scenario: Should charge the catalog prices whatever prices are shown for visual_user
    Given the session cookie is set for "visual_user"
    When the user visits "/inventory.html"
    Then the product prices should differ from the catalog
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Onesie" to the cart
    And the user navigates to the checkout page
    And the user fills the checkout information with dynamic valid data
    Then the order overview should list exactly "Sauce Labs Backpack, Sauce Labs Onesie"
    And the item total, tax and grand total should match the catalog prices

  Scenario: Should move the cart icon out of the header and tilt the menu icon for visual_user
    Given the screen is set to the "macbook-15" preset
    And the session cookie is set for "visual_user"
    When the user visits "/inventory.html"
    Then the cart icon should be out of the header row
    And the menu icon should be tilted

  Scenario: Should push the last product button out of its column for visual_user
    Given the screen is set to the "macbook-15" preset
    And the session cookie is set for "visual_user"
    When the user visits "/inventory.html"
    Then the last product button should be out of its column

  Scenario: Should move the Checkout button out of the cart footer for visual_user
    Given the screen is set to the "macbook-15" preset
    And the session cookie is set for "visual_user"
    When the user visits "/inventory.html"
    And the user adds "Sauce Labs Onesie" to the cart
    And the user opens the cart
    Then the Checkout button should be out of the cart footer

  Scenario: Should sort the products after a long delay for performance_glitch_user
    Given the session cookie is set for "performance_glitch_user"
    When the user visits "/inventory.html"
    And the user sorts the products by "Price (low to high)" and the sorting is timed
    Then the product prices should be sorted in "ascending" order
    And the sorting should have taken 3 to 15 seconds
