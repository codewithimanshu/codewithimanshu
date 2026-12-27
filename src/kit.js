import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const scene = new T.Scene(),
  world = new T.Group();
scene.add(world);
const cache = new Map(),
  geo = new Map();
export let seed = 107;
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const pick = (a) => a[Math.floor(rand() * a.length)];
export function material(c) {
  if (c.isMaterial) return c;
  if (!cache.has(c)) cache.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.8 }));
  return cache.get(c);
}
export function group(x = 0, y = 0, z = 0, p = world, rot = 0) {
  let g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = rot;
  p.add(g);
  return g;
}
export function obj(shape, c, x, y, z, p = world, shadow = true) {
  let m = new T.Mesh(shape, material(c));
  m.position.set(x, y, z);
  m.receiveShadow = true;
  m.castShadow = shadow;
  p.add(m);
  return m;
}
export function box(x, y, z, w, h, d, c, r = 0, p = world) {
  const k = [w, h, d, r].join('_');
  if (!geo.has(k)) geo.set(k, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d));
  return obj(geo.get(k), c, x, y, z, p);
}
export function cyl(x, y, z, t, b, h, c, p = world, n = 24) {
  return obj(new T.CylinderGeometry(t, b, h, n), c, x, y, z, p);
}
const ball = new T.SphereGeometry(1, 16, 12);
export function oval(x, y, z, a, b, d, c, p = world) {
  let o = obj(ball, c, x, y, z, p);
  o.scale.set(a, b, d);
  return o;
}
export function ring(x, y, z, r, t, c, p = world) {
  return obj(new T.TorusGeometry(r, t, 8, 32), c, x, y, z, p);
}
export function path(points, r, c, p = world) {
  let curve = new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v)));
  return obj(new T.TubeGeometry(curve, 20, r, 7, false), c, 0, 0, 0, p);
}
export function paint(w, h, draw, light = true) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  draw(ctx, w, h);
  const map = new T.CanvasTexture(cv);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return light
    ? new T.MeshBasicMaterial({ map })
    : new T.MeshStandardMaterial({ map, roughness: 0.85 });
}
export function flat(x, y, z, w, h, mat, p = world, ry = 0, rx = 0) {
  let o = obj(new T.PlaneGeometry(w, h), mat, x, y, z, p, false);
  o.rotation.order = 'YXZ';
  o.rotation.y = ry;
  o.rotation.x = rx;
  o.receiveShadow = !mat.isMeshBasicMaterial;
  return o;
}
const shade = paint(128, 128, (c) => {
  let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#29180eee');
  g.addColorStop(0.43, '#29180e99');
  g.addColorStop(1, '#29180e00');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
shade.transparent = true;
shade.depthWrite = false;
export function contact(x, y, z, w, d, alpha = 0.36, p = world, wall = false) {
  let m = shade.clone();
  m.opacity = alpha;
  return flat(x, y + 0.003, z, w, d, m, p, 0, wall ? 0 : -Math.PI / 2);
}
// Bake the static furniture into one draw per material. The moving parts stay separate.
export function batch() {
  world.updateMatrixWorld(true);
  const grouped = new Map();
  world.traverse((o) => {
    if (!o.isMesh || o.material.map || o.userData.animate) return;
    const mat = o.material;
    if (!grouped.has(mat)) grouped.set(mat, []);
    grouped.get(mat).push(o);
  });
  for (let [mat, list] of grouped) {
    if (list.length < 2) continue;
    const shapes = list.map((m) => {
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(m.matrixWorld);
      m.removeFromParent();
      return g;
    });
    let combined = mergeGeometries(shapes);
    const merged = obj(combined, mat, 0, 0, 0);
    merged.updateMatrixWorld();
    for (let s of shapes) s.dispose();
  }
  geo.clear();
}
