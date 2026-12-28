# EventEternity - dritte Szenensammlung: data-events2.js, Baukasten (x_*) und weitere Begegnungen
import math, numpy as np, bpy
from mathutils import Vector as V, Matrix
from buehne import *
import buehne
from szenen2 import papier, foto, tisch, halle, jaeger, brocken_viele, STEH, HAND, SCHREIB, SERIF, ENG
S = {}; TAU = math.tau; pi = math.pi
def szene(f): S[f.__name__] = f; return f
RUF = ['sperling', 'grille', 'dromedar', 'falk', 'mantis', 'karawane', 'leviathan', 'einsiedler', 'hellebarde', 'phalanx', 'exzellenz', 'sandlaeufer', 'ornis', 'albatros', 'meduse', 'ammonit', 'astrolabium', 'rochen', 'korsar']
RUECK = dict(arm_l=(10, 12, 16), arm_r=(16, 12, 24), bein_l=(3, 6, 5), bein_r=(-4, 6, 8))

_astro = astronaut
def astronaut(loc=(0, 0, 0), rot=(0, 0, 0), s=1., pose=None, *a, **k):
    """wie buehne.astronaut, aber positive Winkel heben Arme und Beine nach vorn"""
    return _astro(loc, rot, s, {n: (-w[0], w[1], -w[2]) if n != 'kopf' else w for n, w in (pose or {}).items()}, *a, **k)
def ohne_spiegelbild():
    for o in bpy.data.objects:
        if o.type == 'LIGHT': o.visible_glossy = o.visible_transmission = False
def prisma(P, h, mat, loc=(0, 0, 0), rot=(0, 0, 0)):
    """Platte mit beliebigem Umriss (xy), Dicke h in z"""
    n = len(P); o = netz('prisma', [(x, y, z) for z in (0, h) for x, y in P], [list(range(n))[::-1], list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)], None, mat, glatt=False); b = o.modifiers.new('b', 'BEVEL'); b.width = h * .06; b.segments = 2; o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; return o
def farbe(e, mat):
    """alle Teile eines geladenen Modells in ein Material tauchen"""
    for o in [e] + list(e.children_recursive):
        if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(mat)
        elif o.type == 'LIGHT': o.data.energy = 0
    return e
def gruft(hell='#6fd8d0', st=520, seed=6, warm=True, boden_='#2c3136'):
    """Innenraum der Ith: Felsboden, Pfeiler aus schwarzem Glas"""
    himmel('leer', .3, .28, grund='#04070a'); kiste(16, 14, .3, fels(boden_, '#0f1114', 1.4), (0, 2, -.15)); g = np.random.default_rng(seed); o = obsidian(2.4, sc=1.6)
    for i in range(10): kristall(.42 + .25 * g.random(), 4.2 + 1.8 * g.random(), o, (-5.2 + i * 1.15, 4.8 + g.normal() * .3, -.3), (g.normal() * .10, -.10, 1), 5, .25, i + seed)
    punkt((0, 3.2, 3.6), st, hell, .6)
    if warm: flaeche((-3.4, -2.6, 3.), (0, .8, .9), 150, 1, '#ffc890')
    return o, g
def schiffe(L):
    for q in L: lade('s_' + q[0], *q[1:])
def felsboden(z=-1.0, seed=5, col='#4a4e54', y=1.5, r=3.4): return brocken(r, fels(col, '#1a1c20', 1.2), seed, (0, y, z - r * .93), (1.5, 1.15, .95), 7, .14, 3)

# ==================== Wracks ====================
@szene
def klavier():
    s = himmel('eis', .5); licht(s, 8, 1.2, 4); bruch('s_leviathan', (-1.6, 5, .9), (8, -14, 30), 5.2, ((.5,),), .6, seed=3); truemmer(70, (0, 1, 0), (2.6, 1.6, 1.1), .05); la = einfach('klavierlack', '#050507', .08, Coat_Weight=1.); gu = metall('#c8963c', .25, .5); w = einfach('elf', '#efe9da', .35); sw = einfach('eben', '#0a0a0c', .3); e = leer((.35, -1.4, -.10), (16, -10, -24), 1.05)
    def f():
        U = [(-.76, -.30), (.76, -.30), (.76, .05), (.74, .42), (.62, .78), (.40, 1.0), (.22, 1.18), (.06, 1.55), (-.14, 1.86), (-.44, 1.98), (-.68, 1.86), (-.76, 1.55)]; prisma(U, .26, la, (0, 0, 0)); I = [(x * .93, .04 + (y - .02) * .93) for x, y in U if y > 0] + [(-.70, .10), (.70, .10)]; I = sorted(I, key=lambda p: math.atan2(p[1] - .8, p[0])); prisma(I, .012, gu, (0, 0, .262)); k = leer((-.76, 0, .27), (0, -44, 0)); alles(k, lambda: prisma([(x + .76, y) for x, y in U], .025, la)); rohr([(.70, .35, .26), (.36, .40, .72)], .012, la)
        kiste(1.40, .20, .05, sw, (0, -.38, .16)); [kiste(.0245, .17, .025, w, (-.63 + i * .0257, -.385, .195 - (.02 if i == 28 else 0)), bev=.002) for i in range(50)]; [kiste(.014, .10, .03, sw, (-.617 + i * .0257, -.345, .215), bev=.002) for i in range(49) if i % 7 not in (2, 6)]; [kiste(.05, .36, .30, la, (x, -.38, .12), bev=.012) for x in (-.735, .735)]
        [rohr([(-.5 + i * .22, .12, .30), (-.62 + i * .13, 1.55 - i * .20, .30)], .004, leucht('#9ff4ff', 14)) for i in range(5)]; g = np.random.default_rng(3); [rohr([V((-.6 + i * .11, .15 + g.random(), .30)) + V((g.normal() * .2 * t, t * .5, t * .5 * g.random() + .3 * t * t)) for t in np.linspace(0, 1, 9)], .0022, gu) for i in range(11)]; [zyl(.05, .62, la, p, (0, 0, 0), 20, .032) for p in ((-.62, -.05, -.30), (.62, -.05, -.30), (-.40, 1.6, -.30))]
    alles(e, f); punkt((.35, -1.5, .75), 7, '#8fe8ff', .08); funkeln(120, (0, -1.2, 0), (2, 1, .9), .004, '#dff2ff', 3); kamera((0, -6.6, .55), (.1, -.6, .02), 42, 4, (.3, -1.6, 0))
@szene
def zwilling():
    s = himmel('blau', .5); licht(s, 6, 1, 6); lade('s_falk', (-1.75, -2.2, -.45), (8, -4, 34), 1.5, .25); bruch('s_falk', (.95, .8, .20), (20, -16, 214), 3.8, ((.4,),), .28, 8, russ=.95, seed=9, funken=False); truemmer(120, (.9, .8, 0), (2.2, 1, .8), .035); funkeln(260, (.8, .4, .1), (1.8, .8, .8), .004, '#cfe8ff', 5); punkt((-.5, -1.6, .1), 16, '#ffd8a8', .1); kamera((0, -7, .15), (0, 0, 0), 42, 5, (.3, 0, 0))
@szene
def telefon():
    himmel('leer', .3, .2, grund='#030507'); halle(12, '#2e343b', '#30506a'); d = metall('#23262b', .4, .6); r = einfach('bakelit', '#14100e', .22, Coat_Weight=.6); e = leer((.55, 1.1, 1.42), (0, 0, 0), 1.2)
    def f():
        kiste(.62, .06, .92, d, (0, .10, 0), bev=.02); kiste(.34, .16, .46, r, (-.08, 0, .02), bev=.04); zyl(.115, .03, metall('#b8b2a4', .25, .4), (-.08, -.09, -.05), (90, 0, 0), 48); [zyl(.016, .02, r, (-.08 + .08 * math.cos(a), -.106, -.05 + .08 * math.sin(a)), (90, 0, 0), 16) for a in np.arange(10) * TAU / 11]; rohr([(-.27, -.10, .22), (-.24, -.16, .30), (-.08, -.18, .33), (.08, -.16, .30), (.11, -.10, .22)], .034, r); [ball(.062, r, (x, -.10, .22), (1, .8, 1)) for x in (-.26, .10)]
        rohr([(.10 + .03 * math.cos(t * 11), -.12 + .03 * math.sin(t * 11), .20 - t * .10 - .14 * math.sin(t * .75)) for t in np.linspace(0, 4.2, 160)], .008, r); ball(.040, leucht('#ff3a1c', 40), (.23, .03, .30)); zyl(.055, .03, d, (.23, .07, .30), (90, 0, 0))
    alles(e, f); punkt((.85, .75, 1.80), 26, '#ff4022', .05); astronaut((-.75, -.10, 0), (0, 0, 126), .95, dict(arm_l=(12, 10, 14), arm_r=(74, 6, 24), bein_l=(3, 6, 5), bein_r=(-4, 6, 8)), licht_=True); flaeche((-2.4, -2.8, 2.6), (.1, .8, 1.1), 130, .9, '#a8c8ff'); funkeln(140, (0, 0, 1.2), (1.8, 1, .8), .003, '#c8dcff', 3); kamera((.05, -3.9, 1.45), (0, .5, 1.28), 34, 3, (.2, .6, 1.4)); return dict(spp=160)
@szene
def tresor():
    s = himmel('gasblau', .45); licht(s, 7, .9, 4); st = metall('#7c828a', .28, .7, .35); d = metall('#3a3e44', .35, .6); m = messing('#b98a44', .25); e = leer((.65, .2, .05), (10, 0, -26), 1.0)
    def f():
        ball(1.25, st, (0, 0, 0), seg=0); [ring(1.255 * math.cos(a), .035, d, (0, 0, 1.255 * math.sin(a)), n=120) for a in (-.75, -.35, .35, .75)]; [ring(1.262, .030, d, (0, 0, 0), (90, 0, a), 120) for a in (60, 120)]; zyl(.72, .16, d, (0, -1.10, 0), (90, 0, 0), 96, bev=.02); zyl(.60, .12, st, (0, -1.20, 0), (90, 0, 0), 96, bev=.02); [zyl(.045, .08, m, (.50 * math.cos(a), -1.27, .50 * math.sin(a)), (90, 0, 0), 24) for a in np.arange(12) * TAU / 12]
        ring(.27, .022, m, (0, -1.38, 0), (90, 0, 0)); [rohr([(0, -1.36, 0), (.27 * math.cos(a), -1.38, .27 * math.sin(a))], .014, m) for a in np.arange(5) * TAU / 5]; zyl(.06, .16, m, (0, -1.32, 0), (90, 0, 0)); g = np.random.default_rng(2); [rohr([V((math.cos(a), math.sin(a), b)).normalized() * 1.27 for a, b in zip(np.linspace(q, q + .5, 9), g.normal(size=9) * .06 + c)], .008, d) for q, c in ((-2.6, .5), (-.6, -.5), (-2.2, -.6))]
    alles(e, f); truemmer(60, (0, .6, 0), (2.6, 1.2, .9), .05); g = np.random.default_rng(4); P = V((.02, -1.30, .20)); ball(.03, leucht('#cfe8ff', 160), P); punkt(P + V((-.05, -.12, .04)), 26, '#9fd0ff', .05); [rohr([P, P + V((g.normal() - .5, -abs(g.normal()), g.normal() - .4)).normalized() * (.1 + .4 * g.random())], .0028, leucht('#ffb860', 30)) for _ in range(46)]; astronaut((-1.05, -1.75, -.80), (0, 6, 214), .92, dict(arm_l=(20, 20, 30), arm_r=(78, -14, 14), bein_l=(16, 8, 36), bein_r=(-8, 10, 24))); kamera((0, -6.4, .15), (.05, 0, .02), 42, 5, (.1, -1.2, 0))
@szene
def nest():
    himmel('leer', .3, .22, grund='#040507'); halle(17, '#30353b', '#7a4a20'); g = np.random.default_rng(8); o = obsidian(3.2, '#59f0e0', 7); wo = einfach('wolle', '#b89a58', .95, Sheen_Weight=.6)
    for i in range(170):
        a = g.random() * TAU; h = g.random(); R = .78 + .30 * h + g.normal() * .05; p = V((.15 + R * math.cos(a), .35 + R * .8 * math.sin(a), .08 + .42 * h)); t = V((-math.sin(a), .8 * math.cos(a), .25 * g.normal())); kristall(.018 + .035 * g.random(), .5 + .4 * g.random(), o, p - t * .25, t + V((math.cos(a), math.sin(a), .4)) * .18 * g.normal(), 4, .5, i)
    for i in range(60): a = g.random() * TAU; R = .62 * math.sqrt(g.random()); p = V((.15 + R * math.cos(a), .35 + .8 * R * math.sin(a), .14 + .25 * R * R)); rohr([p + V(g.normal(size=3)) * .09 * V((1, 1, .3)) for _ in range(5)], .010, wo)
    for i, (x, y, r, h) in enumerate(((-.12, .25, .20, 3.4), (.34, .18, .18, 1.4), (.18, .56, .21, .8))): q = einfach('kugel%d' % i, '#0a1614', .12, Emission_Color=hexc('#6ff4e4'), Emission_Strength=h * .5, Coat_Weight=.8); ball(r, q, (x, y, .36), (1, 1, 1.12)); punkt((x, y - .1, .80), 9 * h, '#6ff4e4', .1)
    astronaut((-1.45, -.05, 0), (0, 0, 112), .92, dict(arm_l=(50, 10, 40), arm_r=(16, 14, 24), bein_l=(62, 12, 92), bein_r=(4, 10, 84), kopf=(14, 0))); flaeche((3.2, -2.4, 2.8), (.3, .4, .3), 60, .9, '#ffc890'); container('#4a5a62', (2.5, 1.7, .55), (0, 0, -14), .9); kamera((.1, -4.0, 1.75), (.05, .45, .55), 32, 3, (.1, .1, .4)); return dict(spp=160)
@szene
def denkmal():
    s = himmel('lochfern', .6); licht(s, 7, 1.1, 5); b = metall('#7a5230', .34, .8, .3); e = leer((.55, .2, -.83), (0, 5, -14), 1.02)
    def f():
        kiste(1.5, .9, .34, fels('#6a645c', '#2c2824', 2), (.12, 0, -.18), bev=.03); farbe(astronaut((0, 0, 0), (0, 0, 62), 1., dict(arm_l=(84, 10, 14), arm_r=(80, 6, 22), bein_l=(26, 8, 22), bein_r=(-24, 8, 8), kopf=(12, 0)), licht_=False), b); kiste(.10, .82, 1.95, b, (.72, .0, .98), bev=.02); [kiste(.13, .60, .05, b, (.70, 0, z), bev=.01) for z in (.35, .98, 1.6)]; ring(.10, .018, b, (.63, -.18, 1.0), (0, 90, 0)); schrift('ER BLIEB', .17, einfach('gravur', '#e0c48c', .4), (.10, -.458, -.18), (90, 0, 0), .006, SERIF)
    alles(e, f); lade('s_sperling', (-2.2, -.6, .75), (4, -6, 26), .85, .2); truemmer(30, (0, .5, -.2), (2.4, 1, 1), .05); astronaut((-.50, -1.2, -1.02), (6, 0, 208), .27, dict(arm_l=(16, 20, 20), arm_r=(20, 16, 30), bein_l=(6, 8, 14), bein_r=(-4, 8, 12), kopf=(-22, 0))); flaeche((-2.6, -4.5, -1.), (.5, 0, .3), 90, 1.6, '#ffd8a8'); kamera((0, -6.6, -.35), (.1, 0, .05), 40, 5, (.5, 0, 0))
