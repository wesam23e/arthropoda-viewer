"""Shore crab (Crustacea variant 'crab'): wide toothed carapace, claws, 4 walking-leg pairs, abdomen folded under."""
import sys, math, random
sys.path.insert(0, __import__('os').path.dirname(__file__))
from blib import *

random.seed(11)
M = Model('Crab')
shell = M.material('calcified_shell', rough=0.4, metal=0.05, clearcoat=0.6)
under = M.material('underside', rough=0.55, clearcoat=0.2)
eye_m = M.material('eye', rough=0.1, clearcoat=1.0)
OLIVE, MOSS, ORANGE, CREAM, TIP = hexc('#4a5a26'), hexc('#2e3a18'), hexc('#c8862e'), hexc('#e8d6a8'), hexc('#1e1a14')


def mottled(p):
    n = math.sin(p.x * 23 + p.z * 7) * math.sin(p.z * 19 - p.x * 5) + 0.5 * math.sin(p.x * 51 + p.z * 43)
    c = mix3(OLIVE, MOSS, smooth(0.5 + n * 0.6))
    return mix3(c, ORANGE, smooth((0.12 - p.y) / 0.1))      # orange toward the rim and underneath


def outline(phi):
    """Horizontal scale of the carapace by direction (phi = 0 straight ahead, +-pi behind)."""
    a = abs(phi)
    f = 1.0
    if 0.38 < a < 1.45:                      # five anterolateral teeth per side
        u = (a - 0.38) / (1.45 - 0.38)
        f += 0.075 * max(0, math.cos(u * 5 * math.pi)) ** 3
    if a < 0.3:                              # frontal margin between the eyes: three low lobes
        f = 0.9 + 0.03 * math.cos(a * 30)
    if a > 1.9:                              # narrower toward the back
        f *= 1 - 0.28 * smooth((a - 1.9) / 1.0)
    return f


car = M.part('Shell_Carapace', shell)


def car_shape(d):
    phi = math.atan2(d.z, d.x)
    f = outline(phi)
    y = d.y * 0.3 * (1 if d.y > 0 else 0.25)
    y -= 0.05 * (d.x ** 2) * (d.y > 0)                  # gently arched front-to-back
    return Vector((d.x * 0.72 * f, 0.2 + y, d.z * 1.0 * f))


M.blob(car, car_shape, mottled, u=96, v=32)

stern = M.part('Shell_Sternum', under)
M.ellipsoid(stern, (0.05, 0.12, 0), (0.55, 0.06, 0.5), lambda p: mix3(CREAM, ORANGE, 0.3 * (abs(math.sin(p.x * 14)) > 0.9)), u=32, v=12)

apron = M.part('Shell_Apron', under)   # abdomen folded forward under the body
M.ellipsoid(apron, (-0.2, 0.06, 0), (0.42, 0.03, 0.2), lambda p: mix3(CREAM, ORANGE, 0.4 * (abs(math.sin((p.x + 0.2) * 16)) > 0.93)),
            prof=lambda t, d: (1, 1, 0.35 + 0.65 * math.sin(max(0, 1 - t) * math.pi * 0.62), 0), u=32, v=12)

mouth = M.part('Shell_Mouthparts', under)
for s in (1, -1):
    M.ellipsoid(mouth, (0.56, 0.11, 0.06 * s), (0.1, 0.03, 0.055), ORANGE, u=14, v=8)

eyes = M.part('Shell_Eyes', eye_m)
for s in (1, -1):
    M.tube(eyes, [(0.62, 0.25, 0.14 * s), (0.72, 0.28, 0.16 * s)], [0.03, 0.026], ORANGE, sides=8)
    M.ellipsoid(eyes, (0.75, 0.3, 0.17 * s), (0.04, 0.04, 0.04), lambda p: mix3(hexc('#0a0a08'), hexc('#4a4030'), 0.3 * math.sin(p.y * 200) ** 2), u=14, v=10)

ant = M.part('Shell_Antennae', under)
for s in (1, -1):
    M.tube(ant, [(0.66, 0.24, 0.05 * s), (0.74, 0.27, 0.07 * s), (0.84, 0.3, 0.12 * s)], [0.012, 0.008, 0.004], ORANGE, sides=6, smooth_n=3)

