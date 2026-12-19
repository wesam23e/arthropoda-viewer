"""Scorpion (Chelicerata variant 'scorpion'): pincer pedipalps, 7-segment mesosoma, 5-segment tail (metasoma)
curled over the back, venom stinger, comb-like pectines underneath."""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *

M = Model('Scorpion')
shell = M.material('chitin', rough=0.38, metal=0.05, clearcoat=0.6)
eye_m = M.material('eye', rough=0.1, clearcoat=1.0)
AMBER, GOLD, BROWN, DARK, PALE = hexc('#b8862e'), hexc('#d8b04a'), hexc('#6a4618'), hexc('#2a1a0a'), hexc('#e8d8a0')


def tergites(x0, n, step):
    def f(p):
        k = (x0 - p.x) / step
        edge = smooth((k - math.floor(k) - 0.85) * 12)
        return mix3(mix3(AMBER, GOLD, smooth(p.y * 6 - 0.4)), BROWN, 0.6 * edge)
    return f


# ---------------------------------------------------------------- prosoma (carapace) + eyes + chelicerae
car = M.part('Shell_Carapace', shell)
M.ellipsoid(car, (0.72, 0.12, 0), (0.28, 0.11, 0.24), lambda p: mix3(AMBER, BROWN, 0.5 * math.exp(-(p.z / 0.05) ** 2) * (p.y > 0.18)),
            prof=lambda t, d: (1, 1 - 0.55 * max(0, -d.y), 0.75 + 0.3 * (1 - t), 0), u=32, v=16)
eyes = M.part('Shell_Eyes', eye_m)
for s in (1, -1):
    M.ellipsoid(eyes, (0.76, 0.23, 0.035 * s), (0.025, 0.02, 0.022), DARK, u=10, v=8)          # median eyes on a small mound
    for k in range(3):
        M.ellipsoid(eyes, (0.95 - k * 0.025, 0.15, (0.15 + k * 0.012) * s), (0.012, 0.01, 0.012), DARK, u=8, v=6)   # lateral eyes
chel = M.part('Shell_Chelicerae', shell)
for s in (1, -1):
    M.ellipsoid(chel, (1.02, 0.1, 0.045 * s), (0.06, 0.04, 0.035), GOLD, u=14, v=8)
    M.tube(chel, [(1.07, 0.1, 0.05 * s), (1.12, 0.09, 0.03 * s)], [0.018, 0.005], DARK, sides=6)
    M.tube(chel, [(1.07, 0.08, 0.05 * s), (1.11, 0.075, 0.035 * s)], [0.014, 0.004], DARK, sides=6)

# ---------------------------------------------------------------- mesosoma (7 tergites)
mes = M.part('Shell_Mesosoma', shell)
M.ellipsoid(mes, (0.07, 0.11, 0), (0.52, 0.12, 0.27), tergites(0.47, 7, 0.135),
            prof=lambda t, d: (1, (1 - 0.5 * max(0, -d.y)) * (1 + 0.05 * math.cos(t * 7 * TAU)) * (0.7 + 0.3 * math.sin(t * math.pi)), 0.75 + 0.3 * math.sin(t * math.pi), 0), u=56, v=18)

# ---------------------------------------------------------------- metasoma: 5 segments curling up over the back, then the stinger
curve = catmull([(-0.4, 0.12, 0), (-0.62, 0.32, 0), (-0.68, 0.62, 0), (-0.54, 0.9, 0), (-0.28, 1.04, 0), (-0.02, 1.0, 0)], 20)
# arc-length positions of the segment joints
lens = [0.0]
for a, b in zip(curve, curve[1:]):
    lens.append(lens[-1] + (b - a).length)
total = lens[-1]


def at(t):
    L = t * total
    for i in range(len(lens) - 1):
        if lens[i + 1] >= L:
            f = (L - lens[i]) / max(1e-6, lens[i + 1] - lens[i])
            return curve[i].lerp(curve[i + 1], f)
    return curve[-1]


meta = M.part('Shell_Metasoma', shell)
for k in range(5):
    t0, t1 = k / 5, (k + 1) / 5
    pts = [at(t0 + (t1 - t0) * j / 6) for j in range(7)]
    r = 0.075 - k * 0.005
    M.tube(meta, pts, [r * 0.8, r, r * 1.08, r * 1.1, r * 1.05, r, r * 0.8],
           lambda p, k=k: mix3(AMBER, BROWN, 0.25 + 0.12 * k), sides=12, flat=0.85)
