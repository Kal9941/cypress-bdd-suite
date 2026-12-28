// Decisions of the Node events registered in cypress.config.js. CommonJS and free of Node modules, so the
// config can require it and cypress/unit/nodeEvents.cy.js can check it in the browser.

// The video of a spec is kept only when some attempt failed, even if a retry passed later
function shouldDeleteVideo(results) {
  if (!results || !results.video) return false;
  return !results.tests.some((test) => test.attempts.some((attempt) => attempt.state === 'failed'));
}

function adjustLaunchOptions(browser, launchOptions) {
  // Firefox has no CDP to clear the HTTP cache per scenario (see 8.network.steps.js): product
  // images (`max-age=600`) would come from cache and never reach cy.intercept (ROADMAP P2-12)
  if (browser.family === 'firefox') {
    launchOptions.preferences['browser.cache.disk.enable'] = false;
    launchOptions.preferences['browser.cache.memory.enable'] = false;
  }
  // The default headless window is smaller than the 1280x720 screen of the visual tests: the capture
  // would be cropped and show the scrollbars of the runner
  if (browser.name === 'chrome' && browser.isHeadless) {
    launchOptions.args.push('--window-size=1600,1000', '--force-device-scale-factor=1');
  }
  return launchOptions;
}

module.exports = { shouldDeleteVideo, adjustLaunchOptions };
