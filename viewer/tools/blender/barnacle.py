"""Acorn barnacle (Crustacea variant 'barnacle'): a cone of six calcareous wall plates cemented to a base,
a lid of four opercular plates, and six pairs of feathery cirri sweeping out of the top."""
import sys, math, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *

random.seed(9)
M = Model('Barnacle')
calc = M.material('calcite', rough=0.75, clearcoat=0.1)
plate_m = M.material('opercular', rough=0.55, clearcoat=0.3)
cirri_m = M.material('cirri', rough=0.5, clearcoat=0.3)
WHITE, GREY, BROWN, CREAM, PINK = hexc('#e6e0d2'), hexc('#a8a294'), hexc('#7a6a52'), hexc('#efe2c4'), hexc('#d89a7a')
H = 0.78


def lathe(P, profile, color, n=96, ridge=0.0):
    """Revolve a closed (r, y) profile around the Y axis. ridge adds vertical ribs on the outside."""
    k = len(profile)

    def f(u, v):
        a = u * TAU
        i = min(int(v * (k - 1)), k - 2)
        t = v * (k - 1) - i
        r, y = (lerp(profile[i][0], profile[i + 1][0], t), lerp(profile[i][1], profile[i + 1][1], t))
        if ridge and r > 0.2:
            r *= 1 + ridge * (0.6 * math.cos(a * 42) + 0.4 * math.cos(a * 17 + y * 9)) * (1 - y / H * 0.5)
        return Vector((math.cos(a) * r, y, math.sin(a) * r))
    M.sheet(P, f, n, k * 3, color)


wall = M.part('Shell_WallPlates', calc)


def wall_col(p):
    a = math.atan2(p.z, p.x)
    suture = max(math.exp(-((math.sin((a - 0.3) * 3)) / 0.06) ** 2), 0)      # 6 plates meet along these lines
    growth = 0.25 * (math.sin(p.y * 70) > 0.6)
    return mix3(mix3(WHITE, GREY, growth + 0.2 * random.random()), BROWN, 0.7 * suture)


outer = [(0.78, 0.0), (0.7, 0.2), (0.55, 0.45), (0.36, H)]
inner = [(0.28, H), (0.42, 0.45), (0.56, 0.2), (0.62, 0.02)]
lathe(wall, outer + inner + [outer[0]], wall_col, n=120, ridge=0.035)

base = M.part('Shell_BasePlate', calc)
M.ellipsoid(base, (0, 0.0, 0), (0.8, 0.02, 0.8), lambda p: mix3(GREY, BROWN, 0.3 * (math.sin(math.hypot(p.x, p.z) * 60) > 0.5)), u=48, v=8)

oper = M.part('Shell_Operculum', plate_m)
for s in (1, -1):
    # scutum (front pair, toward +X) and tergum (back pair) meet along a central slit; here they are parted to let the cirri out
    M.ellipsoid(oper, (0.1, H - 0.02, 0.13 * s), (0.16, 0.03, 0.09), lambda p: mix3(CREAM, BROWN, 0.35 * (math.sin(p.x * 80) > 0.4)),
                rot=Matrix.Rotation(math.radians(-30 * s), 3, 'X') @ Matrix.Rotation(math.radians(10), 3, 'Z'), u=18, v=8)
    M.ellipsoid(oper, (-0.14, H - 0.01, 0.1 * s), (0.1, 0.03, 0.08), lambda p: mix3(CREAM, BROWN, 0.45),
                rot=Matrix.Rotation(math.radians(-35 * s), 3, 'X') @ Matrix.Rotation(math.radians(-15), 3, 'Z'), u=16, v=8)

cir = M.part('Shell_Cirri', cirri_m)
n = 12
for j in range(n):          # six pairs of cirri spread into a fan (like an open hand) that curls forward (+X)
    th = math.radians(-62 + j * (124 / (n - 1)))
    dirh = Vector((math.cos(th), 0, math.sin(th)))
    L = 0.85 + 0.35 * (1 - abs(j - (n - 1) / 2) / ((n - 1) / 2))      # middle ones longest
    pts = []
    for k in range(14):
        t = k / 13
        curl = t ** 1.8 * 1.7
        h = math.sin(curl) * L * 0.6
        y = H - 0.05 + math.sin(min(1.0, t * 1.15) * math.pi * 0.5) * L * 0.75 - (1 - math.cos(curl)) * L * 0.2
        pts.append(Vector((-0.04, 0, 0)) + dirh * (0.04 + h) + Vector((0, y, 0)))
    M.tube(cir, pts, lambda t: 0.018 * (1 - t) + 0.004, lambda p: mix3(PINK, CREAM, 0.4 * (math.sin(p.y * 90) > 0.5)), sides=6)
    for k in range(2, 13):        # setae: the bristles that turn each cirrus into a comb
        q = pts[k]
        dirv = (pts[k + 1] - pts[k - 1]).normalized()
        side = dirv.cross(dirh).normalized()
        side2 = dirv.cross(side).normalized()
        for sg in (1, -1):
            M.tube(cir, [q, q + (side2 * sg * 0.055 + side * 0.01) * (1 - k / 16)], [0.003, 0.0008], CREAM, sides=3, cap=False)