@szene
def arche():
    himmel('leer', .3, .22, grund='#03060a'); d = metall('#4a5058', .35, .5); w = lack('#aab2b6', .4, .6); gl = einfach('eisglas', '#8fd8e8', .22, Emission_Color=hexc('#5fd0ea'), Emission_Strength=.55, Coat_Weight=1.); gr = leucht('#6fffb0', 16); ro = leucht('#ff5030', 16); g = np.random.default_rng(4); kiste(3.2, 40, .1, metall('#1d2126', .22, .5), (0, 16, -.05)); [kiste(.05, 40, .02, leucht('#7fe0ff', 2.4), (x, 16, .012)) for x in (-1.05, 1.05)]
    for x in (-1, 1):
        for i in range(17):
            y = -1.1 + i * 1.12; kiste(.16, .10, 4.4, d, (x * 1.32, y - .56, 2.1), bev=.01)
            for k in range(4):
                z = .52 + k * 1.02; o = zyl(.40, .22, w, (x * 1.62, y, z), (0, 90, 0), 40, bev=.03); q = zyl(.30, .02, gl, (x * 1.50, y, z), (0, 90, 0), 36); q.scale = (1, .82, 1); ball(.026, gr if g.random() > .08 else ro, (x * 1.49, y + .36, z - .30))
    [punkt((0, y, 4.0), 60, '#8fd8f0', .4) for y in (1, 6, 12)]; punkt((0, 22, 2.2), 900, '#bfeaff', 1.); dunst(.02, (6, 30, 6), (.7, .9, 1), .4, (0, 12, 2)); astronaut((.12, 1.1, 0), (0, 0, 176), .95, RUECK); kamera((-.1, -3.1, 1.55), (.05, 4, 1.75), 26, 4, (0, 1.1, 1.2)); return dict(spp=160)
@szene
def segel():
    s = himmel('lochfern', .7); licht(s, 7, 1., 6); f_ = M('folie'); f_.P(Base_Color=hexc('#e8c890'), Metallic=1., Roughness=.20, Normal=f_.bump(f_.noise(5, 6, .6), .35, .06)); n = 40; P = [((u - .5) * 3.4, .55 * (((u - .5) * 2) ** 2 + ((v - .5) * 2) ** 2) + .02 * math.sin(v * 40), (v - .5) * 3.1) for v in np.linspace(0, 1, n + 1) for u in np.linspace(0, 1, n + 1)]; F = [[j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i] for j in range(n) for i in range(n) if not (abs(i - 29) < 2 and abs(j - 26) < 4 - abs(i - 29))]; e = leer((.75, .9, .15), (8, 10, -34), 1.); alles(e, lambda: (netz('segel', P, F, None, f_.m), [rohr([(x, .02 + .55, z) if 0 else (x * .5 * 3.4, 1.1, z * .5 * 3.1), (0, -1.9, -.1)], .0035, metall('#c8ccd2', .2, .2)) for x in (-1, 1) for z in (-1, 1)], [rohr([(x, .55 * ((x / 1.7) ** 2 + (z / 1.55) ** 2), z) for x, z in ((-1.7 * a, -1.55 * b), (0, 0), (1.7 * a, 1.55 * b))], .008, metall('#8a8e94')) for a, b in ((1, 1), (1, -1))], zyl(.10, .24, lack('#8a7a5a', .5, .9), (0, -2.0, -.1), (90, 0, 0), 24), ball(.045, leucht('#ffd8a0', 30), (.0, -2.14, -.1))))
    lade('s_grille', (-2.1, -.9, -.55), (6, -4, 30), 1.0, .2); funkeln(120, (0, 0, 0), (2.8, 1.5, 1.2), .004, '#ffe8c0', 3); kamera((0, -7, .1), (0, 0, 0), 42, 6, (.2, -.8, 0))
@szene
def kette():
    s = himmel('nebel', .6); licht(s, 7, 1, 5); m = metall('#4a4038', .5, .9, .4); g = np.random.default_rng(3); A, B = V((2.9, -2.7, -.95)), V((-3.4, 12, 2.6)); n = 26; d = (B - A).normalized(); q = d.to_track_quat('X', 'Z')
    for i in range(n): o = ring(.42, .125, m, (0, 0, 0), n=64); o.scale = (1.45, .88, 1); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q @ Matrix.Rotation(math.radians(90 * (i % 2) + 24), 3, 'X').to_quaternion(); o.location = A + d * (i * .93)
    lade('s_sperling', (-1.35, -1.5, -.45), (6, -4, 36), .95, .15); punkt((.4, -1.7, .2), 20, '#ffcf98', .1); brocken_viele(14, 4, (3, 4, 1.4), (0, 5, 0), .2); funkeln(180, (0, 0, 0), (3, 2, 1.2), .004, '#dfe4ff', 3); kamera((0, -7, .05), (.05, 0, 0), 42, 4.5, (.6, -1., 0))
@szene
def kinderz():
    s = himmel('blau', .75); licht(s, 3, .6, 3); w = einfach('wand', '#5a6a78', .8); h = holz('#8a6a48', '#4a3018', 1.4, .5); d = metall('#3a3e44', .5, .8); e = leer((.15, .3, -.95), (0, 6, -9), 1.0)
    def f():
        kiste(3.0, 2.2, .10, h, (0, .5, -.05), bev=.01); kiste(3.0, .10, 2.0, w, (0, 1.55, .98), bev=.01); kiste(.10, 2.2, 2.0, w, (-1.46, .5, .98), bev=.01); g = np.random.default_rng(6); [rohr([(1.45, -.5 + .2 * i, -.05), (1.5 + .25 * g.random(), -.45 + .2 * i, .05 + .1 * g.normal())], .02, d) for i in range(11)]; [rohr([(1.45, 1.55, .1 + .2 * i), (1.55 + .3 * g.random(), 1.55 + g.normal() * .08, .12 + .2 * i)], .02, d) for i in range(10)]
        kiste(.72, 1.35, .10, h, (-.95, .78, .30), bev=.02); kiste(.68, 1.28, .14, einfach('laken', '#e8e4d8', .9, Sheen_Weight=.4), (-.95, .78, .40), bev=.05); kiste(.70, .80, .10, einfach('decke', '#3a5a8a', .9, Sheen_Weight=.6), (-.95, .52, .48), bev=.045); kiste(.42, .24, .10, einfach('kissen', '#f2efe6', .9), (-.95, 1.24, .52), bev=.045); [kiste(.07, .07, .62, h, (-.95 + x * .34, .78 + y * .66, .30), bev=.01) for x in (-1, 1) for y in (-1, 1)]; kiste(.72, .05, .34, h, (-.95, 1.45, .60), bev=.02)
        kiste(.36, .36, .42, h, (-.10, 1.28, .21), bev=.02); ball(.12, einfach('schirm', '#20242c', .5), (-.10, 1.28, .54)); [ball(.012, leucht('#ffe8b0', 50), V((-.10, 1.28, .54)) + V(v).normalized() * .12) for v in g.normal(size=(30, 3))]; [ball(.010 + .010 * g.random(), leucht('#ffe4a8', 26), (-1.3 + 2.6 * g.random(), 1.495, .55 + 1.35 * g.random()), (1, .1, 1)) for _ in range(90)]; [ball(.010 + .008 * g.random(), leucht('#ffe4a8', 26), (-1.405, -.4 + 1.9 * g.random(), .6 + 1.3 * g.random()), (.1, 1, 1)) for _ in range(50)]
        kiste(.22, .14, .10, lack('#a8462c', .5, .6), (.55, .55, .08)); [zyl(.045, .16, d, (.55 + x * .07, .55, .045), (90, 0, 0), 24) for x in (-1, 1)]
    alles(e, f); punkt((.10, 1.0, -.05), 26, '#ffd89a', .1); astronaut((1.35, -1.0, -.72), (0, 6, 138), .72, dict(arm_l=(12, 20, 20), arm_r=(24, 12, 30), bein_l=(12, 8, 24), bein_r=(-6, 8, 16), kopf=(6, 0))); truemmer(40, (1.6, .4, -.2), (1, 1, .9), .04); kamera((.1, -5.6, .45), (.1, .3, -.12), 40, 4, (-.2, .3, 0)); return dict(spp=160)

# ==================== Signale ====================
def brett(e, matt=False, seed=3):
    a, b = einfach('hell', '#d9c8a0', .35), einfach('dunkel', '#3a1f12', .3); W, Z = einfach('weiss', '#e8dfc8', .25, Coat_Weight=.5), einfach('schwarz', '#0d0c0e', .15, Coat_Weight=.8)
    def fig(m, x, y, t, liegt=False):
        H = dict(b=.085, t=.10, s=.125, l=.135, d=.17, k=.19)[t]; r = .034 if t == 'b' else .040; q = leer((x, y, .02 if not liegt else .045), (0, 0, 0) if not liegt else (0, 88, 24), 1.); P = [(r, 0), (r, .012), (r * .75, .025), (r * .42, .045), (r * .34, H * .62), (r * .62, H * .68), (r * .62, H * .72)]
        def f():
            dreh(P, m, n=28)
            if t == 'b': ball(r * .55, m, (0, 0, H * .82))
            elif t == 't': zyl(r * .72, H * .3, m, (0, 0, H * .85), seg=20)
            elif t == 's': kiste(r * .7, r * 1.7, H * .34, m, (0, -r * .15, H * .88), (24, 0, 0), .008)
            else: dreh([(r * .36, H * .7), (r * .66, H * .92), (r * .3, H * .97), (0, H * .98)], m, n=28); (kiste(.008, .008, .04, m, (0, 0, H * 1.06), bev=.001), kiste(.026, .008, .008, m, (0, 0, H * 1.07), bev=.001)) if t == 'k' else ball(.010, m, (0, 0, H * 1.0))
        alles(q, f); q.parent = e
    alles(e, lambda: (kiste(1.0, 1.0, .05, holz('#4a2814', '#200f06', 1, .3), (0, 0, -.02), bev=.01), [kiste(.11, .11, .012, a if (i + j) % 2 else b, (-.385 + i * .11, -.385 + j * .11, .012), bev=.001) for i in range(8) for j in range(8)])); F = lambda i, j: (-.385 + i * .11, -.385 + j * .11)
    for m, t, i, j in ((W, 'k', 6, 0), (W, 't', 5, 0), (W, 'b', 5, 1), (W, 'b', 6, 1), (W, 'b', 7, 2), (W, 'd', 3, 4), (W, 's', 2, 3), (Z, 't', 0, 7), (Z, 'b', 0, 6), (Z, 'b', 1, 5), (Z, 'b', 6, 6), (Z, 'l', 4, 5), (Z, 's', 5, 3)): fig(m, *F(i, j), t)
    fig(Z, *F(6, 7) if not matt else (.17, .11), 'k', matt); return F
@szene
def schach():
    s = himmel('lochfern', .7, .6); d = metall('#30343a', .35, .6); h = holz('#4a2a16', '#1e0f06', 1.2, .4); zyl(4, .1, metall('#1c1f24', .2, .5), (0, .5, -.05), seg=96); [rohr([(2.6 * math.cos(b) * math.cos(a), 1.2 + 2.6 * math.cos(b) * math.sin(a), 2.7 * math.sin(b)) for b in np.linspace(0, pi / 2, 20)], .035, d) for a in np.arange(12) * TAU / 12 if math.sin(a) > -.1]; [ring(2.6 * math.cos(b), .028, d, (0, 1.2, 2.7 * math.sin(b)), bogen=pi) for b in (.02, .45, .9)]
    zyl(.62, .05, h, (0, .15, .74), seg=64); zyl(.06, .72, h, (0, .15, .36)); zyl(.32, .04, h, (0, .15, .02)); e = leer((0, .15, .80), (0, 0, 24), .95); brett(e); st = einfach('polster', '#4a1c1a', .8, Sheen_Weight=.5); [ (kiste(.5, .5, .08, st, (x, .30, .46), (0, 0, x * -10), .03), kiste(.07, .5, .66, h, (x + .24 * (1 if x > 0 else -1), .30, .82), (0, 8 if x > 0 else -8, x * -10), .02), [kiste(.05, .05, .44, h, (x + a * .20, .30 + b * .20, .22)) for a in (-1, 1) for b in (-1, 1)]) for x in (-1.15, 1.15)]
    kiste(.34, .22, .20, lack('#4a5a4a', .5, .8), (.36, .62, .87), (0, 0, -20), .02); ball(.018, leucht('#ff7a30', 40), (.28, .50, .93)); rohr([(.45, .66, .95), (.48, .70, 1.7)], .006, d); punkt((-.1, -.1, 1.7), 26, '#ffcf90', .08); astronaut((-1.12, .28, .06), (0, 0, 90), .84, dict(arm_l=(30, 6, 60), arm_r=(48, 4, 34), bein_l=(84, 8, 86), bein_r=(84, 8, 86), kopf=(18, 0)), '#8a8478', '#5a3a2a'); flaeche((-2.6, -2.6, 2.4), (0, .2, .8), 40, .8, '#ffd8a8'); kamera((.35, -3.0, 1.85), (.0, .4, .92), 30, 3, (0, .1, .85)); return dict(spp=160)
@szene
def schach2():
    himmel('lochnah', .5, .6); tisch('#3a2012', '#170a04'); e = leer((.12, .10, .03), (0, 0, 26), 1.35); brett(e, True); br = einfach('brief', '#efe4c8', .85); q = leer((-1.05, -.42, .01), (0, 0, 14)); t = einfach('tinte', '#1c1a2a', .6); alles(q, lambda: (papier(.66, .90, br, (0, 0, 0), (0, 0, 0), 5, .006), [schrift(z, .062, t, (-.27, .33 - i * .10, .012), (0, 0, 0), .0004, SCHREIB, False) for i, z in enumerate(('Du hättest es', 'sehen können.', 'Ich habe es dir', 'vierzig Jahre lang', 'nicht gesagt.', 'Danke für jeden', 'einzelnen Zug.'))]))
    ball(.10, leucht('#ffb050', 5), (1.05, .62, .24), (1, 1, 1.3)); zyl(.12, .06, messing(), (1.05, .62, .03)); punkt((1.0, .45, .55), 30, '#ffb868', .08); flaeche((-2.4, .8, 2.2), (0, 0, 0), 46, .5, '#a8c8ff'); kamera((.05, -2.5, 1.65), (.02, .02, .02), 35, 3, (.1, -.1, .1)); return dict(spp=140)
@szene
def maler():
    s = himmel('lochnah', .75); licht(s, 4, .8, 5, '#ffe0b8'); d = metall('#2c3036', .35, .6); h = holz('#5a3c22', '#2a1a0c', 1.6, .5); kiste(9, 2.6, .10, d, (0, .2, -1.05)); [kiste(.04, 2.6, .02, leucht('#ffb060', 1.6), (-4 + i, .2, -.995)) for i in range(9)]; g = np.random.default_rng(2)
    for i, x in enumerate((-2.75, -1.65, -.55, 1.75)):
        e = leer((x, .75, -1.0), (0, 0, (-14, -8, -3, 14)[i]), 1.0); r = .10 + .05 * i; T = np.linspace(0, TAU, 60)
        def f():
            [rohr([(a * .30, 0, 0), (a * .05, .04, 1.62)], .018, h) for a in (-1, 1)]; rohr([(0, .42, 0), (0, .05, 1.6)], .018, h); kiste(.70, .06, .04, h, (0, -.04, .62)); kiste(.82, .03, .72, einfach('leinwand', '#0a0b14', .8), (0, -.03, 1.02), (-6, 0, 0), .004); q = leer((0, -.055, 1.02), (-6, 0, 0))
            def b(): [tube([V((k * r * math.cos(t) + g.normal() * .003, 0, k * r * .55 * math.sin(t) + g.normal() * .003)) for t in T], .010, einfach('oel%d' % int(k * 10), c, .5, Emission_Color=hexc(c), Emission_Strength=.5)) for k, c in ((1.15, '#ffd890'), (1.5, '#e89040'), (1.9, '#a84c20'), (2.4, '#4a2a4a'))]; ball(r, einfach('schwarzoel', '#000000', .4), (0, .004, 0), (1, .05, .55)); [ball(.004, einfach('stern', '#d8e0ff', .5, Emission_Color=(1, 1, 1, 1), Emission_Strength=1.), (.38 * (g.random() * 2 - 1), 0, .32 * (g.random() * 2 - 1))) for _ in range(30)]
            alles(q, b)
        alles(e, f)
    astronaut((.72, .15, -1.0), (0, 0, 150), .92, dict(arm_l=(50, 14, 50), arm_r=(70, 20, 24), bein_l=(3, 6, 5), bein_r=(-4, 6, 8)), '#6a6258', '#8a5a2a'); flaeche((-1.5, -4, 1.6), (-.6, .4, -.1), 90, 1., '#ffe0b8'); kamera((0, -6.0, .25), (0, .4, -.10), 40, 5, (0, .4, 0)); return dict(spp=140)
