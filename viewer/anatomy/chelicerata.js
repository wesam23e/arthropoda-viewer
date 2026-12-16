// Chelicerata: orb-weaver / tarantula-style spider.
// Tagmata: prosoma (cephalothorax) + opisthosoma (abdomen), joined by the pedicel. Faces +X.
import * as THREE from 'three';
import { Parts, V, ell, onEll, tube, paint, profileJoints, helix, shellMat, hairMat, TAU, lerp } from './common.js';

export function buildSpider() {
  const P = new Parts(11);
  const deg = Math.PI / 180;

  // ------------------------------------------------------------------ shell
  const PRO = V(0.28, 0, 0), PRO_R = [0.66, 0.3, 0.52];     // carapace
  const CAP = V(0.7, 0.07, 0), CAP_R = [0.38, 0.28, 0.34];   // raised head region (caput)
  const ABD = V(-1.35, 0.06, 0), ABD_R = [0.95, 0.62, 0.7];  // opisthosoma

  P.add('carapace', ell(...PRO_R, PRO));
  P.add('carapace', ell(...CAP_R, CAP));
  P.add('carapace', ell(0.5, 0.1, 0.36, V(0.3, -0.2, 0)));                  // sternum (underside)
  P.add('joint', ell(0.09, 0.025, 0.045, V(0.14, 0.285, 0)));               // fovea (thoracic furrow)
  P.add('joint', tube([V(0.32, 0.27, 0.0), V(0.44, 0.31, 0.0)], 0.012, { radial: 5, steps: 3 }));
  P.add('joint', tube([V(-0.08, -0.05, 0), V(-0.45, -0.02, 0)], 0.105, { radial: 12, round: false })); // pedicel

  // opisthosoma with a mottled chevron pattern painted in vertex colours
  const abdGeo = ell(...ABD_R, ABD, null, 48, 32);
  const dark = new THREE.Color(0x2b170b), mid = new THREE.Color(0x56351d), pale = new THREE.Color(0x9b7648), belly = new THREE.Color(0x7a5a38);
  paint(abdGeo, (x, y, z) => {
    const dorsal = THREE.MathUtils.smoothstep(y - ABD.y, -0.05, 0.3);
    const chev = 0.5 + 0.5 * Math.sin(x * 11 + Math.abs(z) * 9);
    const stripe = Math.exp(-Math.pow(z / 0.18, 2));
    const c = mid.clone().lerp(belly, 1 - dorsal);
    c.lerp(dark, dorsal * chev * 0.55);
    c.lerp(pale, dorsal * stripe * 0.35 * (1 - chev));
    return c;
  });
  P.add('abdomen', abdGeo);

  // ----------------------------------------------------------------- eyes (2 rows of 4)
  const eyeRows = [[22 * deg, [-34, -12, 12, 34]], [52 * deg, [-42, -14, 14, 42]]];
  for (const [E, As] of eyeRows) for (const a of As) {
    const p = onEll(CAP, ...CAP_R, a * deg, E, 0.985);
    P.add('eye', ell(0.048, 0.048, 0.048, p, null, 14, 10));
  }

  // ------------------------------------------------- chelicerae + fangs, pedipalps
  for (const s of [1, -1]) {
    P.add('carapace', tube([V(0.98, 0.0, s * 0.11), V(1.08, -0.3, s * 0.115)], (t) => lerp(0.1, 0.082, t), { radial: 12 }));
    P.add('fang', tube([V(1.08, -0.3, s * 0.115), V(1.13, -0.44, s * 0.1), V(1.06, -0.58, s * 0.07), V(0.97, -0.66, s * 0.055)],
      (t) => lerp(0.04, 0.004, Math.pow(t, 0.8)), { radial: 8 }));
    // pedipalps: short sensory limbs in front (6 articles; coxa..tarsus)
    const pj = [V(0.9, -0.12, s * 0.2), V(1.0, -0.14, s * 0.27), V(1.2, 0.0, s * 0.33), V(1.34, -0.03, s * 0.34), V(1.52, -0.2, s * 0.3), V(1.62, -0.33, s * 0.27)];
    P.limb(pj, [0.062, 0.052, 0.046, 0.042, 0.036, 0.028], { bin: 'leg', hair: { from: 2, per: 14, len: 0.07, th: 0.006, tilt: 0.9 } });
  }

  // --------------------------------------------------------- 4 pairs of walking legs
  // 7 articles each: coxa, trochanter, femur, patella, tibia, metatarsus, tarsus (+ claws)
  const attachX = [0.66, 0.42, 0.18, -0.06];
  const theta = [28, 68, 108, 150].map((d) => d * deg);
  const L = [1.0, 0.86, 0.82, 1.06];
  const sweep = [0.38, 0.14, -0.16, -0.42];
  const prof = [[0, 0], [0.16, 0.04], [0.26, 0.1], [0.8, 0.5], [0.92, 0.52], [1.4, 0.1], [1.82, -0.3], [2.02, -0.5]];
  const radii = [0.078, 0.062, 0.06, 0.052, 0.048, 0.035, 0.027, 0.012];
  const legTips = [];
  for (let p = 0; p < 4; p++) for (const s of [1, -1]) {
    const dir = V(Math.cos(theta[p]), 0, s * Math.sin(theta[p]));
    const o = V(attachX[p], -0.1, s * 0.42);
    const pr = prof.map(([r, h], i) => [r * L[p], h * L[p], 0]);
    const joints = profileJoints(o, dir, pr);
    // fore legs reach forward, hind legs rake back (a world-X sweep that grows toward the tip)
    joints.forEach((j, i) => { j.x += sweep[p] * Math.max(0, (prof[i][0] - 0.8) / 1.2) * L[p]; });
    // hair counts per article: none on coxa/trochanter, dense on tibia + metatarsus (scopulae look)
    P.limb(joints, radii.map((r) => r * (0.9 + 0.1 * L[p])), { hair: { from: 2, per: [0, 0, 24, 8, 30, 26, 14], len: 0.085, th: 0.0065, tilt: 0.95 } });
    // tarsal claws
    const tip = joints[7], back = joints[6].clone().sub(tip).normalize();
    for (const k of [-1, 1]) {
      const side = V(-dir.z, 0, dir.x).multiplyScalar(k * 0.028);
      P.add('fang', tube([tip.clone().add(side), tip.clone().add(side).addScaledVector(back, -0.05).add(V(0, -0.04, 0)), tip.clone().add(side.clone().multiplyScalar(1.6)).add(V(0, -0.09, 0)).addScaledVector(back, -0.06)],
        (t) => lerp(0.011, 0.002, t), { radial: 5 }));
    }
    legTips.push(joints[7]);
  }

  // --------------------------------------------------------------- spinnerets
  // three pairs on the ventral rear of the opisthosoma: anterior lateral (ALS, 2 articles),
  // posterior median (PMS, short) and posterior lateral (PLS, longest, 3 articles) + anal tubercle
  const anchor = V(-2.06, -0.34, 0);
  const spin = (z, lens, rad, dir) => {
    const d = dir.clone().normalize(), pts = [V(anchor.x, anchor.y + 0.03, z)];
    let acc = pts[0].clone(), r = [rad * 1.25];
    lens.forEach((l, i) => { acc = acc.clone().addScaledVector(d, l * 1.3); pts.push(acc); r.push(rad * 1.25 * (0.78 - i * 0.12)); });
    P.limb(pts, r, { bin: 'spin', jbin: 'spin', swell: 0.05 });
    // spigot field: a tuft of fine silk-spout bristles on the tip
    for (let k = 0; k < 10; k++) {
      const a = P.rand() * TAU, dd = d.clone().add(V(Math.cos(a) * 0.5, Math.sin(a) * 0.5, Math.cos(a * 1.7) * 0.5));
      P.hair('spigot', acc.clone(), dd, 0.045 + P.rand() * 0.03, 0.0065);
    }
  };
  for (const s of [1, -1]) {
    spin(s * 0.075, [0.1, 0.07], 0.058, V(-0.45, -0.85, 0));         // ALS
    spin(s * 0.03, [0.07], 0.04, V(-0.7, -0.7, s * 0.1));            // PMS
    spin(s * 0.14, [0.1, 0.08, 0.05], 0.05, V(-0.8, -0.55, s * 0.2)); // PLS
  }
  P.add('spin', ell(0.05, 0.045, 0.055, V(-2.2, -0.2, 0)));          // anal tubercle
  // book-lung covers (pale opercula) + the tracheal spiracle, seen on the belly
  for (const s of [1, -1]) {
    P.add('carapace', ell(0.17, 0.02, 0.11, V(-0.98, -0.5, s * 0.25), new THREE.Euler(0, 0, 0.06)));
    P.add('joint', ell(0.1, 0.012, 0.012, V(-0.82, -0.49, s * 0.25)));
  }
  P.add('joint', ell(0.07, 0.014, 0.1, V(-1.88, -0.395, 0)));

  // -------------------------------------------------------------------- bristles
  P.hairOnEll('hair', PRO, ...PRO_R, 140, { len: 0.06, th: 0.005, sweep: V(-0.6, 0.2, 0), minY: -0.2 });
  P.hairOnEll('hair', ABD, ...ABD_R, 520, { len: 0.075, th: 0.0058, sweep: V(-1, 0.1, 0) });

  // ----------------------------------------------------------- shell meshes
  const chit = { map: 'pits', repeat: [4, 4], bump: 2.2, clearcoat: 0.18 };
  P.mesh('carapace', 'Shell_Cephalothorax', shellMat({ ...chit, color: 0x4a2a14 }));
  P.mesh('abdomen', 'Shell_Abdomen', shellMat({ color: 0xffffff, vertexColors: true, map: 'plain', repeat: [5, 5], bump: 1.0, clearcoat: 0.12, rough: 1.0 }));
  P.mesh('leg', 'Shell_Legs', shellMat({ map: 'ridges', repeat: [1, 6], color: 0x6d4223, bump: 1.4, clearcoat: 0.3 }));
  P.mesh('joint', 'Shell_Joints', shellMat({ map: 'plain', color: 0x24120a, rough: 1, clearcoat: 0 }));
  P.mesh('fang', 'Shell_Fangs', shellMat({ color: 0x7a3a12, clearcoat: 0.9, ccRough: 0.15, map: 'plain', rough: 0.6 }));
  P.mesh('spin', 'Shell_Spinnerets', shellMat({ color: 0xb59468, map: 'plain', clearcoat: 0.5, rough: 0.7 }));
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x050505, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1 });
  P.mesh('eye', 'Shell_Eyes', eyeMat);
  P.hairMesh('hair', 'Shell_Hair', hairMat(0x9a7a4a));
  P.hairMesh('spigot', 'Shell_SilkSpigots', hairMat(0xe8dcc0));

  // ================================================================ ORGANS
  const g = (x, y, z) => V(x, y, z);
  const brainInfo = { label: 'Brain (fused CNS)', system: 'nervous', note: 'Supra- and subesophageal ganglia fused in the prosoma' };

  // Brain: supra-oesophageal ganglion above the gut, sub-oesophageal mass below + nerves to eyes/legs
  const brain = [ell(0.17, 0.09, 0.16, g(0.46, 0.1, 0)), ell(0.3, 0.07, 0.2, g(0.3, -0.12, 0))];
  for (const s of [1, -1]) {
    for (const [ex, ey, ez] of [[0.9, 0.2, 0.1], [0.84, 0.3, 0.2]])
      brain.push(tube([g(0.5, 0.12, s * 0.06), g(0.7, 0.2, s * 0.1), g(ex, ey, s * ez)], 0.012, { radial: 6 }));
    for (let p = 0; p < 4; p++) brain.push(tube([g(0.3, -0.12, s * 0.1), g(attachX[p] - 0.1 * (p > 1), -0.12, s * 0.26), g(attachX[p], -0.1, s * 0.34)], 0.014, { radial: 6 }));
    brain.push(tube([g(0.5, -0.12, s * 0.1), g(0.8, -0.18, s * 0.17), g(1.02, -0.18, s * 0.12)], 0.016, { radial: 6 })); // cheliceral nerve
  }
  P.organ('Brain', brain, 0xf3e7b5, brainInfo, 0.45);

  // Muscular sucking stomach + pharynx (fluid feeding) with dilator muscle strands
  const stomach = [ell(0.2, 0.1, 0.12, g(0.64, 0.03, 0), new THREE.Euler(0, 0, -0.1)),
    tube([g(1.0, -0.14, 0), g(0.85, -0.06, 0), g(0.72, 0.0, 0)], 0.04, { radial: 10 })];
  for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; stomach.push(tube([g(0.64, 0.03 + Math.sin(a) * 0.1, Math.cos(a) * 0.11), g(0.64 + 0.04, 0.2 * Math.sin(a) + 0.04, Math.cos(a) * 0.3)], 0.006, { radial: 4 })); }
  P.organ('SuckingStomach', stomach, 0xd9c14a, { label: 'Sucking stomach', system: 'digestive', note: 'Pumps pre-digested prey fluid into the midgut' });

  // Gut: oesophagus -> midgut (with diverticula into the legs) -> stercoral pocket -> anus
  const gut = [tube([g(0.62, 0.03, 0), g(0.3, -0.02, 0), g(-0.2, -0.01, 0), g(-0.45, -0.03, 0), g(-0.8, -0.1, 0), g(-1.3, -0.12, 0), g(-1.85, -0.14, 0)],
    (t) => (t < 0.3 ? 0.034 : lerp(0.034, 0.085, Math.min(1, (t - 0.3) / 0.25))), { radial: 12, steps: 70 }),
  ell(0.13, 0.1, 0.11, g(-2.0, -0.15, 0)), tube([g(-2.0, -0.15, 0), g(-2.2, -0.17, 0)], 0.03, { radial: 8 })];
  for (let p = 0; p < 4; p++) for (const s of [1, -1])
    gut.push(tube([g(attachX[p] * 0.4 - 0.05, -0.03, 0), g(attachX[p] - 0.05, -0.05, s * 0.2), g(attachX[p] - 0.02, -0.1, s * 0.32)], 0.026, { radial: 8 }),
      ell(0.036, 0.036, 0.036, g(attachX[p] - 0.02, -0.1, s * 0.32)));
  for (let k = 0; k < 6; k++) for (const s of [1, -1]) {   // midgut caeca in the opisthosoma (kept inside the body outline)
    const x = -0.7 - k * 0.2, dx = (x + 1.35) / 0.95, reach = 0.62 * Math.sqrt(Math.max(0, 1 - dx * dx)) - 0.12;
    gut.push(tube([g(x, -0.1, 0), g(x + 0.02, -0.18, s * reach * 0.5), g(x - 0.04, -0.12, s * reach)], 0.04, { radial: 8 }), ell(0.07, 0.06, 0.06, g(x - 0.04, -0.12, s * reach)));
  }
  P.organ('Gut', gut, 0x9bb53f, { label: 'Midgut & caeca', system: 'digestive', note: 'Branches into the leg bases' });

  // Dorsal tubular heart with 3 pairs of ostia, and the anterior aorta to the brain
  const heart = [tube([g(-0.78, 0.33, 0), g(-1.05, 0.4, 0), g(-1.35, 0.44, 0), g(-1.7, 0.4, 0), g(-2.0, 0.31, 0)],
    (t) => 0.05 + 0.018 * Math.sin(t * TAU * 3), { radial: 12, steps: 60 })];
  for (let k = 0; k < 3; k++) for (const s of [1, -1]) heart.push(ell(0.02, 0.02, 0.025, g(-1.0 - k * 0.3, 0.4 + 0.015 * k, s * 0.06)));
  const aorta = tube([g(-0.78, 0.33, 0), g(-0.6, 0.2, 0), g(-0.4, 0.03, 0), g(-0.2, 0.06, 0), g(0.15, 0.12, 0), g(0.4, 0.14, 0)], 0.03, { radial: 8 });
  P.organ('Heart', [...heart, aorta], 0xe0243e, { label: 'Dorsal heart', system: 'circulatory', note: 'Tubular heart with ostia; pumps hemolymph' }, 0.55);

  // Book lungs: a stack of leaf-like lamellae (air-filled folds bathed in hemolymph) behind each operculum
  for (const s of [1, -1]) {
    const lam = [];
    for (let k = 0; k < 14; k++) lam.push(ell(0.007, 0.1, 0.085, g(-0.98 + (k - 6.5) * 0.026, -0.26, s * 0.24), null, 14, 10));
    lam.push(ell(0.17, 0.01, 0.09, g(-0.98, -0.36, s * 0.24)));                     // atrium floor leading to the slit
    P.organ(s > 0 ? 'BookLung_L' : 'BookLung_R', lam, 0xf59aa8, { label: 'Book lung', system: 'respiration', note: 'Leaf-like lamellae behind the ventral slit' }, 0.5);
  }

  // Malpighian tubules: slim yellow tubes rising from the midgut/hindgut junction and looping through the opisthosoma
  const malp = [];
  for (let k = 0; k < 4; k++) {
    const s = k % 2 ? 1 : -1, hi = k >> 1, ph = k * 1.7, pts = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      pts.push(g(-1.88 + 0.95 * Math.sin(Math.PI * t) * (0.7 + 0.15 * hi), -0.2 + 0.12 * Math.sin(t * TAU * 1.5 + ph) + 0.08 * hi, s * (0.1 + 0.24 * Math.sin(Math.PI * t))));
    }
    malp.push(tube(pts, 0.012, { radial: 6, steps: 90 }));
  }
  P.organ('MalpighianTubules', malp, 0xf2c94c, { label: 'Malpighian tubules', system: 'excretion', note: 'Blind tubules from the midgut–hindgut junction filter hemolymph' }, 0.45);

  // Coxal glands: end sac + coiled labyrinth + duct to the coxa (legs 1 & 3), left and right
  const coxal = [];
  for (const s of [1, -1]) {
    coxal.push(ell(0.075, 0.06, 0.06, g(0.36, -0.08, s * 0.2)));
    coxal.push(tube(helix(g(0.3, -0.12, s * 0.3), g(1, 0.2, 0), 0.06, 0.16, 3.5), 0.012, { radial: 6, steps: 120 }));
    coxal.push(tube([g(0.24, -0.12, s * 0.32), g(0.2, -0.14, s * 0.34), g(attachX[2] + 0.02, -0.12, s * 0.36)], 0.012, { radial: 6 }));
    coxal.push(tube([g(0.4, -0.1, s * 0.22), g(attachX[0], -0.14, s * 0.3), g(attachX[0] + 0.02, -0.12, s * 0.35)], 0.011, { radial: 6 }));
  }
  P.organ('CoxalGlands', coxal, 0xb084e8, { label: 'Coxal glands', system: 'excretion', note: 'Nephridial sacs opening at the leg bases' }, 0.5);

  // Silk glands: pear-shaped ampullate sacs with ducts to the spinnerets
  const silk = [];
  for (let k = 0; k < 4; k++) for (const s of [1, -1]) {
    const x = -1.5 - k * 0.1;
    silk.push(ell(0.1, 0.06, 0.06, g(x, -0.24, s * (0.12 + 0.07 * k))),
      tube([g(x - 0.08, -0.26, s * (0.12 + 0.07 * k)), g(-1.9, -0.3, s * 0.1), g(-2.08, -0.33, s * (0.03 + 0.05 * k))], 0.012, { radial: 6 }));
  }
  P.organ('SilkGlands', silk, 0xf0efe0, { label: 'Silk glands', system: 'other', note: 'Feed the spinnerets' }, 0.3);

  return P.root;
}
