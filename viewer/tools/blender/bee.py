"""Honeybee worker (Hexapoda variant 'bee'): fuzzy thorax, striped abdomen, two membrane wing pairs,
pollen baskets on the hind legs, barbed sting."""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *

M = Model('Bee')
shell = M.material('chitin', rough=0.4, metal=0.1, clearcoat=0.5)
fur_m = M.material('fur', rough=0.9)
eye_m = M.material('eye', rough=0.15, clearcoat=1.0)
wing_m = M.material('membrane', rough=0.2, alpha=0.4, double=True, extras={'baseOpacity': 0.4})
BLACK, GOLD, AMBER, FUZZ, POLLEN = hexc('#17120c'), hexc('#d9a12a'), hexc('#8a5a1a'), hexc('#c9a46a'), hexc('#f2b51e')

# ---------------------------------------------------------------- head
head = M.part('Shell_Head', shell)
M.ellipsoid(head, (0.82, 0.18, 0), (0.12, 0.2, 0.2), BLACK, prof=lambda t, d: (1, 1, 1 - 0.35 * max(0, -d.y), 0), u=32, v=18)
eyes = M.part('Shell_CompoundEyes', eye_m)
for s in (1, -1):
    M.ellipsoid(eyes, (0.82, 0.2, 0.15 * s), (0.08, 0.15, 0.07), lambda p: mix3(hexc('#1c1610'), hexc('#5a4630'), 0.25 * math.sin(p.y * 150) ** 2), u=20, v=14)
for k in (0, 1, -1):
    M.ellipsoid(eyes, (0.8 - abs(k) * 0.03, 0.39, 0.04 * k), (0.014, 0.01, 0.014), hexc('#3a2a1a'), u=8, v=6)

mand = M.part('Shell_Mandibles', shell)
for s in (1, -1):
    M.tube(mand, [(0.88, 0.0, 0.07 * s), (0.93, -0.03, 0.04 * s), (0.94, -0.04, 0.01 * s)], [0.025, 0.02, 0.008], AMBER, sides=7, flat=0.6, smooth_n=3)

tongue = M.part('Shell_Tongue', shell)
M.tube(tongue, [(0.86, 0.0, 0), (0.84, -0.12, 0), (0.75, -0.2, 0), (0.6, -0.22, 0)], [0.018, 0.014, 0.01, 0.006], AMBER, sides=7, smooth_n=5)

ant = M.part('Shell_Antennae', shell)
for s in (1, -1):
    sock, elbow = Vector((0.9, 0.24, 0.05 * s)), Vector((1.02, 0.42, 0.1 * s))
    M.tube(ant, [sock, elbow], [0.016, 0.016], BLACK, sides=7)
    pts = [elbow] + [elbow + Vector((0.045 * k, -0.035 * k, 0.03 * k * s)) for k in range(1, 11)]
    M.leg(ant, pts, [0.017] * 11, BLACK, sides=6, bulge=0.15)

# ---------------------------------------------------------------- thorax + fuzz
tho = M.part('Shell_Thorax', shell)
M.ellipsoid(tho, (0.45, 0.2, 0), (0.25, 0.23, 0.22), lambda p: mix3(AMBER, BLACK, 0.5), u=32, v=18)
hair = M.part('Shell_Hair', fur_m)
fur_ellipsoid(M, hair, (0.45, 0.2, 0), (0.25, 0.23, 0.22), 900, 0.055, lambda p: mix3(FUZZ, GOLD, 0.5 * (p.y > 0.25)), r=0.0055, seed=2)
fur_ellipsoid(M, hair, (0.8, 0.18, 0), (0.12, 0.2, 0.2), 140, 0.035, FUZZ, r=0.004, where=lambda p: p.x > 0.8 and abs(p.z) < 0.08, seed=3)

abd = M.part('Shell_Abdomen', shell)


def stripes(p):
    t = (p.x + 0.72) / 0.88
    band = math.sin(t * 6 * math.pi)
    return mix3(GOLD, BLACK, smooth(band * 3 + 0.4)) if t < 0.86 else BLACK


