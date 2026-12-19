"""Common woodlouse (Crustacea variant 'woodlouse'): flattened isopod with 7 overlapping pereon plates,
small pleon + pleotelson, uropods, long second antennae, 7 leg pairs, pleopods with white "lungs"."""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *

M = Model('Woodlouse')
shell = M.material('cuticle', rough=0.5, clearcoat=0.45)
eye_m = M.material('eye', rough=0.1, clearcoat=1.0)
SLATE, LIGHT, YELLOW, DARK, PALE = hexc('#585c62'), hexc('#8a8e92'), hexc('#c8b070'), hexc('#2a2c30'), hexc('#d8d4cc')

W = 0.5          # half-width of the body


def width(x):
    """Body outline: widest just behind the middle, tapering to head and tail."""
    t = (x + 0.85) / 1.85
    return W * math.sin(min(1, max(0.03, t)) * math.pi) ** 0.55 * (1 - 0.25 * smooth((x + 0.4) / -0.4))


def plate(P, x0, x1, ycol, overlap=0.03, h=0.2):
    """One tergite: a low domed slab spanning x0..x1 with flat side flaps (epimera)."""
    cx, half = (x0 + x1) / 2, (x0 - x1) / 2 + overlap

    def shape(d):
        x = cx + d.x * half
        w = width(x)
        z = d.z * w
        dome = math.sqrt(max(0, 1 - (z / max(w, 0.01)) ** 2))
        y = 0.06 + (h * dome ** 0.8 + 0.02) * (d.y > 0) * (0.6 + 0.4 * abs(d.y)) - 0.02 * (d.y <= 0)
        return Vector((x - 0.025 * dome, y, z))
    M.blob(P, shape, ycol, u=40, v=14)


def mottle(p):
    spots = smooth((math.sin(p.x * 37 + p.z * 23) * math.sin(p.z * 41 - p.x * 13) - 0.4) * 5)
    edge = smooth((abs(p.z) / max(width(p.x), 0.05) - 0.75) * 8)
    return mix3(mix3(SLATE, LIGHT, 0.4 * spots), YELLOW, 0.55 * edge * spots)


head = M.part('Shell_Head', shell)
plate(head, 0.86, 0.66, mottle, h=0.12)
eyes = M.part('Shell_SessileEyes', eye_m)
for s in (1, -1):
    M.ellipsoid(eyes, (0.74, 0.12, 0.2 * s), (0.04, 0.035, 0.03), lambda p: mix3(DARK, LIGHT, 0.3 * math.sin(p.x * 300) ** 2), u=12, v=8)
ant = M.part('Shell_Antennae', shell)
for s in (1, -1):
    pts = [(0.84, 0.08, 0.12 * s), (0.98, 0.1, 0.22 * s), (1.1, 0.16, 0.32 * s), (1.18, 0.14, 0.42 * s), (1.32, 0.11, 0.5 * s), (1.48, 0.09, 0.55 * s)]
    M.leg(ant, pts, [0.03, 0.026, 0.022, 0.018, 0.012, 0.006], [SLATE, LIGHT, SLATE, LIGHT, SLATE], sides=7, bulge=0.2)
    M.tube(ant, [(0.86, 0.06, 0.05 * s), (0.9, 0.06, 0.07 * s)], [0.012, 0.006], LIGHT, sides=5)   # tiny first antennae

per = M.part('Shell_Pereon', shell)
xs = [0.66, 0.48, 0.31, 0.15, -0.0, -0.15, -0.29, -0.42]
for k in range(7):
    plate(per, xs[k], xs[k + 1], mottle, h=0.2)

pleo = M.part('Shell_Pleotelson', shell)
px = [-0.42, -0.49, -0.56, -0.62, -0.68, -0.73]
for k in range(5):
    plate(pleo, px[k], px[k + 1], mottle, overlap=0.02, h=0.12)
M.ellipsoid(pleo, (-0.8, 0.07, 0), (0.08, 0.035, 0.1), mottle, prof=lambda t, d: (1, 1, 0.2 + 0.8 * t, 0), u=16, v=8)   # telson, triangular

uro = M.part('Shell_Uropods', shell)
for s in (1, -1):
    M.tube(uro, [(-0.72, 0.05, 0.1 * s), (-0.84, 0.05, 0.14 * s)], [0.03, 0.025], PALE, sides=7)
    M.tube(uro, [(-0.84, 0.05, 0.14 * s), (-0.98, 0.05, 0.17 * s)], [0.022, 0.006], LIGHT, sides=6)

