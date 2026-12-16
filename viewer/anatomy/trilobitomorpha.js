// Trilobitomorpha: prepares the hand-modelled Blender trilobite (trilobitomorpha.glb) for the viewer.
// The .glb stays the base model. This module only
//   - turns it so the head faces +X like the four procedural animals,
//   - gives the five Blender organs clean names + hover info (they arrive as "Organ_Gut003" etc.
//     because GLTFLoader strips the dots Blender adds),
//   - upgrades the flat Blender materials (shell gets the same chitin/calcite maps as the other models,
//     organs get the glowing organ material the X-ray hover expects),
//   - adds the one organ the .glb lacks (the cephalic brain),
//   - and marks the long antennae so they don't skew centring/framing.
// Convention shared with common.js / the viewer: shell parts are plain meshes, organs are named "Organ_*".
import * as THREE from 'three';
import { V, ell, organMat, shellMat } from './common.js';

// Blender node name (after GLTFLoader sanitising, minus the numeric suffix) -> canonical organ + panel info
const ORGANS = {
  GillBranches: { name: 'Organ_Gill_Branches', color: 0xf2bfcc,
    info: { label: 'Gill branches (exopodites)', system: 'respiration', note: 'Filamentous combs on the upper branch of each biramous leg' } },
  Gut: { name: 'Organ_Gut', color: 0x99b340,
    info: { label: 'Digestive tract', system: 'digestive', note: 'Straight tube from the mouth under the glabella to the anus in the pygidium' } },
  Stomach: { name: 'Organ_Stomach', color: 0xd98033,
    info: { label: 'Stomach', system: 'digestive', note: 'Expanded gut region beneath the glabella (inferred from glabellar muscle scars)' } },
  Heart: { name: 'Organ_Heart', color: 0xd91f33,
    // Blender placed the heart on top of the axial lobe, so it poked through the shell: slim it and sink it just under the cuticle
    fit: (m) => { m.scale.set(0.8, 0.8, 1); m.position.y = -0.015; },
    info: { label: 'Dorsal heart', system: 'circulatory', note: 'Tubular heart running along the axial lobe, pumping hemolymph through an open circulation' } },
  Nephridia: { name: 'Organ_Nephridia', color: 0x8c66d9,
    // the paired glands sat on the flank of the axial lobe (only ±0.17 wide at their height) and showed between the pleural ribs: tuck them inside it
    fit: (m) => { m.scale.x = 0.42; m.position.x *= 0.42; m.position.y += 0.04; },
    info: { label: 'Nephridia (excretory glands)', system: 'excretion', note: 'Inferred segmental glands near the limb bases, filtering fluid into the sea' } },
};

const SHELL_TINT = new THREE.Color(0.95, 0.72, 0.5);

/** "Organ_Gut003" / "Organ_GillBranches" -> "Gut" / "GillBranches" (null if it is not one of ours). */
function organKey(nodeName) {
  const m = /^Organ_([A-Za-z]+?)_?\d*$/.exec(nodeName);
  return m && ORGANS[m[1]] ? m[1] : null;
}

/**
 * @param {THREE.Object3D} scene  gltf.scene of trilobitomorpha.glb
 * @returns {THREE.Group} model with head toward +X, ready for the viewer's showModel()
 */
export function prepareTrilobite(scene) {
  const root = new THREE.Group();
  root.name = 'Trilobite';
  // Blender export: head at -Z, tail at +Z. Every other model faces +X.
  scene.rotation.y = -Math.PI / 2;
  root.add(scene);

  const shellColors = new Map();   // reuse one upgraded material per original Blender material
  const upgradeShell = (old) => {
    if (shellColors.has(old)) return shellColors.get(old);
    const dark = old.name === 'Tril_ShellDark' || old.name === 'Tril_Eye';
    const m = shellMat({
      color: old.color.clone().multiply(SHELL_TINT),   // the Blender tan reads as pale bone under the viewer lights: warm it to calcite-brown
      map: old.name === 'Tril_Eye' ? 'facets' : 'plain',
      repeat: old.name === 'Tril_Eye' ? [2, 2] : [4, 4],
      rough: old.name === 'Tril_Leg' ? 0.8 : 0.9,
      bump: dark ? 0.8 : 1.2,
      clearcoat: old.name === 'Tril_Eye' ? 0.7 : 0.3,
      ccRough: old.name === 'Tril_Eye' ? 0.15 : 0.45,
      side: THREE.DoubleSide,                          // thin lobes/legs are one-sided surfaces in the Blender file
    });
    m.name = old.name;
    shellColors.set(old, m);
    return m;
  };

  const doomed = [];
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const key = organKey(o.name);
    if (key) {
      const spec = ORGANS[key];
      const mat = organMat(spec.color, 0.4);
      mat.side = THREE.DoubleSide;                     // gills are paper-thin sheets
      doomed.push(o.material);
      o.material = mat;
      o.name = spec.name;
      o.userData.info = { ...spec.info };
      spec.fit?.(o);
    } else {
      const old = o.material;
      o.material = upgradeShell(old);
      if (!doomed.includes(old)) doomed.push(old);
      if (/^Tril_Antenna/.test(o.name)) o.userData.noFrame = true;
    }
  });
  doomed.forEach((m) => m.dispose());

  addBrain(root);
  root.userData.zoom = 1.3;                            // flat animal: fill more of the viewport
  root.userData.view = [1.3, 4.1, 3.3];                // higher camera than the default: shows the 3 lobes + segments
  return root;
}

/** The .glb has no nervous system: add a small cerebral mass in the glabella, ahead of the stomach. */
function addBrain(root) {
  // Placed in the .glb's native frame (head at -Z) so it is rotated with the rest of the model
  const brain = new THREE.Mesh(ell(0.17, 0.075, 0.11, V(0, 0.325, -1.84), null, 24, 16), organMat(0xf2e6b8, 0.35));
  brain.name = 'Organ_Brain';
  brain.userData.info = { label: 'Brain (cerebral ganglia)', system: 'nervous', note: 'Fused ganglia in the cephalon, serving the eyes and antennae' };
  root.children[0].add(brain);
}
