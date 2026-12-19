"""Wolf-spider-style spider (main Chelicerata model). Part names match the old code-built spider."""
import sys, math, random
sys.path.insert(0, __import__('os').path.dirname(__file__))
from blib import *

random.seed(7)
M = Model('Spider')
shell = M.material('chitin', rough=0.55, metal=0.05, clearcoat=0.25)
eye_m = M.material('eye', rough=0.08, clearcoat=1.0)
hair_m = M.material('hair', rough=0.8)
DARK, BROWN, TAN, CREAM = hexc('#2a1d14'), hexc('#5e4029'), hexc('#9a7650'), hexc('#cdb48a')

# ---------------------------------------------------------------- prosoma
def cephcol(p):
    # dark carapace with a pale median band and radiating dark striae from the fovea
    band = math.exp(-(p.z / 0.09) ** 2)
    ang = math.atan2(p.z, p.x - 0.4)
    stria = 0.5 + 0.5 * math.cos(ang * 8)
    edge = smooth((abs(p.z) - 0.3) / 0.1)
    c = mix3(BROWN, DARK, 0.5 * stria)
    c = mix3(c, TAN, band * 0.9)
    return mix3(c, CREAM, 0.6 * edge)


ceph = M.part('Shell_Cephalothorax', shell)
M.ellipsoid(ceph, (0.45, 0.24, 0), (0.52, 0.2, 0.42), cephcol,
            prof=lambda t, d: (1, (1 - 0.6 * max(0, -d.y)) * (0.75 + 0.45 * smooth((t - 0.35) * 2.5)), 0.7 + 0.35 * math.sin(min(1, t * 1.3) * math.pi * 0.85), 0.02 + 0.04 * smooth((t - 0.5) * 3)), u=48, v=24)
# sternum + labium underneath
M.ellipsoid(ceph, (0.45, 0.08, 0), (0.3, 0.04, 0.24), hexc('#3a2a1c'), u=24, v=10)

eyes = M.part('Shell_Eyes', eye_m)
for x, y, z, r in ((0.95, 0.38, 0.05, 0.022), (0.95, 0.38, 0.13, 0.02),     # front row of four small eyes
                   (0.88, 0.47, 0.08, 0.05),                                  # big posterior-median eyes
                   (0.72, 0.5, 0.15, 0.04)):                                   # posterior-lateral eyes
    for s in (1, -1):
        M.ellipsoid(eyes, (x, y, z * s), (r, r, r), lambda p: mix3(hexc('#05080a'), hexc('#3a4a50'), smooth((p.y - y - r * 0.4) / (r * 0.5))), u=14, v=10)

fang = M.part('Shell_Fangs', shell)
for s in (1, -1):
    # stout chelicera base, then a curved fang folding inward under it
    M.ellipsoid(fang, (0.98, 0.18, 0.09 * s), (0.1, 0.16, 0.085), lambda p: mix3(DARK, BROWN, smooth((p.y - 0.1) * 4)),
                rot=Matrix.Rotation(math.radians(-25), 3, 'Z'), u=20, v=12)
    M.tube(fang, [(1.04, 0.05, 0.1 * s), (1.08, -0.02, 0.07 * s), (1.06, -0.05, 0.02 * s)], [0.025, 0.016, 0.004], hexc('#120c08'), sides=7, smooth_n=4)

# ---------------------------------------------------------------- opisthosoma + pedicel + spinnerets
def abdcol(p):
    cx = p.x + 0.82
    heart = math.exp(-(p.z / (0.08 + 0.05 * smooth(-cx * 3))) ** 2) * (cx > -0.1) * (p.y > 0.4)
    chev = (math.cos((cx * 10) + abs(p.z) * 12) > 0.75) * (cx < 0) * (p.y > 0.35)
    side = smooth((abs(p.z) - 0.35) / 0.12)
    c = mix3(BROWN, DARK, 0.35 + 0.3 * math.sin(p.x * 31 + p.z * 17) ** 2)
    c = mix3(c, DARK, 0.8 * heart)
    c = mix3(c, TAN, 0.7 * chev)
    return mix3(c, CREAM, 0.45 * side * (p.y < 0.35))


