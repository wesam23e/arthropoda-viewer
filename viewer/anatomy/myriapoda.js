// Myriapoda: a centipede (Scolopendra-style chilopod) on an S-shaped path so the long trunk stays compact.
// Distinct head (1 pair of antennae, eyes, mandibles/maxillae, forcipules = modified 1st legs) +
// trunk of 21 leg-bearing segments, each with one pair of 7-article legs; last pair are long "anal" legs.
import * as THREE from 'three';
import { Parts, V, ell, boxEll, tube, paint, shellMat, hairMat, tracheaMat, lerp, TAU } from './common.js';

export function buildCentipede() {
  const P = new Parts(51);
  const NSEG = 21;
  // ---- centreline: head at s=0 (+x), tail at s=1; frame at s gives tangent T, side S (horizontal), up U
  const L = 4.3, A = 0.62;
  const C = (s) => V(L * (0.5 - s), 0.0, A * Math.sin(s * TAU * 1.0 + 0.4) * (0.4 + 0.6 * Math.sin(Math.PI * Math.min(1, s * 1.15))));
  const frame = (s) => {
    const T = C(Math.min(1, s + 0.002)).sub(C(Math.max(0, s - 0.002))).normalize().negate();   // points toward the head
    const U = V(0, 1, 0), Sd = U.clone().cross(T).normalize();                                  // side axis (+ = left of head)
    return { p: C(s), T, U, S: Sd };
  };
  const at = (f, a, u, w) => f.p.clone().addScaledVector(f.T, a).addScaledVector(f.U, u).addScaledVector(f.S, w); // local coords -> world

  // ------------------------------------------------------------------ head
  const hf = frame(0.0);
  const headC = at(hf, 0.05, 0.02, 0);
  const headG = ell(0.31, 0.12, 0.34, headC, null, 32, 20);
  // orient the head ellipsoid along the body axis
  const qh = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), hf.T);
  headG.translate(-headC.x, -headC.y, -headC.z); headG.applyQuaternion(qh); headG.translate(headC.x, headC.y, headC.z);
  const hc = new THREE.Color(0x5a1f0c), hl = new THREE.Color(0x8a3a14);
  paint(headG, (x, y) => hc.clone().lerp(hl, THREE.MathUtils.smoothstep(y, -0.1, 0.16)));
  P.add('head', headG);
  // forcipules: pair of large curved fangs (modified first walking legs) with a venom pore at the tip
  for (const s of [1, -1]) {
    P.add('fang', tube([at(hf, 0.3, -0.08, s * 0.14), at(hf, 0.45, -0.14, s * 0.24), at(hf, 0.62, -0.14, s * 0.2), at(hf, 0.72, -0.1, s * 0.07)], (t) => lerp(0.08, 0.008, Math.pow(t, 0.85)), { radial: 10 }));
    P.add('fang', ell(0.1, 0.07, 0.09, at(hf, 0.25, -0.07, s * 0.14), null, 14, 10));     // forcipular coxosternite base
    // mandibles + 1st/2nd maxillae (small paired mouthparts)
    P.add('mand', tube([at(hf, 0.25, -0.1, s * 0.07), at(hf, 0.34, -0.16, s * 0.07)], 0.045, { radial: 8 }));
    P.limb([at(hf, 0.2, -0.1, s * 0.16), at(hf, 0.3, -0.17, s * 0.19), at(hf, 0.38, -0.19, s * 0.15), at(hf, 0.43, -0.2, s * 0.1)], [0.04, 0.036, 0.03, 0.018], { bin: 'mand', jbin: 'mand' });
    // eyes: cluster of 4 ocelli each side
    for (let k = 0; k < 4; k++) P.add('eye', ell(0.025, 0.025, 0.025, at(hf, 0.1 + (k % 2) * 0.07 + (k > 1 ? 0.02 : 0), 0.1 - 0.015 * k, s * (0.27 - 0.03 * (k % 2) - 0.01 * k)), null, 10, 8));
    // antenna: 17 articles, long and tapering; hairs on every article
    const a0 = at(hf, 0.28, 0.06, s * 0.2);
    const cv = new THREE.CatmullRomCurve3([a0, at(hf, 0.7, 0.13, s * 0.4), at(hf, 1.15, 0.12, s * 0.62), at(hf, 1.55, 0.03, s * 0.78)]);
    const ap = cv.getSpacedPoints(17);
    P.limb(ap, ap.map((_, i) => 0.03 * (1 - i / 18) + 0.007), { bin: 'ant', jbin: 'ant', swell: 0.2, hair: { from: 0, per: 3, len: 0.05, th: 0.004, tilt: 1.0 } });
  }
  P.add('joint', ell(0.025, 0.14, 0.3, at(hf, -0.32, 0.0, 0)));   // neck groove

  // ------------------------------------------------------- trunk: 21 segments
  const segF = [], N1 = NSEG + 0.6;
  const dkc = new THREE.Color(0x4a1a0a), mdc = new THREE.Color(0x7a3012), ylc = new THREE.Color(0xd6a13a), cream = new THREE.Color(0xd9b886);
  for (let i = 0; i < NSEG; i++) {
    const s = 0.065 + (i / (NSEG - 1)) * 0.915;
    const f = frame(s), w = 0.3 - 0.09 * Math.pow(i / NSEG, 1.5) + 0.02 * Math.sin(i * 0.9), h = 0.14;
    segF.push({ f, w, i });
    const long = i % 2 === 0;                                           // alternating long/short tergites
    const seglen = 0.098;
    const tg = boxEll(seglen * (long ? 1.42 : 1.22), h, w, f.p.clone(), 0.55, 24, 14);
    const q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), f.T);
    tg.translate(-f.p.x, -f.p.y, -f.p.z); tg.applyQuaternion(q); tg.translate(f.p.x, f.p.y, f.p.z);
    paint(tg, (x, y) => {
      const dorsal = THREE.MathUtils.smoothstep(y - f.p.y, -0.04, 0.1);
      const c = cream.clone().lerp(i < 1 || i === NSEG - 1 ? ylc : mdc, THREE.MathUtils.smoothstep(y - f.p.y, -0.1, 0.0)).lerp(i % 3 === 0 ? dkc : mdc, dorsal * 0.7);
      return c;
    });
    P.add('trunk', tg);
    // pleural membrane groove between segments
    const gv = ell(0.012, h * 0.95, w * 0.97, f.p.clone().addScaledVector(f.T, -seglen * 1.18), null, 14, 8);
    gv.translate(-f.p.x, -f.p.y, -f.p.z); gv.applyQuaternion(q); gv.translate(f.p.x, f.p.y, f.p.z);
    P.add('joint', gv);
  }
  // telson (terminal segment)
  const tf = frame(1.0), tq = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), tf.T);
  const te = ell(0.1, 0.07, 0.14, tf.p.clone().addScaledVector(tf.T, -0.12), null, 14, 10); te.translate(-tf.p.x, -tf.p.y, -tf.p.z); te.applyQuaternion(tq); te.translate(tf.p.x, tf.p.y, tf.p.z);
  P.add('trunk', paint(te, () => ylc));

  // ------------------------------------------------------------------- legs
  // 7 articles: coxa, trochanter, prefemur, femur, tibia, tarsus 1, tarsus 2 (+ claw)
  const spirSeg = new Set([2, 4, 6, 8, 10, 12, 14, 16, 18]);   // segments that bear spiracles
  const legData = [];
  segF.forEach(({ f, w, i }) => {
    const last = i === NSEG - 1, Ls = last ? 2.0 : 0.78 + 0.14 * Math.sin(i / NSEG * Math.PI);
    for (const s of [1, -1]) {
      const sweep = last ? -0.95 : -0.38;                       // legs rake backward, anal legs trail behind
      const o = at(f, 0.0, -0.07, s * (w - 0.03));
      const pr = last
        ? [[0, 0, 0], [0.04, -0.02, -0.03], [0.12, -0.02, -0.12], [0.2, 0.02, -0.4], [0.28, 0, -0.8], [0.34, -0.05, -1.2], [0.38, -0.08, -1.55], [0.4, -0.1, -1.75]]
        : [[0, 0, 0], [0.04, -0.04, -0.01], [0.12, -0.03, -0.03], [0.22, 0.04, -0.1], [0.4, 0.0, -0.22], [0.58, -0.12, -0.3], [0.7, -0.22, -0.34], [0.78, -0.27, -0.36]];
      // pr = [outwards, up, along-body(+ forward)] in segment-local coords, scaled by leg length
      const joints = pr.map(([out, up, fw]) => at(f, fw * Ls * 0.6 + (last ? 0 : 0), -0.07 + up * Ls * (last ? 0.6 : 1), s * (w - 0.03 + out * Ls * (last ? 0.7 : 1))));
      // keep feet roughly at ground level (y = -0.35)
      joints.forEach((j, k) => { if (k > 4) j.y = lerp(j.y, -0.36 + (last ? 0.18 : 0), 0.5); });
      const rr = last ? [0.07, 0.065, 0.075, 0.07, 0.05, 0.04, 0.03, 0.012] : [0.05, 0.045, 0.05, 0.048, 0.038, 0.03, 0.023, 0.009];
      P.limb(joints, rr, { bin: 'leg', jbin: 'joint', seg: 8, swell: 0.12, hair: { from: 2, per: last ? [0, 0, 6, 10, 10, 8, 4] : [0, 0, 1, 3, 4, 3, 2], len: 0.045, th: 0.0042, tilt: 1.0 } });
      // terminal claw
      const tip = joints[7], back = joints[6].clone().sub(tip).normalize();
      P.add('fang', tube([tip, tip.clone().addScaledVector(back, -0.03).add(V(0, -0.025, 0)), tip.clone().addScaledVector(back, -0.07).add(V(0, -0.03, 0))], (t) => lerp(0.01, 0.002, t), { radial: 5 }));
      legData.push({ joints, s, i });
    }
    // spiracle on the pleural membrane just above the leg base
    if (spirSeg.has(i)) for (const s of [1, -1]) {
      P.add('spir', ell(0.026, 0.02, 0.015, at(f, 0.0, 0.0, s * (w * 0.995)), null, 10, 8));
      P.add('joint', ell(0.036, 0.028, 0.01, at(f, 0.0, 0.0, s * (w * 0.985)), null, 10, 8));
    }
  });

  // -------------------------------------------------------------- bristles + meshes
  segF.forEach(({ f, w }) => { for (let k = 0; k < 5; k++) { const a = (P.rand() - 0.5) * 2.4, pt = at(f, (P.rand() - 0.5) * 0.12, 0.11, Math.sin(a) * w * 0.85); P.hair('hair', pt, f.U.clone().addScaledVector(f.T, -0.6), 0.04, 0.0035); } });
  P.mesh('head', 'Shell_Head', shellMat({ color: 0xffffff, vertexColors: true, map: 'pits', repeat: [3, 3], clearcoat: 0.55, ccRough: 0.25, rough: 0.8, bump: 1.6 }));
  P.mesh('trunk', 'Shell_Trunk', shellMat({ color: 0xffffff, vertexColors: true, map: 'ridges', repeat: [1, 2], clearcoat: 0.6, ccRough: 0.25, rough: 0.75, bump: 1.0 }));
  P.mesh('leg', 'Shell_Legs', shellMat({ color: 0xe0a83c, map: 'ridges', repeat: [1, 4], clearcoat: 0.5, ccRough: 0.3, rough: 0.75, bump: 1.2 }));
  P.mesh('ant', 'Shell_Antennae', shellMat({ color: 0xc88a2c, map: 'ridges', repeat: [1, 3], rough: 0.8, clearcoat: 0.3 }));
  P.mesh('fang', 'Shell_Forcipules', shellMat({ color: 0x1c0a04, clearcoat: 0.9, ccRough: 0.12, rough: 0.6 }));
  P.mesh('mand', 'Shell_Mouthparts', shellMat({ color: 0x4a2008, rough: 0.7, clearcoat: 0.5 }));
  P.mesh('joint', 'Shell_Joints', shellMat({ color: 0x2a1208, map: 'plain', rough: 1, clearcoat: 0 }));
  P.mesh('eye', 'Shell_Eyes', shellMat({ color: 0x050505, clearcoat: 1, ccRough: 0.05, rough: 0.4, map: 'plain' }));
  P.mesh('spir', 'Shell_Spiracles', shellMat({ color: 0x0a0503, rough: 1, clearcoat: 0 }));
  P.hairMesh('hair', 'Shell_Setae', hairMat(0xb08a50));

  // ================================================================ ORGANS
  const g = (x, y, z) => V(x, y, z);
  const cl = (a, u = 0, w = 0) => { const s = THREE.MathUtils.clamp(a, 0, 1), f = frame(s); return at(f, 0, u, w); };   // point on the trunk by fraction a (0 head .. 1 tail)
  const sSeg = (i) => 0.065 + (i / (NSEG - 1)) * 0.915;
  const gutPts = []; for (let k = 0; k <= 40; k++) gutPts.push(cl(0.0 + k / 40 * 1.0, -0.01, 0.015 * Math.sin(k * 0.9)));

  // Gut: pharynx > oesophagus > midgut (the bulk) > hindgut/rectum
  const gr = (t) => (t < 0.08 ? 0.03 : t < 0.2 ? lerp(0.03, 0.065, (t - 0.08) / 0.12) : t < 0.86 ? 0.065 + 0.008 * Math.sin(t * 90) : lerp(0.065, 0.04, (t - 0.86) / 0.14));
  P.organ('Gut', tube(gutPts, gr, { radial: 12, steps: 220 }), 0x9bb53f, { label: 'Gut', system: 'digestive', note: 'Straight tube from mouth to anus' });

  // Dorsal heart: one chamber per segment with a pair of ostia, aorta forward into the head
  const hp = []; for (let k = 0; k <= 60; k++) hp.push(cl(0.04 + k / 60 * 0.9, 0.07));
  const heart = [tube(hp, (t) => 0.02 + 0.013 * Math.pow(Math.abs(Math.sin(t * Math.PI * NSEG)), 0.7), { radial: 8, steps: 320 })];
  const ao = []; for (let k = 0; k <= 8; k++) ao.push(cl(0.04 - k / 8 * 0.04, 0.075 + 0.02 * k / 8)); ao.push(at(hf, 0.1, 0.07, 0));
  heart.push(tube(ao, 0.016, { radial: 6 }));
  for (let i = 0; i < NSEG; i++) for (const s of [1, -1]) heart.push(ell(0.011, 0.011, 0.011, cl(sSeg(i) - 0.002, 0.08, s * 0.025), null, 6, 4));
  P.organ('Heart', heart, 0xe0243e, { label: 'Dorsal heart', system: 'circulatory', note: 'A chambered tube with ostia in every segment' }, 0.5);

  // Nervous system: brain + circum-oesophageal ring, ventral cord with a ganglion per segment and segmental nerves to the legs
  const nv = [ell(0.1, 0.06, 0.15, at(hf, 0.08, 0.04, 0)), ell(0.08, 0.05, 0.1, at(hf, 0.15, -0.07, 0))];
  for (const s of [1, -1]) {
    nv.push(tube([at(hf, 0.1, 0.05, s * 0.1), at(hf, 0.18, 0.0, s * 0.06), at(hf, 0.15, -0.07, s * 0.03)], 0.012, { radial: 6 }));
    nv.push(tube([at(hf, 0.14, 0.07, s * 0.12), at(hf, 0.4, 0.09, s * 0.25), at(hf, 0.6, 0.1, s * 0.4)], 0.01, { radial: 5 }));   // antennal nerves
  }
  const vp = []; for (let k = 0; k <= 80; k++) vp.push(cl(0.01 + k / 80 * 0.98, -0.1));
  nv.push(tube(vp, 0.014, { radial: 6, steps: 300 }));
  for (let i = 0; i < NSEG; i++) {
    const f = segF[i].f, w = segF[i].w;
    nv.push(ell(0.035, 0.03, 0.05, at(f, 0, -0.1, 0)));
    for (const s of [1, -1]) nv.push(tube([at(f, 0, -0.1, 0), at(f, 0.0, -0.08, s * w * 0.5), at(f, 0.0, -0.07, s * (w - 0.04))], 0.007, { radial: 4 }));
  }
  P.organ('NerveCord', nv, 0xf3e7b5, { label: 'Brain & ventral nerve cord', system: 'nervous', note: 'Cerebral ganglion; one ganglion per segment' }, 0.4);

  // Tracheal system: 9 spiracle pairs -> atrium -> branching tracheal tufts to the gut, heart, cord and legs (no long trunks)
  const tr = [], rnd = P.rand;
  const tuft = (root, targets, r) => {
    for (const t of targets) {
      const mid = root.clone().lerp(t, 0.5).add(g((rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.03, (rnd() - 0.5) * 0.04));
      tr.push(tube([root, mid, t], r, { radial: 6 }));
      for (let k = 0; k < 3; k++) {                                // tracheoles
        const e = t.clone().add(g((rnd() - 0.5) * 0.14, (rnd() - 0.5) * 0.08, (rnd() - 0.5) * 0.12));
        tr.push(tube([t, t.clone().lerp(e, 0.5).add(g(0, 0.02, 0)), e], r * 0.42, { radial: 4 }));
      }
    }
  };
  for (const i of spirSeg) {
    const f = segF[i].f, w = segF[i].w;
    for (const s of [1, -1]) {
      const sp = at(f, 0, 0, s * (w * 0.98)), atrium = at(f, 0, 0, s * (w - 0.1));
      tr.push(tube([sp, atrium], 0.034, { radial: 8 }));
      tuft(atrium, [at(f, 0.05, 0.06, s * 0.05), at(f, -0.06, 0.0, s * 0.05), at(f, 0.0, -0.07, s * 0.04), at(f, 0.0, -0.05, s * 0.2), at(f, 0.06, 0.04, s * 0.2), at(f, -0.05, 0.05, s * 0.16), at(f, 0.0, 0.06, s * 0.1)], 0.018);
      // tracheal branch into the adjacent leg
      const lj = legData.find((d) => d.i === i && d.s === s);
      if (lj) tr.push(tube([atrium, lj.joints[0], lj.joints[2].clone().lerp(lj.joints[3], 0.4)], 0.012, { radial: 6, steps: 16 }));
    }
  }
  P.organ('TracheaSystem', tr, 0x8fd3ff, { label: 'Tracheal system', system: 'respiration', note: 'Paired spiracles open into branching air tubes — no lungs or gills' }, 0.7, tracheaMat(0x8fd3ff, 0.75, 26));

  // Malpighian tubules: 1 long pair from the midgut-hindgut junction, looping forward along the gut
  const mp = [];
  for (const s of [1, -1]) for (const hi of [0, 1]) {
    const pts = [];
    for (let k = 0; k <= 70; k++) {
      const t = k / 70;
      pts.push(cl(0.82 - 0.5 * Math.sin(Math.PI * t) * (0.55 + 0.3 * hi), 0.0 + 0.045 * Math.sin(t * TAU * 5 + hi * 2), s * (0.07 + 0.05 * Math.sin(t * TAU * 6 + hi) + 0.04 * hi)));
    }
    mp.push(tube(pts, 0.011, { radial: 5, steps: 200 }));
  }
  P.organ('MalpighianTubules', mp, 0xf2c94c, { label: 'Malpighian tubules', system: 'excretion', note: 'Thin tubes empty uric-acid waste into the hindgut' }, 0.5);

  // Venom glands in the forcipules
  const vg = [];
  for (const s of [1, -1]) vg.push(ell(0.08, 0.04, 0.045, at(hf, 0.14, -0.03, s * 0.17), null, 12, 8), tube([at(hf, 0.2, -0.05, s * 0.15), at(hf, 0.3, -0.08, s * 0.14), at(hf, 0.45, -0.14, s * 0.24), at(hf, 0.6, -0.14, s * 0.2)], 0.006, { radial: 5 }));
  P.organ('VenomGlands', vg, 0xb084e8, { label: 'Venom glands', system: 'other', note: 'Open at the forcipule tips' }, 0.45);

  P.root.userData.zoom = 1.25;
  return P.root;
}
