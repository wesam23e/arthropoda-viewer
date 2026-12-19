"""Grasshopper (Hexapoda variant 'grasshopper'): saddle pronotum, leathery tegmina, huge jumping hind legs,
tympanum ear on the abdomen."""
import sys, math, os, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *

random.seed(5)
M = Model('Grasshopper')
shell = M.material('chitin', rough=0.5, metal=0.0, clearcoat=0.35)
eye_m = M.material('eye', rough=0.2, clearcoat=1.0)
teg_m = M.material('tegmen', rough=0.55, double=True)
hw_m = M.material('hindwing', rough=0.3, alpha=0.5, double=True, extras={'baseOpacity': 0.5})
GREEN, LIME, OLIVE, BROWN, CREAM, RED = hexc('#6a8c34'), hexc('#a4bf5a'), hexc('#4f6a28'), hexc('#7a5e34'), hexc('#d8d2a0'), hexc('#b8443a')


def blotch(a, b, k=1.0):
    return lambda p: mix3(a, b, smooth(0.5 + 0.7 * math.sin(p.x * 17 * k + p.z * 9) * math.sin(p.y * 21 * k - p.x * 6)))


# ---------------------------------------------------------------- head
head = M.part('Shell_Head', shell)
M.ellipsoid(head, (0.98, 0.12, 0), (0.18, 0.27, 0.17), blotch(GREEN, LIME),
            prof=lambda t, d: (1, 1, 1 - 0.2 * max(0, -d.y), -0.03 * max(0, -d.y)), rot=Matrix.Rotation(math.radians(-14), 3, 'Z'), u=32, v=20)
eyes = M.part('Shell_CompoundEyes', eye_m)
for s in (1, -1):
    M.ellipsoid(eyes, (1.02, 0.25, 0.14 * s), (0.07, 0.1, 0.05), lambda p: mix3(hexc('#5a4a2a'), hexc('#c2a86a'), 0.3 + 0.3 * math.sin(p.y * 80) ** 2), u=18, v=12)
mand = M.part('Shell_Mandibles', shell)
for s in (1, -1):
    M.ellipsoid(mand, (1.1, -0.11, 0.05 * s), (0.05, 0.06, 0.04), hexc('#2e2414'), u=12, v=8)
M.ellipsoid(mand, (1.12, -0.04, 0), (0.04, 0.05, 0.08), BROWN, u=12, v=8)    # labrum
ant = M.part('Shell_Antennae', shell)
for s in (1, -1):
    pts = [(1.12, 0.26, 0.06 * s)] + [(1.12 + 0.06 * k, 0.26 + 0.045 * k - 0.002 * k * k, (0.06 + 0.025 * k) * s) for k in range(1, 13)]
    M.leg(ant, pts, [0.016 - 0.0008 * k for k in range(13)], BROWN, sides=6, bulge=0.12)

# ---------------------------------------------------------------- thorax: saddle-shaped pronotum over the rest
pro = M.part('Shell_Pronotum', shell)
M.ellipsoid(pro, (0.62, 0.15, 0), (0.25, 0.22, 0.2), blotch(GREEN, OLIVE, 1.3),
            prof=lambda t, d: (1, 1 + 0.12 * max(0, -d.y), 1 + 0.1 * (1 - t), 0.0), u=34, v=20)
tho = M.part('Shell_Thorax', shell)
M.ellipsoid(tho, (0.32, 0.04, 0), (0.25, 0.17, 0.17), GREEN, u=28, v=16)

abd = M.part('Shell_Abdomen', shell)
M.ellipsoid(abd, (-0.5, 0.03, 0), (0.82, 0.16, 0.15),
            lambda p: mix3(mix3(GREEN, CREAM, smooth((-p.y - 0.05) / 0.08)), OLIVE, 0.6 * (abs(math.sin((p.x + 0.5) * 13)) > 0.94)),
            prof=lambda t, d: (1, (0.55 + 0.45 * smooth(t * 2.5)) * (1 + 0.04 * math.cos(t * 70)), (0.55 + 0.45 * smooth(t * 2.5)) * (1 + 0.04 * math.cos(t * 70)), 0.03 * (1 - t)), u=56, v=18)