@szene
def imker():
    s = himmel('loch', .55, .6); d = messing('#b08a4c', .3); kiste(9, 3.4, .1, metall('#1c1f24', .2, .5), (0, .6, -1.05)); g = np.random.default_rng(5); w = einfach('wabe', '#c8842a', .4, Subsurface_Weight=.3, Subsurface_Scale=.02); gl = glas('#f4fbff', .0, 1.12); B = []
    for x, y in ((-1.75, .75), (.55, .45), (2.35, 1.35)):
        zyl(.60, .10, d, (x, y, -.96), seg=64); zyl(.60, .10, d, (x, y, .98), seg=64); q = zyl(.55, 1.84, gl, (x, y, .01), seg=80, bev=.002); q.visible_shadow = False
        for k in (-.22, 0, .22):
            for i in range(9):
                for j in range(13):
                    X, Z = (i - 4) * .088 + (.044 if j % 2 else 0), -.74 + j * .078 * 1.45
                    if abs(X) < math.sqrt(max(0, .46 ** 2 - k * k)) and Z < .75: o = ring(.043, .009, w, (x + X, y + k, Z), (90, 0, 0), 6); o.scale = (1, 1.12, 3)
        punkt((x, y - .1, .86), 16, '#ffc070', .1)
        for _ in range(130): p = V((x + g.normal() * .20, y - .34 + g.normal() * .10, g.normal() * .32)); B.append((Matrix.Translation(p) @ V((.35, 1, .25 + g.normal() * .15)).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((.6, .6, 1.3, 1)), .017))
    for i in range(150): t = g.random(); p = V((-.6, -1.4, -.3)).lerp(V((1.2, 6, 1.0)), t) + V(g.normal(size=3)) * .16; B.append((Matrix.Translation(p) @ V((.3, 1, .2)).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((.6, .6, 1.3, 1)), .016))
    schar(B, einfach('biene', '#e8a020', .5, Emission_Color=hexc('#ffb030'), Emission_Strength=.8)); astronaut((-.55, -.35, -1.0), (0, 0, 198), .92, dict(arm_l=(30, 24, 40), arm_r=(56, 20, 40), bein_l=(3, 6, 5), bein_r=(-4, 6, 8)), '#d8d2c0', '#c8a040'); flaeche((2.4, -3.6, 1.8), (0, .4, 0), 90, 1.2, '#ffd8a8'); kamera((0, -5.6, .15), (.1, .5, -.02), 38, 4, (0, .2, 0)); return dict(spp=160)
@szene
def orchester():
    s = himmel('lochnah', .8); licht(s, 6, 1, 6, '#ffe0b8'); lade('s_exzellenz', (.35, .4, -.05), (6, -8, 212), 4.0, 0, glut=3.4); li = leucht('#ffcf80', 1.6); [ring(.9 + i * .55, .006 + .002 * i, leucht('#ffcf80', 2.4 / (1 + i * .6)), (.2, .2, -.05), (76, 10, 0), 140) for i in range(6)]; punkt((.2, -1.6, .2), 30, '#ffcf90', .2); funkeln(360, (.2, 0, 0), (2.8, 1.6, .9), .005, '#ffd898', 3); lade('s_sperling', (-2.35, -2.0, -.55), (6, -4, 28), .7, .2); kamera((0, -7, .25), (0, 0, 0), 42, 6, (.2, -.4, 0))
@szene
def geburt():
    himmel('leer', .3, .22, grund='#070504'); halle(21, '#3c3a38', '#ff9040', boden='#2a2622'); co = lack('#8a5a34', .5, .8); tu = einfach('tuch', '#e8dcc4', .95, Sheen_Weight=.6); e = leer((.15, .20, 0), (0, 0, -10)); alles(e, lambda: (kiste(1.05, .62, .10, co, (0, 0, .52), bev=.02), [kiste(1.05, .05, .34, co, (0, y, .66), bev=.015) for y in (-.31, .31)], [kiste(.05, .62, .34, co, (x, 0, .66), bev=.015) for x in (-.52, .52)], kiste(1.1, .7, .46, metall('#3a3e44', .4, .6), (0, 0, .23), bev=.03)))
    g = np.random.default_rng(3); n = 36; P = [((i / n - .5) * 1.0, (j / n - .5) * .72, .74 + .05 * math.sin(i * .7) * math.cos(j * .5) + .10 * math.exp(-(((i / n - .5) * 3.0) ** 2 + ((j / n - .5) * 4.5) ** 2)) + .008 * g.random()) for j in range(n + 1) for i in range(n + 1)]; q = netz('decke', P, [[j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i] for j in range(n) for i in range(n)], None, tu, sub=1); q.parent = e; rohr([(.15, .5, 3.4), (.15, .30, 2.05)], .012, metall('#2a2a2c')); dreh([(.03, .16), (.12, .10), (.20, 0)], metall('#3a3020', .4, .5), (.15, .30, 1.92)); ball(.06, leucht('#ffcf88', 60), (.15, .30, 1.92)); punkt((.15, .25, 1.75), 70, '#ffc070', .08)
    astronaut((-1.0, .15, 0), (0, 0, 100), .92, dict(arm_l=(56, 4, 30), arm_r=(48, 4, 40), bein_l=(62, 10, 96), bein_r=(2, 10, 86), kopf=(16, 0)), '#b8aa94', '#8a4a2a'); astronaut((1.45, .75, 0), (0, 0, -62), .95, dict(arm_l=(30, 8, 80), arm_r=(28, 8, 84), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(12, 0)), '#8a94a0'); flaeche((-.6, -3.4, 2.6), (.1, .6, .9), 70, 1.2, '#a8bcd8'); container('#46684a', (-2.6, 1.7, .55), (0, 0, 10), .9); container('#b0562a', (2.9, 1.9, .55), (0, 0, -8), .9); kamera((.1, -4.0, 1.55), (.1, .3, .95), 33, 3, (.1, 0, .8)); return dict(spp=160)
@szene
def wahl():
    himmel('leer', .3, .24, grund='#05070a'); halle(27, '#363c44', '#ffc070'); kiste(3.2, 1.1, .08, holz('#4a2c18', '#201006', 1, .4), (.1, .25, .80), bev=.01); [kiste(.10, .9, .78, metall('#2a2d32'), (x, .25, .39)) for x in (-1.2, 1.4)]; gl = glas('#f2f8ff', 0., 1.2); g = np.random.default_rng(4)
    for x, c in ((-.55, '#eee8da'), (.75, '#141418')):
        q = dreh([(.10, .0), (.28, .05), (.38, .20), (.36, .36), (.30, .44)], gl, (x, .2, .84)); q.modifiers.new('d', 'SOLIDIFY').thickness = .012; m = einfach('kugel' + c, c, .25, Coat_Weight=.6); k = 0
        for z in range(6):
            for i in range(14): a = i * 2.4 + z; r = .27 * math.sqrt((i + .5) / 14) * (1 if z > 0 else .7); ball(.040, m, (x + r * math.cos(a), .2 + r * math.sin(a), .90 + z * .055))
    ball(.045, leucht('#ffd8a0', 1.6), (.10, -.08, .885)); schrift('51', .15, leucht('#ffcf90', 2), (-.55, -.31, .80), (90, 0, 0), .004, ENG); schrift('51', .15, leucht('#ffcf90', 2), (.75, -.31, .80), (90, 0, 0), .004, ENG); [astronaut((x, y, 0), (0, 0, r), s, dict(arm_l=(16, 12, 24), arm_r=(20, 10, 40), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(10, 0)), c, licht_=False) for x, y, r, s, c in ((-2.0, 1.3, 30, .95, '#6a6660'), (-1.1, 1.75, 14, .92, '#8a8478'), (.1, 1.9, 0, .58, '#a89880'), (1.15, 1.7, -12, .95, '#5a6068'), (2.1, 1.35, -30, .9, '#7a7064'))]; punkt((.1, .1, 2.4), 90, '#ffcf98', .2); flaeche((-2.4, -3.0, 2.6), (0, .6, .9), 170, 1.2, '#b8cce8'); kamera((.1, -3.7, 1.75), (.1, .6, 1.02), 32, 3, (.1, .1, .95)); return dict(spp=160)
@szene
def schule():
    s = himmel('terra', .8, .7); d = metall('#2a2e34', .35, .6); kiste(9, 4, .1, metall('#1d2024', .2, .5), (0, .2, -1.05)); [kiste(.14, .20, 3.4, d, (x, 1.9, .4), bev=.02) for x in (-3.3, -1.65, 0, 1.65, 3.3)]; kiste(8, .26, .22, d, (0, 1.9, -.92), bev=.02); kiste(8, .26, .3, d, (0, 1.9, 1.75), bev=.02); g = np.random.default_rng(7); X = [-2.3, -1.75, -1.15, -.62, -.10, .42, .95, 2.2, 2.65]
    for i, x in enumerate(X): astronaut((x, 1.15 + g.normal() * .14, -1.0), (0, 0, 180 + g.normal() * 14), .46 + .10 * g.random(), dict(arm_l=(16 + 40 * (i == 3), 14, 20), arm_r=(16 + 74 * (i % 4 == 1), 10, 12), bein_l=(3, 7, 5), bein_r=(-4, 7, 8), kopf=(-8, g.normal() * 14)), ('#c9c5ba', '#b0a890', '#a8b0b8')[i % 3], ('#d8702a', '#3a7aa8', '#8a9a3a', '#a83a4a')[i % 4])
    astronaut((1.62, .95, -1.0), (0, 0, 156), .95, dict(arm_l=(20, 14, 24), arm_r=(24, 26, 20), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(6, 0)), '#8a8478', '#5a3a6a'); flaeche((-2, -3.5, 1.6), (0, 1, -.4), 46, 1.4, '#ffd8b0'); punkt((0, .2, 1.6), 34, '#ffcf98', .3); kamera((.1, -4.4, .05), (.1, 1.2, .05), 34, 5, (0, 1, 0)); return dict(spp=140)
@szene
def gericht():
    himmel('leer', .3, .18, grund='#050404'); halle(31, '#33363b', '#ff4020'); d = metall('#4a4e54', .32, .7); e = leer((0, 2.45, 1.35)); alles(e, lambda: (zyl(1.12, .24, metall('#24272c', .4, .6), (0, 0, 0), (90, 0, 0), 96, bev=.03), zyl(.96, .16, d, (0, -.10, 0), (90, 0, 0), 96, bev=.03), ring(.42, .05, metall('#22252a'), (0, -.20, .12), (90, 0, 0)), ball(.40, leucht('#ff5a30', 1.4), (0, -.18, .12), (1, .05, 1)), [kiste(.10, .10, .34, d, (.82 * math.cos(a), -.18, .82 * math.sin(a)), (0, -math.degrees(a) + 90, 0), .02) for a in np.arange(8) * TAU / 8], kiste(.6, .06, .10, metall('#8a7a30'), (0, -.24, -.55), bev=.02)))
    punkt((0, 1.6, 1.5), 26, '#ff5a30', .2); l = punkt((0, .1, 4.2), 460, '#ffe8c8', .1, 24, (0, .55, 0)); astronaut((0, .55, 0), (0, 0, 0), .96, dict(arm_l=(-10, 6, 20), arm_r=(-10, 6, 20), bein_l=(1, 6, 3), bein_r=(-1, 6, 3), kopf=(16, 0)), '#a8a294', licht_=False); [astronaut((x, y, 0), (0, 0, r), .95, dict(arm_l=(16, 10, 70), arm_r=(16, 10, 70), bein_l=(1, 6, 3), bein_r=(-1, 6, 3)), '#4a4844', '#5a5650', licht_=False) for x, y, r in ((-2.35, .0, 70), (-2.0, 1.1, 50), (-1.35, 1.75, 30), (2.35, .1, -70), (2.0, 1.15, -50), (1.35, 1.8, -30))]; dunst(.03, (8, 6, 5), (1, .95, .9), .4, (0, .6, 2.2)); flaeche((0, -4, 2.4), (0, .8, 1), 34, 2, '#8fa8c8'); kamera((0, -4.1, 1.35), (0, .8, 1.22), 31, 4, (0, .5, 1.1)); return dict(spp=180)
@szene
def fischer():
    s = himmel('violett', .7); licht(s, 6, 1, 5); lade('s_sperling', (-1.35, -.4, -.55), (0, 6, 10), 3.0, 0); astronaut((-.38, -.85, -.62), (0, 0, 78), .56, dict(arm_l=(56, 4, 34), arm_r=(50, 6, 44), bein_l=(80, 8, 70), bein_r=(76, 8, 78), kopf=(4, 0)), '#8a8274', '#6a4a2a'); A = V((.02, -.95, .02)); B = V((1.0, -.6, .62)); rohr([A, B], .010, holz()); g = np.random.default_rng(4); T = V((2.0, .5, .15)); rohr([B.lerp(T, t) + V((0, 0, -.28 * math.sin(pi * t))) for t in np.linspace(0, 1, 30)], .0035, leucht('#ffe8b0', 3)); li = leucht('#cfa8ff', 9)
    R = [V((2.05 + .16 * math.sin(z * 5) + g.normal() * .02, .6, z)) for z in np.linspace(-1.35, 1.5, 26)]; w = [.02 + .17 * math.sin(pi * i / 25) for i in range(26)]; netz('riss', [p + V((s_ * k, 0, 0)) for p, k in zip(R, w) for s_ in (-1, 1)], [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(25)], None, einfach('riss', '#000000', 1., Emission_Color=hexc('#1a0a30'), Emission_Strength=1.)); [rohr([p + V((s_ * k, -.01, 0)) for p, k in zip(R, w)], .012, li) for s_ in (-1, 1)]; punkt((1.8, 0, .1), 60, '#b890ff', .3); funkeln(240, (2, .4, .1), (.5, .5, 1), .006, '#d8b8ff', 4); kamera((.1, -6.2, .15), (.2, 0, .02), 42, 4.5, (0, -.7, 0))
@szene
def zeugin():
    s = himmel('eis', .7); licht(s, 6, 1.2, 4, '#e8f4ff'); w = lack('#b8bcb4', .5, 1.1); d = metall('#3a3e44', .4, .7); e = leer((.35, -.6, .0), (10, -16, 28), 1.0)
    def f():
        dreh([(.0, -1.25), (.36, -1.2), (.52, -1.0), (.56, -.4), (.56, .5), (.46, .95), (.26, 1.22), (0, 1.3)], w, (0, 0, 0), (0, 90, 0)); [ring(.565, .022, d, (x, 0, 0), (0, 90, 0)) for x in (-.9, -.35, .45)]; kiste(.55, .06, .30, d, (.03, -.545, .10), bev=.05); kiste(.46, .02, .22, einfach('fenster', '#201408', .1, Emission_Color=hexc('#ffb868'), Emission_Strength=2.2), (.03, -.58, .10), bev=.04); [ (zyl(.10, .20, d, (-1.25, y * .2, z * .2), (0, 90, 0), 24, .07)) for y in (-1, 1) for z in (-1, 1)]; schrift('ELEGIE 3', .15, einfach('schr', '#5a1a14', .7), (-.45, -.532, -.185), (109, 0, 0), .001, ENG).__setattr__('visible_shadow', False); rohr([(.3, 0, .5), (.42, 0, 1.0)], .010, d); ball(.026, leucht('#ff3020', 60), (.42, 0, 1.0))
        q = farbe(astronaut((.03, -.40, -.30), (0, 0, 0), .30, dict(arm_l=(20, 8, 40), arm_r=(20, 8, 40), kopf=(6, 0)), licht_=False), einfach('schatten', '#0a0705', .9))
    alles(e, f); eis_ = eis('#cfe8f4', .5); g = np.random.default_rng(3); [kristall(.02 + .03 * g.random(), .08 + .14 * g.random(), eis_, (.35 + g.normal() * .7, -.6 + g.normal() * .3, .1 + g.normal() * .35), g.normal(size=3), 5, .5, i) for i in range(40)]; lade('s_grille', (-2.3, .6, .6), (6, -4, -18), 1.3, .15); funkeln(300, (0, -.6, 0), (2.2, .9, .9), .004, '#e8f6ff', 3); punkt((.2, -1.5, .1), 7, '#ffb868', .1); kamera((0, -6, .1), (0, 0, 0), 44, 4, (.3, -.9, 0))
