"""Jewel-scarab beetle (main Hexapoda model). Keeps the part names the old code-built beetle used,
so the existing pins, tour and Arabic text still apply."""
import sys, math, random
sys.path.insert(0, __import__('os').path.dirname(__file__))
from blib import *

random.seed(3)
M = Model('Beetle')
GREEN, BRONZE, DARK = hexc('#2f7a4a'), hexc('#8a6a2c'), hexc('#1b2a22')
shell = M.material('chitin', rough=0.28, metal=0.55, clearcoat=0.8)
matte = M.material('chitin_dark', rough=0.45, metal=0.2, clearcoat=0.3)
eye_m = M.material('eye', rough=0.15, metal=0.1, clearcoat=1.0)
wing_m = M.material('hindwing', rough=0.35, alpha=0.55, double=True, extras={'baseOpacity': 0.55})


def sheen(base, edge, k=0.6):
    """Metallic green centre shading to bronze toward the outline."""
    def f(p):
        t = smooth(min(1, (abs(p.z) * 1.6 + max(0, -p.y) * 1.2) * k))
        return mix3(base, edge, t)
    return f


# ---------------------------------------------------------------- head
head = M.part('Shell_Head', shell)
M.ellipsoid(head, (1.05, 0.06, 0), (0.27, 0.19, 0.29), sheen(GREEN, BRONZE, 0.9),
            prof=lambda t, d: (1, 1 - 0.25 * max(0, -d.y), 1))
# clypeus: shovel-like front plate
M.ellipsoid(head, (1.27, 0.02, 0), (0.12, 0.05, 0.21), sheen(GREEN, BRONZE, 1.2))

eyes = M.part('Shell_CompoundEyes', eye_m)
for s in (1, -1):
    M.ellipsoid(eyes, (1.1, 0.07, 0.25 * s), (0.08, 0.085, 0.07), lambda p: mix3(hexc('#3a1c14'), hexc('#c98a3a'), 0.25 + 0.2 * math.sin(p.y * 90) ** 2), u=20, v=12)

mand = M.part('Shell_Mandibles', matte)
for s in (1, -1):
    M.tube(mand, [(1.24, -0.04, 0.14 * s), (1.36, -0.05, 0.16 * s), (1.46, -0.05, 0.1 * s), (1.5, -0.05, 0.03 * s)],
           lambda t: 0.045 * (1 - t) + 0.008, hexc('#2a1a10'), sides=8, smooth_n=5, flat=0.6)

ant = M.part('Shell_Antennae', matte)
for s in (1, -1):
    pts = [(1.2, 0.05, 0.22 * s), (1.32, 0.1, 0.33 * s), (1.45, 0.16, 0.42 * s), (1.56, 0.2, 0.48 * s)]
    M.leg(ant, pts, [0.022, 0.018, 0.016, 0.016], hexc('#3b2a18'), sides=7)
    for k in range(3):   # lamellate club: three leaves
        M.ellipsoid(ant, (1.63 + k * 0.035, 0.22 + k * 0.01, (0.5 + k * 0.012) * s), (0.03, 0.075, 0.02), hexc('#5a3d1e'), u=14, v=8)

# ---------------------------------------------------------------- thorax (pronotum)
tho = M.part('Shell_Thorax', shell)
M.ellipsoid(tho, (0.58, 0.12, 0), (0.33, 0.3, 0.5), sheen(GREEN, BRONZE, 0.75),
            prof=lambda t, d: (1, 1 - 0.45 * max(0, -d.y), 0.82 + 0.25 * (1 - t), 0))
# scutellum: small triangle between the elytra bases
M.ellipsoid(tho, (0.22, 0.4, 0), (0.12, 0.04, 0.09), sheen(GREEN, BRONZE), prof=lambda t, d: (1, 1, 0.3 + 0.7 * t))

# ---------------------------------------------------------------- elytra
ely = M.part('Shell_Elytra', shell)


def eprof(t, d):
    # one domed shell for both elytra: flat-ish underside, tapering to the tail, a shallow groove at the suture
    y = 1 - 0.68 * max(0, -d.y)
    groove = 1 - 0.035 * math.exp(-(d.z / 0.06) ** 2) * max(0, d.y)
    stria = 1 + 0.01 * math.cos(abs(d.z) * 40)
    return (1, y * groove * stria, (0.75 + 0.3 * smooth(t * 1.6)) * stria, -0.06 * (1 - t))


def ecol(p):
    base = sheen(hexc('#2f8a52'), BRONZE, 0.85)(Vector((p.x, p.y, abs(p.z) - 0.27)))
    groove = abs(math.sin(abs(p.z) * 30))
    suture = math.exp(-(p.z / 0.018) ** 2)
    return mix3(mix3(base, DARK, 0.3 * (1 - smooth(groove * 4))), hexc('#10180f'), 0.8 * suture)


M.ellipsoid(ely, (-0.45, 0.16, 0), (0.82, 0.44, 0.54), ecol, prof=eprof, u=64, v=32)