ovi = M.part('Shell_Ovipositor', shell)
for s in (1, -1):
    for dy in (0.03, -0.02):
        M.tube(ovi, [(-1.3, 0.04 + dy * 0.3, 0.02 * s), (-1.38, 0.04 + dy, 0.02 * s), (-1.42, 0.04 + dy * 1.4, 0.015 * s)], [0.018, 0.012, 0.003], BROWN, sides=6, smooth_n=3)

tymp = M.part('Shell_Tympanum', eye_m)
for s in (1, -1):
    M.ellipsoid(tymp, (0.12, 0.08, 0.135 * s), (0.05, 0.045, 0.012), lambda p: mix3(hexc('#d8c890'), hexc('#8a7a50'), smooth((abs(p.z) - 0.14) * 100)), u=14, v=8)

spi = M.part('Shell_Spiracles', eye_m)
for s in (1, -1):
    for k in range(8):
        x = -0.02 - k * 0.15
        t = (x + 1.32) / 1.64
        w = 0.15 * (0.55 + 0.45 * smooth(t * 2.5))
        M.ellipsoid(spi, (x, 0.06, (w + 0.003) * s), (0.012, 0.008, 0.005), hexc('#1a140c'), u=8, v=5)
    M.ellipsoid(spi, (0.4, 0.1, 0.16 * s), (0.016, 0.01, 0.006), hexc('#1a140c'), u=8, v=5)

# ---------------------------------------------------------------- wings: leathery tegmina roofed over the back, hindwing fan folded beneath
teg = M.part('Shell_Tegmina', teg_m)
hw = M.part('Shell_FoldedHindwings', hw_m)


def roof(s, r0, ang, y0):
    def f(u, v):
        x = lerp(0.48, -1.38, u)
        R = r0 * (0.75 + 0.35 * math.sin(min(1, u * 1.4 + 0.15) * math.pi * 0.7)) * (1 - 0.3 * u * u)
        a = math.radians(8 + v * ang)
        return Vector((x - 0.08 * v * u, y0 + R * math.cos(a) - 0.08 * u, s * (0.015 + R * math.sin(a))))
    return f


for s in (1, -1):
    M.sheet(teg, roof(s, 0.17, 88, 0.12), 40, 10, lambda p: mix3(mix3(GREEN, BROWN, 0.45 * smooth((-p.x - 0.2) / 0.8)), OLIVE,
                                                               0.55 * (math.sin(p.x * 40 + abs(p.z) * 30) > 0.85)))
    M.sheet(hw, roof(s, 0.155, 75, 0.115), 30, 8, lambda p: mix3(hexc('#d8e0c0'), hexc('#7a8a5a'), 0.5 * (math.sin(p.x * 60) > 0.6)))

# ---------------------------------------------------------------- legs
legs = M.part('Shell_Legs', shell)
for s in (1, -1):
    for cx, swing, reach in ((0.55, 0.6, 0.8), (0.32, -0.1, 0.85)):
        base = Vector((cx, -0.06, 0.1 * s))
        out = Vector((math.sin(swing) * 0.7, 0, math.cos(swing) * s)).normalized()
        knee = base + out * 0.3 * reach + Vector((0, 0.06, 0))
        ankle = base + out * 0.58 * reach + Vector((0, -0.3, 0))
        foot = [ankle] + [ankle + out * 0.05 * k + Vector((0.03 * k, -0.01, 0)) for k in range(1, 4)]
        M.leg(legs, [base, knee] + foot, [0.03, 0.028, 0.02, 0.016, 0.015, 0.012], GREEN, sides=7, bulge=0.2)

jump = M.part('Shell_JumpingLegs', shell)


def femur_col(p, s):
    # herringbone pattern of the muscle-attachment ridges on the outer face
    herr = abs(math.sin((p.x * 3 + abs(p.y - 0.1) * 4) * 9))
    return mix3(mix3(GREEN, CREAM, 0.35 * smooth((0.02 - p.y) / 0.08)), OLIVE, 0.5 * smooth((herr - 0.85) * 12))


