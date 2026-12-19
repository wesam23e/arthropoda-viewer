"""Hard tick, female (Chelicerata variant 'tick'): flat oval body, dorsal scutum, capitulum with a barbed
hypostome, eight legs, Haller's organ on the first legs, spiracular plates."""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *

M = Model('Tick')
shell = M.material('chitin', rough=0.4, metal=0.05, clearcoat=0.55)
eye_m = M.material('eye', rough=0.1, clearcoat=1.0)
BROWN, RUST, DARK, ENAMEL, LEG = hexc('#6a3418'), hexc('#8a4a24'), hexc('#2a160a'), hexc('#d8ccb0'), hexc('#7a4a2a')

# ---------------------------------------------------------------- idiosoma (body) with festoons
def body_shape(d):
    phi = math.atan2(d.z, d.x)
    a = abs(phi)
    f = 1.0
    if a > 2.2:      # festoons: rectangular lobes along the rear edge
        f += 0.035 * (math.cos((phi * 11)) > 0.2) * smooth((a - 2.2) * 4)
    y = d.y * 0.15 * (1 if d.y > 0 else 0.55)
    return Vector((-0.1 + d.x * 0.65 * f, 0.06 + y - 0.03 * d.x ** 2, d.z * 0.46 * f * (0.9 + 0.1 * d.x)))


def body_col(p):
    groove = math.exp(-((abs(p.z) - 0.36) / 0.02) ** 2) * (p.y > 0.02)    # marginal groove
    folds = 0.25 * (math.sin(p.x * 40 + math.sin(p.z * 20)) > 0.6) * (p.y > 0.12)
    return mix3(mix3(RUST, BROWN, 0.5 + folds), DARK, 0.6 * groove)


idio = M.part('Shell_Idiosoma', shell)
M.blob(idio, body_shape, body_col, u=72, v=26)

scut = M.part('Shell_Scutum', shell)


def scut_col(p):
    # ornate (enamelled) shield like Dermacentor: pale marbling on brown
    n = math.sin(p.x * 31 + p.z * 12) + math.sin(p.z * 27 - p.x * 9) + 0.6 * math.sin(p.x * 70)
    return mix3(BROWN, ENAMEL, smooth(n * 0.8))


M.ellipsoid(scut, (0.27, 0.17, 0), (0.3, 0.045, 0.33), scut_col,
            prof=lambda t, d: (1, 1, 0.55 + 0.45 * math.sin(min(1, t * 1.1) * math.pi * 0.85), 0), u=36, v=14)
eyes = M.part('Shell_Eyes', eye_m)
for s in (1, -1):
    M.ellipsoid(eyes, (0.3, 0.19, 0.29 * s), (0.025, 0.015, 0.02), hexc('#e8d8a8'), u=10, v=6)

cap = M.part('Shell_Capitulum', shell)
M.ellipsoid(cap, (0.6, 0.06, 0), (0.1, 0.055, 0.13), RUST, u=20, v=10)   # basis capituli
for s in (1, -1):
    M.tube(cap, [(0.66, 0.07, 0.075 * s), (0.78, 0.075, 0.08 * s), (0.88, 0.07, 0.06 * s)], [0.04, 0.045, 0.025], BROWN, sides=10, flat=0.7, smooth_n=3)   # palps
    M.tube(cap, [(0.66, 0.085, 0.022 * s), (0.88, 0.085, 0.018 * s), (0.93, 0.08, 0.012 * s)], [0.012, 0.01, 0.004], DARK, sides=6)                     # chelicerae
hyp = [Vector((0.66, 0.05, 0)), Vector((0.8, 0.05, 0)), Vector((0.95, 0.05, 0))]
M.tube(cap, hyp, [0.03, 0.025, 0.006], ENAMEL, sides=8, flat=0.5)
for k in range(8):     # backward-pointing barbs on the hypostome: why ticks are hard to pull out
    x = 0.72 + k * 0.028
    for s in (1, -1):
        q = Vector((x, 0.04, 0.018 * s * (1 - (x - 0.72) / 0.3)))
        M.tube(cap, [q, q + Vector((-0.02, -0.008, 0.008 * s))], [0.005, 0.001], DARK, sides=4)

legs = M.part('Shell_AcariLegs', shell)
haller = M.part('Shell_HallersOrgan', eye_m)
for s in (1, -1):
    for i, (cx, ang, sc) in enumerate(((0.42, 35, 0.72), (0.3, 70, 0.68), (0.16, 105, 0.68), (0.02, 135, 0.75))):
        a = math.radians(ang)
        out = Vector((math.cos(a), 0, math.sin(a) * s)).normalized()
        base = Vector((cx, 0.0, 0.2 * s))
        p1 = base + out * 0.12 + Vector((0, -0.01, 0))
        p2 = p1 + out * 0.1 + Vector((0, 0.03, 0))
        p3 = p2 + out * 0.26 * sc + Vector((0, 0.16 * sc, 0))
        p4 = p3 + out * 0.14 * sc + Vector((0, -0.02, 0))
        p5 = p4 + out * 0.2 * sc + Vector((0, -0.16 * sc, 0))
        p6 = p5 + out * 0.18 * sc + Vector((0, -0.13 * sc, 0))
        if i == 0:   # first legs raised forward: "questing" for a host
            p5 = p4 + out * 0.15 + Vector((0.04, 0.06, 0))
            p6 = p5 + out * 0.1 + Vector((0.06, 0.05, 0))
        M.leg(legs, [base, p1, p2, p3, p4, p5, p6], [0.04, 0.038, 0.034, 0.03, 0.026, 0.02, 0.012],
              [LEG, LEG, RUST, LEG, RUST, LEG], sides=9, bulge=0.25)
        for k in (1, -1):
            M.tube(legs, [p6, p6 + (p6 - p5).normalized() * 0.04 + Vector((0, -0.01, 0.012 * k))], [0.006, 0.0015], DARK, sides=4)
        if i == 0:
            M.ellipsoid(haller, p5.lerp(p6, 0.55) + Vector((0, 0.018, 0)), (0.03, 0.012, 0.018), hexc('#f0e0b0'), u=10, v=6)

