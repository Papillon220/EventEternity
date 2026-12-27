# EventEternity - Figurenbilder
# Aufruf: MH_DATEN=<MakeHuman-Daten> blender -b --factory-startup -P figur.py -- <figur> <ausgabe.png> <hoehe> <samples> [bild]
# bild: 0 neutral, 1 blinzeln, 2 Mund halb offen, 3 Mund offen (1-3 nur als Ausschnitt mit .txt-Position)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from basis import *
from haare import *
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
a = sys.argv[sys.argv.index('--') + 1:]; wer, aus, H, SPP = a[0], a[1], int(a[2]), int(a[3]); BILD = int(a[4]) if len(a) > 4 else 0
W = round(H * .8); HAAR = MH + '/hair01/hair'; BRILLE = MH + '/glasses01'
HAUT = {os.path.basename(d): d for w in (SYS + '/skins', MH + '/skins01/skins', MH + '/skins02/skins') for d in glob.glob(w + '/*')}
def hauttex(k): d = HAUT[k]; t = [l.split(None, 1)[1].strip() for m in glob.glob(d + '/*.mhmat') for l in open(m, errors='replace') if l.startswith('diffuseTexture')]; return d + '/' + os.path.basename(t[0])
MIM = [{}, {'eye-*-closure': 1.}, {'mouth-open': .07, 'mouth-part-later': .12}, {'mouth-open': .19, 'mouth-part-later': .08}][BILD]
def mim(**k): d = {n.replace('_', '-').replace('LR', '*'): w for n, w in k.items()}; [d.__setitem__(n, max(d.get(n, 0), w)) for n, w in MIM.items()]; return d
F = {}; MITTE = None
def figur(f): F[f.__name__] = f; return f

def buste(fig, col, warm='#ffd9b0', key=16, rand=17, fuell=2.6, art='bruecke', seed=1, hoch=.02, abst=1.7, mz=-.055, brenn=133, mx=.6, **kw):
    global MITTE
    e = MITTE = (fig.augen[0] + fig.augen[1]) / 2; m = Vector((e.x * mx, e.y + .06, e.z + mz)); c = hexc(col)
    licht((m.x - .75, m.y - .85, m.z + .55), m, key, .5, hexc(warm)); licht((m.x + .9, m.y + .55, m.z + .35), m, rand, .45, c)
    licht((m.x - .8, m.y + .7, m.z + .5), m, rand * .5, .35, c); licht((m.x + .9, m.y - .9, m.z - .1), m, fuell, 1.1, hexc('#9fb8d8'))
    licht((m.x, m.y - .5, m.z - .9), m, fuell * .5, .5, c)
    hintergrund(col, m, art, seed); return szene(m, W, H, SPP, hoch=hoch, abst=abst, brenn=brenn, fokus=(e.x, e.y - .02, e.z), **kw)

def rock(f, mat, ab=.010, glatt=14, hals=.0, **kw):
    n = f.K.nacken; return f.huelle(lambda p, q: q[2] < n[2] + hals and q[2] > n[2] - .42, ab, mat, glatt=glatt, name='rock', **kw)
def kragen(f, mat, vorn=.012, hinten=.045, ab=.011, luecke=.12, trim=None, unten=-.022, dick=.003, r=.0013, oben=.007):
    n = f.K.nacken; o = f.ring((0, n[1], 0), n[2] + unten, lambda t: n[2] + .018 + vorn + (hinten - vorn) * (1 - math.cos(t)) / 2, ab + .004, oben, mat, th0=luecke, th1=2 * math.pi - luecke, dick=dick)
    if trim: tube(f.kante(8), r, trim)
    return o
def schulterklappe(objs, f, v, mat, trim, x0=.085, x1=.165, b=.024, ab=.002, dick=.004, sterne=0, sm_=None):
    y = float(f.K.schulter[1]); o = flicken(objs, lambda u, w: (v * (x0 + (x1 - x0) * u), y + .008 + (w - .5) * 2 * b * (.72 + .28 * u), 1.), 14, 6, ab, dick, mat, (0, 0, -1), .001); rahmen(o, .0013, trim, (0, 0, dick * .6))
    for i in range(sterne):
        h = treffer([o], v * (x0 + (x1 - x0) * (.25 + .22 * i)), y + .008) if 0 else BVHTree.FromObject(o, C.evaluated_depsgraph_get()).ray_cast(Vector((v * (x0 + (x1 - x0) * (.3 + .22 * i)), y + .008, 1)), Vector((0, 0, -1)))
        if h[0]: s = stern(.0075, .003, sm_ or trim, 6 if sterne > 2 else 4); s.location = h[0]
    return o
