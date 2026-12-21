const SESSION_COOKIE = 'session-username';

class LoginPage {
  elements = {
    usernameInput: () => cy.getByTestId('username'),
    passwordInput: () => cy.getByTestId('password'),
    loginButton: () => cy.getByTestId('login-button'),
    errorMessage: () => cy.getByTestId('error')
  };

  visit() {
    cy.visit('/');
  }

  // SauceDemo is a SPA: a cold load of any inner route answers HTTP 404 and the app still
  // renders it, applying its own session guard. The status is not the behavior under test.
  visitProtected(path) {
    cy.visit(path, { failOnStatusCode: false });
  }

  // Opens a protected page with no session cookie, so the app guard must redirect to login
  visitWithoutSession(path) {
    cy.clearCookies();
    this.visitProtected(path);
  }

  // The app treats the `session-username` cookie as the whole session (no server-side state)
  setSessionCookie(username) {
    cy.setCookie(SESSION_COOKIE, username);
  }

  clearSessionCookie() {
    cy.clearCookie(SESSION_COOKIE);
  }

  // Real keyboard Tab (cy.press), then yields the data-test of the element that got the focus
  pressTabAndGetFocusedTestId() {
    cy.press('Tab');
    return cy.focused().invoke('attr', 'data-test');
  }

  // Fills both fields and stops before submitting
  fillCredentials(username, password) {
    this.elements.usernameInput().clear().type(username);
    this.elements.passwordInput().clear().type(password, { sensitive: true });
  }

  login(username, password) {
    this.elements.usernameInput().clear().type(username);
    // `sensitive` is handled by the overwritten `type` command: masks the password in the log
    this.elements.passwordInput().clear().type(password, { sensitive: true });
    this.elements.loginButton().click();
  }
}

export default new LoginPage();