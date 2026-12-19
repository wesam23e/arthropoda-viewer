"""Caridean shrimp (Crustacea variant 'shrimp'): toothed rostrum, arched 6-segment abdomen (pleon), tail fan,
long antennae, translucent shell (organs faintly visible, as in a living shrimp)."""
import sys, math, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from blib import *

M = Model('Shrimp')
shell = M.material('translucent_shell', rough=0.25, clearcoat=0.8, alpha=0.82, extras={'baseOpacity': 0.82})
solid = M.material('shell_solid', rough=0.35, clearcoat=0.5)
eye_m = M.material('eye', rough=0.1, clearcoat=1.0)
PALE, PINK, RED, CREAM = hexc('#d9c8bc'), hexc('#e0a090'), hexc('#c0503c'), hexc('#efe4d4')


def chromat(base=PALE):
    """Translucent body speckled with red chromatophores and faint bands."""
    def f(p):
        dots = math.sin(p.x * 61 + p.z * 37) * math.sin(p.y * 53 - p.x * 29) * math.sin(p.z * 47 + p.y * 11)
        band = 0.25 * (abs(math.sin(p.x * 9)) > 0.93)
        return mix3(mix3(base, PINK, band + 0.15), RED, smooth((dots - 0.55) * 6))
    return f


# ---------------------------------------------------------------- cephalothorax (carapace) + rostrum
car = M.part('Shell_Carapace', shell)
M.ellipsoid(car, (0.58, 0.25, 0), (0.42, 0.2, 0.17), chromat(),
            prof=lambda t, d: (1, (1 - 0.15 * max(0, -d.y)) * (0.75 + 0.3 * math.sin(t * math.pi * 0.9)), 0.8 + 0.25 * math.sin(t * math.pi * 0.9), 0.03 * t), u=40, v=20)
ros = M.part('Shell_Rostrum', solid)
M.tube(ros, [(0.88, 0.36, 0), (1.05, 0.38, 0), (1.25, 0.37, 0), (1.42, 0.4, 0)], [0.03, 0.02, 0.012, 0.002], chromat(CREAM), sides=8, flat=0.35, smooth_n=4)
for k in range(8):   # dorsal teeth along the upper edge of the rostrum
    x = 0.86 + k * 0.065
    q = Vector((x, 0.375 + 0.012 * math.sin(k * 0.5) + 0.018, 0))
    M.tube(ros, [q + Vector((0, -0.012, 0)), q + Vector((0.03, 0.03, 0))], [0.008, 0.001], CREAM, sides=4)

eyes = M.part('Shell_Eyes', eye_m)
for s in (1, -1):
    M.tube(eyes, [(0.92, 0.3, 0.05 * s), (0.98, 0.32, 0.1 * s)], [0.03, 0.03], PINK, sides=8)
    M.ellipsoid(eyes, (1.01, 0.33, 0.12 * s), (0.05, 0.05, 0.05), lambda p: mix3(hexc('#0a0a0a'), hexc('#3a3020'), 0.3 * math.sin(p.y * 220) ** 2), u=14, v=10)

ant = M.part('Shell_Antennae', solid)
ant['extras'] = {'noFrame': True}     # long whips must not shrink the framing of the body
for s in (1, -1):
    # second antennae: long whips sweeping back past the tail
    pts = [(0.95, 0.27, 0.08 * s), (1.15, 0.3, 0.2 * s), (1.2, 0.35, 0.4 * s), (0.9, 0.42, 0.75 * s), (0.2, 0.45, 1.0 * s), (-0.6, 0.35, 1.05 * s), (-1.3, 0.2, 0.95 * s)]
    M.tube(ant, pts, lambda t: 0.012 * (1 - t) + 0.003, lambda p: mix3(PINK, RED, 0.5 * (math.sin(p.x * 50 + p.z * 50) > 0.7)), sides=5, smooth_n=8)
    # antennules: two short flagella each, plus the leaf-like scale
    for dz in (0.0, 0.03):
        M.tube(ant, [(0.98, 0.3, (0.03 + dz) * s), (1.2, 0.36, (0.06 + dz) * s), (1.45, 0.42, (0.1 + dz * 2) * s)], [0.01, 0.006, 0.002], PINK, sides=5, smooth_n=4)
    M.ellipsoid(ant, (1.05, 0.26, 0.14 * s), (0.13, 0.015, 0.04), CREAM, rot=Matrix.Rotation(math.radians(-15 * s), 3, 'Y'), u=12, v=6)