def orden(objs, x, z, farben, mat, spalten=3, w=.013, h=.0052):
    for i, c in enumerate(farben):
        q = treffer(objs, x + (i % spalten) * (w + .0006), z - (i // spalten) * (h + .0007))
        if q:
            for k, (dx, cc) in enumerate(((-.36, c[0]), (0, c[1]), (.36, c[0]))): p = quader(w * (.3 if k != 1 else .42), h, .0016, einfach('o', cc, .6), .0002); setze(p, q[0] + Vector((dx * w, 0, 0)), q[1], 0, .0009)
def knopfreihe(objs, P, mat, r=.0052):
    for x, z in P:
        q = treffer(objs, x, z)
        if q: setze(scheibe(r, .0022, mat, r2=r * .75, bev=.0004), q[0], q[1], 0, .001); setze(scheibe(r * .5, .0012, mat, 24, bev=.0002), q[0], q[1], 0, .0024)

@figur
def varga():
    K = Kopf('female', .5, muskel=.2, gewicht=-.2, haltung=(14, 2, 0), form={'cheek/lr-cheek-bones-incr': .5, 'head/head-rectangular': .3, 'chin/chin-prominent-incr': .25, 'nose/nose-hump-incr': .25,
        'mouth/mouth-upperlip-volume-decr': .3, 'eyes/lr-eye-bag-incr': .3, 'neck/neck-scale-vert-incr': .1}, mimik=mim(eyebrows_LR_down=.25, mouth_compression=.12))
    f = Figur(K, haut(hauttex('middleage_caucasian_female'), (1., .93, .88)), 'grey', 'eyebrow001', '#4a382c', gier=-9); n = K.nacken
    h = Haare(f); hm = haarstoff('#46301f', grau=.12); ma = lambda p: h.ansatz(p); kn = h.H + np.array([0, .100, .055]); h.kopfhaut(ma, '#2a1d15')
    h.kaemme(ma, lambda p, d, t, g: nrm(kn - p) + .15 * nrm(d) + np.array([0, 0, .25 * (1 - t)]), lambda g: np.linalg.norm(kn - g, axis=1) * 1.16, lambda t, g: .002 + .008 * math.sin(min(1, t * 1.3) * math.pi * .8) + .0016 * np.sin(g[:, 0] * 420), strae=.35, kraus=.0008, mat=hm, viele=75000)
    h.knoten(kn + [0, .010, .014], .034, hm)
    gold = metall('#d9ae55', .2, .25, .35); tuch = stoff('#2b456c', '#1a2c49', grob=.3); dunkel = stoff('#141d2e', '#0c121d', grob=.25); silber = metall('#c8d0da', .2, .3, .4); blau = leucht('#7fc4ff', 8)
    r = rock(f, tuch); kragen(f, dunkel, trim=gold)
    y = [r]; z0 = n[2]
    latz = flicken(y, lambda u, v: (-.062 + .075 * v + (.105 - .045 * v) * u, -1, z0 - .30 + v * .262), 18, 30, .0012, .0022, dunkel); rahmen(latz, .0011, gold, (0, -.002, 0))
    knopfreihe([r, latz], [(-.045 + .057 * k / 4, z0 - .245 + k * .049) for k in range(5)] + [(.022 + .023 * k / 4, z0 - .245 + k * .049) for k in range(5)], gold)
    for v in (-1, 1): schulterklappe(y, f, v, dunkel, gold, sterne=3)
    orden([r, latz], .070, z0 - .098, [('#2f6fb5', '#e8e2d0'), ('#8c2f2f', '#d8b04a'), ('#e8e2d0', '#2f6fb5'), ('#2f6f52', '#111111'), ('#d8b04a', '#8c2f2f'), ('#5a4a8a', '#e8e2d0')], gold)
    q = treffer(y, -.092, z0 - .105); setze(stern(.016, .004, gold, 8, .55), q[0], q[1]); setze(scheibe(.0065, .003, blau), q[0], q[1], 0, .002); setze(scheibe(.0085, .002, silber), q[0], q[1], 0, .0014)
    for v in (-1, 1):
        for i in range(2): s = quader(.0085, .003, .002, silber, .0005); th = v * (.36 + .16 * i); rr = f.radius((0, n[1]), th, n[2] + .012, .075) + .0135; setze(s, (math.sin(th) * rr, n[1] - math.cos(th) * rr, n[2] + .012), (math.sin(th), -math.cos(th), 0), math.pi / 2)
    ohrgeraet(f, 'r', silber, blau)
    buste(f, '#7fb2ff')

def ohrgeraet(f, c, mat, lampe, buegel=True):
    """Funkgeraet am Ohr; c='r' = im Bild links"""
    v = 1 if c == 'l' else -1; E = B(f.K.auge[c]); Q = f.Q; n = (Q[:, 2] > E[2] - .03) & (Q[:, 2] < E[2] + .015); i = np.argmax(Q[n][:, 0] * v); p = Q[n][i]; p = np.array([p[0] - v * .008, p[1] - .012, E[2] - .018])
    P = [p + np.array([v * .004, -.004, .012]), p, p + np.array([-v * .001, -.022, -.018]), p + np.array([-v * .010, -.048, -.036])]
    P = f.K.pose(np.array(P)); d = Vector(P[1]) - Vector(f.K.pose(np.array([p - np.array([v * .05, 0, 0])]))[0])
    setze(scheibe(.0085, .008, mat, r2=.007), P[1], d); setze(scheibe(.0035, .0015, lampe, 24), P[1], d, 0, .0046)
    if buegel: tube([Vector(q) for q in P[1:]], .0014, mat); k = kugel(.0028, mat, (1, 1.5, 1)); k.location = P[-1]

@figur
def solvang():
    K = Kopf('female', .22, {'asian': .25, 'african': .3, 'caucasian': .45}, gewicht=-.1, haltung=(-13, 3, 2), form={'cheek/lr-cheek-bones-incr': .35, 'nose/nose-width3-decr': .3, 'mouth/mouth-scale-horiz-incr': .2,
        'mouth/mouth-lowerlip-volume-incr': .3, 'eyes/lr-eye-scale-incr': .25, 'neck/neck-scale-vert-incr': .25, 'head/head-oval': .4}, mimik=mim(mouth_corner_puller=.22, eyebrows_LR_inner_up=.15))
    f = Figur(K, haut(hauttex('cutoff3d_indian_female_skin'), (.98, .80, .70), rau=.4), 'brown', 'eyebrow008', '#15100d', wimpern='eyelashes02', gier=9, nick=-1); n = K.nacken
    h = Haare(f); hm = haarstoff('#1b1210', .24); ma = lambda p: h.ansatz(p, stirn=1); h.kopfhaut(ma, '#0d0908'); sx = .014
    ohr = lambda v: np.stack([v * .080, np.full(len(v), h.H[1] + .012), np.full(len(v), h.H[2] - .025)], 1)
    def fl(p, d, t, g):
        v = np.where(g[:, 0] > sx, 1., -1.); z = p[:, 2] - (h.H[2] - .01); w = sm(-.03, .02, z)[:, None]; hin = (g[:, 1] > h.H[1] + .02)[:, None]
        a = nrm(ohr(v) - p) + .5 * np.stack([v, v * 0 + .2, v * 0], 1); b = np.stack([v * .10, -.10 + .3 * hin[:, 0] - .10 * (p[:, 2] < n[2] + .02), -np.ones(len(v))], 1)
        return nrm(np.where(hin, np.stack([v * .25, v * 0 + .25, -np.ones(len(v))], 1), a)) * w + nrm(b + np.stack([.30 * np.sin(p[:, 2] * 75 + g[:, 1] * 60), .22 * np.cos(p[:, 2] * 68 + g[:, 0] * 90), 0 * v], 1)) * (1 - w) + .45 * d
    h.kaemme(ma, fl, lambda g: .40 + .05 * np.sin(g[:, 0] * 60) - .05 * (g[:, 2] < h.H[2]), lambda t, g: .002 + .006 * min(1, t * 4) + .014 * max(0, (t - .42)) + .003 * np.sin(g[:, 1] * 260 + g[:, 0] * 130 + t * 9), schritte=26, n=2200, viele=85000, strae=.62, kraus=.0035, streu=.18, scheitel=sx, mat=hm)
    lila = stoff('#58457f', '#3a2c58', grob=.6); hell = stoff('#a08cc8', '#6f5f96', grob=.5, glanz=.8); dunkel = leder('#231c33', .45, .3); messing = metall('#b88f58', .25, .4, .35); teal = leucht('#5ff0dc', 14)
    r = rock(f, lila, falten=.0015, glatt=16); kragen(f, dunkel, vorn=-.03, hinten=.022, ab=.026, luecke=.62, trim=messing, unten=-.045, oben=.022)
    for a_, b_, o1, w_ in ((-.030, .004, .018, 0), (-.012, .016, .013, 1.7), (.002, .028, .008, 3.1)): f.ring((0, n[1] - .002, 0), lambda t: n[2] + a_ + .005 * math.sin(2 * t + w_), lambda t: n[2] + b_ + .006 * math.sin(2 * t + w_ + .6), lambda t: o1 + .003 * math.sin(5 * t + w_), lambda t: o1 - .004 + .002 * math.sin(7 * t + w_), hell, nv=6, dick=.006, mx=.072, glatt=2, bev=.0025)
    for v in (-1, 1):
        o = flicken([r], lambda u, w: (v * (.055 + .11 * u), -1, n[2] - .20 + (.12 - .02 * u) * w), 14, 14, .001, .003, dunkel); rahmen(o, .0010, messing, (0, -.003, 0))
        linie([r], [(v * .036, n[2] - .13), (v * .042, n[2] - .18), (v * .042, n[2] - .33)], .0016, dunkel)
        for k in range(3): q = treffer([r, o], v * (.066 + .038 * k), n[2] - .108 - .004 * k); setze(scheibe(.0036, .002, messing, 6), q[0], q[1], 0, .001)
    kette = [(-.060, n[2] - .040), (-.040, n[2] - .068), (-.014, n[2] - .088), (0, n[2] - .093), (.014, n[2] - .088), (.040, n[2] - .068), (.060, n[2] - .040)]; linie([r], kette, .0013, messing, .004)
    q = treffer([r], 0, n[2] - .114); s = _kristall(.016, .034, teal); s.location = q[0] + Vector((0, -.010, 0)); g = tube([q[0] + Vector((.013 * math.cos(t), -.010, .021 * math.sin(t))) for t in np.linspace(0, 6.283, 40)[:-1]], .0014, messing, True)
    fas = metall('#caa05c', .16, .1, .5); gl = M('glas'); gl.P(Base_Color=(.8, .9, 1, 1), Roughness=.02, Alpha=.07, Coat_Weight=1., Coat_Roughness=.01); br = []
    for c in 'rl':
        E_ = B(K.auge[c]); v = -1 if c == 'r' else 1; vz = min(h.bvh.ray_cast(Vector((E_[0] + dx, -1, E_[2] - .004)), Vector((0, 1, 0)))[0].y for dx in (-.018, 0, .018)) - .006; m_ = np.array([E_[0] + v * .001, vz, E_[2] - .004]); T_ = np.linspace(0, 2 * math.pi, 61)[:-1]
        P_ = np.stack([m_[0] + .0238 * np.cos(T_), vz + .010 * (np.maximum(0, np.cos(T_) * v)) ** 2, m_[2] + .0212 * np.sin(T_)], 1); tube([Vector(q) for q in K.pose(P_)], .0011, fas, True); netz('glas', K.pose(np.concatenate([P_, [m_ + [0, -.0015, 0]]])), [[i, (i + 1) % 60, 60] for i in range(60)], None, gl.m); br.append(P_[0 if v < 0 else 30])
        a_ = P_[30 if v < 0 else 0]; o_h = np.array([v * .079, h.H[1] + .012, E_[2] + .010]); tube([Vector(q) for q in K.pose(np.array([a_ + (o_h - a_) * t + np.array([v * .010 * math.sin(math.pi * t), 0, .004 * math.sin(math.pi * t)]) for t in np.linspace(0, 1, 12)]))], .0010, fas)
    tube([Vector(q) for q in K.pose(np.array([br[0] + (br[1] - br[0]) * t + np.array([0, -.003, .005]) * math.sin(math.pi * t) for t in np.linspace(0, 1, 12)]))], .0011, fas)
    buste(f, '#c79bff', art='linien', seed=4)

def _kristall(r, h, mat, n=6, dreh=0.):
    P = [(r * math.cos(2 * math.pi * i / n + dreh), r * .7 * math.sin(2 * math.pi * i / n + dreh), h * .12) for i in range(n)] + [(r * .8 * math.cos(2 * math.pi * i / n + dreh), r * .55 * math.sin(2 * math.pi * i / n + dreh), -h * .15) for i in range(n)] + [(0, 0, h * .55), (0, 0, -h * .55)]
    Fl = [[i, (i + 1) % n, 2 * n] for i in range(n)] + [[n + i, n + (i + 1) % n, (i + 1) % n, i] for i in range(n)] + [[n + (i + 1) % n, n + i, 2 * n + 1] for i in range(n)]
    return netz('kristall', P, Fl, None, mat, False)

@figur
def krail():
    K = Kopf('male', .34, muskel=.45, haltung=(16, 1, -2), form={'chin/chin-prominent-incr': .4, 'chin/chin-width-incr': .3, 'nose/nose-hump-incr': .55, 'nose/nose-scale-horiz-incr': .2, 'cheek/lr-cheek-bones-incr': .45,
        'cheek/lr-cheek-volume-decr': .4, 'forehead/forehead-nubian-incr': .2, 'eyes/lr-eye-height2-decr': .3, 'neck/neck-scale-vert-incr': .3}, mimik=mim(eyebrows_LR_down=.35, mouth_corner_puller=.12))
    ma_ = Maler(K, hauttex('jartur69_middleage_slavic_male_with_genitals_and_beard')); ex, ez = B(K.auge['r'])[[0, 2]]
    nb = [ma_.vorn(x, z) for x, z in ((ex - .016, ez + .050), (ex - .006, ez + .026), (ex - .010, ez - .020), (ex - .004, ez - .045), (ex + .004, ez - .064))]
    ma_.strich(nb, .0034, (.74, .47, .41), .7, zitter=.0012); ma_.strich(nb, .0011, (.50, .25, .21), .7, zitter=.0012)
    f = Figur(K, haut(ma_.fertig('krailhaut'), (1., .87, .78), rau=.4, falten=1.3, schmutz=.35), 'brownlight', 'eyebrow012', '#1a120d', gier=-11, nick=-1); n = K.nacken
    h = Haare(f, 5); hm = haarstoff('#241811', .3, grau=.06); ma = lambda p: h.ansatz(p, stirn=1, geheim=4); h.kopfhaut(ma, '#130d09')
    h.kaemme(ma, lambda p, d, t, g: np.stack([.35 * np.sign(g[:, 0] + .02) * (np.abs(g[:, 0]) > .03) + .25, np.full(len(g), 1.), .55 * (1 - 1.7 * t) * (g[:, 2] > h.H[2] + .02) - .9 * (g[:, 2] < h.H[2] + .03)], 1) + .4 * d,
        lambda g: .016 + .042 * sm(h.H[2] + .02, h.H[2] + .075, g[:, 2]), lambda t, g: .001 + t * (.004 + .015 * sm(h.H[2] + .03, h.H[2] + .08, g[:, 2])), schritte=10, viele=60000, strae=.6, kraus=.002, streu=.4, mat=hm)
    bart(h, hm, .0055, 17000, wange=-.006)
    jacke = leder('#4a2c1e', .42, .55); innen = stoff('#3a3430', '#1d1a18', grob=.5); rost = lack('#a5472a', .4, .7); stahl = metall('#8d8b88', .32, .6, .3); gurt = leder('#1d1511', .4, .5); warm = leucht('#ff7a4a', 9)
    hemd = rock(f, innen, .005); f.ring((0, n[1], 0), n[2] - .05, lambda t: n[2] - .008, .007, .006, innen, nv=8, dick=.004)
    j = f.huelle(lambda p, q: q[2] < n[2] - .004 and q[2] > n[2] - .42, .015, jacke, glatt=10, falten=.003, dick=.003, name='jacke')
    ausschnitt(j, lambda p: p.y > n[1] or abs(p.x + .006) > .028 + .25 * max(0, p.z - (n[2] - .20)))
    kragen(f, jacke, vorn=-.005, hinten=.050, ab=.026, luecke=.62, unten=-.05, dick=.005, oben=.022, trim=gurt, r=.0022)
    for v in (-1, 1):
        zip_ = [(-.006 + v * (.030 + .25 * max(0, z)), n[2] - .20 + z) for z in np.linspace(-.18, .13, 12)]; linie([j], zip_, .0022, stahl, .001)
        for i in range(26): x, z = -.006 + v * (.0275 + .25 * max(0, -.18 + i * .012)), n[2] - .38 + i * .012; q = treffer([j, hemd], x, z); q and setze(quader(.004, .0028, .0022, stahl, .0004), q[0], q[1], math.pi / 2, .001)
    y = float(K.schulter[1])
    for k in range(3):
        o = flicken([j], lambda u, w: (-(.095 + .034 * k + .045 * u), y + (w - .5) * (.15 + .01 * k), 1.), 10, 16, .010 - .0028 * k, .004, rost, (0, 0, -1), .0014)
        for w in (.12, .88): h_ = BVHTree.FromObject(o, C.evaluated_depsgraph_get()).ray_cast(Vector((-(.095 + .034 * k + .030), y + (w - .5) * .15, 1)), Vector((0, 0, -1))); h_[0] and setattr(kugel(.0035, stahl, (1, 1, .6)), 'location', h_[0])
    q = treffer([j], .092, n[2] - .115); falke(q, rost, stahl, .024); q = treffer([j], .092, n[2] - .150); setze(scheibe(.004, .003, warm), q[0], q[1], 0, .001)
    buste(f, '#ff8a6b', art='linien', seed=7, warm='#ffe0bd')

def falke(q, a, b, g=.02):
    """Emblem der Aschefalken: gespreizte Schwingen"""
    for v in (-1, 1):
        for i in range(4): o = quader(g * (1.1 - .18 * i), g * .13, .0022, a if i % 2 else b, .0005); w = math.radians(28 - 17 * i); setze(o, Vector(q[0]) + Vector((v * g * .62 * math.cos(w), 0, g * (.22 - .20 * i) + g * .3 * math.sin(w))), q[1], v * w, .001 + .0004 * i)
    setze(stern(g * .3, .004, a, 4), q[0], q[1], 0, .001)

def ausschnitt(o, behalte, cuts=2, it=12):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not behalte(f.calc_center_median())], context='FACES')
    R = [v for v in bm.verts if v.is_boundary]
    for _ in range(it): bmesh.ops.smooth_vert(bm, verts=R, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(o.data); bm.free(); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))

