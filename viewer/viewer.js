import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { buildSpider } from './anatomy/chelicerata.js';
import { buildInsect } from './anatomy/hexapoda.js';
import { buildLobster } from './anatomy/crustacea.js';
import { buildCentipede } from './anatomy/myriapoda.js';
import { prepareTrilobite } from './anatomy/trilobitomorpha.js';
import { addHexapodOrgans } from './anatomy/legacy.js';
import { buildMillipede } from './anatomy/millipede.js';
import { buildHorseshoeCrab } from './anatomy/horseshoe.js';
import { SUBPHYLA, SYSTEMS, COMPARE_ROWS } from './data/subphyla.js';
import { ORGANS, REGIONS, infoKey } from './data/anatomy-info.js';
import { respDiagram } from './ui/diagrams.js';
import { PinLayer } from './ui/pins.js';
import { initCompare, initQuiz } from './ui/modals.js';
import { initGuide } from './ui/guide.js';
import { isAr, t, setDict, translateDOM, toggleLang } from './ui/i18n.js';
import { QUIZ } from './data/quiz.js';
import { TOURS } from './data/tours.js';
import { GLB_MODELS } from './data/models.js';
import { initExtras } from './ui/extras.js';

// ---------------------------------------------------------------- language (Arabic data loads only when chosen)
if (isAr) {
  const [ar, arA] = await Promise.all([import('./data/ar.js'), import('./data/ar-anatomy.js')]);
  setDict(ar.UI);
  for (const [k, v] of Object.entries(ar.SYSTEMS)) if (SYSTEMS[k]) SYSTEMS[k].label = v;
  COMPARE_ROWS.forEach((row) => { if (ar.COMPARE_ROWS[row[0]]) row[1] = ar.COMPARE_ROWS[row[0]]; });
  for (const [k, a] of Object.entries(ar.SUBPHYLA)) {
    const d = SUBPHYLA[k];
    Object.assign(d, { name: a.name, sub: a.sub, taxon: a.taxon, species: a.species, tagmata: a.tagmata, body: a.body, respiration: a.respiration, excretion: a.excretion, compare: a.compare });
    d.exampleLabels = a.examples;
    Object.assign(d.exampleFacts, a.exampleFacts);
    d.pins.forEach((p, i) => { if (a.pins[i]) p.label = a.pins[i]; });
    for (const [v, labels] of Object.entries(a.variantPins || {})) d.variantPins?.[v]?.forEach((p, i) => { if (labels[i]) p.label = labels[i]; });
  }
  ar.QUIZ.forEach((q, i) => { if (QUIZ[i]) Object.assign(QUIZ[i], q); });
  for (const [k, steps] of Object.entries(ar.TOURS)) steps.forEach(([title, text], i) => { if (TOURS[k]?.[i]) Object.assign(TOURS[k][i], { t: title, text }); });
  const merge = (dst, src) => {
    for (const [k, parts] of Object.entries(src)) for (const [key, [label, what, how, links, role]] of Object.entries(parts)) {
      dst[k] ||= {};
      dst[k][key] = { ...(dst[k][key] || {}), label, what, how, links, role };
    }
  };
  merge(ORGANS, arA.ORGANS);
  merge(REGIONS, arA.REGIONS);
}
translateDOM();
document.getElementById('lang-btn').textContent = isAr ? 'English' : 'العربية';
document.getElementById('lang-btn').addEventListener('click', toggleLang);