# ---------------------------------------------------------------- chelipeds
claws = M.part('Shell_Chelipeds', shell)
for s in (1, -1):
    base = Vector((0.42, 0.1, 0.62 * s))
    merus = Vector((0.72, 0.16, 0.92 * s))
    carpus = Vector((0.98, 0.18, 0.8 * s))
    M.leg(claws, [base, merus, carpus], [0.07, 0.075, 0.07], [OLIVE, OLIVE], sides=12, bulge=0.25)
    rot = Matrix.Rotation(math.atan2(0.55 * s, 0.85), 3, 'Y')   # palm points forward and inward
    palm_c = Vector((1.1, 0.16, 0.68 * s))
    M.ellipsoid(claws, palm_c, (0.22, 0.13, 0.11), lambda p: mix3(OLIVE, ORANGE, smooth((0.14 - p.y) / 0.08)), rot=rot, u=28, v=16)
    fwd = rot @ Vector((1, 0, 0))
    root = palm_c + fwd * 0.18
    # fixed finger (lower) and movable dactyl (upper), each a curved, toothed taper
    for dy, curve in ((-0.04, 0.03), (0.06, -0.03)):
        pts = [root + Vector((0, dy, 0)), root + fwd * 0.12 + Vector((0, dy * 0.6 + curve, 0)), root + fwd * 0.24 + Vector((0, dy * 0.1, 0))]
        M.tube(claws, pts, lambda t: 0.055 * (1 - t) + 0.008, lambda p: mix3(OLIVE, TIP, smooth(((p - root).length - 0.08) / 0.1)), sides=10, smooth_n=4, flat=0.75)
        for k in range(4):
            q = root + fwd * (0.04 + k * 0.045) + Vector((0, dy * 0.5 - math.copysign(0.03, dy), 0))
            M.ellipsoid(claws, q, (0.012, 0.014, 0.012), CREAM, u=8, v=6)

# ---------------------------------------------------------------- walking legs
legs = M.part('Shell_WalkingLegs', shell)
for s in (1, -1):
    for i, (bx, bz, ang) in enumerate(((0.22, 0.86, 62), (0.0, 0.9, 88), (-0.22, 0.84, 112), (-0.42, 0.7, 138))):
        a = math.radians(ang)
        out = Vector((math.cos(a), 0, math.sin(a) * s)).normalized()
        base = Vector((bx, 0.1, bz * s))
        p1 = base + out * 0.12
        p2 = p1 + out * 0.42 + Vector((0, 0.2, 0))         # merus (flattened, angled up)
        p3 = p2 + out * 0.16 + Vector((0, 0.02, 0))        # carpus
        p4 = p3 + out * 0.26 + Vector((0, -0.3, 0))        # propodus
        p5 = p4 + out * 0.2 + Vector((0, -0.24, 0))        # dactyl
        cols = [OLIVE, OLIVE, OLIVE, ORANGE]
        M.leg(legs, [base, p1, p2, p3], [0.05, 0.05, 0.048, 0.04], [OLIVE, OLIVE, OLIVE], sides=10, bulge=0.2)
        if i == 3:     # last pair: flattened paddle-like dactyl (swimming crabs take this further)
            M.tube(legs, [p3, p4], [0.04, 0.032], OLIVE, sides=10, flat=0.55)
            M.tube(legs, [p4, p4.lerp(p5, 0.5), p5], [0.032, 0.035, 0.006], ORANGE, sides=10, flat=0.35, smooth_n=3)
        else:
            M.tube(legs, [p3, p4], [0.04, 0.03], OLIVE, sides=10)
            M.tube(legs, [p4, p5], [0.03, 0.004], lambda p: mix3(ORANGE, TIP, smooth(((p - p4).length - 0.15) / 0.1)), sides=8)

# ================================================================== organs
for side, name in ((1, 'Gills_R'), (-1, 'Gills_L')):
    g, gcol = M.organ(name, '#7cc8ff', 'respiration', 'Gills (phyllobranchs)')
    for k in range(8):
        x = 0.42 - k * 0.11
        root = Vector((x, 0.13, 0.62 * side))
        tip = Vector((x * 0.9 + 0.02, 0.3, 0.36 * side))
        M.tube(g, [root, root.lerp(tip, 0.5) + Vector((0, 0.03, 0)), tip], [0.035, 0.03, 0.008],
               lambda p, gcol=gcol: mix3(gcol, hexc('#e0f4ff'), 0.4 * (math.sin(p.y * 160) > 0.3)), sides=8, flat=0.35, smooth_n=3)

