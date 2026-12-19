// Language switch (English / Arabic). The choice is kept per browser; ?lang=ar or ?lang=en in the URL overrides it.
// Switching reloads the page, so every module simply reads `lang` once at start-up.
const KEY = 'arthro.lang';
function readLang() {
  const q = new URLSearchParams(location.search).get('lang');
  try {
    if (q === 'ar' || q === 'en') { localStorage.setItem(KEY, q); return q; }
    return localStorage.getItem(KEY) || 'en';
  } catch { return q === 'ar' ? 'ar' : 'en'; }
}
export const lang = readLang();
export const isAr = lang === 'ar';

let dict = {};
export function setDict(d) { dict = d || {}; }
/** Translate a UI string (falls back to the English text). */
export const t = (s) => (isAr && dict[s]) || s;

/** Translate the static text in index.html: every text node / title / aria-label whose exact text is in the dictionary. */
export function translateDOM(root = document.body) {
  document.documentElement.lang = lang;
  document.documentElement.dir = isAr ? 'rtl' : 'ltr';
  if (!isAr) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest('script, style, svg, #tabs') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const s = n.nodeValue.trim();
    if (s && dict[s]) n.nodeValue = n.nodeValue.replace(s, dict[s]);
  }
  root.querySelectorAll('[title], [aria-label]').forEach((el) => {
    for (const a of ['title', 'aria-label']) { const v = el.getAttribute(a); if (v && dict[v]) el.setAttribute(a, dict[v]); }
  });
  document.title = t(document.title);
}

export function toggleLang() {
  try { localStorage.setItem(KEY, isAr ? 'en' : 'ar'); } catch { /* storage blocked: fall back to the URL */ }
  const u = new URL(location.href);
  u.searchParams.set('lang', isAr ? 'en' : 'ar');
  location.href = u.toString();
}