# folded hindwings tucked beneath the elytra, tips just visible at the rear
hw = M.part('Shell_Hindwings', wing_m)
for s in (1, -1):
    M.sheet(hw, lambda u, v, s=s: Vector((0.15 - u * 1.35, 0.05 + 0.03 * math.sin(v * 9) - 0.04 * u, s * (0.04 + v * 0.36 * (1 - 0.3 * u)))),
            18, 8, lambda p: mix3(hexc('#7a5a3a'), hexc('#d8c8a8'), 0.6))
veins = M.part('Shell_WingVeins', matte)
for s in (1, -1):
    for k, vv in enumerate((0.15, 0.45, 0.75)):
        M.tube(veins, [(0.15, 0.06, s * (0.05 + vv * 0.36)), (-1.15, 0.03, s * (0.05 + vv * 0.25))], [0.007, 0.004], hexc('#4a3420'), sides=5, cap=False)

# ---------------------------------------------------------------- abdomen (visible underneath)
abd = M.part('Shell_Abdomen', matte)
M.ellipsoid(abd, (-0.42, -0.04, 0), (0.8, 0.2, 0.46),
            lambda p: mix3(hexc('#3c4a2a'), hexc('#1c2416'), 0.6 * (abs(math.sin(p.x * 11)) > 0.85)),
            prof=lambda t, d: (1, 1 + 0.06 * math.cos(t * 60) * max(0, -d.y), 0.7 + 0.3 * smooth(t * 1.8)), u=48, v=20)

spi = M.part('Shell_Spiracles', eye_m)
for s in (1, -1):
    for k in range(7):
        x = 0.05 - k * 0.15
        w = 0.42 * (0.7 + 0.3 * smooth(((x + 1.22) / 1.6) * 1.8))
        M.ellipsoid(spi, (x, -0.035, (w + 0.015) * s), (0.03, 0.018, 0.012), hexc('#0e0e0c'), u=10, v=6)
    M.ellipsoid(spi, (0.38, 0.0, 0.43 * s), (0.035, 0.022, 0.014), hexc('#0e0e0c'), u=10, v=6)

# ---------------------------------------------------------------- legs
legs = M.part('Shell_Legs', matte)
LEG = hexc('#2b3a24')
TARS = hexc('#4a3420')
for s in (1, -1):
    for (cx, swing, reach) in ((0.55, 0.85, 0.95), (0.1, 0.05, 1.0), (-0.22, -0.75, 1.1)):
        base = Vector((cx, -0.14, 0.18 * s))
        out = Vector((math.sin(swing) * 0.5, 0, math.cos(swing) * s)).normalized()
        knee = base + out * 0.42 * reach + Vector((0, 0.16, 0))
        ankle = base + out * 0.85 * reach + Vector((0, -0.38, 0))
        t1 = ankle + out * 0.12 + Vector((0, -0.04, 0))
        t2 = t1 + out * 0.1
        t3 = t2 + out * 0.1 + Vector((0, -0.01, 0))
        pts = [base, base + out * 0.1 + Vector((0, -0.02, 0)), knee, ankle, t1, t2, t3]
        M.leg(legs, pts, [0.06, 0.055, 0.05, 0.032, 0.022, 0.02, 0.017],
              [LEG, LEG, LEG, LEG, TARS, TARS], sides=9, bulge=0.35)
        for k in (1, -1):   # tarsal claws
            M.tube(legs, [t3, t3 + out * 0.05 + Vector((0, -0.03, 0.025 * k))], [0.009, 0.002], TARS, sides=5)
        # tibial spurs on the front legs (digging scarab)
        if swing > 0.5:
            for j in range(3):
                p = knee.lerp(ankle, 0.45 + j * 0.2)
                M.tube(legs, [p, p + Vector((0.05, -0.02, 0.05 * s))], [0.012, 0.002], LEG, sides=5)

# ================================================================== organs
gut, gc = M.organ('Gut', '#a7c957', 'digestive', 'Gut')
M.tube(gut, [(1.22, 0, 0), (1.0, 0.02, 0), (0.7, 0.05, 0), (0.42, 0.06, 0), (0.15, 0.08, 0), (-0.05, 0.05, 0.12),
             (-0.3, 0.0, -0.12), (-0.55, -0.02, 0.14), (-0.8, 0.02, -0.08), (-1.0, 0.0, 0.02), (-1.2, -0.02, 0)],
       lambda t: 0.035 + 0.07 * smooth((t - 0.3) * 4) * (1 - smooth((t - 0.75) * 5)) + 0.04 * math.exp(-((t - 0.33) / 0.05) ** 2),
       gc, sides=12, smooth_n=8)

