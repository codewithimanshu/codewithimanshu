const { chromium } = require('playwright');
const fs = require('fs'),
  path = require('path'),
  url = require('url'),
  assert = require('assert');
const base = url.pathToFileURL(path.resolve('index.html')).href;
(async () => {
  const browser = await chromium.launch({
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  });
  try {
    let p = await browser.newPage({ viewport: { width: 1200, height: 575 }, deviceScaleFactor: 1 });
    p.on('pageerror', (e) => console.error(e.message));
    await p.goto(base + '?render');
    await p.evaluate(() => document.fonts.ready);
    assert.equal(await p.locator('body').getAttribute('data-scene'), 'ready');
    await p.addStyleTag({
      content: `*{transition:none!important}header,footer,.spot,.desk-controls{display:none!important}html,body,.sheet,main{height:575px!important;min-height:575px!important}
.sheet{display:block;padding:0 64px}#stage{inset:0 0 0 0}
.scene{inset:7px -3% 7px 40%}h1{font-size:94px;letter-spacing:-.075em}.intro{padding:0}
.intro p{font-size:19px;line-height:1.49;max-width:27em;margin:25px 0}
.kicker{margin-bottom:28px;font-size:15px}
.primary{font-size:16px;padding:14px 22px}.intro p{color:var(--ink);font:500 17px Plex,monospace}.night .primary{color:#162b27}`,
    });
    await p.evaluate(() => {
      document.querySelector('.intro p').textContent = '@codewithimanshu';
      document.querySelector('.primary').firstChild.nodeValue = 'Explore the 3D room ';
    });
    for (let dark of [false, true]) {
      if (dark) await p.locator('#night').evaluate((b) => b.click());
      let suffix = dark ? '-night' : '';
      await p.evaluate(() => window.drawStudioFrame(0.62));
      await p.screenshot({ path: 'assets/hero' + suffix + '.png' });
      console.log('hero saved', suffix);
    }
    let tag = await p.addStyleTag({
      content: '#stage{inset:auto;position:relative;width:1035px;height:900px;flex-shrink:0}',
    });
    for (let variant of ['night', 'day']) {
      if (variant === 'day') await p.locator('#night').evaluate((b) => b.click());
      await p.waitForTimeout(270);
      const data = await p.evaluate(() => window.drawStudioFrame(0.62));
      fs.writeFileSync('assets/room-' + variant + '.png', Buffer.from(data.split(',')[1], 'base64'));
      console.log('poster saved', variant);
    }
    await tag.evaluate((el) => el.remove());
    if (process.argv.includes('--motion')) {
      for (let variant of ['day', 'night']) {
        if (variant === 'night') await p.locator('#night').evaluate((b) => b.click());
        const dir = 'output/playwright/' + variant;
        fs.mkdirSync(dir, { recursive: true });
        for (let i = 0; i < 33; i++) {
          let angle = 0.62 - 0.28 * Math.cos((Math.PI * i) / 32);
          await p.evaluate((a) => window.drawStudioFrame(a), angle);
          await p.screenshot({ path: dir + '/' + String(i).padStart(3, '0') + '.png' });
        }
        console.log('motion captured', variant);
      }
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
