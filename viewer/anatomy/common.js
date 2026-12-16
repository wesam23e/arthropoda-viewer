// Shared toolkit for the procedural arthropod anatomy models.
// Everything here builds plain THREE.Mesh objects; shell parts are named "Shell_*" and
// internal organs "Organ_*" (the viewer's X-ray slider only fades non-"Organ_" meshes).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const lerp = THREE.MathUtils.lerp;
export const TAU = Math.PI * 2;

/** Small deterministic RNG so every page load builds the identical animal. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// ---------------------------------------------------------------- textures
function canvasTexture(size, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  return t;
}
function wrapDot(g, s, x, y, r) {
  for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) {
    if (x + ox + r < 0 || x + ox - r > s || y + oy + r < 0 || y + oy - r > s) continue;
    g.beginPath(); g.arc(x + ox, y + oy, r, 0, TAU); g.fill();
  }
}
const texCache = new Map();
/**
 * Roughness + bump maps that give the chitin its mottled specular response.
 * kind: 'plain' (sclerite mottling), 'pits' (punctures / granules), 'facets' (compound-eye
 * ommatidia), 'rings' (tracheal taenidia: stripes across u), 'ridges' (fine growth lines).
 */
export function chitinMaps(kind = 'plain', repeat = [3, 3]) {
  const key = kind + repeat.join('x');
  if (texCache.has(key)) return texCache.get(key);
  const r = rng(kind.length * 977 + 13);
  const rough = canvasTexture(256, (g, s) => {
    g.fillStyle = '#a0a0a0'; g.fillRect(0, 0, s, s);
    g.globalAlpha = 0.3;
    for (let i = 0; i < 700; i++) {
      const v = (60 + r() * 170) | 0; g.fillStyle = `rgb(${v},${v},${v})`;
      wrapDot(g, s, r() * s, r() * s, 3 + r() * 15);
    }
    g.globalAlpha = 1;
  }, repeat);
  const bump = canvasTexture(256, (g, s) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, s, s);
    if (kind === 'facets') {
      const n = 14, st = s / n;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const x = (i + (j % 2 ? 0.5 : 0)) * st + st / 2, y = j * st + st / 2;
        const grd = g.createRadialGradient(x, y, 0, x, y, st * 0.62);
        grd.addColorStop(0, '#fff'); grd.addColorStop(1, '#202020');
        g.fillStyle = grd; wrapDot(g, s, x, y, st * 0.62);
      }
    } else if (kind === 'rings') {
      for (let i = 0; i < 8; i++) {
        const x = (i / 8) * s, grd = g.createLinearGradient(x, 0, x + s / 8, 0);
        grd.addColorStop(0, '#202020'); grd.addColorStop(0.5, '#f0f0f0'); grd.addColorStop(1, '#202020');
        g.fillStyle = grd; g.fillRect(x, 0, s / 8, s);
      }
    } else if (kind === 'ridges') {
      g.globalAlpha = 0.5;
      for (let i = 0; i < 40; i++) { const v = i % 2 ? 40 : 220; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, (i / 40) * s, s, s / 40); }
      g.globalAlpha = 1;
    } else {
      const dots = kind === 'pits' ? 520 : 160;
      for (let i = 0; i < dots; i++) {
        const dark = kind === 'pits' ? true : r() > 0.5, v = dark ? 30 : 230;
        g.fillStyle = `rgb(${v},${v},${v})`; g.globalAlpha = kind === 'pits' ? 0.9 : 0.25;
        wrapDot(g, s, r() * s, r() * s, kind === 'pits' ? 1.2 + r() * 2.4 : 4 + r() * 12);
      }
      g.globalAlpha = 1;
    }
  }, repeat);
  const out = { rough, bump };
  texCache.set(key, out);
  return out;
}

