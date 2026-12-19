"""Carpenter-ant worker (Hexapoda variant 'ant'): big head, elbowed antennae, narrow petiole waist, gaster."""
import sys, math
sys.path.insert(0, __import__('os').path.dirname(__file__))
from blib import *

M = Model('Ant')
shell = M.material('chitin', rough=0.32, metal=0.15, clearcoat=0.7)
eye_m = M.material('eye', rough=0.15, clearcoat=1.0)
BLACK, RED, BROWN = hexc('#1a1412'), hexc('#7a2e1c'), hexc('#3b2318')


def shade(a, b, k=4):
    return lambda p: mix3(a, b, smooth(0.5 + p.y * k * 0.25))


# ---------------------------------------------------------------- head (heart-shaped from the front)
head = M.part('Shell_Head', shell)
M.ellipsoid(head, (0.95, 0.12, 0), (0.3, 0.27, 0.3), shade(BLACK, hexc('#2e2220')),
            prof=lambda t, d: (1, 1, 1 + 0.12 * smooth((0.5 - t) * 3) * abs(d.z), 0), u=40, v=24)
# clypeus
M.ellipsoid(head, (1.2, 0.06, 0), (0.08, 0.08, 0.14), BLACK, u=16, v=10)

eyes = M.part('Shell_CompoundEyes', eye_m)
for s in (1, -1):
    M.ellipsoid(eyes, (0.98, 0.2, 0.27 * s), (0.08, 0.06, 0.04), lambda p: mix3(hexc('#141010'), hexc('#5a4a40'), 0.3 * math.sin(p.x * 120) ** 2), u=16, v=10)
for k in (0, 1, -1):   # three ocelli on the crown
    M.ellipsoid(eyes, (0.92 - abs(k) * 0.04, 0.38, 0.05 * k), (0.015, 0.01, 0.015), hexc('#4a3a30'), u=8, v=6)

mand = M.part('Shell_Mandibles', shell)
for s in (1, -1):
    # triangular toothed mandibles closing in front of the head
    M.tube(mand, [(1.22, 0.02, 0.15 * s), (1.32, 0.0, 0.12 * s), (1.38, -0.01, 0.04 * s)], [0.05, 0.035, 0.012], hexc('#2a1610'), sides=8, flat=0.45, smooth_n=4)
    for k in range(4):
        p = Vector((1.25 + k * 0.035, -0.01, (0.12 - k * 0.025) * s))
        M.tube(mand, [p, p + Vector((0.02, -0.005, -0.03 * s))], [0.01, 0.002], hexc('#2a1610'), sides=5)

ant = M.part('Shell_Antennae', shell)
for s in (1, -1):
    # geniculate (elbowed) antenna: long scape, then a 12-segment funiculus angled forward
    sock = Vector((1.13, 0.17, 0.12 * s))
    elbow = Vector((0.95, 0.52, 0.36 * s))
    M.tube(ant, [sock, sock.lerp(elbow, 0.5) + Vector((0, 0.04, 0)), elbow], [0.022, 0.02, 0.026], BROWN, sides=8, smooth_n=4)
    pts = [elbow]
    for k in range(1, 13):
        pts.append(elbow + Vector((0.055 * k, 0.012 * k - 0.0018 * k * k, 0.025 * k * s)))
    M.leg(ant, pts, [0.022 + 0.0015 * (k > 8) * (k - 8) for k in range(13)], BROWN, sides=7, bulge=0.2)

# ---------------------------------------------------------------- mesosoma (thorax + propodeum)
meso = M.part('Shell_Mesosoma', shell)
M.ellipsoid(meso, (0.38, 0.14, 0), (0.42, 0.18, 0.16), shade(RED, hexc('#a2442a')),
            prof=lambda t, d: (1, (0.7 + 0.45 * math.exp(-((t - 0.72) / 0.18) ** 2) + 0.2 * math.exp(-((t - 0.25) / 0.12) ** 2)), 0.75 + 0.3 * math.exp(-((t - 0.7) / 0.25) ** 2), 0.03 * math.exp(-((t - 0.7) / 0.2) ** 2)), u=40, v=20)
# neck
M.tube(meso, [(0.72, 0.15, 0), (0.82, 0.14, 0)], [0.06, 0.07], RED, sides=10)

pet = M.part('Shell_Petiole', shell)
M.tube(pet, [(0.0, 0.1, 0), (-0.1, 0.08, 0), (-0.18, 0.08, 0)], [0.045, 0.04, 0.045], RED, sides=10)
# the upright scale (node) on the petiole
M.ellipsoid(pet, (-0.09, 0.18, 0), (0.035, 0.1, 0.08), RED, u=16, v=10)