// Where each model comes from (see ./anatomy):
//  - BUILDERS: fully procedural animals with internal organs.
//  - PREPARE:  hand-modelled Blender .glb files that get oriented / enriched after loading.
//  - anything else (or a builder that throws) loads its .glb as-is; if that fails too, a stand-in is shown.
const BUILDERS = { hexapoda: buildInsect, chelicerata: buildSpider, crustacea: buildLobster, myriapoda: buildCentipede };
const PREPARE = { trilobitomorpha: prepareTrilobite };
// Extra animals reached from the example chips (see SUBPHYLA[key].variants); deep link: #chelicerata+limulus
const VARIANT_BUILDERS = { millipede: buildMillipede, limulus: buildHorseshoeCrab };
// Blender-made models (data/models.js) take priority over the builders above; a builder is the fallback.
const isVariant = (v) => !!(v && (VARIANT_BUILDERS[v] || GLB_MODELS[v]));

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = {                                        // tiny per-browser UI prefs; never required
  get(k, d) { try { const v = localStorage.getItem('arthro.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('arthro.' + k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
};
const XRAY_PICK_MAX = 0.6;                             // organs can be hovered once the shell is below 60% opacity
const XRAY_ON = 0.3;                                   // opacity the X-ray toggle / organ list jumps to
const DEFAULT_VIEW = [3, 2.5, 4];

// 2. THREE.JS SCENE SETUP
const container = $('viewer-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(...DEFAULT_VIEW);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.prepend(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 1.5;
controls.maxDistance = 14;
controls.autoRotateSpeed = 1.6;

// Lighting: neutral key + fill, cool-blue and warm-amber rims from behind so dark shells keep a crisp silhouette on the slate backdrop
scene.add(new THREE.HemisphereLight(0xdfe8f5, 0x1a1f26, 0.75));
scene.add(new THREE.AmbientLight(0xffffff, 0.35));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.9);
dirLight.position.set(5, 8, 5);
scene.add(dirLight);
const rimLight = new THREE.DirectionalLight(0x9cc4ff, 1.25);
rimLight.position.set(-5, 3, -5);
scene.add(rimLight);
const rimWarm = new THREE.DirectionalLight(0xe5b96b, 0.8);
rimWarm.position.set(5, 2, -6);
scene.add(rimWarm);
const underLight = new THREE.DirectionalLight(0xbfd0e6, 0.3);
underLight.position.set(0, -6, 2);
scene.add(underLight);

// Perspective floor grid: one plane with a procedural anti-aliased grid that fades out radially
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2),
  new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uMinor: { value: new THREE.Color(0x8fa3b8) }, uMajor: { value: new THREE.Color(0xe5b96b) } },
    vertexShader: 'varying vec2 vXZ; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vXZ = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform vec3 uMinor; uniform vec3 uMajor; varying vec2 vXZ;
      float gridLine(vec2 p, float s){ vec2 g = abs(fract(p / s - 0.5) - 0.5) / fwidth(p / s); return 1.0 - min(min(g.x, g.y), 1.0); }
      void main(){
        float fade = 1.0 - smoothstep(1.2, 6.5, length(vXZ));
        float minor = gridLine(vXZ, 0.25) * 0.10;
        float major = gridLine(vXZ, 1.0) * 0.22;
        float glow = (1.0 - smoothstep(0.0, 2.2, length(vXZ))) * 0.06;   // soft pool of light under the specimen
        vec3 col = mix(uMinor, uMajor, major > minor ? 0.35 : 0.0);
        gl_FragColor = vec4(col, (max(minor, major) + glow) * fade);
      }`,
  }),
);
floor.renderOrder = -1;
scene.add(floor);

const gltfLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);   // Blender models are meshopt-compressed (tools/compress.sh)
const currentGroup = new THREE.Group();
scene.add(currentGroup);
const pins = new PinLayer($('pin-lines'), $('pins'));

// Smooth camera moves (tab switch / "Reset view"); any user drag cancels them
const camGoal = { pos: null, target: new THREE.Vector3(), active: false };
controls.addEventListener('start', () => { camGoal.active = false; });
function flyTo(view, instant = false, target = null) {
  camGoal.pos = view.isVector3 ? view.clone() : new THREE.Vector3(...view);
  camGoal.target = target ? target.clone() : new THREE.Vector3();
  camGoal.active = !instant;
  if (instant) { camera.position.copy(camGoal.pos); controls.target.copy(camGoal.target); }
}
/** Turn the camera toward a part: orbit target moves to the part, viewing direction follows the model's default view. */
function aimAt(mesh) {
  const c = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());
  const dir = new THREE.Vector3(...currentView()).normalize();
  const dist = isOrgan(mesh) ? 4.2 : 4.6;
  flyTo(c.clone().multiplyScalar(0.7).addScaledVector(dir, dist), false, c.multiplyScalar(0.7));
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
let currentVariant = null;  // null = the subphylum's main model
let pendingFact = null;     // example chip whose fact note should stay open after a model switch
let organMeshes = [];      // pickable internal organs of the current model
let shellMeshes = [];      // pickable exoskeleton regions (bristle instances excluded)
let ready = false;         // a model is on screen
const layerState = { exoskeleton: true };   // Layers menu: which parts are visible

function disposeTree(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry?.dispose();
    [].concat(o.material).forEach((m) => m?.dispose());
  });
}
function clearModel() {
  setHover(null);
  setLocked(null);
  pins.clear();
  while (currentGroup.children.length) {
    const old = currentGroup.children[0];
    currentGroup.remove(old);
    disposeTree(old);
  }
  organMeshes = [];
  shellMeshes = [];
  ready = false;
}

/** Bounding box used for centring/scaling. Meshes flagged userData.noFrame (long antennae) don't count. */
function frameBox(model) {
  model.updateMatrixWorld(true);
  const box = new THREE.Box3();
  model.traverse((o) => { if (o.isMesh && !o.userData.noFrame) box.expandByObject(o, false); });
  return box.isEmpty() ? new THREE.Box3().setFromObject(model) : box;
}

const isOrgan = (o) => o.name.startsWith('Organ_');

function showModel(model, key, data, legacyGlb, pinSpecs = data.pins) {
  const box = frameBox(model);
  // The legacy beetle .glb was modeled without insides: add procedural organs so X-ray has something to show
  if (legacyGlb && key === 'hexapoda') addHexapodOrgans(model, box.clone());
  pins.build(model, pinSpecs);                       // anchors are parented to the model, so they follow centring/scaling
  const size = box.getSize(new THREE.Vector3()).length();
  const center = box.getCenter(new THREE.Vector3());
  model.position.sub(center);
  const holder = new THREE.Group();   // scale the already-centered model about its centre
  holder.add(model);
  if (size > 0) holder.scale.setScalar((3.2 / size) * (model.userData.zoom ?? 1));  // models may ask for a tighter framing

  model.traverse((child) => {
    if (!child.isMesh || !child.material) return;
    child.material = child.material.clone();
    const organ = isOrgan(child);
    child.material.transparent = !organ;             // organs stay opaque so a faded shell never draws over them
    if (organ) organMeshes.push(child);
    else if (!child.isInstancedMesh) shellMeshes.push(child);
  });
  currentGroup.add(holder);
  placeFloor(holder);
  resetLayers();
  xrayShown = xrayTarget = parseFloat(xrayInput.value);
  applyOpacity(xrayShown);
  fillOrganList();
  ready = true;
  setStatus(null);
  flyTo(model.userData.view ?? DEFAULT_VIEW);
  if (pendingPart) { focusPart(pendingPart); pendingPart = null; }
  document.dispatchEvent(new CustomEvent('arthro:model', { detail: { key } }));
}

// ---------------------------------------------------------------- deep links: #subphylum/Part
let pendingPart = null;
/** Mesh for a part key (organ or region, e.g. "Tracheae", "BookLung", "Shell_Head"), case-insensitive. */
function findPart(part) {
  const want = part.toLowerCase();
  return [...organMeshes, ...shellMeshes].find((m) => infoKey(m.name).toLowerCase() === want) || null;
}
/** Lock the inspector on a part, switching to X-ray and showing its layer when it is an organ. */
function focusPart(part) {
  const m = typeof part === 'string' ? findPart(part) : part;
  if (!m) return null;
  if (isOrgan(m)) { if (xrayTarget > XRAY_PICK_MAX) setXray(XRAY_ON); setLayer(describe(m).system, true); }
  else setLayer('exoskeleton', true);
  setLocked(m);
  return m;
}
function writeHash() {
  if (!currentKey) return;
  const h = `#${currentKey}${currentVariant ? '+' + currentVariant : ''}${locked ? '/' + infoKey(locked.name) : ''}`;
  if (location.hash !== h) history.replaceState(null, '', h);
}