@szene
def fluechtl():
    s = himmel('lochfern', .75); licht(s, 7, 1.2, 6); g = np.random.default_rng(6); N = ['karawane', 'sperling', 'dromedar', 'einsiedler', 'leviathan', 'sandlaeufer', 'dromedar', 'falk', 'karawane', 'einsiedler', 'dromedar', 'albatros', 'karawane', 'sperling', 'dromedar', 'leviathan', 'einsiedler', 'karawane', 'dromedar', 'sperling', 'karawane', 'dromedar']; A, B = V((2.3, -1.5, -.72)), V((-3.2, 24, 2.7)); w = math.degrees(math.atan2(B.y - A.y, B.x - A.x))
    for i, h in enumerate(N): p = A.lerp(B, i / 21) + V((g.normal() * .32, 0, g.normal() * .20)) * (i > 0); lade('s_' + h, p, (g.normal() * 6, -4, w + g.normal() * 4), 1.05 if h in ('sperling', 'falk', 'einsiedler', 'sandlaeufer', 'albatros') else 1.35, .3, russ=.5, glut=1.)
    lade('s_grille', (-1.9, -1.9, -.35), (6, -4, 62), .85, .15); funkeln(200, (0, 0, 0), (3, 3, 1), .004, '#ffd8a0', 3); kamera((0, -7, .55), (.05, 0, .05), 42, 7, (.8, 0, -.3))
@szene
def deserteur():
    s = himmel('nebel', .6); licht(s, 6, .8, 6); lade('s_hellebarde', (.55, .3, -.18), (10, -6, 212), 4.0, 0, glut=.12, russ=.35); astronaut((-1.15, -1.95, -.98), (0, 0, 24), .92, dict(arm_l=(-4, 10, 12), arm_r=(20, 10, 60), bein_l=(3, 7, 5), bein_r=(-4, 7, 8), kopf=(6, 0)), '#6a7078', '#3a4048'); kiste(3.2, 1.2, .12, metall('#33373d', .4, .7), (-1.2, -1.8, -1.04), (0, 0, 6), .03); g = np.random.default_rng(3); w = metall('#b8a060', .3, .5); q = ring(.10, .018, w, (-.42, -2.1, -.965)); [rohr([(-.42, -2.1, -.96), (-.42 + .1 * math.cos(a), -2.1 + .1 * math.sin(a), -.96)], .008, w) for a in np.arange(5) * TAU / 5]; punkt((-1.7, -3.4, .6), 34, '#ffd8b0', .2); funkeln(160, (0, -1, 0), (2.4, 1, 1), .004, '#d8dcff', 3); kamera((0, -6.2, .05), (0, 0, -.05), 42, 4, (-.6, -1.4, 0))
@szene
def namensh():
    himmel('leer', .3, .2, grund='#050507'); halle(35, '#2e2c30', '#c88a40', boden='#1a181a'); g = np.random.default_rng(9); m = [metall('#b89a5a', .3, .4), metall('#a8acb2', .3, .4), metall('#8a5a3a', .35, .5)]; fa = einfach('faden', '#8a8478', .8); tx = einfach('graviert', '#1a1410', .7); N = ['MARA', 'JOREN', 'SELA', 'TAVIK', 'INES', 'OKORO', 'LEW', 'YUNA', 'CASS', 'NILS', 'AMIRA', 'RURIK', 'DESSA', 'KOLJA', 'THEA', 'BAO', 'ILKA', 'RADEK', 'SURI', 'VITO', 'HANNE']
    for i in range(130):
        x, y = g.uniform(-2.6, 2.6), g.uniform(-.7, 2.5); z = g.uniform(1.15, 2.6)
        if abs(x + .2) < .75 and -.4 < y < 1.0 and z < 2.1: continue
        if y < .1 and abs(x) < 1.0: continue
        r = g.normal() * 24; rohr([(x, y, z + .05), (x, y, 3.6)], .0018, fa); kiste(.20, .008, .085, m[i % 3], (x, y, z), (0, 0, r), .003); o = schrift(N[i % 21], .044, tx, (x, y, z), (90, 0, r), .003, ENG); o.location = V((x, y, z)) + V((math.sin(math.radians(r)), -math.cos(math.radians(r)), 0)) * .006
    astronaut((-.2, .45, 0), (0, 0, 16), .96, dict(arm_l=(76, 10, 20), arm_r=(24, 12, 40), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(-6, 14)), '#3a3438', '#b8904a', '#c8a860'); [punkt(p, 34, '#ffb868', .1) for p in ((-1.7, .6, 1.2), (1.6, .8, 1.3), (0, 2.0, 2.6))]; flaeche((.4, -3.2, 2.4), (0, .5, 1.3), 40, 1, '#ffdcb0'); kamera((.1, -3.6, 1.5), (0, .5, 1.48), 32, 2.8, (-.1, .4, 1.4)); return dict(spp=160)
@szene
def taucher():
    s = himmel('gasrot', .85); licht(s, 7, 1.2, 4, '#ffdcc0'); d = metall('#4a4640', .45, .8); g_ = lack('#b8862a', .5, 1.); kiste(3.2, 1.6, .12, d, (-1.1, .2, -.35), bev=.02); [rohr([(-2.6 + i * .5, y, -.41), (-2.35 + i * .5, y, -.85), (-2.1 + i * .5, y, -.41)], .02, d) for i in range(6) for y in (-.55, .95)]; [rohr([(-2.7 + i * .35, -.56, -.29), (-2.7 + i * .35, -.56, .12)], .010, g_) for i in range(10)]; rohr([(-2.7, -.56, .12), (.45, -.56, .12)], .012, g_)
    rohr([(-.6, .2, -.3), (-.6, .2, 1.05), (.85, .2, 1.35)], .055, g_); rohr([(-1.5, .2, -.3), (-.6, .2, 1.05)], .035, g_); zyl(.24, .5, d, (-1.0, .2, .02), (90, 0, 0), 40); [ring(.25, .02, g_, (-1.0, .2 + k, .02), (90, 0, 0)) for k in (-.22, .22)]; rohr([(-1.0, .2, .26), (-.55, .2, 1.05)], .010, d); zyl(.10, .06, d, (.85, .2, 1.32), (90, 0, 0)); rohr([(.93, .2, 1.30), (.95, .2, -.55)], .011, d); e = leer((.95, .2, -.98), (0, 4, 0), .85); alles(e, lambda: (dreh([(.0, .50), (.10, .48), (.26, .40), (.36, .20), (.40, -.28), (.44, -.34), (.40, -.36), (.36, -.30)], messing('#8a6a3a', .35)), [ (ring(.085, .018, messing(), (.355 * math.sin(a), -.355 * math.cos(a), .02), (90, 0, math.degrees(a)), 40), ball(.075, leucht('#ffd080', 12), (.345 * math.sin(a), -.345 * math.cos(a), .02), (1, 1, 1))) for a in (-.7, 0, .7)]))
    punkt((.95, -.5, -.95), 14, '#ffd080', .1); astronaut((-.15, -.05, -.29), (0, 0, 120), .62, dict(arm_l=(30, 12, 40), arm_r=(56, 8, 30), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(20, 0)), '#a89a80'); dunst(.02, (12, 9, 2.2), (1, .72, .5), .5, (0, 2, -2.0), 1.2); lade('s_einsiedler', (2.6, 5, 1.1), (4, -4, 200), 2.0, .1); kamera((0, -6.2, .1), (0, 0, 0), 42, 5, (.3, -.2, 0)); return dict(spp=160)
@szene
def brueder():
    s = himmel('loch', .6); licht(s, 7, 1.1, 5); lade('s_falk', (-2.15, 2.2, .45), (6, -4, -32), 3.0, 0); lade('s_falk', (2.2, 2.2, .45), (6, -4, 212), 3.0, 0, russ=.95, glut=.3); astronaut((-.52, -1.2, -.92), (0, 0, 70), .95, dict(arm_l=(10, 10, 14), arm_r=(62, 0, 18), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(0, 0)), '#cfcabc', '#d8702a'); astronaut((.55, -1.2, -.92), (4, 0, -70), .90, dict(arm_l=(60, 0, 20), arm_r=(14, 10, 26), bein_l=(8, 6, 16), bein_r=(-4, 6, 14), kopf=(12, 0)), '#6a5f50', '#5a3420', '#b88a50', seed=5); kiste(3.4, 1.4, .1, metall('#2c3036', .35, .6), (0, -1.1, -.98), bev=.02); flaeche((-1.2, -4.2, 1.4), (0, -1, 0), 60, .8, '#ffe0c0'); funkeln(140, (0, 0, 0), (2.4, 1.4, 1), .004, '#ffe8d0', 3); kamera((0, -6, .1), (0, -.4, -.05), 42, 3.4, (0, -1.2, 0))
@szene
def uebers():
    s = himmel('omphalos', .7); licht(s, 7, 1.1, 5); w = lack('#b4b8b2', .4, .8); d = metall('#4a4e54', .35, .6); gm = metall('#c08a38', .28, .4); e = leer((.0, 0, 0), (14, -10, 22), .92); li = leucht('#6ff4e4', 6); g = np.random.default_rng(8)
    def f():
        zyl(.42, .62, gm, (0, 0, 0), seg=8, bev=.02); zyl(.44, .06, d, (0, 0, .30), seg=8); zyl(.44, .06, d, (0, 0, -.30), seg=8); q = dreh([(r, .30 * r * r) for r in np.linspace(.03, .85, 22)], w, (0, 0, .42), n=72); q.modifiers.new('d', 'SOLIDIFY').thickness = .018; [rohr([(.6 * math.cos(a), .6 * math.sin(a), .52), (0, 0, 1.05)], .010, d) for a in (.3, 2.4, 4.5)]; ball(.05, li, (0, 0, 1.05)); [ (rohr([(x * .4, 0, 0), (x * .8, 0, 0)], .02, d), kiste(1.15, .02, .46, einfach('zelle', '#101c3a', .15, Coat_Weight=.8), (x * 1.4, 0, 0), bev=.004), [rohr([(x * (.85 + k * .19), -.012, -.23), (x * (.85 + k * .19), -.012, .23)], .004, d) for k in range(7)]) for x in (-1, 1)]; ball(.09, leucht('#6ff4e4', 12), (0, -.44, 0), (1, .4, 1))
    alles(e, f); punkt((0, -1.1, .1), 24, '#6ff4e4', .1)
    for R, n, t in ((1.35, 34, 70), (1.85, 48, 104)):
        q = leer((0, 0, 0), (t, 14 if t < 90 else -16, 0))
        def h():
            for i in range(n):
                a = i * TAU / n; c = V((R * math.cos(a), R * math.sin(a), 0)); u = V((-math.sin(a), math.cos(a), 0)); P = [c + u * (g.uniform(-.05, .05)) + V((0, 0, g.uniform(-.09, .09))) for _ in range(int(g.integers(2, 5)))]; rohr(P, .006, li)
        alles(q, h)
    lade('s_meduse', (-2.7, 4, -.8), (6, -4, 20), 2.0, .1); funkeln(200, (0, 0, 0), (2.4, 1, 1), .004, '#9ff4e8', 3); kamera((0, -6.4, .1), (0, 0, .05), 42, 5, (0, -.4, 0))
@szene
def schmied():
    himmel('leer', .3, .16, grund='#080403'); halle(41, '#3a3230', '#ff7a30', boden='#241c18'); gl = M('glut'); n = gl.noise(4, 8, .7); gl.P(Base_Color=(.02, .015, .012, 1), Roughness=.6, Emission_Color=gl.ramp(n, (.35, (.35, .02, .0)), (.60, (1., .22, .02)), (.75, (1., .62, .18))), Emission_Strength=2.6); e = leer((.55, .75, 1.75)); P = [(.02, .10), (.18, .08), (.30, -.02), (.36, -.22), (.42, -.60), (.54, -.92), (.68, -1.10), (.70, -1.16), (.64, -1.18), (.56, -1.10)]; alles(e, lambda: (dreh(P, gl.m, n=96), ring(.10, .035, metall('#4a4038'), (0, 0, .20), (90, 0, 0)), [rohr([(0, 0, .28), (0, 0, 2.4)], .02, metall('#4a4038'))], [ring(r, .012, gl.m, (0, 0, z)) for r, z in ((.445, -.66), (.52, -.86))])); punkt((.55, -.25, 1.0), 120, '#ff7a30', .3); punkt((.55, .75, .35), 40, '#ff6a20', .2)
    dreh([(.10, .0), (.34, .05), (.42, .34), (.46, .36)], metall('#3a3430', .5, .8), (-1.95, 1.4, 1.75), (0, 50, 0)); rohr([(-1.62, 1.35, 1.72), (-1.42, 1.3, 1.4), (-1.38, 1.3, .1)], .035, leucht('#ffb040', 14)); ball(.36, leucht('#ff8a28', 5), (-1.38, 1.3, .05), (1, 1, .14)); punkt((-1.38, 1.0, .5), 50, '#ff8a30', .2); g = np.random.default_rng(3); [rohr([p, p + V(g.normal(size=3)) * .05], .003, leucht('#ffb050', 26)) for p in (V((-1.38, 1.2, .2)) + V(g.normal(size=3)) * V((.4, .3, .35)) for _ in range(90))]
    astronaut((-.55, .10, 0), (0, 0, 132), .95, dict(arm_l=(24, 12, 30), arm_r=(60, 14, 40), bein_l=(3, 6, 5), bein_r=(-6, 6, 8)), '#4a3c34', '#8a3a1a', '#ff9a50'); [dreh([(a * .3, b * .3) for a, b in P], messing('#8a6a40', .35), (x, y, .36), n=48) for x, y in ((1.75, .6), (2.25, 1.0), (1.95, 1.5), (2.75, .6))]; flaeche((-3, -3, 2.4), (0, .4, 1), 26, 1, '#a8b8d8'); kamera((.05, -4.0, 1.45), (.05, .6, 1.12), 32, 3, (0, .4, 1)); return dict(spp=170)
