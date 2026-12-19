// "Find the organ" game and guided tours. Both drive the viewer through a small API object and
// show a banner in the viewport. Only one runs at a time.
import { TOURS } from '../data/tours.js';
import { t } from './i18n.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function initGuide(api, banner) {
  let mode = null;          // 'game' | 'tour' | null
  let state = {};

  function show(html) { banner.innerHTML = html; banner.hidden = false; }
  function stop() {
    mode = null; state = {};
    banner.hidden = true; banner.innerHTML = '';
    api.setGameMode(false);
    api.unlock();
    document.body.classList.remove('guiding');
  }
  function begin(m) {
    if (mode) stop();
    mode = m;
    document.body.classList.add('guiding');
  }

  // ---------------------------------------------------------------- game
  function startGame() {
    const parts = api.organs();
    if (parts.length < 2) return;
    begin('game');
    api.setGameMode(true);
    api.setXray(0.3);
    const order = parts.map((p) => ({ p, r: Math.random() })).sort((a, b) => a.r - b.r).map((x) => x.p).slice(0, 6);
    state = { order, i: 0, score: 0, misses: 0, done: false };
    gameRound();
  }
  function gameRound(msg = '') {
    const { order, i, score } = state;
    const target = order[i];
    show(`<div class="bn-row"><span class="bn-kicker">${t('Find the organ')} · ${i + 1}/${order.length}</span><span class="bn-score">${t('Score')} ${score}</span><button type="button" class="bn-x" data-act="exit" title="${t('Exit')}">✕</button></div>
      <p class="bn-main">${t('Click the')} <b>${esc(target.label)}</b></p>
      ${msg ? `<p class="bn-msg">${msg}</p>` : `<p class="bn-sub">${t('Labels are hidden. Rotate and zoom to search inside the X-ray.')}</p>`}`);
  }
  function gameClick(mesh) {
    if (mode !== 'game' || state.done || state.wait) return;
    const target = state.order[state.i];
    if (!mesh) return;
    if (api.keyOf(mesh) === target.key) {
      state.score += state.misses === 0 ? 2 : 1;
      api.flash(mesh, true);
      api.lock(mesh);
      state.wait = true;
      gameRound(`<span class="ok">✓ ${t('Correct!')}</span>`);
      setTimeout(next, 1300);
    } else {
      state.misses++;
      api.flash(mesh, false);
      const label = api.labelOf(mesh);
      if (state.misses >= 2) {
        api.lock(target.mesh);
        state.wait = true;
        gameRound(`<span class="bad">✗ ${t('That is the')} ${esc(label)}.</span> ${t('Here is the target.')} <button type="button" class="bn-btn" data-act="next">${t('Next')}</button>`);
      } else {
        gameRound(`<span class="bad">✗ ${t('That is the')} ${esc(label)}.</span> ${t('Try again.')}`);
      }
    }
  }
  function next() {
    if (mode !== 'game') return;
    state.wait = false; state.misses = 0;
    api.unlock();
    if (++state.i < state.order.length) return gameRound();
    state.done = true;
    const max = state.order.length * 2;
    show(`<div class="bn-row"><span class="bn-kicker">${t('Find the organ')}</span><button type="button" class="bn-x" data-act="exit" title="${t('Exit')}">✕</button></div>
      <p class="bn-main">${t('Score')} <b>${state.score}/${max}</b></p>
      <p class="bn-sub">${t('2 points first try, 1 point second try.')}</p>
      <div class="bn-actions"><button type="button" class="bn-btn" data-act="exit">${t('Exit')}</button><button type="button" class="bn-btn primary" data-act="again">${t('Play again')}</button></div>`);
    api.setGameMode(false);
  }

  // ---------------------------------------------------------------- tour
  function startTour() {
    const steps = TOURS[api.key()];
    if (!steps) return;
    begin('tour');
    state = { steps, i: 0 };
    tourStep();
  }
  function tourStep() {
    const { steps, i } = state, s = api.tr(steps[i]);
    api.setXray(s.xray ?? 1);
    if (s.part) api.focus(s.part, true); else { api.unlock(); api.home(); }
    const dots = steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    show(`<div class="bn-row"><span class="bn-kicker">${t('Guided tour')} · ${i + 1}/${steps.length}</span><span class="bn-dots">${dots}</span><button type="button" class="bn-x" data-act="exit" title="${t('Exit')}">✕</button></div>
      <p class="bn-main"><b>${esc(s.t)}</b></p><p class="bn-sub">${esc(s.text)}</p>
      <div class="bn-actions"><button type="button" class="bn-btn" data-act="prev" ${i ? '' : 'disabled'}>${t('Back')}</button>
      <button type="button" class="bn-btn primary" data-act="${i < steps.length - 1 ? 'fwd' : 'exit'}">${i < steps.length - 1 ? t('Next') : t('Finish')}</button></div>`);
  }

  banner.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (!a) return;
    if (a === 'exit') stop();
    else if (a === 'again') startGame();
    else if (a === 'next') next();
    else if (a === 'fwd' && state.i < state.steps.length - 1) { state.i++; tourStep(); }
    else if (a === 'prev' && state.i > 0) { state.i--; tourStep(); }
  });
  document.addEventListener('keydown', (e) => {
    if (mode !== 'tour' || /input|textarea/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight' && state.i < state.steps.length - 1) { state.i++; tourStep(); }
    if (e.key === 'ArrowLeft' && state.i > 0) { state.i--; tourStep(); }
  });
  document.addEventListener('arthro:model', () => { if (mode) stop(); });   // switching animal ends the activity

  return { startGame, startTour, stop, onClick: gameClick, active: () => mode };
}
