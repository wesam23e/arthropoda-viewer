"""Monarch-style butterfly (Hexapoda variant 'butterfly'). Wings spread, coiled proboscis, clubbed antennae."""
import sys, math
sys.path.insert(0, __import__('os').path.dirname(__file__))
from blib import *

M = Model('Butterfly')
fur = M.material('fur', rough=0.85)
dark = M.material('chitin_dark', rough=0.5, metal=0.1, clearcoat=0.2)
eye_m = M.material('eye', rough=0.2, clearcoat=1.0)
wing = M.material('wing_scales', rough=0.7, double=True)

ORANGE, BLACK, WHITE, CREAM = hexc('#e2701a'), hexc('#141210'), hexc('#f4efe4'), hexc('#f1a33a')
BODY = hexc('#1d1915')

# ---------------------------------------------------------------- body
head = M.part('Shell_Head', fur)
M.ellipsoid(head, (0.72, 0.02, 0), (0.12, 0.12, 0.13), lambda p: mix3(BODY, WHITE, 0.25 * (math.sin(p.z * 80) > 0.8)), u=24, v=14)
eyes = M.part('Shell_CompoundEyes', eye_m)
for s in (1, -1):
    M.ellipsoid(eyes, (0.75, 0.03, 0.1 * s), (0.08, 0.09, 0.07), lambda p: mix3(hexc('#2a2420'), hexc('#7a6a50'), 0.2 + 0.15 * math.sin(p.y * 120) ** 2), u=20, v=12)

tho = M.part('Shell_Thorax', fur)
M.ellipsoid(tho, (0.4, 0.04, 0), (0.25, 0.17, 0.16),
            lambda p: mix3(BODY, WHITE, 0.8 * (math.exp(-((p.y - 0.12) / 0.03) ** 2) * (math.sin(p.x * 60) > 0.3))), u=28, v=16)

abd = M.part('Shell_Abdomen', fur)
M.ellipsoid(abd, (-0.3, -0.02, 0), (0.48, 0.11, 0.1),
            lambda p: mix3(BODY, WHITE, 0.7 * (abs(math.sin(p.x * 22)) < 0.12) * (p.y < -0.02)),
            prof=lambda t, d: (1, (0.6 + 0.4 * smooth(t * 2.2)) * (1 + 0.05 * math.cos(t * 50)), (0.6 + 0.4 * smooth(t * 2.2)) * (1 + 0.05 * math.cos(t * 50)), 0.04 * (1 - t)),
            u=36, v=16)

spi = M.part('Shell_Spiracles', dark)
for s in (1, -1):
    for k in range(6):
        x = -0.05 - k * 0.11
        w = 0.1 * (0.6 + 0.4 * smooth(((x + 0.78) / 0.96) * 2.2))
        M.ellipsoid(spi, (x, 0.0, (w + 0.003) * s), (0.012, 0.008, 0.006), hexc('#e8d9b0'), u=8, v=5)

# proboscis: tightly coiled watch-spring under the head
pro = M.part('Shell_Proboscis', dark)
for s in (1, -1):
    pts = []
    for k in range(60):
        a = k / 59 * 3.2 * TAU
        r = 0.09 * (1 - k / 66)
        pts.append((0.86 + r * math.cos(a) * 0.9, -0.1 - r * math.sin(a), 0.006 * s))
    pts.insert(0, (0.8, -0.04, 0.006 * s))
    M.tube(pro, pts, [0.009] * len(pts), hexc('#3a2d1e'), sides=6)
# labial palps (sheath the coil)
for s in (1, -1):
    M.tube(pro, [(0.78, -0.06, 0.04 * s), (0.88, -0.02, 0.05 * s), (0.95, 0.06, 0.04 * s)], [0.022, 0.02, 0.008], BODY, sides=7, smooth_n=3)

ant = M.part('Shell_Antennae', dark)
for s in (1, -1):
    pts = [(0.78, 0.1, 0.05 * s), (1.0, 0.35, 0.2 * s), (1.2, 0.55, 0.36 * s), (1.32, 0.65, 0.45 * s)]
    M.tube(ant, pts, [0.01, 0.008, 0.008, 0.009], lambda p: mix3(BODY, WHITE, 0.6 * (math.sin(p.x * 140) > 0.6)), sides=6, smooth_n=6)
    M.ellipsoid(ant, (1.36, 0.68, 0.475 * s), (0.06, 0.022, 0.022), hexc('#2a2018'), u=12, v=8,
                rot=Matrix.Rotation(math.radians(30), 3, 'Z') @ Matrix.Rotation(math.radians(-30 * s), 3, 'Y'))

legs = M.part('Shell_Legs', dark)
for s in (1, -1):
    for cx, swing, scale in ((0.48, 0.9, 0.45), (0.38, 0.2, 1.0), (0.26, -0.55, 1.05)):   # forelegs reduced (brush-footed)
        base = Vector((cx, -0.1, 0.06 * s))
        out = Vector((math.sin(swing) * 0.6, 0, math.cos(swing) * s)).normalized()
        knee = base + out * 0.22 * scale + Vector((0, 0.06 * scale, 0))
        ankle = base + out * 0.46 * scale + Vector((0, -0.32 * scale, 0))
        foot = ankle + out * 0.14 * scale + Vector((0, -0.04 * scale, 0))
        M.leg(legs, [base, knee, ankle, foot], [0.022, 0.018, 0.012, 0.008], BODY, sides=7, bulge=0.15)