@szene
def kind():
    s = himmel('loch', .75, .6); d = metall('#2c3036', .35, .6); kiste(9, 4, .1, metall('#1d2024', .2, .5), (0, .6, -1.05)); ring(1.95, .16, d, (0, 2.3, .25), (90, 0, 0), 120); [kiste(9, .3, 3, d, (0, 2.5, z), bev=.02) for z in (-3.35, 3.85)]; [kiste(4, .3, 6, d, (x, 2.5, 0), bev=.02) for x in (-4.05, 4.05)]; o = obsidian(4, '#7ffbe8', 9); fa = einfach('schnur', '#c8c0b0', .7); rohr([(-1.0, .5, 1.38), (1.0, .5, 1.38)], .012, holz()); rohr([(0, .5, 1.38), (0, .5, 2.6)], .004, fa)
    for i, x in enumerate((-.95, -.57, -.19, .19, .57, .95)): z = .95 - .10 * math.sin(i * 1.3); rohr([(x, .5, 1.38), (x, .5, z)], .0025, fa); m = o if i < 5 else einfach('hell', '#d8fff8', .1, Emission_Color=hexc('#a8fff0'), Emission_Strength=9); kristall(.055, .30, m, (x, .5, z - .30), (0, 0, 1), 5, .5, i); kristall(.055, .10, m, (x, .5, z - .30), (0, 0, -1), 5, .8, i)
    punkt((.95, .2, .8), 14, '#a8fff0', .08); h = holz('#7a5a3a', '#3a2614', 1.4, .5); kiste(1.1, .62, .08, h, (.0, .45, -.62), bev=.02); [[kiste(.025, .025, .46, h, (-.52 + i * .13, .45 + y * .30, -.36), bev=.004) for i in range(9)] for y in (-1, 1)]; [kiste(1.12, .04, .05, h, (0, .45 + y * .30, -.12), bev=.01) for y in (-1, 1)]; [kiste(.06, .06, .95, h, (x, .45 + y * .30, -.55), bev=.01) for x in (-.54, .54) for y in (-1, 1)]; kiste(.98, .52, .16, einfach('decke', '#c8b898', .95, Sheen_Weight=.6), (0, .45, -.50), bev=.07)
    astronaut((-1.35, .35, -1.0), (0, 0, 104), .92, dict(arm_l=(40, 6, 30), arm_r=(16, 12, 24), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(18, 0)), '#a89a88', '#8a4a2a'); flaeche((2.6, -3, 1.4), (0, .4, -.2), 70, 1, '#ffcf98'); kamera((.05, -4.6, .25), (.05, .6, .08), 37, 4, (0, .4, .3)); return dict(spp=150)
@szene
def namen2():
    wand_namen(True); return dict(spp=150)

# ==================== Begegnungen ====================
@szene
def pirat7():
    s = himmel('halden', .55); licht(s, 6, .9, 5); lade('s_korsar', (.45, .2, .05), (16, -10, 216), 4.0, .75, russ=.95, glut=.6); truemmer(130, (.2, 0, 0), (2.6, 1.3, 1), .04); punkt((-1.1, -.9, .1), 30, '#ff6a30', .2); schiffe([('sperling', (-2.3, 3.2, .8), (10, -6, -40), 1.8, .5), ('falk', (2.9, 4.2, -.7), (-8, 6, 220), 2.2, .5)]); brocken_viele(10, 4, (3, 3, 1.4), (0, 4, 0), .22); funkeln(120, (0, 0, 0), (2.4, 1, 1), .005, '#ff9a50', 5); kamera((0, -6.6, -.15), (.05, 0, 0), 42, 5, (.2, -.5, 0))
@szene
def pirat8():
    s = himmel('gasrot', .8); licht(s, 6, 1, 7, '#ffcfa8'); schiffe([('korsar', (.35, -.6, -.05), (-14, -34, 232), 3.0, .8), ('mantis', (-1.9, 1.6, -.35), (-10, -40, 250), 2.1, .8), ('rochen', (2.5, 2.0, .2), (6, -38, 226), 2.2, .8), ('falk', (-.5, 5, -.95), (0, -40, 240), 2.2, .7)]); dunst(.045, (14, 12, 2.6), (1, .62, .38), .5, (0, 2, -2.0), 1.6); punkt((.3, -1, -1.4), 60, '#ff7a30', .4); funkeln(200, (0, 0, -.4), (2.8, 1.4, 1), .006, '#ff9a50', 5); kamera((0, -7, .35), (0, 0, -.12), 42, 5, (.2, -.8, 0)); return dict(spp=170)
@szene
def pirat9():
    s = himmel('lochfern', .55); licht(s, 5, .8, 6, '#ffe0c0'); lade('s_phalanx', (.95, 1.0, .15), (6, -6, 224), 4.4, .1, russ=.75, glut=.5); li = leucht('#d8f8ff', 2.4); [ring(r, .010 + .004 * r, einfach('kreide', '#e8e2d2', .9, Emission_Color=hexc('#e8e2d2'), Emission_Strength=.6), (.62, -.86, .12), (90, 0, 14), 90) for r in (.10, .20, .30, .40, .50)]; zyl(.60, .05, metall('#1c1a1a', .5, .9), (.625, -.82, .12), (90, 0, 14), 80, bev=.01); kiste(2.2, 1.0, .1, metall('#2a2624', .45, .8), (-1.25, -1.6, -1.02), bev=.02); a = astronaut((-1.15, -1.7, -.97), (0, 0, 20), .98, dict(arm_l=(22, 62, 20), arm_r=(22, 62, 20), bein_l=(1, 7, 3), bein_r=(-1, 7, 3), kopf=(-4, 0)), '#3a3230', '#7a6a50', '#1a1614', licht_=False); [ball(.017, leucht('#9ffff0', 60), (x, -1.905, .69)) for x in (-1.13, -1.055)]; punkt((-1.1, -2.2, .75), 3, '#7ffbe8', .04); tu = einfach('kutte', '#1c1614', .95, Sheen_Weight=.4); schiffe([('sperling', (-2.9, 3.4, .9), (4, -4, -30), 1.7, .3), ('falk', (3.2, 4.6, 1.2), (-4, 4, 214), 2.0, .3)]); funkeln(160, (0, -.6, 0), (2.4, 1, 1), .004, '#ffd8b0', 5); flaeche((-2.6, -4.6, .8), (-.6, -1, 0), 46, .8, '#ffd0a0'); kamera((0, -6.2, 0), (0, 0, 0), 42, 4, (-.3, -1, 0))
@szene
def ith5():
    s = himmel('lochnah', .5); licht(s, 5, .8, 5, '#d8f0ff'); lade('s_sperling', (0, 0, -.05), (6, -4, 28), 1.25, .1); g = np.random.default_rng(5); o = obsidian(3, '#59f0e0', 4)
    for i in range(11): a = i * TAU / 11 + .15; R = 1.55 + .12 * g.normal(); p = V((1.55 * R * math.cos(a), .3 + .9 * math.sin(a * 2), R * .92 * math.sin(a))); d = (V((0, 0, 0)) - p).normalized() + V((-math.sin(a), 0, math.cos(a))) * .55; kristall(.12 + .05 * g.random(), 1.9 + .5 * g.random(), o, p - d.normalized() * .9, d, 4, .30, i); ball(.045, leucht('#7ffbe8', 26), p - d.normalized() * .05)
    [punkt(p, 26, '#6ff4e4', .2) for p in ((-1.4, -1, .5), (1.3, -1, -.5))]; ring(.95, .004, leucht('#7ffbe8', 5), (0, 0, 0), (80, 8, 0), 120); funkeln(180, (0, 0, 0), (1.8, 1, 1), .005, '#8ffbe8', 5); kamera((0, -6.8, .1), (0, 0, 0), 42, 5, (0, -.2, 0))
@szene
def ith6():
    s = himmel('ithwelt', .5); licht(s, 5, .8, 5, '#d8f0ff'); g = np.random.default_rng(7)
    for r in range(4):
        for i in range(6 - (r > 1)):
            x = -3.4 + i * 1.35 + r * .35; y = -1.2 + r * 2.9; z = .85 - r * .12
            if r == 0 and i in (0, 4, 5): continue
            lade('s_splitter', (x, y, z + g.normal() * .03), (0, 0, -90), .95, 0, glut=1.6); strahl((x, y - .1, z - .10), (.02, .05, -1), 2.6, .035, '#7ffbe8', .22, .34, 1.5)
    felsboden(-1.05, 9, '#3a4046', 2.5, 4.2); lade('s_grille', (-1.35, -1.9, -.72), (0, 4, 24), .85, 0, glut=.2); dunst(.02, (14, 14, 3.6), (.7, 1, .95), .4, (0, 4, 0)); kamera((0, -7, .15), (0, 0, 0), 42, 6, (-.4, -1.2, 0)); return dict(spp=170)
@szene
def zoll_d():
    s = himmel('terra', .5); licht(s, 7, 1.2, 4); w = lack('#dfe4ea', .3, .5); d = metall('#30343a', .35, .5); go = messing('#c9a14a', .25); e = leer((.35, 1.0, .05), (0, 0, -20), 1.0)
    def f():
        ring(1.62, .15, w, (0, 0, 0), (90, 0, 0), 140); ring(1.45, .035, leucht('#e8f4ff', 22), (0, -.02, 0), (90, 0, 0), 140); ring(1.80, .035, go, (0, 0, 0), (90, 0, 0), 140)
        for i in range(12): a = i * TAU / 12; q = leer((1.72 * math.cos(a), 0, 1.72 * math.sin(a)), (0, -math.degrees(a), 0)); alles(q, lambda: (kiste(.34, .42, .30, d, (0, 0, 0), bev=.03), kiste(.10, .46, .22, w, (.14, 0, 0), bev=.02)))
        for i in range(4): a = pi / 4 + i * pi / 2; q = leer((2.0 * math.cos(a), -.1, 2.0 * math.sin(a))); alles(q, lambda: (ball(.17, w), [zyl(.028, .62, d, (x, -.38, 0), (90, 0, 0), 20) for x in (-.07, .07)], ball(.025, leucht('#ff3020', 50), (0, -.17, .08))))
    alles(e, f); [punkt((.35 + math.cos(a), .4, math.sin(a)), 40, '#e8f4ff', .3) for a in (0, 2.1, 4.2)]; lade('s_dromedar', (-.85, -1.6, -.35), (4, -4, 52), 1.4, .15); schiffe([('hellebarde', (-2.6, 2.6, .85), (4, -4, -24), 1.9, .1), ('hellebarde', (3.1, 3.6, .9), (4, -4, 206), 1.9, .1)]); kamera((0, -7, .15), (.05, 0, 0), 42, 5, (0, -.4, 0))

# ==================== Anomalien ====================
@szene
def schatten():
    s = himmel('teal', 1.0); licht(s, 7, .7, 3); lade('s_falk', (-1.55, -1.6, -.45), (8, -6, 30), 1.9, .25); m = einfach('schatten', '#000204', 1.); k = farbe(lade('s_falk', (.95, 3.2, .35), (8, -6, 30), 4.6, 0, lampen=False), m)
    for i in range(9): a = -1.9 + i * .47; kristall(.10, 1.5 + .5 * math.sin(i * 2.1), m, (.95 + .5 * math.cos(a), 3.2, .35 + .4 * math.sin(a)), (math.cos(a), 0, math.sin(a) * .8), 4, .3, i)
    dunst(.05, (9, 1.2, 6), (.6, 1, .95), .3, (0, 2.0, 0), 1.0); punkt((1, 4.6, .4), 260, '#8ff0e8', .8); funkeln(120, (0, 0, 0), (2.4, 1, 1), .004, '#d0fff8', 3); kamera((0, -7, .1), (0, 0, 0), 42, 5, (-1.0, -1.4, -.3)); return dict(spp=170)
@szene
def wasser_():
    s = himmel('blau', .55); licht(s, 7, 1.1, 5); w = M('meer'); n = w.noise(9, 9, .6); w.P(Base_Color=hexc('#0a3a5a'), Roughness=.08, Coat_Weight=1., Emission_Color=hexc('#0e5a86'), Emission_Strength=.35, Normal=w.bump(n, .22, .03)); C = V((.75, 1.6, -.15)); R = 1.85; ball(R, w.m, C, seg=0); g = np.random.default_rng(6); L = []; B = Matrix.Rotation(math.radians(24), 3, 'Y') @ Matrix.Rotation(math.radians(-12), 3, 'X')
    for q in range(-8, 9):
        for i in range(-60, 61):
            for a, b in ((q * .10, i * .013), (i * .013, q * .10)):
                if a * a + b * b < .50 and g.random() < .62 * (1.1 - (a * a + b * b) * 1.6): p = B @ V((a, -math.sqrt(1 - a * a - b * b), b)); L.append((Matrix.Translation(C + p * R * 1.003), .0044 + .004 * g.random()))
    schar(L, leucht('#ffcf88', 7)); schar(L[::9], leucht('#fff0d0', 16), name='hell'); h = einfach('hauch', '#7fc8ff', .2, Transmission_Weight=.0, Alpha=.08); lade('s_ornis', (-1.75, -1.6, .40), (8, -6, 34), 1.1, .2); [ball(.02 + .07 * g.random() ** 3, w.m, C + V(g.normal(size=3)).normalized() * (R + .15 + .5 * g.random())) for _ in range(40)]; ohne_spiegelbild(); kamera((0, -7, .1), (0, 0, 0), 42, 6, (.2, -.2, 0))
@szene
def reihe():
    s = himmel('lochfern', .7); licht(s, 6, 1, 6); g = np.random.default_rng(11); A, B = V((-2.0, -2.0, -.55)), V((2.7, 21, 1.35)); n = 30; d = B - A; w = math.degrees(math.atan2(d.y, d.x))
    for i in range(1, n): h = RUF[int(g.integers(0, 19))]; p = A.lerp(B, (i / n) ** 1.12); lade('s_' + h, p, (0, -3.5, w), 1.35, 0, ton=None, russ=.35 * g.random(), glut=.55)
    [ (rohr([V((x, y, 0)) * .5 + A, V((x * .62, y, 0)) * .5 + A], .006, leucht('#ffcf80', 14)), rohr([V((x, y, 0)) * .5 + A, V((x, y * .5, 0)) * .5 + A], .006, leucht('#ffcf80', 14))) for x in (-1.1, 1.1) for y in (-.7, .7)]; funkeln(120, (0, 0, 0), (3, 2, 1.2), .004, '#ffe8c8', 3); kamera((.1, -7, .85), (0, 0, .02), 40, 7, (-1.2, .4, -.3)); return dict(spp=120)
@szene
def morgen():
    himmel('leer', .3, .22, grund='#04060a'); d = metall('#1d2126', .35, .6); kiste(5.4, 1.2, .12, d, (0, .3, .72), (12, 0, 0), .03); [kiste(5.4, .3, 1.0, d, (0, .8, z), bev=.03) for z in (.2, 2.95)]; g = np.random.default_rng(5); F = ('#7fd8ff', '#9fe8ff', '#ffcf88')
    for i, (x, w) in enumerate(((-1.75, 26), (0, 0), (1.75, -26))):
        e = leer((x, .75 - .30 * (i != 1), 1.62), (0, 0, w)); t = leucht(F[i], 1.7)
        def f():
            kiste(1.62, .08, 1.12, d, (0, .05, 0), bev=.03); kiste(1.50, .02, 1.0, einfach('schirm%d' % i, '#050a12', .7, Emission_Color=hexc(F[i]), Emission_Strength=.045), (0, 0, 0), bev=.002)
            if i == 0:
                T = g.normal(size=48).cumsum() * .035; T -= T.mean(); rohr([(-.68 + k * .029, -.02, float(np.clip(T[k], -.32, .32))) for k in range(48)], .007, t); [kiste(1.4, .004, .004, leucht(F[0], .4), (0, -.013, z), bev=.0005) for z in (-.36, -.18, 0, .18, .36)]
            elif i == 1: schrift('MORGEN', .24, leucht('#dff4ff', 2.6), (0, -.02, .28), (90, 0, 0), .002, ENG); schrift('06:00', .15, t, (0, -.02, .07), (90, 0, 0), .002, ENG); [kiste(.9 * abs(math.sin(k * 2.7)) + .3, .004, .022, leucht(F[1], 1.), (0, -.013, -.10 - k * .075), bev=.0005) for k in range(5)]
            else: [(schrift(q, .085, t if k != 4 else leucht('#ff5030', 5), (-.62, -.02, .36 - k * .105), (90, 0, 0), .001, ENG, False)) for k, q in enumerate(('VERLUSTE', 'KARAWANE 7', 'ELEGIE', 'NADIR 12', '— — — — —', 'SOLVEIG', 'THULE'))]
        alles(e, f)
    [ball(.012, leucht(c, 14), (x, -.02 + .1 * (i % 3), .80 - .02 * (i % 3))) for i, (x, c) in enumerate((x_, ('#ff8a30', '#7fd8ff', '#6fffb0')[k % 3]) for k, x_ in enumerate(np.linspace(-2.2, 2.2, 40)))]; astronaut((-.62, -.95, -.10), (0, 0, 172), .95, dict(arm_l=(20, 10, 40), arm_r=(20, 10, 40), bein_l=(3, 6, 5), bein_r=(-4, 6, 8)), '#5a5e64', licht_=False); punkt((0, -.4, 1.7), 22, '#8fd8ff', .3); flaeche((2.6, -2.6, 2.6), (0, .4, 1), 14, .8, '#ffcf98'); kamera((.25, -3.5, 1.62), (.08, .5, 1.45), 31, 3.5, (.1, .6, 1.6)); return dict(spp=150)
