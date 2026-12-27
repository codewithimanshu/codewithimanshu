import { paint, rand, pick } from './kit.js';
export function landscape(dark = false) {
  return paint(768, 624, (c, w, h) => {
    let sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, dark ? '#121f45' : '#73bfd7');
    sky.addColorStop(0.8, dark ? '#9a6f91' : '#ffedbe');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    function disc(x, y, r, col) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    if (dark) for (let i = 0; i < 110; i++) disc(rand() * w, rand() * 400, rand() * 2.6, '#fff7cd');
    disc(532, 145, 70, dark ? '#fff2d3' : '#fff8c4');
    if (!dark)
      for (let [x, y] of [
        [80, 110],
        [265, 200],
        [655, 240],
      ]) {
        c.fillStyle = '#fff7dd';
        c.beginPath();
        c.roundRect(x - 60, y, 175, 19, 10);
        c.fill();
        disc(x + 20, y - 5, 27, '#fff7dd');
        disc(x + 59, y - 6, 20, '#fff7dd');
      }
    const palette = dark
      ? ['#505581', '#303f68', '#203458', '#12243e']
      : ['#8fb7b3', '#639e97', '#397875', '#225859'];
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) {
        let y = 307 + i * 70 + 50 * Math.sin(x / 100 + i * 4) + 30 * Math.cos(x / 51 + i);
        c.lineTo(x, y);
        if (i > 1 && x % 12 === 0) c.lineTo(x + 4, y - rand() * 55);
      }
      c.lineTo(w, h);
      c.fillStyle = palette[i];
      c.closePath();
      c.fill();
    }
  });
}
export function screen(laptop) {
  return paint(1024, 624, (c, w, h) => {
    c.fillStyle = laptop ? '#122b31' : '#122a2a';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#284444';
    c.fillRect(0, 0, w, 60);
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ['#ff7149', '#ffcf65', '#9bcd91'][i];
      c.beginPath();
      c.arc(33 + 33 * i, 30, 9, 0, 7);
      c.fill();
    }
    c.font = '22px monospace';
    c.fillStyle = '#b4d4c4';
    c.fillText(laptop ? '~/cookbook' : 'studio / motion', 410, 38);
    if (laptop) {
      c.fillStyle = '#3d6058';
      c.fillRect(0, 60, 165, 564);
      for (let i = 0; i < 11; i++) {
        c.fillStyle = '#94bfa3';
        c.fillRect(28, 102 + i * 40, 55 + rand() * 60, 13);
      }
      for (let i = 0; i < 10; i++) {
        let x = 205 + [0, 36, 72, 72, 36, 0, 0, 36, 36, 0][i];
        for (let j = 0; j < 2 + (i % 3); j++) {
          let d = 40 + rand() * 149;
          c.fillStyle = pick(['#74cfd6', '#f3c859', '#fe926c', '#d3dbc7', '#91d895']);
          c.fillRect(x, 106 + i * 39, d, 17);
          x += d + 20;
        }
      }
      c.fillStyle = '#88e6a8';
      c.font = 'bold 37px monospace';
      c.fillText('>  4 checks passed', 214, 556);
    } else {
      c.fillStyle = '#f8e5be';
      c.font = 'bold 45px monospace';
      c.fillText('HK', 48, 134);
      c.font = '28px monospace';
      c.fillText('01 / 08', 838, 134);
      for (let k = 0; k < 22; k++) {
        c.beginPath();
        c.moveTo(0, 340 + k * 11);
        for (let x = 0; x <= w; x += 3)
          c.lineTo(
            x,
            365 +
              Math.sin(x * 0.009 + k * 0.102) * Math.sin(x * 0.00306) * 158 +
              Math.cos(x * 0.015 + k * 0.22) * 29 +
              k * 8,
          );
        c.lineWidth = 6;
        c.strokeStyle = k < 9 ? '#ff8148' : k < 14 ? '#ffce7d' : '#87c7ad';
        c.stroke();
      }
    }
  });
}
export function print() {
  return paint(
    480,
    635,
    (c, w, h) => {
      c.fillStyle = '#fff6dd';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#162d27';
      c.font = '900 144px Helvetica,Arial';
      c.fillText('HK.', 34, 151);
      c.fillRect(36, 182, 400, 6);
      c.fillStyle = '#fc5224';
      c.beginPath();
      c.arc(239, 400, 170, 0, Math.PI * 2);
      c.fill();
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 2 ? '#fff6dd' : '#19372c';
        c.beginPath();
        c.moveTo(0, 346 + 36 * i);
        c.lineTo(178, 291 + 46 * i);
        c.lineTo(322, 397 + 34 * i);
        c.lineTo(480, 337 + 38 * i);
        c.lineTo(480, 635);
        c.lineTo(0, 635);
        c.fill();
      }
    },
    false,
  );
}
export function rug() {
  return paint(
    800,
    460,
    (c, w, h) => {
      c.fillStyle = '#fce9b9';
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) {
        c.fillStyle = i % 3 === 0 ? '#df7140' : '#134843';
        c.fillRect(31 + i * 90, 30, 7, 400);
      }
      c.strokeStyle = '#164039';
      c.lineWidth = 9;
      c.strokeRect(16, 15, 768, 430);
      c.strokeStyle = '#d57240';
      c.lineWidth = 4;
      c.strokeRect(31, 30, 738, 400);
      for (let y = 0; y < h; y += 5) {
        c.fillStyle = '#613a241a';
        c.fillRect(0, y, w, 2);
      }
    },
    false,
  );
}
export function vinyl() {
  return paint(
    384,
    384,
    (c, w, h) => {
      c.fillStyle = '#f5b545';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#e64927';
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(188, 186, 158 - i * 32, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = i % 2 ? '#173935' : '#ffe3a4';
      }
    },
    false,
  );
}
