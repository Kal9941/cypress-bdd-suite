@regression @a11y
Feature: Accessibility Tests
  As a user of assistive technology
  I want every page of the store to follow the accessibility rules
  So that I can sign in and buy without barriers

  # Every impact level is checked. The known violations of SauceDemo are listed per page, with the
  # reason, in cypress/fixtures/a11y-known-violations.json. The list is compared exactly: a new violation
  # fails, and so does a known one that SauceDemo fixes, so the list is always up to date.
  Scenario Outline: Should have only the known accessibility violations on the <page> page
    Given the "<page>" page is ready to be audited
    Then the "<page>" page should have only the known accessibility violations

    @smoke
    Examples:
      | page  |
      | login |

    Examples:
      | page           |
      | inventory      |
      | open menu      |
      | product        |
      | cart           |
      | checkout       |
      | overview       |
      | order complete |
      | login error    |
      | checkout error |
