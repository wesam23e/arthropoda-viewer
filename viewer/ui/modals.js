// Compare Subphyla table + Quiz / Interactive Guide (both native <dialog>s).
import { SUBPHYLA, COMPARE_ROWS } from '../data/subphyla.js';
import { QUIZ } from '../data/quiz.js';
import { t } from './i18n.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shortName = (k) => SUBPHYLA[k].name.split(' (')[0];

function wireDialog(dlg) {
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();   // backdrop click or ✕
  });
}

// ---------------------------------------------------------------- compare
export function initCompare(dlg, getCurrent, select) {
  wireDialog(dlg);
  const table = dlg.querySelector('#compare-table');
  function render() {
    const keys = Object.keys(SUBPHYLA), cur = getCurrent();
    const head = keys.map((k) => `<th scope="col" class="${k === cur ? 'current' : ''}"><button type="button" data-key="${k}">${esc(shortName(k))}<small>${esc(SUBPHYLA[k].species)}</small></button></th>`).join('');
    const body = COMPARE_ROWS.map(([f, label]) =>
      `<tr><th scope="row">${esc(label)}</th>${keys.map((k) => `<td class="${k === cur ? 'current' : ''}">${esc(SUBPHYLA[k].compare[f])}</td>`).join('')}</tr>`).join('');
    table.innerHTML = `<thead><tr><th></th>${head}</tr></thead><tbody>${body}</tbody>`;
  }
  table.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-key]');
    if (!b) return;
    select(b.dataset.key);
    dlg.close();
  });
  return () => { render(); dlg.showModal(); };
}

// ---------------------------------------------------------------- quiz
export function initQuiz(dlg, select, count = 8) {
  wireDialog(dlg);
  const body = dlg.querySelector('#quiz-body'), prog = dlg.querySelector('#quiz-progress');
  let qs = [], i = 0, answers = [];

  function start() {
    qs = QUIZ.map((q) => ({ q, r: Math.random() })).sort((a, b) => a.r - b.r).slice(0, count).map((x) => x.q);
    i = 0; answers = [];
    show();
  }
  function show() {
    const q = qs[i];
    prog.textContent = `${i + 1} / ${qs.length}`;
    body.innerHTML = `
      <div class="quiz-bar"><i style="width:${(i / qs.length) * 100}%"></i></div>
      <p class="quiz-q">${esc(q.q)}</p>
      <div class="quiz-opts">${q.o.map((o, j) => `<button type="button" class="quiz-opt" data-j="${j}"><kbd>${j + 1}</kbd>${esc(o)}</button>`).join('')}</div>
      <div id="quiz-feedback"></div>`;
    body.querySelector('.quiz-opt')?.focus();
  }
  function answer(j) {
    const q = qs[i];
    if (answers.length > i) return;
    answers.push(j);
    body.querySelectorAll('.quiz-opt').forEach((b, k) => {
      b.disabled = true;
      if (k === q.a) b.classList.add('right');
      else if (k === j) b.classList.add('wrong');
    });
    const ok = j === q.a, last = i === qs.length - 1;
    body.querySelector('#quiz-feedback').innerHTML = `
      <div class="quiz-exp"><b>${t(ok ? 'Correct.' : 'Not quite.')}</b> ${esc(q.e)}</div>
      <div class="quiz-actions">
        <button type="button" class="btn ghost" data-show="${q.key}">${t('Show in 3D')} · ${esc(shortName(q.key))}</button>
        <button type="button" class="btn primary" data-next>${t(last ? 'See score' : 'Next question')}</button>
      </div>`;
    body.querySelector('[data-next]').focus();
  }
  function score() {
    const right = answers.filter((a, k) => a === qs[k].a).length;
    prog.textContent = t('Done');
    const msg = t(right === qs.length ? 'Perfect run. You know your arthropods.' : right >= qs.length * 0.6 ? 'Nice work! Review the misses below.' : 'Explore the 3D models and X-ray views, then try again.');
    body.innerHTML = `
      <div class="quiz-bar"><i style="width:100%"></i></div>
      <div class="quiz-score"><div class="big">${right}/${qs.length}</div><p>${msg}</p></div>
      <ul class="quiz-review">${qs.map((q, k) => `<li class="${answers[k] === q.a ? '' : 'miss'}">${esc(q.q)} <b>${esc(q.o[q.a])}</b></li>`).join('')}</ul>
      <div class="quiz-actions"><button type="button" class="btn ghost" data-close>${t('Close')}</button><button type="button" class="btn primary" data-restart>${t('New round')}</button></div>`;
  }
  body.addEventListener('click', (e) => {
    const opt = e.target.closest('.quiz-opt');
    if (opt) return answer(+opt.dataset.j);
    if (e.target.closest('[data-next]')) { if (i < qs.length - 1) { i++; show(); } else score(); return; }
    if (e.target.closest('[data-restart]')) return start();
    const sh = e.target.closest('[data-show]');
    if (sh) { select(sh.dataset.show); dlg.close(); }
  });
  dlg.addEventListener('keydown', (e) => {
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 4 && qs[i] && answers.length === i && body.querySelector('.quiz-opt')) { e.preventDefault(); answer(n - 1); }
  });
  return () => { start(); dlg.showModal(); };
}