def mundpunkt(K): Z = B(K.V)[list({i for q, _ in K.G['helper-upper-teeth'] for i in q})]; print('Error-info mund', Z.min(0), Z.max(0), B(K.auge['r'])); return np.array([0, Z[:, 1].min() - .01, Z[:, 2].min() + .003])

def bart(h, mat, lang=.010, viele=26000, dicke=.00012, wange=0., schnurr=True):
    E = h.E; mu = mundpunkt(h.K); kz = mu[2] - .045
    def ma(p):
        x = np.abs(p[:, 0]); z = p[:, 2]; vorn = sm(h.H[1] + .012, h.H[1] - .006, p[:, 1]); ob = np.interp(x, [0, .024, .034, .055, .075], [mu[2] + .018, mu[2] + .013, mu[2] + .008 + wange, mu[2] + .012 + wange, mu[2] + .050])
        w = sm(ob + .003, ob - .004, z) * vorn * sm(h.K.nacken[2] + .005, h.K.nacken[2] + .028, z); lip = np.hypot(x / .028, (z - mu[2] + .001) / .0125); w = w * sm(1., 1.18, lip)
        if not schnurr: w = w * (z < mu[2] - .002)
        return w * (1 - .5 * sm(.012, .006, x) * (z > mu[2] + .012))
    h.kaemme(ma, lambda p, d, t, g: np.stack([.45 * np.sign(g[:, 0]) * (g[:, 2] > mu[2] + .004) + g[:, 0] * 2, -.25 - .35 * (g[:, 2] < kz), np.full(len(g), -.9)], 1) + .5 * d, lambda g: lang * (.6 + .7 * sm(mu[2] + .02, kz, g[:, 2])), lambda t, g: .0004 + .5 * t * lang, n=1300, schritte=7, viele=viele, dicke=dicke, strae=.35, kraus=.0012, streu=.6, mat=mat, name='bart', weg=lambda X: ((np.abs(X[..., 0]) < .034) & (X[..., 2] > mu[2] + .024)).any(1))