heart, hc = M.organ('Heart', '#f0566b', 'circulatory', 'Heart')
M.ellipsoid(heart, (-0.18, 0.34, 0), (0.15, 0.05, 0.17), hc, prof=lambda t, d: (1, 1, 0.8 + 0.2 * math.cos(t * 9)), u=24, v=12)
for end in ((0.48, 0.26, 0), (0.4, 0.3, 0.3), (0.4, 0.3, -0.3), (-0.55, 0.12, 0), (-0.1, 0.12, 0)):
    M.tube(heart, [(-0.18, 0.34, 0), end], [0.018, 0.008], hc, sides=6)

stom, stc = M.organ('Stomach', '#a7c957', 'digestive', 'Stomach & gastric mill')
M.ellipsoid(stom, (0.3, 0.27, 0), (0.13, 0.08, 0.13), stc, u=22, v=14)
for k in range(3):    # calcified teeth of the gastric mill
    M.tube(stom, [(0.24 + k * 0.05, 0.27, 0.06 if k != 1 else 0), (0.28 + k * 0.05, 0.27, 0.0)], [0.02, 0.004], hexc('#f4f0d8'), sides=6)

hep, hpc = M.organ('Hepatopancreas', '#d9a441', 'digestive', 'Hepatopancreas')
for s in (1, -1):
    for k in range(9):
        M.ellipsoid(hep, (0.25 - random.random() * 0.45, 0.24 + random.random() * 0.06, (0.22 + random.random() * 0.28) * s),
                    (0.1 + random.random() * 0.04, 0.05, 0.08 + random.random() * 0.03), mix3(hpc, hexc('#a87020'), random.random() * 0.5), u=14, v=8)

green, grc = M.organ('GreenGlands', '#f2c94c', 'excretion', 'Antennal (green) glands')
for s in (1, -1):
    M.ellipsoid(green, (0.5, 0.17, 0.1 * s), (0.05, 0.04, 0.04), hexc('#8fb84a'), u=12, v=8)
    M.tube(green, [(0.5, 0.17, 0.1 * s), (0.62, 0.22, 0.06 * s)], [0.012, 0.008], hexc('#8fb84a'), sides=5)

gang, gac = M.organ('ThoracicGanglion', '#f3e7b5', 'nervous', 'Thoracic ganglion (fused nerve cord)')
M.ellipsoid(gang, (0.1, 0.15, 0), (0.16, 0.03, 0.14), gac, u=20, v=8)
for s in (1, -1):
    for bx, bz in ((0.42, 0.62), (0.22, 0.86), (0.0, 0.9), (-0.22, 0.84), (-0.42, 0.7)):
        M.tube(gang, [(0.1, 0.15, 0.08 * s), (bx * 0.8, 0.13, bz * 0.8 * s)], [0.012, 0.006], gac, sides=5)
    M.tube(gang, [(0.18, 0.16, 0.04 * s), (0.38, 0.18, 0.05 * s), (0.5, 0.2, 0.02 * s)], [0.008, 0.008, 0.008], gac, sides=5, smooth_n=3)   # connectives to the brain

brain, bc = M.organ('Brain', '#f3e7b5', 'nervous', 'Brain')
M.ellipsoid(brain, (0.5, 0.2, 0), (0.05, 0.04, 0.07), bc, u=14, v=8)
for s in (1, -1):
    M.tube(brain, [(0.52, 0.21, 0.04 * s), (0.64, 0.25, 0.14 * s)], [0.008, 0.006], bc, sides=5)   # optic nerves

gut, gc = M.organ('Gut', '#8fbf4a', 'digestive', 'Intestine')
M.tube(gut, [(0.58, 0.12, 0), (0.45, 0.2, 0), (0.36, 0.26, 0)], [0.02, 0.02, 0.025], gc, sides=8, smooth_n=3)
M.tube(gut, [(0.2, 0.28, 0), (0.0, 0.28, 0), (-0.35, 0.24, 0), (-0.55, 0.12, 0), (-0.45, 0.06, 0), (-0.1, 0.06, 0), (0.15, 0.06, 0)],
       [0.02, 0.018, 0.018, 0.016, 0.014, 0.012, 0.01], gc, sides=8, smooth_n=5)

print(M.finish('../../models/crab.glb', {'view': [2.8, 3.0, 2.6], 'zoom': 1.1}))