function placeFloor(root) {
  root.updateMatrixWorld(true);
  const b = new THREE.Box3();
  root.traverse((o) => { if (o.isMesh && !o.userData.noFrame) b.expandByObject(o, false); });
  floor.position.y = b.isEmpty() ? -1 : b.min.y - 0.04;
}

function setStatus(text, loading = false) {
  const el = $('status');
  el.classList.toggle('loading', loading);
  if (text == null) {                                // ready: contextual hint
    const data = SUBPHYLA[currentKey];
    const hint = organMeshes.length && xrayTarget <= XRAY_PICK_MAX
      ? t('hover an organ to inspect it, click to lock')
      : t('hover a region to inspect · lower X-ray to see inside');
    text = `${data.name.split(' (')[0]} · ${hint}`;
  }
  $('status-text').textContent = text;
}

// ---------------------------------------------------------------- side panel
function fillPanel(data) {
  const [title] = data.name.split(' (');
  $('title').textContent = title;
  $('subtitle').innerHTML = `<b>${esc(data.taxon)}</b><span>${esc(data.species)}</span>`;
  $('tagmata').replaceChildren(...data.tagmata.map((t) => Object.assign(document.createElement('span'), { className: 'tag', textContent: t })));
  $('body-plan').textContent = data.body;
  $('respiration').textContent = data.respiration;
  $('resp-diagram').innerHTML = respDiagram(data.respType);
  $('excretion').textContent = data.excretion;
  $('example-note').textContent = '';
  const shownChip = currentVariant ? Object.keys(data.variants || {}).find((c) => data.variants[c] === currentVariant) : data.model;
  $('examples').replaceChildren(...data.examples.map((e) => {
    const variant = data.variants?.[e] ?? null, has3d = e === data.model || !!variant;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.setAttribute('role', 'listitem');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = (e === shownChip ? `<i class="model-dot" title="${esc(t('Shown in 3D'))}"></i>` : '') + esc(data.exampleLabels?.[e] ?? e) + (has3d && e !== shownChip ? '<span class="chip-3d">3D</span>' : '');
    if (has3d) b.classList.add('has3d');
    if (e === pendingFact) { b.setAttribute('aria-pressed', 'true'); $('example-note').textContent = data.exampleFacts?.[e] ?? ''; }
    b.addEventListener('click', () => {
      if (has3d && e !== shownChip) { pendingFact = e; selectTab(currentKey, false, variant); return; }   // load that animal in 3D
      const on = b.getAttribute('aria-pressed') !== 'true';
      $('examples').querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', String(on));
      $('example-note').textContent = on ? data.exampleFacts?.[e] ?? '' : '';
    });
    return b;
  }));
  $('organ-list').replaceChildren();
}

