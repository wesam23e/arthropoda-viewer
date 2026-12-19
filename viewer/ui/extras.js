// Extra features, kept apart from the core viewer: they only talk to it through the `api` object built in viewer.js.
//  - Index: every animal as a card grid, and a full fact card per animal
//  - Flow animations: a glowing pulse runs through one organ system (air, food, blood, waste, signals)
//  - Explode view: shell parts slide apart to show what is inside
//  - Size & life-cycle card in the side panel
//  - Explorer badges (saved per browser) with toasts
//  - Printable worksheet
//  - 3D side-by-side compare (ui/compare3d.js)
import { ANIMALS, ANIMAL, BADGES, FLOWS } from '../data/animals.js';
import { SUBPHYLA, SYSTEMS } from '../data/subphyla.js';
import { TOURS } from '../data/tours.js';
import { QUIZ } from '../data/quiz.js';
import { t, isAr } from './i18n.js';
import { initCompare3D } from './compare3d.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const L = (o, f) => (isAr && o[f + 'Ar']) || o[f];
const $ = (id) => document.getElementById(id);
const thumb = (key) => `./thumbs/${key.replace('+', '_')}.jpg`;
const subOf = (key) => key.split('+')[0];
const GROUPS = [['all', 'All'], ['hexapoda', 'Insects'], ['chelicerata', 'Chelicerates'], ['crustacea', 'Crustaceans'], ['myriapoda', 'Myriapods'], ['trilobitomorpha', 'Fossils']];

// Breathing / waste lines where an animal differs from its subphylum's general answer
const OVERRIDE = {
  'chelicerata+scorpion': { breathe: ['Four pairs of book lungs', 'أربعة أزواج من الرئات الكتابية'] },
  'chelicerata+tick': { breathe: ['Tracheae, opening at spiracular plates', 'قصبات تفتح عند الصفائح التنفسية'] },
  'chelicerata+mite': { breathe: ['Tracheae, opening at the stigmata', 'قصبات تفتح عند فتحات التنفس'] },
  'chelicerata+limulus': { breathe: ['Book gills', 'خياشيم كتابية'], waste: ['Coxal glands', 'الغدد الحرقفية'] },
  'crustacea+barnacle': { breathe: ['Through the mantle and cirri (no gills, no heart)', 'عبر الرداء والأرجل الريشية (بلا خياشيم ولا قلب)'], waste: ['Maxillary glands', 'الغدد الفكية'] },
  'crustacea+woodlouse': { breathe: ['Air-filled "lungs" (pseudotracheae) in the pleopods', 'رئات كاذبة مملوءة بالهواء في أرجل البطن'], waste: ['Maxillary glands, plus ammonia gas', 'الغدد الفكية، مع غاز الأمونيا'] },
};
function breathe(key) { const o = OVERRIDE[key]?.breathe; return o ? o[isAr ? 1 : 0] : SUBPHYLA[subOf(key)].compare.respiration; }
function waste(key) { const o = OVERRIDE[key]?.waste; return o ? o[isAr ? 1 : 0] : SUBPHYLA[subOf(key)].compare.excretion; }
function pinLabels(key) {
  const [k, v] = key.split('+'), d = SUBPHYLA[k];
  return (v ? d.variantPins?.[v] : d.pins || []).map((p) => p.label);
}
function fmtSize(mm) {
  if (mm >= 100) return `${+(mm / 10).toFixed(0)} ${t('cm')}`;
  return `${mm < 10 ? mm : Math.round(mm)} ${t('mm')}`;
}