# ---------------------------------------------------------------- wings
# Polar layout from each wing base: v sweeps from the leading edge (costa) round to the inner margin,
# u runs from the base (0) out to the margin (1). Veins radiate along constant v, like the real wing.
def wing_fn(base, a0, a1, R, s, lift):
    base = Vector(base)

    def f(u, v):
        a = math.radians(lerp(a0, a1, v))
        r = R(v) * (u ** 0.9)
        p = base + Vector((math.cos(a) * r, 0, s * math.sin(a) * r))
        p.y += lift + 0.07 * abs(p.z - base.z) ** 1.3 + 0.01 * math.sin(v * math.pi) * u
        return p
    return f


def fore_R(v):
    return 0.9 + 0.62 * math.cos(min(1, v * 1.05) * math.pi / 2) ** 1.6 - 0.12 * math.exp(-((v - 0.95) / 0.08) ** 2)


def hind_R(v):
    return 0.72 + 0.22 * math.sin(v * math.pi) ** 0.8


def pattern(n_veins, cell_u, fore):
    def f(u, v):
        margin = smooth((u - 0.86) / 0.025)
        costa = smooth((0.05 - v) / 0.02) * smooth(u / 0.1)
        inner = smooth((v - 0.97) / 0.02)
        vein = 0.0
        lo, hi = 0.28, 0.72                    # the discal cell: a closed cell near the base, middle veins start at its edge
        for k in range(1, n_veins):
            vk = k / n_veins
            start = cell_u if lo < vk < hi else 0.1
            w = 0.006 + 0.009 * u
            vein = max(vein, math.exp(-((v - vk) / w) ** 2) * smooth((u - start) / 0.05))
        for vk in (lo, hi):
            vein = max(vein, math.exp(-((v - vk) / 0.008) ** 2) * (0.08 < u < cell_u + 0.01))
        vein = max(vein, math.exp(-((u - cell_u) / 0.012) ** 2) * (lo < v < hi))
        vein *= 0.9
        c = mix3(ORANGE, CREAM, 0.3 * smooth((u - 0.35) / 0.4))
        c = mix3(c, BLACK, max(vein, margin, costa, inner))
        if margin > 0.5:                       # two rows of white dots in the black border
            for row, uu in ((0, 0.9), (1, 0.955)):
                n = 12 + 4 * row
                spot = math.cos(v * n * math.pi) ** 10 * math.exp(-((u - uu) / 0.013) ** 2)
                c = mix3(c, WHITE, smooth(spot * 2.5))
        if fore and 0.72 < u < 0.85 and 0.06 < v < 0.3:   # sub-apical pale spots
            spot = math.cos(v * 22 * math.pi) ** 6 * math.exp(-((u - 0.79) / 0.03) ** 2)
            c = mix3(c, WHITE, smooth(spot * 2) * 0.9)
        return c
    return f


wings = M.part('Shell_Wings', wing)
for s in (1, -1):
    for base, a0, a1, R, pat, lift, nu, nv in (
            ((0.46, 0.12, 0.07), 80, 152, fore_R, pattern(8, 0.45, True), 0.012, 44, 40),
            ((0.32, 0.1, 0.06), 125, 205, hind_R, pattern(7, 0.42, False), 0.0, 36, 34)):
        f = wing_fn(base, a0, a1, R, s, lift)
        uv = {}

        def surf(u, v, f=f, pat=pat, uv=uv):
            p = f(u, v)
            uv[(round(p.x, 5), round(p.y, 5), round(p.z, 5))] = pat(u, v)
            return p

        def colfn(p, uv=uv):
            return uv.get((round(p.x, 5), round(p.y, 5), round(p.z, 5)), BLACK)
        M.sheet(wings, surf, nu, nv, colfn)

# ================================================================== organs
gut, gc = M.organ('Gut', '#a7c957', 'digestive', 'Gut')
M.tube(gut, [(0.78, -0.02, 0), (0.6, 0.0, 0), (0.42, 0.02, 0), (0.18, 0.0, 0), (0.0, -0.01, 0.02), (-0.2, -0.02, -0.02), (-0.45, -0.02, 0.01), (-0.72, 0.0, 0)],
       lambda t: 0.015 + 0.03 * smooth((t - 0.4) * 5) * (1 - smooth((t - 0.75) * 6)), gc, sides=10, smooth_n=8)

crop, cc = M.organ('Crop', '#c7d977', 'digestive', 'Crop (nectar store)')
M.ellipsoid(crop, (0.1, -0.02, -0.035), (0.09, 0.06, 0.06), cc, u=18, v=10)
M.tube(crop, [(0.3, 0.01, 0), (0.18, 0.0, -0.02), (0.12, -0.01, -0.03)], [0.008, 0.008, 0.01], cc, sides=6)