@szene
def schnee():
    s = himmel('eis', .55); licht(s, 6, 1.1, 5, '#e8f4ff'); C = V((.55, .6, .05)); R = 1.5; q = ball(R, glas('#f4fbff', 0, 1.04), C, seg=0); q.visible_shadow = False; g = np.random.default_rng(4); sn = einfach('schnee', '#eef4fa', .9, Subsurface_Weight=.3, Subsurface_Scale=.05)
    P, F, n, m = [], [], 40, 80
    for i in range(n + 1):
        r = (i / n) * R * .955
        for j in range(m): a = j * TAU / m; P.append((C.x + r * math.cos(a), C.y + r * math.sin(a), C.z - .42 + .06 * math.sin(a * 3 + r * 4) * (r / R) + .03 * math.cos(r * 7)))
    netz('boden', P, [[i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j] for i in range(n) for j in range(m)], None, sn); w = einfach('huelle', '#8a949c', .6); fe = leucht('#ffc070', 9)
    def haus(x, y, r, h): dreh([(r, 0), (r, h), (r * .8, h + r * .35), (r * .4, h + r * .55), (0, h + r * .6)], w, C + V((x, y, -.44)), n=40); dreh([(r * .82, h + r * .36), (r * .4, h + r * .60), (0, h + r * .66)], sn, C + V((x, y, -.435)), n=40); [kiste(.035, .01, .05, fe, C + V((x + r * 1.0 * math.sin(a), y - r * 1.0 * math.cos(a), -.44 + h * .55)), (0, 0, math.degrees(a)), .001) for a in np.linspace(-1.2, 1.2, 6)]
    haus(0, -.1, .34, .26); haus(-.62, -.30, .20, .15); haus(.60, -.22, .23, .17); haus(.28, -.62, .13, .11); rohr([C + V((-.45, -.25, -.33)), C + V((.42, -.2, -.33))], .05, w); rohr([C + V((0, -.1, .02)), C + V((0, -.1, .62))], .012, w); ball(.022, leucht('#ff4020', 60), C + V((0, -.1, .64))); [punkt(C + V(p), 5, '#ffc070', .05) for p in ((0, -.7, -.25), (-.6, -.7, -.3), (.6, -.7, -.3))]
    schar([(Matrix.Translation(C + V(v)), .006 + .007 * g.random()) for v in g.uniform(-1.4, 1.4, (900, 3)) if V(v).length < R * .95 and v[2] > -.38], einfach('flocke', '#ffffff', .6, Emission_Color=(1, 1, 1, 1), Emission_Strength=.5)); lade('s_astrolabium', (-1.85, -1.2, -.5), (8, -6, 34), 1.0, .15); punkt(C + V((.2, -.2, 1.1)), 16, '#cfe4ff', .3); kamera((0, -6.6, .25), (.05, 0, 0), 42, 5, (.5, 0, 0)); return dict(spp=180)
@szene
def quadrat():
    s = himmel('violett', 1.); licht(s, 6, 1, 6); kiste(2.7, .02, 2.7, einfach('nichts', '#000000', 1., Specular_IOR_Level=0.), (.75, 2.0, .1), bev=.0005); lade('s_grille', (-1.75, -1.7, -.60), (8, -6, 36), 1.35, .25); funkeln(260, (0, 3, 0), (4, .5, 2.4), .006, '#e4d8ff', 4); punkt((-1.2, -2.6, .2), 10, '#e0d0ff', .1); kamera((0, -7, .1), (0, 0, 0), 42, 7, (-.8, -.6, 0))
@szene
def norden():
    s = himmel('lochfern', .7); licht(s, 6, 1.1, 5); o = obsidian(3, sc=1.6); d = V((.62, -.55, .42)).normalized(); C = V((.35, .4, .08)); kristall(.30, 2.5, o, C, d, 6, .92, 3); kristall(.30, 2.1, o, C, -d, 6, .92, 3); q = d.to_track_quat('Z', 'Y'); li = leucht('#7ffbe8', 7)
    for r, w in ((.55, .010), (.78, .006), (1.05, .004)): t = ring(r, w, li, C); t.rotation_mode = 'QUATERNION'; t.rotation_quaternion = q
    punkt(C + V((-.4, -1.1, .1)), 26, '#6ff4e4', .1); lade('s_sperling', (-1.95, -1.3, .55), (6, -4, 26), .75, .2); funkeln(200, (0, 0, 0), (2.8, 1.4, 1.2), .004, '#c8fff4', 3); kamera((0, -7, .1), (0, 0, 0), 42, 5, (.3, -.2, 0))
@szene
def stadt():
    s = himmel('blau', .45); f = fels('#4a4a50', '#121216', .8); C = V((.9, 3.2, -.5)); R = 2.9; brocken(R, f, 3, C, (1, 1, 1), 7, .05, 14); sonne((-1, -.35, .35), 5, (1, .94, .86)); g = np.random.default_rng(3); L = []; B = Matrix.Rotation(math.radians(28), 3, 'Z') @ Matrix.Rotation(math.radians(6), 3, 'X')
    for q in range(-14, 15):
        for i in range(-70, 71):
            for a, b in ((q * .036, i * .0072), (i * .0072, q * .036)):
                e = (a / .50) ** 2 + (b / .42) ** 2
                if e < 1 and g.random() < .75 * (1.05 - e): p = B @ V((a, -math.sqrt(1 - a * a - b * b), b)); L.append((Matrix.Translation(C + p * R * 1.035), .0045 + .0045 * g.random()))
    schar(L, leucht('#ffb860', 10)); schar(L[::11], leucht('#fff0d0', 24), name='hell'); lade('s_albatros', (-1.75, -1.6, .62), (6, -6, 32), 1.3, .2); kamera((0, -7, .1), (0, 0, 0), 42, 7, (.3, .2, 0))
@szene
def atem():
    s = himmel('nebel', .5); licht(s, 5, .9, 5); C = V((.6, 1.0, .05)); m = bpy.data.materials.new('dunstball'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); q = N.new('ShaderNodeVolumePrincipled'); c = N.new('ShaderNodeTexCoord'); ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.7; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .62; n.inputs['Distortion'].default_value = .7
    def R(a, b, c_, d, ein): k = N.new('ShaderNodeMapRange'); k.interpolation_type = 'SMOOTHSTEP'; [k.inputs[i + 1].__setattr__('default_value', w) for i, w in enumerate((a, b, c_, d))]; L.new(ein, k.inputs[0]); return k.outputs[0]
    def X(a, b): k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L.new(a, k.inputs[0]); (L.new(b, k.inputs[1]) if not isinstance(b, float) else setattr(k.inputs[1], 'default_value', b)); return k.outputs[0]
    L.new(c.outputs['Object'], ln.inputs[0]); L.new(c.outputs['Object'], n.inputs['Vector']); D = X(R(1.5, .35, 0, 1, ln.outputs['Value']), R(.40, .68, 0, 1, n.outputs['Fac'])); L.new(X(D, 3.4), q.inputs['Density']); q.inputs['Color'].default_value = (1, .62, .55, 1); q.inputs['Emission Color'].default_value = (1, .34, .26, 1); L.new(X(D, 1.5), q.inputs['Emission Strength']); L.new(q.outputs[0], o.inputs['Volume']); ball(1.5, m, C, seg=0); punkt(C, 170, '#ffb090', .3); punkt(C + V((-1.2, -1.6, 1.2)), 60, '#ffd8c0', .3)
    [ring(1.35 + k * .28, .005 - .001 * k, leucht('#ffb8a0', 2.4 / (1 + k)), C, (82, 8 * k, 0), 140) for k in range(4)]; lade('s_rochen', (-1.75, -1.6, -.45), (8, -6, 34), 1.35, .2); funkeln(300, C, (1.4, .9, 1.0), .004, '#ffd0b8', 4); kamera((0, -7, .1), (0, 0, 0), 42, 5, (-.2, -.6, 0)); return dict(spp=180)
@szene
def faden():
    s = himmel('blau', .75); licht(s, 6, 1, 6); g = np.random.default_rng(3); P = [V((-3.6 + 7.4 * t, -1.2 + 9 * t * t, -.70 + 1.5 * t + .16 * math.sin(t * 6.5))) for t in np.linspace(0, 1, 90)]; rohr(P, .0075, leucht('#ffd070', 24)); rohr(P, .028, einfach('schein', '#ffcf70', 1., Alpha=.10, Emission_Color=hexc('#ffc860'), Emission_Strength=2.)); [punkt(P[i], 7, '#ffcf70', .05) for i in (14, 26, 38, 52)]; schar([(Matrix.Translation(P[int(g.integers(0, 90))] + V(g.normal(size=3)) * .07), .003 + .005 * g.random()) for _ in range(420)], leucht('#ffe0a0', 18)); lade('s_ornis', P[32] + V((-.05, -.25, -.42)), (8, -10, 26), 1.7, .3); brocken_viele(16, 6, (3.4, 3, 1.5), (0, 5, 0), .24); kamera((0, -7, .1), (0, 0, 0), 42, 5, (-.6, -.6, 0))

# ==================== Ruinen ====================
@szene
def wiege():
    o, g = gruft(st=620, seed=8); m = obsidian(3.4, '#6ff4e4', 5); e = leer((.35, .75, .10), (0, 9, -22), 1.0)
    def f():
        P = [(x * (.62 if abs(z) < 2 else .6), y, z) for x, y, z in ()]; n = 24; A = []
        for i in range(n + 1):
            x = -.68 + 1.36 * i / n
            for j in range(17): t = -1.7 + 3.4 * j / 16; h = 1 + .22 * (abs(x) / .68) ** 3; A.append((x, .36 * math.sin(t) * 1.05, .62 - .40 * math.cos(t) * 1.0 * h + (.10 * (abs(x) / .68) ** 4)))
        q = netz('wanne', A, [[i * 17 + j, i * 17 + j + 1, (i + 1) * 17 + j + 1, (i + 1) * 17 + j] for i in range(n) for j in range(16)], None, m); q.modifiers.new('d', 'SOLIDIFY').thickness = .035
        for x in (-.60, .60): rohr([(x, .52 * math.sin(t), .60 - .60 * math.cos(t)) for t in np.linspace(-.85, .85, 24)], .032, m); [rohr([(x, y * .36, .18), (x, y * .34, .60)], .022, m) for y in (-1, 1)]
        for x in (-.69, .69): dreh([(.30, 0), (.26, .02), (0, .03)], m, (x, 0, .55), (0, 90 if x > 0 else -90, 0), 40)
        t = einfach('tuch', '#d8cdb8', .95, Sheen_Weight=.6); kiste(1.0, .56, .14, t, (0, 0, .50), bev=.06); rohr([(-.35, 0, .62), (-.35, 0, 1.25), (-.05, 0, 1.42)], .014, m); [ (rohr([(-.05 + .12 * math.cos(a), .12 * math.sin(a), 1.42), (-.05 + .12 * math.cos(a), .12 * math.sin(a), 1.18)], .0025, m), ball(.024, leucht('#9ffff0', 14), (-.05 + .12 * math.cos(a), .12 * math.sin(a), 1.16))) for a in np.arange(6) * TAU / 6]
    alles(e, f); punkt((.25, .3, 1.35), 22, '#7ffbe8', .1); flaeche((-1.2, -3.0, 2.8), (.35, .7, .5), 80, 1, '#ffdcb0'); astronaut((-1.30, -.05, 0), (0, 0, 118), .92, dict(arm_l=(40, 6, 24), arm_r=(16, 12, 24), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(18, 0)), licht_=False); kamera((0, -4.3, 1.35), (.0, .7, 1.02), 33, 3.5, (.2, .5, .7)); return dict(spp=170)
@szene
def brunnen():
    o, g = gruft(st=260, seed=9); m = obsidian(3, '#6ff4e4', 4); C = V((.45, .75, 0))
    for r in range(3):
        for i in range(14): a = (i + .5 * (r % 2)) * TAU / 14; kiste(.40, .20, .24, m, C + V((.92 * math.sin(a), -.92 * math.cos(a), .13 + r * .25)), (g.normal() * 2, g.normal() * 2, math.degrees(a)), .02)
    zyl(.86, .02, einfach('tiefe', '#010208', 1., Emission_Color=hexc('#1a2a6a'), Emission_Strength=.5), C + V((0, 0, .30)), seg=64); schar([(Matrix.Translation(C + V((.82 * math.sqrt(u) * math.cos(v * TAU), .82 * math.sqrt(u) * math.sin(v * TAU), .325 + .02 * w))), .004 + .012 * w ** 4) for u, v, w in g.random((340, 3))], leucht('#dfe8ff', 24)); punkt(C + V((0, 0, .9)), 90, '#8fb8ff', .4); strahl(C + V((0, 0, .5)), (0, 0, 1), 3.2, .80, '#7fa8ff', .28, .95, 1.4); funkeln(160, C + V((0, 0, 1.5)), (.45, .45, .7), .005, '#cfe0ff', 6)
    astronaut((-.85, -.25, 0), (0, 0, 134), .94, dict(arm_l=(46, 10, 20), arm_r=(44, 10, 24), bein_l=(3, 6, 5), bein_r=(-6, 6, 8), kopf=(26, 0)), licht_=False); kamera((0, -4.1, 2.0), (.05, .7, .95), 33, 3.5, (.2, .3, .8)); return dict(spp=170)
@szene
def webstuhl():
    o, g = gruft(st=420, seed=12); m = obsidian(2.6, sc=2); [rohr([(x, 1.6, 0), (x, 1.6, 3.7)], .13, m) for x in (-1.75, 2.35)]; [rohr([(-1.95, 1.6, z), (2.55, 1.6, z)], r, m) for z, r in ((3.55, .12), (2.05, .07), (.42, .12))]; li = leucht('#ffcf70', 5); dk = einfach('dunkelfaden', '#141c22', .5)
    [rohr([(-1.6 + i * .066, 1.6 + (.05 if i % 2 else -.05), 3.5), (-1.6 + i * .066, 1.6 + (.05 if i % 2 else -.05), 2.05), ], .0055, li) for i in range(59)]; n = 60; t = M('stoff'); u = t.noise(6, 8, .6); t.P(Base_Color=t.ramp(u, (.3, (.02, .03, .05)), (.7, (.07, .09, .13))), Roughness=.9, Sheen_Weight=.4); P = [(-1.62 + 3.86 * i / n, 1.55 - .9 * max(0, (j / n - .8) / .2) ** 1.6 + .02 * math.sin(i * .5 + j * .1), 2.05 - 1.95 * min(1, j / n / .86) ) for j in range(n + 1) for i in range(n + 1)]; netz('tuch', P, [[j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i] for j in range(n) for i in range(n)], None, t.m, sub=1)
    f = leucht('#ffcf80', 3.2); f2 = leucht('#7ff0e4', 2.6); y = 1.50; Z = lambda K, mt, zu=True: rohr([(a, y, b) for a, b in (K + K[:1] if zu else K)], .008, mt)
    Z([(-1.35, 1.55), (-.85, 1.62), (-.60, 1.55), (-.85, 1.48)], f); Z([(-.95, 1.62), (-1.15, 1.78), (-.80, 1.63)], f); Z([(-1.35, 1.05), (-1.0, 1.10), (-.78, 1.05), (-1.0, 1.0)], f2); [Z([(.32 + r * math.cos(a), 1.40 + r * math.sin(a)) for a in np.arange(40) * TAU / 40], f) for r in (.34, .24, .08)]; [Z([(.32 + .08 * math.cos(a), 1.40 + .08 * math.sin(a)), (.32 + .34 * math.cos(a), 1.40 + .34 * math.sin(a))], f, False) for a in np.arange(6) * TAU / 6]
    for x, k in ((1.25, f2), (1.75, f)): Z([(x + .15 * math.cos(a), 1.42 + .20 * math.sin(a)) for a in np.arange(30) * TAU / 30], k); Z([(x - .07, 1.45), (x - .03, 1.45)], k, False); Z([(x + .03, 1.45), (x + .07, 1.45)], k, False); Z([(x - .05, 1.32), (x + .05, 1.32)], k, False)
    [Z([(a, .72 + .05 * math.sin(a * 9 + k)) for a in np.linspace(-1.5, 2.1, 60)], (f, f2)[k % 2], False) for k in (0, 2)]; kiste(.62, .10, .09, m, (.2, 1.42, 2.02)); punkt((.3, .6, 3.1), 90, '#ffc870', .3); astronaut((-1.15, -.05, 0), (0, 0, 164), .92, RUECK, licht_=False); kamera((.15, -4.2, 1.5), (.2, .8, 1.62), 30, 4.5, (.1, 1.2, 1.5)); return dict(spp=170)
