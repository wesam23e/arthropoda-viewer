// "Find the organ" game and guided tours. Both drive the viewer through a small API object and
// show a banner in the viewport. Only one runs at a time.
import { TOURS } from '../data/tours.js';
import { t } from './i18n.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const BEST_KEY = 'arthro.best';
function bests() { try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}'); } catch { return {}; } }
function saveBest(key, kind, score) {
  const b = bests(); b[key] ||= {};
  const old = b[key][kind] ?? -1;
  if (score > old) { b[key][kind] = score; try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch { /* storage blocked */ } return true; }
  return false;
}
const TIMED_SECONDS = 60;

export function initGuide(api, banner) {
  let mode = null;          // 'game' | 'tour' | null
  let state = {};
  let timer = 0;

  function show(html) { banner.innerHTML = html; banner.hidden = false; }
  function stop() {
    clearInterval(timer); timer = 0;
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
  /** Find the organ: first a small chooser (classic 6 rounds or timed 60 s), each with its best score for this animal. */
  function startGame(kind) {
    const parts = api.organs();
    if (parts.length < 2) return;
    if (!kind) {
      begin('game');
      const b = bests()[api.key()] || {};
      state = { choosing: true };
      show(`<div class="bn-row"><span class="bn-kicker">${t('Find the organ')}</span><button type="button" class="bn-x" data-act="exit" title="${t('Exit')}">✕</button></div>
        <p class="bn-main">${t('Choose a mode')}</p>
        <div class="bn-actions bn-modes">
          <button type="button" class="bn-btn" data-act="classic">🎯 ${t('Classic')} · ${Math.min(6, parts.length)} ${t('organs')}${b.classic != null ? ` <small>${t('Best')} ${b.classic}</small>` : ''}</button>
          <button type="button" class="bn-btn primary" data-act="timed">⏱ ${t('Timed')} · ${TIMED_SECONDS} s${b.timed != null ? ` <small>${t('Best')} ${b.timed}</small>` : ''}</button>
        </div>`);
      return;
    }
    begin('game');
    api.setGameMode(true);
    api.setXray(0.3);
    if (kind === 'timed') {
      state = { timed: true, parts, score: 0, misses: 0, last: null, end: performance.now() + TIMED_SECONDS * 1000 };
      pickTimed();
      timer = setInterval(tick, 250);
      return;
    }
    const order = parts.map((p) => ({ p, r: Math.random() })).sort((a, b) => a.r - b.r).map((x) => x.p).slice(0, 6);
    state = { order, i: 0, score: 0, misses: 0, done: false };
    gameRound();
  }
  function pickTimed() {
    const pool = state.parts.filter((p) => p !== state.last);
    state.target = pool[Math.floor(Math.random() * pool.length)];
    state.last = state.target; state.misses = 0; state.wait = false;
    timedRound();
  }
  function timedRound(msg = '') {
    const left = Math.max(0, Math.ceil((state.end - performance.now()) / 1000));
    show(`<div class="bn-row"><span class="bn-kicker">⏱ <b class="bn-timer ${left <= 10 ? 'low' : ''}">${left}s</b></span><span class="bn-score">${t('Found')} ${state.score}</span><button type="button" class="bn-x" data-act="exit" title="${t('Exit')}">✕</button></div>
      <p class="bn-main">${t('Click the')} <b>${esc(state.target.label)}</b></p>
      ${msg ? `<p class="bn-msg">${msg}</p>` : ''}<div class="bn-actions"><button type="button" class="bn-btn" data-act="skip">${t('Skip')}</button></div>`);
  }
  function tick() {
    if (mode !== 'game' || !state.timed) return;
    const left = Math.max(0, Math.ceil((state.end - performance.now()) / 1000));
    const el = banner.querySelector('.bn-timer');
    if (el) { el.textContent = `${left}s`; el.classList.toggle('low', left <= 10); }
    if (left <= 0) endTimed();
  }
  function endTimed() {
    clearInterval(timer); timer = 0;
    const score = state.score, best = saveBest(api.key(), 'timed', score);
    state = { done: true };
    api.unlock();
    api.setGameMode(false);
    document.dispatchEvent(new CustomEvent('arthro:game', { detail: { score, max: score, timed: true } }));
    show(`<div class="bn-row"><span class="bn-kicker">⏱ ${t('Time is up!')}</span><button type="button" class="bn-x" data-act="exit" title="${t('Exit')}">✕</button></div>
      <p class="bn-main">${t('You found')} <b>${score}</b> ${t('organs')}${best && score ? ` · <span class="ok">${t('New best!')}</span>` : ''}</p>
      <div class="bn-actions"><button type="button" class="bn-btn" data-act="exit">${t('Exit')}</button><button type="button" class="bn-btn primary" data-act="timed">${t('Play again')}</button></div>`);
  }
  function gameRound(msg = '') {
    const { order, i, score } = state;
    const target = order[i];
    show(`<div class="bn-row"><span class="bn-kicker">${t('Find the organ')} · ${i + 1}/${order.length}</span><span class="bn-score">${t('Score')} ${score}</span><button type="button" class="bn-x" data-act="exit" title="${t('Exit')}">✕</button></div>
      <p class="bn-main">${t('Click the')} <b>${esc(target.label)}</b></p>
      ${msg ? `<p class="bn-msg">${msg}</p>` : `<p class="bn-sub">${t('Labels are hidden. Rotate and zoom to search inside the X-ray.')}</p>`}`);
  }
  function gameClick(mesh) {
    if (mode !== 'game' || state.done || state.wait || state.choosing) return;
    if (state.timed) {
      if (!mesh) return;
      if (api.keyOf(mesh) === state.target.key) {
        state.score++; state.wait = true;
        api.flash(mesh, true); api.lock(mesh);
        timedRound(`<span class="ok">✓ ${t('Correct!')}</span>`);
        setTimeout(() => { if (mode === 'game' && state.timed) { api.unlock(); pickTimed(); } }, 550);
      } else {
        api.flash(mesh, false);
        timedRound(`<span class="bad">✗ ${t('That is the')} ${esc(api.labelOf(mesh))}.</span>`);
      }
      return;
    }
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
    const best = saveBest(api.key(), 'classic', state.score);
    document.dispatchEvent(new CustomEvent('arthro:game', { detail: { score: state.score, max, timed: false } }));
    show(`<div class="bn-row"><span class="bn-kicker">${t('Find the organ')}</span><button type="button" class="bn-x" data-act="exit" title="${t('Exit')}">✕</button></div>
      <p class="bn-main">${t('Score')} <b>${state.score}/${max}</b></p>
      <p class="bn-sub">${best ? `<span class="ok">${t('New best!')}</span> ` : ''}${t('2 points first try, 1 point second try.')}</p>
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
      <button type="button" class="bn-btn primary" data-act="${i < steps.length - 1 ? 'fwd' : 'finish'}">${i < steps.length - 1 ? t('Next') : t('Finish')}</button></div>`);
  }

  banner.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (!a) return;
    if (a === 'exit') stop();
    else if (a === 'finish') { const key = api.key(); stop(); document.dispatchEvent(new CustomEvent('arthro:tour-done', { detail: { key } })); }
    else if (a === 'classic') startGame('classic');
    else if (a === 'timed') startGame('timed');
    else if (a === 'skip' && state.timed && !state.wait) pickTimed();
    else if (a === 'again') startGame('classic');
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
