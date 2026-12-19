"""Varroa mite, female (Chelicerata variant 'mite'): a crab-shaped shield wider than long, fringed with setae,
short forward-pointing legs, gnathosoma underneath, peritreme breathing tubes."""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *

M = Model('Mite')
shell = M.material('chitin', rough=0.35, metal=0.05, clearcoat=0.7)
hair_m = M.material('setae', rough=0.7)
RED, DARK, AMBER, PALE = hexc('#8a3a1a'), hexc('#3a1608'), hexc('#b06a34'), hexc('#e8c8a0')

# ---------------------------------------------------------------- dorsal shield
def shield(d):
    y = d.y * 0.2 * (1 if d.y > 0 else 0.3)
    return Vector((d.x * 0.52 * (1 - 0.12 * max(0, d.x)), 0.12 + y, d.z * 0.82))


def shield_col(p):
    pits = math.sin(p.x * 60) * math.sin(p.z * 55)
    rim = smooth((math.hypot(p.x / 0.5, p.z / 0.8) - 0.85) * 8)
    return mix3(mix3(RED, AMBER, 0.15 + 0.2 * smooth(pits * 2)), DARK, 0.4 * rim)


ds = M.part('Shell_DorsalShield', shell)
M.blob(ds, shield, shield_col, u=64, v=24)
vs = M.part('Shell_VentralShields', shell)
M.ellipsoid(vs, (-0.05, 0.06, 0), (0.38, 0.03, 0.5), lambda p: mix3(AMBER, PALE, 0.25 * (abs(p.z) < 0.15)), u=28, v=10)

setae = M.part('Shell_MarginalSetae', hair_m)
for k in range(70):    # stiff hairs all round the rim
    a = k / 70 * TAU
    root = Vector((math.cos(a) * 0.5 * (1 - 0.12 * max(0, math.cos(a))), 0.1, math.sin(a) * 0.8))
    out = Vector((math.cos(a), -0.1, math.sin(a))).normalized()
    M.tube(setae, [root, root + out * 0.07 + Vector((0, -0.01, 0))], [0.006, 0.001], AMBER, sides=3, cap=False)

gn = M.part('Shell_Gnathosoma', shell)
M.ellipsoid(gn, (0.42, 0.05, 0), (0.08, 0.04, 0.07), AMBER, u=14, v=8)
for s in (1, -1):
    M.tube(gn, [(0.45, 0.05, 0.05 * s), (0.53, 0.05, 0.06 * s), (0.58, 0.04, 0.05 * s)], [0.018, 0.014, 0.006], AMBER, sides=7, smooth_n=3)   # palps
M.tube(gn, [(0.46, 0.06, 0), (0.6, 0.06, 0)], [0.012, 0.004], DARK, sides=6)   # chelicerae (saw-toothed in Varroa)

legs = M.part('Shell_AcariLegs', shell)
for s in (1, -1):
    for i, (cx, cz, ang, L) in enumerate(((0.32, 0.18, 25, 0.36), (0.22, 0.3, 50, 0.3), (0.1, 0.36, 72, 0.28), (-0.02, 0.38, 95, 0.3))):
        a = math.radians(ang)
        out = Vector((math.cos(a), 0, math.sin(a) * s)).normalized()
        base = Vector((cx, 0.03, cz * s))
        p1 = base + out * L * 0.25 + Vector((0, -0.01, 0))
        p2 = p1 + out * L * 0.3 + Vector((0, 0.03, 0))
        p3 = p2 + out * L * 0.25 + Vector((0, -0.06, 0))
        p4 = p3 + out * L * 0.2 + Vector((0, -0.03, 0))
        if i == 0:      # first legs held up and forward, used as feelers
            p3 = p2 + out * L * 0.28 + Vector((0.04, 0.06, 0))
            p4 = p3 + out * L * 0.2 + Vector((0.04, 0.05, 0))
        M.leg(legs, [base, p1, p2, p3, p4], [0.04, 0.036, 0.03, 0.024, 0.016], [AMBER, RED, AMBER, RED], sides=9, bulge=0.25)
        M.ellipsoid(legs, p4 + (p4 - p3).normalized() * 0.02, (0.022, 0.012, 0.022), PALE, u=10, v=6)   # adhesive pad (ambulacrum)

