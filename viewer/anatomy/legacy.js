// Fallback only: if the procedural beetle builder ever throws, the viewer loads hexapoda.glb (modelled without insides)
// and this adds procedural organs so the X-ray slider still has something to show.
import * as THREE from 'three';

export function addHexapodOrgans(model, localBox) {
  const size = localBox.getSize(new THREE.Vector3());
  const ctr = localBox.getCenter(new THREE.Vector3());
  // Body axis = longer of the two horizontal axes (glTF is Y-up); head direction from the head mesh
  const a = size.x >= size.z ? 'x' : 'z';
  const b = a === 'x' ? 'z' : 'x';
  let head = null, body = null;
  model.traverse((c) => {
    if (/head/i.test(c.name) && c.isMesh && !head) head = c;
    if (/body/i.test(c.name) && c.isMesh && !body) body = c;
  });
  const bodyBox = body ? new THREE.Box3().setFromObject(body) : localBox.clone();
  const headBox = head ? new THREE.Box3().setFromObject(head) : null;
  const bc = bodyBox.getCenter(new THREE.Vector3());
  const bs = bodyBox.getSize(new THREE.Vector3());
  const sign = headBox && headBox.getCenter(new THREE.Vector3())[a] < bc[a] ? -1 : 1;
  const half = { a: Math.max(bs[a], size[a] * 0.6) / 2, b: bs[b] / 2, y: bs.y / 2 };
  const R = Math.min(half.b, half.y); // organ thickness scale

  // t: -1 (tail) .. +1 (head) along the body, u: sideways, v: up/down
  const P = (t, u = 0, v = 0) => {
    const p = new THREE.Vector3();
    p[a] = bc[a] + sign * t * half.a;
    p[b] = bc[b] + u * half.b;
    p.y = bc.y + v * half.y;
    return p;
  };
  const mat = (color, emissive = 0x000000, ei = 0) =>
    new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: ei, roughness: 0.45 });
  const add = (name, curvePts, radius, material, seg = 48) => {
    const curve = new THREE.CatmullRomCurve3(curvePts);
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, radius, 8, false), material);
    m.name = name; model.add(m); return m;
  };

  // Digestive tract: mouth -> foregut -> midgut -> hindgut
  add('Organ_Gut', [P(0.95, 0, -0.05), P(0.55, 0, -0.1), P(0.1, 0, -0.15), P(-0.4, 0, -0.1), P(-0.9, 0, -0.05)], R * 0.16, mat(0x9bb53f));
  // Dorsal vessel (heart)
  add('Organ_Heart', [P(0.35, 0, 0.45), P(-0.1, 0, 0.5), P(-0.8, 0, 0.42)], R * 0.08, mat(0xd91f3a, 0x550010, 0.4));
  // Brain in the head
  const brain = new THREE.Mesh(new THREE.SphereGeometry(R * 0.2, 16, 12), mat(0xf2e6b8));
  brain.name = 'Organ_Brain'; brain.position.copy(headBox ? headBox.getCenter(new THREE.Vector3()) : P(1.05, 0, 0.1)); model.add(brain);
  // Tracheal system: a long trunk on each side, with a branch to each spiracle and one to the gut
  const trachMat = mat(0x8fd3ff, 0x2a7fc0, 0.6);
  for (const side of [1, -1]) {
    add('Organ_Trachea_Trunk', [P(0.8, side * 0.62, 0.05), P(0.3, side * 0.68, 0.05), P(-0.3, side * 0.68, 0.05), P(-0.85, side * 0.6, 0.02)], R * 0.055, trachMat);
    for (let i = 0; i < 6; i++) {
      const t = 0.7 - i * 0.28;
      add('Organ_Trachea_Branch', [P(t, side * 0.82, 0.08), P(t, side * 0.68, 0.05), P(t, side * 0.3, -0.08), P(t, 0, -0.12)], R * 0.022, trachMat, 16);
    }
  }
  // Malpighian tubules: slim wavy tubes from the midgut-hindgut junction
  const malpMat = mat(0xf2c94c);
  for (let k = 0; k < 6; k++) {
    const side = k % 2 ? 1 : -1, ph = k * 1.1;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = -0.55 + i * 0.1;
      pts.push(P(t, side * (0.2 + 0.28 * Math.sin(i * 0.9 + ph) * 0.5 + 0.2), 0.15 * Math.cos(i * 1.2 + ph) - 0.2));
    }
    add('Organ_Malpighian_Tubule', pts, R * 0.018, malpMat, 40);
  }
}
