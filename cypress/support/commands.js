// Custom commands — each one is used by a real Page Object or step (no showcase-only code).
// https://on.cypress.io/custom-commands
import loginPage from '../pages/1.LoginPage';

// Query: retried like cy.get, so assertions chained on it keep retrying until the element matches
Cypress.Commands.addQuery('getByTestId', function (testId, options = {}) {
  const getFn = cy.now('get', `[data-test="${testId}"]`, options);
  return (subject) => getFn(subject);
});

// Query: load state of every image in the subject. A query (not `.then`, which runs once) is re-read
// while a chained assertion retries, so an image that finishes loading late is still seen.
Cypress.Commands.addQuery('imageStates', () => ($images) =>
  Cypress._.map($images, (img) => ({ complete: img.complete, width: img.naturalWidth }))
);

// Query: trimmed visible text of every element in the subject, in DOM order. `parse` converts each
// text (e.g. "$9.99" to 9.99) inside the query, so the converted list is also re-read on retry.
Cypress.Commands.addQuery('texts', (parse = (text) => text) => ($elements) =>
  Cypress._.map($elements, (el) => parse(el.innerText.trim()))
);

// Query: how many elements of the subject share the top edge of the first one (items in the first row)
Cypress.Commands.addQuery('firstRowCount', () => ($elements) => {
  const tops = Cypress._.map($elements, (el) => Math.round(el.getBoundingClientRect().top));
  return tops.filter((top) => top === tops[0]).length;
});

// Parent command: UI login delegated to the Page Object (selectors stay in cypress/pages)
Cypress.Commands.add('login', (username, password) => {
  loginPage.login(username, password);
});

// Cached UI login for background steps: logs in once per user and restores cookies/storage for the
// next scenarios. The login feature itself never uses it, so auth regressions are not masked.
// The session is saved right after login (empty cart) and testIsolation clears state between
// scenarios before restoring it, so cart contents do not leak.
Cypress.Commands.add('loginBySession', (username, password) => {
  cy.session(
    [username],
    () => {
      loginPage.visit();
      cy.login(username, password);
      cy.url().should('include', '/inventory.html');
    },
    {
      validate() {
        cy.getCookie('session-username').its('value').should('eq', username);
      },
      cacheAcrossSpecs: true,
    }
  );
});

// Overwrite: `{ sensitive: true }` types the real value but shows a mask in the Command Log.
// Without the option the original command runs untouched.
Cypress.Commands.overwrite('type', (originalFn, element, text, options = {}) => {
  if (!options.sensitive) return originalFn(element, text, options);

  const { sensitive, ...typeOptions } = options;
  Cypress.log({ $el: element, name: 'type', message: '********' });
  return originalFn(element, text, { ...typeOptions, log: false });
});
