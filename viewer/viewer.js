import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { buildSpider } from './anatomy/chelicerata.js';
import { buildInsect } from './anatomy/hexapoda.js';
import { buildLobster } from './anatomy/crustacea.js';
import { buildCentipede } from './anatomy/myriapoda.js';
import { prepareTrilobite } from './anatomy/trilobitomorpha.js';
import { addHexapodOrgans } from './anatomy/legacy.js';

// Where each model comes from (see ./anatomy):
//  - BUILDERS: fully procedural animals with internal organs.
//  - PREPARE:  hand-modelled Blender .glb files that get oriented / enriched after loading.
//  - anything else (or a builder that throws) loads its .glb as-is; if that fails too, a stand-in is shown.
const BUILDERS = { hexapoda: buildInsect, chelicerata: buildSpider, crustacea: buildLobster, myriapoda: buildCentipede };
const PREPARE = { trilobitomorpha: prepareTrilobite };

// 1. BIOLOGICAL DATA FOR ALL 5 SUBPHYLA
const SUBPHYLA = {
  hexapoda: {
    name: "Hexapoda (Insects)", sub: "Insects",
    glb: "./hexapoda.glb",
    examples: ["Beetles", "Butterflies", "Ants", "Bees", "Grasshoppers"],
    body: "Divided into 3 tagmata: Head (1 pair of antennae, compound eyes), Thorax (3 pairs / 6 walking legs + usually 2 pairs of wings), and Abdomen. Exoskeleton is made of tough chitin + cross-linked proteins with a waxy waterproof epicuticle.",
    respiration: "Tracheal system: air enters through lateral pores called spiracles and travels directly to tissues through branching chitin-lined tubes (tracheae and tracheoles).",
    excretion: "Malpighian tubules: slender blind-ended epithelial tubes extending from the midgut-hindgut junction into the hemolymph; they absorb nitrogenous waste and convert it into dry uric acid."
  },
  chelicerata: {
    name: "Chelicerata", sub: "Spiders, scorpions, mites & horseshoe crabs",
    glb: "./chelicerata.glb",
    examples: ["Spiders", "Scorpions", "Ticks", "Mites", "Horseshoe Crabs"],
    body: "Divided into 2 tagmata: Cephalothorax (prosoma) and Abdomen (opisthosoma). No antennae; has chelicerae (fangs/pincers), pedipalps, and 4 pairs (8) of walking legs. Exoskeleton is composed of sclerotized chitin.",
    respiration: "Book lungs (folded leaf-like hemolymph-filled lamellae inside an air chamber) and/or tracheae in terrestrial spiders/scorpions; book gills in marine horseshoe crabs.",
    excretion: "Malpighian tubules (endodermal blind tubules filtering hemolymph into the gut) paired with Coxal glands (sac-like nephridial organs opening at the base of the legs) that excrete guanine/uric acid."
  },
  crustacea: {
    name: "Crustacea", sub: "Crabs, lobsters, shrimp & kin",
    glb: "./crustacea.glb",
    examples: ["Crabs", "Lobsters", "Shrimp", "Barnacles", "Woodlice"],
    body: "Typically has a Cephalothorax (often covered by a hard carapace) and Abdomen, with 2 pairs of antennae, mandibles, and biramous (two-branched) appendages. Exoskeleton is heavily calcified—chitin reinforced with calcium carbonate (CaCO₃).",
    respiration: "Feathery gills (branchiae) attached to thoracic appendages or inside gill chambers, allowing gas exchange directly with water.",
    excretion: "Antennal glands (Green glands) or Maxillary glands: paired tubular structures at the base of the antennae/maxillae consisting of an end sac, labyrinth, and bladder that excrete ammonia."
  },
  myriapoda: {
    name: "Myriapoda", sub: "Centipedes & millipedes",
    glb: "./myriapoda.glb",
    examples: ["Centipedes (Chilopoda)", "Millipedes (Diplopoda)"],
    body: "Divided into 2 regions: a distinct Head (1 pair of antennae, mandibles, maxillae) and a long, multi-segmented Trunk with many leg pairs (1 pair/segment in centipedes; 2 pairs/diplosegment in millipedes). Made of flexible, non-waxy chitin (calcified in millipedes).",
    respiration: "Tracheal system with paired spiracles along the trunk segments leading into branching air tubes.",
    excretion: "Malpighian tubules: long, thin ectodermal/endodermal tubules bathed in hemolymph that empty uric acid or ammonia waste into the hindgut."
  },
  trilobitomorpha: {
    name: "Trilobitomorpha (Extinct)", sub: "Extinct Paleozoic marine arthropods",
    glb: "./trilobitomorpha.glb",
    examples: ["Trilobites (e.g., Elrathia, Phacops, Paradoxides)"],
    body: "Flattened oval body divided longitudinally into 3 lobes (axial lobe + 2 pleural lobes) and transversely into Cephalon (head with 1 pair of antennae), segmented Thorax, and Pygidium (tail). Exoskeleton was chitin heavily mineralized with calcite (CaCO₃).",
    respiration: "Gill branches (exopodites): delicate filamentous gill combs on the upper branch of their biramous legs used for aquatic respiration.",
    excretion: "Inferred Nephridia / Coxal-type segmental glands located near the limb bases that filtered coelomic/hemolymph fluid into the surrounding seawater."
  }
};

