// Small inline SVG schematics for the Respiratory card (one per breathing strategy).
import { t } from './i18n.js';
const AIR = '#7cc8ff', TISSUE = '#f0566b', SHELL = 'rgba(242,244,246,0.55)', AMBER = '#e5b96b', MUTED = '#8d98a6';
const txt = (x, y, s, anchor = 'middle', fill = MUTED) =>
  `<text x="${x}" y="${y}" fill="${fill}" stroke="none" font-size="9" font-weight="600" text-anchor="${anchor}" font-family="inherit">${t(s)}</text>`;

function trachea() {
  const spir = [70, 120, 170, 220];
  let branches = '';
  spir.forEach((x) => {
    branches += `<path d="M${x} 28 V44" stroke="${AIR}" stroke-width="2.4"/>`;
    branches += `<path d="M${x} 52 q-10 14 -18 22 M${x} 52 q4 16 2 28 M${x} 52 q12 12 22 18" stroke="${AIR}" stroke-width="1.2" fill="none"/>`;
    branches += `<circle cx="${x}" cy="26" r="3.2" fill="${AMBER}" stroke="none"/>`;
  });
  const cells = [[52, 76], [72, 82], [92, 72], [102, 78], [122, 82], [142, 72], [152, 76], [172, 82], [192, 72], [202, 76], [222, 82], [242, 72]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y + 4}" r="3.4" fill="${TISSUE}" fill-opacity="0.75" stroke="none"/>`).join('');
  return `<svg viewBox="0 0 300 118" aria-label="Tracheal system schematic">
    <rect x="30" y="20" width="240" height="78" rx="34" fill="none" stroke="${SHELL}" stroke-width="1.4"/>
    <path d="M58 48 H242" stroke="${AIR}" stroke-width="3.2"/>${branches}${cells}
    ${txt(24, 14, 'spiracles', 'start', AMBER)}${txt(150, 44, 'tracheal trunk', 'middle', AIR)}${txt(150, 112, 'tracheoles end at the cells: no blood needed for O₂', 'middle')}
  </svg>`;
}

function booklung() {
  let lam = '';
  for (let i = 0; i < 9; i++) {
    const y = 34 + i * 7;
    lam += `<path d="M120 ${y} h120 q6 0 6 3 t-6 3 h-120" fill="${TISSUE}" fill-opacity="0.32" stroke="${TISSUE}" stroke-width="0.9"/>`;
  }
  return `<svg viewBox="0 0 300 118" aria-label="Book lung schematic">
    <rect x="104" y="24" width="160" height="80" rx="10" fill="none" stroke="${SHELL}" stroke-width="1.4"/>${lam}
    <path d="M14 98 H86 q8 0 8 -8 V70" stroke="${AIR}" stroke-width="2" fill="none" marker-end="url(#ah)"/>
    <defs><marker id="ah" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="${AIR}" stroke="none"/></marker></defs>
    ${txt(14, 90, 'air (ventral slit)', 'start', AIR)}${txt(184, 18, 'lamellae ("pages") full of hemolymph', 'middle', TISSUE)}${txt(184, 114, 'O₂ diffuses from air spaces into each page', 'middle')}
  </svg>`;
}

function gill() {
  let fil = '';
  for (let i = 0; i < 14; i++) {
    const y = 30 + i * 5;
    fil += `<path d="M150 ${y} q-${22 + (i % 3) * 4} 2 -${46 - Math.abs(7 - i) * 3} 6 M150 ${y} q${22 + (i % 3) * 4} 2 ${46 - Math.abs(7 - i) * 3} 6" stroke="${TISSUE}" stroke-width="1.1" fill="none" stroke-opacity="0.85"/>`;
  }
  return `<svg viewBox="0 0 300 118" aria-label="Gill schematic">
    <path d="M150 22 V104" stroke="${TISSUE}" stroke-width="3"/>${fil}
    <path d="M150 104 q0 8 -16 10" stroke="${SHELL}" stroke-width="1.4" fill="none"/>
    <path d="M30 40 C 70 30, 80 80, 120 70" stroke="${AIR}" stroke-width="1.8" fill="none" stroke-dasharray="4 4"/>
    <path d="M180 70 C 220 80, 230 30, 272 40" stroke="${AIR}" stroke-width="1.8" fill="none" stroke-dasharray="4 4" marker-end="url(#ah2)"/>
    <defs><marker id="ah2" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="${AIR}" stroke="none"/></marker></defs>
    ${txt(30, 30, 'water in', 'start', AIR)}${txt(272, 30, 'water out', 'end', AIR)}${txt(150, 16, 'gill axis on leg base (in branchial chamber)', 'middle', TISSUE)}${txt(134, 116, 'leg', 'end')}
  </svg>`;
}

function trilogill() {
  let comb = '';
  for (let i = 0; i < 16; i++) {
    const x = 120 + i * 9;
    comb += `<path d="M${x} 46 q2 -12 ${4 + (i % 2)} -24" stroke="${TISSUE}" stroke-width="1.1" fill="none"/>`;
  }
  return `<svg viewBox="0 0 300 118" aria-label="Trilobite biramous limb schematic">
    <path d="M40 34 H260" stroke="${SHELL}" stroke-width="1.4" stroke-dasharray="3 3"/>
    <rect x="80" y="54" width="30" height="16" rx="5" fill="none" stroke="${AMBER}" stroke-width="1.6"/>
    <path d="M110 58 C 160 46, 220 46, 268 48" stroke="${TISSUE}" stroke-width="2.4" fill="none"/>${comb}
    <path d="M100 70 L118 86 L132 98 L144 112" stroke="${AMBER}" stroke-width="2.4" fill="none"/>
    ${txt(42, 28, 'pleural lobe (above)', 'start')}${txt(95, 50, 'coxa', 'middle', AMBER)}${txt(240, 66, 'exopodite + gill filaments', 'middle', TISSUE)}${txt(156, 104, 'endopodite (walking leg)', 'start', AMBER)}
  </svg>`;
}

const DIAGRAMS = { trachea, booklung, gill, trilogill };
const CAPTIONS = {
  trachea: 'Tracheal breathing: air is piped straight to the tissues',
  booklung: 'Book lung: stacked lamellae inside an air chamber',
  gill: 'Gills: feathery filaments exchange gases with flowing water',
  trilogill: 'Biramous limb: walking branch below, gill branch above (inferred)',
};
export function respDiagram(type) {
  const f = DIAGRAMS[type];
  return f ? `${f()}<figcaption>${t(CAPTIONS[type])}</figcaption>` : '';
}