abd = M.part('Shell_Abdomen', shell)
M.ellipsoid(abd, (-0.82, 0.33, 0), (0.6, 0.45, 0.43), abdcol, prof=lambda t, d: (1, 1, 0.8 + 0.25 * math.sin(t * math.pi * 0.9), 0), u=48, v=26)
M.tube(abd, [(-0.02, 0.22, 0), (-0.12, 0.25, 0), (-0.26, 0.27, 0)], [0.07, 0.055, 0.08], DARK, sides=10)   # pedicel

spin = M.part('Shell_Spinnerets', shell)
for s, y, l in ((1, 0.2, 0.12), (-1, 0.2, 0.12), (1, 0.28, 0.1), (-1, 0.28, 0.1)):
    a = Vector((-1.38, y, 0.04 * s))
    M.tube(spin, [a, a + Vector((-l, -0.01, 0.02 * s))], [0.026, 0.014], TAN, sides=8)
M.ellipsoid(spin, (-1.4, 0.24, 0), (0.035, 0.03, 0.03), TAN, u=10, v=8)

# ---------------------------------------------------------------- legs + pedipalps
legs = M.part('Shell_Legs', shell)
hair = M.part('Shell_Hair', hair_m)
SEG = [DARK, BROWN, BROWN, CREAM, BROWN, TAN, DARK]


def add_hair(a, b, r, n):
    a, b = Vector(a), Vector(b)
    axis = (b - a).normalized()
    side = axis.cross(Vector((0, 1, 0)))
    if side.length < 1e-3:
        side = Vector((1, 0, 0))
    side.normalize()
    up = side.cross(axis)
    for _ in range(n):
        t = random.uniform(0.1, 0.9)
        ang = random.uniform(0, TAU)
        d = side * math.cos(ang) + up * math.sin(ang)
        root = a.lerp(b, t) + d * r * 0.9
        tip = root + d * r * 1.6 + axis * r * 1.4
        M.tube(hair, [root, tip], [r * 0.18, r * 0.04], mix3(TAN, DARK, random.random()), sides=3, cap=False)


for s in (1, -1):
    for i, (cx, ang, scale) in enumerate(((0.72, 38, 1.05), (0.56, 75, 0.95), (0.4, 108, 0.9), (0.26, 142, 1.12))):
        a = math.radians(ang)
        out = Vector((math.cos(a), 0, math.sin(a) * s)).normalized()
        base = Vector((cx, 0.1, 0.24 * s))
        p1 = base + out * 0.1 + Vector((0, 0.02, 0))                 # coxa
        p2 = p1 + out * 0.08 + Vector((0, 0.04, 0))                   # trochanter
        p3 = p2 + out * 0.48 * scale + Vector((0, 0.42 * scale, 0))   # femur up to the knee
        p4 = p3 + out * 0.13 * scale + Vector((0, 0.02, 0))           # patella
        p5 = p4 + out * 0.42 * scale + Vector((0, -0.34 * scale, 0))  # tibia
        p6 = p5 + out * 0.36 * scale + Vector((0, -0.3 * scale, 0))   # metatarsus
        p7 = p6 + out * 0.17 * scale + Vector((0, -0.05, 0))          # tarsus
        pts = [base, p1, p2, p3, p4, p5, p6, p7]
        rads = [0.06, 0.058, 0.052, 0.046, 0.044, 0.036, 0.026, 0.018]
        M.leg(legs, pts, rads, SEG, sides=10, bulge=0.2)
        for k in range(2, 7):
            add_hair(pts[k], pts[k + 1], rads[k], 9)
        for k in (1, -1):   # tarsal claws
            M.tube(legs, [p7, p7 + out * 0.04 + Vector((0, -0.03, 0.015 * k))], [0.008, 0.002], DARK, sides=5)
    # pedipalps: short leg-like feelers beside the chelicerae
    base = Vector((0.88, 0.1, 0.17 * s))
    out = Vector((0.85, 0, 0.5 * s)).normalized()
    pts = [base, base + out * 0.12 + Vector((0, 0.12, 0)), base + out * 0.24 + Vector((0, 0.16, 0)), base + out * 0.36 + Vector((0, 0.02, 0)), base + out * 0.44 + Vector((0, -0.12, 0))]
    M.leg(legs, pts, [0.04, 0.036, 0.034, 0.03, 0.026], [DARK, BROWN, CREAM, BROWN], sides=9, bulge=0.2)
    for k in range(1, 4):
        add_hair(pts[k], pts[k + 1], 0.032, 6)

