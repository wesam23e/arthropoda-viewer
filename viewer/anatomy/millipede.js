// Myriapoda variant: a millipede (Diplopoda, Narceus/Archispirostreptus-style juliform).
// Rounded head with short 7-article antennae and a large collum (1st trunk ring), then cylindrical
// diplosegments (two fused segments) each carrying TWO leg pairs, two spiracle pairs and a pair of
// ozopores (defence-gland openings). Head points to +X like every other model.
import * as THREE from 'three';
import { Parts, V, ell, tube, paint, shellMat, hairMat, tracheaMat, lerp, TAU } from './common.js';

export function buildMillipede() {
  const P = new Parts(77);
  const NSEG = 34;                                   // diplosegments
  const L = 4.6, A = 0.42;
  const C = (s) => V(L * (0.5 - s), 0, A * Math.sin(s * TAU * 0.9 + 0.3) * (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, s * 1.1))));
  const frame = (s) => {
    const T = C(Math.min(1, s + 0.002)).sub(C(Math.max(0, s - 0.002))).normalize().negate();
    const U = V(0, 1, 0), S = U.clone().cross(T).normalize();
    return { p: C(s), T, U, S };
  };
  const at = (f, a, u, w) => f.p.clone().addScaledVector(f.T, a).addScaledVector(f.U, u).addScaledVector(f.S, w);
  const orient = (g, f) => {                         // rotate a geometry built around f.p so its +X follows the body
    const q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), f.T);
    g.translate(-f.p.x, -f.p.y, -f.p.z); g.applyQuaternion(q); g.translate(f.p.x, f.p.y, f.p.z);
    return g;
  };
  const dark = new THREE.Color(0x1d120c), mid = new THREE.Color(0x3a2216), band = new THREE.Color(0xb5521f), belly = new THREE.Color(0x6b4a33);

  // ------------------------------------------------------------------ head + collum
  const hf = frame(0.0);
  const head = orient(ell(0.2, 0.19, 0.22, at(hf, 0.06, -0.01, 0), null, 28, 18), hf);
  P.add('head', paint(head, (x, y) => mid.clone().lerp(dark, THREE.MathUtils.smoothstep(y, -0.05, 0.15))));
  for (const s of [1, -1]) {
    // ocelli patch (eye field)
    for (let k = 0; k < 6; k++) P.add('eye', ell(0.018, 0.018, 0.018, at(hf, 0.1 - (k % 3) * 0.035, 0.07 - Math.floor(k / 3) * 0.035, s * 0.19), null, 8, 6));
    // short clubbed antennae (7 articles)
    const a0 = at(hf, 0.2, 0.02, s * 0.12);
    const cv = new THREE.CatmullRomCurve3([a0, at(hf, 0.34, 0.1, s * 0.22), at(hf, 0.48, 0.12, s * 0.3), at(hf, 0.58, 0.06, s * 0.36)]);
    const ap = cv.getSpacedPoints(7);
    P.limb(ap, ap.map((_, i) => 0.024 + 0.006 * Math.sin((i / 7) * Math.PI * 0.9)), { bin: 'ant', jbin: 'ant', swell: 0.25 });
    P.add('mand', ell(0.06, 0.05, 0.05, at(hf, 0.15, -0.13, s * 0.07), null, 10, 8));   // mandible + gnathochilarium
  }
  const cf = frame(0.035);
  P.add('collum', paint(orient(ell(0.11, 0.25, 0.25, at(cf, 0, 0.01, 0), null, 28, 18), cf), (x, y) => dark.clone().lerp(mid, THREE.MathUtils.smoothstep(-y, 0, 0.2))));

  // ------------------------------------------------------------------ diplosegments
  const segF = [];
  for (let i = 0; i < NSEG; i++) {
    const s = 0.07 + (i / (NSEG - 1)) * 0.9;
    const f = frame(s);
    const r = 0.235 - 0.07 * Math.pow(Math.max(0, i - NSEG + 7) / 7, 1.4);   // taper over the last rings
    segF.push({ f, r, i });
    const ring = orient(ell(0.082, r, r, f.p.clone(), null, 26, 16), f);
    paint(ring, (x, y, z) => {
      const lp = V(x, y, z).sub(f.p), along = lp.dot(f.T);
      const c = along < -0.03 ? band.clone().lerp(mid, 0.35) : dark.clone().lerp(mid, THREE.MathUtils.smoothstep(lp.y, -0.2, 0.15));
      return lp.y < -r * 0.55 ? belly.clone() : c;
    });
    P.add('trunk', ring);
    // ozopore (defence-gland opening) on each flank of most rings
    if (i > 3 && i < NSEG - 2) for (const sd of [1, -1]) P.add('ozo', ell(0.012, 0.012, 0.012, at(f, -0.01, r * 0.35, sd * r * 0.94), null, 8, 6));
  }
  const tf = frame(1.0);
  P.add('trunk', paint(orient(ell(0.09, 0.12, 0.12, at(tf, 0.02, 0, 0), null, 16, 12), tf), () => dark));   // telson / anal valves

  // ------------------------------------------------------------------ legs: 2 pairs per diplosegment
  const legs = [];
  segF.forEach(({ f, r, i }) => {
    if (i < 1 || i > NSEG - 3) return;                // a few legless rings at each end
    for (const fw of [0.03, -0.03]) for (const sd of [1, -1]) {
      const phase = Math.sin(i * 0.7 + (fw > 0 ? 0 : 0.6)) * 0.03;   // metachronal wave
      const base = at(f, fw, -r * 0.82, sd * 0.06);
      const j = [base, at(f, fw + phase, -r * 0.92, sd * 0.11), at(f, fw + phase * 1.6, -r - 0.03, sd * 0.17), at(f, fw + phase * 2, -0.32, sd * 0.2), at(f, fw + phase * 2.2, -0.36, sd * 0.21)];
      P.limb(j, [0.022, 0.02, 0.018, 0.014, 0.008], { bin: 'leg', jbin: 'leg', seg: 6, swell: 0.1 });
      legs.push({ j, i, sd });
    }
    // spiracles sit next to the leg bases (on the sternites)
    for (const sd of [1, -1]) P.add('spir', ell(0.012, 0.008, 0.012, at(f, 0.0, -r * 0.8, sd * 0.1), null, 8, 6));
  });
  segF.forEach(({ f, r }) => { for (let k = 0; k < 2; k++) { const a = (P.rand() - 0.5) * 2.2; P.hair('hair', at(f, -0.03, Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98), f.U.clone().addScaledVector(f.T, -0.8), 0.02, 0.003); } });

  P.mesh('head', 'Shell_Head', shellMat({ color: 0xffffff, vertexColors: true, map: 'pits', repeat: [3, 3], clearcoat: 0.7, ccRough: 0.2, rough: 0.7 }));
  P.mesh('collum', 'Shell_Collum', shellMat({ color: 0xffffff, vertexColors: true, map: 'ridges', repeat: [1, 3], clearcoat: 0.8, ccRough: 0.15, rough: 0.6 }));
  P.mesh('trunk', 'Shell_Diplosegments', shellMat({ color: 0xffffff, vertexColors: true, map: 'ridges', repeat: [1, 6], clearcoat: 0.85, ccRough: 0.12, rough: 0.55, bump: 0.8 }));
  P.mesh('leg', 'Shell_MillipedeLegs', shellMat({ color: 0xc98a52, map: 'ridges', repeat: [1, 3], rough: 0.7, clearcoat: 0.4 }));
  P.mesh('ant', 'Shell_Antennae', shellMat({ color: 0x8a5a36, rough: 0.8, clearcoat: 0.3 }));
  P.mesh('mand', 'Shell_Mouthparts', shellMat({ color: 0x3a2216, rough: 0.7, clearcoat: 0.4 }));
  P.mesh('eye', 'Shell_Eyes', shellMat({ color: 0x050505, clearcoat: 1, ccRough: 0.05, rough: 0.4 }));
  P.mesh('ozo', 'Shell_Ozopores', shellMat({ color: 0xf0c060, rough: 0.6, clearcoat: 0.3 }));
  P.mesh('spir', 'Shell_Spiracles', shellMat({ color: 0x0a0503, rough: 1, clearcoat: 0 }));
  P.hairMesh('hair', 'Shell_Setae', hairMat(0x7a5a40));

  // ================================================================ ORGANS
  const cl = (a, u = 0, w = 0) => { const f = frame(THREE.MathUtils.clamp(a, 0, 1)); return at(f, 0, u, w); };
  const gp = []; for (let k = 0; k <= 50; k++) gp.push(cl(k / 50, -0.02, 0.01 * Math.sin(k)));
  P.organ('Gut', tube(gp, (t) => (t < 0.08 ? 0.035 : t < 0.85 ? 0.085 : lerp(0.085, 0.045, (t - 0.85) / 0.15)), { radial: 12, steps: 240 }), 0x9bb53f,
    { label: 'Gut', system: 'digestive', note: 'A wide straight midgut for low-quality plant litter' });

  const hp = []; for (let k = 0; k <= 70; k++) hp.push(cl(0.05 + (k / 70) * 0.9, 0.12));
  const heart = [tube(hp, (t) => 0.02 + 0.01 * Math.abs(Math.sin(t * Math.PI * NSEG)), { radial: 8, steps: 300 })];
  heart.push(tube([cl(0.05, 0.12), cl(0.02, 0.1), at(hf, 0.05, 0.06, 0)], 0.015, { radial: 6 }));
  P.organ('Heart', heart, 0xe0243e, { label: 'Dorsal heart', system: 'circulatory', note: 'Two pairs of ostia in each diplosegment' }, 0.5);

  const nv = [ell(0.08, 0.06, 0.11, at(hf, 0.06, 0.05, 0)), ell(0.06, 0.04, 0.08, at(hf, 0.1, -0.08, 0))];
  const vp = []; for (let k = 0; k <= 90; k++) vp.push(cl(0.02 + (k / 90) * 0.96, -0.15));
  nv.push(tube(vp, 0.013, { radial: 6, steps: 320 }));
  segF.forEach(({ f }) => { for (const fw of [0.03, -0.03]) nv.push(ell(0.022, 0.02, 0.032, at(f, fw, -0.15, 0), null, 8, 6)); });
  P.organ('NerveCord', nv, 0xf3e7b5, { label: 'Brain & ventral nerve cord', system: 'nervous', note: 'Two ganglion pairs per diplosegment' }, 0.4);

  const tr = [];
  segF.forEach(({ f, r, i }) => {
    if (i < 1 || i > NSEG - 3 || i % 2) return;       // every other ring keeps the mesh light
    for (const sd of [1, -1]) {
      const sp = at(f, 0, -r * 0.8, sd * 0.1), pouch = at(f, 0, -r * 0.55, sd * 0.1);
      tr.push(tube([sp, pouch], 0.02, { radial: 6 }));
      for (const [a, u, w] of [[0.04, -0.02, 0.05], [-0.04, 0.05, 0.08], [0, 0.1, 0.12], [0.03, 0.02, 0.18]]) tr.push(tube([pouch, at(f, a * 0.5, -r * 0.3 + u * 0.5, sd * (0.1 + w * 0.5)), at(f, a, u, sd * w)], 0.008, { radial: 4 }));
    }
  });
  P.organ('TracheaSystem', tr, 0x8fd3ff, { label: 'Tracheal system', system: 'respiration', note: 'Spiracles beside each leg pair lead to tracheal pouches and tufts' }, 0.7, tracheaMat(0x8fd3ff, 0.75, 26));

  const mp = [];
  for (const sd of [1, -1]) {
    const pts = []; for (let k = 0; k <= 70; k++) { const t = k / 70; pts.push(cl(0.86 - 0.6 * Math.sin(Math.PI * t * 0.5), 0.02 + 0.04 * Math.sin(t * TAU * 6), sd * (0.1 + 0.03 * Math.sin(t * TAU * 5)))); }
    mp.push(tube(pts, 0.012, { radial: 5, steps: 200 }));
  }
  P.organ('MalpighianTubules', mp, 0xf2c94c, { label: 'Malpighian tubules', system: 'excretion', note: 'One long pair from the midgut–hindgut junction' }, 0.5);

  const dg = [];
  segF.forEach(({ f, r, i }) => { if (i > 3 && i < NSEG - 2) for (const sd of [1, -1]) dg.push(ell(0.03, 0.028, 0.026, at(f, -0.01, r * 0.3, sd * r * 0.78), null, 8, 6)); });
  P.organ('DefenceGlands', dg, 0xb084e8, { label: 'Defence (repugnatorial) glands', system: 'other', note: 'Paired sacs that spray irritant chemicals through the ozopores' }, 0.5);

  P.root.userData.zoom = 1.2;
  return P.root;
}
