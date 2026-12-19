"""Tiny modelling kit on top of Blender's bpy/bmesh for the Arthropoda viewer.

All coordinates are given in the *viewer* frame: head = +X, up = +Y, animal's right side = +Z.
They are converted to Blender's Z-up frame on creation; the glTF exporter converts back.
Each named part (Shell_*, Organ_*) becomes ONE Blender object -> one glTF node -> one three.js mesh.
"""
import bpy, bmesh, math, json
from mathutils import Vector, Matrix, Color

TAU = math.tau


def to_b(p):
    return Vector((p[0], -p[2], p[1]))


def lerp(a, b, t):
    return a + (b - a) * t


def smooth(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def mix3(a, b, t):
    return tuple(lerp(a[i], b[i], t) for i in range(3))


def hexc(h):
    h = h.lstrip('#')
    c = tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return tuple(x ** 2.2 for x in c)          # sRGB -> linear (vertex colours are stored linear)


def catmull(pts, n=8):
    """Smooth a polyline through its points (Catmull-Rom), n samples per span."""
    pts = [Vector(p) for p in pts]
    if len(pts) < 3:
        return pts
    P = [pts[0] * 2 - pts[1]] + pts + [pts[-1] * 2 - pts[-2]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-2])
    return out


class Model:
    def __init__(self, name):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.name = name
        self.parts = {}      # name -> dict(bm, col, mat, info)
        self.mats = {}

    # ------------------------------------------------------------------ materials
    def material(self, key, rough=0.45, metal=0.0, emit=None, alpha=1.0, double=False, clearcoat=0.0, extras=None):
        if key in self.mats:
            return self.mats[key]
        m = bpy.data.materials.new(key)
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes['Principled BSDF']
        attr = nt.nodes.new('ShaderNodeVertexColor')
        attr.layer_name = 'Col'
        nt.links.new(attr.outputs['Color'], bsdf.inputs['Base Color'])
        bsdf.inputs['Roughness'].default_value = rough
        bsdf.inputs['Metallic'].default_value = metal
        if clearcoat:
            bsdf.inputs['Coat Weight'].default_value = clearcoat
            bsdf.inputs['Coat Roughness'].default_value = 0.25
        if emit is not None:
            bsdf.inputs['Emission Color'].default_value = (*[c * 0.5 for c in emit], 1)
            bsdf.inputs['Emission Strength'].default_value = 1.0
        if alpha < 1:
            bsdf.inputs['Alpha'].default_value = alpha
            m.surface_render_method = 'BLENDED'
        m.use_backface_culling = not double
        for k, v in (extras or {}).items():
            m[k] = v
        self.mats[key] = m
        return m

    def part(self, name, mat, info=None):
        if name not in self.parts:
            bm = bmesh.new()
            self.parts[name] = dict(bm=bm, col=bm.loops.layers.float_color.new('Col'), mat=mat, info=info)
        return self.parts[name]

    def organ(self, name, color, system, label):
        c = hexc(color)
        mat = self.material('organ_' + name, rough=0.42, emit=c, clearcoat=0.5)
        return self.part('Organ_' + name, mat, dict(label=label, system=system)), c

    # ------------------------------------------------------------------ geometry
    def _merge(self, P, tmp, colfn):
        """Append temp bmesh (verts already in viewer coords) to part P, colouring with colfn(pos)->rgb."""
        vmap = {}
        bm = P['bm']
        for v in tmp.verts:
            vmap[v] = bm.verts.new(to_b(v.co))
        for f in tmp.faces:
            try:
                nf = bm.faces.new([vmap[v] for v in f.verts])
            except ValueError:
                continue
            nf.smooth = True
            for loop, src in zip(nf.loops, f.verts):
                c = colfn(src.co) if callable(colfn) else colfn
                loop[P['col']] = (*c, 1.0)
        tmp.free()

    def blob(self, P, shape, color, u=40, v=24, quad=False):
        """Deformed unit sphere. shape(dir: Vector on unit sphere) -> viewer-frame Vector."""
        tmp = bmesh.new()
        bmesh.ops.create_uvsphere(tmp, u_segments=u, v_segments=v, radius=1.0)
        for vert in tmp.verts:
            d = vert.co.copy()
            # bmesh sphere is Z-polar; make X the polar axis so profiles run head-to-tail
            d = Vector((d.z, d.y, -d.x))   # a proper rotation (a plain swap would mirror and flip the faces)
            vert.co = shape(d)
        self._merge(P, tmp, color)

    def ellipsoid(self, P, c, r, color, prof=None, u=40, v=24, rot=None):
        """Ellipsoid centred c with radii r=(rx,ry,rz). prof(t, dir)->(sx, sy, sz) scales by t in [0,1] tail->head."""
        c = Vector(c)
        R = rot or Matrix.Identity(3)

        def shape(d):
            t = (d.x + 1) / 2
            s = prof(t, d) if prof else (1, 1, 1)
            p = Vector((d.x * r[0], d.y * r[1] * s[1], d.z * r[2] * s[2]))
            if len(s) > 3:
                p.y += s[3]
            return c + R @ p
        self.blob(P, shape, color, u, v)

    def tube(self, P, pts, radii, color, sides=10, cap=True, smooth_n=0, flat=1.0):
        """Generalised cylinder along pts (viewer coords). radii: list matching pts or callable(t)."""
        pts = [Vector(p) for p in pts]
        if smooth_n:
            rr = radii if callable(radii) else None
            if not callable(radii):
                src = list(radii)
                L = len(src)
                rr = lambda t: (lambda x: lerp(src[int(x)], src[min(int(x) + 1, L - 1)], x - int(x)))(t * (L - 1))
            pts = catmull(pts, smooth_n)
            radii = rr
        n = len(pts)
        rad = [radii(i / (n - 1)) for i in range(n)] if callable(radii) else list(radii)
        tmp = bmesh.new()
        # parallel-transport frames
        tangents = []
        for i in range(n):
            a, b = pts[max(i - 1, 0)], pts[min(i + 1, n - 1)]
            tangents.append((b - a).normalized())
        up = Vector((0, 1, 0)) if abs(tangents[0].y) < 0.9 else Vector((1, 0, 0))
        nrm = tangents[0].cross(up).normalized()
        rings = []
        for i in range(n):
            if i:
                axis = tangents[i - 1].cross(tangents[i])
                if axis.length > 1e-6:
                    ang = tangents[i - 1].angle(tangents[i])
                    nrm = Matrix.Rotation(ang, 3, axis.normalized()) @ nrm
            bin_ = tangents[i].cross(nrm).normalized()
            ring = []
            for k in range(sides):
                a = TAU * k / sides
                off = nrm * math.cos(a) * rad[i] + bin_ * math.sin(a) * rad[i] * flat
                ring.append(tmp.verts.new(pts[i] + off))
            rings.append(ring)
        for i in range(n - 1):
            for k in range(sides):
                k2 = (k + 1) % sides
                tmp.faces.new([rings[i][k], rings[i][k2], rings[i + 1][k2], rings[i + 1][k]])
        if cap:
            for end, ring, dirn in ((0, rings[0], -tangents[0]), (1, rings[-1], tangents[-1])):
                tip = tmp.verts.new((pts[0] if end == 0 else pts[-1]) + dirn * (rad[0] if end == 0 else rad[-1]) * 0.6)
                for k in range(sides):
                    k2 = (k + 1) % sides
                    vs = [ring[k], ring[k2], tip] if end else [ring[k2], ring[k], tip]
                    tmp.faces.new(vs)
        self._merge(P, tmp, color)

    def leg(self, P, joints, radii, color, sides=9, bulge=0.25, gap=0.0):
        """Jointed limb: one slightly bulging tube per segment so the joints read clearly.
        joints: list of points; radii: radius at each joint. color may be a list (one per segment)."""
        for i in range(len(joints) - 1):
            a, b = Vector(joints[i]), Vector(joints[i + 1])
            ra, rb = radii[i], radii[i + 1]
            seg = [a.lerp(b, t) for t in (0, 0.12, 0.5, 0.88, 1)]
            mid = (ra + rb) / 2 * (1 + bulge)
            rs = [ra * 0.82, ra, mid, rb, rb * 0.82]
            c = color[i] if isinstance(color, list) else color
            self.tube(P, seg, rs, c, sides=sides)

    def sheet(self, P, fn, nu, nv, color, thick=0.0):
        """Parametric surface fn(u,v)->Vector, u,v in [0,1]. Double-sided material recommended.
        thick > 0 offsets a back layer along -Y so the sheet has a little body."""
        tmp = bmesh.new()
        grid = [[tmp.verts.new(fn(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
        for i in range(nu):
            for j in range(nv):
                tmp.faces.new([grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]])
        if thick:
            back = [[tmp.verts.new(grid[i][j].co + Vector((0, -thick, 0))) for j in range(nv + 1)] for i in range(nu + 1)]
            for i in range(nu):
                for j in range(nv):
                    tmp.faces.new([back[i][j + 1], back[i + 1][j + 1], back[i + 1][j], back[i][j]])
        self._merge(P, tmp, color)

    # ------------------------------------------------------------------ output
    def mirror_z(self, pts):
        return [(p[0], p[1], -p[2]) for p in pts]

    def finish(self, path, extras=None):
        root = bpy.data.objects.new(self.name, None)
        bpy.context.scene.collection.objects.link(root)
        for k, v in (extras or {}).items():
            root[k] = v
        stats = {}
        for name, P in self.parts.items():
            me = bpy.data.meshes.new(name)
            bmesh.ops.remove_doubles(P['bm'], verts=P['bm'].verts, dist=1e-5)
            bmesh.ops.recalc_face_normals(P['bm'], faces=P['bm'].faces)   # outward-facing for every closed piece
            P['bm'].to_mesh(me)
            P['bm'].free()
            me.materials.append(P['mat'])
            ob = bpy.data.objects.new(name, me)
            bpy.context.scene.collection.objects.link(ob)
            ob.parent = root
            if P['info']:
                ob['info'] = P['info']
            for k, v in P.get('extras', {}).items():
                ob[k] = v
            stats[name] = len(me.polygons)
        bpy.ops.export_scene.gltf(
            filepath=path, export_format='GLB', export_extras=True, export_yup=True,
            export_texcoords=False, export_normals=True, export_apply=False, export_animations=False,
            export_vertex_color='MATERIAL', export_all_vertex_colors=False, export_cameras=False, export_lights=False)
        return stats


def _hair_tube(M, P, root, d, length, r, color):
    tip = root + d * length
    M.tube(P, [root, root.lerp(tip, 0.5) + Vector((0, length * 0.15, 0)), tip], [r, r * 0.6, r * 0.15], color, sides=3, cap=False)


def fur_ellipsoid(M, P, c, rad, n, length, color, r=0.006, where=None, seed=1):
    """Short hairs sticking out of an ellipsoid surface (bee fuzz). where(p)->bool filters positions."""
    import random as _r
    rng = _r.Random(seed)
    c = Vector(c)
    k = 0
    while k < n:
        u = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))).normalized()
        p = c + Vector((u.x * rad[0], u.y * rad[1], u.z * rad[2]))
        if where and not where(p):
            continue
        nrm = Vector((u.x / rad[0], u.y / rad[1], u.z / rad[2])).normalized()
        d = (nrm + Vector((rng.uniform(-.4, .4), rng.uniform(-.2, .4), rng.uniform(-.4, .4)))).normalized()
        col = color(p) if callable(color) else color
        _hair_tube(M, P, p - nrm * 0.005, d, length * rng.uniform(0.6, 1.2), r, col)
        k += 1


def veined_wing(M, P, outline_fn, veins, base_col, vein_col, nu=36, nv=18, vein_w=0.012):
    """Membrane wing on a (u along span, v across chord) grid. veins: list of (v0, v1) lines in uv (straight or
    gently curving), plus crossveins as ('u', u0, v0, v1). Colour is lerped toward vein_col near any vein."""
    def col(u, v):
        d = 9.0
        for vn in veins:
            if vn[0] == 'u':
                _, u0, a, b = vn
                if a <= v <= b:
                    d = min(d, abs(u - u0))
            else:
                a, b = vn
                d = min(d, abs(v - lerp(a, b, u)))
        return mix3(base_col, vein_col, math.exp(-(d / vein_w) ** 2))
    store = {}

    def surf(u, v):
        p = outline_fn(u, v)
        store[(round(p.x, 5), round(p.y, 5), round(p.z, 5))] = col(u, v)
        return p
    M.sheet(P, surf, nu, nv, lambda p: store.get((round(p.x, 5), round(p.y, 5), round(p.z, 5)), base_col))