// --------------------------------------------------------------- materials
/** Chitin/cuticle: roughness-mapped physical material with a soft clearcoat. */
export function shellMat(o = {}) {
  const m = chitinMaps(o.map || 'plain', o.repeat || [3, 3]);
  return new THREE.MeshPhysicalMaterial({
    color: o.color ?? 0x666666,
    roughness: o.rough ?? 0.95,
    roughnessMap: m.rough,
    bumpMap: m.bump,
    bumpScale: o.bump ?? 1.5,
    metalness: o.metal ?? 0.05,
    clearcoat: o.clearcoat ?? 0.25,
    clearcoatRoughness: o.ccRough ?? 0.4,
    vertexColors: !!o.vertexColors,
    side: o.side ?? THREE.FrontSide,
    iridescence: o.iridescence ?? 0,
    iridescenceIOR: 1.6,
  });
}
/** Plain translucent tissue/membrane (wings etc.). base opacity survives the X-ray slider. */
export function membraneMat(color, opacity = 0.5) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: 0.35, metalness: 0, side: THREE.DoubleSide, transparent: true, opacity,
    iridescence: 0.6, iridescenceIOR: 1.4, clearcoat: 0.4,
  });
  m.userData.baseOpacity = opacity;
  return m;
}
export function organMat(color, glow = 0.35) {
  const c = new THREE.Color(color);
  const m = new THREE.MeshPhysicalMaterial({
    color: c, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3,
    emissive: c.clone().multiplyScalar(0.5), emissiveIntensity: glow,
  });
  m.userData.baseGlow = glow;
  return m;
}
/** Tracheal tube: air-blue, with taenidia (spiral thickenings) as a ring bump pattern along the tube. */
export function tracheaMat(color = 0x8fd3ff, glow = 0.7, ringsPerUnit = 22) {
  const m = chitinMaps('rings', [ringsPerUnit / 8, 1]);
  const c = new THREE.Color(color);
  const mat = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.35, bumpMap: m.bump, bumpScale: 2.5, clearcoat: 0.6,
    emissive: c.clone().multiplyScalar(0.55), emissiveIntensity: glow });
  mat.userData.baseGlow = glow;
  return mat;
}
/** Smooth piecewise radius profile: stops = [[t, r], ...] with t ascending 0..1. */
export function profileFn(stops) {
  return (t) => {
    for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) {
      const [t0, r0] = stops[i - 1], [t1, r1] = stops[i], u = THREE.MathUtils.clamp((t - t0) / (t1 - t0), 0, 1);
      return lerp(r0, r1, u * u * (3 - 2 * u));
    }
    return stops[stops.length - 1][1];
  };
}
export const hairMat = (color = 0x8a6a40) => new THREE.MeshStandardMaterial({ color, roughness: 0.85 });

// --------------------------------------------------------------- geometry
/** Ellipsoid with semi-axes (rx,ry,rz) centred at p (optionally rotated first). */
export function ell(rx, ry, rz, p = V(), rot = null, ws = 28, hs = 18) {
  const g = new THREE.SphereGeometry(1, ws, hs);
  g.scale(rx, ry, rz);
  if (rot) g.applyQuaternion(new THREE.Quaternion().setFromEuler(rot));
  g.translate(p.x, p.y, p.z);
  return g;
}
/** Rounded-box ellipsoid (superellipsoid-like): k<1 squares off the x/z extent, so body plates butt together. */
export function boxEll(rx, ry, rz, p = V(), k = 0.6, ws = 24, hs = 14) {
  const g = new THREE.SphereGeometry(1, ws, hs), pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    pos.setXYZ(i, Math.sign(x) * Math.pow(Math.abs(x), k) * rx, Math.sign(y) * Math.pow(Math.abs(y), 0.85) * ry, Math.sign(z) * Math.pow(Math.abs(z), k) * rz);
  }
  g.computeVertexNormals();
  g.translate(p.x, p.y, p.z);
  return g;
}
/** Point on an ellipsoid surface from azimuth A (0 = +x, toward +z) and elevation E (radians). */
export function onEll(c, rx, ry, rz, A, E, k = 1) {
  return V(c.x + k * rx * Math.cos(E) * Math.cos(A), c.y + k * ry * Math.sin(E), c.z + k * rz * Math.cos(E) * Math.sin(A));
}
/** Outward unit normal of an axis-aligned ellipsoid at surface point p. */
export function ellNormal(c, rx, ry, rz, p) {
  return V((p.x - c.x) / (rx * rx), (p.y - c.y) / (ry * ry), (p.z - c.z) / (rz * rz)).normalize();
}

/** Orient + position an arbitrary geometry (axis +Y) so it points along dir from p. */
export function place(g, p, dir, scale = null) {
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
  const m = new THREE.Matrix4().compose(p, q, scale || V(1, 1, 1));
  g.applyMatrix4(m);
  return g;
}

/**
 * Tapered tube along a spline/line with a radius profile r(t) and optional hemispherical end caps.
 * uv.x is arc-length (world units) so ring textures stay evenly spaced on every tube.
 */
