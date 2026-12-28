// Rules of the PASS-* evidence and of the file names built from a test title. Pure functions, used by the
// hooks in e2e.js and by failureDiagnostics.js, and checked by cypress/unit/evidence.cy.js.

const NAME_LIMIT = 60;

// Specs with no page to capture: the API feature, its legacy mirror and the unit tests of the framework
const NO_PAGE_SPEC = /(^|[/\\])(4\.user_api\.(feature|cy\.js)|unit[/\\][^/\\]+\.cy\.js)$/;

const shortHash = (text) => {
  let hash = 5381;
  for (const char of text) hash = (hash * 33 + char.codePointAt(0)) >>> 0;
  return hash.toString(36).padStart(7, '0');
};

// Test title as a file name. A title cut at the limit ends with a hash of the whole title, so two long
// titles with the same start do not overwrite each other's file.
export function safeFileName(title) {
  const name = title.replace(/[^a-zA-Z0-9]/g, '-');
  if (name.length <= NAME_LIMIT) return name;
  const hash = shortHash(title);
  return `${name.substring(0, NAME_LIMIT - hash.length - 1)}-${hash}`;
}

// PASS-* evidence: headless runs only (capturing in `cypress open` freezes the runner UI),
// UI specs only — filtered by the exact spec path, not by a substring of the suite title
export function shouldCaptureEvidence({ state, isInteractive, spec }) {
  return state === 'passed' && !isInteractive && !NO_PAGE_SPEC.test(spec);
}

// Only a hung cy.screenshot() of the evidence itself may be ignored; any other error fails the test
export function isEvidenceCaptureError(capturingEvidence, err) {
  return capturingEvidence && err.message.includes('cy.screenshot()');
}
