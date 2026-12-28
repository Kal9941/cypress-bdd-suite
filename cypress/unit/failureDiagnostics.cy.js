// Unit tests of cypress/support/failureDiagnostics.js, with a made-up failed test
import { writeFailureDiagnostic } from '../support/failureDiagnostics';

const FOLDER = 'cypress/reports/failures/';

// The files are recorded instead of written: a fake failure must not end up among the real reports
let files;
Cypress.Commands.overwrite('writeFile', (originalFn, path, content) => {
  files.push({ path, content });
});

const failedTest = (title, err = { message: 'boom' }) => ({ title, err, fullTitle: () => `Some feature ${title}` });
const mount = (html) => cy.document({ log: false }).then((doc) => { doc.body.innerHTML = html; });
const writtenFiles = () => cy.wrap(null, { log: false }).then(() => files);

describe('writeFailureDiagnostic', () => {
  beforeEach(() => {
    files = [];
  });

  it('Should write the test, the spec, the URL, the error and the DOM', () => {
    mount('<h1>Broken page</h1>');
    writeFailureDiagnostic(failedTest('Some title', { message: 'expected 1 to equal 2' }));
    writtenFiles().then(([{ path, content }]) => {
      expect(path).to.eq(`${FOLDER}Some-title.txt`);
      expect(content.split('\n').slice(0, 4)).to.deep.equal([
        'Test:  Some feature Some title',
        `Spec:  ${Cypress.spec.relative}`,
        'URL:   about:blank',
        'Error: expected 1 to equal 2',
      ]);
      expect(content).to.include('<h1>Broken page</h1>');
    });
  });

  it('Should clean the title and limit the file name to 60 characters', () => {
    writeFailureDiagnostic(failedTest('a/b: "c"?'));
    writeFailureDiagnostic(failedTest('x'.repeat(200)));
    writtenFiles().then(([short, long]) => {
      expect(short.path).to.eq(`${FOLDER}a-b---c--.txt`);
      expect(long.path.replace(FOLDER, '').replace('.txt', '')).to.match(/^x+-\w+$/).and.have.length(60);
    });
  });

  it('Should cut the DOM at 5000 characters', () => {
    mount(`<p>${'y'.repeat(9000)}</p>`);
    writeFailureDiagnostic(failedTest('Long page'));
    writtenFiles().then(([{ content }]) => {
      const dom = content.split('--- DOM (first 5000 chars) ---\n')[1];
      expect(dom).to.have.length(5000);
      expect(dom.startsWith('<body')).to.eq(true);
    });
  });

  it('Should report an unknown error when the test has none', () => {
    writeFailureDiagnostic(failedTest('No error', null));
    writtenFiles().then(([{ content }]) => {
      expect(content).to.include('Error: Unknown error');
    });
  });

  it('Should keep one file per test when long titles start the same way', () => {
    const start = 'same start '.repeat(6);
    writeFailureDiagnostic(failedTest(`${start}first`));
    writeFailureDiagnostic(failedTest(`${start}second`));
    writtenFiles().then(([first, second]) => {
      expect(first.path).to.not.eq(second.path);
    });
  });
});
