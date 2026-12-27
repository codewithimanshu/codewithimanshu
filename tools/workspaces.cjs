const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  { pathToFileURL } = require('node:url');
const base = 'https://codewithimanshu.github.io/',
  live = process.env.LIVE;
(async () => {
  const browser = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-gpu'],
  });
  try {
    for (let width of [1366, 390]) {
      const p = await browser.newPage({
        viewport: { width, height: 850 },
        isMobile: width < 500,
        hasTouch: width < 500,
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.goto(
        live
          ? base + 'codewithimanshu/'
          : pathToFileURL(path.resolve('index.html')).href,
        { timeout: 90000 },
      );
      await p.waitForSelector('body[data-scene=ready]');
      const rows = p.locator('.project-row'),
        slugs = new Set();
      for (let i = 0; i < 6; i++) {
        await p.selectOption('#space', String(i));
        await p.waitForTimeout(680);
        if (!live)
          await p.screenshot({
            path: 'output/playwright/studio-' + width + '-' + i + '.jpg',
            quality: 84,
          });
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        );
        await p.locator('.picker button').click();
        for (const s of await rows.evaluateAll((rs) =>
          rs.map((r) => r.dataset.open),
        ))
          slugs.add(s);
        await p.locator('#close').click();
      }
      assert.equal(slugs.size, 28);
      await p.locator('.sheet [data-open=index]').click();
      assert.equal(await rows.count(), 28);
      await p.fill('#findProject', 'RAG Visualizer');
      assert.equal(await p.locator('.project-row:visible').count(), 1);
      await p.fill('#findProject', '');
      for (let i = 0; i < 28; i++) {
        const row = rows.nth(i),
          slug = await row.getAttribute('data-open');
        await row.click();
        assert.equal(
          await p.locator('#panel .primary').getAttribute('href'),
          live ? base + slug + '/' : '../' + slug + '/index.html',
        );
        assert.equal(
          await p.locator('#panel .connect-link').getAttribute('href'),
          'https://github.com/codewithimanshu/' + slug,
        );
        assert(
          await p.evaluate(
            () =>
              document.querySelector('#drawer').scrollWidth <=
              document.querySelector('#drawer').clientWidth + 1,
          ),
        );
        await p.locator('#back').click();
      }
      assert.deepEqual(errors, []);
      console.log(
        width,
        'PASS six workspaces, search and all 28 demo + 28 source links',
      );
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