function fillOrganList() {
  const seen = new Map();
  for (const m of organMeshes) {
    const k = infoKey(m.name);
    if (!seen.has(k)) seen.set(k, m);
  }
  $('organ-list').replaceChildren(...[...seen.entries()].map(([k, m]) => {
    const info = describe(m);
    const sys = SYSTEMS[info.system] || SYSTEMS.other;
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.key = k;
    b.innerHTML = `<i class="sys-dot" style="color:${sys.color}"></i>${esc(info.label)}<span class="sys-name">${esc(sys.label)}</span>`;
    b.addEventListener('click', () => {
      if (xrayTarget > XRAY_PICK_MAX) setXray(XRAY_ON);
      setLayer(info.system, true);
      setLocked(locked === m ? null : m);
    });
    li.appendChild(b);
    return li;
  }));
  if (!seen.size) $('organ-list').innerHTML = `<li class="hint">${esc(t('This model has no separate organ meshes.'))}</li>`;
}

/** A Blender export: the scene holds one root empty whose custom properties (view, zoom) become the model's framing hints. */
function fromBlender(scene) {
  const root = scene.children.find((c) => !c.isMesh);
  if (root) Object.assign(scene.userData, root.userData);
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (isOrgan(o) && m.userData.baseGlow === undefined) { m.userData.baseGlow = 0.35; m.emissiveIntensity = 0.35; }
  });
  return scene;
}

/** Build a fresh copy of any animal's model (used by the 3D compare view). Same sources and fallbacks as loadSubphylum. */
async function makeModel(key, variant = null) {
  const v = isVariant(variant) ? variant : null;
  const url = GLB_MODELS[v || key];
  if (url) { try { return fromBlender((await gltfLoader.loadAsync(url)).scene); } catch (err) { console.error(err); } }
  const build = v ? VARIANT_BUILDERS[v] : BUILDERS[key];
  if (build) return build();
  const g = await gltfLoader.loadAsync(SUBPHYLA[key].glb);
  return PREPARE[key] ? PREPARE[key](g.scene) : g.scene;
}

async function loadSubphylum(key, variant = null) {
  const data = SUBPHYLA[key];
  const myLoad = ++loadId;
  currentKey = key;
  currentVariant = isVariant(variant) ? variant : null;
  fillPanel(data);
  pendingFact = null;
  clearModel();
  setStatus(`${t('Loading')} ${data.name}…`, true);

  let model = null, legacyGlb = false;
  try {
    const blend = GLB_MODELS[currentVariant || key];
    if (blend) {
      try {
        const gltf = await gltfLoader.loadAsync(blend);
        if (myLoad !== loadId) { disposeTree(gltf.scene); return; }
        model = fromBlender(gltf.scene);
      } catch (err) { console.error(`Blender model ${blend} failed, using the built-in model`, err); }
      if (myLoad !== loadId) return;
    }
    const build = currentVariant ? VARIANT_BUILDERS[currentVariant] : BUILDERS[key];
    if (!model && build) {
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
    showModel(model, key, data, legacyGlb, currentVariant ? data.variantPins?.[currentVariant] : data.pins);
  } catch (err) {
    if (myLoad !== loadId) return;
    console.error(`Could not load ${key}`, err);
    clearModel();
    const stand = createPlaceholder(key);
    currentGroup.add(stand);
    stand.traverse((c) => { if (!c.isMesh) return; (isOrgan(c) ? organMeshes : shellMeshes).push(c); });
    placeFloor(stand);
    resetLayers();
    xrayShown = xrayTarget = parseFloat(xrayInput.value);
    applyOpacity(xrayShown);
    fillOrganList();
    ready = true;
    setStatus(`Could not load ${data.glb}. Showing a stand-in.`);
    flyTo(DEFAULT_VIEW);
  }
}

// 5. X-RAY OPACITY SLIDER (eased so the shell fades smoothly instead of snapping)
let xrayTarget = 1, xrayShown = 1;
function applyOpacity(opacity) {
  currentGroup.traverse((child) => {
    if (child.isMesh && !isOrgan(child)) {
      const mat = child.material;
      const o = opacity * (mat.userData.baseOpacity ?? 1);   // wings etc. stay translucent at 100%
      const transparent = o < 0.999;
      mat.opacity = o;
      mat.depthWrite = !transparent;
      if (mat.transparent !== transparent) { mat.transparent = transparent; mat.needsUpdate = true; }
    }
  });
}
const xrayInput = $('xray'), xrayInput2 = $('xray2');
let lastXrayOn = XRAY_ON;
function setXray(val) {
  xrayTarget = Math.min(1, Math.max(0.1, parseFloat(val)));
  if (xrayTarget <= XRAY_PICK_MAX) lastXrayOn = xrayTarget;
  const pct = `${Math.round(xrayTarget * 100)}%`;
  for (const [inp, out] of [[xrayInput, $('xray-val')], [xrayInput2, $('xray2-val')]]) {
    if (parseFloat(inp.value) !== xrayTarget) inp.value = xrayTarget;
    out.textContent = pct;
    inp.style.setProperty('--p', `${((xrayTarget - inp.min) / (inp.max - inp.min)) * 100}%`);
  }
  $('xray-toggle').setAttribute('aria-pressed', String(xrayTarget <= XRAY_PICK_MAX));
  if (ready) setStatus(null);
}
xrayInput.addEventListener('input', (e) => setXray(e.target.value));
xrayInput2.addEventListener('input', (e) => setXray(e.target.value));
$('xray-toggle').addEventListener('click', toggleXray);
function toggleXray() { setXray(xrayTarget <= XRAY_PICK_MAX ? 1 : lastXrayOn); }
setXray(xrayInput.value);

// ---------------------------------------------------------------- anatomy layers
const layersBtn = $('layers-btn'), layersMenu = $('layers-menu');
function presentSystems() { return [...new Set(organMeshes.map((m) => describe(m).system))]; }
function resetLayers() {
  for (const k of Object.keys(layerState)) delete layerState[k];
  layerState.exoskeleton = true;
  presentSystems().forEach((s) => { layerState[s] = true; });
  applyLayers();
  buildLayersMenu();
}
function setLayer(sys, on) {
  if (!(sys in layerState)) return;
  layerState[sys] = on;
  applyLayers();
  const cb = layersMenu.querySelector(`input[data-sys="${sys}"]`);
  if (cb) cb.checked = on;
}
function applyLayers() {
  shellMeshes.forEach((m) => { m.visible = layerState.exoskeleton; });
  currentGroup.traverse((o) => { if (o.isInstancedMesh) o.visible = layerState.exoskeleton; });   // bristles go with the shell
  organMeshes.forEach((m) => { m.visible = layerState[describe(m).system] !== false; });
  if (hovered && !hovered.visible) setHover(null);
  if (locked && !locked.visible) setLocked(null);
}
function buildLayersMenu() {
  const row = (sys, label, color) => `<label class="layer-row"><input type="checkbox" data-sys="${sys}" ${layerState[sys] ? 'checked' : ''}/>${esc(label)}<i class="sys-dot" style="color:${color}"></i></label>`;
  const systems = presentSystems();
  layersMenu.innerHTML = `<h5>${t('Outer')}</h5>${row('exoskeleton', t('Exoskeleton & appendages'), SYSTEMS.exoskeleton.color)}
    <h5>${t('Internal organs')}</h5>${systems.length ? systems.map((s) => row(s, (SYSTEMS[s] || SYSTEMS.other).label, (SYSTEMS[s] || SYSTEMS.other).color)).join('') : `<span class="layer-row disabled">${t('No organ meshes in this model')}</span>`}`;
}
layersMenu.addEventListener('change', (e) => { const cb = e.target.closest('input[data-sys]'); if (cb) setLayer(cb.dataset.sys, cb.checked); });
layersBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleLayers(layersMenu.hidden); });
function toggleLayers(open) { layersMenu.hidden = !open; layersBtn.setAttribute('aria-expanded', String(open)); }
document.addEventListener('click', (e) => { if (!layersMenu.hidden && !e.target.closest('.pop-wrap')) toggleLayers(false); });