spir = M.part('Shell_SpiracularPlates', eye_m)
for s in (1, -1):
    M.ellipsoid(spir, (-0.12, 0.0, 0.42 * s), (0.05, 0.03, 0.012), lambda p: mix3(hexc('#c8b890'), DARK, 0.4 * (math.sin(p.x * 200) > 0.3)), u=12, v=8,
                rot=Matrix.Rotation(math.radians(-25 * s), 3, 'X'))

# ================================================================== organs
gut, gc = M.organ('Gut', '#a7c957', 'digestive', 'Midgut & diverticula')
M.ellipsoid(gut, (0.0, 0.07, 0), (0.18, 0.05, 0.12), gc, u=18, v=10)   # central stomach
for k in range(7):         # diverticula branching out to fill the body (they swell hugely in a fed tick)
    a = math.radians(-150 + k * 50) if k < 7 else 0
    for s in (1, -1):
        ang = math.radians(20 + k * 25)
        end = Vector((0.0 + math.cos(ang) * 0.5 - 0.1, 0.07, math.sin(ang) * 0.36 * s))
        M.tube(gut, [(0.0, 0.07, 0.05 * s), ((end.x) * 0.5, 0.075, end.z * 0.55), end], [0.03, 0.035, 0.022], mix3(gc, hexc('#6a8a2a'), 0.3), sides=8, smooth_n=3)
M.tube(gut, [(0.6, 0.06, 0), (0.4, 0.06, 0), (0.18, 0.07, 0)], [0.012, 0.014, 0.02], gc, sides=6)                    # oesophagus
M.tube(gut, [(-0.15, 0.05, 0), (-0.4, 0.02, 0), (-0.5, -0.02, 0)], [0.02, 0.03, 0.012], hexc('#8a7a3a'), sides=8)   # rectal sac

sal, slc = M.organ('SalivaryGlands', '#c39bf0', 'other', 'Salivary glands')
for s in (1, -1):
    for k in range(14):    # grape-like acini along a duct
        t = k / 13
        q = Vector((0.4 - t * 0.48, 0.07 + 0.02 * math.sin(k * 1.7), (0.15 + 0.07 * math.sin(t * math.pi)) * s))
        M.ellipsoid(sal, q, (0.03, 0.025, 0.03), slc, u=10, v=6)
    M.tube(sal, [(0.4, 0.07, 0.15 * s), (0.55, 0.06, 0.08 * s), (0.65, 0.06, 0.02 * s)], [0.009, 0.008, 0.006], slc, sides=5, smooth_n=3)

syn, sync = M.organ('Synganglion', '#f3e7b5', 'nervous', 'Synganglion (fused CNS)')
M.ellipsoid(syn, (0.38, 0.03, 0), (0.08, 0.04, 0.07), sync, u=16, v=8)
for s in (1, -1):
    for cx, ang in ((0.42, 35), (0.3, 70), (0.16, 105), (0.02, 135)):
        a = math.radians(ang)
        M.tube(syn, [(0.38, 0.03, 0.04 * s), (cx + math.cos(a) * 0.05, 0.0, (0.2 + math.sin(a) * 0.05) * s)], [0.01, 0.006], sync, sides=5)
    M.tube(syn, [(0.44, 0.04, 0.02 * s), (0.6, 0.06, 0.06 * s), (0.78, 0.07, 0.08 * s)], [0.008, 0.006, 0.004], sync, sides=5, smooth_n=3)   # palp nerves

tra, tc = M.organ('Tracheae', '#7cc8ff', 'respiration', 'Tracheae')
for s in (1, -1):
    root = Vector((-0.12, 0.01, 0.4 * s))
    for k in range(6):
        ang = math.radians(-60 + k * 30)
        M.tube(tra, [root, root + Vector((math.sin(ang) * 0.15, 0.02, -0.12 * s)), root + Vector((math.sin(ang) * 0.35, 0.03 + 0.02 * k % 2, -0.25 * s))],
               [0.012, 0.008, 0.004], tc, sides=5, smooth_n=3)

mal, mc = M.organ('MalpighianTubules', '#f2c94c', 'excretion', 'Malpighian tubules')
for s in (1, -1):
    pts = [(-0.38, 0.02, 0.02 * s)] + [(-0.38 + 0.12 * j, 0.03 + 0.02 * math.sin(j * 2), (0.12 + 0.1 * math.sin(j * 0.9)) * s) for j in range(1, 8)]
    M.tube(mal, pts, [0.009] * 8, mc, sides=5, smooth_n=5)

heart, hc = M.organ('Heart', '#f0566b', 'circulatory', 'Heart')
M.ellipsoid(heart, (-0.12, 0.13, 0), (0.06, 0.025, 0.04), hc, u=12, v=8)
M.tube(heart, [(-0.08, 0.13, 0), (0.15, 0.12, 0), (0.36, 0.06, 0)], [0.012, 0.009, 0.007], hc, sides=6, smooth_n=3)

print(M.finish(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'tick.glb'), {'view': [2.2, 3.0, 3.0], 'zoom': 1.15}))
