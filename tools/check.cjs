const { chromium } = require('playwright');
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path'),
  url = require('node:url');
const room = url.pathToFileURL(path.resolve('index.html')).href;
const output = 'output/playwright';
fs.mkdirSync(output, { recursive: true });
(async () => {
  const browser = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-gpu'],
  });
  try {
    for (const [width, height, mode] of [
      [1440, 900, 'desktop'],
      [390, 844, 'phone'],
      [768, 1024, 'tablet'],
      [320, 640, 'poster'],
    ]) {
      const mobile = width < 800,
        errs = [];
      const p = await browser.newPage({
        viewport: { width, height },
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: mobile ? 'reduce' : 'no-preference',
      });
      p.setDefaultTimeout(90000);
      p.on('pageerror', (ex) => errs.push(ex.message));
      p.on('requestfailed', (r) => errs.push(r.url()));
      if (mode === 'poster')
        await p.addInitScript(() => {
          const orig = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return type === 'webgl2' ? null : orig.call(this, type, ...args);
          };
        });
      await p.goto(room);
      await p.evaluate(() => document.fonts.ready);
      const $ = (s) => p.locator(s);
      assert.equal(await $('body').getAttribute('data-scene'), mode === 'poster' ? 'poster' : 'ready');
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await p.screenshot({ path: output + '/' + mode + '.png', fullPage: false });
      const deskOffset = await p.evaluate(() =>
        Math.max(0, document.querySelector('.sheet').offsetHeight - innerHeight),
      );
      const desk = async () => p.evaluate((y) => scrollTo(0, y), deskOffset);
      await desk();
      async function control(selector) {
        const box = await $(selector).boundingBox();
        const x = box.x + box.width / 2,
          y = box.y + box.height / 2;
        if (mobile) await p.touchscreen.tap(x, y);
        else await p.mouse.click(x, y);
        assert.equal(await p.evaluate(() => window.scrollY), deskOffset, selector);
      }
      if (mode !== 'poster') {
        const pos = () => $('[data-spot="board"]').evaluate((b) => parseFloat(b.style.left));
        let x0 = await pos();
        await control('#right');
        await p.waitForFunction(
          (x) => Math.abs(parseFloat(document.querySelector('[data-spot=board]').style.left) - x) > 4,
          x0,
        );
        await control('#zoom');
        assert.equal(await $('#zoom').getAttribute('aria-pressed'), 'true');
        await control('#reset');
        await p.waitForFunction(
          (x) => Math.abs(parseFloat(document.querySelector('[data-spot=board]').style.left) - x) < 1,
          x0,
        );
        let rect = await $('#room').boundingBox(),
          x = rect.x + rect.width / 2,
          y = rect.y + rect.height / 2;
        await p.waitForTimeout(650);
        await p.mouse.move(x, y);
        await p.mouse.down();
        await p.mouse.move(x - 55, y + 6, { steps: 3 });
        await p.mouse.up();
        await p.waitForFunction(
          (x) => Math.abs(parseFloat(document.querySelector('[data-spot=board]').style.left) - x) > 3,
          x0,
        );
        await control('#reset');
      }
      await control('#night');
      await p.waitForTimeout(420);
      assert(await $('body').evaluate((b) => b.classList.contains('night')));
      if (mode === 'desktop') await p.screenshot({ path: output + '/night.png' });
      await control('#night');
      await p.evaluate(() => scrollTo(0, 0));
      await $('.sheet [data-open="index"]').click();
      assert.equal(await $('.project-row').count(), 28);
      await p.keyboard.press('Escape');
      await $('[data-open="contact"]').click();
      assert.equal(await $('.connect-link').count(), 4);
      await $('#close').click();
      for (const spot of ['monitor', 'board', 'laptop']) {
        await desk();
        const marker = $('[data-spot=' + spot + ']');
        await mobileTap(marker, mobile);
        await $('#drawer').waitFor();
        assert((await $('#panelTitle').innerText()).length > 5);
        if (spot === 'laptop' && fs.existsSync('../coding-agent-cookbook/index.html')) {
          await $('#panel .primary').click();
          await p.waitForURL('**/coding-agent-cookbook/index.html');
          await $('#app').scrollIntoViewIfNeeded();
          const btn = p.frameLocator('#app').getByRole('button', { name: 'Start free trial' });
          async function tapButton() {
            await btn.waitFor();
            let b = await btn.boundingBox(),
              x = b.x + b.width / 2,
              y = b.y + b.height / 2;
            if (mobile) await p.touchscreen.tap(x, y);
            else await p.mouse.click(x, y);
          }
          await tapButton();
          await p.getByRole('status').filter({ hasText: 'Tap blocked' }).waitFor();
          await $('#inspect').click();
          await $('#patch').click();
          await p.frameLocator('#app').locator('.app.inspect').waitFor();
          await $('#app').scrollIntoViewIfNeeded();
          await tapButton();
          await p.getByRole('status').filter({ hasText: 'Sign up opened' }).waitFor();
          console.log(mode, 'room → cookbook → blocked → repaired');
        } else await $('#close').click();
      }
      assert.deepEqual(errs, []);
      await p.close();
      console.log(mode, 'passed');
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
async function mobileTap(el, mobile) {
  if (mobile) await el.tap();
  else await el.click();
}