// ---------------------------------------------------------------- organ / region inspector
/** Everything the tooltip + inspector need about a mesh. */
function describe(mesh) {
  const k = infoKey(mesh.name);
  if (isOrgan(mesh)) {
    const base = mesh.userData.info || { label: k.replace(/_/g, ' '), system: 'other', note: '' };
    const d = ORGANS[currentKey]?.[k] || {};
    return { kind: 'organ', key: k, label: d.label || base.label, system: d.system || base.system || 'other', note: base.note, ...pick(d) };
  }
  const d = REGIONS[currentKey]?.[k] || REGIONS[currentKey]?.[mesh.parent?.name && infoKey(mesh.parent.name)];
  const label = d?.label || k.replace(/^(Shell|Tril|Spider|Crab|Cent|Hexapod)_/, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ');
  return { kind: 'region', key: k, label, system: d?.system || 'exoskeleton', note: '', ...pick(d || {}) };
}
const pick = (d) => ({ what: d.what, how: d.how, links: d.links, role: d.role, inferred: d.inferred });

const tipEl = $('tip'), insp = $('inspector');
const cardOf = { respiration: $('card-respiration'), excretion: $('card-excretion'), exoskeleton: $('card-body') };
let hovered = null, locked = null;

function glow(mesh, on) {
  if (!mesh?.material) return;
  const m = mesh.material;
  if (isOrgan(mesh)) { m.emissiveIntensity = on ? 1.5 : m.userData.baseGlow ?? 0.35; return; }
  if (!m.emissive) return;
  if (on) { m.userData.emis ??= m.emissive.getHex(); m.userData.emisI ??= m.emissiveIntensity; m.emissive.setHex(0xe5b96b); m.emissiveIntensity = 0.28; }
  else if (m.userData.emis !== undefined) { m.emissive.setHex(m.userData.emis); m.emissiveIntensity = m.userData.emisI; }
}
function syncGlow() {
  [...organMeshes, ...shellMeshes].forEach((m) => glow(m, m === hovered || m === locked));
}

let gameMode = false;
function setHover(mesh, ev) {
  if (mesh !== hovered) {
    hovered = mesh;
    syncGlow();
    if (!locked && !gameMode) { showInspector(mesh); highlightCard(mesh); }
  }
  renderer.domElement.classList.toggle('pointing', !!mesh);
  if (!mesh) { tipEl.style.display = 'none'; return; }
  const info = describe(mesh), sys = SYSTEMS[info.system] || SYSTEMS.other;
  if (gameMode) { tipEl.style.display = 'none'; return; }   // no names during "Find the organ"
  tipEl.innerHTML = `<b>${esc(info.label)}</b><span class="sys" style="color:${sys.color}"><i></i>${esc(sys.label)}</span>${locked ? '' : `<span class="tip-hint">${t('Click to lock the inspector card')}</span>`}`;
  tipEl.style.borderLeftColor = sys.color;
  tipEl.style.display = 'block';
  if (ev) {
    const pad = 14, w = tipEl.offsetWidth, h = tipEl.offsetHeight;   // keep the tooltip on screen
    let x = ev.clientX + pad, y = ev.clientY + pad;
    if (x + w > window.innerWidth - 8) x = ev.clientX - w - pad;
    if (y + h > window.innerHeight - 8) y = ev.clientY - h - pad;
    tipEl.style.left = Math.max(8, x) + 'px';
    tipEl.style.top = Math.max(8, y) + 'px';
  }
}
function setLocked(mesh) {
  locked = mesh;
  if (ready) writeHash();
  insp.classList.toggle('locked', !!mesh);
  $('insp-lock').setAttribute('aria-pressed', String(!!mesh));
  syncGlow();
  const key = mesh && isOrgan(mesh) ? infoKey(mesh.name) : null;
  $('organ-list').querySelectorAll('button').forEach((b) => b.classList.toggle('active', b.dataset.key === key));
  if (mesh) { showInspector(mesh); highlightCard(mesh); insp.classList.remove('collapsed'); $('insp-collapse').setAttribute('aria-expanded', 'true'); }
  else { highlightCard(hovered); if (hovered) showInspector(hovered); }
}
let shownMesh = null;   // the card keeps showing the last thing inspected, so you can move the cursor over to read it
function showInspector(mesh) {
  if (!mesh) return;                                  // keep the last item instead of blanking the card
  shownMesh = mesh;
  const info = describe(mesh), sys = SYSTEMS[info.system] || SYSTEMS.other;
  insp.classList.add('has-item');
  $('insp-sys').innerHTML = `<i class="sys-dot" style="color:${sys.color}"></i>${esc(sys.label)} · ${t(info.kind === 'organ' ? 'Organ' : 'Region')}`;
  $('insp-sys').style.color = sys.color;
  $('insp-title').textContent = info.label;
  $('insp-empty').hidden = true;
  $('insp-content').hidden = false;
  const name = SUBPHYLA[currentKey].name.split(' (')[0];
  $('insp-what').textContent = info.what || (info.note ? `${info.note}.` : `Part of the ${name} ${info.kind === 'organ' ? 'internal anatomy' : 'exoskeleton'}.`);
  $('insp-how').replaceChildren(...(info.how?.length ? info.how : [info.note || t('See the panel cards for how this system works.')]).map((s) => Object.assign(document.createElement('li'), { textContent: s })));
  $('insp-links').textContent = info.links || '—';
  $('insp-role').textContent = info.role || '—';
  $('insp-note').hidden = !info.inferred;
  $('insp-body').scrollTop = 0;
}
function resetInspector() {
  shownMesh = null;
  insp.classList.remove('has-item');
  $('insp-sys').textContent = t('Inspector'); $('insp-sys').style.color = '';
  $('insp-title').textContent = t('Hover the specimen');
  $('insp-empty').hidden = false;
  $('insp-content').hidden = true;
}
function highlightCard(mesh) {
  Object.values(cardOf).forEach((c) => c.classList.remove('hl'));
  $('card-internal').classList.remove('hl');
  if (!mesh) return;
  const s = describe(mesh).system;
  (cardOf[s] || (isOrgan(mesh) ? $('card-internal') : null))?.classList.add('hl');
}
$('insp-lock').addEventListener('click', () => setLocked(locked ? null : shownMesh));
$('insp-collapse').addEventListener('click', () => {
  const c = insp.classList.toggle('collapsed');
  $('insp-collapse').setAttribute('aria-expanded', String(!c));
});
let cardMode = store.get('cardMode', true);
function setCardMode(on) {
  cardMode = on;
  document.body.classList.toggle('card-mode-off', !on);
  $('insp-mode').setAttribute('aria-pressed', String(on));
  store.set('cardMode', on);
}
$('insp-mode').addEventListener('click', () => setCardMode(!cardMode));
setCardMode(cardMode);

// Picking: organs first while in X-ray, otherwise whatever surface is under the cursor
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function pickAt(clientX, clientY) {
  if (!ready) return null;
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const vis = (list) => list.filter((m) => m.visible);
  if (xrayShown <= XRAY_PICK_MAX) {
    const o = raycaster.intersectObjects(vis(organMeshes), false)[0];
    if (o) return o.object;
    return raycaster.intersectObjects(vis(shellMeshes), false)[0]?.object ?? null;
  }
  return raycaster.intersectObjects(vis([...shellMeshes, ...organMeshes]), false)[0]?.object ?? null;
}
let pendingMove = null;                                // raycast at most once per frame
renderer.domElement.addEventListener('pointermove', (ev) => {
  if (ev.pointerType === 'touch') return;
  if (ev.buttons) { if (hovered) setHover(null); return; }
  pendingMove = { x: ev.clientX, y: ev.clientY, ev };
});
renderer.domElement.addEventListener('pointerleave', (ev) => { if (ev.pointerType !== 'touch') { pendingMove = null; setHover(null); } });
// Click (or tap) locks the card on a structure; clicking empty space unlocks. Drags still orbit.
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (ev) => { downAt = { x: ev.clientX, y: ev.clientY, t: performance.now() }; });
renderer.domElement.addEventListener('pointerup', (ev) => {
  if (!downAt) return;
  const moved = Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y), quick = performance.now() - downAt.t < 450;
  downAt = null;
  if (moved > 5 || !quick) return;
  const hit = pickAt(ev.clientX, ev.clientY);
  if (gameMode) { guide.onClick(hit); return; }
  if (ev.pointerType === 'touch') setHover(hit, ev);
  setLocked(hit && hit !== locked ? hit : null);
});