for s in (1, -1):
    hip = Vector((0.22, -0.02, 0.15 * s))
    knee = Vector((-0.42, 0.27, 0.33 * s))
    M.tube(jump, [hip, hip.lerp(knee, 0.3) + Vector((0, 0.03, 0.02 * s)), hip.lerp(knee, 0.75), knee],
           [0.06, 0.1, 0.075, 0.04], lambda p, s=s: femur_col(p, s), sides=14, flat=0.62, smooth_n=5)
    foot = Vector((0.06, -0.29, 0.36 * s))
    M.tube(jump, [knee, knee.lerp(foot, 0.5), foot], [0.035, 0.028, 0.022], RED, sides=8)
    for k in range(9):   # two rows of tibial spines
        q = knee.lerp(foot, 0.25 + k * 0.08)
        for side in (1, -1):
            M.tube(jump, [q, q + Vector((-0.025, -0.012, 0.022 * side))], [0.008, 0.001], hexc('#e8d8b0'), sides=4)
    M.leg(jump, [foot, foot + Vector((0.08, -0.01, 0.01 * s)), foot + Vector((0.15, -0.015, 0.015 * s)), foot + Vector((0.2, -0.015, 0.02 * s))], [0.022, 0.02, 0.017, 0.012], RED, sides=7)

# ================================================================== organs
brain, bc = M.organ('Brain', '#f3e7b5', 'nervous', 'Brain')
for s in (1, -1):
    M.ellipsoid(brain, (0.96, 0.24, 0.05 * s), (0.05, 0.06, 0.05), bc, u=12, v=8)
    M.ellipsoid(brain, (1.0, 0.24, 0.11 * s), (0.03, 0.05, 0.03), bc, u=10, v=8)
M.tube(brain, [(0.98, 0.18, 0), (0.98, 0.0, 0)], [0.012, 0.012], bc, sides=5)   # suboesophageal connective

crop, cc = M.organ('CropGizzard', '#c7d977', 'digestive', 'Crop & gizzard')
M.tube(crop, [(1.08, -0.05, 0), (0.95, 0.05, 0), (0.8, 0.12, 0)], [0.025, 0.025, 0.03], cc, sides=10, smooth_n=3)
M.ellipsoid(crop, (0.6, 0.12, 0), (0.22, 0.1, 0.11), cc, u=24, v=12)           # crop: big food store under the pronotum
M.ellipsoid(crop, (0.34, 0.08, 0), (0.06, 0.06, 0.06), hexc('#8f9f3a'), u=14, v=10)   # gizzard (proventriculus) with grinding teeth
for k in range(6):
    a = k / 6 * TAU
    M.tube(crop, [(0.34, 0.08, 0), (0.37, 0.08 + 0.05 * math.cos(a), 0.05 * math.sin(a))], [0.012, 0.003], hexc('#f4f0d8'), sides=4)

caeca, cac = M.organ('GastricCaeca', '#d6e57a', 'digestive', 'Gastric caeca')
for k in range(6):
    a = k / 6 * TAU
    root = Vector((0.24, 0.07 + 0.03 * math.cos(a), 0.03 * math.sin(a)))
    M.tube(caeca, [root, root + Vector((0.12, 0.04 * math.cos(a), 0.04 * math.sin(a))), root + Vector((0.2, 0.06 * math.cos(a), 0.06 * math.sin(a)))],
           [0.02, 0.022, 0.012], cac, sides=8, smooth_n=3)
    M.tube(caeca, [root, root + Vector((-0.08, 0.05 * math.cos(a), 0.05 * math.sin(a)))], [0.018, 0.01], cac, sides=8)

gut, gc = M.organ('Gut', '#a7c957', 'digestive', 'Midgut & hindgut')
M.tube(gut, [(0.28, 0.07, 0), (0.0, 0.05, 0), (-0.3, 0.04, 0), (-0.6, 0.03, 0.02), (-0.9, 0.03, -0.02), (-1.2, 0.04, 0), (-1.32, 0.04, 0)],
       lambda t: 0.045 * (1 - smooth((t - 0.45) * 3)) + 0.018, gc, sides=10, smooth_n=6)

