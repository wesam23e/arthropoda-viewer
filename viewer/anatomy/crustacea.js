// Crustacea: a clawed lobster (decapod). Faces +X.
// Cephalothorax (carapace) + 6 abdominal somites + telson/tail fan; 2 pairs of antennae, stalked eyes,
// chelipeds (big claws), 4 pairs of walking legs, swimmerets (pleopods) under somites 1-5.
import * as THREE from 'three';
import { Parts, V, ell, tube, paint, shellMat, hairMat, lerp, TAU } from './common.js';

export function buildLobster() {
  const P = new Parts(37);
  const deg = Math.PI / 180;
  const CAR = V(0.55, 0.15, 0), CR = [1.0, 0.5, 0.6];

  // ------------------------------------------------------------- carapace
  const carG = ell(...CR, CAR, null, 48, 32);
  const dorsal = new THREE.Color(0x6e2113), side = new THREE.Color(0xb9461f), belly = new THREE.Color(0xe3b27a), spot = new THREE.Color(0xd9722f);
  paint(carG, (x, y, z) => {
    const h = THREE.MathUtils.smoothstep(y - CAR.y, -0.35, 0.3);
    const c = belly.clone().lerp(side, THREE.MathUtils.smoothstep(y - CAR.y, -0.4, -0.05)).lerp(dorsal, h * 0.8);
    c.lerp(spot, 0.18 * (0.5 + 0.5 * Math.sin(x * 23) * Math.sin(z * 19)));
    return c;
  });
  P.add('car', carG);
  // rostrum with a few lateral spines + cervical groove (division between head and thorax regions)
  P.add('car', paint(tube([V(1.45, 0.3, 0), V(1.75, 0.35, 0), V(2.1, 0.38, 0)], (t) => lerp(0.1, 0.006, t), { radial: 8 }), () => dorsal));
  for (const s of [1, -1]) for (const x of [1.62, 1.8]) P.add('car', paint(tube([V(x, 0.33, s * 0.05), V(x + 0.1, 0.34, s * 0.1)], (t) => lerp(0.028, 0.002, t), { radial: 5 }), () => dorsal));
  const groove = [];
  for (let a = 12; a <= 168; a += 8) { const ry = CR[1] * Math.sqrt(1 - Math.pow((0.7 - CAR.x) / CR[0], 2)) * 1.005, rz = CR[2] * Math.sqrt(1 - Math.pow((0.7 - CAR.x) / CR[0], 2)) * 1.005; groove.push(V(0.7, CAR.y + ry * Math.sin(a * deg), rz * Math.cos(a * deg))); }
  P.add('joint', tube(groove, 0.014, { radial: 5, steps: 40 }));
  P.add('sternum', ell(0.82, 0.07, 0.4, V(0.55, -0.3, 0)));

  // --------------------------------------------------- eyes (stalked) + antennules + antennae
  for (const s of [1, -1]) {
    P.add('leg', tube([V(1.35, 0.3, s * 0.15), V(1.62, 0.4, s * 0.28)], 0.05, { radial: 8 }));
    P.add('eye', ell(0.095, 0.095, 0.095, V(1.66, 0.43, s * 0.3), null, 22, 14));
    // antennules (1st antennae): two short flagella
    for (const k of [0, 1]) {
      const c = new THREE.CatmullRomCurve3([V(1.5, 0.24, s * (0.12 + 0.05 * k)), V(1.85, 0.34, s * (0.2 + 0.12 * k)), V(2.2, 0.3, s * (0.34 + 0.2 * k)), V(2.45, 0.2, s * (0.48 + 0.26 * k))]);
      const pts = c.getSpacedPoints(10);
      P.limb(pts, pts.map((_, i) => 0.032 * (1 - i / 11) + 0.008), { bin: 'ant', jbin: 'ant', swell: 0.2 });
    }
    // antennae (2nd antennae): thick 3-article peduncle + a very long whip of many articles
    const ac = new THREE.CatmullRomCurve3([V(1.45, 0.2, s * 0.3), V(2.0, 0.42, s * 0.65), V(2.2, 0.5, s * 1.0), V(1.5, 0.45, s * 1.35), V(0.4, 0.35, s * 1.55)]);
    const ap = ac.getSpacedPoints(18);
    P.limb(ap, ap.map((_, i) => (i < 4 ? 0.06 - i * 0.008 : 0.038 * (1 - (i - 4) / 15) + 0.007)), { bin: 'ant', jbin: 'ant', swell: 0.15, hair: { from: 5, per: 3, len: 0.05, th: 0.004, tilt: 1.0 } });
  }

  // -------------------------------------------------------------- mouthparts
  for (const s of [1, -1]) {
    P.add('leg', ell(0.1, 0.07, 0.11, V(1.25, -0.3, s * 0.13)));                                          // mandible
    for (const [x, L] of [[1.12, 0.45], [0.95, 0.55], [0.78, 0.65]])                                      // 3 pairs of maxillipeds
      P.limb([V(x, -0.34, s * 0.2), V(x + 0.1 * L, -0.4, s * 0.28), V(x + 0.3 * L, -0.42, s * 0.3), V(x + 0.55 * L, -0.4, s * 0.26)], [0.045, 0.04, 0.034, 0.02], { bin: 'leg', hair: { from: 1, per: 6, len: 0.05, th: 0.004, tilt: 0.8 } });
  }

  // ---------------------------------------------- chelipeds (first pereiopods: crusher claws)
  for (const s of [1, -1]) {
    const j = [V(0.95, -0.14, s * 0.5), V(1.15, -0.1, s * 0.74), V(1.6, 0.0, s * 0.98), V(2.0, 0.0, s * 1.06)];
    P.limb(j, [0.15, 0.13, 0.135, 0.115], { bin: 'claw', jbin: 'joint', seg: 12, hair: { from: 1, per: 8, len: 0.05, th: 0.005, tilt: 0.8 } });
    const c = V(2.4, -0.03, s * 1.08);                                         // palm (propodus)
    P.add('claw', ell(0.4, 0.19, 0.25, c, new THREE.Euler(0, 0, 0), 30, 20));
    P.add('joint', ell(0.06, 0.14, 0.18, V(2.04, 0.0, s * 1.07)));
    const L = (x, y, z) => V(c.x + x, c.y + y, c.z + s * z);
    P.add('claw', tube([L(0.28, -0.1, 0.02), L(0.62, -0.1, -0.02), L(0.98, -0.04, -0.06)], (t) => lerp(0.1, 0.012, t * t), { radial: 10 }));      // fixed finger
    P.add('claw', tube([L(0.26, 0.11, 0.0), L(0.62, 0.15, -0.03), L(0.98, 0.02, -0.07)], (t) => lerp(0.085, 0.012, t * t), { radial: 10 }));       // movable finger (dactyl)
    for (let k = 0; k < 8; k++) {                                                                                  // gripping teeth
      const t = 0.12 + k * 0.095;
      P.hair('tooth', L(0.3 + t * 0.62, -0.075 + 0.0 * t, 0.0), V(0, 1, 0), 0.05, 0.016);
      P.hair('tooth', L(0.3 + t * 0.62, 0.095, -0.015), V(0, -1, 0), 0.048, 0.016);
    }
    for (let k = 0; k < 10; k++) P.hair('hair', L(0.2 + P.rand() * 0.7, (P.rand() - 0.5) * 0.2, (P.rand() - 0.5) * 0.1), V(P.rand() - 0.2, (P.rand() - 0.5), 0), 0.06, 0.005);
  }

  // ------------------------------------------------ walking legs (pereiopods 2-5)
  const attachX = [0.78, 0.5, 0.22, -0.05], theta = [68, 84, 100, 116].map((d) => d * deg), LL = [0.95, 1.02, 1.06, 1.0];
  const prof = [[0, 0], [0.12, -0.04], [0.24, -0.04], [0.75, 0.22], [0.92, 0.2], [1.4, -0.32], [1.68, -0.66]];
  const rad = [0.085, 0.075, 0.07, 0.07, 0.06, 0.05, 0.012];
  const legInfo = [];
  for (let p = 0; p < 4; p++) for (const s of [1, -1]) {
    const d = V(Math.cos(theta[p]), 0, s * Math.sin(theta[p])), side = V(-d.z, 0, d.x);
    const o = V(attachX[p], -0.2, s * 0.42);
    const joints = prof.map(([r, h]) => o.clone().addScaledVector(d, r * LL[p]).add(V(0, h * LL[p], 0)));
    joints.forEach((jn, i) => { jn.x += (p - 1.5) * -0.12 * Math.max(0, (prof[i][0] - 0.2) / 1.4); });
    P.limb(joints, rad, { bin: 'leg', jbin: 'joint', hair: { from: 3, per: [0, 0, 0, 10, 4, 12], len: 0.06, th: 0.005, tilt: 1.0 } });
    if (p < 2) {   // pereiopods 2-3 end in small pincers (chelate)
      const a = joints[5], b = joints[6];
      P.add('leg', tube([a.clone().addScaledVector(side, 0.03), b.clone().lerp(a, 0.35).addScaledVector(side, 0.05)], (t) => lerp(0.032, 0.008, t), { radial: 6 }));
    }
    legInfo.push({ joints, s, p });
  }

  // ---------------------------------------------------------------- ABDOMEN (6 somites + telson)
  const sx = [], RZ = [0.44, 0.46, 0.46, 0.44, 0.4, 0.35], RY = [0.28, 0.3, 0.3, 0.28, 0.25, 0.22];
  const dk = new THREE.Color(0x66200f), md = new THREE.Color(0xb23c1a), lg = new THREE.Color(0xe0a066);
  for (let i = 0; i < 6; i++) {
    const x = -0.5 - i * 0.37; sx.push(x);
    const c = V(x, 0.05, 0), g = ell(0.24, RY[i], RZ[i], c, null, 32, 20);
    paint(g, (px, py) => { const h = THREE.MathUtils.smoothstep(py - c.y, -0.15, 0.2); return lg.clone().lerp(md, THREE.MathUtils.smoothstep(py - c.y, -0.25, 0.0)).lerp(dk, h * (i % 2 ? 0.5 : 0.7)); });
    P.add('car', g);
    P.add('joint', ell(0.04, RY[i] * 1.0, RZ[i] * 0.94, V(x - 0.2, 0.05, 0)));
    for (const s of [1, -1]) {   // pleura: plate-like flaps hanging from each tergite
      const pg = ell(0.19, 0.13, 0.025, V(x, -0.08, s * (RZ[i] * 0.9)), new THREE.Euler(s * 0.4, 0, 0), 20, 12);
      paint(pg, () => md);
      P.add('car', pg);
    }
    P.add('sternum', ell(0.2, 0.06, RZ[i] * 0.6, V(x, -0.26, 0)));
  }
  // swimmerets (pleopods): biramous paddles on somites 1-5
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) {
    const x = sx[i], base = V(x, -0.28, s * 0.18);
    P.limb([base, V(x - 0.02, -0.4, s * 0.26), V(x - 0.04, -0.5, s * 0.3)], [0.04, 0.034, 0.028], { bin: 'swim', jbin: 'swim' });
    for (const [dz, th] of [[0.06, 0.4], [-0.08, 0.15]]) {          // exopod, endopod
      const c = V(x - 0.07, -0.66, s * (0.32 + dz));
      P.add('swim', ell(0.035, 0.17, 0.06, c, new THREE.Euler(0, 0, th), 14, 10));
      for (let k = 0; k < 12; k++) {                                // setal fringe
        const a = (k / 11 - 0.5) * 2.4, p = V(c.x - 0.03 * Math.cos(a), c.y - 0.15 * Math.cos(a * 0.8), c.z + s * 0.055 * Math.sin(a) * 0.5);
        P.hair('seta', p, V(-0.15, -1, s * Math.sin(a) * 0.5), 0.075, 0.004);
      }
    }
  }
  // telson + tail fan (uropods)
  const tx = -2.78;
  P.add('car', paint(ell(0.34, 0.05, 0.28, V(tx, -0.02, 0), null, 24, 12), () => md));
  P.add('car', paint(ell(0.14, 0.05, 0.12, V(-3.1, -0.02, 0), null, 14, 8), () => md));
  for (const s of [1, -1]) for (const [phi, len, w] of [[24, 0.52, 0.2], [46, 0.56, 0.22]]) {
    const ph = phi * deg, piv = V(-2.4, -0.08, s * 0.2), dir = V(-Math.cos(ph), 0, s * Math.sin(ph));
    const c = piv.clone().addScaledVector(dir, len / 2);
    P.add('car', paint(ell(len / 2, 0.035, w, c, new THREE.Euler(0, s * ph, 0), 22, 10), () => md));
    for (let k = 0; k < 9; k++) P.hair('seta', piv.clone().addScaledVector(dir, len * (0.9 + 0.1 * k / 9)).add(V(0, -0.02, s * w * (k / 8 - 0.5) * 1.1)), dir, 0.06, 0.005);
  }

  // ------------------------------------------------------------- setae + shell meshes
  P.hairOnEll('hair', CAR, ...CR, 60, { len: 0.04, th: 0.004, sweep: V(-0.5, 0, 0), minY: 0.2 });
  P.mesh('car', 'Shell_Carapace', shellMat({ color: 0xffffff, vertexColors: true, map: 'pits', repeat: [6, 6], bump: 2.4, clearcoat: 0.55, ccRough: 0.25, rough: 0.75 }));
  P.mesh('sternum', 'Shell_Sternum', shellMat({ color: 0xe8c79a, map: 'plain', clearcoat: 0.2, rough: 0.9 }));
  P.mesh('claw', 'Shell_Chelipeds', shellMat({ color: 0xc2501f, map: 'pits', repeat: [4, 4], bump: 2.2, clearcoat: 0.6, ccRough: 0.2, rough: 0.7 }));
  P.mesh('leg', 'Shell_WalkingLegs', shellMat({ color: 0xa83c1a, map: 'ridges', repeat: [1, 5], bump: 1.2, clearcoat: 0.5, ccRough: 0.25, rough: 0.75 }));
  P.mesh('ant', 'Shell_Antennae', shellMat({ color: 0x9a3a1a, map: 'ridges', repeat: [1, 4], rough: 0.8, clearcoat: 0.3 }));
  P.mesh('joint', 'Shell_Joints', shellMat({ color: 0xe6c08a, map: 'plain', rough: 1, clearcoat: 0 }));
  P.mesh('swim', 'Shell_Swimmerets', shellMat({ color: 0xe8905a, map: 'plain', rough: 0.7, clearcoat: 0.4 }));
  P.mesh('eye', 'Shell_Eyes', shellMat({ color: 0x050505, map: 'facets', repeat: [2, 2], bump: 3, clearcoat: 1, ccRough: 0.05, rough: 0.4 }));
  P.hairMesh('hair', 'Shell_Setae', hairMat(0xc7a07a));
  P.hairMesh('seta', 'Shell_SwimmeretSetae', hairMat(0xf0c8a0));
  P.hairMesh('tooth', 'Shell_ClawTeeth', hairMat(0xe9d3b0));

  // ================================================================ ORGANS
  const g = (x, y, z) => V(x, y, z);

  // Gills: 7 feathery (trichobranch) gills per side inside the branchial chambers, rooted at the leg bases
  for (const s of [1, -1]) {
    const gills = [];
    for (let i = 0; i < 7; i++) {
      const x = 0.82 - i * 0.11, base = g(x, -0.16, s * 0.4), top = g(x - 0.05, 0.14, s * 0.32);
      gills.push(tube([base, base.clone().lerp(top, 0.5).add(g(0.02, 0, s * 0.02)), top], 0.014, { radial: 6 }));
      for (let k = 0; k < 24; k++) {                              // dense whorls of filaments along the axis (bottle-brush)
        const t = 0.06 + k * 0.038, p = base.clone().lerp(top, t), len = 0.085 * (0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, t * 1.05)));
        for (let a = 0; a < 5; a++) {
          const ang = (a / 5) * TAU + k * 0.7, dir = g(Math.cos(ang) * 0.9, 0.35, Math.sin(ang) * 0.9).normalize();
          gills.push(tube([p, p.clone().addScaledVector(dir, len)], (u) => lerp(0.0065, 0.0025, u), { radial: 4, steps: 1, round: false }));
        }
      }
    }
    P.organ(s > 0 ? 'Gills_L' : 'Gills_R', gills, 0xffb0c0, { label: 'Gills (branchiae)', system: 'respiration', note: 'Feathery filaments in the branchial chamber exchange gases with water' }, 0.5);
  }

  // Antennal (green) glands: end sac + coiled labyrinth + bladder + duct to the antenna base, left and right
  const green = [];
  for (const s of [1, -1]) {
    green.push(ell(0.085, 0.065, 0.08, g(1.12, -0.02, s * 0.3)));                                       // end sac
    const knot = new THREE.TorusKnotGeometry(0.06, 0.03, 80, 10, 2, 3); knot.scale(1.1, 0.9, 1.0); knot.translate(1.02, 0.04, s * 0.33);
    green.push(knot);                                                                                    // labyrinth
    green.push(ell(0.11, 0.07, 0.09, g(0.9, -0.04, s * 0.28)));                                         // bladder
    green.push(tube([g(1.1, -0.02, s * 0.3), g(1.3, 0.08, s * 0.28), g(1.46, 0.16, s * 0.28)], 0.014, { radial: 6 })); // excretory duct to the nephropore
  }
  P.organ('GreenGlands', green, 0x4ccd72, { label: 'Green (antennal) glands', system: 'excretion', note: 'End sac, labyrinth and bladder excrete ammonia at the antenna base' }, 0.55);

  // Digestive system: oesophagus, two-part stomach, hepatopancreas (digestive gland), midgut/intestine, anus
  P.organ('Stomach', [tube([g(1.3, -0.3, 0), g(1.25, -0.15, 0), g(1.15, 0.0, 0)], 0.035, { radial: 8 }),
    ell(0.27, 0.18, 0.22, g(1.0, 0.07, 0)), ell(0.14, 0.1, 0.12, g(0.68, 0.0, 0))], 0xd9b84a, { label: 'Stomach', system: 'digestive', note: 'Cardiac stomach with gastric mill, pyloric filter' });
  const hep = [];
  for (const s of [1, -1]) {
    hep.push(ell(0.45, 0.16, 0.15, g(0.3, -0.04, s * 0.19), null, 24, 16));
    for (let k = 0; k < 9; k++) hep.push(ell(0.1, 0.08, 0.09, g(0.0 + (k % 5) * 0.18, -0.07 + (k % 2) * 0.09, s * (0.22 + (k % 3) * 0.03)), null, 12, 8));
  }
  P.organ('Hepatopancreas', hep, 0xe08a2c, { label: 'Hepatopancreas', system: 'digestive', note: 'Digestive gland: enzyme secretion and nutrient absorption' });
  P.organ('Gut', [tube([g(0.68, 0.0, 0), g(0.1, 0.05, 0), g(-0.8, 0.12, 0), g(-1.6, 0.12, 0), g(-2.4, 0.08, 0), g(-2.68, -0.02, 0)], 0.05, { radial: 10, steps: 90 })], 0x9bb53f,
    { label: 'Intestine', system: 'digestive', note: 'Runs the length of the abdomen to the anus on the telson' });

  // Heart in the dorsal pericardial sinus + the arteries
  const heart = [ell(0.2, 0.12, 0.17, g(0.32, 0.4, 0), null, 20, 14)];
  for (const s of [1, -1]) for (const [x, z] of [[0.36, 0.13], [0.22, 0.12], [0.3, 0.17]]) heart.push(ell(0.018, 0.018, 0.018, g(x, 0.44, s * z)));
  heart.push(tube([g(0.5, 0.42, 0), g(0.9, 0.36, 0), g(1.3, 0.26, 0), g(1.42, 0.14, 0)], 0.022, { radial: 8 }));                       // anterior aorta
  heart.push(tube([g(0.3, 0.32, 0), g(-0.8, 0.2, 0), g(-1.7, 0.18, 0), g(-2.5, 0.1, 0)], 0.022, { radial: 8 }));                    // dorsal abdominal artery
  heart.push(tube([g(0.32, 0.32, 0), g(0.3, 0.0, 0), g(0.3, -0.24, 0)], 0.022, { radial: 8 }));                                       // sternal artery
  for (const s of [1, -1]) heart.push(tube([g(0.4, 0.38, s * 0.1), g(0.7, 0.3, s * 0.3), g(0.95, 0.1, s * 0.3)], 0.016, { radial: 6 })); // hepatic arteries
  P.organ('Heart', heart, 0xe0243e, { label: 'Heart', system: 'circulatory', note: 'Open circulation: hemolymph pumped via arteries into sinuses' }, 0.55);

  // Nervous system: brain, circum-oesophageal ring, thoracic ganglion mass, ventral nerve cord with a ganglion per somite
  const nerve = [ell(0.13, 0.08, 0.15, g(1.48, 0.1, 0)), ell(0.28, 0.06, 0.2, g(0.55, -0.24, 0))];
  for (const s of [1, -1]) {
    nerve.push(tube([g(1.5, 0.12, s * 0.1), g(1.55, 0.3, s * 0.2), g(1.64, 0.4, s * 0.29)], 0.016, { radial: 6 }));                   // optic nerves up the eye stalks
    nerve.push(tube([g(1.46, 0.08, s * 0.1), g(1.36, -0.12, s * 0.12), g(1.1, -0.24, s * 0.08)], 0.018, { radial: 6 }));                 // circum-oesophageal connectives
  }
  nerve.push(tube([g(1.1, -0.24, 0), g(0.55, -0.24, 0), g(-0.4, -0.26, 0), g(-1.4, -0.22, 0), g(-2.45, -0.12, 0)], 0.016, { radial: 6, steps: 60 }));
  for (let i = 0; i < 6; i++) nerve.push(ell(0.06, 0.04, 0.07, g(sx[i], -0.24 + 0.02 * i, 0)));
  P.organ('NerveCord', nerve, 0xf3e7b5, { label: 'Brain & ventral nerve cord', system: 'nervous', note: 'Supra-oesophageal ganglion; ventral cord with a ganglion per somite' }, 0.4);

  P.root.userData.zoom = 1.3;
  return P.root;
}