@figur
def baronin():
    K = Kopf('female', .82, {'asian': .25, 'african': .15, 'caucasian': .6}, gewicht=-.45, haltung=(-10, -1, 0), form={'cheek/lr-cheek-bones-incr': .7, 'cheek/lr-cheek-volume-decr': .45, 'nose/nose-hump-incr': .6, 'nose/nose-scale-vert-incr': .3,
        'chin/chin-prominent-incr': .3, 'mouth/mouth-scale-horiz-incr': .1, 'neck/neck-scale-vert-incr': .5, 'head/head-scale-horiz-decr': .2}, mimik=mim(eye_LR_slit=.15, mouth_compression=.1))
    ma_ = Maler(K, hauttex('old_caucasian_female')); ez = B(K.auge['r'])[2]; go = (.80, .50, .16)
    ma_.strich([ma_.vorn(0, z) for z in np.linspace(ez - .078, ez - .102, 6)], .0032, go, .85, spitz=False)
    for v in (-1, 1):
        ex = abs(B(K.auge['l'])[0])
        ma_.strich([ma_.vorn(v * x, z) for x, z in ((ex - .013, ez - .020), (ex + .004, ez - .026), (ex + .020, ez - .020), (ex + .031, ez - .008))], .0016, go, .8); ma_.strich([ma_.vorn(v * ex, z) for z in np.linspace(ez - .030, ez - .066, 8)], .0014, go, .8)
        for i in range(4): p = ma_.vorn(v * (ex + .010 + .007 * i), ez - .032 + .003 * i); ma_.strich([p, p + Vector((0, 0, -.0012))], .0014, go, .85, n=6, spitz=False)
    f = Figur(K, haut(ma_.fertig('baroninhaut'), (.86, .66, .52), rau=.45, falten=1.5), 'brownlight', 'eyebrow006', '#2a1c14', gier=8, glut='#ff9a20', glutst=6.); n = K.nacken; h = Haare(f)
    h.kopfhaut(lambda p: h.ansatz(p), '#8c8278', .6); ma = lambda p: h.ansatz(p, stirn=2); h.kaemme(ma, lambda p, d, t, g: np.stack([np.sign(g[:, 0]) * .5, np.ones(len(g)), np.zeros(len(g))], 1), lambda g: np.full(len(g), .05), lambda t, g: .0015 + .001 * np.sin(g[:, 0] * 500), n=900, viele=22000, mat=haarstoff('#a89c90', .3))
    gold = metall('#e2ad4c', .17, .35, .3); robe = stoff('#6b3d1c', '#3c1f0f', grob=.7, glanz=.7); innen = stoff('#23140c', '#140b07'); stein = M('stein'); stein.P(Base_Color=hexc('#c2571a'), Roughness=.05, Emission_Color=hexc('#ff7a1c'), Emission_Strength=1.6, Coat_Weight=1.); stein = stein.m
    r = rock(f, robe, .010, falten=.002); f.ring((0, n[1], 0), n[2] - .05, lambda t: n[2] + .030, .009, .005, innen, nv=10)
    for i, zz in enumerate((.052, .041, .030, .019, .008)): f.ring((0, n[1], 0), n[2] + zz - .010, n[2] + zz, .010 + .0012 * i, .0085 + .0012 * i, gold, nv=3, dick=.0016, bev=.0006)
    for ri, (R, k, a, b) in enumerate(((.082, 17, .015, .022), (.110, 21, .017, .028), (.142, 25, .019, .036))):
        for i in range(k):
            t = (i / (k - 1) - .5) * 2.5; q = treffer([r], R * math.sin(t) * 1.08, n[2] - .016 - R * math.cos(t) * .92)
            if q: o = quader(a * .86, b, .0025, gold, .0009); setze(o, q[0], q[1] + Vector((0, 0, .15)), t, .004 + .0012 * (2 - ri)); (i % 2 == ri % 2) and setze(kugel(.0036, stein, (1, 1.5, .6)), q[0], q[1], t, .0065 + .0012 * (2 - ri))
    P = f.P; kopfm = (h.H[0], h.H[1] + .003)
    ko = f.K.pose(np.array([h.H]))[0]; fb = lambda t: h.E[2] + .062 - .012 * (1 - math.cos(t)) / 2
    Q0, b0 = f.P, f.bvh; f.P = f.Q; f.bvh = BVHTree.FromPolygons([Vector(p) for p in f.Q], [x for x, _ in f.F]); st = f.ring(kopfm, lambda t: fb(t) - .004, lambda t: fb(t) + .004 + .012 * math.exp(-(min(t, 2 * math.pi - t) / .22) ** 2), .0032, .0035, gold, mx=.13, nv=4, dick=.0022, nu=120)
    vor = [f.radius(kopfm, t, fb(t), .13) for t in (0, .28, -.28, .55, -.55)]; f.P, f.bvh = Q0, b0
    def leg(o):
        for v in o.data.vertices: v.co = f.K.pose(np.array([v.co]))[0]
    leg(st); pp = lambda t, ab, dz=0.: (kopfm[0] + math.sin(t) * ab, kopfm[1] - math.cos(t) * ab, fb(t) + dz)
    for i, t in enumerate((0, .28, -.28, .55, -.55)): a_, b_ = f.K.pose(np.array([pp(t, vor[i] + .006, .006 if i == 0 else 0), pp(t, vor[i] + .05, .006 if i == 0 else 0)])); setze(kugel(.0075 if i == 0 else .0036, stein, (1, 1.45, .55)), a_, Vector(b_ - a_)); setze(scheibe(.0088 if i == 0 else .0046, .002, gold), a_, Vector(b_ - a_), 0, -.0015)
    for v in (-1, 1):
        for k, t in enumerate((.62, .80, .98)):
            for i in range(7 + 2 * k): p = f.K.pose(np.array([pp(v * t, f.radius(kopfm, v * t, 9, .1) if 0 else .100 - .004 * k, -.008 - i * .0075)]))[0]; o = kugel(.0024 if i < 6 + 2 * k else .0042, gold if i < 6 + 2 * k else stein); o.location = p + np.array([v * .001, -.002, 0])
    schleier = M('schleier'); g = schleier.add('NewGeometry'); w = schleier.math('MULTIPLY', schleier.add('TexWave', {'Scale': 420., 'Vector': schleier.co()}, bands_direction='X').outputs[0], schleier.add('TexWave', {'Scale': 420., 'Vector': schleier.co()}, bands_direction='Z').outputs[0])
    schleier.P(Base_Color=schleier.mix(schleier.noise(9, 5), hexc('#8a4a1c'), hexc('#d08a3c')), Roughness=.55, Sheen_Weight=1., Sheen_Tint=hexc('#ffc070'), Alpha=schleier.math('ADD', .84, schleier.math('MULTIPLY', w, .16)), Transmission_Weight=0., Normal=schleier.bump(w, .2, .0004))
    e = (f.augen[0] + f.augen[1]) / 2; t = tuchfall(f, e.y + .040, e.y + .52, .46, .088, schleier.m, pin=.13, oben=.009, steif=2.2)
    tube([t.data.vertices[i].co for i in t['rand']], .0016, gold)
    buste(f, '#f0a24b', art='dunkel', seed=11, warm='#ffd3a0', key=17, mz=-.05)

@figur
def omun():
    K = Kopf('male', .72, {'african': .6, 'caucasian': .4}, gewicht=-.6, haltung=(12, 6, 0), form={'cheek/lr-cheek-bones-incr': .8, 'cheek/lr-cheek-volume-decr': .8, 'forehead/forehead-scale-vert-incr': .4, 'head/head-scale-vert-incr': .3, 'eyes/lr-eye-bag-incr': .5, 'neck/neck-scale-vert-incr': .4}, mimik=mim())
    ma_ = Maler(K, hauttex('old_caucasian_male')); rng = np.random.default_rng(2); ez = B(K.auge['r'])[2]; ex = abs(B(K.auge['l'])[0])
    for v in (-1, 1):
        for i in range(7):
            w = rng.uniform(-.6, 1.9); L = rng.uniform(.018, .042); p0 = np.array([v * (ex + .018 * math.cos(w)), ez + .017 * math.sin(w)]); p = [ma_.vorn(*(p0 + np.array([v * math.cos(w), math.sin(w)]) * L * t)) for t in np.linspace(0, 1, 7)]; p = [q for q in p if q]; len(p) > 3 and ma_.strich(p, .0009, (.92, .70, .34), .55, zitter=.006)
    ma_.strich([ma_.vorn(0, z) for z in np.linspace(ez + .030, ez + .085, 9)], .0016, (.95, .78, .42), .8); 
    for s_ in (1, 2): ma_.strich([ma_.vorn(.011 * s_ * math.sin(t), ez + .058 + .011 * s_ * math.cos(t)) for t in np.linspace(0, 6.283, 30)], .0009, (.95, .78, .42), .75, spitz=False)
    f = Figur(K, haut(ma_.fertig('omunhaut'), (.27, .25, .225), satt=.45, rau=.5, falten=1.7), 'grey', None, gier=-8, nick=-4, glut='#ffc24a', glutst=16.); n = K.nacken; h = Haare(f); h.kopfhaut(lambda p: p[:, 0] * 0, '#000000')
    robe = stoff('#5a5142', '#2c2720', grob=.9, abnutz=.4); innen = stoff('#1b1815', '#100e0c'); bein = metall('#cdb67a', .28, .6, .25); dkl = metall('#4a4640', .35, .6, .3); gummi = einfach('gummi', '#0d0d0e', .55); glut = leucht('#ffd27a', 10)
    r = rock(f, robe, .012, falten=.004, glatt=18); f.ring((0, n[1], 0), n[2] - .06, lambda t: n[2] - .002 + .006 * math.sin(4 * t), .016, .012, innen, nv=10, dick=.006)
    mu = mundpunkt(K); nz = ez - .040; mu = np.array(h.bvh.ray_cast(Vector((0, -1, mu[2])), Vector((0, 1, 0)))[0])
    nu, nv = 40, 30; zu_, zo_ = mu[2] - .034, nz + .006; X_ = np.zeros((nv + 1, nu + 1)); Z_ = X_.copy(); Y_ = X_.copy()
    for j_ in range(nv + 1):
        for i_ in range(nu + 1):
            v_ = j_ / nv; hw = .013 + .036 * (math.sin(math.pi * (.08 + .92 * (1 - v_)) ** .75) ** .8 if v_ < 1 else .25) + .004 * (1 - v_); u_ = 2 * i_ / nu - 1; X_[j_, i_] = u_ * hw; Z_[j_, i_] = zu_ + (zo_ - zu_) * v_ - .010 * abs(u_) ** 2 * v_ + .012 * abs(u_) ** 2 * (1 - v_)
            Y_[j_, i_] = h.bvh.ray_cast(Vector((X_[j_, i_], -1, Z_[j_, i_])), Vector((0, 1, 0)))[0].y
    for _ in range(26): E_ = np.pad(Y_, 1, mode='edge'); Y_ = np.minimum(Y_ + 0, (4 * Y_ + E_[:-2, 1:-1] + E_[2:, 1:-1] + E_[1:-1, :-2] + E_[1:-1, 2:]) / 8 + .0002)
    P_ = K.pose(np.stack([X_, Y_ - .004, Z_], -1).reshape(-1, 3)); w_ = nu + 1
    sch = netz('maske', P_, [[j_ * w_ + i_, j_ * w_ + i_ + 1, (j_ + 1) * w_ + i_ + 1, (j_ + 1) * w_ + i_] for j_ in range(nv) for i_ in range(nu)], None, metall('#7d6a45', .38, .8, .25)); m_ = sch.modifiers.new('d', 'SOLIDIFY'); m_.thickness = .004; m_.offset = 1; m_ = sch.modifiers.new('b', 'BEVEL'); m_.width = .0012; m_.segments = 3; m_.limit_method = 'ANGLE'
    ra = [i_ for i_ in range(w_)] + [j_ * w_ + nu for j_ in range(1, nv + 1)] + [nv * w_ + i_ for i_ in range(nu - 1, -1, -1)] + [j_ * w_ for j_ in range(nv - 1, 0, -1)]; tube([Vector(P_[k]) + Vector((0, -.002, 0)) for k in ra], .0024, dkl, True)
    p1 = K.pose(np.array([mu, mu + [0, -.1, 0]])); d = Vector(p1[1] - p1[0]).normalized(); vq = Vector(p1[0]) + d * .016 + Vector((0, 0, -.012))
    setze(scheibe(.024, .014, bein), vq, d); setze(scheibe(.0195, .004, gummi), vq, d, 0, .0075); [setze(quader(.034, .0022, .002, bein, .0004), vq + Vector((0, 0, (i - 2) * .0062)), d, 0, .0095) for i in range(5)]; setze(scheibe(.004, .002, glut, 24), vq + Vector((0, 0, .019)), d, 0, .0088)
    for v in (-1, 1):
        a_ = K.pose(np.array([mu + [v * .030, .012, -.024], mu + [v * .060, -.030, -.044]])); dd = Vector(a_[1] - a_[0]).normalized(); c0 = Vector(a_[0]) + dd * .022
        setze(scheibe(.0165, .030, dkl), c0, dd); [setze(scheibe(.0178, .003, bein), c0, dd, 0, z) for z in (-.010, 0, .010)]; setze(scheibe(.011, .002, gummi), c0, dd, 0, .0158)
        P = [c0 - dd * .004 + Vector((0, 0, -.014)), c0 + Vector((v * .020, .012, -.050)), Vector((v * .075, n[1] - .098, n[2] - .075)), Vector((v * .070, n[1] - .125, n[2] - .16)), Vector((v * .060, n[1] - .135, n[2] - .30))]
        schlauch(P, .0085, gummi, dkl)
        th = K.pose(np.array([mu + [v * .046, .034, .012], mu + [v * .076, .10, .040]])); tube([Vector(t) for t in th], .0035, gummi)
    q = treffer([r], 0, n[2] - .15)
    for k in range(3):
        R = .024 + .012 * k; pts = [(R * math.cos(t), n[2] - .175 + R * math.sin(t)) for t in np.linspace(0, 6.283, 60)]; linie([r], pts, .0014, bein, .004, zu=False, n=80)
    q = treffer([r], 0, n[2] - .175); setze(kugel(.009, glut), q[0], q[1], 0, .004)
    for i in range(12): t = i * math.pi / 6; q = treffer([r], .042 * math.cos(t), n[2] - .175 + .042 * math.sin(t)); setze(_kristall(.0035, .012, bein, 4), q[0] + Vector((0, -.004, 0)), q[1])
    e = (f.augen[0] + f.augen[1]) / 2; kap = tuchfall(f, e.y - .012, e.y + .50, .42, .098, robe, pin=.27, oben=.030, steif=9, spreiz=.030, dick=.003)
    tube([kap.data.vertices[i].co for i in kap['rand']], .0024, bein)
    buste(f, '#e6dcc0', art='dunkel', seed=5, warm='#ffe6bf', key=26, fuell=16, mz=-.03, brenn=120)