// ---------------------------------------------------------------- view controls
$('reset-view').addEventListener('click', () => flyTo(currentView()));
let autoRotate = false;
function setAutoRotate(on) { autoRotate = on; controls.autoRotate = on; $('auto-rotate').setAttribute('aria-pressed', String(on)); }
$('auto-rotate').addEventListener('click', () => setAutoRotate(!autoRotate));
function setLabels(on) {
  pins.visible = on;
  container.classList.toggle('pins-off', !on);
  $('labels-toggle').setAttribute('aria-pressed', String(on));
  store.set('labels', on);
}
$('labels-toggle').addEventListener('click', () => setLabels(!pins.visible));
setLabels(store.get('labels', true));

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase();
  if (k === 'r') flyTo(currentView());
  else if (k === 'l') setLabels(!pins.visible);
  else if (k === 'a') setAutoRotate(!autoRotate);
  else if (k === 'x') toggleXray();
  else if (k === 'i') setCardMode(!cardMode);
  else if (k === 'escape') { if (!layersMenu.hidden) toggleLayers(false); else setLocked(null); }
});
function currentView() { return currentGroup.children[0]?.children[0]?.userData.view ?? DEFAULT_VIEW; }

// 6. TOP TABS (accessible tablist: arrow keys / Home / End, #hash deep link)
const tabsEl = $('tabs');
const keys = Object.keys(SUBPHYLA);
const tabBtns = keys.map((key) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tab';
  btn.id = `tab-${key}`;
  btn.setAttribute('role', 'tab');
  btn.setAttribute('aria-controls', 'info-panel');
  btn.textContent = key.charAt(0).toUpperCase() + key.slice(1);
  btn.addEventListener('click', () => selectTab(key));
  tabsEl.appendChild(btn);
  return btn;
});
function selectTab(key, focus = false, variant = null) {
  tabBtns.forEach((b, i) => {
    const on = keys[i] === key;
    b.setAttribute('aria-selected', on);
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
    if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  if (key === currentKey && variant === currentVariant) return;
  history.replaceState(null, '', `#${key}${variant ? '+' + variant : ''}`);
  resetInspector();
  loadSubphylum(key, variant);
}
function parseHash() {
  const [kv, part] = decodeURIComponent(location.hash.slice(1)).split('/');
  const [k, variant = null] = (kv || '').split('+');
  return { k, variant, part };
}
tabsEl.addEventListener('keydown', (e) => {
  const i = keys.indexOf(currentKey);
  const next = { ArrowRight: (i + 1) % keys.length, ArrowLeft: (i + keys.length - 1) % keys.length, Home: 0, End: keys.length - 1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  selectTab(keys[next], true);
});
window.addEventListener('hashchange', () => {
  const { k, variant, part } = parseHash();
  if (!keys.includes(k)) return;
  if (k !== currentKey || variant !== currentVariant) { pendingPart = part || null; selectTab(k, false, variant); }
  else if (part && ready) focusPart(part);
});

// Modals
$('compare-btn').addEventListener('click', initCompare($('compare-modal'), () => currentKey, (k) => selectTab(k)));
const openKey = (full) => { const [k, v = null] = String(full).split('+'); if (keys.includes(k)) selectTab(k, false, v); };   // 'crustacea+crab' etc.
$('quiz-btn').addEventListener('click', initQuiz($('quiz-modal'), openKey, () => (currentVariant ? `${currentKey}+${currentVariant}` : currentKey)));

// Guided tour + "Find the organ" game
function uniqueOrgans() {
  const seen = new Map();
  organMeshes.forEach((m) => { const k = infoKey(m.name); if (!seen.has(k)) seen.set(k, { key: k, label: describe(m).label, mesh: m }); });
  return [...seen.values()];
}
const guide = initGuide({
  key: () => (currentVariant ? `${currentKey}+${currentVariant}` : currentKey),
  organs: uniqueOrgans,
  setXray,
  focus: (part, fly) => { const m = focusPart(part); if (m && fly) aimAt(m); return m; },
  lock: (m) => setLocked(m),
  unlock: () => setLocked(null),
  home: () => flyTo(currentView()),
  keyOf: (m) => {
    const k = infoKey(m.name);
    return k.replace(/_(L|R)$/, '');
  },
  labelOf: (m) => describe(m).label,
  flash(m, ok) {
    const mat = m.material;
    if (!mat?.emissive) return;
    const hex = mat.emissive.getHex(), ei = mat.emissiveIntensity;
    mat.emissive.setHex(ok ? 0x3ddc84 : 0xff4d5e); mat.emissiveIntensity = 1.4;
    setTimeout(() => { mat.emissive.setHex(hex); mat.emissiveIntensity = ei; syncGlow(); }, 650);
  },
  setGameMode(on) {
    gameMode = on;
    container.classList.toggle('game-on', on);
    if (on) { setLabels(pins.visible); setHover(null); }
  },
  tr: (step) => step,
}, $('banner'));
$('tour-btn').addEventListener('click', () => guide.startTour());
document.addEventListener('arthro:model', () => {   // tours exist for the five main models only
  const has = !!TOURS[currentVariant ? `${currentKey}+${currentVariant}` : currentKey];
  $('tour-btn').disabled = !has;
  $('tour-btn').title = has ? '' : t('No guided tour for this animal yet');
});
$('game-btn').addEventListener('click', () => guide.startGame());
$('insp-link').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); $('insp-link').classList.add('copied'); setTimeout(() => $('insp-link').classList.remove('copied'), 1200); }
  catch { prompt('Copy this link:', location.href); }
});

