// Unit tests of cypress/support/commands.js on a blank page: no site is opened

const mount = (html) => cy.document({ log: false }).then((doc) => { doc.body.innerHTML = html; });

// Changes the page after the query has already run at least once, so only a retried query passes
const later = (change) => cy.document({ log: false }).then((doc) => { setTimeout(() => change(doc), 400); });

const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const BROKEN = 'data:image/png;base64,AAAA';

describe('getByTestId', () => {
  it('Should find only the exact data-test value', () => {
    mount('<p data-test="total-label">no</p><p data-test="total">yes</p><p id="total">no</p>');
    cy.getByTestId('total').should('have.length', 1).and('have.text', 'yes');
  });

  it('Should wait for an element that shows up later', () => {
    mount('<main></main>');
    cy.getByTestId('late').should('not.exist');
    later((doc) => { doc.querySelector('main').innerHTML = '<p data-test="late">here</p>'; });
    cy.getByTestId('late').should('have.text', 'here');
  });
});

describe('imageStates', () => {
  it('Should tell a loaded image from a broken one', () => {
    mount(`<img src="${PIXEL}"><img src="${BROKEN}">`);
    cy.get('img').imageStates().should('deep.equal', [
      { complete: true, width: 1 },
      { complete: true, width: 0 },
    ]);
  });

  it('Should read again an image that finishes loading later', () => {
    mount('<img>');
    cy.get('img').imageStates().should('deep.equal', [{ complete: true, width: 0 }]);
    later((doc) => { doc.querySelector('img').src = PIXEL; });
    cy.get('img').imageStates().should('deep.equal', [{ complete: true, width: 1 }]);
  });
});

describe('texts', () => {
  it('Should trim every text and keep the screen order', () => {
    mount('<pre>  Onesie </pre><pre>\n Backpack</pre><pre>Fleece Jacket</pre>');
    cy.get('pre').texts().should('deep.equal', ['Onesie', 'Backpack', 'Fleece Jacket']);
  });

  it('Should convert each text and read again a value that changes', () => {
    const toNumber = (price) => Number(price.replace('$', ''));
    mount('<p>$9.99</p><p>$15.99</p>');
    cy.get('p').texts(toNumber).should('deep.equal', [9.99, 15.99]);
    later((doc) => { doc.querySelector('p').innerText = '$7.50'; });
    cy.get('p').texts(toNumber).should('deep.equal', [7.5, 15.99]);
  });
});

describe('firstRowCount', () => {
  const grid = (columns) => {
    const cards = '<i style="height:20px"></i>'.repeat(5);
    return `<div style="display:grid;grid-template-columns:repeat(${columns},50px)">${cards}</div>`;
  };

  it('Should count only the items of the first row', () => {
    mount(grid(3));
    cy.get('i').should('have.length', 5).firstRowCount().should('eq', 3);
  });

  it('Should count one item in a single column', () => {
    mount(grid(1));
    cy.get('i').should('have.length', 5).firstRowCount().should('eq', 1);
  });
});

describe('type', () => {
  const VALUE = 'typed-value-123';

  // Everything the Command Log got while typing, as text
  const recordLogs = () => {
    const logs = [];
    cy.on('log:added', ({ name, message }) => logs.push({ name, message: String(message) }));
    return logs;
  };

  it('Should type a sensitive value and never show it in the log', () => {
    mount('<input>');
    const logs = recordLogs();
    cy.get('input').type(VALUE, { sensitive: true }).then(($input) => {
      const typeLogs = logs.filter(({ name }) => name === 'type').map(({ message }) => message);
      const leaked = logs.some(({ message }) => message.includes(VALUE));
      expect($input.val() === VALUE, 'the real value was typed').to.eq(true);
      expect(typeLogs).to.deep.equal(['********']);
      expect(leaked, 'value shown in the log').to.eq(false);
    });
  });

  it('Should keep the original command without the option', () => {
    mount('<input>');
    const logs = recordLogs();
    cy.get('input').type(VALUE).then(($input) => {
      const typeLogs = logs.filter(({ name }) => name === 'type').map(({ message }) => message);
      expect($input.val()).to.eq(VALUE);
      expect(typeLogs).to.deep.equal([VALUE]);
    });
  });
});