def schlauch(P, r, mat, ring):
    """Faltenschlauch entlang eines weichen Bogens"""
    P = [np.array(p) for p in P]; Q = [2 * P[0] - P[1], *P, 2 * P[-1] - P[-2]]; L = []
    for i in range(1, len(Q) - 2):
        for t in np.linspace(0, 1, 26, endpoint=False): a, b, c, d = Q[i - 1:i + 3]; L.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    tube(L, r * .82, mat); dist = 0
    for a, b in zip(L, L[1:]):
        dist += np.linalg.norm(b - a)
        if dist > r * .62: dist = 0; o = scheibe(r, r * .32, mat, 28, bev=r * .12); setze(o, b, (0, -1, 0)); o.matrix_world = Matrix.Translation(Vector(b)) @ Vector(b - a).to_track_quat('Z', 'Y').to_matrix().to_4x4()

@figur
def hohenfels():
    K = Kopf('male', .8, muskel=.1, gewicht=.1, haltung=(-15, 2, 0), form={'cheek/lr-cheek-bones-incr': .5, 'cheek/lr-cheek-volume-decr': .3, 'chin/chin-width-incr': .4, 'nose/nose-hump-incr': .4, 'nose/nose-scale-vert-incr': .2, 'eyes/lr-eye-bag-incr': .5, 'neck/neck-scale-vert-incr': .3}, mimik=mim(eyebrows_LR_down=.45, mouth_depression=.12))
    ma_ = Maler(K, hauttex('old_caucasian_male')); rng = np.random.default_rng(8); ez = B(K.auge['r'])[2]; ex = abs(B(K.auge['l'])[0])
    for v in (-1, 1):
        for i in range(13):
            w = rng.uniform(-2.6, .9); L = rng.uniform(.014, .040); p0 = np.array([v * (ex + .016 * math.cos(w)), ez + .013 * math.sin(w)]); p = [ma_.vorn(*(p0 + np.array([v * math.cos(w), math.sin(w)]) * L * t)) for t in np.linspace(0, 1, 7)]; p = [q for q in p if q]; len(p) > 3 and ma_.strich(p, .0010, (.10, .42, .40), .6, zitter=.008)
    f = Figur(K, haut(ma_.fertig('hohhaut'), (.93, .86, .82), satt=.75, falten=1.4), 'bluegreen', 'eyebrow012', '#c9c4bc', gier=10, glut='#30f0d8', glutst=9.); n = K.nacken; h = Haare(f)
    weiss = haarstoff('#b5b0a8', .3, .2); ma = lambda p: h.ansatz(p, stirn=2); h.kopfhaut(ma, '#8a857d', .6)
    h.kaemme(ma, lambda p, d, t, g: np.stack([np.sign(g[:, 0]) * .15, np.ones(len(g)), np.full(len(g), -.6)], 1) + .3 * d, lambda g: np.full(len(g), .022), lambda t, g: .0008 + .003 * t, schritte=8, viele=45000, streu=.4, mat=weiss); bart(h, weiss, .0065, 18000, wange=-.008)
    tuch = stoff('#20355a', '#121f38', grob=.35); schwarz = stoff('#0e1420', '#080c14', grob=.2); gold = metall('#e0b356', .18, .25, .35); silber = metall('#c8d0da', .2, .3, .4); teal = leucht('#52f0dc', 9); schirm = leder('#0b0d12', .18, .15); rot = stoff('#7c1f26', '#4d1016', grob=.3, glanz=.8)
    r = rock(f, tuch, .012, glatt=16); kragen(f, schwarz, vorn=.010, hinten=.040, ab=.013, trim=gold, dick=.004, r=.0018)
    for v in (-1, 1):
        o = flicken([r], lambda u, w: (v * (.010 + (.012 + .060 * w) * u), -1, n[2] - .30 + .255 * w - .02 * u * w), 10, 24, .002, .004, schwarz); rahmen(o, .0012, gold, (0, -.004, 0)); knopfreihe([r, o], [(v * (.022 + .016 * k / 4), n[2] - .27 + .048 * k) for k in range(5)], gold, .0062)
        s = schulterklappe([r], f, v, gold, gold, x0=.080, x1=.172, b=.034, dick=.006, sterne=4, sm_=silber); y = float(K.schulter[1])
        for i in range(34):
            w = (i / 33 - .5) * 2; a_ = Vector((v * (.176 + .010 * (1 - w * w)), y + .008 + w * .034, 0)); q = BVHTree.FromObject(r, C.evaluated_depsgraph_get()).ray_cast(Vector((v * .168, a_.y, 1)), Vector((0, 0, -1)))
            if q[0]: a_.z = q[0].z + .006; tube([a_, a_ + Vector((v * .006, 0, -.012)), a_ + Vector((v * .008, 0, -.036))], .0013, gold)
        for i in range(3): t = v * (.30 + .15 * i); rr = f.radius((0, n[1]), t, n[2] + .010, .075) + .0165; setze(stern(.0055, .002, gold, 5), (math.sin(t) * rr, n[1] - math.cos(t) * rr, n[2] + .010), (math.sin(t), -math.cos(t), 0))
    orden([r], .088, n[2] - .115, [('#2f6fb5', '#e8e2d0'), ('#8c2f2f', '#d8b04a'), ('#e8e2d0', '#2f6fb5'), ('#2f6f52', '#111111'), ('#d8b04a', '#8c2f2f'), ('#5a4a8a', '#e8e2d0'), ('#111111', '#c03a3a'), ('#e8e2d0', '#8c2f2f'), ('#2f6fb5', '#d8b04a')], gold)
    for i, (c, m) in enumerate((('#2f6fb5', gold), ('#8c2f2f', silber), ('#d8b04a', gold))): q = treffer([r], .090 + .021 * i, n[2] - .150); b = quader(.013, .017, .0016, stoff(c), .0003); setze(b, q[0], q[1], 0, .002); setze(stern(.0105, .0035, m, 5 + i, .5), q[0] + Vector((0, 0, -.018)), q[1], 0, .002)
    schnur(r, [(-.150, n[2] - .055), (-.125, n[2] - .115), (-.080, n[2] - .135), (-.045, n[2] - .085)], gold); schnur(r, [(-.155, n[2] - .055), (-.140, n[2] - .150), (-.085, n[2] - .175), (-.045, n[2] - .088)], gold)
    muetze(f, h, tuch, schwarz, schirm, gold, teal); buste(f, '#7fb2ff', seed=21, mz=-.030, brenn=126, warm='#ffe2c4')