M.ellipsoid(abd, (-0.28, 0.12, 0), (0.44, 0.26, 0.27), stripes,
            prof=lambda t, d: (1, (0.55 + 0.45 * math.sin(min(1, t * 1.35) * math.pi * 0.8)) * (1 + 0.03 * math.cos(t * 38)), (0.55 + 0.45 * math.sin(min(1, t * 1.35) * math.pi * 0.8)) * (1 + 0.03 * math.cos(t * 38)), 0), u=44, v=22)
fur_ellipsoid(M, hair, (-0.28, 0.12, 0), (0.44, 0.26, 0.27), 200, 0.03, FUZZ, r=0.0035, where=lambda p: p.x > -0.15, seed=4)
M.tube(abd, [(0.2, 0.17, 0), (0.12, 0.15, 0)], [0.05, 0.06], BLACK, sides=10)   # petiole

spi = M.part('Shell_Spiracles', eye_m)
for s in (1, -1):
    for k in range(5):
        x = -0.02 - k * 0.12
        t = (x + 0.72) / 0.88
        w = 0.27 * (0.55 + 0.45 * math.sin(min(1, t * 1.35) * math.pi * 0.8))
        M.ellipsoid(spi, (x, 0.1, (w + 0.004) * s), (0.014, 0.01, 0.005), hexc('#0a0806'), u=8, v=5)

sting = M.part('Shell_Sting', shell)
M.tube(sting, [(-0.7, 0.1, 0), (-0.8, 0.08, 0), (-0.86, 0.07, 0)], [0.016, 0.008, 0.002], AMBER, sides=7)
for k in range(4):   # barbs
    p = Vector((-0.76 - k * 0.025, 0.083, 0))
    M.tube(sting, [p, p + Vector((0.015, 0.012, 0))], [0.003, 0.0008], AMBER, sides=4)

# ---------------------------------------------------------------- wings
wings = M.part('Shell_MembraneWings', wing_m)
veins = M.part('Shell_WingVeins', shell)


def wing(base, tip, chord, s, lift):
    base, tip = Vector(base), Vector(tip)
    S = tip - base
    C = S.cross(Vector((0, 1, 0))).normalized() * (-s)
    if C.x > 0:
        C = -C

    def f(u, v):
        w = chord * math.sin(math.pi * min(1, 0.12 + u * 0.95)) ** 0.6
        p = base + S * u + C * (v - 0.25) * w
        p.y += lift * u * u
        return p
    return f


VEINS = [(0.02, 0.05), (0.2, 0.3), (0.45, 0.5), (0.7, 0.8), ('u', 0.35, 0.05, 0.75), ('u', 0.55, 0.05, 0.5), ('u', 0.62, 0.3, 0.8)]
for s in (1, -1):
    fw = wing((0.52, 0.36, 0.1 * s), (-0.5, 0.43, 0.42 * s), 0.3, s, 0.02)
    hw = wing((0.42, 0.33, 0.09 * s), (-0.3, 0.385, 0.32 * s), 0.2, s, 0.015)
    veined_wing(M, wings, fw, VEINS, hexc('#e8eef2'), hexc('#4a3a28'), nu=32, nv=14)
    veined_wing(M, wings, hw, VEINS[:3] + VEINS[4:5], hexc('#e8eef2'), hexc('#4a3a28'), nu=24, nv=10)
    for f, n in ((fw, 4), (hw, 2)):   # raised vein ribs so the venation also catches the light
        for vv in (0.03, 0.25, 0.48, 0.75)[:n]:
            M.tube(veins, [f(u, vv) for u in (0.02, 0.4, 0.75, 0.97)], [0.007, 0.005, 0.004, 0.002], hexc('#3a2a18'), sides=4, cap=False)