# ---------------------------------------------------------------- pleon (abdomen) + tail fan
curve = catmull([(0.2, 0.25, 0), (-0.15, 0.33, 0), (-0.5, 0.32, 0), (-0.85, 0.2, 0), (-1.1, 0.02, 0), (-1.22, -0.12, 0)], 18)
lens = [0.0]
for a, b in zip(curve, curve[1:]):
    lens.append(lens[-1] + (b - a).length)


def at(t):
    L = t * lens[-1]
    for i in range(len(lens) - 1):
        if lens[i + 1] >= L:
            f = (L - lens[i]) / max(1e-6, lens[i + 1] - lens[i])
            return curve[i].lerp(curve[i + 1], f)
    return curve[-1]


pleon = M.part('Shell_Pleon', shell)
for k in range(6):
    t0, t1 = k / 6, (k + 1) / 6
    pts = [at(t0 + (t1 - t0) * j / 5) for j in range(6)]
    r = 0.165 - 0.016 * k
    M.tube(pleon, pts, [r * 0.92, r, r * 1.04, r * 1.04, r, r * 0.93], chromat(), sides=16, flat=0.8)
    # pleura: side plates hanging down from each segment
    mid = at((t0 + t1) / 2)
    for s in (1, -1):
        M.ellipsoid(pleon, mid + Vector((0, -r * 0.55, r * 0.72 * s)), (0.08 - 0.006 * k, r * 0.55, 0.02), chromat(), u=12, v=8)

fan = M.part('Shell_TailFan', solid)
end, prev = at(1.0), at(0.95)
d = (end - prev).normalized()
side = Vector((0, 0, 1))
telson_tip = end + d * 0.3
M.tube(fan, [end, end.lerp(telson_tip, 0.5), telson_tip], [0.05, 0.035, 0.006], chromat(CREAM), sides=8, flat=0.3)
for s in (1, -1):
    for spread, length in ((0.35, 0.3), (0.65, 0.27)):   # two uropod blades per side
        a = math.radians(spread * 60)
        dirv = (d * math.cos(a) + side * s * math.sin(a)).normalized()
        base = end + side * 0.03 * s

        def blade(u, v, base=base, dirv=dirv, length=length):
            w = 0.07 * math.sin(math.pi * min(1, 0.15 + u * 0.9))
            perp = dirv.cross(Vector((d.y, -d.x, 0))).normalized()
            return base + dirv * length * u + perp * (v - 0.5) * w * 2
        M.sheet(fan, blade, 10, 4, lambda p: mix3(CREAM, RED, 0.35 * smooth(((p - end).length - 0.2) * 10)))

# ---------------------------------------------------------------- legs + swimmerets
legs = M.part('Shell_WalkingLegs', solid)
for s in (1, -1):
    for i, cx in enumerate((0.78, 0.68, 0.56, 0.44, 0.32)):
        base = Vector((cx, 0.1, 0.08 * s))
        knee = base + Vector((0.06 if i < 2 else -0.02, -0.08, 0.16 * s))
        foot = knee + Vector((0.1 if i < 2 else 0.0, -0.22, 0.1 * s))
        M.leg(legs, [base, knee, foot], [0.016, 0.013, 0.006], PINK, sides=6, bulge=0.15)
        if i < 2:   # first two pairs end in tiny pincers
            for k in (1, -1):
                M.tube(legs, [foot, foot + Vector((0.035, -0.01, 0.01 * k))], [0.006, 0.002], RED, sides=4)
swim = M.part('Shell_Swimmerets', solid)
for k in range(5):
    t = 0.08 + k * 0.17
    c = at(t)
    r = 0.165 - 0.016 * k
    for s in (1, -1):
        root = c + Vector((0, -r * 0.8, 0.04 * s))
        for br in (-1, 1):    # biramous: two fringed branches
            tip = root + Vector((-0.04 + 0.03 * br, -0.16, 0.03 * s))
            M.tube(swim, [root, tip], [0.012, 0.004], PINK, sides=5)
            for j in range(4):
                q = root.lerp(tip, 0.3 + j * 0.18)
                M.tube(swim, [q, q + Vector((-0.03, -0.01, 0))], [0.003, 0.001], CREAM, sides=3, cap=False)