gas = M.part('Shell_Gaster', shell)
M.ellipsoid(gas, (-0.62, 0.12, 0), (0.46, 0.32, 0.34),
            lambda p: mix3(BLACK, hexc('#d8c8a0'), 0.4 * smooth((abs(math.sin((p.x + 0.62) * 9)) - 0.975) * 40)),
            prof=lambda t, d: (1, 1 + 0.035 * math.cos(t * 28), 1 + 0.035 * math.cos(t * 28), 0), u=44, v=24)

spi = M.part('Shell_Spiracles', eye_m)
for s in (1, -1):
    M.ellipsoid(spi, (0.6, 0.2, 0.15 * s), (0.02, 0.015, 0.008), hexc('#0b0807'), u=8, v=6)
    M.ellipsoid(spi, (0.1, 0.18, 0.13 * s), (0.025, 0.018, 0.008), hexc('#0b0807'), u=8, v=6)   # propodeal spiracle
    for k in range(4):
        x = -0.35 - k * 0.15
        M.ellipsoid(spi, (x, 0.16, (0.33 * math.sqrt(max(0.05, 1 - ((x + 0.62) / 0.46) ** 2)) + 0.005) * s), (0.018, 0.013, 0.006), hexc('#0b0807'), u=8, v=6)

sting = M.part('Shell_Acidopore', shell)
M.tube(sting, [(-1.06, 0.1, 0), (-1.12, 0.09, 0)], [0.03, 0.012], hexc('#c8a070'), sides=8)

legs = M.part('Shell_Legs', shell)
for s in (1, -1):
    for cx, swing, reach in ((0.6, 0.6, 1.0), (0.38, -0.05, 1.1), (0.16, -0.6, 1.25)):
        base = Vector((cx, 0.0, 0.1 * s))
        out = Vector((math.sin(swing) * 0.8, 0, math.cos(swing) * s)).normalized()
        knee = base + out * 0.45 * reach + Vector((0, 0.3, 0))
        ankle = base + out * 0.95 * reach + Vector((0, -0.36, 0))
        tars = [ankle]
        for k in range(5):
            tars.append(tars[-1] + out * 0.075 + Vector((0, -0.01 if k == 0 else 0, 0)))
        pts = [base, base + out * 0.12 + Vector((0, -0.03, 0)), knee, ankle] + tars[1:]
        M.leg(legs, pts, [0.045, 0.042, 0.035, 0.022, 0.016, 0.015, 0.014, 0.013, 0.01], RED, sides=8, bulge=0.3)

# ================================================================== organs
brain, bc = M.organ('Brain', '#f3e7b5', 'nervous', 'Brain (mushroom bodies)')
for s in (1, -1):
    M.ellipsoid(brain, (0.95, 0.16, 0.08 * s), (0.1, 0.08, 0.08), bc, u=16, v=10)
    for k in range(2):   # mushroom-body calyces: cup-shaped lobes on top
        M.ellipsoid(brain, (0.92 + k * 0.06, 0.24, (0.05 + k * 0.035) * s), (0.04, 0.035, 0.035), hexc('#fff3c4'), u=12, v=8)
    M.ellipsoid(brain, (0.98, 0.18, 0.2 * s), (0.04, 0.05, 0.05), bc, u=12, v=8)    # optic lobes

gut, gc = M.organ('Gut', '#a7c957', 'digestive', 'Gut (midgut & hindgut)')
M.tube(gut, [(1.15, 0.05, 0), (0.9, 0.08, 0), (0.6, 0.12, 0), (0.3, 0.1, 0), (0.0, 0.1, 0), (-0.2, 0.08, 0), (-0.42, 0.06, 0),
             (-0.6, 0.0, 0.1), (-0.78, 0.05, -0.08), (-0.9, 0.1, 0.05), (-1.05, 0.1, 0)],
       lambda t: 0.018 + 0.05 * math.exp(-((t - 0.72) / 0.1) ** 2) + 0.012 * math.exp(-((t - 0.6) / 0.03) ** 2), gc, sides=10, smooth_n=8)

crop, cc = M.organ('SocialStomach', '#e8b04a', 'digestive', 'Social stomach (crop)')
M.ellipsoid(crop, (-0.42, 0.12, 0), (0.17, 0.15, 0.16), cc, u=24, v=14)