@szene
def grundriss():
    s = himmel('lochnah', .6); licht(s, 5, .9, 5, '#ffdcb8'); e = leer((.25, 1.0, -.95), (0, 0, -16)); f = fels('#5a5650', '#26231f', 1.2); kiste(16, 16, .5, f, (0, 4, -1.2), bev=.01); o = obsidian(3.4, '#6ff4e4', 4); g = np.random.default_rng(4)
    W = [((-1.9, -1.2), (.5, -1.2)), ((1.0, -1.2), (1.9, -1.2)), ((1.9, -1.2), (1.9, 1.3)), ((1.9, 1.3), (-1.9, 1.3)), ((-1.9, 1.3), (-1.9, -1.2)), ((-.35, -1.2), (-.35, -.55)), ((-.35, -.15), (-.35, .15)), ((-1.9, .15), (-1.0, .15)), ((-.6, .15), (.55, .15)), ((.95, .15), (1.9, .15)), ((.35, .15), (.35, 1.3))]
    def h():
        for (a, b), (c, d) in W: L = math.hypot(c - a, d - b); kiste(L + .07, .075, .05, o, ((a + c) / 2, (b + d) / 2, .025), (0, 0, math.degrees(math.atan2(d - b, c - a))), .008)
        li = leucht('#8ffbe8', 3); [rohr([(x + .42 * math.cos(a) * sx, y + .42 * math.sin(a), .012) for a in np.linspace(0, pi / 2, 20)], .006, li) for x, y, sx in ((.52, -1.2, 1), (-1.0, .15, 1), (.95, .15, -1))]; kiste(.8, .5, .02, o, (-1.25, -.65, .01)); kiste(.55, .95, .02, o, (1.5, .78, .01)); kiste(.5, .9, .02, o, (-1.55, .80, .01))
    alles(e, h); astronaut((-.05, .35, -.95), (0, 0, 196), .52, dict(arm_l=(10, 12, 16), arm_r=(10, 12, 20), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(24, 0))); punkt((-.05, .1, -.45), 6, '#ffcf98', .1); [brocken(.10 + .22 * g.random(), f, i, (g.uniform(-4, 4), g.uniform(3.4, 7), -.95), (1.2, 1, .7), 5) for i in range(18)]; kamera((0, -4.8, 2.3), (.05, .8, -.62), 38, 5, (0, .5, -.9)); return dict(spp=150)
@szene
def glocke():
    o, g = gruft(st=520, seed=14); m = metall('#5c6a5c', .36, .9, .5); e = leer((.45, 1.0, 2.55), (0, 4, 14), 1.22); P = [(.02, .10), (.18, .08), (.30, -.02), (.36, -.22), (.42, -.60), (.54, -.92), (.68, -1.10), (.72, -1.18), (.66, -1.20), (.58, -1.10)]
    def f():
        dreh(P, m, n=120); ring(.11, .035, m, (0, 0, .20), (90, 0, 0)); [ring(r, .013, m, (0, 0, z)) for r, z in ((.39, -.36), (.445, -.66), (.55, -.93))]; rohr([(0, 0, .30), (0, 0, 1.6)], .035, metall('#2c2a28', .5, .8)); R = [(-.02, .06), (.03, -.10), (-.04, -.28), (.04, -.46), (-.03, -.64), (.05, -.82), (-.02, -1.0), (.03, -1.19)]; r = lambda z: float(np.interp(-z, [-.1, .02, .22, .60, .92, 1.10, 1.20], [.16, .30, .36, .42, .54, .68, .73])); K = [V((x, -math.sqrt(max(.001, r(z) ** 2 - x * x)) - .006, z)) for x, z in R]; rohr(K, .017, einfach('riss', '#010202', 1.)); rohr([k + V((0, .012, 0)) for k in K], .024, leucht('#6ff4e4', 2.4))
        for k in range(12): a = k * TAU / 12 + .26; q = leer((.445 * math.sin(a), -.445 * math.cos(a), -.50), (0, 0, math.degrees(a))); alles(q, lambda: [rohr([(g.uniform(-.05, .05), -.012, g.uniform(-.07, .07)) for _ in range(4)], .005, m) for _ in range(2)])
        rohr([(0, 0, -.2), (.04, 0, -1.22)], .03, m); ball(.10, m, (.04, 0, -1.26))
    alles(e, f); punkt((.2, -.2, 1.6), 18, '#ffcf98', .1); zyl(.95, .02, einfach('blank', '#4a4e52', .12, Coat_Weight=.5), (.5, 1.0, .0), seg=64); astronaut((-1.05, .15, 0), (0, 0, 138), .92, dict(arm_l=(16, 12, 20), arm_r=(80, 10, 24), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(-14, 0)), licht_=False); kamera((0, -4.3, 1.4), (.05, .8, 1.5), 31, 3.5, (.3, .6, 1.6)); return dict(spp=170)
@szene
def linse():
    s = himmel('lochnah', .7); licht(s, 5, .8, 5, '#ffe0b8'); f = fels('#4a4844', '#1a1816', 1.2); brocken(4.2, f, 5, (0, 2.4, -5.15), (1.6, 1.2, 1.), 7, .06, 3); o = obsidian(2.6, sc=2); C = V((.45, 2.6, .55)); ring(1.62, .13, o, C, (90, 0, 0), 140); [kristall(.16, 1.2, o, C + V((x * 1.45, 0, -1.0)), (x * .25, 0, -1), 5, .1, 3) for x in (-1, 1)]; [ring(1.45 - .03 * k, .006, leucht('#8ffbe8', 5), C + V((0, -.06, 0)), (90, 0, 0), 120) for k in range(2)]; q = ball(1.50, glas('#e8f8ff', 0, 1.05), C, (1, .06, 1), seg=0); q.visible_shadow = False
    kiste(.95, .26, .05, o, (-.05, .10, -.68)); [kiste(.08, .22, .26, o, (-.05 + x * .36, .10, -.83)) for x in (-1, 1)]; punkt((-.9, -.9, -.2), 10, '#ffcf98', .1); lade('s_sperling', (-2.25, 1.2, .95), (4, -4, 20), .7, 0); astronaut((-.98, -.20, -.95), (0, 0, 162), .56, RUECK); kamera((0, -5.6, .05), (.05, 1, .06), 38, 5, (.2, 1.0, 0)); return dict(spp=180)
def wand_namen(neu_=False):
    o, g = gruft(st=130, seed=15); g = np.random.default_rng(31); w = fels('#30343a', '#121417', 1.2); kiste(9, .5, 6, w, (0, 2.2, 2.6), bev=.02); li, l2 = leucht('#6ff4e4', 2.6), leucht('#ffcf88', 4.2); L = []
    for z in np.arange(1.55 if not neu_ else 2.15, 4.4, .135):
        x = -3.2
        while x < 3.3:
            b = .10 + .20 * g.random(); K = [(x + b * u, 1.938, z + .075 * v) for u, v in zip(np.sort(g.random(5)), g.random(5))]; rohr(K, .0055, li if g.random() > .1 else leucht('#c8fff4', 5)); x += b + .07
    N = ['A. HOLM', 'M. OKORO', 'I. VARGA', 'T. LINDQVIST', 'S. ADEYEMI', 'J. BRANDT', 'Y. TANAKA', 'R. SOKOL', 'E. MARCHETTI', 'K. NASSER', 'L. FERREIRA', 'D. HAUGEN', 'N. PETROV', 'C. WEISS', 'H. ARAKI', 'B. OSEI']
    for r in range(7 if not neu_ else 5):
        for c in range(6):
            x, z = -2.55 + c * 1.02, (1.38 if not neu_ else 1.92) - r * (.125 if not neu_ else .20)
            if neu_ and r == 2 and c == 3: kiste(.80, .01, .115, einfach('leerstelle', '#050607', .4), (x + .30, 1.945, z + .03), bev=.002); rohr([(x - .10 + a * .80, 1.93, z - .035 + b * .125) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1), (0, 0))], .004, leucht('#ffcf88', 8)); punkt((x + .3, 1.5, z), 9, '#ffcf88', .1); continue
            schrift(N[(r * 5 + c * 7) % 16], .075 if not neu_ else .125, l2, (x - .10, 1.942, z), (90, 0, 0), .002, SERIF, False)
    punkt((.2, 1.0, 1.0), 26, '#ffcf98', .3); flaeche((-2.4, -1.5, 3.6), (0, 2, 2.4), 60, 1.4, '#8fd8e8'); astronaut((-.75 if not neu_ else -.15, .55, 0), (0, 0, 176 if not neu_ else 166), .90, dict(arm_l=(12, 12, 20), arm_r=(16, 12, 20) if not neu_ else (98, 6, 14), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(-12, 0)), licht_=False); kamera((.1, -4.0 if not neu_ else -2.6, 1.35), (.1, 1.0, 1.72 if not neu_ else 1.50), 30, 5, (0, 1.9, 1.6))
@szene
def namen():
    wand_namen(); return dict(spp=150)
@szene
def schwelle():
    o, g = gruft(st=200, seed=16); C = V((.35, 2.4, 0)); B = [C + V((1.35 * math.cos(a), 0, 1.75 + 1.55 * math.sin(a))) for a in np.linspace(0, pi, 30)]; m = obsidian(3, '#6ff4e4', 3); rohr([C + V((1.35, 0, -.1))] + B + [C + V((-1.35, 0, -.1))], .20, m); rohr([C + V((1.12, -.12, 0))] + [C + V((1.12 * math.cos(a), -.12, 1.75 + 1.32 * math.sin(a))) for a in np.linspace(0, pi, 30)] + [C + V((-1.12, -.12, 0))], .012, leucht('#8ffbe8', 6)); punkt(C + V((0, 2.6, 1.8)), 520, '#ffd8a0', .6); kiste(3, .5, .12, m, C + V((0, 0, .02)))
    T = [einfach('leder%d' % i, c, .55, Coat_Weight=.2) for i, c in enumerate(('#6a4428', '#3a2a20', '#5a5a54', '#7a5a3a', '#2a3034', '#84705a'))]
    def schuh(p, s_, mt, w):
        e = leer(p, (0, 0, w), s_)
        def f():
            for x in (-.062, .062): dreh([(.0, .0), (.040, .0), (.046, .02), (.040, .05), (0, .06)], mt, (x, .075, 0), n=20).scale = (1, 2.5, 1); dreh([(.038, 0), (.042, .04), (.038, .075), (.041, .085), (.035, .085), (.030, .04)], mt, (x, -.02, .01), n=20)
        alles(e, f)
    for r in range(9):
        for i in range(17):
            x = -2.2 + i * .30 + .15 * (r % 2) + g.normal() * .02; y = 1.95 - r * .34 + g.normal() * .03
            if abs(x + 1.15) < .42 and y < .5: continue
            schuh((x, y, 0), .55 + 1.1 * g.random() ** 1.5, T[int(g.integers(0, 6))], g.normal() * 7)
    astronaut((-1.15, .05, 0), (0, 0, 170), .90, dict(arm_l=(12, 12, 20), arm_r=(12, 12, 20), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(14, 0)), licht_=False); flaeche((-2.6, -2.4, 2.6), (.2, .8, .1), 90, 1.2, '#a8d8e0'); dunst(.02, (7, 7, 5), (1, .9, .75), .5, (0, 3, 2)); kamera((.1, -3.6, 1.75), (.1, 1.2, .92), 31, 4, (.1, .9, .3)); return dict(spp=170)
@szene
def orgel():
    s = himmel('omphalos', .75); licht(s, 5, 1, 6, '#ffe0c0'); f = fels('#4c4a4e', '#19181b', 1.2); brocken(4, f, 6, (0, 2.2, -4.85), (1.5, 1.2, 1.), 7, .09, 3); o = obsidian(3, '#6ff4e4', 2.4); g = np.random.default_rng(6); li = leucht('#8ffbe8', 8)
    for i in range(23):
        x = -2.7 + i * .245; h = .35 + 2.35 * math.exp(-((x - .75) / 1.0) ** 2) + .18 * g.random(); r = .045 + .035 * h; y = 1.9 + .5 * math.cos(x * .8) - .25 * (i % 2); q = zyl(r, h + .6, o, (x, y, -.95 + h / 2), (g.normal() * 2, g.normal() * 2 + x * 2, 0), 40); q = kiste(r * 1.1, .02, r * .9, einfach('mund', '#010203', 1.), (x, y - r * .98, -.55), bev=.002); kiste(r * 1.0, .02, .012, li, (x, y - r * .99, -.55 - r * .5), bev=.001); ring(r * 1.02, .008, li, (x + math.sin(math.radians(x * 2)) * h / 2, y, -.65 + h)) if h > .7 else None
    for k in range(14): z = .1 + .13 * k; rohr([(-3.6 + 7.2 * t, .9 + .2 * k * .3, z + .16 * math.sin(t * 7 + k * .5)) for t in np.linspace(0, 1, 60)], .0022, leucht('#ffd8a8', 1.6))
    astronaut((-1.25, -.15, -.90), (0, 0, 164), .56, dict(arm_l=(10, 12, 16), arm_r=(80, 10, 100), bein_l=(3, 6, 5), bein_r=(-4, 6, 8), kopf=(-10, 0))); funkeln(200, (0, .8, .3), (2.8, .6, .8), .004, '#ffe8c8', 4); kamera((0, -5.6, .1), (.05, 1, .12), 38, 5, (.2, 1.0, 0)); return dict(spp=150)

# ==================== Baukasten: Schiffe ====================
HW = ['nebel', 'halden', 'eis', 'blau', 'gasrot', 'lochfern', 'violett', 'terra', 'gift', 'gasblau', 'omphalos', 'sand', 'vesper', 'teal', 'ozean', 'ithwelt', 'meridian', 'lava', 'loch']
HF = ['gasblau', 'terra', 'sand', 'violett', 'lochfern', 'halden', 'omphalos', 'eis', 'nebel', 'meridian', 'lochnah', 'gruen', 'ozean', 'blau', 'teal', 'vesper', 'gasrot', 'loch', 'gift']
GR = dict(leviathan=4.6, phalanx=4.4, exzellenz=4.4, karawane=4.2, dromedar=3.9)
def _wrack(i, h):
    g = np.random.default_rng(100 + i); s = himmel(HW[i], .55); licht(s, 7, 1, 6); k = 1 if i % 2 else -1; x = .35 * k; c = float(g.uniform(.36, .62)); bruch('s_' + h, (x, .3, .05), (float(g.uniform(-26, 30)), float(g.uniform(-20, 20)), (28 if i % 3 else 214) + float(g.uniform(-10, 10))), GR.get(h, 3.7), ((c,),) if i % 4 else ((.34,), (.68,)), float(g.uniform(.22, .5)), 10, russ=.8, seed=i + 2); truemmer(110, (x, .2, 0), (2.5, 1.3, 1.), .045, seed=i)
    if i % 3 == 0: brocken_viele(12, i, (3.2, 3, 1.4), (0, 4, 0), .24)
    lade('s_grille' if h != 'grille' else 's_sperling', (-2.2 * k, -1.5, -.55 if i % 2 else .62), (6, -4, 30 if k > 0 else 150), .62, .15); punkt((-1.4 * k, -1.4, 0), 12, '#ffd8a8', .1); funkeln(160, (0, 0, 0), (2.6, 1.2, 1), .0045, '#e8ecff', 3, i); kamera((0, -7, .1), (0, 0, 0), 42, 5, (x, -.3, 0))