// ---------------------------------------------------------------- small helpers: toast, svg icons
function toast(html) {
  let el = $('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  const item = document.createElement('div');
  item.className = 'toast-item glass';
  item.innerHTML = html;
  el.appendChild(item);
  setTimeout(() => item.classList.add('out'), 3200);
  setTimeout(() => item.remove(), 3700);
}
const ICON = {
  egg: '<ellipse cx="14" cy="22" rx="6" ry="8"/><ellipse cx="26" cy="20" rx="6" ry="8"/><ellipse cx="20" cy="30" rx="6" ry="7"/>',
  larva: '<circle cx="8" cy="24" r="4.5"/><circle cx="15" cy="21" r="5"/><circle cx="22" cy="20" r="5"/><circle cx="29" cy="21" r="5"/><circle cx="34" cy="25" r="3.8"/><path d="M8 29v3M15 26v4M22 25v4M29 26v4"/>',
  pupa: '<path d="M20 5c6 3 7 11 6 19-1 7-3 11-6 12-3-1-5-5-6-12-1-8 0-16 6-19z"/><path d="M15 15h10M14.5 21h11M15 27h10M20 1v4"/>',
  nymph: '<ellipse cx="20" cy="22" rx="5" ry="8"/><circle cx="20" cy="12" r="3.5"/><path d="M15 18l-6-3M15 22l-7 1M15 26l-6 4M25 18l6-3M25 22l7 1M25 26l6 4M18 9l-3-5M22 9l3-5"/>',
  adult: '<ellipse cx="20" cy="23" rx="5.5" ry="9"/><circle cx="20" cy="11.5" r="3.6"/><path d="M14.5 19c-8-6-12 2-10 6 2 3 7 0 10-2M25.5 19c8-6 12 2 10 6-2 3-7 0-10-2M15 27l-5 5M25 27l5 5M18 8l-3-5M22 8l3-5"/>',
  sac: '<circle cx="20" cy="21" r="12"/><path d="M8 21h24M20 9v24M11.5 12.5l17 17M28.5 12.5l-17 17"/>',
  back: '<ellipse cx="20" cy="27" rx="13" ry="7"/><circle cx="12" cy="19" r="2.4"/><circle cx="18" cy="17" r="2.4"/><circle cx="24" cy="17" r="2.4"/><circle cx="29" cy="20" r="2.4"/><path d="M8 30l-5 4M32 30l5 4"/>',
  nauplius: '<path d="M20 9c7 0 9 8 7 14-2 5-5 8-7 8s-5-3-7-8c-2-6 0-14 7-14z"/><path d="M14 15L4 9M14 20L3 21M15 25l-8 7M26 15l10-6M26 20l11 1M25 25l8 7"/><circle cx="20" cy="14" r="1.6"/>',
  zoea: '<circle cx="20" cy="20" r="7"/><path d="M20 13V2M20 27l-2 10M13 22l-9 3M27 22l9 3M26 17l6-6"/><circle cx="23" cy="18" r="1.8"/>',
  cyprid: '<path d="M8 22c0-8 6-12 12-12s12 4 12 12-6 9-12 9-12-1-12-9z"/><path d="M20 10v21M10 30l-3 4M30 30l3 4"/>',
  manca: '<ellipse cx="20" cy="21" rx="8" ry="12"/><path d="M12.5 15h15M12 19h16M12 23h16M12.5 27h15M14 31h12M16 9l-4-5M24 9l4-5"/>',
  protaspis: '<circle cx="20" cy="21" r="11"/><path d="M20 10v22M13 14c3 2 3 12 0 14M27 14c-3 2-3 12 0 14"/>',
  arach: '<ellipse cx="20" cy="15" rx="4.5" ry="4"/><ellipse cx="20" cy="26" rx="6" ry="7"/><path d="M16 13l-8-6-3 6M16 15l-9-1-3 5M16 17l-8 5-2 6M17 19l-6 8-1 6M24 13l8-6 3 6M24 15l9-1 3 5M24 17l8 5 2 6M23 19l6 8 1 6"/>',
  crust: '<ellipse cx="20" cy="22" rx="10" ry="7"/><path d="M13 17l-5-7M27 17l5-7M6 8a3 3 0 105 2M34 8a3 3 0 11-5 2M11 25l-6 5M11 22l-7 1M29 25l6 5M29 22l7 1M17 15l-1-5M23 15l1-5"/>',
  myria: '<circle cx="7" cy="20" r="3"/><circle cx="13" cy="20" r="3"/><circle cx="19" cy="20" r="3"/><circle cx="25" cy="20" r="3"/><circle cx="31" cy="20" r="3"/><path d="M7 23v5M13 23v5M19 23v5M25 23v5M31 23v5M7 17v-5M13 17v-5M19 17v-5M25 17v-5M31 17v-5M34 18l4-4M34 22l4 4"/>',
  trilo: '<path d="M20 6c8 0 13 4 13 9-2 0-3 1-3 3v12c0 3-4 5-10 5s-10-2-10-5V18c0-2-1-3-3-3 0-5 5-9 13-9z"/><path d="M16 15v19M24 15v19M10 20h20M10 24h20M10 28h20"/>',
};
const ADULT = { hexapoda: 'adult', chelicerata: 'arach', crustacea: 'crust', myriapoda: 'myria', trilobitomorpha: 'trilo' };
/** Icon for a life-cycle stage; adults (and non-insect young) are drawn as their own body plan. */
function stageIcon(kind, key) {
  const sub = key.split('+')[0];
  if (key === 'crustacea+barnacle' && kind === 'adult') return '<path d="M8 34l5-18h14l5 18z"/><path d="M14 22h12M12 28h16M20 16c-2-6-6-9-10-10M20 16c0-6 2-10 6-12M20 16c3-5 8-7 12-6"/>';
  if (kind === 'adult' || (kind === 'nymph' && sub !== 'hexapoda')) return ICON[ADULT[sub]] || ICON.adult;
  return ICON[kind] || ICON.adult;
}

// ---------------------------------------------------------------- real-size bar
function sizeSVG(a) {
  const mm = a.mm;
  const ref = mm < 3 ? { mm: 2, n: 'a pinhead' } : mm <= 40 ? { mm: 24, n: 'a coin' } : mm <= 150 ? { mm: 86, n: 'a bank card' } : { mm: 180, n: 'an adult hand' };
  const k = 170 / Math.max(mm, ref.mm);              // both bars share one scale
  const bar = (y, len, cls, text) => {
    const w = Math.max(4, len * k), inside = w > 120;
    return `<rect x="4" y="${y}" width="${w}" height="16" rx="8" class="${cls}"/>
      <text x="${inside ? w - 4 : w + 10}" y="${y + 12}" class="lbl ${inside ? 'in' : ''}" text-anchor="${inside ? 'end' : 'start'}">${text}</text>`;
  };
  return `<svg class="size-svg" viewBox="0 0 280 64" role="img" aria-label="${esc(L(a, 'name'))} ${fmtSize(mm)}">
    ${bar(6, mm, 'animal', `${esc(L(a, 'name'))} · ${fmtSize(mm)}`)}
    ${bar(36, ref.mm, 'ref', `${esc(t(ref.n))} · ${fmtSize(ref.mm)}`)}
  </svg>`;
}

// ---------------------------------------------------------------- life cycle widget (used in the panel and in Index cards)
function lifeWidget(root, a, onDone) {
  const st = a.life.stages;
  let i = 0;
  const seen = new Set([0]);
  const n = st.length, R = 66, cx = 130, cy = 92;
  const pos = st.map((_, k) => { const ang = -Math.PI / 2 + (k / n) * Math.PI * 2; return [cx + Math.cos(ang) * R, cy + Math.sin(ang) * R]; });
  function draw() {
    const arrows = pos.map((p, k) => {
      const q = pos[(k + 1) % n];
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const out = [m[0] + (m[0] - cx) * 0.18, m[1] + (m[1] - cy) * 0.18];
      return `<path d="M${p[0]},${p[1]} Q${out[0]},${out[1]} ${q[0]},${q[1]}" class="lc-arc" marker-end="url(#lc-arrow)"/>`;
    }).join('');
    const nodes = pos.map((p, k) => `<g class="lc-node ${k === i ? 'on' : ''} ${seen.has(k) ? 'seen' : ''}" data-k="${k}" transform="translate(${p[0] - 22},${p[1] - 22})" tabindex="0" role="button" aria-label="${esc(st[k][isAr ? 2 : 1])}">
      <circle cx="22" cy="22" r="22"/><g transform="translate(2,2)">${stageIcon(st[k][0], a.key)}</g></g>`).join('');
    const s = st[i];
    root.innerHTML = `<p class="lc-type">${esc(L(a.life, 'type'))}</p>
      <svg class="lc-svg" viewBox="0 0 260 184"><defs><marker id="lc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" fill="currentColor"/></marker></defs>${arrows}${nodes}</svg>
      <div class="lc-info"><b>${i + 1}. ${esc(s[isAr ? 2 : 1])}</b><p>${esc(s[isAr ? 4 : 3])}</p></div>
      <div class="lc-nav"><button type="button" class="bn-btn" data-lc="-1">${t('Back')}</button><span>${i + 1} / ${n}</span><button type="button" class="bn-btn primary" data-lc="1">${t('Next')}</button></div>`;
  }
  function go(k) { i = (k + n) % n; seen.add(i); draw(); if (seen.size === n) onDone?.(); }
  root.onclick = (e) => {
    const nd = e.target.closest('.lc-node'); if (nd) return go(+nd.dataset.k);
    const b = e.target.closest('[data-lc]'); if (b) go(i + +b.dataset.lc);
  };
  root.onkeydown = (e) => { const nd = e.target.closest('.lc-node'); if (nd && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(+nd.dataset.k); } };
  draw();
}

export function initExtras(api) {
  const { THREE } = api;

  // ================================================================ progress + badges
  const PKEY = 'arthro.progress';
  const blank = { seen: [], tours: [], flows: [], lives: [], perfect: false, timedBest: 0, quiz80: false, compared: false, printed: false };
  const fresh = () => JSON.parse(JSON.stringify(blank));
  let P;
  try { P = { ...fresh(), ...JSON.parse(localStorage.getItem(PKEY) || '{}') }; } catch { P = fresh(); }
  const earned = new Set(BADGES.filter((b) => b.test(P)).map((b) => b.id));
  function save() {
    try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch { /* private mode: progress lasts for this visit only */ }
    for (const b of BADGES) if (!earned.has(b.id) && b.test(P)) { earned.add(b.id); toast(`<span class="t-ic">${b.icon}</span><span><b>${t('Badge earned!')}</b> ${esc(L(b, 'name'))}</span>`); }
    badgeBtn.querySelector('b').textContent = `${earned.size}/${BADGES.length}`;
  }
  const addTo = (list, v) => { if (!P[list].includes(v)) { P[list].push(v); save(); } };
  const progress = {
    set: (k, v) => { if (P[k] !== v) { P[k] = v; save(); } },
    add: addTo,
  };

  // ================================================================ top bar buttons: Index + Badges
  const end = document.querySelector('.topbar-end');
  const idxBtn = document.createElement('button');
  idxBtn.type = 'button'; idxBtn.className = 'top-btn'; idxBtn.id = 'index-btn'; idxBtn.title = t('All animals (Index)');
  idxBtn.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="3" width="5.5" height="5.5" rx="1.2"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1.2"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1.2"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.2"/></svg><span>${t('Index')}</span>`;
  const badgeBtn = document.createElement('button');
  badgeBtn.type = 'button'; badgeBtn.className = 'top-btn'; badgeBtn.id = 'badges-btn'; badgeBtn.title = t('Explorer badges');
  badgeBtn.innerHTML = `<span aria-hidden="true">🏆</span><b>${earned.size}/${BADGES.length}</b>`;
  end.prepend(idxBtn, badgeBtn);

  // ================================================================ Index dialog
  const idx = document.createElement('dialog');
  idx.id = 'index-modal'; idx.className = 'modal glass index-modal';
  idx.setAttribute('aria-labelledby', 'index-title');
  idx.innerHTML = `<header class="modal-head"><h2 id="index-title">${t('Animal Index')}</h2>
      <input type="search" id="idx-search" class="idx-search" placeholder="${t('Search animals…')}" aria-label="${t('Search animals…')}"/>
      <button type="button" class="icon-btn sm" data-close title="${t('Close (Esc)')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none"/></svg></button></header>
    <div class="idx-filters" role="group">${GROUPS.map(([k, n], i) => `<button type="button" class="seg ${i ? '' : 'on'}" data-g="${k}">${t(n)}</button>`).join('')}
      <button type="button" class="seg dice" data-random title="${t('Surprise me')}">🎲 ${t('Surprise me')}</button></div>
    <div class="idx-grid" id="idx-grid"></div>
    <div class="idx-card" id="idx-card" hidden></div>`;
  document.body.appendChild(idx);
  let group = 'all';
  function renderGrid() {
    const q = $('idx-search').value.trim().toLowerCase();
    const list = ANIMALS.filter((a) => (group === 'all' || subOf(a.key) === group)
      && (!q || [a.name, a.nameAr, a.sci, a.sciAr].some((s) => s.toLowerCase().includes(q))));
    $('idx-grid').innerHTML = list.map((a) => `<button type="button" class="idx-tile" data-key="${a.key}">
        <span class="idx-img"><img src="${thumb(a.key)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"/>${P.seen.includes(a.key) ? `<i class="seen" title="${t('Visited')}">✓</i>` : ''}</span>
        <b>${esc(L(a, 'name'))}</b><small>${esc(L(a, 'sci'))}</small>
        <span class="idx-meta"><em>${esc(SUBPHYLA[subOf(a.key)].name.split(' (')[0])}</em><em>${fmtSize(a.mm)}</em></span></button>`).join('')
      || `<p class="hint">${t('No animal matches that search.')}</p>`;
  }
  function showCard(key) {
    const a = ANIMAL[key];
    const sub = SUBPHYLA[subOf(key)];
    const hasTour = !!TOURS[key];
    const nQ = QUIZ.filter((q) => q.key === key).length;
    $('idx-grid').hidden = true; idx.querySelector('.idx-filters').hidden = true; $('idx-search').hidden = true;
    const c = $('idx-card');
    c.hidden = false;
    c.innerHTML = `<button type="button" class="bn-btn idx-back" data-back>← ${t('All animals')}</button>
      <div class="idx-hero"><img src="${thumb(key)}" alt="" onerror="this.style.visibility='hidden'"/>
        <div><h3>${esc(L(a, 'name'))}</h3><p class="sci">${esc(L(a, 'sci'))}</p>
        <div class="tags"><span class="tag">${esc(sub.name.split(' (')[0])}</span><span class="tag">${esc(sub.taxon.replace(/^[^:]*:\s*/, ''))}</span></div>
        <div class="idx-actions">
          <button type="button" class="btn primary" data-open>${t('Open in 3D')}</button>
          ${hasTour ? `<button type="button" class="btn" data-tour>${t('Guided Tour')}</button>` : ''}
          ${nQ ? `<button type="button" class="btn" data-quiz>${t('Quiz')} (${nQ})</button>` : ''}
          <button type="button" class="btn" data-cmp>${t('Compare in 3D')}</button>
        </div></div></div>
      <div class="idx-facts">
        <section><h4>${t('Real size')}</h4>${sizeSVG(a)}<p class="hint">${esc(L(a, 'sizeNote'))}</p></section>
        <section><h4>${t('Where it lives')}</h4><p>${esc(L(a, 'habitat'))}</p><h4>${t('What it eats')}</h4><p>${esc(L(a, 'diet'))}</p></section>
        <section><h4>${t('How it breathes')}</h4><p>${esc(breathe(key))}</p><h4>${t('Waste removal')}</h4><p>${esc(waste(key))}</p></section>
        <section><h4>${t('Key parts')}</h4><div class="tags">${pinLabels(key).map((l) => `<span class="tag">${esc(l)}</span>`).join('')}</div></section>
        <section class="wide"><h4>${t('Life cycle')}</h4><div class="lc" id="idx-life"></div></section>
        <section class="wide fact"><h4>💡 ${t('Did you know?')}</h4><p>${esc(L(a, 'fact'))}</p></section>
      </div>`;
    lifeWidget($('idx-life'), a, () => addTo('lives', key));
    c.dataset.key = key;
    c.scrollTop = 0;
  }
  function backToGrid() {
    $('idx-card').hidden = true; $('idx-grid').hidden = false; idx.querySelector('.idx-filters').hidden = false; $('idx-search').hidden = false;
    renderGrid();
  }
  idx.addEventListener('click', (e) => {
    if (e.target === idx || e.target.closest('[data-close]')) return idx.close();
    const g = e.target.closest('[data-g]');
    if (g) { group = g.dataset.g; idx.querySelectorAll('[data-g]').forEach((b) => b.classList.toggle('on', b === g)); return renderGrid(); }
    if (e.target.closest('[data-random]')) return showCard(ANIMALS[Math.floor(Math.random() * ANIMALS.length)].key);
    const tile = e.target.closest('.idx-tile'); if (tile) return showCard(tile.dataset.key);
    if (e.target.closest('[data-back]')) return backToGrid();
    const key = $('idx-card').dataset.key;
    if (e.target.closest('[data-open]')) { idx.close(); api.open(key); return; }
    if (e.target.closest('[data-tour]')) { idx.close(); openThen(key, () => api.startTour()); return; }
    if (e.target.closest('[data-quiz]')) { idx.close(); openThen(key, () => api.openQuizFor(key)); return; }
    if (e.target.closest('[data-cmp]')) { idx.close(); cmp3d.open(api.fullKey() !== key ? api.fullKey() : null, key); }
  });
  $('idx-search').addEventListener('input', renderGrid);
  idxBtn.addEventListener('click', () => { backToGrid(); idx.showModal(); });
  /** Open an animal, then run fn once its model is on screen. */
  function openThen(key, fn) {
    if (api.fullKey() === key && api.ready()) return fn();
    document.addEventListener('arthro:model', () => setTimeout(fn, 300), { once: true });
    api.open(key);
  }

  // ================================================================ Badges dialog
  const bd = document.createElement('dialog');
  bd.id = 'badges-modal'; bd.className = 'modal glass badges-modal';
  document.body.appendChild(bd);
  function renderBadges() {
    bd.innerHTML = `<header class="modal-head"><h2>${t('Explorer badges')}</h2><span class="quiz-progress">${earned.size} / ${BADGES.length}</span>
      <button type="button" class="icon-btn sm" data-close title="${t('Close (Esc)')}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none"/></svg></button></header>
      <div class="badge-grid">${BADGES.map((b) => `<div class="badge ${earned.has(b.id) ? 'got' : ''}"><span class="b-ic">${b.icon}</span><b>${esc(L(b, 'name'))}</b><small>${esc(L(b, 'desc'))}</small></div>`).join('')}</div>
      <h4 class="bd-sub">${t('Animals visited')} · ${P.seen.length}/${ANIMALS.length}</h4>
      <div class="visit-row">${ANIMALS.map((a) => `<button type="button" class="visit ${P.seen.includes(a.key) ? 'got' : ''}" data-key="${a.key}" title="${esc(L(a, 'name'))}"><img src="${thumb(a.key)}" alt="" onerror="this.style.visibility='hidden'"/><span>${esc(L(a, 'name'))}</span></button>`).join('')}</div>
      <p class="modal-foot">${t('Progress is saved in this browser only.')} <button type="button" class="linkish" data-reset>${t('Reset progress')}</button></p>`;
  }
  bd.addEventListener('click', (e) => {
    if (e.target === bd || e.target.closest('[data-close]')) return bd.close();
    const v = e.target.closest('.visit'); if (v) { bd.close(); api.open(v.dataset.key); return; }
    if (e.target.closest('[data-reset]') && confirm(t('Reset all badges and progress?'))) {
      P = fresh(); earned.clear(); save(); renderBadges();
    }
  });
  badgeBtn.addEventListener('click', () => { renderBadges(); bd.showModal(); });

  // ================================================================ control-bar buttons: Flow, Explode, Worksheet
  const bar = $('controls');
  const flowWrap = document.createElement('div');
  flowWrap.className = 'pop-wrap';
  flowWrap.innerHTML = `<button type="button" class="icon-btn" id="flow-btn" aria-expanded="false" aria-controls="flow-menu" title="${t('Flow animation: watch air, food or blood move')}">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7c3-3 5 3 8 0s5 3 8 0M2 13c3-3 5 3 8 0s5 3 8 0" fill="none"/></svg><span>${t('Flow')}</span></button>
    <div class="popover" id="flow-menu" hidden></div>`;
  const explodeBtn = document.createElement('button');
  explodeBtn.type = 'button'; explodeBtn.className = 'icon-btn'; explodeBtn.id = 'explode-btn'; explodeBtn.setAttribute('aria-pressed', 'false');
  explodeBtn.title = t('Explode view: pull the shell parts apart (E)');
  explodeBtn.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7.5" y="7.5" width="5" height="5" rx="1" fill="none"/><path d="M4 4l2 2M16 4l-2 2M4 16l2-2M16 16l-2-2M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3" fill="none"/></svg><span>${t('Explode')}</span>`;
  const sheetBtn = document.createElement('button');
  sheetBtn.type = 'button'; sheetBtn.className = 'icon-btn'; sheetBtn.id = 'sheet-btn';
  sheetBtn.title = t('Printable worksheet for this animal');
  sheetBtn.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8V3h10v5M5 14H3V8h14v6h-2" fill="none"/><rect x="5" y="12" width="10" height="5" fill="none"/></svg><span>${t('Worksheet')}</span>`;
  const sep = document.createElement('span'); sep.className = 'ctl-sep'; sep.setAttribute('aria-hidden', 'true');
  bar.append(sep, flowWrap, explodeBtn, sheetBtn);
  new ResizeObserver(() => api.container.style.setProperty('--ctl-h', `${bar.offsetHeight}px`)).observe(bar);

  // ---------------------------------------------------------------- flow animation
  const flowMenu = $('flow-menu'), flowBtn = $('flow-btn');
  const caption = document.createElement('div');
  caption.id = 'flow-caption'; caption.className = 'glass'; caption.hidden = true;
  api.container.appendChild(caption);
  const MODE = { digestive: 0, excretion: 0, nervous: 0, circulatory: 1, respiration: 2 };
  let flow = null;     // { sys, mats, prev }
  function patch(mat) {
    if (mat.userData.flowU) return mat.userData.flowU;
    const u = {
      uFlowT: { value: 0 }, uFlowOn: { value: 0 }, uFlowMode: { value: 0 },
      uFlowCol: { value: new THREE.Color() }, uFlowA: { value: new THREE.Vector4() }, uFlowB: { value: new THREE.Vector2() },
    };
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'varying vec3 vFlowW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vFlowW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vFlowW;\nuniform float uFlowT, uFlowOn, uFlowMode;\nuniform vec3 uFlowCol;\nuniform vec4 uFlowA;\nuniform vec2 uFlowB;\n'
        + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  if (uFlowOn > 0.5) {
    float len = max(uFlowA.y - uFlowA.x, 1e-3), s;
    if (uFlowMode < 0.5) s = (uFlowA.y - vFlowW.x) / len;          // head -> tail
    else if (uFlowMode < 1.5) s = (vFlowW.x - uFlowA.x) / len;     // tail -> head
    else s = 1.0 - clamp(length(vFlowW.yz - uFlowB) / max(uFlowA.w, 1e-3), 0.0, 1.0);   // outside -> in
    float b = fract(s * 3.0 - uFlowT);
    float pulse = smoothstep(0.0, 0.06, b) * (1.0 - smoothstep(0.06, 0.32, b));
    totalEmissiveRadiance = totalEmissiveRadiance * 0.3 + uFlowCol * (0.12 + 2.4 * pulse);
  }`);
    };
    mat.customProgramCacheKey = () => 'arthro-flow-1';
    mat.needsUpdate = true;
    mat.userData.flowU = u;
    return u;
  }
  function buildFlowMenu() {
    const present = [...new Set(api.organs().map((m) => api.systemOf(m)))].filter((s) => FLOWS[s]);
    flowMenu.innerHTML = `<h5>${t('Watch it move')}</h5>` + (present.length
      ? present.map((s) => `<button type="button" class="flow-row ${flow?.sys === s ? 'on' : ''}" data-sys="${s}"><i class="sys-dot" style="color:${SYSTEMS[s].color}"></i>${esc(L(FLOWS[s], 'name'))}<small>${esc(SYSTEMS[s].label)}</small></button>`).join('')
        + (flow ? `<button type="button" class="flow-row stop" data-sys="">■ ${t('Stop')}</button>` : '')
      : `<p class="hint">${t('This model has no separate organ meshes.')}</p>`);
  }
  function startFlow(sys) {
    const meshes = api.organs().filter((m) => api.systemOf(m) === sys);
    if (!meshes.length) return;
    const prev = flow?.prev || { xray: api.getXray(), layers: { ...api.layerState } };   // switching flows keeps the original view to restore
    stopFlow(false);
    if (explode.on) setExplode(false);
    api.setXray(0.2);
    for (const k of Object.keys(api.layerState)) api.setLayer(k, k === sys || k === 'exoskeleton');
    const box = new THREE.Box3();
    meshes.forEach((m) => box.expandByObject(m));
    const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const col = new THREE.Color(SYSTEMS[sys].color);
    const mats = meshes.map((m) => {
      const u = patch(m.material);
      u.uFlowOn.value = 1; u.uFlowMode.value = MODE[sys] ?? 0; u.uFlowCol.value.copy(col); u.uFlowT.value = 0;
      u.uFlowA.value.set(box.min.x, box.max.x, 0, Math.max(size.y, size.z) * 0.55);
      u.uFlowB.value.set(c.y, c.z);
      return u;
    });
    flow = { sys, mats, prev, speed: sys === 'nervous' ? 1.6 : 0.7 };
    caption.innerHTML = `<i class="sys-dot" style="color:${SYSTEMS[sys].color}"></i><b>${esc(L(FLOWS[sys], 'name'))}</b><span>${esc(L(FLOWS[sys], 'text'))}</span><button type="button" class="bn-x" data-stop title="${t('Stop')}">✕</button>`;
    caption.hidden = false;
    flowBtn.setAttribute('aria-pressed', 'true');
    addTo('flows', sys);
  }
  function stopFlow(restore = true) {
    if (!flow) return;
    flow.mats.forEach((u) => { u.uFlowOn.value = 0; });
    if (restore && api.ready()) {
      for (const [k, v] of Object.entries(flow.prev.layers)) api.setLayer(k, v);
      api.setXray(flow.prev.xray);
    }
    flow = null;
    caption.hidden = true;
    flowBtn.setAttribute('aria-pressed', 'false');
  }
  caption.addEventListener('click', (e) => { if (e.target.closest('[data-stop]')) stopFlow(); });
  function toggleFlowMenu(open = flowMenu.hidden) {
    if (open) buildFlowMenu();
    flowMenu.hidden = !open;
    flowBtn.setAttribute('aria-expanded', String(open));
  }
  flowBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFlowMenu(); });
  flowMenu.addEventListener('click', (e) => {
    const r = e.target.closest('[data-sys]'); if (!r) return;
    if (r.dataset.sys) startFlow(r.dataset.sys); else stopFlow();
    toggleFlowMenu(false);
  });
  document.addEventListener('click', (e) => { if (!flowMenu.hidden && !flowWrap.contains(e.target)) toggleFlowMenu(false); });

  // ---------------------------------------------------------------- explode view
  const explode = { on: false, f: 0, parts: [] };
  function prepareExplode() {
    const model = api.model();
    explode.parts = [];
    if (!model) return;
    model.updateMatrixWorld(true);
    const shells = api.shells().filter((m) => m.visible !== false);
    const all = new THREE.Box3();
    shells.forEach((m) => all.expandByObject(m));
    const center = all.getCenter(new THREE.Vector3()), size = all.getSize(new THREE.Vector3()).length();
    for (const m of shells) {
      const c = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
      const d = c.sub(center);
      if (d.length() < size * 0.1) continue;          // parts centred on the body (e.g. paired legs) stay put
      d.normalize(); d.y += 0.35; d.normalize();
      const scale = new THREE.Vector3().setFromMatrixScale(m.parent.matrixWorld).x || 1;
      explode.parts.push({ m, base: m.position.clone(), off: d.multiplyScalar((size * 0.22) / scale) });
    }
  }
  function setExplode(on) {
    if (on && !explode.parts.length) prepareExplode();
    if (on && !explode.parts.length) { toast(t('This model is one piece, so it cannot be pulled apart.')); return; }
    if (on && flow) stopFlow();
    explode.on = on;
    explodeBtn.setAttribute('aria-pressed', String(on));
  }
  explodeBtn.addEventListener('click', () => setExplode(!explode.on));
  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'e' || e.ctrlKey || e.metaKey || e.altKey || /input|textarea|select/i.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
    setExplode(!explode.on);
  });

  api.onFrame((dt) => {
    if (flow) flow.mats.forEach((u) => { u.uFlowT.value += dt * flow.speed; });
    const goal = explode.on ? 1 : 0;
    if (Math.abs(explode.f - goal) > 0.001) {
      explode.f += (goal - explode.f) * (1 - Math.exp(-dt * 6));
      if (Math.abs(explode.f - goal) < 0.002) explode.f = goal;
      const k = explode.f * explode.f * (3 - 2 * explode.f);
      explode.parts.forEach((p) => p.m.position.copy(p.base).addScaledVector(p.off, k));
      api.container.classList.toggle('exploded', explode.f > 0.02);   // pins are anchored to the closed shell: hide them meanwhile
    }
  });

  // ================================================================ side panel: size + life cycle card
  const card = document.createElement('details');
  card.className = 'card'; card.id = 'card-life';
  card.innerHTML = `<summary><span class="card-ic life"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3a7 7 0 107 7" fill="none"/><path d="M17 4v6h-6" fill="none"/></svg></span>
      <span class="card-t">${t('Size & Life Cycle')} <small>${t('Real size, how it grows')}</small></span><i class="chev" aria-hidden="true"></i></summary>
    <div class="card-body"><div id="size-box"></div><div class="lc" id="life-box"></div><p class="fact-line" id="fact-box"></p>
      <div class="card-actions"><button type="button" class="btn" id="card-index-btn">${t('Full animal card')}</button><button type="button" class="btn" id="card-cmp-btn">${t('Compare in 3D')}</button></div></div>`;
  $('card-internal').after(card);
  function fillCard() {
    const key = api.fullKey(), a = ANIMAL[key];
    card.hidden = !a;
    if (!a) return;
    $('size-box').innerHTML = `<p class="size-line"><b>${t('Real size')}:</b> ${fmtSize(a.mm)} <span class="hint">(${esc(L(a, 'sizeNote'))})</span></p>${sizeSVG(a)}`;
    lifeWidget($('life-box'), a, () => addTo('lives', key));
    $('fact-box').innerHTML = `💡 ${esc(L(a, 'fact'))}`;
  }
  $('card-index-btn').addEventListener('click', () => { showCard(api.fullKey()); idx.showModal(); });
  $('card-cmp-btn').addEventListener('click', () => cmp3d.open(api.fullKey(), null));

  // ================================================================ worksheet
  function worksheet() {
    const key = api.fullKey(), a = ANIMAL[key];
    if (!a || !api.ready()) return;
    const w = window.open('', '_blank');
    if (!w) { toast(t('Allow pop-ups for this site to open the worksheet.')); return; }
    const { renderer, scene, camera } = api;
    renderer.render(scene, camera);
    const img = renderer.domElement.toDataURL('image/png');
    const xr = api.getXray();
    const v = new THREE.Vector3();
    const marks = api.pinItems().filter((it) => !it.spec.organ || xr <= 0.6).map((it) => {
      it.obj.getWorldPosition(v).project(camera);
      return { label: it.spec.label, x: (v.x * 0.5 + 0.5) * 100, y: (-v.y * 0.5 + 0.5) * 100 };
    }).filter((m) => m.x > 2 && m.x < 98 && m.y > 2 && m.y < 98);
    for (let i = 0; i < marks.length; i++) for (let j = 0; j < i; j++) {     // nudge markers that would sit on top of each other
      if (Math.hypot(marks[i].x - marks[j].x, (marks[i].y - marks[j].y) * 0.6) < 3.2) marks[i].y += 4.5;
    }
    const bank = marks.map((m) => m.label).map((l) => ({ l, r: Math.random() })).sort((p, q) => p.r - q.r).map((x) => x.l);
    const qs = QUIZ.filter((q) => q.key === key || (q.key === subOf(key) && !key.includes('+'))).slice(0, 4);
    const fill = qs.length < 3 ? QUIZ.filter((q) => q.key === subOf(key)).slice(0, 3 - qs.length) : [];
    const quiz = [...qs, ...fill];
    const stages = a.life.stages.map((s) => s[isAr ? 2 : 1]);
    const shuffled = stages.map((s) => ({ s, r: Math.random() })).sort((p, q) => p.r - q.r).map((x) => x.s);
    const L2 = 'ABCD';
    w.document.write(`<!doctype html><html lang="${isAr ? 'ar' : 'en'}" dir="${isAr ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>${esc(L(a, 'name'))} · ${t('Worksheet')}</title>
<style>
  body { font: 14px/1.45 system-ui, "Segoe UI", Tahoma, sans-serif; color: #111; margin: 24px auto; max-width: 780px; padding: 0 18px; }
  h1 { font-size: 24px; margin: 0; } .sci { color: #555; margin: 2px 0 12px; }
  .meta { display: flex; gap: 18px; margin: 8px 0 16px; } .meta span { flex: 1; border-bottom: 1px solid #999; padding-bottom: 2px; color: #555; }
  .fig { position: relative; border: 1px solid #ccc; border-radius: 8px; overflow: hidden; background: #1b232c; }
  .fig img { width: 100%; display: block; }
  .mk { position: absolute; transform: translate(-50%, -50%); width: 24px; height: 24px; border-radius: 50%; background: #e5b96b; border: 2px solid #111; font-weight: 700; display: grid; place-items: center; font-size: 13px; }
  h2 { font-size: 16px; margin: 18px 0 6px; border-bottom: 2px solid #e5b96b; padding-bottom: 2px; }
  .bank { display: flex; flex-wrap: wrap; gap: 6px; } .bank span { border: 1px solid #999; border-radius: 12px; padding: 2px 10px; }
  ol.blanks li { margin: 8px 0; } ol.blanks li span { display: inline-block; min-width: 260px; border-bottom: 1px solid #999; }
  .facts { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 18px; } .facts b { display: block; color: #444; }
  .q { margin: 10px 0; } .q ol { list-style: upper-alpha; margin: 4px 0; }
  .boxes { display: flex; gap: 10px; } .boxes div { flex: 1; border: 1px dashed #999; border-radius: 8px; height: 90px; padding: 6px; color: #777; font-size: 12px; }
  .key { page-break-before: always; } .tools { margin: 0 0 14px; } .tools button { font: inherit; padding: 6px 14px; border-radius: 8px; border: 1px solid #999; background: #f3e2c0; cursor: pointer; }
  @media print { .tools { display: none; } body { margin: 0 auto; } }
</style></head><body>
<div class="tools"><button onclick="print()">🖨 ${t('Print / Save as PDF')}</button></div>
<h1>${esc(L(a, 'name'))}</h1><p class="sci">${esc(L(a, 'sci'))} · ${esc(SUBPHYLA[subOf(key)].name.split(' (')[0])}</p>
<div class="meta"><span>${t('Name')}:</span><span>${t('Class')}:</span><span>${t('Date')}:</span></div>
<h2>1. ${t('Label the diagram')}</h2>
<div class="fig"><img src="${img}" alt="">${marks.map((m, i) => `<div class="mk" style="left:${m.x}%;top:${m.y}%">${i + 1}</div>`).join('')}</div>
<p><b>${t('Word bank')}:</b></p><div class="bank">${bank.map((l) => `<span>${esc(l)}</span>`).join('')}</div>
<ol class="blanks">${marks.map(() => '<li><span>&nbsp;</span></li>').join('')}</ol>
<h2>2. ${t('Fact file')}</h2>
<div class="facts"><div><b>${t('Real size')}</b>${fmtSize(a.mm)} (${esc(L(a, 'sizeNote'))})</div><div><b>${t('Where it lives')}</b>${esc(L(a, 'habitat'))}</div>
<div><b>${t('How it breathes')}</b>${esc(breathe(key))}</div><div><b>${t('Waste removal')}</b>${esc(waste(key))}</div></div>
<h2>3. ${t('Questions')}</h2>
${quiz.map((q, i) => `<div class="q"><b>${i + 1}. ${esc(q.q)}</b><ol>${q.o.map((o) => `<li>${esc(o)}</li>`).join('')}</ol></div>`).join('')}
<h2>4. ${t('Life cycle')}: ${esc(L(a.life, 'type'))}</h2>
<p>${t('Put the stages in order')}: ${shuffled.map((s) => `<b>${esc(s)}</b>`).join(' · ')}</p>
<div class="boxes">${stages.map((_, i) => `<div>${i + 1}.</div>`).join('')}</div>
<div class="key"><h2>${t('Answer key (teacher)')}</h2>
<p><b>1.</b> ${marks.map((m, i) => `${i + 1} = ${esc(m.label)}`).join(' · ')}</p>
<p><b>3.</b> ${quiz.map((q, i) => `${i + 1} = ${L2[q.a]} (${esc(q.o[q.a])})`).join(' · ')}</p>
<p><b>4.</b> ${stages.map((s, i) => `${i + 1} = ${esc(s)}`).join(' → ')}</p></div>
</body></html>`);
    w.document.close();
    progress.set('printed', true);
  }
  sheetBtn.addEventListener('click', worksheet);

  // ================================================================ 3D compare
  const cmp3d = initCompare3D(api, () => progress.set('compared', true));
  const cmpHead = document.querySelector('#compare-modal .modal-head');
  if (cmpHead) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'btn ghost cmp3d-open';
    b.innerHTML = `⚖️ ${t('Compare in 3D')}`;
    b.addEventListener('click', () => { $('compare-modal').close(); cmp3d.open(api.fullKey(), null); });
    cmpHead.querySelector('h2').after(b);
  }

  // ================================================================ events from the core viewer
  document.addEventListener('arthro:model', () => {
    flow = null; caption.hidden = true; flowBtn.setAttribute('aria-pressed', 'false');
    explode.on = false; explode.f = 0; explode.parts = []; explodeBtn.setAttribute('aria-pressed', 'false');
    api.container.classList.remove('exploded');
    fillCard();
    addTo('seen', api.fullKey());
  });
  document.addEventListener('arthro:tour-done', (e) => addTo('tours', e.detail?.key || api.fullKey()));
  document.addEventListener('arthro:game', (e) => {
    const { score, max, timed } = e.detail || {};
    if (timed) { if (score > P.timedBest) progress.set('timedBest', score); }
    else if (score === max) progress.set('perfect', true);
  });
  document.addEventListener('arthro:quiz', (e) => { const { right, total } = e.detail || {}; if (total && right / total >= 0.8) progress.set('quiz80', true); });

  return { toast };
}