heart, hc = M.organ('Heart', '#f0566b', 'circulatory', 'Dorsal vessel (heart)')
M.tube(heart, [(-1.0, 0.2, 0), (-0.7, 0.33, 0), (-0.35, 0.32, 0), (-0.15, 0.17, 0), (0.1, 0.22, 0), (0.45, 0.25, 0), (0.85, 0.2, 0)],
       lambda t: (0.02 + 0.008 * abs(math.sin(t * 40))) if t < 0.4 else 0.01, hc, sides=8, smooth_n=8)

nerve, nc = M.organ('NerveCord', '#f3e7b5', 'nervous', 'Ventral nerve cord')
for s in (1, -1):
    M.tube(nerve, [(0.88, 0.05, 0.015 * s), (0.6, 0.03, 0.015 * s), (0.3, 0.03, 0.015 * s), (0.0, 0.07, 0.012 * s), (-0.2, 0.06, 0.012 * s), (-0.5, -0.06, 0.012 * s), (-0.75, -0.04, 0.01 * s)],
           [0.007] * 7, nc, sides=5, smooth_n=5)
for x, y in ((0.85, 0.05), (0.6, 0.03), (0.42, 0.03), (0.25, 0.04), (-0.4, -0.04), (-0.6, -0.06)):
    M.ellipsoid(nerve, (x, y, 0), (0.028, 0.02, 0.032), nc, u=10, v=6)

tra, tc = M.organ('Tracheae', '#7cc8ff', 'respiration', 'Tracheal system')
for s in (1, -1):
    M.tube(tra, [(0.85, 0.12, 0.12 * s), (0.6, 0.15, 0.1 * s), (0.3, 0.14, 0.1 * s), (0.05, 0.13, 0.06 * s), (-0.2, 0.1, 0.03 * s), (-0.45, 0.12, 0.22 * s), (-0.85, 0.12, 0.18 * s)],
           [0.01, 0.012, 0.012, 0.01, 0.008, 0.012, 0.008], tc, sides=6, smooth_n=6)
    M.tube(tra, [(0.6, 0.15, 0.1 * s), (0.6, 0.2, 0.14 * s)], [0.009, 0.008], tc, sides=5)
    M.tube(tra, [(0.1, 0.15, 0.08 * s), (0.1, 0.18, 0.12 * s)], [0.009, 0.008], tc, sides=5)
    for k in range(4):
        x = -0.35 - k * 0.15
        w = 0.33 * math.sqrt(max(0.05, 1 - ((x + 0.62) / 0.46) ** 2))
        M.tube(tra, [(x, 0.12, 0.2 * s), (x, 0.16, (w - 0.01) * s)], [0.008, 0.006], tc, sides=5)
        M.tube(tra, [(x, 0.12, 0.2 * s), (x + 0.04, 0.25, 0.08 * s)], [0.006, 0.003], tc, sides=5)
    M.tube(tra, [(0.85, 0.12, 0.12 * s), (1.0, 0.2, 0.15 * s), (1.1, 0.12, 0.1 * s)], [0.008, 0.006, 0.004], tc, sides=5, smooth_n=3)

mal, mc = M.organ('MalpighianTubules', '#f2c94c', 'excretion', 'Malpighian tubules')
for k in range(6):
    pts = [(-0.6, 0.02, 0)]
    for j in range(1, 7):
        pts.append((-0.6 + math.sin(j * 1.3 + k) * 0.2, 0.02 + 0.1 * math.sin(j * 1.1 + k * 2), 0.2 * math.cos(j * 0.9 + k)))
    M.tube(mal, pts, [0.008] * 7, mc, sides=5, smooth_n=5)

ven, vc = M.organ('VenomGland', '#c39bf0', 'other', 'Venom (formic acid) gland')
M.ellipsoid(ven, (-0.88, 0.0, 0), (0.12, 0.09, 0.1), vc, u=18, v=10)          # reservoir
for s in (1, -1):
    M.tube(ven, [(-0.82, 0.04, 0.05 * s), (-0.7, 0.1, 0.18 * s), (-0.75, 0.22, 0.12 * s), (-0.86, 0.18, 0.04 * s)], [0.012, 0.01, 0.01, 0.008], vc, sides=6, smooth_n=5)
M.tube(ven, [(-0.98, 0.04, 0), (-1.08, 0.09, 0)], [0.02, 0.012], vc, sides=6)

print(M.finish('../../models/ant.glb', {'view': [2.4, 2.2, 3.8], 'zoom': 1.05}))
