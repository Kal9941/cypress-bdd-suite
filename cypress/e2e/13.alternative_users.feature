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