def schnur(r, P, mat):
    P = np.array(P); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.linspace(0, d[-1], 50); from_ = np.stack([np.interp(t, d, P[:, k]) for k in (0, 1)], 1)
    for _ in range(40): from_[1:-1] = (from_[:-2] + from_[2:] + 2 * from_[1:-1]) / 4
    o = linie([r], from_, .0014, mat, .004, n=140)
    Q = [Vector(p.co[:3]) for p in o.data.splines[0].points]
    for ph in (0, 2.09, 4.19): tube([q + Vector((.0022 * math.cos(i * .55 + ph), -.002, .0022 * math.sin(i * .55 + ph))) for i, q in enumerate(Q)], .0015, mat)

def kopfring(f, h, ab=0.):
    """Umfang des Schaedels (ungedreht) als Funktion des Winkels"""
    b = BVHTree.FromPolygons([Vector(p) for p in f.Q], [x for x, _ in f.F]); m = Vector((0, h.H[1] + .004, 0))
    def r(t, z): q = b.ray_cast(Vector((m.x, m.y, z)), Vector((math.sin(t), -math.cos(t), 0))); return min(q[3] or .11, .115) + ab
    return m, r
def drehform(f, m, Z, mat, nu=96, dick=.002, bev=.0006, name='dreh', kipp=0., um=None, sub=1):
    """Flaeche aus Ringen Z=[fn(t)->(radius,z)], in Kopfhaltung gebracht"""
    P = []
    for g in Z:
        for i in range(nu): t = 2 * math.pi * i / nu; r, z = g(t); p = Vector((m.x + math.sin(t) * r, m.y - math.cos(t) * r, z)); P.append(p)
    if kipp: M_ = Matrix.Translation(um) @ Matrix.Rotation(kipp, 4, 'X') @ Matrix.Translation(-um); P = [M_ @ p for p in P]
    P = f.K.pose(np.array([tuple(p) for p in P])); n = len(Z); Fl = [[j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i] for j in range(n - 1) for i in range(nu)]
    o = netz(name, P, Fl, None, mat, sub=0); 
    if dick: q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = dick; q.offset = 1
    if sub: q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub
    return o

def muetze(f, h, tuch, schwarz, schirm, gold, teal):
    m, r = kopfring(f, h, .006); z0 = h.E[2] + .046; z = lambda t, d: z0 + d - .016 * (1 - math.cos(t)) / 2 ; R = [r(2 * math.pi * i / 96, z0 + .008 - .016 * (1 - math.cos(2 * math.pi * i / 96)) / 2) for i in range(96)]
    for _ in range(12): R = [(R[i - 1] + 2 * R[i] + R[(i + 1) % 96]) / 4 for i in range(96)]
    rr = lambda t: R[int(round(t / (2 * math.pi) * 96)) % 96]; um = Vector((0, m.y, z0)); k = math.radians(3)
    drehform(f, m, [lambda t, d=d, a=a: (rr(t) + a, z(t, d)) for d, a in ((0, 0), (.002, .001), (.034, .003), (.036, .002))], schwarz, dick=.002, kipp=k, um=um)
    for d in (.003, .033): drehform(f, m, [lambda t, d=d, e=e, a=a: (rr(t) + a, z(t, d + e)) for e, a in ((-.0014, .003), (0, .0052), (.0014, .003))], gold, dick=0, kipp=k, um=um)
    vo = lambda t: (1 + math.cos(t)) / 2
    drehform(f, m, [lambda t, d=d, a=a, v=v: (rr(t) * a[0] + a[1], z(t, d) + v * vo(t) ** 1.5) for d, a, v in ((.035, (1, .002), 0), (.041, (1, .014), .004), (.048, (1, .028), .012), (.052, (1, .032), .017), (.056, (1, .027), .020), (.057, (.85, .016), .020), (.057, (.55, .006), .015), (.056, (.2, 0), .011), (.056, (.0, .0005), .010))], tuch, dick=0, kipp=k, um=um)
    drehform(f, m, [lambda t, e=e, a=a: (rr(t) + .032 + a, z(t, .052) + .017 * vo(t) ** 1.5 + e) for e, a in ((-.0014, -.001), (0, .0014), (.0014, -.001))], gold, dick=0, kipp=k, um=um)
    # Schirm mit Eichenlaub
    M_ = Matrix.Translation(um) @ Matrix.Rotation(k, 4, 'X') @ Matrix.Translation(-um); nu, nv = 48, 8; P = []
    for j in range(nv + 1):
        for i in range(nu + 1): t = (i / nu - .5) * 2.05; v = j / nv; b = (.052 * max(0, math.cos(t * 1.5)) ** .7) * v; P.append(M_ @ Vector((math.sin(t) * (rr(t % (2 * math.pi)) + .002 + b * .55), m.y - math.cos(t) * (rr(t % (2 * math.pi)) + .002 + b), z(t, .003) - b * .62 - .10 * abs(math.sin(t)) ** 3 * b)))
    P = f.K.pose(np.array([tuple(p) for p in P])); w = nu + 1; o = netz('schirm', P, [[j * w + i, (j + 1) * w + i, (j + 1) * w + i + 1, j * w + i + 1] for j in range(nv) for i in range(nu)], None, schirm); q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = .0028; q.offset = 0; tube([Vector(p) for p in P[nv * w:]], .0019, gold)
    dg = C.evaluated_depsgraph_get(); bv = BVHTree.FromObject(o, dg)
    for i in range(15):
        c = Vector(P[5 * w + 6 + i * 2 + (i > 7) * 0 + 3]); hh = bv.find_nearest(c + Vector((0, -.004, .01))); nn = hh[1] if hh[1].z > 0 else -hh[1]; bl = kugel(.0062, gold, (.42, 1., .16)); bl.matrix_world = Matrix.Translation(hh[0] + nn * .0008) @ nn.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation((-1 if i % 2 else 1) * .7 + (i - 7) * .12, 4, 'Z')
    # Emblem
    p = lambda d, ab: f.K.pose(np.array([tuple(M_ @ Vector((0, m.y - rr(0) - ab, z(0, d)))) ]))[0]
    a_, b_ = p(.019, .006), p(.019, .1); N = Vector(b_ - a_); setze(stern(.0165, .005, gold, 8, .6), a_, N); setze(scheibe(.0082, .0035, gold), a_, N, 0, .002); setze(kugel(.0055, teal, (1, 1, .5)), a_, N, 0, .004)
    for v in (-1, 1):
        for i in range(6): t = v * (.13 + .055 * i); A = f.K.pose(np.array([tuple(M_ @ Vector((math.sin(t) * (rr(t % 6.2832) + q_), m.y - math.cos(t) * (rr(t % 6.2832) + q_), z(t, .010 + .0032 * i)))) for q_ in (.0055, .1)])); setze(kugel(.0052, gold, (.42, 1, .3)), A[0], Vector(A[1] - A[0]), v * (.9 - .1 * i))
    a_, b_ = p(.050, .022), p(.053, .1); setze(scheibe(.0068, .003, gold), a_, Vector(b_ - a_)); setze(scheibe(.004, .003, schwarz), a_, Vector(b_ - a_), 0, .001)