# ---------------------------------------------------------------- legs + pollen baskets
legs = M.part('Shell_Legs', shell)
baskets = M.part('Shell_PollenBaskets', shell)
for s in (1, -1):
    for i, (cx, swing, reach) in enumerate(((0.58, 0.7, 0.75), (0.45, 0.0, 0.9), (0.32, -0.7, 1.15))):
        base = Vector((cx, 0.02, 0.08 * s))
        out = Vector((math.sin(swing) * 0.8, 0, math.cos(swing) * s)).normalized()
        knee = base + out * 0.3 * reach + Vector((0, 0.08, 0))
        ankle = base + out * 0.62 * reach + Vector((0, -0.3, 0))
        foot = [ankle]
        for k in range(4):
            foot.append(foot[-1] + out * 0.05 + Vector((0, -0.012, 0)))
        if i == 2:   # hind leg: broad, flat tibia (the pollen basket) and a wide first tarsal segment
            M.leg(legs, [base, knee], [0.03, 0.03], BLACK, sides=8)
            M.tube(legs, [knee, ankle], [0.03, 0.045], BLACK, sides=10, flat=0.45)
            M.tube(legs, [ankle, foot[1] + out * 0.03], [0.04, 0.032], BLACK, sides=8, flat=0.5)
            M.leg(legs, [foot[1] + out * 0.03] + foot[2:], [0.016] * 4, BLACK, sides=6)
            mid = knee.lerp(ankle, 0.55) + Vector((0, 0, 0.02 * s))
            M.ellipsoid(baskets, mid, (0.06, 0.09, 0.05), lambda p: mix3(POLLEN, hexc('#e08a10'), 0.4 * math.sin(p.x * 90 + p.y * 70) ** 2), u=18, v=12,
                        rot=Matrix.Rotation(math.atan2((ankle - knee).y, (ankle - knee).x) + math.pi / 2, 3, 'Z'))
            for k in range(14):   # fringe of long curved hairs holding the pollen load
                a = k / 14 * TAU
                root = mid + Vector((math.cos(a) * 0.06, math.sin(a) * 0.09, 0))
                M.tube(baskets, [root, root + Vector((math.cos(a) * 0.03, math.sin(a) * 0.03, 0.04 * s))], [0.004, 0.001], AMBER, sides=3, cap=False)
        else:
            M.leg(legs, [base, knee, ankle] + foot[1:], [0.028, 0.026, 0.02, 0.014, 0.013, 0.012, 0.01], BLACK, sides=7, bulge=0.2)

# ================================================================== organs
brain, bc = M.organ('Brain', '#f3e7b5', 'nervous', 'Brain (mushroom bodies)')
for s in (1, -1):
    M.ellipsoid(brain, (0.8, 0.22, 0.05 * s), (0.05, 0.07, 0.05), bc, u=12, v=8)
    M.ellipsoid(brain, (0.8, 0.22, 0.12 * s), (0.035, 0.06, 0.03), bc, u=10, v=8)
    M.ellipsoid(brain, (0.78, 0.3, 0.035 * s), (0.03, 0.025, 0.025), hexc('#fff3c4'), u=10, v=6)

gut, gc = M.organ('Gut', '#a7c957', 'digestive', 'Gut (midgut & hindgut)')
M.tube(gut, [(0.86, 0.1, 0), (0.7, 0.16, 0), (0.45, 0.16, 0), (0.18, 0.15, 0), (-0.08, 0.12, 0), (-0.22, 0.05, 0.08), (-0.38, 0.12, -0.08), (-0.52, 0.08, 0.06), (-0.68, 0.1, 0)],
       lambda t: 0.012 + 0.05 * math.exp(-((t - 0.68) / 0.12) ** 2), gc, sides=10, smooth_n=8)

crop, cc = M.organ('HoneyStomach', '#e8b04a', 'digestive', 'Honey stomach (crop)')
M.ellipsoid(crop, (-0.05, 0.13, 0), (0.12, 0.1, 0.11), cc, u=20, v=12)

heart, hc = M.organ('Heart', '#f0566b', 'circulatory', 'Dorsal vessel (heart)')
M.tube(heart, [(-0.66, 0.16, 0), (-0.4, 0.25, 0), (-0.1, 0.24, 0), (0.15, 0.19, 0), (0.45, 0.32, 0), (0.78, 0.25, 0)],
       lambda t: (0.016 + 0.006 * abs(math.sin(t * 36))) if t < 0.45 else 0.008, hc, sides=8, smooth_n=8)