sting = M.part('Shell_Stinger', shell)
end, prev = curve[-1], curve[-3]
d = (end - prev).normalized()
bulb = end + d * 0.08
M.ellipsoid(sting, bulb, (0.1, 0.065, 0.06), lambda p: mix3(GOLD, AMBER, 0.4), rot=Matrix.Rotation(math.atan2(d.y, d.x), 3, 'Z'), u=20, v=12)
tip = [bulb + d * 0.08, bulb + d * 0.15 + Vector((0, -0.04, 0)), bulb + d * 0.17 + Vector((0, -0.12, 0))]
M.tube(sting, tip, [0.03, 0.016, 0.003], lambda p: mix3(BROWN, DARK, 0.7), sides=8, smooth_n=4)

# ---------------------------------------------------------------- pedipalps with chelae
palps = M.part('Shell_Pedipalps', shell)
for s in (1, -1):
    base = Vector((0.92, 0.07, 0.15 * s))
    femur = Vector((1.1, 0.16, 0.42 * s))
    patella = Vector((1.34, 0.16, 0.44 * s))
    M.leg(palps, [base, base + Vector((0.05, 0.02, 0.06 * s)), femur, patella], [0.045, 0.042, 0.04, 0.045], [AMBER, AMBER, AMBER], sides=10, bulge=0.25)
    fwd = Vector((0.85, 0, -0.35 * s)).normalized()
    hand = patella + fwd * 0.17
    M.ellipsoid(palps, hand, (0.16, 0.085, 0.09), lambda p: mix3(GOLD, BROWN, smooth((abs(p.z) - 0.3) * 4) * 0.4),
                rot=Matrix.Rotation(math.atan2(0.35 * s, 0.85), 3, 'Y'), u=24, v=14)
    root = hand + fwd * 0.13
    for dz, curve_ in ((0.025, -0.02), (-0.025, 0.02)):   # fixed + movable finger
        side = Vector((-fwd.z, 0, fwd.x)) * dz * 2
        pts = [root + side, root + fwd * 0.12 + side * 0.8 + Vector((0, 0.005, 0)), root + fwd * 0.24 + side * 0.2 + Vector((0, 0.0, 0))]
        M.tube(palps, pts, [0.03, 0.02, 0.005], lambda p: mix3(BROWN, DARK, 0.6), sides=8, smooth_n=4)

# ---------------------------------------------------------------- walking legs + pectines
legs = M.part('Shell_WalkingLegs', shell)
for s in (1, -1):
    for cx, ang, sc in ((0.78, 50, 0.85), (0.66, 82, 0.9), (0.54, 110, 0.95), (0.42, 135, 1.05)):
        a = math.radians(ang)
        out = Vector((math.cos(a), 0, math.sin(a) * s)).normalized()
        base = Vector((cx, 0.02, 0.15 * s))
        p1 = base + out * 0.1
        p2 = p1 + out * 0.2 * sc + Vector((0, 0.18 * sc, 0))
        p3 = p2 + out * 0.2 * sc + Vector((0, -0.14 * sc, 0))
        p4 = p3 + out * 0.14 * sc + Vector((0, -0.12 * sc, 0))
        p5 = p4 + out * 0.08 * sc + Vector((0, -0.02, 0))
        M.leg(legs, [base, p1, p2, p3, p4, p5], [0.035, 0.034, 0.03, 0.024, 0.016, 0.01], [GOLD, AMBER, AMBER, GOLD, GOLD], sides=8, bulge=0.22)
pect = M.part('Shell_Pectines', shell)
for s in (1, -1):
    spine = [Vector((0.38, -0.01, 0.03 * s)), Vector((0.3, -0.015, 0.12 * s)), Vector((0.22, -0.01, 0.2 * s))]
    M.tube(pect, spine, [0.014, 0.014, 0.01], PALE, sides=6, smooth_n=3)
    for k in range(12):
        q = spine[0].lerp(spine[2], k / 11)
        M.tube(pect, [q, q + Vector((-0.04, -0.012, 0.0))], [0.007, 0.003], PALE, sides=4)