# ================================================================== organs (the body lies "head down" inside the shell)
mant, mtc = M.organ('Mantle', '#7cc8ff', 'respiration', 'Mantle (gas exchange)')
M.ellipsoid(mant, (0.0, 0.42, 0), (0.24, 0.17, 0.24), lambda p: mix3(mtc, hexc('#d6f0ff'), 0.3 * (math.sin(p.y * 60) > 0.5)), u=28, v=16)

gut, gc = M.organ('DigestiveTract', '#a7c957', 'digestive', 'Digestive tract')
M.tube(gut, [(0.06, H - 0.05, 0), (0.08, 0.55, 0), (0.05, 0.42, 0.05), (-0.05, 0.34, 0.06), (-0.12, 0.42, -0.02), (-0.1, 0.58, -0.04), (-0.05, H - 0.06, 0)],
       [0.03, 0.04, 0.07, 0.06, 0.04, 0.025, 0.018], gc, sides=10, smooth_n=5)
for s in (1, -1):    # digestive caeca off the stomach
    M.ellipsoid(gut, (0.08, 0.44, 0.1 * s), (0.06, 0.05, 0.05), mix3(gc, hexc('#d9a441'), 0.5), u=12, v=8)

add, ac = M.organ('AdductorMuscle', '#d98c6a', 'other', 'Adductor muscle')
M.tube(add, [(0.08, H - 0.07, 0.13), (0.08, H - 0.1, 0.0), (0.08, H - 0.07, -0.13)], [0.03, 0.035, 0.03], ac, sides=10, smooth_n=3)
for s in (1, -1):    # depressor muscles pulling the lid down
    for k in range(3):
        a = math.radians(-60 + k * 60)
        M.tube(add, [(0.0 + 0.1 * math.cos(a), H - 0.06, 0.1 * s), (0.42 * math.cos(a), 0.1, 0.45 * s * 0.8)], [0.012, 0.016], ac, sides=6)

cem, cc = M.organ('CementGland', '#c39bf0', 'other', 'Cement glands')
for k in range(6):
    a = k / 6 * TAU + 0.3
    M.ellipsoid(cem, (0.28 * math.cos(a), 0.07, 0.28 * math.sin(a)), (0.05, 0.035, 0.05), cc, u=10, v=6)
    M.tube(cem, [(0.28 * math.cos(a), 0.06, 0.28 * math.sin(a)), (0.55 * math.cos(a), 0.025, 0.55 * math.sin(a))], [0.01, 0.006], cc, sides=5)

ova, oc = M.organ('Ovaries', '#e88aa8', 'other', 'Ovaries')
for k in range(10):
    a = random.uniform(0, TAU)
    r = random.uniform(0.38, 0.5)
    M.ellipsoid(ova, (r * math.cos(a), 0.1 + random.random() * 0.06, r * math.sin(a)), (0.05, 0.03, 0.05), oc, u=10, v=6)

mx, mxc = M.organ('MaxillaryGlands', '#f2c94c', 'excretion', 'Maxillary glands')
for s in (1, -1):
    pts = [(0.12 + 0.03 * math.cos(k), 0.6 - k * 0.02, (0.12 + 0.03 * math.sin(k * 1.3)) * s) for k in range(10)]
    M.tube(mx, pts, [0.012] * 10, mxc, sides=6, smooth_n=2)

ner, nc = M.organ('NerveGanglia', '#f3e7b5', 'nervous', 'Fused ganglia')
M.ellipsoid(ner, (0.0, 0.62, 0), (0.06, 0.04, 0.06), nc, u=12, v=8)
for i in range(6):
    for s in (1, -1):
        M.tube(ner, [(0.0, 0.62, 0.03 * s), (-0.08 + i * 0.012, H - 0.04, (0.04 + i * 0.015) * s)], [0.006, 0.004], nc, sides=5)
M.tube(ner, [(0.0, 0.64, 0), (0.12, 0.62, 0)], [0.008, 0.006], nc, sides=5)

print(M.finish(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'barnacle.glb'), {'view': [2.8, 2.6, 2.6], 'zoom': 1.0}))