@figur
def pirat():
    K = Kopf('male', .3, muskel=.5, haltung=(18, 2, -3), mimik=mim(eyebrows_LR_down=.6)); f = Figur(K, haut(hauttex('middleage_caucasian_male'), (.8, .62, .52), schmutz=.5), 'brownlight', 'eyebrow012', '#120c09', gier=-12); n = K.nacken; h = Haare(f)
    rot = lack('#8f2f22', .36, .8); schw = lack('#2a2422', .42, .7); bein = lack('#c9b79a', .5, .8); stahl = metall('#8d8b88', .3, .6, .3); gummi = einfach('g', '#0c0b0b', .5); lampe = leucht('#ff6a2a', 22); jacke = leder('#2e2420', .4, .6); gurt = leder('#15100e', .4, .4)
    vis = M('visier'); fr = vis.add('LayerWeight', {'Blend': .35}).outputs['Facing']; streif = vis.math('POWER', vis.add('TexWave', {'Scale': 60., 'Vector': vis.co()}, bands_direction='Z').outputs[0], 6.)
    vis.P(Base_Color=hexc('#ff7a1e'), Roughness=.06, Metallic=.25, Coat_Weight=1., Coat_Roughness=.03, Alpha=vis.math('ADD', .55, vis.math('MULTIPLY', fr, .4)), Emission_Color=hexc('#ff5a14'), Emission_Strength=vis.math('ADD', .10, vis.math('MULTIPLY', streif, .10)))
    c = np.array([0, h.H[1] - .012, h.E[2] - .004]); RX, RY, RZ = .110, .142, .134
    def sch(a0, a1, e0, e1, ab, mat, dick=.005, nu=28, nv=14, bev=.0016, form=None):
        P = []
        for j in range(nv + 1):
            for i in range(nu + 1):
                u, v = i / nu, j / nv; A0, A1 = (a0(v), a1(v)) if callable(a0) else (a0, a1); az = math.radians(A0 + (A1 - A0) * u); E0, E1 = (q(u) if callable(q) else q for q in (e0, e1)); el = math.radians(E0 + (E1 - E0) * v)
                k = lambda x, p: math.copysign(abs(x) ** p, x); d = np.array([k(math.sin(az), .9) * k(math.cos(el), .85), -k(math.cos(az), .9) * k(math.cos(el), .85), k(math.sin(el), .92)]); q = c + d * (np.array([RX, RY, RZ]) + ab) + (form(az, el) if form else 0); P.append(q)
        w = nu + 1; o = netz('sch', K.pose(np.array(P)), [[j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i] for j in range(nv) for i in range(nu)], None, mat); m = o.modifiers.new('d', 'SOLIDIFY'); m.thickness = dick; m.offset = 1
        if bev: m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 3; m.limit_method = 'ANGLE'
        o['rand'] = list(range(w)) + [j * w + nu for j in range(1, nv + 1)] + [nv * w + i for i in range(nu - 1, -1, -1)] + [j * w for j in range(nv - 1, 0, -1)]; return o
    kinn = lambda az, el: np.array([0, -.016 * max(0, math.cos(az)) ** 3 * max(0, -math.sin(el)), 0])
    sch(-180, 180, -62, 88, -.006, schw, .003, 60, 30, 0, None) if 0 else None
    sch(74, 286, -58, 86, -.003, schw, .004, 50, 30, 0)                                                       # Schale hinten
    sch(-80, 80, 30, 86, -.003, schw, .004, 40, 16, 0)
    v1 = sch(-76, 76, lambda u: -15 - 13 * math.cos((u - .5) * 3), lambda u: 27 + 6 * math.cos((u - .5) * 3), -.004, vis.m, .002, 48, 24, 0); rahmen(v1, .0042, gummi)
    for v in (-1, 1): s_ = (4, 40) if v > 0 else (-40, -4); sch(*s_, 36, 82, .002, rot, .0045); s_ = (44, 84) if v > 0 else (-84, -44); sch(*s_, 34, 80, .002, schw); s_ = (88, 130) if v > 0 else (-130, -88); sch(*s_, 28, 78, .002, rot); s_ = (80, 128) if v > 0 else (-128, -80); sch(*s_, -44, -26, .002, rot)
    sch(-3, 3, 35, 88, .005, bein, .005, 4, 24)
    sch(-72, -30, -58, lambda u: -23 - 5 * u, .003, rot, .006, form=kinn); sch(30, 72, -58, lambda u: -28 + 5 * u, .003, rot, .006, form=kinn); sch(-27, 27, -56, -31, .008, schw, .008, form=kinn)
    pkt = lambda az, el, ab: K.pose(np.array([c + np.array([math.sin(math.radians(az)) * math.cos(math.radians(el)) * (RX + a_), -math.cos(math.radians(az)) * math.cos(math.radians(el)) * (RY + a_), math.sin(math.radians(el)) * (RZ + a_)]) + kinn(math.radians(az), math.radians(el)) for a_ in (ab, ab + .1)]))
    for i in range(5): a_, b_ = pkt(0, -35.5 - 3.6 * i, .019); setze(quader(.052 - .004 * i, .0032, .004, gummi if i % 2 else stahl, .0008), a_, Vector(b_ - a_))
    for v in (-1, 1):
        a_, b_ = pkt(v * 38, -46, .012); N = Vector(b_ - a_); setze(scheibe(.022, .020, stahl), a_, N, 0, .008); setze(scheibe(.0235, .004, schw), a_, N, 0, .004); setze(scheibe(.017, .003, gummi), a_, N, 0, .0185); [setze(scheibe(.003, .003, stahl, 6), Vector(a_) + (N.normalized() @ Vector((0, 0, 0)) if 0 else 0) * Vector((0, 0, 0)) if 0 else a_, N, 0, .020) for _ in (0,)]
        schlauch([Vector(a_) + N.normalized() * .012 + Vector((0, 0, -.016)), Vector(a_) + Vector((v * .03, -.012, -.06)), Vector((v * .085, n[1] - .115, n[2] - .10)), Vector((v * .10, n[1] - .10, n[2] - .22))], .0105, gummi, stahl)
        a_, b_ = pkt(v * 92, 4, .000); N = Vector(b_ - a_); setze(scheibe(.040, .014, schw, bev=.002), a_, N); setze(scheibe(.030, .008, rot, bev=.0015), a_, N, 0, .008); setze(scheibe(.017, .010, stahl, bev=.0015), a_, N, 0, .009); setze(scheibe(.006, .004, lampe), a_, N, 0, .0155)
        for i in range(8): t = i * math.pi / 4; o = scheibe(.0024, .002, stahl, 6); setze(o, a_, N, 0, .0125); o.matrix_world = o.matrix_world @ Matrix.Translation((.0245 * math.cos(t), .0245 * math.sin(t), 0))
        a_, b_ = pkt(v * 30, 52, .008); a2, _ = pkt(v * 16, 40, .010); setze(quader(.030, .012, .010, stahl, .002), a_ if 0 else a2, Vector(_ - a2)) if v < 0 else None
        if v < 0: setze(quader(.022, .006, .004, lampe, .001), a2, Vector(_ - a2), 0, .0055)
        for i in range(3):                                                                                       # Schwingen
            P = [pkt(v * (10 + 20 * t), 74 - 5 * i - 22 * t + 6 * t * t, .0078)[0] for t in np.linspace(0, 1, 12)]; tube([Vector(p) for p in P], .0019 - .0003 * i, bein)
    a_, b_ = pkt(-112, 30, .004); tube([Vector(a_), Vector(a_) + Vector((-.012, .02, .11))], .0016, gummi); o = kugel(.003, lampe); o.location = Vector(a_) + Vector((-.012, .02, .112))
    r = rock(f, jacke, .013, falten=.003); f.ring((0, n[1], 0), n[2] - .07, lambda t: n[2] - .015, .022, .020, gummi, nv=8, dick=.008, mx=.085); f.ring((0, n[1], 0), n[2] - .045, n[2] - .030, .034, .032, stahl, nv=3, dick=.005, mx=.08)
    y = float(K.schulter[1])
    for v in (-1, 1):
        for k in range(3): o = flicken([r], lambda u, w: (v * (.092 + .034 * k + .047 * u), y + (w - .5) * .16, 1.), 10, 16, .012 - .003 * k, .005, rot if k != 1 else schw, (0, 0, -1), .0016)
    b = flicken([r], lambda u, w: (-.085 + .17 * u, -1, n[2] - .27 + .165 * w - .03 * abs(2 * u - 1) * w), 24, 20, .004, .007, schw, bev=.002); rahmen(b, .0018, stahl, (0, -.007, 0)); falke(treffer([b], 0, n[2] - .175), rot, bein, .040)
    for v in (-1, 1): g = flicken([r, b], lambda u, w: (v * (.066 + .010 * w), -1, n[2] - .30 + .24 * u), 24, 3, .002, .003, gurt)
    buste(f, '#ff6b57', art='linien', seed=13, mz=-.045, key=17, brenn=122, warm='#ffe0c0')

@figur
def vesta():
    K = Kopf('female', .12, {'caucasian': .5, 'asian': .3, 'african': .2}, haltung=(-9, 1, 0), form={'head/head-oval': .5, 'cheek/lr-cheek-bones-incr': .4, 'neck/neck-scale-vert-incr': .9, 'eyes/lr-eye-scale-incr': .2}, mimik=mim(mouth_corner_puller=.15))
    g = M('holo'); co = g.co(); z = g.add('SeparateXYZ', {'Vector': co}).outputs[2]; lw = g.add('LayerWeight', {'Blend': .42}).outputs['Facing']
    n = K.nacken; zeil = g.math('POWER', g.math('ADD', .5, g.math('MULTIPLY', .5, g.math('SINE', g.math('MULTIPLY', z, 2300.)))), 1.6)
    ndl = g.add('NewGeometry'); tl = g.add('VectorMath', operation='DOT_PRODUCT'); g.set(tl, 0, ndl.outputs['Normal']); g.set(tl, 1, (-.55, -.62, .56)); lt = g.math('POWER', g.math('MAXIMUM', tl.outputs['Value'], .0), 1.5)
    tx = g.add('RGBToBW', {'Color': g.add('TexImage', image=bild(hauttex('young_caucasian_female2'))).outputs[0]}).outputs[0]
    st = g.math('MULTIPLY', g.math('ADD', g.math('MULTIPLY', g.math('POWER', lw, 1.7), 2.2), g.math('ADD', .05, g.math('MULTIPLY', g.math('MULTIPLY', lt, g.math('POWER', tx, 2.4)), 2.6))), g.math('ADD', .42, g.math('MULTIPLY', zeil, .75)))
    aufl = g.math('SMOOTH_MIN', 1., g.math('MAXIMUM', 0., g.math('MULTIPLY', g.math('SUBTRACT', g.math('ADD', z, g.math('MULTIPLY', g.noise(60, 4), .10)), n[2] - .115), 11.)), .1)
    em = g.add('Emission', {'Color': g.mix(g.math('MULTIPLY', st, .42), hexc('#ff8420'), hexc('#ffe2ac')), 'Strength': g.math('MULTIPLY', st, 1.15)}); tr = g.add('BsdfTransparent')
    di = g.add('MixShader'); g.set(di, 0, g.math('MULTIPLY', aufl, g.math('ADD', .96, g.math('MULTIPLY', zeil, .03)))); g.t.links.new(tr.outputs[0], di.inputs[1]); g.t.links.new(em.outputs[0], di.inputs[2]); g.t.links.new(di.outputs[0], g.out.inputs[0])
    f = Figur(K, g, 'lightblue', 'eyebrow008', '#ff8a2a', gier=6, glut='#ffd890', glutst=3., zaehne=False, wimpern='eyelashes02', unten=-1.); e = (f.augen[0] + f.augen[1]) / 2
    # nur Kopf, Hals, Schulteransatz als Anzug aus Licht
    anz = M('anz'); anz.m = g.m.copy(); f.huelle(lambda p, q: q[2] < n[2] - .012 and q[2] > n[2] - .3, .004, anz.m, glatt=12, dick=0.0002)
    for zz in (-.014, -.022, -.034): f.ring((0, n[1], 0), n[2] + zz - .002, n[2] + zz, .007, .007, leucht('#ffb865', 4), nv=1, dick=.001, bev=0)
    h = Haare(f); hs = M('hs'); z2 = hs.add('HairInfo'); i_ = z2.outputs['Intercept']; hs.P(Base_Color=(0, 0, 0, 1), Emission_Color=hs.mix(i_, hexc('#ff7a18'), hexc('#ffd48a')), Emission_Strength=hs.math('MULTIPLY', hs.math('ADD', .10, hs.math('MULTIPLY', hs.math('POWER', z2.outputs['Random'], 5.), 5.)), hs.math('SUBTRACT', 1.15, i_)))
    ma = lambda p: h.ansatz(p)
    h.kaemme(ma, lambda p, d, t, g_: np.stack([np.sign(g_[:, 0] + 1e-9) * (.2 + .5 * t), np.ones(len(g_)) * .9, .30 - 1.0 * t + 0 * g_[:, 0]], 1) + .9 * d, lambda g_: .10 + .07 * sm(h.H[2], h.H[2] + .08, g_[:, 2]), lambda t, g_: .002 + .014 * t, schritte=16, viele=30000, dicke=.00013, strae=.75, kraus=.002, mat=hs.m)
    rng = np.random.default_rng(5); pm = leucht('#ffc070', 9); fein = leucht('#ff9a3c', 3)
    for i in range(260):
        k = rng.integers(len(f.P)); p = f.P[k]
        if p[2] < n[2] - .16 or abs(p[0]) > .22: continue
        q = p + rng.normal(size=3) * .010 + np.array([0, .03 + .09 * rng.random(), .02 * rng.random()]) * (rng.random() < .8); o = quader(*(rng.uniform(.0006, .0017),) * 3, pm, 0); o.location = q
    for i, (R, dz) in enumerate(((.135, .02), (.150, .02), (.158, .02))):
        for a0 in np.arange(0, 6.28, .52 + .2 * i): tube([Vector((e.x + R * math.cos(t), e.y + .16, e.z + dz + R * math.sin(t))) for t in np.linspace(a0, a0 + .36, 24)], .0007 + .0005 * (i == 1), fein)
    for k in range(4): zz = n[2] - .10 - .028 * k; tube([Vector((.20 * math.cos(t), n[1] - .02 + .14 * math.sin(t), zz)) for t in np.linspace(0, 6.283, 90)[:-1]], .0008, fein, True)
    cam = buste(f, '#ffb060', key=0, rand=0, fuell=0, seed=31, art='linien'); C.scene.view_settings.look = 'AgX - High Contrast'

