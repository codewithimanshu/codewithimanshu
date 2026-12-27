const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

const root = resolve(__dirname, '..');
const start = process.env.TOUR_URL || pathToFileURL(resolve(root, 'index.html')).href;
const output = resolve(root, 'output/playwright');
mkdirSync(output, { recursive: true });

async function walkthrough(browser, mode, width, height) {
  const mobile = mode === 'mobile';
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: 'no-preference',
  });
  const errors = [];
  page.setDefaultTimeout(90000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('requestfailed', (r) => errors.push(r.url() + ' ' + r.failure()?.errorText));
  const $ = (selector) => page.locator(selector);
  const press = (selector) => (mobile ? $(selector).tap() : $(selector).click());
  const capture = (name) =>
    page.screenshot({ path: resolve(output, 'tour-' + mode + '-' + name + '.png') });
  async function stop(progress, cut, name) {
    await page.waitForFunction(
      ([v, step]) => {
        const offset = Math.max(0, document.querySelector('.sheet').offsetHeight - innerHeight);
        const length = document.documentElement.scrollHeight - innerHeight - offset;
        return (
          Math.abs(scrollY - (offset + v * length)) < 3 &&
          document.querySelector('#cinema').dataset.cut === String(step)
        );
      },
      [progress, cut],
    );
    await page.waitForTimeout(450);
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'Horizontal overflow',
    );
    assert(await $('#lens #room').isVisible());
    if (cut === 3) await page.waitForSelector('#trialDemo[src]:not([inert])');
    await capture(name);
    console.log(mode, name, 'reached', progress);
  }
  try {
    console.log(mode, 'loading');
    await page.goto(start, { waitUntil: 'commit' });
    await page.waitForSelector('body[data-scene=ready]');
    await page.evaluate(() => document.fonts.ready);
    await $('#enter').waitFor();
    assert.equal(await $('body').getAttribute('data-scene'), 'ready');
    console.log('ready');
    await press('#enter');
    await stop(0.34, 1, 'seat');
    await press('#advance');
    await stop(0.64, 2, 'laptop');
    await press('#screenKey');
    await stop(1, 3, 'exercise');
    const trial = page.frameLocator('#trialDemo');
    const button = trial.getByRole('button', { name: 'Start free trial' });
    async function trySignup() {
      await page.waitForSelector('#trialDemo[src]:not([inert])');
      await button.waitFor();
      await button.evaluate(async el => {
        await el.ownerDocument.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      const box = await button.boundingBox();
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      assert(x > 0 && y > 0 && x < width && y < height, 'Trial button outside viewport');
      // Intentionally send a physical pointer at the button, even if a layer intercepts it.
      if (mobile) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
    }
    await trySignup();
    await $('#action')
      .filter({ hasText: /reveal/i })
      .waitFor();
    await press('#action');
    await trial.locator('.app.inspect').waitFor();
    await capture('inspect');
    await press('#action');
    await page.waitForFunction(() =>
      [...document.querySelectorAll('iframe')].some((f) => f.src.includes('/solution/')),
    );
    await page.waitForFunction(() => document.querySelector('#trialDemo').contentWindow !== null);
    const appFrame = await (await $('#trialDemo').elementHandle()).contentFrame();
    await appFrame.waitForURL('**/solution/index.html');
    await trial.locator('.app:not(.inspect)').waitFor();
    await trySignup();
    await trial.locator('#signup').waitFor();
    await $('#step')
      .filter({ hasText: /verified/i })
      .waitFor();
    await capture('verified');
    await press('#exitTour');
    await $('#cinema').waitFor({ state: 'hidden' });
    await $('#stage #room').waitFor();
    await page.waitForFunction(() => scrollY < 2 && !document.querySelector('.sheet').inert);
    assert.deepEqual(errors, []);
    console.log(mode, 'PASS blocked → revealed → repaired → verified → exited');
  } catch (e) {
    await capture('failure').catch(() => {});
    console.error(mode, errors);
    throw e;
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu'] });
  try {
    for (const mode of [
      ['desktop', 1440, 900],
      ['mobile', 390, 844],
    ]) {
      if (!process.env.TOUR_MODE || process.env.TOUR_MODE === mode[0])
        await walkthrough(browser, ...mode);
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
