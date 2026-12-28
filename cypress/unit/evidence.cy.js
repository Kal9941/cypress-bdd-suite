// Unit tests of cypress/support/evidence.js: when the PASS-* screenshot is taken and which error it may ignore
import { isEvidenceCaptureError, shouldCaptureEvidence } from '../support/evidence';

const passedUiTest = { state: 'passed', isInteractive: false, spec: 'cypress/e2e/2.cart.feature' };

describe('shouldCaptureEvidence', () => {
  it('Should capture a UI test that passed in a headless run', () => {
    expect(shouldCaptureEvidence(passedUiTest)).to.eq(true);
  });

  it('Should not capture a test that failed', () => {
    expect(shouldCaptureEvidence({ ...passedUiTest, state: 'failed' })).to.eq(false);
  });

  it('Should not capture in the interactive runner', () => {
    expect(shouldCaptureEvidence({ ...passedUiTest, isInteractive: true })).to.eq(false);
  });

  it('Should not capture the API specs, whatever the path separator', () => {
    const apiSpecs = [
      'cypress/e2e/4.user_api.feature',
      'cypress\\e2e\\4.user_api.feature',
      'cypress/e2e/v1_legacy/4.user_api.cy.js',
      'cypress\\e2e\\v1_legacy\\4.user_api.cy.js',
    ];
    apiSpecs.forEach((spec) => expect(shouldCaptureEvidence({ ...passedUiTest, spec }), spec).to.eq(false));
  });

  it('Should capture a spec whose name only looks like the API one', () => {
    const uiSpecs = ['cypress/e2e/14.user_api.feature', 'cypress/e2e/4.user_api_page.feature'];
    uiSpecs.forEach((spec) => expect(shouldCaptureEvidence({ ...passedUiTest, spec }), spec).to.eq(true));
  });
});

describe('isEvidenceCaptureError', () => {
  const hungScreenshot = new Error('`cy.screenshot()` timed out waiting `5000ms` to complete.');

  it('Should tolerate a hung screenshot while the evidence is captured', () => {
    expect(isEvidenceCaptureError(true, hungScreenshot)).to.eq(true);
  });

  it('Should not tolerate the same error outside the evidence', () => {
    expect(isEvidenceCaptureError(false, hungScreenshot)).to.eq(false);
  });

  it('Should not tolerate any other error while the evidence is captured', () => {
    expect(isEvidenceCaptureError(true, new Error('expected 1 to equal 2'))).to.eq(false);
  });
});