// Resize & render loop
let vw = 1, vh = 1;
new ResizeObserver(() => {
  const w = container.clientWidth, h = container.clientHeight;
  if (!w || !h) return;
  vw = w; vh = h;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}).observe(container);

const ORIGIN = new THREE.Vector3();
function inspectorRect() {
  if (!cardMode || !pins.visible || insp.offsetParent === null) return null;
  const c = container.getBoundingClientRect(), r = insp.getBoundingClientRect();
  return { left: r.left - c.left, top: r.top - c.top, right: r.right - c.left, bottom: r.bottom - c.top };
}
let lastT = performance.now();
const frameHooks = [];          // per-frame callbacks from ui/extras.js (flow pulse, explode easing)
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  if (camGoal.active) {
    const k = 1 - Math.exp(-dt * 6);
    camera.position.lerp(camGoal.pos, k);
    controls.target.lerp(camGoal.target, k);
    if (camera.position.distanceTo(camGoal.pos) < 0.01) camGoal.active = false;
  }
  controls.update();
  if (Math.abs(xrayTarget - xrayShown) > 0.002) {
    xrayShown += (xrayTarget - xrayShown) * (1 - Math.exp(-dt * 14));   // frame-rate independent ease (~0.2s)
    applyOpacity(xrayShown);
  } else if (xrayShown !== xrayTarget) { xrayShown = xrayTarget; applyOpacity(xrayShown); }
  if (pendingMove) { const p = pendingMove; pendingMove = null; setHover(pickAt(p.x, p.y), p.ev); }
  for (const fn of frameHooks) fn(dt, now);
  renderer.render(scene, camera);
  pins.update(camera, vw, vh, ORIGIN, xrayShown, XRAY_PICK_MAX, inspectorRect());
}

