import * as T from 'three';
import { scene, contact } from './kit.js';
import { objects } from './objects.js';
import { walkthrough } from './tour.js';
import { studio } from './studio.js';

const $ = (s) => document.getElementById(s);
const canvas = $('room'),
  stage = $('stage'),
  body = document.body;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const spots = [...stage.querySelectorAll('[data-spot]')];
const targets = {
  laptop: [-1.936, 2.32, -1.585],
  monitor: [0.046, 2.798, -1.934],
  board: [1.072, 3.872, -2.745],
};
const shade = new T.HemisphereLight(0xfff9ef, 0xd4ad93, 1.85);
const sun = new T.DirectionalLight(0xffedd0, 2.41);
sun.position.set(-3.8, 9.35, 5.4);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -6.8, right: 6.8, top: 7, bottom: -6, near: 0.1, far: 24 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.00032;
sun.shadow.normalBias = 0.018;
sun.shadow.radius = 3;
const bounce = new T.DirectionalLight(0xfff3e5, 0.67);
bounce.position.set(4, 4, -1);
scene.add(sun, shade, bounce);
const camera = new T.OrthographicCamera(-6, 6, 6, -6, 0.1, 100);
const init = { turn: 0.62, tilt: 0.461, zoom: 1 };
let current = { ...init },
  goal = { ...init },
  pointer,
  req = 0,
  t0 = 0,
  night = false,
  renderer,
  tour,
  model,
  staticMode = false;