legs = M.part('Shell_Pereopods', shell)
for s in (1, -1):
    for k in range(7):
        cx = (xs[k] + xs[k + 1]) / 2
        swing = 0.7 - k * 0.22
        out = Vector((math.sin(swing) * 0.6, 0, math.cos(swing) * s)).normalized()
        base = Vector((cx, 0.02, 0.18 * s))
        knee = base + out * 0.16 + Vector((0, 0.02, 0))
        ankle = base + out * 0.34 + Vector((0, -0.12, 0))
        foot = ankle + out * 0.08 + Vector((0, -0.04, 0))
        M.leg(legs, [base, knee, ankle, foot], [0.025, 0.022, 0.016, 0.008], [SLATE, LIGHT, SLATE], sides=7, bulge=0.2)

plp = M.part('Shell_Pleopods', shell)
for s in (1, -1):
    for k in range(5):
        x = (px[k] + px[k + 1]) / 2 + 0.02
        M.ellipsoid(plp, (x, 0.03, 0.09 * s), (0.04, 0.008, 0.08), PALE, u=12, v=6)

# ================================================================== organs
hep, hpc = M.organ('Hepatopancreas', '#e08a2a', 'digestive', 'Hepatopancreas (4 caeca)')
for s in (1, -1):
    for dz in (0.1, 0.18):     # two long blind tubes on each side
        M.tube(hep, [(0.62, 0.1, 0.06 * s), (0.4, 0.12, dz * s), (0.0, 0.12, (dz + 0.02) * s), (-0.35, 0.1, dz * 0.8 * s)], [0.03, 0.045, 0.045, 0.02], hpc, sides=10, smooth_n=5)

gut, gc = M.organ('Gut', '#a7c957', 'digestive', 'Gut')
M.tube(gut, [(0.77, 0.09, 0), (0.64, 0.12, 0), (0.3, 0.13, 0), (-0.2, 0.12, 0), (-0.6, 0.09, 0), (-0.8, 0.07, 0)], [0.018, 0.04, 0.05, 0.045, 0.03, 0.015], gc, sides=10, smooth_n=5)

heart, hc = M.organ('TubularHeart', '#f0566b', 'circulatory', 'Heart')
M.tube(heart, [(-0.55, 0.15, 0), (-0.35, 0.2, 0), (-0.1, 0.2, 0), (0.2, 0.19, 0), (0.6, 0.15, 0)],
       lambda t: (0.025 + 0.006 * abs(math.sin(t * 30))) if t < 0.45 else 0.01, hc, sides=8, smooth_n=5)

pse, psc = M.organ('Pseudotracheae', '#7cc8ff', 'respiration', 'Pseudotracheae (pleopodal lungs)')
for s in (1, -1):
    for k in range(2):          # the first two pleopod pairs carry the white air-filled tufts
        x = (px[k] + px[k + 1]) / 2 + 0.02
        root = Vector((x, 0.035, 0.09 * s))
        for j in range(7):
            a = j / 7 * math.pi
            M.tube(pse, [root, root + Vector((math.cos(a) * 0.04, 0.012, math.sin(a) * 0.05 * s))], [0.008, 0.003], mix3(psc, hexc('#ffffff'), 0.5), sides=5)
        M.ellipsoid(pse, root, (0.025, 0.012, 0.035), hexc('#f4f8fc'), u=10, v=6)

mx, mxc = M.organ('MaxillaryGlands', '#f2c94c', 'excretion', 'Maxillary glands')
for s in (1, -1):
    pts = [(0.7 - k * 0.012, 0.11 + 0.012 * math.sin(k * 1.9), (0.07 + 0.015 * math.cos(k * 1.9)) * s) for k in range(10)]
    M.tube(mx, pts, [0.008] * 10, mxc, sides=6)

brain, bc = M.organ('Brain', '#f3e7b5', 'nervous', 'Brain')
M.ellipsoid(brain, (0.73, 0.12, 0), (0.035, 0.025, 0.055), bc, u=12, v=8)
for s in (1, -1):
    M.tube(brain, [(0.73, 0.12, 0.04 * s), (0.74, 0.12, 0.17 * s)], [0.008, 0.006], bc, sides=5)

ner, nc = M.organ('NerveCord', '#f3e7b5', 'nervous', 'Ventral nerve cord')
for s in (1, -1):
    M.tube(ner, [(0.71, 0.08, 0.01 * s), (0.4, 0.05, 0.015 * s), (-0.3, 0.05, 0.015 * s), (-0.6, 0.06, 0.008 * s)], [0.006] * 4, nc, sides=5, smooth_n=4)
for k in range(7):
    M.ellipsoid(ner, ((xs[k] + xs[k + 1]) / 2, 0.05, 0), (0.02, 0.012, 0.03), nc, u=10, v=6)

print(M.finish(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'woodlouse.glb'), {'view': [2.4, 2.8, 3.0], 'zoom': 1.1}))
