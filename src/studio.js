import * as T from 'three';
import {
  world,
  paint,
  material,
  group,
  box,
  cyl,
  oval,
  ring,
  path,
  flat,
  rand,
  pick,
  contact,
  batch,
} from './kit.js';
import { landscape, screen, print, rug, vinyl } from './art.js';
const pi = Math.PI,
  wood = 0xc17c49,
  maple = 0xf0b774,
  walnut = 0x7d432c,
  trim = 0xf4deab,
  ink = 0x19312e,
  black = 0x152326,
  ivory = 0xffefca,
  orange = 0xfe5425;
const bookColors = [0xf7bb38, 0xf85325, 0x35646a, 0x9da78a, 0xe8d1a2, 0x284650];
function plant(x, y, z, s, color, p = world) {
  let a = group(x, y, z, p);
  a.scale.setScalar(s);
  contact(0, 0, 0, 1.24, 1.05, 0.46, a);
  cyl(0, 0.27, 0, 0.37, 0.27, 0.54, color, a);
  cyl(0, 0.49, 0, 0.394, 0.392, 0.11, color, a);
  cyl(0, 0.549, 0, 0.336, 0.335, 0.02, 0x492b1b, a);
  for (let i = 0; i < 14; i++) {
    let b = group(0, 0.53, 0, a, i * 2.4),
      h = 0.57 + rand() * 0.77,
      lean = 0.24 + rand() * 0.74;
    const dx = Math.sin(lean) * h,
      dy = Math.cos(lean) * h;
    path(
      [
        [0, 0, 0],
        [dx * 0.24, dy * 0.52, 0],
        [dx * 0.75, dy * 0.94, 0],
      ],
      0.012,
      0x356137,
      b,
    );
    const leaf = oval(
      dx * 0.71,
      dy * 0.83,
      0,
      h * 0.118,
      h * 0.44,
      h * 0.19,
      pick([0x316746, 0x588448, 0x719d47, 0x88a854, 0x236450]),
      b,
    );
    leaf.rotation.z = -lean - 0.23;
  }
}
function books(x, y, z, n, p = world) {
  for (let i = 0; i < n; i++) {
    let h = 0.38 + rand() * 0.29,
      w = 0.09 + rand() * 0.088;
    let b = group(x + w / 2, y, z, p);
    box(0, h * 0.5, 0, w, h, 0.35, pick(bookColors), 0.015, b);
    box(0, h - 0.08, 0.178, w * 0.71, 0.026, 0.009, ivory, 0, b);
    box(0, 0.07, 0.177, w * 0.87, 0.016, 0.01, ivory, 0, b);
    x += w + 0.007;
  }
}
function drawers(x, y, z, n, w, d, h) {
  box(x, y + h / 2, z, w, h, d, wood, 0.045);
  for (let i = 0; i < n; i++) {
    let yy = y + ((i + 0.5) * h) / n;
    box(x, yy, z + d / 2, w - 0.07, h / n - 0.036, 0.06, maple, 0.03);
    box(x, yy, z + d / 2 + 0.04, w * 0.24, 0.05, 0.07, walnut, 0.02);
  }
  contact(x, y, z, 1.83 * w, 1.85 * d, 0.6);
}
export function studio() {
  // Floating oak floor and two walls.
  box(0, -0.252, 0, 8.34, 0.46, 6.64, walnut, 0.14);
  box(0, -0.105, 0, 8.4, 0.21, 6.66, wood, 0.085);
  for (let i = 0; i < 15; i++) {
    let z = -3.04 + i * 0.429;
    let edge = -4.12;
    for (let w of [1.6 + (i % 4) * 0.9, 2.69, 8.24]) {
      w = Math.min(4.12 - edge, w);
      if (w < 0.02) break;
      box(
        edge + w / 2,
        0.01,
        z,
        w - 0.012,
        0.069,
        0.421,
        pick([0xe5a865, 0xe6af75, 0xeaa660, 0xdaa164, 0xe2a15c]),
        0.012,
      );
      edge += w;
    }
  }
  box(0, 2.48, -3.18, 8.33, 5, 0.22, 0x678c79, 0.052);
  box(-4.06, 2.48, 0, 0.22, 5, 6.52, 0xf5dbad, 0.05);
  box(-0.005, 5.005, -3.18, 8.38, 0.13, 0.27, 0x375c4d, 0.04);
  box(-4.06, 5, 0, 0.27, 0.13, 6.58, trim, 0.04);
  box(-4.055, 2.49, 3.225, 0.25, 5, 0.14, trim, 0.04);
  box(4.1, 2.49, -3.175, 0.15, 5, 0.245, 0x375c4d, 0.04);
  box(0, 0.17, -3, 8.12, 0.26, 0.14, 0x305649, 0.018);
  box(-3.91, 0.17, 0.17, 0.12, 0.26, 6.17, wood, 0.02);
  contact(0, 0.05, -2.7, 11, 3, 0.4);
  contact(-3.74, 0.05, 0, 1.75, 9, 0.4);
  // Inset picture window.
  const win = group(-3.918, 2.91, 0.59, world, pi / 2);
  let day = landscape(false),
    night = landscape(true);
  const sky = flat(0, 0, 0.015, 3.65, 2.92, day, win);
  for (let x of [-1.875, -0.535, 0.73, 1.875])
    box(x, 0, 0.115, Math.abs(x) > 1 ? 0.155 : 0.07, 3.13, 0.195, ivory, 0.018, win);
  for (let y of [-1.49, 0.43, 1.49])
    box(0, y, 0.107, 3.84, y === 0.43 ? 0.076 : 0.124, 0.175, ivory, 0.018, win);
  box(0, -1.59, 0.19, 4.23, 0.143, 0.56, maple, 0.04, win);
  box(0, 1.66, 0.15, 4.06, 0.14, 0.31, wood, 0.02, win);
  for (let i = 0; i < 4; i++)
    box(0, 1.53 - i * 0.075, 0.225, 3.94, 0.051, 0.195, maple, 0.01, win).rotation.x = -0.36;
  for (let x of [-1.06, 1.06]) box(x, 1.48, 0.319, 0.04, 0.36, 0.03, walnut, 0, win);
  plant(-1.36, -1.52, 0.265, 0.45, orange, win);
  // Cream rug with stitched edges.
  box(0.08, 0.066, 1.04, 5.02, 0.041, 3.04, trim, 0.018);
  flat(0.08, 0.09, 1.04, 4.992, 3.01, rug(), world, 0, -pi / 2);
  for (let x of [-2.5, 2.66])
    for (let k = 0; k < 31; k++) box(x, 0.072, -0.44 + 0.099 * k, 0.164, 0.025, 0.047, ivory, 0.009);
  // Little gallery on the rear wall.
  box(2.97, 3.45, -2.97, 1.59, 2.1, 0.14, walnut, 0.037);
  flat(2.97, 3.45, -2.884, 1.431, 1.94, print());
  box(1.11, 3.78, -2.951, 1.49, 1.36, 0.125, wood, 0.04);
  box(1.11, 3.78, -2.88, 1.37, 1.24, 0.04, 0xc79260, 0.01);
  for (let [x, y, c, r] of [
    [0.812, 4.032, ivory, -0.105],
    [1.42, 3.849, 0xffce47, 0.19],
    [1.14, 3.544, 0xfe8059, -0.1],
  ]) {
    let paper = group(x, y, -2.822);
    paper.rotation.z = r;
    box(0, 0, 0, 0.427, 0.446, 0.036, c, 0.02, paper);
    for (let k = 0; k < 3; k++)
      box(-0.012, -k * 0.062 + 0.048, 0.026, 0.286 - k * 0.031, 0.014, 0.005, walnut, 0, paper);
    oval(0, 0.166, 0.052, 0.034, 0.034, 0.038, ink, paper);
  }
  box(-1.806, 3.77, -2.714, 3.86, 0.15, 0.672, maple, 0.045);
  for (let x of [-3.02, -0.49]) box(x, 3.57, -2.876, 0.12, 0.33, 0.279, walnut, 0.02);
  books(-2.77, 3.853, -2.67, 8);
  plant(-3.245, 3.852, -2.698, 0.52, ivory);
  for (let k = 0; k < 3; k++) {
    let x = -3.24 + k * 0.16;
    path(
      [
        [x, 4.026, -2.6],
        [x, 3.91, -2.314],
        [x + 0.03, 3.38, -2.322],
        [x, 3.135 + k * 0.115, -2.323],
      ],
      0.016,
      0x39692e,
    );
    for (let j = 0; j < 6 - k; j++)
      oval(
        x + (j % 2 ? 0.05 : -0.05),
        3.85 - 0.134 * j,
        -2.293,
        0.079,
        0.1,
        0.05,
        j % 2 ? 0x71ab47 : 0x376641,
      );
  }
  box(-1.015, 4.196, -2.798, 0.645, 0.691, 0.079, ink, 0.012);
  flat(-1.015, 4.196, -2.75, 0.592, 0.63, vinyl());
  cyl(-0.39, 4.032, -2.634, 0.144, 0.144, 0.366, ink);
  cyl(-0.39, 4.209, -2.634, 0.144, 0.144, 0.021, orange);
  // Record player and cabinet.
  drawers(3.034, 0.082, -2.24, 2, 1.505, 1.285, 1.25);
  box(3.033, 0.133 + 1.251, -2.232, 1.594, 0.102, 1.393, maple, 0.028);
  let record = group(3.05, 1.441, -2.23);
  box(0, 0.087, 0, 1.231, 0.166, 0.892, ink, 0.034, record);
  cyl(-0.121, 0.192, 0, 0.38, 0.38, 0.044, black, record, 48);
  cyl(-0.121, 0.217, 0, 0.119, 0.119, 0.015, orange, record);
  cyl(-0.121, 0.231, 0, 0.032, 0.032, 0.028, ivory, record);
  path(
    [
      [0.46, 0.2, -0.28],
      [0.46, 0.284, -0.25],
      [0.216, 0.254, 0.135],
    ],
    0.023,
    ivory,
    record,
  );
  box(0.216, 0.236, 0.135, 0.076, 0.066, 0.086, trim, 0.009, record);
  plant(3.256, 0.046, -0.347, 1.341, 0xc2633c);
  // Desk, cabinets, lights.
  box(-0.53, 1.557, -1.558, 5.31, 0.21, 2.068, maple, 0.063);
  box(-0.53, 1.429, -1.558, 5.13, 0.096, 1.925, walnut, 0.026);
  drawers(-2.52, 0.073, -1.598, 3, 1.042, 1.669, 1.341);
  for (let z of [-2.29, -0.801]) {
    box(1.793, 0.772, z, 0.159, 1.348, 0.159, ink, 0.026);
    contact(1.793, 0.049, z, 0.87, 0.698, 0.42);
  }
  box(1.793, 0.145, -1.546, 0.196, 0.162, 1.676, ink, 0.035);
  contact(-0.42, 0.049, -1.352, 6.91, 3.684, 0.47);
  const top = 1.668;
  box(-0.088, top + 0.016, -1.395, 2.688, 0.032, 1.353, 0x254338, 0.016);
  // Monitor and keyboard.
  let display = group(0.085, top, -2.07);
  box(0, 0.051, 0, 0.849, 0.093, 0.569, ink, 0.04, display);
  box(0, 0.376, -0.012, 0.208, 0.602, 0.168, ink, 0.034, display);
  box(0, 1.112, 0, 2.51, 1.51, 0.177, black, 0.077, display);
  const monitor = flat(0, 1.133, 0.093, 2.346, 1.343, screen(false), display);
  oval(0, 0.428, 0.09, 0.03, 0.014, 0.016, ivory, display);
  contact(0, 0.011, 0, 2.649, 1.052, 0.671, display);
  let kb = group(-0.054, 1.712, -1.087, world, -0.032);
  box(0, 0.041, 0, 1.426, 0.079, 0.481, ivory, 0.036, kb);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 13; j++) {
      if (i === 3 && j > 3 && j < 9) continue;
      box(
        j * 0.104 - 0.624,
        0.095,
        i * 0.105 - 0.158,
        i === 3 && j === 3 ? 0.613 : 0.089,
        0.043,
        0.084,
        (i === 0 && j === 0) || (j === 12 && i === 2) ? orange : j > 10 ? ink : 0xd7d4b8,
        0.009,
        kb,
      ).position.x += i === 3 && j === 3 ? 0.26 : 0;
    }
  oval(0.972, 1.787, -1.103, 0.145, 0.093, 0.202, 0xe9e0c8);
  let laptop = group(-1.95, top + 0.018, -1.219, world, 0.258);
  contact(0, 0.006, 0, 2.61, 1.73, 0.51, laptop);
  box(0, 0.055, 0, 1.479, 0.074, 0.916, 0x9bb4ac, 0.031, laptop);
  box(0, 0.097, -0.098, 1.295, 0.027, 0.463, ink, 0.012, laptop);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 11; j++)
      box(j * 0.109 - 0.545, 0.113, i * 0.131 - 0.236, 0.095, 0.01, 0.106, 0x497069, 0, laptop);
  box(0, 0.098, 0.294, 0.445, 0.009, 0.211, 0x768d85, 0.009, laptop);
  let lid = group(0, 0.079, -0.438, laptop);
  lid.rotation.x = -0.212;
  box(0, 0.483, 0, 1.459, 0.968, 0.077, black, 0.037, lid);
  flat(0, 0.486, 0.043, 1.36, 0.838, screen(true), lid);
  // Enamel mug and reading lamp.
  let mug = group(1.615, top, -0.997);
  contact(0, 0, 0, 0.748, 0.652, 0.509, mug);
  cyl(0, 0.181, 0, 0.179, 0.159, 0.359, orange, mug);
  ring(0.161, 0.189, 0, 0.108, 0.03, orange, mug);
  cyl(0, 0.362, 0, 0.165, 0.165, 0.014, ivory, mug);
  cyl(0, 0.372, 0, 0.143, 0.143, 0.01, walnut, mug);
  contact(1.732, top, -2.148, 1.14, 1.014, 0.6);
  cyl(1.732, top + 0.056, -2.148, 0.281, 0.313, 0.115, ink);
  path(
    [
      [1.732, 1.779, -2.148],
      [1.964, 2.512, -2.164],
      [1.772, 3.052, -2.133],
      [1.471, 3.113, -2.073],
    ],
    0.046,
    ink,
  );
  let lamp = group(1.427, 3.003, -2.031);
  lamp.rotation.z = -0.461;
  lamp.rotation.x = -0.261;
  cyl(0, 0, 0, 0.133, 0.353, 0.396, 0xff792b, lamp);
  cyl(0, 0.209, 0, 0.09, 0.092, 0.113, walnut, lamp);
  const bulb = new T.MeshBasicMaterial({ color: 0xffe5a3 });
  oval(0, -0.197, 0, 0.289, 0.105, 0.284, bulb, lamp);
  const glow = new T.PointLight(0xffb64c, 1.3, 3.7, 1.5);
  glow.position.set(1.263, 2.697, -1.902);
  world.add(glow);
  // Rolling chair, upholstered seat and stitched channels.
  let chair = group(0.22, 0.098, 0.704, world, -0.267);
  contact(0, 0, 0, 2.644, 2.367, 0.56, chair);
  cyl(0, 0.417, 0, 0.106, 0.133, 0.609, ink, chair);
  for (let j = 0; j < 5; j++) {
    let wheel = group(0, 0, 0, chair, (j * 2 * pi) / 5);
    box(0, 0.195, 0.343, 0.106, 0.09, 0.808, ink, 0.032, wheel).rotation.x = 0.122;
    cyl(0, 0.083, 0.674, 0.093, 0.093, 0.116, black, wheel).rotation.z = pi / 2;
  }
  box(0, 0.709, 0, 1.481, 0.177, 1.238, 0x873f22, 0.084, chair);
  box(0, 0.858, 0, 1.492, 0.31, 1.298, 0xf57232, 0.148, chair);
  for (let i of [-1, 1]) {
    path(
      [
        [i * 0.62, 0.74, 0.217],
        [i * 0.799, 0.842, 0.231],
        [i * 0.795, 1.167, 0.162],
        [i * 0.713, 1.225, -0.257],
      ],
      0.045,
      ink,
      chair,
    );
    box(i * 0.769, 1.221, -0.036, 0.16, 0.094, 0.697, walnut, 0.042, chair);
    box(i * 0.437, 1.335, 0.604, 0.092, 1.041, 0.123, ink, 0.038, chair).rotation.x = 0.105;
  }
  let back = group(0, 1.643, 0.636, chair);
  back.rotation.x = 0.128;
  box(0, 0, 0, 1.51, 1.269, 0.236, 0xdb5224, 0.118, back);
  for (let i = -2; i <= 2; i++)
    box(i * 0.266, -0.022, 0.049, 0.31, 1.121, 0.221, 0xf86827, 0.102, back);
  box(0.436, -0.327, 0.17, 0.205, 0.087, 0.027, trim, 0.012, back);
  // Reading stack by the window.
  let stack = group(-2.931, 0.046, 1.584, world, -0.12);
  contact(0, 0, 0, 1.84, 1.831, 0.37, stack);
  for (let i = 0; i < 3; i++) {
    let b = group(0, 0.095 + i * 0.185, 0, stack, i % 2 ? 0.083 : -0.089);
    let c = [0x285e57, 0xe46437, 0xe9ab3b][i];
    box(0, 0, 0, 1.05, 0.188, 0.793, c, 0.024, b);
    box(0.021, 0.002, 0.025, 1.012, 0.127, 0.755, ivory, 0.011, b);
  }
  plant(0, 0.562, 0, 0.67, ivory, stack);
  batch();
  // Each workspace adds a small physical exhibit to the open floor by the desk.
  const screens = [monitor.material],
    exhibits = [null];
  const palette = [0x678c79, 0x526a98, 0x20736a, 0xb4654e, 0x456580, 0x875550];
  const accents = ['#f37540', '#93caff', '#72e5b0', '#ffa775', '#ffe17d', '#f2c996'];
  for (let n = 1; n < 6; n++) {
    const g = group(2.85, 0.05, 1.73, world, -0.19);
    exhibits.push(g);
    g.visible = false;
    const accent = new T.Color(accents[n]).getHex();
    const block = (x, y, z, w, h, d, c) => box(x, y, z, w, h, d, c, 0.035, g);
    block(0, 0.32, 0, 1.5, 0.64, 1.18, walnut);
    block(0, 0.68, 0, 1.61, 0.11, 1.27, maple);
    for (let y of [0.2, 0.48]) block(0, y, 0.6, 1.32, 0.2, 0.055, wood);
    if (n === 1) {
      for (let i = -1; i <= 1; i++) {
        for (let j = 0; j < 3; j++) block(i * 0.45, 0.88 + j * 0.31, 0, 0.39, 0.27, 0.81, ink);
        for (let j = 0; j < 3; j++)
          block(i * 0.45, 0.88 + j * 0.31, 0.41, 0.26, 0.058, 0.03, j === 1 ? orange : accent);
      }
    } else if (n === 2) {
      for (let i = 0; i < 6; i++) {
        let h = [0.38, 0.74, 0.53, 0.99, 0.84, 1.36][i];
        block(i * 0.236 - 0.59, 0.73 + h / 2, 0, 0.19, h, 0.53, i === 2 || i === 4 ? orange : accent);
      }
    } else if (n === 3) {
      for (let j = 0; j < 5; j++)
        block(
          0,
          0.8 + j * 0.11,
          0,
          1.26,
          0.1,
          0.73,
          [ink, orange, ivory, accent, black][j],
        ).rotation.y = j * 0.13;
      oval(0, 1.55, 0, 0.32, 0.32, 0.32, orange, g);
      ring(0, 1.55, 0, 0.51, 0.044, ivory, g);
    } else if (n === 4) {
      block(0, 1, 0, 0.86, 0.46, 0.68, orange);
      block(0, 1.49, 0, 1.09, 0.6, 0.69, ivory);
      block(0, 1.52, 0.35, 0.92, 0.32, 0.09, black);
      for (let x of [-0.22, 0.22]) oval(x, 1.53, 0.411, 0.075, 0.095, 0.04, accent, g);
      for (let x of [-0.51, 0.51]) cyl(x, 1, 0, 0.24, 0.24, 0.2, ink, g).rotation.z = pi / 2;
      cyl(0, 1.91, 0, 0.026, 0.026, 0.25, ink, g);
      oval(0, 2.06, 0, 0.09, 0.09, 0.09, orange, g);
    } else {
      for (let i = 0; i < 7; i++) {
        const h = 0.68 + 0.14 * (i % 4);
        block(-0.6 + i * 0.2, 0.73 + h / 2, 0, 0.184, h, 0.74, bookColors[i % bookColors.length]);
        block(-0.6 + i * 0.2, 0.73 + h * 0.8, 0.38, 0.14, 0.064, 0.02, ivory);
      }
    }
    screens.push(
      paint(768, 432, (c) => {
        c.fillStyle = '#102b32';
        c.fillRect(0, 0, 768, 432);
        c.fillStyle = accents[n];
        c.font = 'bold 44px monospace';
        c.fillText(['', 'AI LAB', 'MARKETS', 'DESIGN', 'ROBOTICS', 'LIBRARY'][n], 40, 72);
        for (let j = 0; j < 30; j++) {
          const h = 45 + Math.sin(j * 0.43 + n) * 33 + ((j * 17) % 63) + (n === 2 ? j * 4 : 0);
          c.fillStyle = j % 4 === 0 ? '#fb774c' : accents[n];
          c.fillRect(40 + 23 * j, 372 - h, 15, h);
        }
      }),
    );
  }
  function selectSpace(n) {
    exhibits.forEach((g, i) => {
      if (g) g.visible = i === n;
    });
    monitor.material = screens[n];
    material(0x678c79).color.setHex(palette[n]);
  }
  return { sky, day, night, glow, selectSpace };
}