const bounds = [
  [-4.18, 5.16, -3.31],
  [4.2, 5.16, -3.31],
  [-4.18, 5.16, 3.31],
];
for (let x of [-4.2, 4.2]) for (let z of [-3.34, 3.34]) bounds.push([x, -0.49, z]);
let width, height;
function render() {
  if (staticMode || !width || !height) return;
  const { turn, tilt, zoom } = current;
  camera.position
    .set(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt))
    .multiplyScalar(25);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);
  let bounds2d = new T.Box3().setFromPoints(
    bounds.map((v) => new T.Vector3(...v).applyMatrix4(camera.matrixWorldInverse)),
  );
  let size = bounds2d.getSize(new T.Vector3()),
    mid = bounds2d.getCenter(new T.Vector3());
  let factor = (Math.max(size.x / width, size.y / height) * 1.079) / zoom;
  let x = (width * factor) / 2,
    y = (height * factor) / 2;
  mid.y += 0.45 * (zoom - 1);
  Object.assign(camera, { left: mid.x - x, right: mid.x + x, bottom: mid.y - y, top: mid.y + y });
  camera.updateProjectionMatrix();
  if (tour?.active) {
    tour.draw(camera);
    return;
  }
  renderer.render(scene, camera);
  for (let b of spots) {
    let p = new T.Vector3(...targets[b.dataset.spot]).project(camera);
    b.style.left = ((1 + p.x) * width) / 2 + 'px';
    b.style.top = ((1 - p.y) * height) / 2 + 'px';
  }
}
function resize() {
  if (tour?.active) return;
  width = stage.clientWidth;
  height = stage.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 1850 / Math.max(width, height, 1)));
  renderer.setSize(width, height, false);
  render();
}
function tick(now) {
  req = 0;
  const blend = motion.matches ? 1 : 1 - Math.exp(-Math.min(65, Math.max(now - t0, 10)) / 78);
  t0 = now;
  let again = false;
  for (let key in goal) {
    let dx = goal[key] - current[key];
    current[key] += dx * blend;
    if (Math.abs(dx) < 0.0006) current[key] = goal[key];
    else again = true;
  }
  render();
  if (again) req = requestAnimationFrame(tick);
}
function update() {
  goal.turn = T.MathUtils.clamp(goal.turn, -0.13, 1.58);
  goal.tilt = T.MathUtils.clamp(goal.tilt, 0.25, 0.82);
  $('zoom').setAttribute('aria-pressed', goal.zoom > 1);
  if (!req) {
    t0 = performance.now();
    req = requestAnimationFrame(tick);
  }
}
function lighting() {
  body.classList.toggle('night', night);
  $('night').setAttribute('aria-pressed', night);
  if (staticMode) {
    canvas.style.backgroundImage = 'url(assets/room-' + (night ? 'night' : 'day') + '.png)';
    return;
  }
  model.sky.material = night ? model.night : model.day;
  model.glow.intensity = night ? 6 : 1.3;
  shade.color.set(night ? 0x9bafff : 0xfff9ef);
  shade.groundColor.set(night ? 0x8483b1 : 0xd4ad93);
  shade.intensity = night ? 0.84 : 1.85;
  sun.intensity = night ? 1.17 : 2.41;
  sun.color.set(night ? 0x99beff : 0xffedd0);
  bounce.intensity = night ? 0.28 : 0.67;
  render();
}
function fallback() {
  staticMode = true;
  const fit = () => {
    const w = stage.clientWidth,
      h = stage.clientHeight,
      r = Math.min(w / 1.15, h);
    for (const b of spots) {
      const [x, y] = { laptop: [0.445, 0.404], monitor: [0.598, 0.404], board: [0.707, 0.301] }[
        b.dataset.spot
      ];
      b.style.left = w / 2 + (x - 0.5) * r * 1.15 + 'px';
      b.style.top = h / 2 + (y - 0.5) * r + 'px';
    }
  };
  new ResizeObserver(fit).observe(stage);
  fit();
  for (let id of ['left', 'right', 'zoom', 'reset']) $(id).hidden = true;
  canvas.style.cssText =
    'background-position:center;background-size:contain;background-repeat:no-repeat;cursor:default';
  lighting();
  body.dataset.scene = 'poster';
}
$('night').onclick = () => {
  night = !night;
  lighting();
};
function boot() {
  let context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  if (!context) {
    fallback();
    return;
  }
  renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  model = studio();
  window.addEventListener('workspace', ({ detail: n }) => {
    if (staticMode) return;
    model.selectSpace(n);
    renderer.shadowMap.needsUpdate = true;
    goal = { ...init, turn: [0.62, 0.49, 0.74, 0.39, 0.51, 0.79][n] };
    update();
  });
  contact(0, -0.6, 0, 13.9, 10.95, 0.27);
  contact(0.02, -0.591, 0.1, 11.45, 8.45, 0.38);
  resize();
  lighting();
  new ResizeObserver(resize).observe(stage);
  canvas.addEventListener('webglcontextlost', fallback);
  $('left').onclick = () => {
    goal.turn -= 0.31;
    update();
  };
  $('right').onclick = () => {
    goal.turn += 0.31;
    update();
  };
  $('reset').onclick = () => {
    goal = { ...init };
    stage.dispatchEvent(new Event('recenter'));
    update();
  };
  $('zoom').onclick = () => {
    goal.zoom = goal.zoom === 1 ? 1.38 : 1;
    update();
  };
  canvas.tabIndex = 0;
  canvas.onkeydown = (e) => {
    let id = { ArrowLeft: 'left', ArrowRight: 'right', Home: 'reset', Enter: 'zoom' }[e.key];
    if (id) {
      e.preventDefault();
      $(id).click();
    }
  };
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, ...current };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!pointer || e.pointerId !== pointer.id) return;
    goal.turn = pointer.turn + ((pointer.x - e.clientX) * 2.5) / width;
    goal.tilt = pointer.tilt + ((e.clientY - pointer.y) * 1.35) / height;
    update();
  };
  canvas.onlostpointercapture = () => {
    pointer = null;
  };
  objects(
    canvas,
    stage,
    camera,
    render,
    () => {
      $('night').click();
    },
    motion,
  );
  if (location.search === '?render') {
    window.drawStudioFrame = (angle) => {
      current.turn = angle;
      goal.turn = angle;
      render();
      return canvas.toDataURL();
    };
  }
  if (location.search !== '?render')
    tour = walkthrough({ canvas, stage, scene, renderer, resize, render, motion });
  canvas.ondblclick = () => $('zoom').click();
  body.dataset.scene = 'ready';
}
try {
  boot();
} catch (e) {
  console.error(e);
  fallback();
}
