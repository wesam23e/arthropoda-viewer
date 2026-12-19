// Chelicerata variant: Atlantic horseshoe crab (Limulus polyphemus, class Merostomata / Xiphosura).
// Domed horseshoe-shaped prosoma with lateral compound eyes, hinged hexagonal opisthosoma with marginal
// spines, long spike-like telson. Underneath: chelicerae + 5 leg pairs, and 5 pairs of book gills.
// Head points to +X like every other model.
import * as THREE from 'three';
import { Parts, V, ell, tube, paint, shellMat, lerp } from './common.js';

export function buildHorseshoeCrab() {
  const P = new Parts(91);
  const olive = new THREE.Color(0x5c4a2a), olivehi = new THREE.Color(0x8a7444), underc = new THREE.Color(0xb39a6a);

  // ------------------------------------------------------------ prosoma (horseshoe dome)
  const PX = 0.35, RX = 1.0, RZ = 1.15, RY = 0.42;
  const pro = new THREE.SphereGeometry(1, 64, 32), pp = pro.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    let x = pp.getX(i) * RX, y = pp.getY(i), z = pp.getZ(i) * RZ;
    y = y > 0 ? y * RY * (1 - 0.1 * Math.pow(Math.abs(z) / RZ, 2)) : y * 0.07;    // dome on top, almost flat below
    const cut = -0.42 - 0.42 * Math.pow(Math.abs(z) / RZ, 2.2);                       // concave rear edge, genal angles trail back
    if (x < cut) { x = cut; y *= 0.6; }
    pp.setXYZ(i, x + PX, y, z);
  }
  pro.computeVertexNormals();
  paint(pro, (x, y, z) => {
    const ridge = Math.exp(-Math.pow(z / 0.12, 2)) * 0.5 + Math.exp(-Math.pow((Math.abs(z) - 0.5) / 0.08, 2)) * 0.35;
    return y < 0.01 ? underc.clone() : olive.clone().lerp(olivehi, ridge + 0.3 * Math.max(0, y / RY));
  });
  P.add('pro', pro);
  // ------------------------------------------------------------ opisthosoma (hexagonal plate)
  const OX = -0.5, ox = 0.44, oz = 0.64, oy = 0.24;   // tucked under the rear edge of the prosoma, so no gap
  const opi = new THREE.SphereGeometry(1, 40, 24), op = opi.attributes.position;
  for (let i = 0; i < op.count; i++) {
    const u = op.getX(i), y = op.getY(i), w = op.getZ(i);
    const taper = lerp(0.55, 1.0, (u + 1) / 2);                                       // narrower toward the tail
    op.setXYZ(i, OX + u * ox, y > 0 ? y * oy : y * 0.05, w * oz * taper * (1 - 0.25 * Math.abs(u) ** 3));
  }
  opi.computeVertexNormals();
  paint(opi, (x, y, z) => (y < 0.01 ? underc.clone() : olive.clone().lerp(olivehi, Math.exp(-Math.pow(z / 0.1, 2)) * 0.5)));
  P.add('opi', opi);
  for (const s of [1, -1]) for (let k = 0; k < 6; k++) {                              // movable marginal spines
    const t = k / 5, x = OX + ox * lerp(0.75, -0.75, t), z = s * oz * lerp(0.95, 0.6, t);
    P.add('spine', tube([V(x, 0.02, z), V(x - 0.06, 0.0, z + s * 0.16)], (q) => lerp(0.028, 0.004, q), { radial: 6 }));
  }
  // ------------------------------------------------------------ telson
  P.add('telson', tube([V(OX - ox * 0.9, 0.03, 0), V(-1.5, 0.08, 0), V(-2.2, 0.07, 0), V(-2.75, 0.02, 0)], (t) => lerp(0.075, 0.008, Math.pow(t, 0.8)), { radial: 3, steps: 40 }));
  // ------------------------------------------------------------ eyes
  for (const s of [1, -1]) P.add('eye', ell(0.085, 0.04, 0.045, V(PX + 0.05, 0.31, s * 0.58), new THREE.Euler(0, s * 0.35, 0), 18, 12));   // lateral compound eyes
  for (const s of [1, -1]) P.add('eye', ell(0.022, 0.018, 0.022, V(PX + 0.68, 0.33, s * 0.04), null, 8, 6));                              // median ocelli

  // ------------------------------------------------------------ appendages (underneath)
  for (const s of [1, -1]) {
    P.limb([V(0.9, -0.04, s * 0.05), V(0.98, -0.08, s * 0.07), V(1.03, -0.1, s * 0.05)], [0.03, 0.025, 0.012], { bin: 'leg', jbin: 'leg' });   // chelicerae
    for (let k = 0; k < 5; k++) {
      const x = 0.7 - k * 0.2, spread = 0.18 + k * 0.08, len = 0.5 + k * 0.06;
      const j = [V(x, -0.04, s * 0.08), V(x - 0.02, -0.08, s * (0.08 + spread * 0.4)), V(x - 0.06, -0.06, s * (0.08 + spread)), V(x - 0.12, -0.12, s * (0.08 + spread + len * 0.35)), V(x - 0.18, -0.18, s * (0.08 + spread + len * 0.55))];
      P.limb(j, [0.04, 0.035, 0.03, 0.022, 0.012], { bin: 'leg', jbin: 'leg', seg: 8 });
      if (k === 4) for (let q = 0; q < 4; q++) P.add('leg', tube([j[4], j[4].clone().add(V(-0.05 + q * 0.03, -0.02, s * 0.05))], (t) => lerp(0.012, 0.003, t), { radial: 4 }));   // pusher-leg leaflets
    }
  }
  P.add('leg', ell(0.25, 0.03, 0.12, V(OX + 0.2, -0.04, 0)));                         // genital operculum

  P.mesh('pro', 'Shell_Prosoma', shellMat({ color: 0xffffff, vertexColors: true, map: 'pits', repeat: [5, 5], clearcoat: 0.6, ccRough: 0.25, rough: 0.6, bump: 1.0, side: THREE.DoubleSide }));
  P.mesh('opi', 'Shell_Opisthosoma', shellMat({ color: 0xffffff, vertexColors: true, map: 'pits', repeat: [4, 4], clearcoat: 0.6, ccRough: 0.25, rough: 0.6, side: THREE.DoubleSide }));
  P.mesh('spine', 'Shell_MarginalSpines', shellMat({ color: 0x4a3a20, rough: 0.6, clearcoat: 0.5 }));
  P.mesh('telson', 'Shell_Telson', shellMat({ color: 0x5c4a2a, map: 'ridges', repeat: [1, 6], rough: 0.6, clearcoat: 0.6 }));
  P.mesh('eye', 'Shell_LateralEyes', shellMat({ color: 0x0a0a08, clearcoat: 1, ccRough: 0.05, rough: 0.35, map: 'facets', repeat: [2, 2] }));
  P.mesh('leg', 'Shell_LimulusLegs', shellMat({ color: 0x8a6a40, map: 'ridges', repeat: [1, 3], rough: 0.7, clearcoat: 0.4 }));

  // ================================================================ ORGANS
  // Book gills: 5 pairs of flap-like appendages under the opisthosoma, each with ~100 lamellae
  const bg = [];
  for (let k = 0; k < 5; k++) for (const s of [1, -1]) {
    const x = OX + 0.28 - k * 0.13;
    for (let q = 0; q < 6; q++) bg.push(ell(0.05, 0.006, 0.16 - k * 0.012, V(x, -0.03 + q * 0.012, s * (0.2 - k * 0.01)), null, 12, 4));
  }
  P.organ('BookGills', bg, 0xf59aa8, { label: 'Book gills', system: 'respiration', note: 'Five pairs of gill flaps, each with about 100 leaf-like lamellae' }, 0.55);

  // Gut: mouth between the leg bases -> oesophagus runs forward and up -> gizzard -> intestine back to the anus at the telson base
  const gut = [tube([V(0.35, -0.03, 0), V(0.6, 0.02, 0), V(0.85, 0.1, 0), V(0.95, 0.15, 0)], 0.03, { radial: 8 })];
  gut.push(ell(0.12, 0.08, 0.09, V(0.95, 0.15, 0)));
  gut.push(tube([V(0.85, 0.16, 0), V(0.4, 0.15, 0), V(-0.2, 0.1, 0), V(-0.65, 0.05, 0), V(-0.9, 0.02, 0)], (t) => lerp(0.05, 0.03, t), { radial: 10, steps: 60 }));
  P.organ('LimulusGut', gut, 0x9bb53f, { label: 'Gut & gizzard', system: 'digestive', note: 'The oesophagus runs forward to a grinding gizzard, then the intestine runs back' });

  // Hepatopancreas: big lobed digestive gland filling most of the prosoma
  const hep = [];
  for (const s of [1, -1]) for (let k = 0; k < 5; k++) hep.push(ell(0.22, 0.09, 0.2, V(0.55 - k * 0.15, 0.1, s * (0.3 + 0.12 * Math.sin(k))), null, 14, 10));
  P.organ('DigestiveGland', hep, 0xe08a2c, { label: 'Hepatopancreas', system: 'digestive', note: 'Large digestive gland that fills much of the prosoma' });

  // Long tubular heart along the midline with 8 ostia pairs; arteries fan into the prosoma
  const hrt = [tube([V(0.6, 0.23, 0), V(0.1, 0.21, 0), V(-0.4, 0.09, 0), V(-0.8, 0.05, 0)], 0.035, { radial: 10, steps: 50 })];
  for (let k = 0; k < 8; k++) for (const s of [1, -1]) hrt.push(ell(0.016, 0.016, 0.016, V(0.5 - k * 0.16, 0.225 - k * 0.022, s * 0.04), null, 6, 4));
  for (const s of [1, -1]) hrt.push(tube([V(0.6, 0.24, 0), V(0.75, 0.24, s * 0.2), V(0.85, 0.15, s * 0.45)], 0.014, { radial: 6 }));
  P.organ('LimulusHeart', hrt, 0xe0243e, { label: 'Tubular heart', system: 'circulatory', note: 'Pumps blue, copper-based (hemocyanin) blood with 8 pairs of ostia' }, 0.55);

  // Brain: ring around the oesophagus, nerve cord with ganglia to the opisthosoma
  const nv = [new THREE.TorusGeometry(0.09, 0.03, 8, 24).rotateZ(Math.PI / 2).translate(0.6, 0.03, 0)];
  nv.push(ell(0.07, 0.05, 0.08, V(0.72, 0.08, 0)));
  nv.push(tube([V(0.55, -0.0, 0), V(0.0, 0.0, 0), V(-0.6, 0.0, 0), V(-0.9, 0.0, 0)], 0.016, { radial: 6 }));
  for (const s of [1, -1]) nv.push(tube([V(0.72, 0.1, s * 0.02), V(0.55, 0.22, s * 0.35), V(PX + 0.05, 0.28, s * 0.55)], 0.008, { radial: 5 }));   // optic nerves to the lateral eyes
  P.organ('LimulusBrain', nv, 0xf3e7b5, { label: 'Brain (circum-oesophageal ring)', system: 'nervous', note: 'Nerve ring around the oesophagus; optic nerves to the lateral eyes' }, 0.45);

  // Coxal glands: four lobes on each side near the leg bases
  const cx = [];
  for (const s of [1, -1]) for (let k = 0; k < 4; k++) cx.push(ell(0.06, 0.035, 0.05, V(0.6 - k * 0.2, -0.0, s * 0.3), null, 10, 8));
  P.organ('CoxalGlands', cx, 0xb084e8, { label: 'Coxal glands', system: 'excretion', note: 'Four lobes per side, opening near the base of the 5th legs' }, 0.5);

  P.root.userData.zoom = 1.15;
  P.root.userData.view = [2.6, 3.2, 3.4];
  return P.root;
}
