// 3D side-by-side compare: two live views in a dialog, each with its own renderer, created on open and
// disposed on close (so the main viewer is untouched). A system filter shows the same organ system in both.
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ANIMALS, ANIMAL } from '../data/animals.js';
import { SUBPHYLA, SYSTEMS } from '../data/subphyla.js';
import { ORGANS, infoKey } from '../data/anatomy-info.js';
import { t, isAr } from './i18n.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const L = (o, f) => (isAr && o[f + 'Ar']) || o[f];
const MODES = [['outside', 'Outside'], ['respiration', 'Breathing'], ['digestive', 'Digestion'], ['circulatory', 'Blood'], ['excretion', 'Waste'], ['nervous', 'Nerves']];

export function initCompare3D(api, onCompared) {
  const { THREE } = api;
  const dlg = document.createElement('dialog');
  dlg.id = 'cmp3d-modal'; dlg.className = 'modal glass cmp3d-modal';
  const options = (sel) => Object.keys(SUBPHYLA).map((sub) => `<optgroup label="${esc(SUBPHYLA[sub].name.split(' (')[0])}">${
    ANIMALS.filter((a) => a.key.split('+')[0] === sub).map((a) => `<option value="${a.key}" ${a.key === sel ? 'selected' : ''}>${esc(L(a, 'name'))}</option>`).join('')}</optgroup>`).join('');
  dlg.innerHTML = `<header class="modal-head"><h2>${t('Compare in 3D')}</h2>
      <div class="cmp-modes" role="group">${MODES.map(([k, n], i) => `<button type="button" class="seg ${i ? '' : 'on'}" data-mode="${k}">${k === 'outside' ? '' : `<i class="sys-dot" style="color:${SYSTEMS[k].color}"></i>`}${t(n)}</button>`).join('')}</div>
      <label class="cmp-link"><input type="checkbox" id="cmp-link" checked/> ${t('Turn together')}</label>
      <button type="button" class="icon-btn sm" data-close title="${t('Close (Esc)')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none"/></svg></button></header>
    <div class="cmp-panes">${[0, 1].map((i) => `<div class="cmp-pane" data-i="${i}"><select class="cmp-select" data-i="${i}" aria-label="${t('Animal')} ${i + 1}"></select>
      <div class="cmp-view"><span class="cmp-load">${t('Loading')}…</span></div><div class="cmp-info"></div></div>`).join('')}</div>
    <p class="modal-foot">${t('Drag to rotate, scroll to zoom. Pick a system to see the same organs in both animals.')}</p>`;
  document.body.appendChild(dlg);

  let panes = [], mode = 'outside', raf = 0, leader = 0;

  function makePane(i) {
    const host = dlg.querySelector(`.cmp-pane[data-i="${i}"] .cmp-view`);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xdfe8f5, 0x1a1f26, 0.85), new THREE.AmbientLight(0xffffff, 0.35));
    const d = new THREE.DirectionalLight(0xffffff, 1.9); d.position.set(5, 8, 5); scene.add(d);
    const r = new THREE.DirectionalLight(0x9cc4ff, 1.1); r.position.set(-5, 3, -5); scene.add(r);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.minDistance = 1.5; controls.maxDistance = 14;
    controls.addEventListener('start', () => { leader = i; });
    return { i, host, renderer, scene, camera, controls, holder: null, key: null, load: 0 };
  }

  function systemOf(mesh, key) {
    const k = infoKey(mesh.name);
    return ORGANS[key.split('+')[0]]?.[k]?.system || mesh.userData.info?.system || 'other';
  }

  async function setAnimal(p, key) {
    const my = ++p.load;
    p.key = key;
    p.host.querySelector('.cmp-load')?.remove();
    const loading = document.createElement('span'); loading.className = 'cmp-load'; loading.textContent = `${t('Loading')}…`;
    p.host.appendChild(loading);
    const [k, v] = key.split('+');
    let model;
    try { model = await api.makeModel(k, v || null); } catch (err) { console.error(err); loading.textContent = t('Could not load this model.'); return; }
    if (my !== p.load || !dlg.open) { dispose(model); return; }
    loading.remove();
    if (p.holder) { p.scene.remove(p.holder); dispose(p.holder); }
    // centre + scale like the main viewer
    model.updateMatrixWorld(true);
    const box = new THREE.Box3();
    model.traverse((o) => { if (o.isMesh && !o.userData.noFrame) box.expandByObject(o, false); });
    const size = box.getSize(new THREE.Vector3()).length(), c = box.getCenter(new THREE.Vector3());
    model.position.sub(c);
    const holder = new THREE.Group(); holder.add(model);
    holder.scale.setScalar((3.2 / (size || 1)) * (model.userData.zoom ?? 1));
    model.traverse((o) => {
      if (!o.isMesh || !o.material) return;
      o.material = o.material.clone();
      o.userData.organ = o.name.startsWith('Organ_');
      o.userData.sys = o.userData.organ ? systemOf(o, key) : 'exoskeleton';
      o.userData.baseOp = o.material.userData.baseOpacity ?? 1;
    });
    p.holder = holder;
    p.scene.add(holder);
    const view = model.userData.view ?? [3, 2.5, 4];
    p.camera.position.set(...view); p.controls.target.set(0, 0, 0); p.controls.update();
    applyMode(p);
    const a = ANIMAL[key];
    dlg.querySelector(`.cmp-pane[data-i="${p.i}"] .cmp-info`).innerHTML = a ? `<b>${esc(L(a, 'name'))}</b> · ${a.mm >= 100 ? `${a.mm / 10} ${t('cm')}` : `${a.mm} ${t('mm')}`}<br><small>${esc(SUBPHYLA[k].compare.respiration)} · ${esc(SUBPHYLA[k].compare.excretion)}</small>` : '';
    if (panes.every((q) => q.holder)) onCompared?.();
  }

  function applyMode(p) {
    if (!p.holder) return;
    let any = false;
    p.holder.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (mode === 'outside') { o.visible = true; m.opacity = o.userData.baseOp; m.transparent = m.opacity < 1; m.depthWrite = !m.transparent; }
      else if (o.userData.organ) { o.visible = o.userData.sys === mode; any ||= o.visible; m.transparent = false; m.opacity = 1; m.depthWrite = true; }
      else { o.visible = true; m.transparent = true; m.opacity = 0.12 * o.userData.baseOp; m.depthWrite = false; }
      m.needsUpdate = true;
    });
    const info = dlg.querySelector(`.cmp-pane[data-i="${p.i}"] .cmp-none`);
    if (mode !== 'outside' && !any) {
      if (!info) { const n = document.createElement('p'); n.className = 'cmp-none'; n.textContent = t('No separate organ for this system in this model.'); p.host.appendChild(n); }
    } else info?.remove();
  }

  function dispose(root) {
    root.traverse((o) => { if (!o.isMesh) return; o.geometry?.dispose(); [].concat(o.material).forEach((m) => m?.dispose()); });
  }

  function loop() {
    raf = requestAnimationFrame(loop);
    const link = dlg.querySelector('#cmp-link').checked;
    panes.forEach((p) => p.controls.update());
    if (link && panes.length === 2) {          // the pane last touched leads; the other copies its view
      const a = panes[leader], b = panes[1 - leader];
      b.camera.position.copy(a.camera.position); b.controls.target.copy(a.controls.target); b.camera.lookAt(b.controls.target);
    }
    for (const p of panes) {
      const w = p.host.clientWidth, h = p.host.clientHeight;
      if (!w || !h) continue;
      if (p.renderer.domElement.width !== Math.floor(w * p.renderer.getPixelRatio())) { p.renderer.setSize(w, h, false); p.camera.aspect = w / h; p.camera.updateProjectionMatrix(); }
      p.renderer.render(p.scene, p.camera);
    }
  }

  function close() {
    cancelAnimationFrame(raf);
    panes.forEach((p) => {
      if (p.holder) dispose(p.holder);
      p.controls.dispose();
      p.renderer.dispose();
      p.renderer.forceContextLoss?.();
      p.renderer.domElement.remove();
    });
    panes = [];
  }

  dlg.addEventListener('close', close);
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-close]')) return dlg.close();
    const m = e.target.closest('[data-mode]');
    if (m) { mode = m.dataset.mode; dlg.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b === m)); panes.forEach(applyMode); }
  });
  dlg.addEventListener('change', (e) => {
    const s = e.target.closest('.cmp-select'); if (!s) return;
    const p = panes[+s.dataset.i]; if (p) setAnimal(p, s.value);
  });

  function open(a, b) {
    const cur = api.fullKey();
    a = a || cur;
    if (!b || b === a) {   // pick a contrasting animal from another subphylum
      const pref = { hexapoda: 'chelicerata', chelicerata: 'hexapoda', crustacea: 'hexapoda', myriapoda: 'hexapoda', trilobitomorpha: 'crustacea' };
      b = pref[a.split('+')[0]] || 'chelicerata';
    }
    if (dlg.open) close();
    dlg.querySelectorAll('.cmp-select').forEach((s, i) => { s.innerHTML = options(i ? b : a); });
    mode = 'outside';
    dlg.querySelectorAll('[data-mode]').forEach((x) => x.classList.toggle('on', x.dataset.mode === 'outside'));
    dlg.showModal();
    panes = [makePane(0), makePane(1)];
    setAnimal(panes[0], a); setAnimal(panes[1], b);
    leader = 0;
    loop();
  }
  return { open };
}