def _flug(i, h):
    g = np.random.default_rng(200 + i); s = himmel(HF[i], .8); licht(s, 7, 1.1, 5); k = 1 if i % 2 else -1; lade('s_' + h, (.25 * k, -.2, .02), (float(g.uniform(2, 14)), float(g.uniform(-9, -3)), 32 + float(g.uniform(-6, 10)) if k > 0 else 212 + float(g.uniform(-8, 8))), GR.get(h, 3.6) * .98, .22)
    if i % 3 == 1: brocken_viele(14, i + 40, (3.4, 3, 1.5), (0, 5, 0), .24)
    funkeln(140, (0, 0, 0), (2.8, 1.4, 1.1), .004, '#fff0d8', 3, i); kamera((0, -7, .1), (0, 0, 0), 42, 5, (.1, -.6, 0))
for i_, h_ in enumerate(RUF): S[f'x_{h_}_w'] = (lambda i, h: lambda: _wrack(i, h))(i_, h_); S[f'x_{h_}_f'] = (lambda i, h: lambda: _flug(i, h))(i_, h_)

# ==================== Baukasten: Anomalien ====================
def _klein(x=-2.0, z=-.5, h='s_sperling', gr=.8): lade(h, (x, -1.3, z), (6, -4, 32), gr, .2)
@szene
def x_a_ring():
    s = himmel('lochfern', .7); licht(s, 5, .9, 5); li = leucht('#8fd8ff', 9); C = V((.5, .8, .05)); [ring(1.45 + .05 * k, .012 - .002 * k, li, C, (82 + k * 3, 14 + k * 4, 0), 160) for k in range(5)]; g = np.random.default_rng(2); B = Matrix.Rotation(math.radians(14), 3, 'Y'); schar([(Matrix.Translation(C + B @ V(((1.5 + g.normal() * .09) * math.cos(a), g.normal() * .10, (1.5 + g.normal() * .09) * math.sin(a)))), .004 + .009 * g.random()) for a in g.random(900) * TAU], leucht('#dff4ff', 12)); [punkt(C + V((1.4 * math.cos(a), -.3, 1.4 * math.sin(a))), 16, '#8fd8ff', .1) for a in np.arange(5) * TAU / 5]; _klein(); kamera((0, -7, .1), (0, 0, 0), 42, 5, (.2, 0, 0))
@szene
def x_a_saeule():
    s = himmel('violett', .7); licht(s, 5, .9, 5); g = np.random.default_rng(4); C = V((.6, .9, 0)); m = leucht('#ffe0a8', 9); [rohr([C + V((r * math.cos(z * f + p), r * math.sin(z * f + p), z)) for z in np.linspace(-3, 3, 120)], .012, m) for r, f, p in ((.20, 1.6, 0), (.20, 1.6, 2.1), (.20, 1.6, 4.2))]; rohr([C + V((0, 0, -3)), C + V((0, 0, 3))], .05, leucht('#fff4d8', 16)); [ring(.45 + .22 * abs(math.sin(z * 2)), .006, leucht('#ffcf80', 5), C + V((0, 0, z)), (g.normal() * 5, g.normal() * 5, 0)) for z in np.linspace(-1.6, 1.6, 9)]; [punkt(C + V((0, -.6, z)), 30, '#ffd898', .2) for z in (-1, 0, 1)]; funkeln(420, C, (.45, .4, 1.4), .006, '#ffe8c0', 9); _klein(-1.9, .3, 's_ornis', 1.0); kamera((0, -7, .1), (0, 0, 0), 42, 5, (.2, 0, 0))
@szene
def x_a_wuerfel():
    s = himmel('teal', .65); licht(s, 6, 1, 5); g = np.random.default_rng(6); o = obsidian(2.8, sc=1.5); sp = metall('#c8d0d8', .06, .1); C = V((.55, .8, .05)); kiste(1.35, 1.35, 1.35, o, C, (24, 32, 14), .01)
    for i in range(46): p = V(g.normal(size=3)).normalized() * (1.35 + .8 * g.random() ** 2); a = .05 + .16 * g.random() ** 2; kiste(a, a, a, (o, sp)[i % 3 == 0], C + V((p.x * 1.25, p.y, p.z * .85)), g.uniform(0, 90, 3), a * .02)
    punkt(C + V((-1, -1.3, .8)), 24, '#7ffbe8', .2); _klein(-2.1, -.55); funkeln(140, C, (1.6, 1, 1), .004, '#d0fff8', 4); kamera((0, -7, .1), (0, 0, 0), 42, 5, (.3, 0, 0))
@szene
def x_a_wirbel():
    s = himmel('nebel', .6); licht(s, 5, .9, 5); g = np.random.default_rng(8); e = leer((.55, 1.0, .02), (62, 16, 0)); L = {0: [], 1: [], 2: []}
    for i in range(4200): a = g.integers(0, 3); r = .25 + 1.75 * g.random() ** .8; t = a * TAU / 3 + 2.6 * math.log(r + .2) + g.normal() * .16; L[i % 3].append((Matrix.Translation((r * math.cos(t), r * math.sin(t), g.normal() * .05 * (2 - r * .7))), .004 + .009 * g.random() ** 3))
    for k, c in enumerate(('#bfe0ff', '#ffc890', '#ff9ac8')): schar(L[k], leucht(c, 9), name='w%d' % k).parent = e
    q = ball(.17, einfach('kern', '#000000', 1., Specular_IOR_Level=0.), (.55, 1.0, .02)); ring(.21, .010, leucht('#ffe0b0', 20), (.55, 1.0, .02), (62, 16, 0)).name = 'r'; punkt((.55, .5, .3), 40, '#ffc890', .2); _klein(-2.0, .55); kamera((0, -7, .1), (0, 0, 0), 42, 6, (.3, .4, 0))
@szene
def x_a_blase():
    s = himmel('gasblau', .7); licht(s, 6, 1, 6); g = np.random.default_rng(3)
    for i, (x, y, z, r) in enumerate(((.65, .8, .05, 1.22), (-.95, 2.0, .75, .42), (2.35, .3, -.75, .34), (-.75, .2, -.85, .20), (1.9, 1.4, 1.05, .22))): m = M('haut%d' % i); n = m.noise(1.6, 5, .6); m.P(Base_Color=m.ramp(n, (.3, (.55, .8, 1.)), (.5, (1., .75, .9)), (.7, (.8, 1., .8))), Roughness=.0, Transmission_Weight=1., IOR=1.06, Coat_Weight=1., Coat_IOR=1.9); ball(r, m.m, (x, y, z), seg=0).visible_shadow = False
    brocken(.42, fels('#6a7a5a', '#2a3020', 2), 5, (.65, .8, -.35), (1.3, 1, .6), 6); baum((.65, .8, -.16), (0, 0, 0), .85, blatt=laub('#5f9a3c'), tiefe=4, seed=3); punkt((-.3, -1.6, 1.9), 60, '#ffe8b8', .02); _klein(-2.15, -.35); ohne_spiegelbild(); kamera((0, -7, .1), (0, 0, 0), 42, 5, (.5, .4, 0)); return dict(spp=170)
@szene
def x_a_blitz():
    s = himmel('gasrot', .35); licht(s, 4, .7, 5); g = np.random.default_rng(12); li, l2 = leucht('#e8f0ff', 34), leucht('#a8c0ff', 12)
    def zack(a, b, r, t, m):
        P = [a.lerp(b, i / 14) + V(g.normal(size=3)) * (b - a).length * .030 * (0 < i < 14) for i in range(15)]; rohr(P, r, m)
        if t: [zack(P[int(i)], P[int(i)] + ((b - a).normalized() + V(g.normal(size=3)) * .6) * (b - a).length * .35, r * .5, t - 1, l2) for i in g.integers(3, 12, 3)]
    zack(V((-1.0, 1.6, 1.9)), V((1.4, .8, -1.2)), .016, 2, li); zack(V((2.7, 1.8, 1.7)), V((1.4, .8, -1.2)), .012, 2, li); zack(V((1.4, .8, -1.2)), V((-1.4, 1.2, -1.5)), .008, 1, li); [punkt(p, 60, '#a8c0ff', .3) for p in ((0, .4, .5), (1.6, .2, -.7), (2.2, .8, .9))]; brocken_viele(16, 5, (3, 2.4, 1.3), (0, 2.6, 0), .28); _klein(-1.95, -.45, 's_falk', 1.0); kamera((0, -7, .1), (0, 0, 0), 42, 6, (0, 0, 0))

# ==================== Baukasten: Ruinen ====================
def _ort(hi, col, seed, key=5, kc='#ffe0c0', figur=(-1.35, -.35, -.93)):
    s = himmel(hi, .65); licht(s, key, 1, 5, kc); f = fels(col, '#17171a', 1.2); brocken(3.9, f, seed, (0, 1.8, -4.72), (1.5, 1.15, 1.), 7, .08, 3); g = np.random.default_rng(seed); [brocken(.05 + .16 * g.random(), f, i, (g.uniform(-3, 3), g.uniform(.6, 3), -.92), (1.2, 1, .7), 4) for i in range(16)]
    if figur: astronaut(figur, (0, 0, 164), .56, RUECK)
    return g
@szene
def x_r_bogen():
    g = _ort('omphalos', '#4c4844', 6); o = obsidian(3, '#6ff4e4', 2.6); li = leucht('#8ffbe8', 7)
    for k in range(4): y, r = 1.0 + k * 1.15, 1.25 + .06 * k; B = [V((.45 + r * math.cos(a) * (1 + .03 * g.normal()), y, -.95 + 2.1 * math.sin(a))) for a in np.linspace(0, pi if k != 2 else pi * .55, 26)]; rohr(B, .13, o); rohr([b + V((0, -.12, 0)) for b in B], .008, li)
    punkt((.45, 3.4, .1), 160, '#7ffbe8', .4); kamera((0, -5.6, .1), (.05, 1, .1), 38, 5, (.2, .8, 0))
@szene
def x_r_kuppel():
    g = _ort('vesper', '#44464c', 9, 4, '#a8c8ff'); o = obsidian(3, '#6ff4e4', 2.6); C = V((.5, 2.2, -1.05)); li = leucht('#8ffbe8', 5)
    for i in range(16):
        a = i * TAU / 16; n = 14 if i not in (3, 4) else 7; rohr([C + V((1.75 * math.cos(b) * math.cos(a), 1.75 * math.cos(b) * math.sin(a), 1.95 * math.sin(b))) for b in np.linspace(0, pi / 2, 14)[:n]], .055, o)
    [ring(1.75 * math.cos(b), .035, o, C + V((0, 0, 1.95 * math.sin(b)))) for b in (.05, .45, .85, 1.2)]; ball(.42, leucht('#8ffbe8', 3), C + V((0, 0, .85))); [ring(.62 + .16 * k, .012, li, C + V((0, 0, .85)), (30 * k + 60, 24 * k, 0)) for k in range(3)]; punkt(C + V((0, -.2, .9)), 200, '#7ffbe8', .4); kamera((0, -5.6, .1), (.05, 1, .1), 38, 5, (.2, .8, 0)); return dict(spp=150)
@szene
def x_r_nadeln():
    g = _ort('eis', '#566068', 11, 6, '#e0f0ff'); o = obsidian(3.2, '#6ff4e4', 2.6)
    for i in range(34): x, y = g.uniform(-3.2, 3.4), 1.0 + 3.6 * g.random(); h = .5 + 2.2 * math.exp(-((x - .7) / 1.2) ** 2) * g.uniform(.6, 1); kristall(.05 + .05 * h, h, o, (x, y, -1.1), ((x - .7) * .10 + g.normal() * .05, .05 * g.normal(), 1), 5, .7, i)
    ball(.06, leucht('#9ffff0', 40), (.7, 1.8, 1.45)); punkt((.7, 1.2, 1.2), 60, '#7ffbe8', .2); punkt((.4, .6, -.4), 30, '#7ffbe8', .2); kamera((0, -5.6, .1), (.05, 1, .12), 38, 5, (.2, .8, 0))
@szene
def x_r_spirale():
    g = _ort('lochnah', '#4a443c', 13); o = obsidian(3, '#6ff4e4', 2.6); C = V((.5, 2.0, -1.0)); li = leucht('#8ffbe8', 7)
    for i in range(54): a = i * .36; r = 1.45 - .018 * i; kiste(.62, .24, .07, o, C + V((r * math.cos(a), r * math.sin(a), .05 + i * .046)), (0, 0, math.degrees(a)), .012); ball(.016, li, C + V(((r - .33) * math.cos(a), (r - .33) * math.sin(a), .10 + i * .046)))
    zyl(.14, 2.9, o, C + V((0, 0, 1.4)), seg=24, r2=.06); ball(.10, leucht('#ffe8b8', 24), C + V((0, 0, 2.62))); punkt(C + V((0, -1, 1.4)), 60, '#7ffbe8', .3); kamera((0, -5.6, .2), (.05, 1, .16), 38, 5, (.2, .8, 0))
@szene
def x_r_thron():
    g = _ort('gasrot', '#54443c', 15, 6, '#ffd0a8', (-1.45, -.45, -.93)); o = obsidian(3, '#6ff4e4', 3); [kiste(2.6 - k * .55, 1.7 - k * .36, .16, o, (.55, 1.7 + k * .10, -.95 + k * .16), bev=.02) for k in range(3)]; kiste(.86, .60, .42, o, (.55, 1.95, -.35), bev=.03); [kiste(.13, .62, .36, o, (.55 + x * .46, 1.93, -.02), bev=.03) for x in (-1, 1)]
    for i in range(9): a = (i - 4) * .13; kristall(.10, 1.9 - .28 * abs(i - 4), o, (.55 + a * .85, 2.28, -.35), (a * .9, .05, 1), 5, .7, i)
    ring(.34, .014, leucht('#8ffbe8', 9), (.55, 2.10, .72), (90, 0, 0)); punkt((.55, 1.4, .8), 40, '#7ffbe8', .2); kamera((0, -5.4, .0), (.05, 1, .05), 38, 5, (.3, 1.2, 0))
@szene
def x_r_kreis():
    g = _ort('lochfern', '#46484c', 17, 5, '#ffe0c0', (.42, 1.25, -.88)); o = obsidian(3, '#6ff4e4', 3); li = leucht('#8ffbe8', 6); C = V((.45, 1.7, -.98))
    for i in range(11): a = i * TAU / 11 + .2; h = 1.0 + .35 * g.random(); q = kiste(.34, .20, h + .5, o, C + V((1.95 * math.cos(a), 1.25 * math.sin(a), h / 2 - .1)), (g.normal() * 4, g.normal() * 4 + (40 if i == 7 else 0), math.degrees(a) + 90), .03)
    [ring(r, .010, li, C + V((0, 0, .09)), (0, 0, 0), 120).__setattr__('scale', (1, .66, 1)) for r in (.62, 1.1, 1.55)]; [rohr([C + V((.62 * math.cos(a), .41 * math.sin(a), .09)), C + V((1.55 * math.cos(a), 1.02 * math.sin(a), .09))], .007, li) for a in np.arange(11) * TAU / 11]; strahl(C + V((0, 0, .1)), (0, 0, 1), 3.4, .55, '#7ffbe8', .35, .62, 1.4); punkt(C + V((0, -.6, 1.2)), 40, '#7ffbe8', .3); kamera((0, -5.4, 1.0), (.05, 1.2, -.12), 38, 5, (.3, 1.2, 0)); return dict(spp=150)