# ================================================================== organs
brain, bc = M.organ('Brain', '#f3e7b5', 'nervous', 'Fused brain (CNS)')
M.ellipsoid(brain, (0.55, 0.14, 0), (0.2, 0.06, 0.14), bc, u=20, v=10)
M.ellipsoid(brain, (0.74, 0.22, 0), (0.08, 0.07, 0.08), bc, u=14, v=8)
for s in (1, -1):
    for cx, ang in ((0.72, 38), (0.56, 75), (0.4, 108), (0.26, 142)):
        a = math.radians(ang)
        M.tube(brain, [(0.5 + (cx - 0.5) * 0.5, 0.14, 0.08 * s), (cx + math.cos(a) * 0.06, 0.12, (0.24 + math.sin(a) * 0.05) * s)], [0.014, 0.008], bc, sides=5)
M.tube(brain, [(0.36, 0.15, 0), (0.0, 0.22, 0), (-0.35, 0.22, 0)], [0.012, 0.01, 0.006], bc, sides=5, smooth_n=3)    # abdominal nerve

stom, stc = M.organ('SuckingStomach', '#8fbf4a', 'digestive', 'Sucking stomach')
M.ellipsoid(stom, (0.42, 0.25, 0), (0.12, 0.07, 0.1), stc, u=18, v=10)
for k in range(3):   # dilator muscles to the carapace
    for s in (1, -1, 0) if k == 1 else (1, -1):
        M.tube(stom, [(0.36 + k * 0.06, 0.28, 0.04 * s), (0.34 + k * 0.08, 0.4, 0.07 * s)], [0.018, 0.015], hexc('#d98c6a'), sides=6)

gut, gc = M.organ('Gut', '#a7c957', 'digestive', 'Midgut & digestive caeca')
M.tube(gut, [(0.98, 0.06, 0), (0.75, 0.16, 0), (0.55, 0.22, 0), (0.42, 0.25, 0)], [0.016, 0.016, 0.016, 0.02], gc, sides=8, smooth_n=4)
M.tube(gut, [(0.32, 0.25, 0), (0.0, 0.23, 0), (-0.3, 0.27, 0), (-0.7, 0.3, 0), (-1.1, 0.3, 0), (-1.3, 0.28, 0)], [0.022, 0.02, 0.025, 0.03, 0.035, 0.02], gc, sides=10, smooth_n=6)
for k in range(9):          # branching digestive caeca filling the abdomen
    x = -0.45 - k * 0.09
    for s in (1, -1):
        M.tube(gut, [(x, 0.3, 0.02 * s), (x - 0.04, 0.36 + 0.06 * math.sin(k), 0.22 * s), (x - 0.02, 0.48, 0.3 * s)], [0.03, 0.04, 0.025], gc, sides=8, smooth_n=3)
for s in (1, -1):           # caeca reaching into the prosoma
    M.tube(gut, [(0.42, 0.25, 0.05 * s), (0.55, 0.26, 0.2 * s), (0.75, 0.25, 0.22 * s)], [0.02, 0.025, 0.015], gc, sides=7, smooth_n=3)

