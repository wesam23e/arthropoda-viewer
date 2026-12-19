// 3D-anchored annotation pins with leader lines.
// Anchors are computed once per model from real mesh vertices (see data/subphyla.js for the pin spec),
// stored as Object3Ds parented to the model, then projected to screen space every frame.
import * as THREE from 'three';

const _v = new THREE.Vector3(), _c = new THREE.Vector3(), _toAnchor = new THREE.Vector3();
const SVGNS = 'http://www.w3.org/2000/svg';

/** Meshes under `model` whose name equals `name` or starts with it (GLTF may split a node into Name_1, Name_2…). */
function findMeshes(model, name) {
  const out = [];
  const re = new RegExp(`^${name}(_?\\d+)?$`);
  model.traverse((o) => {
    if (re.test(o.name)) o.traverse((c) => { if (c.isMesh && !c.isInstancedMesh) out.push(c); });
  });
  return [...new Set(out)];
}

/** Vertex positions of the meshes, in the model's local frame (head = +X). Subsampled for big meshes. */
function verticesInModel(model, meshes) {
  model.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(model.matrixWorld).invert();
  const pts = [];
  for (const m of meshes) {
    const pos = m.geometry.attributes.position;
    const rel = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
    const step = Math.max(1, Math.floor(pos.count / 6000));
    for (let i = 0; i < pos.count; i += step) pts.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(rel));
  }
  return pts;
}

/** Resolve one pin spec to a point in model space (or null if the mesh isn't in this model). */
function anchorFor(model, spec) {
  const meshes = findMeshes(model, spec.mesh);
  if (!meshes.length) return null;
  let pts = verticesInModel(model, meshes);
  if (!pts.length) return null;
  if (spec.x) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x); }
    const a = lo + (hi - lo) * spec.x[0], b = lo + (hi - lo) * spec.x[1];
    const sel = pts.filter((p) => p.x >= a && p.x <= b);
    if (sel.length) pts = sel;
  }
  if (!spec.dir) {                                    // centre of the selection (internal organs)
    const c = new THREE.Vector3();
    pts.forEach((p) => c.add(p));
    return c.divideScalar(pts.length);
  }
  const d = new THREE.Vector3(...spec.dir).normalize();
  let best = pts[0], bestDot = -Infinity;
  for (const p of pts) { const k = p.dot(d); if (k > bestDot) { bestDot = k; best = p; } }
  return best.clone();
}

export class PinLayer {
  constructor(svg, layer) {
    this.svg = svg; this.layer = layer; this.items = []; this.visible = true;
  }
  clear() {
    this.items.forEach((it) => { it.obj.parent?.remove(it.obj); });
    this.items = [];
    this.svg.replaceChildren();
    this.layer.replaceChildren();
  }
  /** Build pins for a freshly loaded model (call before the model is re-centred / scaled). */
  build(model, specs = []) {
    this.clear();
    for (const spec of specs) {
      const p = anchorFor(model, spec);
      if (!p) continue;
      const obj = new THREE.Object3D();
      obj.position.copy(p);
      obj.name = 'PinAnchor';
      model.add(obj);
      const g = document.createElementNS(SVGNS, 'g');
      if (spec.organ) g.classList.add('organ');
      const line = document.createElementNS(SVGNS, 'line');
      const dot = document.createElementNS(SVGNS, 'circle');
      dot.setAttribute('r', '3.5');
      g.append(line, dot);
      this.svg.appendChild(g);
      const el = document.createElement('div');
      el.className = 'pin' + (spec.organ ? ' organ' : '');
      el.textContent = spec.label;
      this.layer.appendChild(el);
      const normal = spec.dir ? new THREE.Vector3(...spec.dir).normalize() : null;   // outward direction of the anchor
      this.items.push({ spec, obj, normal, g, line, dot, el, w: 0, h: 0 });
    }
    // measure once (labels are static)
    requestAnimationFrame(() => this.items.forEach((it) => { it.w = it.el.offsetWidth; it.h = it.el.offsetHeight; }));
  }
  /** Project anchors and lay out labels. `center` = model centre in world space, `xray` = current shell opacity. */
  update(camera, width, height, center, xray, xrayPickMax, avoid = null) {
    if (!this.visible || !this.items.length) return;
    _c.copy(center).project(camera);
    const cx = (_c.x * 0.5 + 0.5) * width, cy = (-_c.y * 0.5 + 0.5) * height;
    const placed = [];
    for (const it of this.items) {
      const show = !it.spec.organ || xray <= xrayPickMax;
      it.obj.getWorldPosition(_v);
      // surface anchors facing away from the camera are on the far side of the specimen: dim them
      const behind = !!it.normal && _toAnchor.copy(_v).sub(camera.position).normalize().dot(it.normal) > 0.2;
      _v.project(camera);
      const on = show && _v.z < 1 && Math.abs(_v.x) < 1.2 && Math.abs(_v.y) < 1.2;
      it.g.style.display = it.el.style.display = on ? '' : 'none';
      if (!on) continue;
      const ax = (_v.x * 0.5 + 0.5) * width, ay = (-_v.y * 0.5 + 0.5) * height;
      // push the label outward from the specimen centre, biased upward
      let dx = ax - cx, dy = ay - cy;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      const side = dx >= 0 ? 1 : -1;
      const reach = 46 + Math.min(40, len * 0.15);
      let lx = ax + dx * reach + side * 18, ly = ay + dy * reach * 0.8 - 14;
      placed.push({ it, ax, ay, lx, ly, side, behind });
    }
    // simple vertical de-overlap per side
    for (const s of [-1, 1]) {
      const col = placed.filter((p) => p.side === s).sort((a, b) => a.ly - b.ly);
      for (let i = 1; i < col.length; i++) {
        const gap = (col[i - 1].it.h || 22) + 6;
        if (col[i].ly - col[i - 1].ly < gap) col[i].ly = col[i - 1].ly + gap;
      }
    }
    for (const p of placed) {
      const { it, ax, ay, side, behind } = p;
      const w = it.w || 80, h = it.h || 22;
      let lx = Math.min(width - w - 6, Math.max(6, side > 0 ? p.lx : p.lx - w));
      const ly = Math.min(height - h - 6, Math.max(6, p.ly - h / 2));
      // keep labels out from under the inspector card (avoid = {left, top, right, bottom} in container px)
      if (avoid && lx + w > avoid.left - 6 && lx < avoid.right && ly + h > avoid.top && ly < avoid.bottom) lx = Math.max(6, avoid.left - w - 10);
      it.el.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px)`;
      const ex = side > 0 ? lx : lx + w, ey = ly + h / 2;
      it.line.setAttribute('x1', ax.toFixed(1)); it.line.setAttribute('y1', ay.toFixed(1));
      it.line.setAttribute('x2', ex.toFixed(1)); it.line.setAttribute('y2', ey.toFixed(1));
      it.dot.setAttribute('cx', ax.toFixed(1)); it.dot.setAttribute('cy', ay.toFixed(1));
      it.el.classList.toggle('back', behind);
      it.g.classList.toggle('back', behind);
    }
  }
}
