import * as T from 'three';
import { group, oval, path } from './kit.js';

// Invisible picking volumes keep even the thin window and lamp easy to touch.
export function objects(canvas, stage, camera, render, toggleLight, reduced) {
  const ray = new T.Raycaster(),
    zones = [],
    tip = document.createElement('div');
  tip.id = 'studio-tip';
  tip.setAttribute('aria-hidden', 'true');
  stage.append(tip);
  function zone(label, center, dimensions, action) {
    let c = new T.Vector3(...center);
    let bounds = new T.Box3().setFromCenterAndSize(c, new T.Vector3(...dimensions));
    zones.push({ label, bounds, action });
  }
  function open(slug) {
    document.querySelector('[data-open="' + slug + '"]')?.click();
  }
  const flowers = group(3.257, 1.136, -0.34);
  for (const [x, h, z] of [
    [0.5, 1.41, -0.17],
    [-0.49, 1.12, 0.12],
    [-0.144, 1.62, -0.41],
    [0.48, 0.8, 0.45],
    [0.02, 1.036, 0.38],
  ]) {
    path(
      [
        [0, 0, 0],
        [x * 0.34, h * 0.54, z * 0.52],
        [x, h, z],
      ],
      0.017,
      0x558747,
      flowers,
    );
    let flower = group(x, h, z, flowers, 0.64);
    flower.rotation.x = -0.45;
    for (let i = 0; i < 6; i++) {
      let a = (i * Math.PI) / 3;
      oval(
        Math.sin(a) * 0.116,
        Math.cos(a) * 0.116,
        0,
        0.065,
        0.103,
        0.05,
        0xffeee2,
        flower,
      ).rotation.z = -a;
    }
    oval(0, 0, 0.057, 0.079, 0.079, 0.052, 0xff9411, flower);
  }
  flowers.visible = false;
  let bloomed = false,
    frame;
  function bloom(next) {
    bloomed = next;
    flowers.visible = true;
    cancelAnimationFrame(frame);
    let start = performance.now();
    function grow(now) {
      const t = reduced.matches ? 1 : Math.min(1, (now - start) / 430);
      const f = 1 - (1 - t) ** 3;
      flowers.scale.setScalar(Math.max(0.001, next ? f : 1 - f));
      if (t < 1) frame = requestAnimationFrame(grow);
      else flowers.visible = next;
      render();
    }
    frame = requestAnimationFrame(grow);
  }
  stage.addEventListener('recenter', () => {
    if (bloomed) bloom(false);
  });
  const openSpot = (s) => () => stage.querySelector('[data-spot="' + s + '"]').click();
  zone('Coding Agent Cookbook', [-1.95, 2.19, -1.47], [1.61, 1.02, 0.92], openSpot('laptop'));
  zone('UI Motion Playground', [0.08, 2.78, -2.06], [2.54, 1.51, 0.24], openSpot('monitor'));
  zone('First Contributions', [1.11, 3.78, -2.88], [1.52, 1.35, 0.24], openSpot('board'));
  zone('Meet Himanshu', [2.97, 3.45, -2.97], [1.6, 2.16, 0.22], () => open('contact'));
  zone('Browse projects', [-2.91, 0.58, 1.584], [1.16, 1.11, 0.92], () => open('index'));
  zone('Browse projects', [-2.16, 4.13, -2.66], [1.41, 0.69, 0.47], () => open('index'));
  zone('Switch lighting', [1.6, 2.84, -2.08], [0.64, 0.87, 0.56], toggleLight);
  zone('Switch lighting', [-3.81, 2.94, 0.59], [0.35, 3.24, 3.92], toggleLight);
  zone('A little surprise', [3.256, 1.04, -0.347], [1.21, 2, 0.929], () => bloom(!bloomed));
  zone('Look closer', [0.16, 1.09, 0.76], [1.51, 2.11, 1.38], () =>
    document.getElementById('zoom').click(),
  );
  function pick(e) {
    const rect = canvas.getBoundingClientRect(),
      x = e.clientX - rect.left,
      y = e.clientY - rect.top;
    ray.setFromCamera(new T.Vector2((2 * x) / rect.width - 1, 1 - (2 * y) / rect.height), camera);
    let nearest = null,
      d = Infinity;
    for (const zone of zones) {
      let p = ray.ray.intersectBox(zone.bounds, new T.Vector3());
      if (p && p.distanceTo(ray.ray.origin) < d) {
        nearest = zone;
        d = p.distanceTo(ray.ray.origin);
      }
    }
    return { nearest, x, y };
  }
  function hide() {
    tip.classList.remove('visible');
    canvas.style.cursor = '';
  }
  let start;
  canvas.addEventListener('pointermove', (e) => {
    if (e.buttons || e.pointerType !== 'mouse') {
      hide();
      return;
    }
    const { nearest, x, y } = pick(e);
    if (!nearest) {
      hide();
      return;
    }
    canvas.style.cursor = 'pointer';
    tip.textContent = nearest.label;
    tip.classList.add('visible');
    tip.style.left = Math.max(8, Math.min(stage.clientWidth - tip.offsetWidth - 8, x + 14)) + 'px';
    tip.style.top = Math.max(y - 40, 0) + 'px';
  });
  canvas.addEventListener('pointerleave', hide);
  canvas.addEventListener('pointerdown', (e) => {
    start = [e.clientX, e.clientY];
    hide();
  });
  canvas.addEventListener('pointerup', (e) => {
    if (start && e.button === 0 && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 5)
      pick(e).nearest?.action();
    start = null;
  });
  canvas.addEventListener('pointercancel', () => {
    start = null;
  });
}
