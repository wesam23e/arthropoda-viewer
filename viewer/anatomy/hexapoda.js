// Hexapoda: a rove-beetle-style insect (short elytra expose the segmented abdomen). Faces +X.
// Three tagmata: head (compound eyes, 1 pair of antennae, mandibles) | thorax (pro-, meso-, metathorax,
// 3 pairs of 5-part legs, elytra + hindwings) | abdomen (7 visible segments with lateral spiracles).
import * as THREE from 'three';
import { Parts, V, ell, tube, paint, profileJoints, shellMat, membraneMat, hairMat, tracheaMat, profileFn, TAU, lerp } from './common.js';

export function buildInsect() {
  const P = new Parts(23);
  const deg = Math.PI / 180;

  // ---------------------------------------------------------------- HEAD
  const HEAD = V(1.55, 0.05, 0), HR = [0.4, 0.3, 0.38];
  P.add('head', ell(...HR, HEAD, null, 36, 24));
  P.add('head', ell(0.13, 0.09, 0.22, V(1.9, -0.02, 0)));                  // clypeus / labrum
  P.add('joint', ell(0.03, 0.28, 0.36, V(1.2, 0.05, 0)));                  // neck groove
  for (const s of [1, -1]) {
    P.add('eye', ell(0.17, 0.2, 0.16, V(1.55, 0.14, s * 0.31), null, 28, 18)); // compound eyes
    // mandibles: sickle-shaped jaws
    P.add('mand', tube([V(1.84, -0.06, s * 0.14), V(2.04, -0.1, s * 0.24), V(2.2, -0.08, s * 0.14), V(2.22, -0.06, s * 0.06)], (t) => lerp(0.06, 0.008, t), { radial: 8 }));
    // maxillary palps (4-segmented)
    P.limb([V(1.82, -0.17, s * 0.12), V(1.93, -0.24, s * 0.16), V(2.02, -0.25, s * 0.19), V(2.1, -0.24, s * 0.2), V(2.15, -0.22, s * 0.2)], [0.032, 0.028, 0.025, 0.02, 0.012], { bin: 'mand', jbin: 'mand' });
    // antenna: scape + pedicel + 8-article flagellum with a 3-article club (11 articles)
    const base = V(1.82, 0.14, s * 0.2);
    const curve = new THREE.CatmullRomCurve3([base, V(2.12, 0.34, s * 0.3), V(2.5, 0.42, s * 0.46), V(2.82, 0.3, s * 0.58)]);
    const pts = curve.getSpacedPoints(11), rr = [0.05, 0.042, 0.032, 0.03, 0.03, 0.03, 0.03, 0.032, 0.055, 0.066, 0.058, 0.03];
    P.limb(pts, rr, { bin: 'ant', jbin: 'ant', swell: 0.18, hair: { from: 2, per: 5, len: 0.05, th: 0.004, tilt: 1.0 } });
  }

  // -------------------------------------------------------------- THORAX (3 segments)
  const PRO = V(0.95, 0.1, 0), PR = [0.5, 0.3, 0.55];
  const MES = V(0.42, 0.08, 0), MR = [0.3, 0.26, 0.46];
  const MET = V(0.0, 0.06, 0), TR = [0.28, 0.24, 0.46];
  P.add('thorax', ell(...PR, PRO, null, 40, 26));       // prothorax (pronotum)
  P.add('thorax', ell(...MR, MES));                      // mesothorax
  P.add('thorax', ell(...TR, MET));                      // metathorax
  P.add('thorax', ell(0.12, 0.05, 0.1, V(0.4, 0.33, 0))); // scutellum
  P.add('joint', ell(0.035, 0.27, 0.46, V(0.69, 0.07, 0)));
  P.add('joint', ell(0.035, 0.24, 0.44, V(0.2, 0.06, 0)));

  // ------------------------------------------------------------ ABDOMEN (7 segments)
  const segs = [];
  const W = [0.44, 0.45, 0.45, 0.43, 0.4, 0.35, 0.27], Hh = [0.26, 0.27, 0.27, 0.26, 0.24, 0.21, 0.17];
  const dk = new THREE.Color(0x3a1808), lt = new THREE.Color(0x6a3216), bl = new THREE.Color(0x9a6a40);
  for (let i = 0; i < 7; i++) {
    const x = -0.36 - i * 0.24, c = V(x, 0.02, 0);
    segs.push({ x, w: W[i], h: Hh[i] });
    const g = ell(0.19, Hh[i] * 1.2, W[i], c, null, 28, 18);
    paint(g, (px, py) => { const v = THREE.MathUtils.smoothstep(py - c.y, -0.1, 0.1); return bl.clone().lerp(i % 2 ? lt : dk, v); });
    P.add('abd', g);
    P.add('joint', ell(0.03, Hh[i] * 1.1, W[i] * 0.93, V(x - 0.15, 0.02, 0)));     // intersegmental membrane
  }
  const endCol = () => dk;
  P.add('abd', paint(ell(0.1, 0.12, 0.2, V(-2.06, 0.0, 0)), endCol));                // terminal segment / pygidium
  for (const s of [1, -1]) P.add('abd', paint(tube([V(-2.12, 0.0, s * 0.05), V(-2.32, 0.02, s * 0.1)], 0.025, { radial: 6 }), endCol)); // cerci

  // spiracles: mesothoracic + metathoracic + 7 abdominal pairs (the tracheae start here)
  const spir = [{ x: 0.55, w: 0.46, y: 0.05 }, { x: 0.1, w: 0.45, y: 0.04 }, ...segs.map((s) => ({ x: s.x, w: s.w, y: 0.0 }))];
  for (const sp of spir) for (const s of [1, -1]) {
    P.add('spir', ell(0.045, 0.028, 0.02, V(sp.x, sp.y, s * (sp.w * 0.965)), null, 12, 8));
    P.add('joint', ell(0.06, 0.04, 0.012, V(sp.x, sp.y, s * (sp.w * 0.955)), null, 12, 8));
  }

  // ---------------------------------------------------------------- LEGS (3 pairs)
  // coxa, trochanter, femur, tibia, 5 tarsomeres + claws
  const attach = [{ x: 1.0, th: 58 }, { x: 0.42, th: 95 }, { x: 0.0, th: 132 }];
  const LL = [0.92, 1.0, 1.15];
  const prof = [[0, 0], [0.1, -0.03], [0.2, 0.0], [0.72, 0.2], [1.15, -0.32], [1.22, -0.4], [1.28, -0.47], [1.33, -0.54], [1.37, -0.6], [1.4, -0.66]];
  const rad = [0.088, 0.07, 0.074, 0.062, 0.038, 0.034, 0.03, 0.027, 0.024, 0.014];
  const legJoints = [];
  attach.forEach((a, li) => {
    for (const s of [1, -1]) {
      const dir = V(Math.cos(a.th * deg), 0, s * Math.sin(a.th * deg));
      const joints = profileJoints(V(a.x, -0.1, s * 0.36), dir, prof.map(([r, h]) => [r * LL[li], h * LL[li], 0]));
      joints.forEach((j, i) => { j.x += (li - 1) * -0.12 * Math.max(0, (prof[i][0] - 0.2) / 1.2); });  // fore legs forward, hind legs back
      P.limb(joints, rad.map((r) => r * (0.9 + 0.1 * LL[li])), { hair: { from: 2, per: [0, 0, 6, 14, 4, 4, 4, 4, 4], len: 0.06, th: 0.005, tilt: 1.0 } });
      // tibial spines (thick) and apical spurs
      const tb0 = joints[3], tb1 = joints[4], ax = tb1.clone().sub(tb0), side = V(-dir.z, 0, dir.x);
      for (let k = 0; k < 6; k++) {
        const t = 0.15 + k * 0.15, p = tb0.clone().addScaledVector(ax, t), ang = k * 2.1;
        const d = V(0, 1, 0).multiplyScalar(Math.cos(ang)).addScaledVector(side, Math.sin(ang)).addScaledVector(dir, 0.5).addScaledVector(ax.clone().normalize(), 0.4);
        P.hair('spine', p, d, 0.1, 0.013);
      }
      const tip = joints[9], back = joints[8].clone().sub(tip).normalize();
      for (const k of [-1, 1]) P.add('mand', tube([tip, tip.clone().addScaledVector(back, -0.04).addScaledVector(side, k * 0.03).add(V(0, -0.05, 0)), tip.clone().addScaledVector(side, k * 0.07).add(V(0, -0.1, 0)).addScaledVector(back, -0.05)], (t) => lerp(0.014, 0.002, t), { radial: 5 }));
      legJoints.push({ joints, s, x: a.x });
    }
  });

  // ------------------------------------------------- ELYTRA (short wing covers) + HINDWINGS
  for (const s of [1, -1]) {
    const el = ell(0.58, 0.115, 0.29, V(-0.05, 0.38, s * 0.26), new THREE.Euler(s * 0.09, -s * 0.05, 0.03), 36, 20);
    P.add('elytra', el);
    P.add('elytra', ell(0.5, 0.035, 0.05, V(-0.03, 0.51, s * 0.07), new THREE.Euler(0, 0, 0.03)));  // sutural ridge
    // hindwing: veined membrane splayed out beside the abdomen
    const phi = 38 * deg, d = V(-Math.cos(phi), 0.06, s * Math.sin(phi)), lead = V(1, 0, 0).addScaledVector(d, -d.x).normalize(), nrm = d.clone().cross(lead);
    const root = V(0.05, 0.34, s * 0.3), Lw = 1.75;
    const chord = (u) => 0.56 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 0.85) * (1 - 0.25 * u) + 0.02;
    const map = (u, v) => root.clone().addScaledVector(d, u * Lw).addScaledVector(lead, v).addScaledVector(nrm, 0.07 * Math.sin(Math.PI * u) + 0.12 * v * v);
    const N = 22;
    const pos = [], idx = [];
    // membrane = strip between leading and trailing edge, 5 chordwise rows
    const rows = 5;
    for (let i = 0; i <= N; i++) for (let r = 0; r <= rows; r++) { const u = i / N; const p = map(u, -chord(u) * (r / rows)); pos.push(p.x, p.y, p.z); }
    for (let i = 0; i < N; i++) for (let r = 0; r < rows; r++) { const a = i * (rows + 1) + r, b = (i + 1) * (rows + 1) + r; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const wg = new THREE.BufferGeometry();
    wg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    wg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
    wg.setIndex(idx); wg.computeVertexNormals();
    P.add('wing', wg);
    for (const f of [0.0, 0.25, 0.5, 0.8]) {       // veins radiate from the root
      const vp = []; for (let i = 0; i <= 14; i++) { const u = (i / 14) * (f === 0 ? 1 : 0.96); vp.push(map(u, -chord(u) * f * (0.4 + 0.6 * u))); }
      P.add('vein', tube(vp, (t) => 0.014 * (1 - 0.6 * t) + 0.004, { radial: 5, steps: 28 }));
    }
  }

  // -------------------------------------------------------------------- setae
  P.hairOnEll('hair', HEAD, ...HR, 60, { len: 0.05, th: 0.004, sweep: V(-0.5, 0, 0) });
  P.hairOnEll('hair', PRO, ...PR, 70, { len: 0.05, th: 0.004, sweep: V(-0.5, 0, 0), minY: 0 });
  segs.forEach((s) => P.hairOnEll('hair', V(s.x, 0.02, 0), 0.16, s.h, s.w, 22, { len: 0.06, th: 0.0045, sweep: V(-1, 0, 0) }));

  // ------------------------------------------------------------- shell meshes
  P.mesh('head', 'Shell_Head', shellMat({ color: 0x5c2a12, map: 'pits', repeat: [3, 3], clearcoat: 0.6, ccRough: 0.2, bump: 1.6, rough: 0.8 }));
  P.mesh('thorax', 'Shell_Thorax', shellMat({ color: 0x5c2a12, map: 'pits', repeat: [3, 3], clearcoat: 0.6, ccRough: 0.2, bump: 1.6, rough: 0.8 }));
  P.mesh('abd', 'Shell_Abdomen', shellMat({ color: 0xffffff, vertexColors: true, map: 'plain', repeat: [3, 3], clearcoat: 0.5, ccRough: 0.25, rough: 0.8 }));
  P.mesh('elytra', 'Shell_Elytra', shellMat({ color: 0x22100a, map: 'pits', repeat: [6, 6], bump: 2.6, clearcoat: 0.9, ccRough: 0.12, metal: 0.25, rough: 0.55 }));
  P.mesh('leg', 'Shell_Legs', shellMat({ color: 0x6a3418, map: 'ridges', repeat: [1, 5], clearcoat: 0.4, bump: 1.2, rough: 0.8 }));
  P.mesh('ant', 'Shell_Antennae', shellMat({ color: 0x8a5a2a, map: 'ridges', repeat: [1, 3], rough: 0.8, clearcoat: 0.3 }));
  P.mesh('joint', 'Shell_Joints', shellMat({ color: 0xa8814f, map: 'plain', rough: 1, clearcoat: 0, bump: 1 }));
  P.mesh('mand', 'Shell_Mandibles', shellMat({ color: 0x3a1608, clearcoat: 0.9, ccRough: 0.12, rough: 0.6 }));
  P.mesh('eye', 'Shell_CompoundEyes', shellMat({ color: 0x120a06, map: 'facets', repeat: [2, 2], bump: 4, clearcoat: 1, ccRough: 0.08, rough: 0.4, metal: 0.4 }));
  P.mesh('spir', 'Shell_Spiracles', shellMat({ color: 0x0c0604, rough: 1, clearcoat: 0 }));
  const wm = membraneMat(0xd8c9a6, 0.5); P.mesh('wing', 'Shell_Hindwings', wm);
  P.mesh('vein', 'Shell_WingVeins', shellMat({ color: 0x3a2412, rough: 0.8, clearcoat: 0.2 }));
  P.hairMesh('hair', 'Shell_Setae', hairMat(0x8a6038));
  P.hairMesh('spine', 'Shell_Spines', hairMat(0x2a1408));

  // ================================================================ ORGANS
  const g = (x, y, z) => V(x, y, z);

  // Brain + optic lobes + sub-oesophageal ganglion; ventral nerve cord with segmental ganglia
  const nerve = [ell(0.16, 0.12, 0.2, g(1.55, 0.12, 0)), ell(0.1, 0.08, 0.1, g(1.42, -0.06, 0))];
  for (const s of [1, -1]) {
    nerve.push(ell(0.09, 0.1, 0.1, g(1.55, 0.14, s * 0.24)));
    nerve.push(tube([g(1.52, 0.1, s * 0.12), g(1.52, 0.0, s * 0.1), g(1.44, -0.06, s * 0.05)], 0.02, { radial: 6 }));        // circum-oesophageal connectives
    nerve.push(tube([g(1.6, 0.18, s * 0.1), g(1.78, 0.17, s * 0.15), g(1.84, 0.14, s * 0.2), g(2.0, 0.3, s * 0.28)], 0.016, { radial: 6 })); // antennal nerve
  }
  const gang = [[1.0, -0.14], [0.42, -0.14], [0.0, -0.14], ...[0, 1, 2, 3, 4].map((k) => [-0.45 - k * 0.34, -0.12])];
  let prev = g(1.42, -0.06, 0);
  for (const [x, y] of gang) {
    const gp = g(x, y, 0);
    nerve.push(ell(0.07, 0.045, 0.07, gp));
    for (const s of [1, -1]) nerve.push(tube([prev, gp].map((p) => p.clone().add(g(0, 0, s * 0.02))), 0.012, { radial: 5 }));
    nerve.push(tube([gp, gp.clone().add(g(0, 0.0, 0.2)), gp.clone().add(g(0, 0.02, 0.32))], 0.008, { radial: 4 }), tube([gp, gp.clone().add(g(0, 0.0, -0.2)), gp.clone().add(g(0, 0.02, -0.32))], 0.008, { radial: 4 }));
    prev = gp;
  }
  P.organ('NerveCord', nerve, 0xf3e7b5, { label: 'Brain & ventral nerve cord', system: 'nervous', note: 'Cerebral ganglia in the head; paired ganglia in each segment' }, 0.4);

  // Gut: pharynx > oesophagus > crop > proventriculus > midgut (ventriculus) > ileum > rectum > anus
  const gutPts = [g(1.9, -0.02, 0), g(1.55, 0.0, 0), g(1.2, -0.03, 0), g(0.85, -0.02, 0), g(0.5, 0.0, 0), g(0.0, 0.0, 0), g(-0.5, 0.02, 0), g(-1.0, 0.0, 0), g(-1.3, 0.02, 0), g(-1.55, 0.0, 0), g(-1.85, 0.0, 0), g(-2.1, 0.0, 0)];
  const gr = profileFn([[0, 0.03], [0.1, 0.03], [0.22, 0.035], [0.3, 0.1], [0.38, 0.08], [0.43, 0.05], [0.5, 0.11], [0.7, 0.15], [0.76, 0.1], [0.8, 0.045], [0.9, 0.05], [0.94, 0.08], [1, 0.03]]);
  const gutG = [tube(gutPts, gr, { radial: 14, steps: 130 })];
  for (let k = 0; k < 8; k++) { const a = k * 0.8, x = 0.38 - 0.0 * k + (k % 2) * 0.06; gutG.push(ell(0.035, 0.035, 0.05, g(x + 0.02 * k - 0.1, Math.sin(a) * 0.09, Math.cos(a) * 0.1))); }  // gastric caeca
  P.organ('Gut', gutG, 0x9bb53f, { label: 'Gut (foregut–midgut–hindgut)', system: 'digestive', note: 'Crop, proventriculus, midgut, rectum' });

  // Dorsal vessel: 8 chambered heart in the abdomen + aorta to the brain
  const heartPts = [g(-1.9, 0.17, 0), g(-1.4, 0.19, 0), g(-0.85, 0.2, 0), g(-0.3, 0.18, 0), g(0.3, 0.2, 0), g(0.9, 0.27, 0), g(1.45, 0.18, 0)];
  const hearts = [tube(heartPts, (t) => (t < 0.55 ? 0.034 + 0.02 * Math.pow(Math.abs(Math.sin(t / 0.55 * Math.PI * 8)), 0.7) : 0.022), { radial: 10, steps: 150 })];
  for (let k = 0; k < 8; k++) for (const s of [1, -1]) hearts.push(ell(0.015, 0.015, 0.018, g(-1.85 + k * 0.2 + 0.1, 0.2 + k * 0.004, s * 0.05)));
  P.organ('Heart', hearts, 0xe0243e, { label: 'Dorsal vessel (heart)', system: 'circulatory', note: 'Chambered heart pumps hemolymph forward through the aorta' }, 0.55);

  // Tracheal system: spiracle -> short stalk -> longitudinal trunk (L/R) -> dorsal, visceral & ventral branches + tracheoles + air sacs
  const tr = [], rnd = P.rand;
  const trunkPts = (s) => [g(1.6, 0.1, s * 0.22), ...spir.map((sp) => g(sp.x, sp.y + 0.04, s * (sp.w - 0.12))), g(-2.0, 0.02, s * 0.1)].sort((a, b) => b.x - a.x);
  for (const s of [1, -1]) {
    tr.push(tube(trunkPts(s), 0.04, { radial: 10, steps: 150 }));
    for (const sp of spir) {
      const stalk0 = g(sp.x, sp.y, s * (sp.w * 0.95)), trunk = g(sp.x, sp.y + 0.04, s * (sp.w - 0.12));
      tr.push(tube([stalk0, g(sp.x, sp.y + 0.02, s * (sp.w - 0.06)), trunk], 0.026, { radial: 8 }));
      const branches = [g(sp.x, 0.19, s * 0.07), g(sp.x, 0.0, s * 0.09), g(sp.x, -0.11, s * 0.07)]; // dorsal (heart), visceral (gut), ventral (nerve cord)
      for (const b of branches) {
        tr.push(tube([trunk, trunk.clone().lerp(b, 0.5).add(g(0, 0.02, 0)), b], 0.014, { radial: 6 }));
        for (let k = 0; k < 3; k++) {                                           // tracheoles
          const a = (rnd() - 0.5) * 1.4, e = b.clone().add(g((rnd() - 0.5) * 0.2, (rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.1));
          tr.push(tube([b, b.clone().lerp(e, 0.5).add(g(Math.cos(a) * 0.03, 0.02, 0.0)), e], 0.006, { radial: 4 }));
        }
      }
    }
    // transverse commissures arching over the gut
    for (const sp of spir.slice(1)) tr.push(tube([g(sp.x - 0.06, sp.y + 0.04, s * (sp.w - 0.12)), g(sp.x - 0.06, 0.15, s * 0.08), g(sp.x - 0.06, 0.16, 0)], 0.011, { radial: 5 }));
    // tracheae running into the head and into every leg
    tr.push(tube([g(1.6, 0.1, s * 0.22), g(1.7, 0.14, s * 0.2), g(1.84, 0.14, s * 0.2)], 0.02, { radial: 6 }));
    tr.push(tube([g(1.6, 0.1, s * 0.22), g(1.55, 0.08, s * 0.08)], 0.018, { radial: 6 }));
  }
  for (const lj of legJoints) {
    const j = lj.joints, s = lj.s, trunk = g(lj.x, 0.0, s * 0.3);
    tr.push(tube([g(lj.x, 0.0, s * 0.24), j[0], j[1].clone().lerp(j[2], 0.5), j[2].clone().lerp(j[3], 0.35)], 0.014, { radial: 6, steps: 24 }));
  }
  P.organ('Tracheae', tr, 0x8fd3ff, { label: 'Tracheal system', system: 'respiration', note: 'Spiracles → chitin-lined tracheae → tracheoles deliver air to tissues' }, 0.7, tracheaMat(0x8fd3ff, 0.75));
  // air sacs
  const sacs = [];
  for (const s of [1, -1]) for (const [x, r] of [[-0.6, 0.11], [-1.05, 0.1], [-1.5, 0.08]])
    sacs.push(ell(r * 1.2, r * 0.9, r, g(x, 0.05, s * (0.28 - (x < -1.3 ? 0.08 : 0)))));
  P.organ('AirSacs', sacs, 0xbfe6ff, { label: 'Air sacs', system: 'respiration', note: 'Expanded tracheal reservoirs in the abdomen' }, 0.7);

  // Malpighian tubules: 6 slender tubes from the midgut–hindgut junction
  const malp = [];
  for (let k = 0; k < 6; k++) {
    const s = k % 2 ? 1 : -1, hi = k >> 1, ph = k * 1.9, pts = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      pts.push(g(-1.28 + 1.05 * Math.sin(Math.PI * t) * (0.7 + 0.12 * hi), 0.0 + 0.08 * Math.sin(t * TAU * 1.5 + ph) + 0.03 * hi, s * (0.16 + 0.1 * Math.sin(Math.PI * t) + 0.03 * hi)));
    }
    malp.push(tube(pts, 0.019, { radial: 6, steps: 110 }));
  }
  P.organ('MalpighianTubules', malp, 0xf2c94c, { label: 'Malpighian tubules', system: 'excretion', note: 'Blind tubes absorb nitrogenous waste and pass uric acid to the hindgut' }, 0.45);

  return P.root;
}