heart, hc = M.organ('Heart', '#f0566b', 'circulatory', 'Dorsal vessel (heart)')
M.tube(heart, [(-1.12, 0.3, 0), (-0.6, 0.38, 0), (0.0, 0.34, 0), (0.35, 0.24, 0), (0.75, 0.16, 0), (1.0, 0.12, 0)],
       lambda t: (0.03 + 0.012 * abs(math.sin(t * 34))) if t < 0.55 else 0.018, hc, sides=10, smooth_n=8)

brain, bc = M.organ('Brain', '#f3e7b5', 'nervous', 'Brain')
for s in (1, -1):
    M.ellipsoid(brain, (1.04, 0.09, 0.07 * s), (0.07, 0.06, 0.07), bc, u=16, v=10)
    M.ellipsoid(brain, (1.1, 0.09, 0.15 * s), (0.04, 0.04, 0.05), bc, u=12, v=8)   # optic lobes

nerve, nc = M.organ('NerveCord', '#f3e7b5', 'nervous', 'Ventral nerve cord')
for s in (1, -1):
    M.tube(nerve, [(1.0, 0.0, 0.02 * s), (0.75, -0.08, 0.025 * s), (0.2, -0.12, 0.025 * s), (-0.4, -0.13, 0.025 * s), (-0.75, -0.11, 0.02 * s)],
           [0.01] * 5, nc, sides=6, smooth_n=5)
for x in (0.9, 0.55, 0.15, -0.15, -0.4, -0.65):
    M.ellipsoid(nerve, (x, -0.12 if x < 0.8 else -0.04, 0), (0.035, 0.022, 0.045), nc, u=12, v=8)

tra, tc = M.organ('Tracheae', '#7cc8ff', 'respiration', 'Tracheal system')
for s in (1, -1):
    trunk = [(0.85, 0.05, 0.16 * s), (0.45, 0.04, 0.3 * s), (0.05, 0.0, 0.33 * s), (-0.45, -0.01, 0.34 * s), (-1.0, 0.0, 0.2 * s)]
    M.tube(tra, trunk, [0.016, 0.02, 0.022, 0.02, 0.012], tc, sides=8, smooth_n=6)
    for k in range(7):          # spiracle branches + inward branches to the organs
        x = 0.05 - k * 0.15
        w = 0.42 * (0.7 + 0.3 * smooth(((x + 1.22) / 1.6) * 1.8))
        M.tube(tra, [(x, -0.01, 0.33 * s), (x, -0.03, (w - 0.01) * s)], [0.013, 0.01], tc, sides=6)
        M.tube(tra, [(x, 0.0, 0.32 * s), (x + 0.05, 0.12, 0.18 * s), (x + 0.08, 0.2, 0.06 * s)], [0.01, 0.007, 0.004], tc, sides=5, smooth_n=3)
        M.tube(tra, [(x, -0.01, 0.32 * s), (x - 0.05, -0.1, 0.16 * s)], [0.009, 0.004], tc, sides=5)
    M.tube(tra, [(0.45, 0.04, 0.3 * s), (0.6, 0.15, 0.2 * s), (0.9, 0.1, 0.12 * s)], [0.012, 0.009, 0.005], tc, sides=6, smooth_n=3)

sacs, sc = M.organ('AirSacs', '#7cc8ff', 'respiration', 'Air sacs')
for s in (1, -1):
    for x, y, z, r in ((0.3, 0.1, 0.22, 0.08), (-0.2, 0.12, 0.24, 0.07), (-0.65, 0.1, 0.22, 0.065)):
        M.ellipsoid(sacs, (x, y, z * s), (r * 1.3, r, r), sc, u=16, v=10)

mal, mc = M.organ('MalpighianTubules', '#f2c94c', 'excretion', 'Malpighian tubules')
for k in range(6):
    a = k / 6 * TAU
    pts = [(-0.62, 0.0, 0.0)]
    for j in range(1, 7):
        r = 0.08 + j * 0.045
        pts.append((-0.62 + math.sin(j * 1.3 + k) * 0.25 + (0.15 if k % 2 else -0.15) * j / 6,
                    0.02 + math.sin(a + j * 0.9) * min(r, 0.14),
                    math.cos(a + j * 0.7) * min(r, 0.3)))
    M.tube(mal, pts, lambda t: 0.012 * (1 - 0.4 * t), mc, sides=6, smooth_n=6)

mus, muc = M.organ('FlightMuscles', '#d98c6a', 'other', 'Flight muscles')
for s in (1, -1):
    for k in range(3):
        M.tube(mus, [(0.38, 0.2 - k * 0.06, (0.05 + k * 0.05) * s), (0.02, 0.2 - k * 0.06, (0.06 + k * 0.05) * s)], [0.035, 0.04], muc, sides=10)
    for k in range(2):
        M.tube(mus, [(0.25 - k * 0.12, 0.22, 0.22 * s), (0.22 - k * 0.12, -0.08, 0.25 * s)], [0.03, 0.035], muc, sides=10)

print(M.finish('../../models/beetle.glb', {'view': [2.6, 2.4, 3.6], 'zoom': 1.05}))