heart, hc = M.organ('Heart', '#f0566b', 'circulatory', 'Tubular heart')
M.tube(heart, [(-1.18, 0.5, 0), (-0.9, 0.62, 0), (-0.6, 0.6, 0), (-0.38, 0.45, 0), (-0.2, 0.28, 0), (0.0, 0.23, 0), (0.3, 0.3, 0), (0.6, 0.3, 0)],
       lambda t: (0.04 + 0.01 * math.sin(t * 40)) * (1 - smooth((t - 0.3) * 5)) + 0.012, hc, sides=10, smooth_n=8)

for side, name in ((1, 'BookLung_R'), (-1, 'BookLung_L')):
    lung, lc = M.organ(name, '#7cc8ff', 'respiration', 'Book lung')
    for k in range(9):   # stacked lamellae ("pages")
        M.ellipsoid(lung, (-0.5 - k * 0.014, 0.1 + k * 0.012, 0.15 * side), (0.012, 0.012, 0.075), mix3(lc, hexc('#d6f0ff'), 0.3 * (k % 2)), u=10, v=8,
                    rot=Matrix.Rotation(math.radians(55), 3, 'Z'))
    M.ellipsoid(lung, (-0.51, 0.14, 0.15 * side), (0.08, 0.06, 0.09), mix3(lc, hexc('#ffffff'), 0.15), u=14, v=8)   # air chamber (atrium)

silk, sc = M.organ('SilkGlands', '#c39bf0', 'other', 'Silk glands')
for s in (1, -1):
    # major ampullate glands: long tail, wide sac, thin duct folding back to the spinnerets
    M.tube(silk, [(-0.55, 0.2, 0.12 * s), (-0.8, 0.18, 0.18 * s), (-1.0, 0.15, 0.14 * s), (-1.1, 0.2, 0.06 * s), (-1.0, 0.24, 0.03 * s), (-1.25, 0.22, 0.03 * s), (-1.38, 0.22, 0.03 * s)],
           [0.02, 0.05, 0.055, 0.03, 0.012, 0.01, 0.008], sc, sides=8, smooth_n=6)
    for k in range(10):   # aciniform & piriform gland clusters
        M.ellipsoid(silk, (-1.12 - random.random() * 0.15, 0.1 + random.random() * 0.12, (0.05 + random.random() * 0.12) * s), (0.025, 0.025, 0.025), sc, u=10, v=6)

cox, xc = M.organ('CoxalGlands', '#f2c94c', 'excretion', 'Coxal glands')
for s in (1, -1):
    pts = []
    for k in range(18):
        a = k / 17 * 3 * TAU
        pts.append((0.42 + 0.22 * (k / 17) - 0.1, 0.13 + 0.025 * math.sin(a), (0.25 + 0.025 * math.cos(a)) * s))
    M.tube(cox, pts, [0.014] * len(pts), xc, sides=6)
    M.ellipsoid(cox, (0.5, 0.12, 0.28 * s), (0.04, 0.03, 0.03), xc, u=10, v=6)

mal, mc = M.organ('MalpighianTubules', '#f2c94c', 'excretion', 'Malpighian tubules')
for k in range(4):
    pts = [(-1.15, 0.28, 0)]
    for j in range(1, 7):
        pts.append((-1.15 + 0.12 * j * (1 if k < 2 else 0.7), 0.3 + 0.1 * math.sin(j + k), 0.22 * math.sin(j * 0.8 + k * 1.6)))
    M.tube(mal, pts, [0.01] * 7, mc, sides=5, smooth_n=5)

ven, vc = M.organ('VenomGlands', '#e06fa8', 'other', 'Venom glands')
for s in (1, -1):
    M.ellipsoid(ven, (0.82, 0.25, 0.08 * s), (0.13, 0.05, 0.045), vc, u=16, v=8)
    M.tube(ven, [(0.94, 0.24, 0.09 * s), (1.0, 0.15, 0.1 * s), (1.05, 0.04, 0.09 * s)], [0.012, 0.01, 0.006], vc, sides=5, smooth_n=3)

print(M.finish('../../models/spider.glb', {'view': [2.6, 2.8, 3.4], 'zoom': 1.15}))
