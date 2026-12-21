@regression
Feature: Responsive Layout by Device Viewport
  As a SauceDemo shopper on a phone, a tablet or a laptop
  I want the inventory to adapt to my screen
  So that I can still browse, open the menu and add products to the cart

  Background:
    Given the user is logged in and on the inventory page

  @smoke
  Scenario Outline: Should keep the purchase flow usable on <device>
    When the screen is set to the "<device>" preset
    Then the window should be <width> pixels wide
    And the inventory should show <columns> product(s) per row
    When the user opens and closes the side menu
    Then the side menu should be closed
    When the user adds the backpack to the cart
    Then the cart badge should display "1"

    Examples:
      | device     | width | columns |
      | iphone-x   | 375   | 1       |
      | ipad-2     | 768   | 1       |
      | macbook-15 | 1440  | 2       |