const $ = (id) => document.getElementById(id);
const XRAY_PICK_MAX = 0.6;                       // organs can be hovered once the shell is below 60% opacity
const DEFAULT_VIEW = [3, 2.5, 4];

// 2. THREE.JS SCENE SETUP
const container = $('viewer-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(...DEFAULT_VIEW);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 1.5;
controls.maxDistance = 14;

// Lighting: neutral key + fill, warm sand rim from behind so dark shells keep a crisp silhouette on the olive backdrop
scene.add(new THREE.AmbientLight(0xffffff, 0.9));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
dirLight.position.set(5, 8, 5);
scene.add(dirLight);
const rimLight = new THREE.DirectionalLight(0xf0e5db, 1.0);
rimLight.position.set(-5, 3, -5);
scene.add(rimLight);
const underLight = new THREE.DirectionalLight(0xf0e5db, 0.35);
underLight.position.set(0, -6, 2);
scene.add(underLight);

const gltfLoader = new GLTFLoader();
const currentGroup = new THREE.Group();
scene.add(currentGroup);

// Smooth camera moves (tab switch / "Reset view"); any user drag cancels them
const camGoal = { pos: null, active: false };
controls.addEventListener('start', () => { camGoal.active = false; });
function flyTo(view, instant = false) {
  camGoal.pos = new THREE.Vector3(...view);
  camGoal.active = !instant;
  if (instant) { camera.position.copy(camGoal.pos); controls.target.set(0, 0, 0); }
}

// 3. STAND-IN MODEL (only if both a builder and its .glb fail)
function createPlaceholder(key) {
  const group = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({ color: 0x8c855a, roughness: 0.4, metalness: 0.2, transparent: true });
  const organMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0x4c0519 });
  const segments = key === 'myriapoda' ? 8 : key === 'trilobitomorpha' ? 5 : 2;
  for (let i = 0; i < segments; i++) {
    const seg = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), shellMat.clone());
    seg.name = `Shell_Segment_${i}`;
    seg.scale.set(key === 'trilobitomorpha' ? 1.5 : 1, 0.7, 1);
    seg.position.z = (i - segments / 2) * 0.65;
    group.add(seg);
  }
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, segments * 0.6, 16), organMat);
  core.name = 'Organ_Core';
  core.rotation.x = Math.PI / 2;
  group.add(core);
  return group;
}

// 4. LOAD MODEL & CENTER IT
let loadId = 0;            // guards against a slow .glb finishing after the user switched tabs
let currentKey = null;
let organMeshes = [];      // pickable internal organs of the current model
let ready = false;         // a model is on screen

function disposeTree(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry?.dispose();
    [].concat(o.material).forEach((m) => m?.dispose());
  });
}
function clearModel() {
  hoverOrgan(null);
  while (currentGroup.children.length) {
    const old = currentGroup.children[0];
    currentGroup.remove(old);
    disposeTree(old);
  }
  organMeshes = [];
  ready = false;
}

/** Bounding box used for centring/scaling. Meshes flagged userData.noFrame (long antennae) don't count. */
function frameBox(model) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3();
  model.traverse((o) => { if (o.isMesh && !o.userData.noFrame) box.expandByObject(o, false); });
  return box.isEmpty() ? new THREE.Box3().setFromObject(model) : box;
}

function showModel(model, key, data, legacyGlb) {
  const box = frameBox(model);
  // The legacy beetle .glb was modeled without insides: add procedural organs so X-ray has something to show
  if (legacyGlb && key === 'hexapoda') addHexapodOrgans(model, box.clone());
  const size = box.getSize(new THREE.Vector3()).length();
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);
  const holder = new THREE.Group();   // scale the already-centered model about its centre
  holder.add(model);
  if (size > 0) holder.scale.setScalar((3.2 / size) * (model.userData.zoom ?? 1));  // models may ask for a tighter framing

  model.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    child.material = child.material.clone();
    const organ = child.name.startsWith('Organ_');
    child.material.transparent = !organ;             // organs stay opaque so a faded shell never draws over them
    if (organ) organMeshes.push(child);
  });
  currentGroup.add(holder);
  xrayShown = xrayTarget = parseFloat($('xray').value);
  applyOpacity(xrayShown);
  ready = true;
  setStatus(null);
  flyTo(model.userData.view ?? DEFAULT_VIEW);
}

