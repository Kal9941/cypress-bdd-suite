// Unit tests of cypress/support/nodeEvents.js: which videos are kept and how each browser is opened
import { adjustLaunchOptions, shouldDeleteVideo } from '../support/nodeEvents';

// One entry per test, each with the states of its attempts
const specResults = (...tests) => ({
  video: 'cypress/videos/spec.mp4',
  tests: tests.map((states) => ({ attempts: states.map((state) => ({ state })) })),
});
const launchOptions = () => ({ args: ['--existing'], preferences: { existing: true } });

describe('shouldDeleteVideo', () => {
  it('Should delete the video of a spec with no failure', () => {
    expect(shouldDeleteVideo(specResults(['passed'], ['passed']))).to.eq(true);
  });

  it('Should keep the video of a spec with a failed test', () => {
    expect(shouldDeleteVideo(specResults(['passed'], ['failed', 'failed', 'failed']))).to.eq(false);
  });

  it('Should keep the video of a test that passed only on a retry', () => {
    expect(shouldDeleteVideo(specResults(['failed', 'passed']))).to.eq(false);
  });

  it('Should do nothing when the spec ended with no results or no video', () => {
    expect(shouldDeleteVideo(undefined)).to.eq(false);
    expect(shouldDeleteVideo({ video: null, tests: [] })).to.eq(false);
  });
});

describe('adjustLaunchOptions', () => {
  it('Should open Firefox with the HTTP cache off', () => {
    const options = adjustLaunchOptions({ name: 'firefox', family: 'firefox', isHeadless: true }, launchOptions());
    expect(options).to.deep.equal({
      args: ['--existing'],
      preferences: { existing: true, 'browser.cache.disk.enable': false, 'browser.cache.memory.enable': false },
    });
  });

  it('Should open headless Chrome in a 1600x1000 window', () => {
    const options = adjustLaunchOptions({ name: 'chrome', family: 'chromium', isHeadless: true }, launchOptions());
    expect(options).to.deep.equal({
      args: ['--existing', '--window-size=1600,1000', '--force-device-scale-factor=1'],
      preferences: { existing: true },
    });
  });

  it('Should not change Chrome with a visible window', () => {
    const options = adjustLaunchOptions({ name: 'chrome', family: 'chromium', isHeadless: false }, launchOptions());
    expect(options).to.deep.equal(launchOptions());
  });
});
