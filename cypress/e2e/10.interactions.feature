@regression
Feature: Advanced Interaction Commands
  As a QA engineer showing what Cypress can drive
  I want keyboard, scoping, iteration, property and event commands on real pages
  So that each command proves a user-visible behavior of SauceDemo

  Scenario: Should move focus through the login form with the keyboard
    Given the user navigates to the login page
    When the user presses Tab 3 times
    Then the focus should have moved through "username, password, login-button"

  @smoke
  Scenario: Should add a product scoped within its card
    Given the user is logged in and on the inventory page
    When the user adds "Sauce Labs Bike Light" to the cart from within its card
    Then only the card of "Sauce Labs Bike Light" should offer "Remove"
    And the cart badge should display "1"

  Scenario: Should match every listed price with the catalog
    Given the user is logged in and on the inventory page
    Then every product card should show the catalog price of its product

  Scenario: Should read form values through invoke and its
    Given the user navigates to the login page
    When the user types the default credentials without submitting
    Then the username and password fields should hold the typed values

  Scenario: Should sort products through a triggered change event
    Given the user is logged in and on the inventory page
    When the sort option "hilo" is set and a change event is triggered
    Then the product prices should be sorted in "descending" order
