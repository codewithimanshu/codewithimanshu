const sharp = require('sharp'),
  fs = require('fs');
(async () => {
  for (let mode of ['day', 'night']) {
    const asset = 'assets/hero' + (mode === 'night' ? '-night' : '');
    const frame = (n) => 'output/playwright/' + mode + '/' + String(n).padStart(3, '0') + '.png';
    fs.copyFileSync(frame(16), asset + '.png');
    let frames = [];
    for (let i = 3; i <= 32; i++) frames.push(await sharp(frame(i)).removeAlpha().raw().toBuffer());
    frames.push(...frames.slice(1, -1).reverse());
    let src = Buffer.concat(frames);
    await sharp(src, {
      raw: { width: 1200, height: 575 * frames.length, channels: 3, pageHeight: 575 },
    })
      .webp({ quality: 84, loop: 0, effort: 3, delay: frames.map(() => 68) })
      .toFile(asset + '.webp');
    let meta = await sharp(asset + '.webp', { animated: true }).metadata();
    console.log(mode, meta.pages, meta.pageHeight, fs.statSync(asset + '.webp').size);
    if (meta.pages !== 58) process.exit(1);
  }
})();