@figur
def echo():
    K = Kopf('male', .2, {'african': .4, 'asian': .3, 'caucasian': .3}, gewicht=-.8, haltung=(9, 4, 0), form={'head/head-scale-vert-incr': .9, 'head/head-triangular': .7, 'cheek/lr-cheek-bones-incr': 1., 'cheek/lr-cheek-volume-decr': 1., 'nose/nose-scale-depth-decr': .8, 'nose/nose-width3-decr': .8, 'mouth/mouth-scale-horiz-decr': .8,
        'chin/chin-width-decr': .8, 'chin/chin-height-incr': .4, 'eyes/lr-eye-scale-incr': .9, 'eyes/lr-eye-corner2-up': .9, 'neck/neck-scale-vert-incr': 1., 'neck/neck-scale-horiz-decr': .7, 'forehead/forehead-scale-vert-incr': .7, 'ears/lr-ear-scale-decr': 1.}, mimik={'mouth-compression': .4, 'eye-*-slit': .2 if BILD != 1 else .9})
    o_ = M('obsidian'); v = o_.add('TexVoronoi', {'Scale': 15., 'Vector': o_.co()}, feature='DISTANCE_TO_EDGE'); verz = o_.add('VectorMath', operation='ADD'); nn = o_.add('TexNoise', {'Scale': 26., 'Detail': 5}); o_.t.links.new(o_.co(), nn.inputs['Vector']); o_.set(verz, 0, o_.co()); sk = o_.add('VectorMath', operation='SCALE'); o_.set(sk, 0, nn.outputs[1]); o_.set(sk, 'Scale', .020); o_.set(verz, 1, sk.outputs[0]); o_.set(v, 'Vector', verz.outputs[0])
    ader = o_.ramp(v.outputs[0], (0, (1, 1, 1)), (.022, (0, 0, 0))); mask = o_.ramp(o_.noise(9, 3), (.50, (0, 0, 0)), (.62, (1, 1, 1))); ad = o_.math('MULTIPLY', ader, mask)
    o_.P(Base_Color=hexc('#10161c'), Roughness=o_.math('ADD', .08, o_.math('MULTIPLY', o_.noise(50, 6), .22)), Specular_IOR_Level=.9, Coat_Weight=.6, Emission_Color=hexc('#35f0d8'), Emission_Strength=o_.math('MULTIPLY', ad, 5.), Normal=o_.bump(o_.math('SUBTRACT', 1., ader), .5, .002))
    f = Figur(K, o_, 'ice', None, wimpern=None, glut='#7ffff0', zaehne=False, hautsub=0, unten=-1.); n = K.nacken; h = Haare(f); teal = leucht('#5ffbe6', 16); f.auge.data.materials[0] = leucht('#8ffff0', 5)
    for obj_ in (f.haut,): m = obj_.modifiers.new('d', 'DECIMATE'); m.ratio = .30; obj_.data.polygons.foreach_set('use_smooth', [False] * len(obj_.data.polygons))
    pan = f.huelle(lambda p, q: q[2] < n[2] - .02 and q[2] > n[2] - .42, .010, o_.m, glatt=10, sub=0, dick=.004); pan.data.polygons.foreach_set('use_smooth', [False] * len(pan.data.polygons)); m = pan.modifiers.new('x', 'DECIMATE'); m.ratio = .22
    rng = np.random.default_rng(14)
    def split(p, d, L, r): k = _kristall(r, L, o_.m, 5, rng.random() * 6); k.matrix_world = Matrix.Translation(Vector(p) + Vector(d) * L * .30) @ Vector(d).to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Rotation(rng.random() * 6, 4, 'Z'); return k
    kr = [i for i, q in enumerate(f.Q) if h.ansatz(np.array([q]), stirn=8)[0] > .9 and q[2] > h.H[2] - .01]
    for i in rng.choice(kr, 110, replace=False):
        d = nrm(nrm(f.Q[i] - h.H) * .75 + np.array([0, .75, .55])); A = K.pose(np.array([f.Q[i], f.Q[i] + d * .01])); d = nrm(A[1] - A[0]); l = rng.uniform(.03, .085) * (1.5 if f.Q[i][2] > h.H[2] + .06 else 1); split(A[0], d, l * 1.5, .006 + l * .075)
    sc = [i for i, q in enumerate(f.Q) if .06 < abs(q[0]) < .20 and n[2] - .10 < q[2] < n[2] - .012 and q[1] < .06]
    for i in rng.choice(sc, 64, replace=False): q = f.P[i]; d = nrm(np.array([np.sign(q[0]) * .75, .15 * rng.normal(), .75 + .3 * rng.random()])); l = rng.uniform(.03, .10); split(q, d, l * 1.3, .008 + l * .07)
    for i in range(26): t = rng.uniform(0, math.pi); R = rng.uniform(.17, .27); e = f.augen[0] * .5 + f.augen[1] * .5; split((e.x + R * math.cos(t), e.y + rng.uniform(-.03, .2), e.z - .02 + R * math.sin(t) * .9), nrm(rng.normal(size=3)), rng.uniform(.008, .034), rng.uniform(.002, .006))
    P0 = [ (0, h.E[2] + .036), (0, h.E[2] + .085)]; tube([Vector(K.pose(np.array([tuple(h.bvh.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)))[0])]))[0]) + Vector((0, -.001, 0)) for x, z in [(0, h.E[2] + .034 + .005 * i) for i in range(10)]], .0014, teal)
    buste(f, '#6ff0e0', art='dunkel', seed=17, key=34, rand=60, fuell=14, warm='#cfeaff', mz=.012, brenn=98)

F[wer]()
sc = C.scene; sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = aus
if BILD:
    from bpy_extras.object_utils import world_to_camera_view as wcv
    e = MITTE; r = ((-.062, .034), (.026, -.024)) if BILD == 1 else ((-.07, .07), (-.030, -.135)); C.view_layer.update(); c = wcv(sc, sc.camera, e); u = (wcv(sc, sc.camera, e + Vector((.05, 0, .05))) - c) * 20
    x0, x1 = (c.x - .062 * u.x, c.x + .062 * u.x) if BILD == 1 else (c.x - .072 * u.x, c.x + .072 * u.x); y0, y1 = (c.y - .026 * u.y, c.y + .026 * u.y) if BILD == 1 else (c.y - .135 * u.y, c.y - .030 * u.y)
    X0, X1, Y0, Y1 = int(x0 * W), int(x1 * W), int(y0 * H), int(y1 * H); q = sc.render; q.use_border = q.use_crop_to_border = True; q.border_min_x, q.border_max_x, q.border_min_y, q.border_max_y = X0 / W, X1 / W, Y0 / H, Y1 / H
    open(aus + '.txt', 'w').write(f'{X0} {H - Y1} {X1 - X0} {Y1 - Y0} {W} {H}')
bpy.ops.render.render(write_still=True)
if os.environ.get('BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.environ['BLEND'])