# ================================================================== organs
for side_, name in ((1, 'Gills_R'), (-1, 'Gills_L')):
    g, gcol = M.organ(name, '#7cc8ff', 'respiration', 'Gills')
    for k in range(6):
        x = 0.78 - k * 0.09
        root = Vector((x, 0.18, 0.085 * side_))
        tip = Vector((x - 0.02, 0.33, 0.11 * side_))
        M.tube(g, [root, root.lerp(tip, 0.5) + Vector((0, 0, 0.02 * side_)), tip], [0.022, 0.026, 0.01],
               lambda p, gcol=gcol: mix3(gcol, hexc('#e0f4ff'), 0.4 * (math.sin(p.y * 180) > 0.3)), sides=8, flat=0.4, smooth_n=3)

heart, hc = M.organ('Heart', '#f0566b', 'circulatory', 'Heart')
M.ellipsoid(heart, (0.36, 0.37, 0), (0.07, 0.035, 0.05), hc, u=14, v=8)
M.tube(heart, [(0.4, 0.38, 0), (0.7, 0.4, 0), (0.95, 0.35, 0)], [0.01, 0.008, 0.006], hc, sides=6, smooth_n=3)
M.tube(heart, [at(0.0) + Vector((0.1, 0.12, 0))] + [at(t / 8) + Vector((0, 0.1 - t * 0.01, 0)) for t in range(1, 8)], [0.008] * 8, hc, sides=6)   # dorsal abdominal artery

stom, stc = M.organ('Stomach', '#a7c957', 'digestive', 'Stomach & gastric mill')
M.ellipsoid(stom, (0.8, 0.3, 0), (0.1, 0.08, 0.07), stc, u=16, v=10)

hep, hpc = M.organ('Hepatopancreas', '#e08a2a', 'digestive', 'Hepatopancreas')
for s in (1, -1):
    M.ellipsoid(hep, (0.58, 0.27, 0.05 * s), (0.18, 0.08, 0.07), hpc, u=20, v=10)

green, grc = M.organ('GreenGlands', '#f2c94c', 'excretion', 'Antennal (green) glands')
for s in (1, -1):
    M.ellipsoid(green, (0.9, 0.24, 0.06 * s), (0.04, 0.035, 0.03), hexc('#8fb84a'), u=10, v=8)

brain, bc = M.organ('Brain', '#f3e7b5', 'nervous', 'Brain')
M.ellipsoid(brain, (0.92, 0.29, 0), (0.04, 0.035, 0.05), bc, u=12, v=8)
for s in (1, -1):
    M.tube(brain, [(0.94, 0.3, 0.03 * s), (1.0, 0.32, 0.1 * s)], [0.008, 0.006], bc, sides=5)

nerve, nc = M.organ('NerveCord', '#f3e7b5', 'nervous', 'Ventral nerve cord')
cord = [Vector((0.88, 0.22, 0)), Vector((0.6, 0.12, 0)), Vector((0.3, 0.12, 0))] + [at(t / 10) + Vector((0, -0.09, 0)) for t in range(11)]
M.tube(nerve, cord, [0.012] * len(cord), nc, sides=6, smooth_n=3)
for k in range(6):
    M.ellipsoid(nerve, at((k + 0.5) / 6) + Vector((0, -0.09, 0)), (0.025, 0.02, 0.025), nc, u=10, v=6)
for x in (0.7, 0.55, 0.42):
    M.ellipsoid(nerve, (x, 0.12, 0), (0.03, 0.02, 0.03), nc, u=10, v=6)

gut, gc = M.organ('Gut', '#6a4a2a', 'digestive', 'Intestine ("vein")')
path = [Vector((0.82, 0.32, 0)), Vector((0.6, 0.34, 0)), Vector((0.3, 0.32, 0))] + [at(t / 12) + Vector((0, 0.06, 0)) for t in range(13)] + [end + d * 0.12]
M.tube(gut, path, [0.016] * len(path), gc, sides=6, smooth_n=3)

print(M.finish(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models', 'shrimp.glb'), {'view': [1.6, 1.6, 4.2], 'zoom': 1.1}))