nerve, nc = M.organ('NerveCord', '#f3e7b5', 'nervous', 'Ventral nerve cord')
for s in (1, -1):
    M.tube(nerve, [(0.74, 0.1, 0.01 * s), (0.5, 0.04, 0.012 * s), (0.2, 0.08, 0.01 * s), (-0.1, 0.0, 0.01 * s), (-0.45, -0.0, 0.008 * s)], [0.005] * 5, nc, sides=5, smooth_n=5)
for x, y in ((0.55, 0.04), (0.4, 0.05), (-0.05, 0.0), (-0.22, -0.01), (-0.38, 0.0)):
    M.ellipsoid(nerve, (x, y, 0), (0.025 if x > 0.3 else 0.016, 0.016, 0.025), nc, u=10, v=6)

tra, tc = M.organ('Tracheae', '#7cc8ff', 'respiration', 'Tracheal system')
for s in (1, -1):
    M.tube(tra, [(0.7, 0.18, 0.06 * s), (0.5, 0.14, 0.13 * s), (0.25, 0.14, 0.08 * s), (0.0, 0.12, 0.17 * s), (-0.35, 0.12, 0.18 * s), (-0.62, 0.1, 0.08 * s)],
           [0.007, 0.009, 0.007, 0.008, 0.007, 0.004], tc, sides=6, smooth_n=6)
    for k in range(5):
        x = -0.02 - k * 0.12
        t = (x + 0.72) / 0.88
        w = 0.27 * (0.55 + 0.45 * math.sin(min(1, t * 1.35) * math.pi * 0.8))
        M.tube(tra, [(x, 0.12, 0.17 * s), (x, 0.1, (w - 0.008) * s)], [0.006, 0.005], tc, sides=5)

sacs, sc = M.organ('AirSacs', '#7cc8ff', 'respiration', 'Air sacs')
for s in (1, -1):
    M.ellipsoid(sacs, (-0.3, 0.17, 0.1 * s), (0.15, 0.07, 0.07), sc, u=18, v=10)      # big abdominal sacs: bees are strong pumpers
    M.ellipsoid(sacs, (0.45, 0.12, 0.13 * s), (0.08, 0.05, 0.04), sc, u=12, v=8)

mal, mc = M.organ('MalpighianTubules', '#f2c94c', 'excretion', 'Malpighian tubules')
for k in range(8):
    pts = [(-0.3, 0.06, 0)]
    for j in range(1, 7):
        pts.append((-0.3 + math.sin(j * 1.4 + k) * 0.18, 0.08 + 0.07 * math.sin(j * 1.1 + k * 2), 0.15 * math.cos(j * 0.9 + k)))
    M.tube(mal, pts, [0.005] * 7, mc, sides=5, smooth_n=5)

ven, vc = M.organ('VenomSac', '#c39bf0', 'other', 'Venom gland & sac')
M.ellipsoid(ven, (-0.6, 0.08, 0), (0.06, 0.045, 0.045), vc, u=14, v=8)
for s in (1, -1):
    M.tube(ven, [(-0.56, 0.1, 0.02 * s), (-0.45, 0.15, 0.08 * s), (-0.4, 0.1, 0.12 * s), (-0.5, 0.06, 0.1 * s)], [0.006] * 4, vc, sides=5, smooth_n=5)
M.tube(ven, [(-0.65, 0.08, 0), (-0.72, 0.09, 0)], [0.012, 0.008], vc, sides=6)

mus, muc = M.organ('FlightMuscles', '#d98c6a', 'other', 'Flight muscles')
for s in (1, -1):
    for k in range(3):
        M.tube(mus, [(0.62, 0.3 - k * 0.05, (0.02 + k * 0.035) * s), (0.28, 0.28 - k * 0.05, (0.02 + k * 0.035) * s)], [0.028, 0.032], muc, sides=8)
    for k in range(2):
        M.tube(mus, [(0.48 - k * 0.1, 0.31, 0.12 * s), (0.48 - k * 0.1, 0.1, 0.13 * s)], [0.026, 0.028], muc, sides=8)

print(M.finish(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'bee.glb'), {'view': [2.2, 2.6, 3.4], 'zoom': 1.1}))