pump, pc = M.organ('CibarialPump', '#8fbf4a', 'digestive', 'Sucking pump')
M.ellipsoid(pump, (0.74, -0.03, 0), (0.05, 0.035, 0.035), pc, u=14, v=8)
for s in (1, -1):    # dilator muscles fanning up to the head capsule
    for k in range(3):
        M.tube(pump, [(0.73 + k * 0.02, -0.02, 0.01 * s), (0.72 + k * 0.03, 0.08, 0.04 * s)], [0.008, 0.006], hexc('#d98c6a'), sides=5)

heart, hc = M.organ('Heart', '#f0566b', 'circulatory', 'Dorsal vessel (heart)')
M.tube(heart, [(-0.72, 0.03, 0), (-0.4, 0.07, 0), (-0.1, 0.07, 0), (0.15, 0.1, 0), (0.45, 0.12, 0), (0.7, 0.05, 0)],
       lambda t: (0.012 + 0.006 * abs(math.sin(t * 30))) if t < 0.5 else 0.008, hc, sides=8, smooth_n=8)

brain, bc = M.organ('Brain', '#f3e7b5', 'nervous', 'Brain')
for s in (1, -1):
    M.ellipsoid(brain, (0.71, 0.04, 0.035 * s), (0.04, 0.035, 0.035), bc, u=12, v=8)
    M.ellipsoid(brain, (0.73, 0.04, 0.075 * s), (0.025, 0.025, 0.03), bc, u=10, v=6)

nerve, nc = M.organ('NerveCord', '#f3e7b5', 'nervous', 'Ventral nerve cord')
for s in (1, -1):
    M.tube(nerve, [(0.66, -0.02, 0.008 * s), (0.45, -0.08, 0.01 * s), (0.1, -0.08, 0.01 * s), (-0.3, -0.07, 0.008 * s), (-0.6, -0.05, 0.006 * s)], [0.005] * 5, nc, sides=5, smooth_n=5)
for x in (0.47, 0.32, -0.05, -0.25, -0.45):
    M.ellipsoid(nerve, (x, -0.075, 0), (0.018, 0.012, 0.022), nc, u=10, v=6)

tra, tc = M.organ('Tracheae', '#7cc8ff', 'respiration', 'Tracheal system')
for s in (1, -1):
    M.tube(tra, [(0.6, 0.0, 0.05 * s), (0.4, -0.02, 0.1 * s), (0.0, -0.02, 0.06 * s), (-0.4, -0.02, 0.06 * s), (-0.7, 0.0, 0.03 * s)],
           [0.007, 0.01, 0.008, 0.007, 0.004], tc, sides=6, smooth_n=6)
    for k in range(6):
        x = -0.05 - k * 0.11
        w = 0.1 * (0.6 + 0.4 * smooth(((x + 0.78) / 0.96) * 2.2))
        M.tube(tra, [(x, -0.01, 0.06 * s), (x, 0.0, (w - 0.005) * s)], [0.006, 0.005], tc, sides=5)
    # wing tracheae: run out along the wing veins
    for z, x0 in ((0.45, 0.42), (0.35, 0.18)):
        M.tube(tra, [(0.4, 0.06, 0.1 * s), (x0, 0.11, z * s)], [0.006, 0.003], tc, sides=5)

sacs, sc = M.organ('AirSacs', '#7cc8ff', 'respiration', 'Air sacs')
for s in (1, -1):
    M.ellipsoid(sacs, (0.35, 0.02, 0.08 * s), (0.08, 0.06, 0.04), sc, u=14, v=8)
    M.ellipsoid(sacs, (-0.15, 0.0, 0.05 * s), (0.08, 0.04, 0.03), sc, u=14, v=8)

mal, mc = M.organ('MalpighianTubules', '#f2c94c', 'excretion', 'Malpighian tubules')
for k in range(6):
    pts = [(-0.38, -0.02, 0)]
    for j in range(1, 7):
        pts.append((-0.38 + math.sin(j * 1.4 + k) * 0.18, -0.02 + 0.05 * math.sin(j * 1.1 + k * 2), 0.055 * math.cos(j * 0.9 + k)))
    M.tube(mal, pts, [0.005] * 7, mc, sides=5, smooth_n=5)

mus, muc = M.organ('FlightMuscles', '#d98c6a', 'other', 'Flight muscles')
for s in (1, -1):
    for k in range(3):
        M.tube(mus, [(0.58, 0.1 - k * 0.04, (0.02 + k * 0.025) * s), (0.22, 0.09 - k * 0.04, (0.02 + k * 0.025) * s)], [0.022, 0.026], muc, sides=8)
    M.tube(mus, [(0.42, 0.13, 0.1 * s), (0.4, -0.06, 0.11 * s)], [0.022, 0.024], muc, sides=8)

print(M.finish('../../models/butterfly.glb', {'view': [1.4, 3.6, 3.0], 'zoom': 1.0}))