# ================================================================== organs
nerve, nc = M.organ('NerveCord', '#f3e7b5', 'nervous', 'Brain & ventral nerve cord')
M.ellipsoid(nerve, (0.72, 0.07, 0), (0.12, 0.04, 0.08), nc, u=16, v=8)       # fused brain + suboesophageal mass
for s in (1, -1):
    M.tube(nerve, [(0.62, 0.05, 0.008 * s), (0.3, 0.04, 0.01 * s), (-0.1, 0.04, 0.01 * s), (-0.38, 0.1, 0.008 * s)], [0.006] * 4, nc, sides=5, smooth_n=4)
for k in range(5):   # ganglia continue into the tail
    M.ellipsoid(nerve, at(0.05 + k * 0.19) + Vector((0, 0, 0)), (0.02, 0.02, 0.02), nc, u=8, v=6)
M.tube(nerve, [at(t / 10) for t in range(10)], [0.005] * 10, nc, sides=5)
for x in (0.3, 0.1, -0.1):
    M.ellipsoid(nerve, (x, 0.04, 0), (0.02, 0.012, 0.025), nc, u=8, v=6)

for side, name in ((1, 'BookLung_R'), (-1, 'BookLung_L')):
    lung, lc = M.organ(name, '#7cc8ff', 'respiration', 'Book lungs (4 pairs)')
    for k in range(4):            # one lung per mesosomal segment 3-6, each a stack of thin plates
        x = 0.24 - k * 0.135
        for j in range(5):
            M.ellipsoid(lung, (x - j * 0.008, 0.02 + j * 0.008, 0.13 * side), (0.008, 0.008, 0.05), mix3(lc, hexc('#d6f0ff'), 0.3 * (j % 2)), u=8, v=6)

heart, hc = M.organ('Heart', '#f0566b', 'circulatory', 'Tubular heart')
M.tube(heart, [(-0.3, 0.13, 0), (-0.15, 0.17, 0), (0.1, 0.19, 0), (0.4, 0.17, 0), (0.6, 0.14, 0), (0.85, 0.1, 0)],
       lambda t: (0.022 + 0.008 * abs(math.sin(t * 40))) if t < 0.6 else 0.009, hc, sides=8, smooth_n=6)

gut, gc = M.organ('Gut', '#a7c957', 'digestive', 'Midgut & intestine')
M.tube(gut, [(1.0, 0.07, 0), (0.8, 0.1, 0), (0.55, 0.11, 0), (0.2, 0.1, 0), (-0.2, 0.1, 0), (-0.4, 0.12, 0)], [0.015, 0.02, 0.03, 0.035, 0.03, 0.018], gc, sides=10, smooth_n=5)
M.tube(gut, [at(t / 12) for t in range(12)] + [at(0.99)], [0.012] * 13, gc, sides=6)
for k in range(5):          # digestive diverticula filling the mesosoma
    for s in (1, -1):
        x = 0.38 - k * 0.15
        M.ellipsoid(gut, (x, 0.12, 0.1 * s), (0.06, 0.04, 0.07), mix3(gc, hexc('#6a8a2a'), 0.3), u=12, v=8)

mal, mc = M.organ('MalpighianTubules', '#f2c94c', 'excretion', 'Malpighian tubules')
for k in range(4):
    pts = [(-0.3, 0.1, 0)]
    for j in range(1, 6):
        pts.append((-0.3 + 0.1 * j, 0.1 + 0.04 * math.sin(j + k), 0.17 * math.sin(j * 0.8 + k * 1.6)))
    M.tube(mal, pts, [0.008] * 6, mc, sides=5, smooth_n=5)

cox, xc = M.organ('CoxalGlands', '#f2c94c', 'excretion', 'Coxal glands')
for s in (1, -1):
    pts = [(0.72 - 0.15 * (k / 15), 0.04 + 0.015 * math.sin(k * 2.2), (0.15 + 0.015 * math.cos(k * 2.2)) * s) for k in range(16)]
    M.tube(cox, pts, [0.01] * 16, xc, sides=6)

ven, vc = M.organ('StingVenomGlands', '#c39bf0', 'other', 'Venom glands (telson)')
for s in (1, -1):
    M.ellipsoid(ven, bulb + Vector((0, 0, 0.022 * s)), (0.06, 0.035, 0.02), vc, rot=Matrix.Rotation(math.atan2(d.y, d.x), 3, 'Z'), u=14, v=8)
M.tube(ven, [bulb + d * 0.04, tip[1]], [0.008, 0.004], vc, sides=5)

print(M.finish(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'scorpion.glb'), {'view': [2.4, 2.4, 3.6], 'zoom': 1.05}))