export function tube(points, radius, { radial = 8, steps = 0, round = true, curve = null } = {}) {
  const c = curve || (points.length === 2 ? new THREE.LineCurve3(points[0], points[1])
    : new THREE.CatmullRomCurve3(points, false, 'centripetal'));
  const len = c.getLength();
  const rf = typeof radius === 'function' ? radius : (() => radius);
  let rMax = 0; for (let i = 0; i <= 8; i++) rMax = Math.max(rMax, rf(i / 8));
  const n = steps || Math.max(3, Math.min(160, Math.ceil(len / Math.max(rMax, 0.02) * 0.6)));
  const e = round ? Math.min(0.45, rMax / Math.max(len, 1e-4)) : 0;
  const ts = [];
  if (round) for (let k = 0; k < 5; k++) ts.push(e * (k / 5) * 0.999);
  for (let i = 0; i <= n; i++) ts.push(e + (1 - 2 * e) * (i / n));
  if (round) for (let k = 4; k >= 0; k--) ts.push(1 - e * (k / 5) * 0.999);
  const cap = (t) => {
    if (!round) return 1;
    if (t < e) { const u = 1 - t / e; return Math.sqrt(Math.max(0, 1 - u * u)); }
    if (t > 1 - e) { const u = 1 - (1 - t) / e; return Math.sqrt(Math.max(0, 1 - u * u)); }
    return 1;
  };
  const pos = [], nor = [], uv = [], idx = [];
  let Tp = c.getTangentAt(0).normalize();
  let N = Math.abs(Tp.y) < 0.9 ? V(0, 1, 0).cross(Tp).normalize() : V(1, 0, 0).cross(Tp).normalize();
  for (let i = 0; i < ts.length; i++) {
    const t = ts[i], P = c.getPointAt(t), T = c.getTangentAt(t).normalize();
    if (i > 0) {
      const ax = Tp.clone().cross(T);
      if (ax.lengthSq() > 1e-10) { ax.normalize(); N.applyAxisAngle(ax, Math.acos(THREE.MathUtils.clamp(Tp.dot(T), -1, 1))); }
    }
    Tp = T;
    const B = T.clone().cross(N).normalize();
    const r = rf(t) * cap(t);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * TAU, cs = -Math.cos(a), sn = Math.sin(a);
      const nx = cs * N.x + sn * B.x, ny = cs * N.y + sn * B.y, nz = cs * N.z + sn * B.z;
      pos.push(P.x + r * nx, P.y + r * ny, P.z + r * nz);
      nor.push(nx, ny, nz); uv.push(t * len, j / radial);
    }
  }
  const row = radial + 1;
  for (let i = 0; i < ts.length - 1; i++) for (let j = 0; j < radial; j++) {
    const a = i * row + j, b = (i + 1) * row + j, d = i * row + j + 1, cc = (i + 1) * row + j + 1;
    idx.push(a, b, d, b, cc, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** Add a per-vertex colour attribute (fn(x,y,z) -> THREE.Color). */
export function paint(g, fn) {
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.copy(fn(p.getX(i), p.getY(i), p.getZ(i), i)); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** Joint position list from a 2-D (radial, height[, sweep]) profile, a start point and a horizontal direction. */
export function profileJoints(origin, dirXZ, profile, up = V(0, 1, 0)) {
  const d = dirXZ.clone().setY(0).normalize();
  const side = V(-d.z, 0, d.x); // horizontal, perpendicular to d
  return profile.map(([r, h, s = 0]) => origin.clone().addScaledVector(d, r).addScaledVector(up, h).addScaledVector(side, s));
}

// ------------------------------------------------------------- part builder
/**
 * Collects geometry into bins (merged into one mesh per bin => few draw calls),
 * instanced bristles, and organs.
 */
export class Parts {
  constructor(seed = 1) {
    this.rand = rng(seed);
    this.bins = {};
    this.hairs = {};
    this.root = new THREE.Group();
    this.organCount = 0;
  }
  add(bin, g) { (this.bins[bin] ||= []).push(g); return g; }
  /** Fixed-length/straight segmented limb. radii = one radius per joint. */
  limb(joints, radii, o = {}) {
    const bin = o.bin || 'leg', jbin = o.jbin || 'joint', seg = o.seg || 10;
    const N = joints.length - 1;
    for (let i = 0; i < N; i++) {
      this.add(bin, tube([joints[i], joints[i + 1]], (t) => lerp(radii[i], radii[i + 1], t) * (1 + (o.swell ?? 0.1) * Math.sin(Math.PI * t)),
        { radial: seg, steps: 3, round: false }));
      if (i > 0) this.add(jbin, ell(radii[i] * 1.14, radii[i] * 1.14, radii[i] * 1.14, joints[i], null, 12, 8));
    }
    this.add(bin, ell(radii[0] * 1.08, radii[0] * 1.08, radii[0] * 1.08, joints[0], null, 12, 8));
    const tr = radii[N] * 1.05;
    this.add(bin, ell(tr, tr, tr, joints[N], null, 8, 6));
    if (o.hair) {
      const h = o.hair;
      for (let i = h.from ?? 0; i < N; i++) {
        const a = joints[i], b = joints[i + 1], ax = b.clone().sub(a), L = ax.length(); ax.normalize();
        const u = Math.abs(ax.y) < 0.9 ? V(0, 1, 0).cross(ax).normalize() : V(1, 0, 0).cross(ax).normalize();
        const w = ax.clone().cross(u);
        const cnt = Array.isArray(h.per) ? h.per[i] ?? 0 : h.per;
        for (let k = 0; k < cnt; k++) {
          const t = this.rand(), ang = this.rand() * TAU;
          const radial = u.clone().multiplyScalar(Math.cos(ang)).addScaledVector(w, Math.sin(ang));
          const rr = lerp(radii[i], radii[i + 1], t) * 0.92;
          const p = a.clone().addScaledVector(ax, t * L).addScaledVector(radial, rr);
          const tilt = h.tilt ?? 0.9;
          const dir = radial.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(ax, Math.sin(tilt));
          this.hair(h.bin || 'hair', p, dir, (h.len ?? 0.08) * (0.7 + this.rand() * 0.6), h.th ?? 0.006);
        }
      }
    }
  }
  /** Queue one bristle (cone) of base radius th and length len. */
  hair(bin, p, dir, len, th) { (this.hairs[bin] ||= []).push({ p, dir: dir.clone().normalize(), len, th }); }
  /** Bristles scattered over an axis-aligned ellipsoid. */
  hairOnEll(bin, c, rx, ry, rz, count, { len = 0.07, th = 0.006, sweep = V(-1, 0.3, 0), minY = -1, maxY = 1 } = {}) {
    let made = 0, guard = 0;
    while (made < count && guard++ < count * 20) {
      const d = V(this.rand() * 2 - 1, this.rand() * 2 - 1, this.rand() * 2 - 1);
      if (d.lengthSq() > 1 || d.lengthSq() < 0.1) continue;
      d.normalize();
      if (d.y < minY || d.y > maxY) continue;
      const p = V(c.x + rx * d.x, c.y + ry * d.y, c.z + rz * d.z);
      const n = ellNormal(c, rx, ry, rz, p);
      this.hair(bin, p.addScaledVector(n, -th), n.clone().multiplyScalar(1).addScaledVector(sweep, 0.7), len * (0.6 + this.rand() * 0.8), th);
      made++;
    }
  }
  /** Merge a bin into one named mesh. */
  mesh(bin, name, material) {
    const list = this.bins[bin];
    if (!list || !list.length) return null;
    const m = new THREE.Mesh(mergeGeometries(list, false), material);
    m.name = name;
    this.root.add(m);
    return m;
  }
  /** Turn a hair bin into one InstancedMesh (still a "Shell_*" mesh, so it fades with the X-ray slider). */
  hairMesh(bin, name, material) {
    const list = this.hairs[bin];
    if (!list || !list.length) return null;
    const geo = new THREE.ConeGeometry(1, 1, 4, 1); geo.translate(0, 0.5, 0);
    const im = new THREE.InstancedMesh(geo, material, list.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0);
    list.forEach((h, i) => { q.setFromUnitVectors(up, h.dir); m4.compose(h.p, q, V(h.th, h.len, h.th)); im.setMatrixAt(i, m4); });
    im.instanceMatrix.needsUpdate = true;
    im.frustumCulled = false;
    im.name = name;
    this.root.add(im);
    return im;
  }
  /**
   * Add an organ mesh. geoms: geometry or array (merged). info = {label, system, note}
   * system drives the side-panel card that lights up on hover: 'respiration' | 'excretion' | other.
   */
  organ(name, geoms, color, info = {}, glow = 0.35, material = null) {
    const arr = Array.isArray(geoms) ? geoms : [geoms];
    const m = new THREE.Mesh(arr.length > 1 ? mergeGeometries(arr, false) : arr[0], material || organMat(color, glow));
    m.name = 'Organ_' + name;
    m.userData.info = { label: name, system: 'other', ...info };
    this.root.add(m);
    this.organCount++;
    return m;
  }
}

/** Helical coil (used for coxal-gland labyrinths, gill axes, etc.). */
export function helix(center, axis, radius, height, turns, n = 60) {
  const a = axis.clone().normalize();
  const u = Math.abs(a.y) < 0.9 ? V(0, 1, 0).cross(a).normalize() : V(1, 0, 0).cross(a).normalize();
  const w = a.clone().cross(u);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, ang = t * turns * TAU;
    pts.push(center.clone().addScaledVector(a, (t - 0.5) * height).addScaledVector(u, Math.cos(ang) * radius).addScaledVector(w, Math.sin(ang) * radius));
  }
  return pts;
}