function setStatus(text, loading = false) {
  const el = $('status');
  el.classList.toggle('loading', loading);
  if (text == null) {                                // ready: contextual hint
    const data = SUBPHYLA[currentKey];
    const hint = organMeshes.length && xrayTarget <= XRAY_PICK_MAX
      ? 'hover an organ to identify it'
      : 'drag to rotate, scroll to zoom, lower X-ray to see inside';
    text = `${data.name} — ${hint}`;
  }
  $('status-text').textContent = text;
}

function fillPanel(data) {
  const [title] = data.name.split(' (');
  $('title').textContent = title;
  $('subtitle').textContent = data.sub || '';
  $('body-plan').textContent = data.body;
  $('respiration').textContent = data.respiration;
  $('excretion').textContent = data.excretion;
  $('examples').replaceChildren(...data.examples.map((e) => {
    const b = document.createElement('span');
    b.className = 'badge';
    b.textContent = e;
    return b;
  }));
}

async function loadSubphylum(key) {
  const data = SUBPHYLA[key];
  const myLoad = ++loadId;
  currentKey = key;
  fillPanel(data);
  clearModel();
  setStatus(`Loading ${data.name}…`, true);

  let model = null, legacyGlb = false;
  try {
    const build = BUILDERS[key];
    if (build) {
      try { model = build(); }
      catch (err) { console.error(`Procedural ${key} model failed, falling back to ${data.glb}`, err); }
    }
    if (!model) {
      const gltf = await gltfLoader.loadAsync(data.glb);
      if (myLoad !== loadId) { disposeTree(gltf.scene); return; }   // user already moved on
      model = PREPARE[key] ? PREPARE[key](gltf.scene) : gltf.scene;
      legacyGlb = !PREPARE[key];
    }
    if (myLoad !== loadId) { disposeTree(model); return; }
    showModel(model, key, data, legacyGlb);
  } catch (err) {
    if (myLoad !== loadId) return;
    console.error(`Could not load ${key}`, err);
    clearModel();
    const stand = createPlaceholder(key);
    currentGroup.add(stand);
    stand.traverse((c) => { if (c.isMesh && c.name.startsWith('Organ_')) organMeshes.push(c); });
    xrayShown = xrayTarget = parseFloat($('xray').value);
    applyOpacity(xrayShown);
    ready = true;
    setStatus(`Could not load ${data.glb} — showing a stand-in`);
    flyTo(DEFAULT_VIEW);
  }
}

// 5. X-RAY OPACITY SLIDER (eased so the shell fades smoothly instead of snapping)
let xrayTarget = 1, xrayShown = 1;
function applyOpacity(opacity) {
  currentGroup.traverse((child) => {
    if (child.isMesh && !child.name.startsWith('Organ_')) {
      const mat = child.material;
      const o = opacity * (mat.userData.baseOpacity ?? 1);   // wings etc. stay translucent at 100%
      const transparent = o < 0.999;
      mat.opacity = o;
      mat.depthWrite = !transparent;
      if (mat.transparent !== transparent) { mat.transparent = transparent; mat.needsUpdate = true; }
    }
  });
}
const xrayInput = $('xray');
function applyXray(val) {
  xrayTarget = parseFloat(val);
  $('xray-val').textContent = `${Math.round(xrayTarget * 100)}%`;
  xrayInput.style.setProperty('--p', `${((xrayTarget - xrayInput.min) / (xrayInput.max - xrayInput.min)) * 100}%`);
  if (ready) setStatus(null);
}
xrayInput.addEventListener('input', (e) => applyXray(e.target.value));
applyXray(xrayInput.value);