// New features (Index, flow animations, explode, life cycle, size, badges, worksheet, 3D compare): ui/extras.js.
// They only use this small API, so the core viewer keeps working if one of them fails.
try {
  initExtras({
    THREE, scene, camera, renderer, container, controls,
    fullKey: () => (currentVariant ? `${currentKey}+${currentVariant}` : currentKey),
    subKey: () => currentKey,
    model: () => currentGroup.children[0]?.children[0] || null,
    organs: () => organMeshes, shells: () => shellMeshes,
    systemOf: (m) => describe(m).system, labelOf: (m) => describe(m).label,
    ready: () => ready,
    setXray, getXray: () => xrayTarget, setLayer, layerState, resetLayers,
    flyTo, currentView, open: openKey, pinItems: () => pins.items,
    makeModel, onFrame: (fn) => frameHooks.push(fn),
    startTour: () => guide.startTour(), startGame: () => guide.startGame(),
    openQuizFor: (full) => { $('quiz-btn').dispatchEvent(new CustomEvent('click', { detail: { scope: full } })); },
  });
} catch (err) { console.error('Extra features failed to start; the core viewer still works.', err); }

const startHash = parseHash();
pendingPart = keys.includes(startHash.k) ? startHash.part || null : null;
selectTab(keys.includes(startHash.k) ? startHash.k : keys[0], false, keys.includes(startHash.k) ? startHash.variant : null);
animate();