heart, hc = M.organ('Heart', '#f0566b', 'circulatory', 'Dorsal vessel (heart)')
M.tube(heart, [(-1.25, 0.1, 0), (-0.8, 0.14, 0), (-0.3, 0.14, 0), (0.1, 0.14, 0), (0.5, 0.25, 0), (0.95, 0.2, 0)],
       lambda t: (0.016 + 0.006 * abs(math.sin(t * 40))) if t < 0.55 else 0.009, hc, sides=8, smooth_n=8)

nerve, nc = M.organ('NerveCord', '#f3e7b5', 'nervous', 'Ventral nerve cord')
for s in (1, -1):
    M.tube(nerve, [(0.98, -0.02, 0.01 * s), (0.7, -0.03, 0.012 * s), (0.3, -0.07, 0.012 * s), (-0.3, -0.04, 0.01 * s), (-1.0, -0.02, 0.008 * s)], [0.006] * 5, nc, sides=5, smooth_n=5)
for x in (0.62, 0.42, 0.25, -0.1, -0.35, -0.6, -0.85):
    M.ellipsoid(nerve, (x, -0.05 if x > 0 else -0.035, 0), (0.025 if x > 0 else 0.016, 0.016, 0.025), nc, u=10, v=6)

tra, tc = M.organ('Tracheae', '#7cc8ff', 'respiration', 'Tracheal system')
for s in (1, -1):
    M.tube(tra, [(0.9, 0.1, 0.08 * s), (0.6, 0.06, 0.15 * s), (0.25, 0.02, 0.12 * s), (-0.3, 0.04, 0.1 * s), (-1.2, 0.05, 0.05 * s)], [0.008, 0.01, 0.01, 0.009, 0.004], tc, sides=6, smooth_n=6)
    for k in range(8):
        x = -0.02 - k * 0.15
        t = (x + 1.32) / 1.64
        w = 0.15 * (0.55 + 0.45 * smooth(t * 2.5))
        M.tube(tra, [(x, 0.04, 0.09 * s), (x, 0.06, (w - 0.005) * s)], [0.006, 0.005], tc, sides=5)
    M.tube(tra, [(0.25, 0.02, 0.12 * s), (0.0, 0.08, 0.22 * s), (-0.3, 0.2, 0.3 * s)], [0.007, 0.006, 0.004], tc, sides=5, smooth_n=3)   # into the femur

sacs, sc = M.organ('AirSacs', '#7cc8ff', 'respiration', 'Air sacs')
for s in (1, -1):
    for x, r in ((0.5, 0.07), (0.15, 0.06), (-0.2, 0.06), (-0.5, 0.05)):
        M.ellipsoid(sacs, (x, 0.12, 0.08 * s), (r * 1.4, r * 0.8, r * 0.7), sc, u=14, v=8)

mal, mc = M.organ('MalpighianTubules', '#f2c94c', 'excretion', 'Malpighian tubules')
for k in range(8):
    pts = [(-0.35, 0.04, 0)]
    for j in range(1, 7):
        pts.append((-0.35 + math.sin(j * 1.3 + k) * 0.3, 0.04 + 0.05 * math.sin(j * 1.1 + k * 2), 0.09 * math.cos(j * 0.9 + k)))
    M.tube(mal, pts, [0.006] * 7, mc, sides=5, smooth_n=5)

mus, muc = M.organ('JumpingMuscles', '#d98c6a', 'other', 'Jumping muscles')
for s in (1, -1):
    hip = Vector((0.22, -0.02, 0.15 * s))
    knee = Vector((-0.42, 0.27, 0.33 * s))
    axis = knee - hip
    for k in range(7):   # pennate fibres angled onto a central tendon, like a feather
        t = 0.15 + k * 0.1
        c = hip.lerp(knee, t)
        for side in (1, -1):
            M.tube(mus, [c + Vector((0, 0, 0.0)), c + axis.normalized() * -0.06 + Vector((0, 0.045 * side, 0.01 * s))], [0.014, 0.01], muc, sides=6)
    M.tube(mus, [hip.lerp(knee, 0.1), hip.lerp(knee, 0.95)], [0.008, 0.006], hexc('#f4ead0'), sides=5)   # tendon

print(M.finish(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'grasshopper.glb'), {'view': [1.8, 2.0, 4.2], 'zoom': 1.05}))