peri = M.part('Shell_Peritremes', shell)
for s in (1, -1):
    pts = [(-0.08, 0.02, 0.42 * s), (0.02, 0.025, 0.47 * s), (0.12, 0.03, 0.5 * s), (0.2, 0.035, 0.49 * s)]
    M.tube(peri, pts, [0.012] * 4, PALE, sides=6, smooth_n=4)
    M.ellipsoid(peri, (-0.09, 0.02, 0.41 * s), (0.02, 0.012, 0.02), DARK, u=8, v=6)   # stigma

# ================================================================== organs
gut, gc = M.organ('Gut', '#a7c957', 'digestive', 'Midgut & caeca')
M.ellipsoid(gut, (0.05, 0.13, 0), (0.18, 0.06, 0.18), gc, u=18, v=10)
for k in range(4):
    for s in (1, -1):
        ang = math.radians(25 + k * 35)
        end = Vector((0.05 + math.cos(ang) * 0.3, 0.13, math.sin(ang) * 0.55 * s))
        M.tube(gut, [(0.05, 0.13, 0.1 * s), end.lerp(Vector((0.05, 0.13, 0)), 0.45), end], [0.04, 0.05, 0.03], mix3(gc, hexc('#6a8a2a'), 0.3), sides=8, smooth_n=3)
M.tube(gut, [(0.45, 0.06, 0), (0.25, 0.1, 0), (0.15, 0.13, 0)], [0.012, 0.012, 0.02], gc, sides=6)
M.tube(gut, [(-0.1, 0.12, 0), (-0.3, 0.1, 0), (-0.42, 0.06, 0)], [0.025, 0.02, 0.01], hexc('#8a7a3a'), sides=6)

ova, oc = M.organ('Ovary', '#e88aa8', 'other', 'Ovary & developing egg')
M.ellipsoid(ova, (-0.22, 0.1, 0.18), (0.13, 0.07, 0.1), oc, u=18, v=10)                # a big egg forming inside
M.ellipsoid(ova, (-0.18, 0.1, -0.08), (0.06, 0.04, 0.06), hexc('#c86a8a'), u=12, v=8)

syn, sync = M.organ('Synganglion', '#f3e7b5', 'nervous', 'Synganglion (fused CNS)')
M.ellipsoid(syn, (0.28, 0.08, 0), (0.07, 0.035, 0.08), sync, u=14, v=8)
for s in (1, -1):
    for cx, cz in ((0.32, 0.18), (0.22, 0.3), (0.1, 0.36), (-0.02, 0.38)):
        M.tube(syn, [(0.28, 0.08, 0.04 * s), (cx, 0.04, cz * s * 0.9)], [0.009, 0.005], sync, sides=5)

tra, tc = M.organ('Tracheae', '#7cc8ff', 'respiration', 'Tracheae')
for s in (1, -1):
    root = Vector((-0.08, 0.04, 0.38 * s))
    for k in range(5):
        ang = math.radians(-50 + k * 25)
        M.tube(tra, [root, root + Vector((math.sin(ang) * 0.12, 0.04, -0.1 * s)), root + Vector((math.sin(ang) * 0.3, 0.07, -0.24 * s))], [0.01, 0.007, 0.003], tc, sides=5, smooth_n=3)

mal, mc = M.organ('MalpighianTubules', '#f2c94c', 'excretion', 'Malpighian tubules')
for s in (1, -1):
    pts = [(-0.3, 0.09, 0.02 * s)] + [(-0.3 + 0.1 * j, 0.1 + 0.02 * math.sin(j * 2), (0.1 + 0.15 * math.sin(j * 0.8)) * s) for j in range(1, 6)]
    M.tube(mal, pts, [0.01] * 6, mc, sides=5, smooth_n=5)

sal, slc = M.organ('SalivaryGlands', '#c39bf0', 'other', 'Salivary glands')
for s in (1, -1):
    M.ellipsoid(sal, (0.3, 0.09, 0.13 * s), (0.06, 0.035, 0.05), slc, u=12, v=8)
    M.tube(sal, [(0.33, 0.08, 0.1 * s), (0.42, 0.06, 0.04 * s)], [0.008, 0.005], slc, sides=5)

print(M.finish(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'mite.glb'), {'view': [2.6, 2.6, 2.8], 'zoom': 0.95}))