// 5b. ORGAN HOVER: highlight the organ under the cursor, name it, and light up its side-panel card
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const tipEl = $('tip');
const cardOf = { respiration: $('card-respiration'), excretion: $('card-excretion') };
let hovered = null;
function hoverOrgan(mesh, ev) {
  if (hovered && hovered !== mesh) hovered.material.emissiveIntensity = hovered.material.userData.baseGlow ?? 0.35;
  Object.values(cardOf).forEach((c) => c.classList.remove('hl'));
  hovered = mesh;
  if (!mesh) { tipEl.style.display = 'none'; return; }
  mesh.material.emissiveIntensity = 1.4;
  const info = mesh.userData.info || { label: mesh.name.replace('Organ_', '').replace(/_/g, ' '), note: '' };
  cardOf[info.system]?.classList.add('hl');
  tipEl.innerHTML = `<b>${info.label}</b>${info.note || ''}`;
  tipEl.style.display = 'block';
  const pad = 14, w = tipEl.offsetWidth, h = tipEl.offsetHeight;   // keep the tooltip on screen
  let x = ev.clientX + pad, y = ev.clientY + pad;
  if (x + w > window.innerWidth - 8) x = ev.clientX - w - pad;
  if (y + h > window.innerHeight - 8) y = ev.clientY - h - pad;
  tipEl.style.left = Math.max(8, x) + 'px';
  tipEl.style.top = Math.max(8, y) + 'px';
}
function pickOrgan(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObjects(organMeshes, false)[0];
  hoverOrgan(hit ? hit.object : null, ev);
}
renderer.domElement.addEventListener('pointermove', (ev) => {
  if (ev.pointerType === 'touch') return;
  if (ev.buttons || xrayShown > XRAY_PICK_MAX || !organMeshes.length) { if (hovered) hoverOrgan(null); return; }
  pickOrgan(ev);
});
renderer.domElement.addEventListener('pointerleave', (ev) => { if (ev.pointerType !== 'touch') hoverOrgan(null); });
// Touch has no hover: a short tap identifies an organ instead (drags still orbit)
let tapStart = null;
renderer.domElement.addEventListener('pointerdown', (ev) => { tapStart = ev.pointerType === 'touch' ? { x: ev.clientX, y: ev.clientY, t: performance.now() } : null; hoverOrgan(null); });
renderer.domElement.addEventListener('pointerup', (ev) => {
  if (!tapStart) return;
  const moved = Math.hypot(ev.clientX - tapStart.x, ev.clientY - tapStart.y), quick = performance.now() - tapStart.t < 350;
  tapStart = null;
  if (moved < 8 && quick && xrayShown <= XRAY_PICK_MAX && organMeshes.length) pickOrgan(ev);
});

// 6. TOP TABS (accessible tablist: arrow keys / Home / End, #hash deep link)
const tabsEl = $('tabs');
const keys = Object.keys(SUBPHYLA);
const tabBtns = keys.map((key) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tab';
  btn.id = `tab-${key}`;
  btn.setAttribute('role', 'tab');
  btn.textContent = key.charAt(0).toUpperCase() + key.slice(1);
  btn.addEventListener('click', () => selectTab(key));
  tabsEl.appendChild(btn);
  return btn;
});
function selectTab(key, focus = false) {
  tabBtns.forEach((b, i) => {
    const on = keys[i] === key;
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
    if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  if (key === currentKey) return;
  history.replaceState(null, '', `#${key}`);
  loadSubphylum(key);
}
tabsEl.addEventListener('keydown', (e) => {
  const i = keys.indexOf(currentKey);
  const next = { ArrowRight: (i + 1) % keys.length, ArrowLeft: (i + keys.length - 1) % keys.length, Home: 0, End: keys.length - 1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  selectTab(keys[next], true);
});

$('reset-view').addEventListener('click', () => flyTo(currentView()));
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea|select/i.test(e.target.tagName)) flyTo(currentView());
});
function currentView() { return currentGroup.children[0]?.children[0]?.userData.view ?? DEFAULT_VIEW; }

// Resize & render loop
new ResizeObserver(() => {
  const w = container.clientWidth, h = container.clientHeight;
  if (!w || !h) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}).observe(container);

let lastT = performance.now();
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  if (camGoal.active) {
    const k = 1 - Math.exp(-dt * 6);
    camera.position.lerp(camGoal.pos, k);
    controls.target.lerp(new THREE.Vector3(), k);
    if (camera.position.distanceTo(camGoal.pos) < 0.01) camGoal.active = false;
  }
  controls.update();
  if (Math.abs(xrayTarget - xrayShown) > 0.002) {
    xrayShown += (xrayTarget - xrayShown) * (1 - Math.exp(-dt * 14));   // frame-rate independent ease (~0.2s)
    applyOpacity(xrayShown);
  } else if (xrayShown !== xrayTarget) { xrayShown = xrayTarget; applyOpacity(xrayShown); }
  if (hovered && xrayShown > XRAY_PICK_MAX) hoverOrgan(null);
  renderer.render(scene, camera);
}

const initial = keys.includes(location.hash.slice(1)) ? location.hash.slice(1) : keys[0];
selectTab(initial);
animate();
