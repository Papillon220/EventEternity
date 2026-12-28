# EventEternity - Bilder fuer Fortsetzungen, Begegnungen, Auftraege, Kampagne, Werft und Refugium (wird von szenen.py geladen)
import buehne; from buehne import *; from buehne import _o, _f32
S = {}
def szene(f): S[f.__name__] = f; return f
FD = 'C:/Windows/Fonts/'; HAND, SCHREIB, SERIF, ENG = FD + 'segoepr.ttf', FD + 'Inkfree.ttf', FD + 'georgia.ttf', FD + 'arialbd.ttf'
BILD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'img')
STEH = dict(arm_l=(10, 12, 18), arm_r=(10, 12, 18), bein_l=(3, 6, 5), bein_r=(-3, 6, 5))
def foto(datei, b, h, loc, rot, hell=1., grau=False):
    """Bild auf einer Platte"""
    m = M('foto'); im = bpy.data.images.load(os.path.join(BILD, datei), check_existing=True); t = m.add('TexImage', {'Vector': m.add('TexCoord').outputs['UV']}, image=im).outputs[0]
    if grau: t = m.mix(.75, t, (.45, .36, .24, 1), 'COLOR')
    m.P(Base_Color=t, Roughness=.7); me = bpy.data.meshes.new('foto'); me.from_pydata([(-b / 2, 0, -h / 2), (b / 2, 0, -h / 2), (b / 2, 0, h / 2), (-b / 2, 0, h / 2)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m.m); o = bpy.data.objects.new('foto', me); C.collection.objects.link(o); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; return o
def papier(b, h, mat, loc, rot, seed=1, welle=.012, n=24):
    """leicht gewelltes Blatt, liegt in der xy-Ebene"""
    g = np.random.default_rng(seed); p = g.random(4) * 6; P = [((i / n - .5) * b, (j / n - .5) * h, welle * (math.sin(i / n * 4 + p[0]) * math.cos(j / n * 3 + p[1]) + 1.6 * max(0, abs(i / n - .5) + abs(j / n - .5) - .72))) for j in range(n + 1) for i in range(n + 1)]; o = netz('blatt', P, [[j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i] for j in range(n) for i in range(n)], None, mat); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; o.modifiers.new('d', 'SOLIDIFY').thickness = .0015; return o
def jaeger(L): return [lade(n, p, r, g, sc) for n, p, r, g, sc in L]
def brocken_viele(n, seed, weit, mitte, gr, frei=1.2, col='#6f655a', col2=None):
    g = np.random.default_rng(seed); f = fels(col, col2)
    for i in range(n):
        p = V(mitte) + V(g.normal(size=3)) * V(weit); q = gr * (.3 + g.random() ** 3 * 2)
        if abs(p.x) < frei and p.y < 1: continue
        brocken(q, f, i + seed, p, sub=4 if q < .3 else 5)
def refugium(loc=(0, 0, 0), rot=(0, 0, 0), s=1., seed=3, r=2.6, schaden=0.):
    """Kairos: Asteroid mit den Bauten des Spiels"""
    e = leer(loc, rot, s); f = fels('#6a6058', '#2a2420', 1.2); g = np.random.default_rng(seed)
    def f_():
        brocken(r, f, 21, (0, 0, -r * .60), (1.25, 1, .62), 7, .22, 4); B = ['zentrale', 'reaktor', 'habitat', 'hydro', 'sensor', 'turm', 'werft', 'lager', 'labor', 'habitat', 'mine', 'turm']; P = [(0, 0)] + [(1.02 * math.cos(a), .98 * math.sin(a)) for a in np.arange(6) * TAU / 6 + .5] + [(1.9 * math.cos(a), 1.5 * math.sin(a)) for a in (.2, 2.0, 3.0, 4.0, 5.3)]
        for i, (x, y) in enumerate(P): lade('b_' + B[i], (x, y, .06 - .045 * (x * x + y * y)), (0, 0, g.random() * 360), 1.05 if i else 1.45, russ=schaden, glut=1.6)
    return alles(e, f_)
def tisch(col='#4a2a16', col2='#1e0f06', gr=(4, 2.4)): return kiste(*gr, .08, holz(col, col2, 1.2, .55), (0, .3, -.04), bev=.01)
def halle(seed=2, col='#3b4048', licht_col='#ffb060', b=9, h=3.6, y=2.8, boden='#23262b'):
    kiste(14, 10, .1, metall(boden, .32, .5), (0, .5, -.05)); return wandfeld(b, h, (0, y, h / 2 - .05), (0, 0, 0), seed, col, licht_col, .16, (11, 4))
def uhrwerk(loc, rot, s, zeit=(250, 48)):
    h = holz('#7a4120', '#34180b', 1, .25); m = messing('#d8a24e', .18); e = leer(loc, rot, s); z = einfach('ziffer', '#f1ead6', .4, Coat_Weight=.4); sw = einfach('schwarz', '#121014', .4)
    def f():
        kiste(.62, .36, .30, h, (0, 0, -1.02), bev=.02); kiste(.70, .42, .05, h, (0, 0, -1.18), bev=.015); kiste(.68, .40, .05, h, (0, 0, -.86), bev=.02); [kiste(.07, .30, 1.10, h, (x, 0, -.28), bev=.012) for x in (-.21, .21)]; kiste(.49, .03, 1.10, h, (0, .135, -.28)); kiste(.64, .37, .05, h, (0, 0, .31), bev=.02); kiste(.60, .34, .62, h, (0, .02, .64), bev=.02); kiste(.68, .40, .05, h, (0, 0, .97), bev=.02)
        for x in (-1, 1): rohr([(x * .30, -.17, .35), (x * .30, -.17, .94)], .022, m); ring(.17, .035, h, (x * .16, -.05, 1.03), (90, 0, 0), 40, 2.6, .25); ball(.035, m, (x * .28, -.05, 1.06))
        ball(.05, m, (0, -.05, 1.17), (1, 1, 1.5)); zyl(.235, .02, z, (0, -.155, .64), (90, 0, 0), 96); ring(.24, .018, m, (0, -.165, .64), (90, 0, 0)); [schrift(t, .048, sw, (.19 * math.sin(i * TAU / 13), -.168, .64 + .19 * math.cos(i * TAU / 13)), (90, 0, 0), .0008, SERIF) for i, t in enumerate(('XIII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'))]
        for a, l, r in ((zeit[0], .11, .007), (zeit[1], .165, .005)): q = math.radians(a); rohr([(-.03 * math.sin(q), -.172, .64 - .03 * math.cos(q)), (l * math.sin(q), -.172, .64 + l * math.cos(q))], r, sw)
        a = math.radians(-14); rohr([(0, -.02, .25), (.72 * math.sin(a), -.02, .25 - .72 * math.cos(a))], .007, m); zyl(.105, .03, m, (.72 * math.sin(a), -.03, .25 - .74 * math.cos(a)), (90, 0, 0), 64, bev=.01)
    return alles(e, f)

# ==================== Fortsetzungen ====================
@szene
def zeichnung():
    himmel('leer', .3, .5, grund='#0a0a0c'); wandfeld(7, 3.4, (0, .5, 0), (0, 0, 0), 9, '#6a7078', '#ffc070', .05, (5, 3)); w = einfach('blatt', '#f4efe2', .8); e = leer((.15, -.02, .03), (0, -4, 0), 1.18); g = np.random.default_rng(5)
    F = {k: einfach('kreide' + k, c, .95) for k, c in dict(r='#d8341f', b='#2a62c8', g='#e8b020', s='#22242a', o='#e8701c', n='#3a9a4a').items()}
    def st(P, k, r=.012, zu=False):
        P = [V((x + g.normal() * .004, -.022, z + g.normal() * .004)) for x, z in P]; P = P + P[:1] if zu else P; tube(P, r, F[k]).scale = (1, .35, 1)
    def fuell(x0, x1, zf, k, d=.026):
        x = x0; hoch = True; P = []
        while x < x1: a, b = zf(x); P += [(x, a), (x + d * .4, b)] if hoch else [(x, b), (x + d * .4, a)]; hoch = not hoch; x += d
        st(P, k, .008)
    def f():
        kiste(1.62, .012, 1.12, w, (0, 0, 0), bev=.002); [ (zyl(.045, .03, F['r' if i else 'b'], (x, -.015, .50), (90, 0, 0), bev=.008)) for i, x in enumerate((-.70, .70))]
        T = np.linspace(0, TAU, 40); fuell(-.42, .36, lambda x: (-.12 * math.sqrt(max(0, 1 - (x / .46) ** 2)), .15 * math.sqrt(max(0, 1 - (x / .46) ** 2))), 'g'); st([(.46 * math.cos(t), .02 + .16 * math.sin(t)) for t in T], 's', .013, True); st([(-.15, .16), (-.30, .36), (-.02, .17)], 'r', .014); st([(-.15, -.13), (-.32, -.32), (.0, -.14)], 'r', .014); [st([(x + .045 * math.cos(t), .05 + .055 * math.sin(t)) for t in T[::3]], 's', .010, True) for x in (.16, .30)]; [st([(x + .012 * math.cos(t), .045 + .014 * math.sin(t)) for t in T[::4]], 's', .013, True) for x in (.175, .315)]; st([(.10 + .24 * i / 12, -.045 - .05 * math.sin(pi * i / 12)) for i in range(13)], 'r', .012)
        for i in range(5): z = .09 - i * .045; st([(-.47, z), (-.58 - .10 * (i % 2), z + .02), (-.62 - .05 * i % .1, z - .01)], 'o', .014)
        st([(.62 + .09 * math.cos(t), .36 + .09 * math.sin(t)) for t in T[::2]], 'g', .016, True); [st([(.62 + .12 * math.cos(a), .36 + .12 * math.sin(a)), (.62 + .18 * math.cos(a), .36 + .18 * math.sin(a))], 'g', .013) for a in np.arange(9) * TAU / 9]
        for x, h, k in ((-.62, .16, 'b'), (-.44, .13, 'n'), (-.28, .09, 'r')): z = -.44; st([(x - .03, z), (x, z + h * .45), (x + .03, z)], 's', .009); st([(x, z + h * .45), (x, z + h)], k, .013); st([(x - .05, z + h * .72), (x, z + h * .85), (x + .05, z + h * .72 + .05)], k, .010); st([(x + .034 * math.cos(t), z + h + .036 + .034 * math.sin(t)) for t in T[::4]], 's', .009, True)
        for x, z in ((-.62, .30), (-.40, .42), (.05, .42), (.36, .30), (.62, -.10), (.40, -.30), (.05, -.38), (.70, -.42)): [st([(x - .025 * math.cos(a), z - .025 * math.sin(a)), (x + .025 * math.cos(a), z + .025 * math.sin(a))], 'b', .006) for a in (0, 1.05, 2.1)]
        schrift('DANKE', .13, F['b'], (.28, -.015, -.42), (90, 5, 0), .002, HAND)
    alles(e, f); flaeche((-1.8, -2.2, 1.8), (0, 0, 0), 70, .5, '#ffd8a0'); flaeche((2.4, -2, .4), (0, 0, 0), 14, .8, '#8fb8ff'); kiste(4, .6, .05, metall('#4a4d52', .4, .5), (0, -.05, -.86), bev=.01); becher((-1.15, -.2, -.835), (0, 0, 200), '#c8d0d4', 2.4); kamera((-.25, -3.95, .02), (.08, 0, -.02), 44, 3, (0, 0, 0)); return dict(spp=128)
@szene
def zoll2():
    s = himmel('terra', .8); licht(s, 8, 1.4, 5); lade('s_hellebarde', (.9, 1.6, .35), (10, -8, 205), 3.6, .12); [lade('s_hellebarde', (x, y, z), (6, -6, 205), 2.6, .12) for x, y, z in ((-2.6, 6, 1.1), (3.6, 7, 1.5))]; d = metall('#4a5058', .35, .5); kiste(3.6, 2.4, .12, d, (-1.2, -1.6, -1.04), (0, 0, 8), .03); [rohr([(-2.9 + i * .42, -.75 + .06 * i, -1), (-2.9 + i * .42, -.75 + .06 * i, -.62)], .014, d) for i in range(8)]; rohr([(-2.95, -.76, -.62), (.1, -.32, -.62)], .018, messing())
    astronaut((-1.0, -1.7, -.98), (0, 0, 22), .92, dict(arm_l=(10, 6, 10), arm_r=(62, 62, 142), bein_l=(0, 3, 2), bein_r=(0, 3, 2)), '#24304e', '#d8a840', '#d8a840'); [kiste(.09, .02, .022, messing(), (-1.0 + .16 + .0 * i, -1.7 - .19, .24 + i * .035), (0, 0, 22), .003) for i in range(3)]; flaeche((-2.5, -4, 1.5), (-1, -1.7, 0), 60, 1, '#ffe8d0'); kamera((0, -6, .1), (0, 0, .0), 40, 4, (-1, -1.7, 0))
@szene
def post2():
    himmel('leer', .3, .4, grund='#0b0906'); tisch(); w = einfach('bogen', '#f2e8d0', .85); u = einfach('umschlag', '#e2cfa4', .85); t = einfach('tinte', '#1c2a5a', .6); si = einfach('siegel', '#a81a1a', .3, Coat_Weight=.5); e = leer((-.15, -.25, .02), (0, 0, 7))
    def f():
        papier(1.02, 1.30, w, (0, 0, .0), (0, 0, 0), 4, .002); Z = ('Lieber Fremder,', 'der Brief war elf Jahre', 'unterwegs. Sie hat ihn', 'dreimal gelesen.', 'Dann hat sie gelacht.', 'Das hatten wir lange', 'nicht gehört.', '', 'Danke.'); [schrift(q, .098, t, (-.44, .52 - i * .128, .0032), (0, 0, .6 * math.sin(i)), .0004, SCHREIB, False) for i, q in enumerate(Z) if q]
    alles(e, f); k = leer((1.12, .15, .012), (0, 0, -18)); alles(k, lambda: (kiste(1.0, .66, .012, u, (0, 0, 0), bev=.003), netz('klappe', [(-.5, .33, .006), (.5, .33, .006), (0, .70, .05)], [[0, 1, 2]], None, u), zyl(.07, .016, si, (0, .62, .06), (8, 0, 0), bev=.006), kiste(.17, .20, .003, einfach('marke', '#2f7f8a', .6), (.36, .18, .008), bev=.001), ring(.10, .004, t, (.24, .16, .010)), schrift('An den Fremden', .085, t, (-.12, -.04, .008), (0, 0, 0), .0004, SCHREIB), schrift('mit dem Schiff', .085, t, (-.12, -.16, .008), (0, 0, 0), .0004, SCHREIB))); becher((-1.15, .42, 0), (0, 0, 130), '#3a5a6a', 3.4); zyl(.118, .02, einfach('kaffee', '#1c0c05', .05), (-1.15, .42, .24)); rohr([(-.95, -.85, .03), (-.35, -1.12, .03)], .018, einfach('fueller', '#101418', .15, Coat_Weight=1.)); [ball(.015, messing(), (-.35, -1.12, .03))]
    flaeche((-2.8, .6, 2.4), (0, 0, 0), 110, .5, '#ffc070'); flaeche((2.5, -1, 1.6), (.2, 0, 0), 14, 1, '#8fb0ff'); kamera((.05, -2.25, 1.75), (.10, -.06, 0), 36, 4, (0, -.1, 0)); return dict(spp=128)
@szene
def lampe():
    himmel('leer', .3, .25, grund='#04070a'); halle(4, '#3a444c', '#5fe8d8'); g = np.random.default_rng(3); h = holz('#5a4028', '#22160c', 1, .6); kiste(.95, .75, .62, h, (.1, .2, .31), (0, 0, 10), .01); [kiste(1.0, .03, .07, metall('#3a3a3c'), (.1 + .065, .2 - .38, z), (0, 0, 10), .006) for z in (.10, .52)]; me = messing(); o = obsidian(4, '#7ffbe8', 9); dreh([(.18, 0), (.17, .04), (.05, .08), (.04, .20), (.11, .26), (.12, .30)], me, (.1, .15, .62)); kristall(.13, .62, o, (.1, .15, .90), (.06, 0, 1), 6, .4, 4); ball(.09, leucht('#a8fff0', 26), (.1, .15, 1.16), (1, 1, 1.6)); punkt((.1, -.1, 1.2), 90, '#6ff4e4', .1); punkt((.1, .7, 1.3), 60, '#6ff4e4', .1)
    P = [((i / 30 - .5) * 1.5, (j / 30 - .5) * 1.1, 0) for j in range(31) for i in range(31)]; q = [V((x + .85, y - .42 + .1 * math.sin(x * 4), .03 + .05 * (1 + math.sin(x * 9 + y * 5) * math.cos(y * 8 - x * 3)) + .02 * g.random())) for x, y, _ in P]; netz('tuch', q, [[j * 31 + i, j * 31 + i + 1, (j + 1) * 31 + i + 1, (j + 1) * 31 + i] for j in range(30) for i in range(30)], None, einfach('stoffrot', '#7a1f28', .9, Sheen_Weight=.5), sub=1)
    for i in range(5): a = i * TAU / 5; ring(.42 + i * .26, .004, leucht('#7ffbe8', 3), (.1, .15, 1.16), (90 + 10 * math.sin(a), 0, 0))
    container('#3a6a8a', (-2.0, 1.5, .55), (0, 0, 10), .9); container('#b0562a', (2.4, 1.7, .55), (0, 0, -12), .9); astronaut((-.95, -.35, 0), (0, 0, 105), .92, dict(arm_l=(20, 20, 40), arm_r=(86, 10, 20), bein_l=(3, 6, 5), bein_r=(-6, 6, 8), kopf=(6, 0))); flaeche((-3, -3, 3), (0, 0, .8), 40, 1.4, '#ffd0a0'); kamera((.1, -4.4, 1.35), (0, .3, .98), 32, 3, (.1, 0, 1)); return dict(spp=160)
@szene
def uhr2():
    himmel('leer', .3, .3, grund='#060608'); halle(12, '#4a4238', '#ff9a40', boden='#2a2420'); uhrwerk((.95, 1.6, 1.36), (0, 0, -8), 1.12, (0, 0)); ti = holz('#5a3a20', '#24140a', 1, .3); kiste(2.2, 1.0, .07, ti, (-1.35, .7, .80), (0, 0, 6), .02); [kiste(.07, .07, .78, ti, (-1.35 + x, .7 + y, .39), bev=.01) for x in (-.95, .95) for y in (-.35, .35)]; [becher((x, y, .84), (0, 0, a), c, 1.4) for x, y, a, c in ((-1.8, .6, 40, '#d8d2c4'), (-1.2, .9, 160, '#8a3a2a'), (-.7, .55, 250, '#3a5a6a'))]; zyl(.16, .01, einfach('teller', '#e8e2d4', .2), (-1.5, .4, .845)); m = messing()
    for i in range(6): r = .52 + i * .30; ring(r, .005, leucht('#ffc878', 2.6 - .35 * i), (.95, 1.35, 2.05), (90, 0, 0), 96, 2.7, pi / 2 - 1.35)
    punkt((.4, .2, 2.6), 34, '#ffc890', .1); punkt((-1.4, .3, 2.6), 70, '#ffa850', .1); flaeche((-3, -2.6, 1.6), (.4, 1, 1), 40, 1, '#7fa8e0'); a = astronaut((-.05, -.9, 0), (0, 0, 158), .92, dict(arm_l=(8, 10, 14), arm_r=(14, 10, 20), bein_l=(3, 6, 5), bein_r=(-3, 6, 5), kopf=(-10, -10)), licht_=False); kamera((-.35, -4.6, 1.5), (0, .8, 1.42), 29, 3, (.6, 1.1, 1.5)); return dict(spp=160)
@szene
def schuld2():
    s = himmel('gasrot', .7); licht(s, 6, 1.6, 3); g = np.random.default_rng(6); e = leer((.35, -2.2, -.32), (16, 0, -14), 1.05); le = lack('#5a2c18', .4, .4); m = messing('#e0ac58', .18); st = einfach('futter', '#7a1420', .85, Sheen_Weight=.6); gold = metall('#f0b840', .16, .3, .25)
    def f():
        kiste(1.5, .95, .08, le, (0, 0, -.16), bev=.03); [kiste(1.5, .05, .36, le, (0, y, 0), bev=.02) for y in (-.45, .45)]; [kiste(.05, .95, .36, le, (x, 0, 0), bev=.02) for x in (-.73, .73)]; kiste(1.42, .87, .02, st, (0, 0, -.10)); q = leer((0, .47, .18), (-68, 0, 0)); alles(q, lambda: (kiste(1.5, .95, .07, le, (0, -.48, .06), bev=.03), kiste(1.40, .85, .02, st, (0, -.48, .015)), kiste(.62, .42, .008, einfach('karte', '#f4efe0', .8), (.0, -.50, .0), (0, 0, 4), .002), [schrift(t, .056, einfach('tin', '#1a1a2a', .7), (0, -.50 - (i - 1) * -.10, -.006), (180, 0, 4), .0004, HAND) for i, t in enumerate(('Nicht für das Geld.', 'Für den Morgen,', 'an dem ihr kamt.'))]))
        [kiste(.26, .11, .06, gold, (-.54 + (i % 5) * .27, -.28 + (i // 5 % 5) * .14, -.06 + (i // 25) * .065), (0, 0, g.normal() * 3), .012) for i in range(38)]; [zyl(.05, .012, m, (g.normal() * .3, -.1 + g.normal() * .16, .08 + g.random() * .1), (g.normal() * 40, g.normal() * 40, 0), 32, bev=.002) for i in range(40)]
    alles(e, f); 
    for i in range(26): p = V((g.normal() * 1.4, -2.2 + g.normal() * .6, .1 + g.normal() * .5)); zyl(.045, .010, m, p, tuple(g.random(3) * 360), 32, bev=.002)
    lade('s_grille', (-1.5, 1.4, .55), (6, -6, -24), 2.4, .15); flaeche((-1.5, -5, 1.8), (.2, -2, 0), 70, .8, '#ffe0b8'); kamera((0, -6, .35), (0, -1.4, .0), 42, 3.2, (.2, -2.4, 0))

# ==================== Begegnungen ====================
@szene
def pirat1():
    s = himmel('halden', .6); licht(s, 8, 1, 6, '#ffd8b0'); f = fels('#7f7364', '#2c2620'); brocken(1.7, f, 8, (-2.7, 1.0, -.3), (1, .8, .9)); brocken(.7, f, 9, (2.9, -.6, -1.0)); brocken_viele(26, 3, (3.5, 5, 1.4), (0, 6, 0), .22); jaeger([('s_korsar', (.15, -1.0, .15), (8, -6, 232), 2.7, .35), ('s_falk', (1.9, 1.6, .75), (-10, 4, 225), 1.7, .4), ('s_sperling', (-1.1, .4, .85), (14, 0, 240), 1.1, .4)]); truemmer(60, (0, -1, 0), (2.6, 1.5, 1), .03); kamera((0, -6.8, -.15), (0, 0, 0), 42, 5, (0, -1.4, 0))
@szene
def pirat2():
    s = himmel('glut', .7); licht(s, 6, .9, 7, '#ffc090'); d = metall('#3a3634', .45, .7); kiste(4.4, 1.6, .16, d, (0, -1.0, -.98), (0, 0, 0), .04); [kiste(.05, 1.6, .02, lack('#8a2018', .5, .9), (-2 + i * .5, -1.0, -.892)) for i in range(9)]
    astronaut((0, -1.3, -.9), (0, 0, 8), .92, dict(arm_l=(12, 40, 78), arm_r=(24, 30, 10), bein_l=(2, 12, 4), bein_r=(-2, 12, 4)), '#3a302c', '#c8281a', '#ff5a28', True); m = rohr([(.72, -1.35, -.9), (.72, -1.35, 1.12)], .02, metall('#6a6660')); P = []
    for j in range(17):
        for i in range(31): u, v = i / 30, j / 16; P.append((.72 + u * 1.5, -1.35 + .16 * math.sin(u * 7 + v) * u, .02 + v * .82 + .06 * math.sin(u * 5) * u))
    netz('fahne', P, [[j * 31 + i, j * 31 + i + 1, (j + 1) * 31 + i + 1, (j + 1) * 31 + i] for j in range(16) for i in range(30)], None, einfach('fahne', '#16100f', .85, Sheen_Weight=.4)); we = einfach('zeichen', '#9a1c12', .8)
    o = lambda x, z: V((.72 + x, -1.35 + .16 * math.sin(x / 1.5 * 7 + (z - .02) / .82) * x / 1.5 - .012, z + .06 * math.sin(x / 1.5 * 5) * x / 1.5)); [rohr([o(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t) for t in np.linspace(0, 1, 14)], .017, we) for x0, z0, x1, z1 in ((.36, .62, .70, .30), (.70, .30, 1.04, .62), (.50, .72, .70, .52), (.70, .52, .90, .72))]
    jaeger([('s_korsar', (-2.3, 2.2, .35), (6, -4, -40), 2.9, .3), ('s_rochen', (2.5, 3.4, -.35), (-10, 4, 215), 2.4, .3), ('s_falk', (-.6, 5, 1.2), (0, 0, 250), 2, .4)]); funkeln(140, (0, 0, 0), (2.4, 1, 1), .005, '#ff8a40', 7); kamera((-.15, -5.4, -.2), (.25, 0, .10), 38, 3.5, (.1, -1.3, .2))
@szene
def pirat3():
    s = himmel('gift', .4); licht(s, 2.6, .5, 7, '#c8ffb0'); lade('s_rochen', (.2, -.4, .1), (4, 6, 246), 3.4, .1, ton='#8a8a90'); lade('s_rochen', (-2.4, 2.4, .8), (0, -10, 262), 2.4, .1, ton='#707078'); lade('s_rochen', (2.8, 3.2, -.5), (0, 12, 232), 2.4, .1, ton='#707078'); [punkt(p, 7, '#ff3a18', .05) for p in ((.1, -2.2, .35), (-2.4, 1.2, .9))]; dunst(.022, (14, 9, 6), (.5, .8, .45), .4, (0, 2, 0), .5); kamera((0, -6.6, -.3), (0, 0, .05), 42, 5, (0, -1.2, 0)); return dict(spp=160)
@szene
def pirat4():
    s = himmel('wueste', .65); licht(s, 8, 1.2, 4); lade('s_dromedar', (1.35, .5, -.2), (14, -8, 20), 2.5, .06); lade('s_korsar', (-1.8, -.3, .55), (-4, 10, -14), 2.4, .3); d = metall('#8a8278', .35, .5); g = np.random.default_rng(2)
    for y, z in ((-.2, .1), (.05, -.12), (-.4, .3)):
        A, B = V((-.85, -.55 + y, .38 + z * .3)), V((.75, .0 + y, -.05 + z)); P = [A.lerp(B, t) + V((0, 0, -.12 * math.sin(pi * t))) for t in np.linspace(0, 1, 60)]; [rohr([P[i], P[i + 1]], .016 if i % 2 else .010, d) for i in range(59)]; k = kristall(.045, .2, d, B, (1, .2, -.1), 4, .7); [rohr([B, B + V((-.10, c * .10, a * .10))], .014, d) for a in (-1, 1) for c in (-.4, .4)]; schar([(B + V(g.normal(size=3)) * .09, .005 + .008 * g.random()) for _ in range(40)], leucht('#ffb050', 30), 1)
    lade('s_falk', (.2, 3.6, 1.2), (0, 0, -120), 1.9, .4); truemmer(60, (.6, -.4, 0), (1.6, .8, .7), .03); kamera((0, -6.6, .15), (0, 0, .05), 42, 5, (0, -.4, 0))
@szene
def pirat5():
    s = himmel('lava', .6); licht(s, 7, 1, 4, '#ffd0a8'); jaeger([('s_sperling', (.5, -1.6, .02), (10, -6, 208), 1.7, .3)]); r = lack('#c03a24', .5, .9); d = metall('#4a4644', .5, .7); lade('o_scherbe', (3.2, 9, .6), (0, 20, 30), 4.2); [container(c, p, a, .30) for c, p, a in (('#b0562a', (-1.9, -.8, -.5), (20, 30, 10)), ('#46684a', (-2.3, .4, .3), (60, 10, 50)))]; brocken_viele(20, 5, (3.4, 5, 1.4), (0, 6, 0), .2); kamera((0, -6, -.05), (.05, 0, .05), 46, 4, (.4, -1.8, 0))
@szene
def pirat6():
    s = himmel('nebel', .6); licht(s, 6, 1, 5); g = np.random.default_rng(11); L = []
    for i in range(11): a = i / 10; x = -2.7 + 5.4 * a; jaeger([(('s_falk', 's_sperling', 's_mantis', 's_korsar')[i % 4], (x, 1.8 - 2.6 * math.sin(a * pi) * -.3 + g.normal() * .3, .85 * math.cos(i * 2.2)), (g.normal() * 8, g.normal() * 8, 255 + 30 * (.5 - a)), (1.25, 1.0, 1.2, 1.6)[i % 4], .35)])
    lade('s_korsar', (0, -.6, -.1), (0, 0, 252), 1.9, .3); truemmer(50, (0, -1, 0), (2.4, 1, .8), .03); kamera((0, -6.6, -.1), (0, 0, 0), 40, 6, (0, -.8, 0))
@szene
def ith1():
    s = himmel('lochnah', .6, .7); licht(s, 4, .6, 6, '#cfe8ff'); g = np.random.default_rng(4)
    for i in range(16): p = V((g.normal() * 2.1, -.4 + i * .55, g.normal() * .85)); lade('s_splitter', p, (g.normal() * 25, g.normal() * 20, 255 + g.normal() * 14), 1.5 if i < 3 else 1.1, 0, glut=1.8)
    punkt((-.6, -2, .4), 40, '#6ff4e4', .2); kamera((0, -6.4, 0), (0, 0, 0), 42, 5, (0, -.6, 0))
@szene
def ith2():
    s = himmel('teal', .5); licht(s, 2.6, .4, 5, '#a8e8ff'); lade('s_chorist', (0, -.6, .0), (0, 0, 268), 3.0, 0, glut=1.8); [lade('s_chorist', (x, 2.6, .2), (0, 0, 268 + x * 3), 2.6, 0, glut=1.6) for x in (-2.6, 2.6)]; [ring(.55 + .42 * i, .006, leucht('#7ffbe8', 3.4 - .55 * i), (0, -1.0 + .3 * i, 0), (90, 0, 0)) for i in range(5)]; punkt((0, -2.6, .2), 40, '#7ffbe8', .2); dunst(.012, (16, 10, 7), (.4, .9, .9), .3, (0, 3, 0)); kamera((0, -6.6, -.1), (0, 0, 0), 40, 5, (0, -1.4, 0)); return dict(spp=160)
@szene
def ith3():
    s = himmel('vesper', .5); licht(s, 3.4, .5, 6, '#b8d8ff'); lade('s_waechter', (.7, 2.4, .25), (4, 6, 236), 5.4, 0, glut=1.7); lade('s_sperling', (-1.6, -2.0, -.55), (8, -10, 30), .85, .3); punkt((-.3, -1.2, .2), 110, '#6ff4e4', .3); g = np.random.default_rng(8); ob = obsidian(4, sc=6); [kristall(.02 + .05 * g.random(), .1 + .35 * g.random(), ob, (g.normal() * 2.4, -1 + g.normal() * 1.3, g.normal()), g.normal(size=3), 5, .3, i) for i in range(30)]; kamera((0, -6.8, -.25), (0, 0, .1), 40, 6, (0, -.6, 0))
@szene
def ith4():
    s = himmel('leer', .5); licht(s, 1.6, .3, 5, '#a8c8ff'); g = np.random.default_rng(14)
    for i in range(26): a = i / 26 * TAU * 2; r = 1.0 + .06 * i; lade('s_splitter', (r * math.cos(a) * 1.5, 1.2 + .1 * i, r * math.sin(a) * .62), (0, math.degrees(-a), 270), .8, 0, glut=2.2)
    ball(.10, leucht('#a8fff0', 30), (0, 2.5, 0)); punkt((0, 2.2, 0), 260, '#6ff4e4', .3); lade('s_falk', (-.05, -2.7, -.62), (0, 0, 88), 1.0, .18); kamera((0, -6.4, .0), (0, 0, 0), 38, 5, (0, .4, 0))
def patr(hi, L, ort=None, h=None, key=8, sp=None):
    s = himmel(hi, .7); licht(s, key, 1.3, 5); jaeger(L)
    if ort: lade(*ort)
    if sp: strahl(sp[0], sp[1], sp[2], .05, '#dfeaff', 1.1, .75, 1.4)
    lade('s_dromedar' if hi != 'wueste' else 's_falk', (-1.75, -2.0, -.70), (4, 4, 26), .95, .2); kamera((0, -6.8, 0), (0, 0, .05), 42, 6, (.2, -.6, 0))
@szene
def patr_konkordat(): patr('terra', [('s_phalanx', (.9, .4, .25), (6, -6, 200), 3.6, .15), ('s_hellebarde', (-.9, 1.6, .75), (-8, 0, 214), 2.2, .3), ('s_hellebarde', (2.7, 2.2, -.45), (10, 0, 196), 2.2, .3)], None, sp=((-.55, -.2, .15), (-1, -.95, -.42), 2.6))
@szene
def patr_meridian(): patr('meridian', [('s_mantis', (.5, -.6, .1), (10, -8, 214), 2.6, .3), ('s_mantis', (2.2, 1.4, .7), (-12, 0, 208), 2.1, .3), ('s_mantis', (-1.1, 1.8, .8), (14, 6, 222), 2.0, .3)], ('o_meridian_st', (3.6, 14, 1.2), (0, 0, 30), 6))
@szene
def patr_tharsis(): patr('sand', [('s_ornis', (.5, -.4, .1), (16, -10, 210), 2.9, .25), ('s_ornis', (2.4, 2.0, .7), (-14, 4, 204), 2.2, .25), ('s_sandlaeufer', (-1.4, 4.2, .55), (0, 0, 214), 3.2, .15)])
@szene
def patr_freibund(): patr('eis', [('s_falk', (.7, -.4, .1), (10, -6, 210), 2.4, .3), ('s_einsiedler', (2.0, 2.0, .6), (-6, 0, 205), 2.8, .15), ('s_sperling', (-1.0, 1.2, .75), (16, 0, 220), 1.4, .3)], ('o_brack_st', (-3.6, 15, 1.6), (0, 0, 20), 5))
@szene
def patr_gilde(): patr('omphalos', [('s_astrolabium', (.6, .0, .15), (8, -6, 208), 3.4, .15), ('s_mantis', (-1.3, 2.2, .75), (10, 0, 214), 1.9, .3), ('s_mantis', (2.9, 2.4, -.4), (-10, 0, 200), 1.9, .3)])
@szene
def zoll_a():
    himmel('leer', .3, .35, grund='#07080a'); halle(6, '#46505c', '#8fc8ff', boden='#2a2e34'); container('#3a6a8a', (-1.6, 1.2, 1.55), (0, 0, 9), .9, 'EE-14', True); container('#46684a', (-1.7, 1.2, .55), (0, 0, 12), .92); container('#b0562a', (1.8, 1.5, .55), (0, 0, -8), .92); container('#8a8f94', (1.7, 1.5, 1.55), (0, 0, -3), .9)
    a = astronaut((.25, -.4, 0), (0, 0, 6), .98, dict(arm_l=(10, 6, 10), arm_r=(62, 62, 142), bein_l=(2, 8, 4), bein_r=(-2, 8, 4)), '#2c3a5c', '#d8b040', '#c8d8e8'); gu = einfach('gummi', '#6fd0e8', .25, Coat_Weight=.6)
    [punkt(p, 130, '#dfeaff', .15) for p in ((-1.4, -.4, 2.9), (1.3, -.3, 2.9))]; kiste(.72, .5, .78, metall('#4a5058', .4, .5), (-1.0, -.75, .39), (0, 0, 10), .03); kiste(.34, .24, .02, einfach('brett', '#6a4a2c', .6), (-1.0, -.78, .80), (0, 0, -8), .004); kiste(.28, .20, .004, einfach('zettel', '#f2eee2', .8), (-1.0, -.78, .813), (0, 0, -8), .001); [kiste(.18, .004, .002, einfach('lin', '#40444a', .8), (-1.0, -.72 - i * .028, .817), (0, 0, -8), 0) for i in range(5)]; dreh([(.035, 0), (.035, .02), (.012, .04), (.012, .08), (.022, .10), (0, .115)], einfach('stempel', '#7a1f18', .3, Coat_Weight=.6), (-.74, -.72, .78)); flaeche((-2.4, -3.4, 2.2), (0, 0, 1), 170, 1.2, '#ffe8d0'); kamera((.0, -3.9, 1.4), (0, .4, 1.06), 32, 3, (.2, -.6, 1.1)); return dict(spp=128)
@szene
def zoll_b():
    himmel('leer', .3, .22, grund='#050608'); halle(8, '#3a4048', '#ff5a30', boden='#24262a'); [container(c, p, a, .92, t) for c, p, a, t in (('#46684a', (-1.9, 1.3, .55), (0, 0, 8), None), ('#c09a3a', (.75, 1.2, .55), (0, 0, -6), 'VERSIEGELT'), ('#6a3a7a', (-1.7, 1.4, 1.55), (0, 0, 4), None), ('#8a8f94', (3.1, 1.6, .55), (0, 0, 10), None))]; w = lack('#d8dce0', .3, .4); d = metall('#2c2f34', .4, .5); e = leer((-.35, -.75, 1.42), (8, 0, -34), .92)
    def f(): ball(.24, w, (0, 0, 0), (1.25, 1, .72)); ring(.27, .03, lack('#e8b020', .4, .8), (0, 0, 0)); zyl(.10, .10, d, (.27, 0, -.02), (0, 90, 0)); ball(.065, leucht('#ff3018', 26), (.32, 0, -.02)); [(rohr([(0, y * .22, .04), (0, y * .46, .12)], .02, d), ring(.15, .018, d, (0, y * .56, .13), (0, 0, 0)), zyl(.14, .008, glas('#cfd8e0', .1, 1.05), (0, y * .56, .13))) for y in (-1, 1)]; schrift('ZOLL', .10, einfach('sch', '#1a1c20', .6), (0, -.243, .02), (90, 0, 0), .002, ENG)
    alles(e, f); r = leucht('#ff3a20', 7); P, n = [], 18; A = V((-.10, -.62, 1.40)); 
    for i in range(n): B = V((-.35 + i * .13, .66, .14 + .80 * (i % 2 == 0) * 0 + .05)); rohr([A, V((-.35 + i * .13, .68, .10))], .0014, r); rohr([A, V((-.35 + i * .13, .68, 1.02))], .0014, r)
    rohr([(-.38, .66, .52), (1.88, .56, .52)], .007, leucht('#ff3a20', 26)); punkt((.7, .1, .55), 26, '#ff4020', .1); punkt((-1.2, .2, 3.0), 90, '#cfdcff', .2); punkt((1.8, -.4, 3.0), 60, '#cfdcff', .2); astronaut((1.95, -.55, 0), (0, 0, -52), .95, dict(arm_l=(30, 20, 88), arm_r=(20, 20, 95), bein_l=(2, 8, 4), bein_r=(-2, 8, 4))); kamera((.1, -4.1, 1.25), (.2, .4, .98), 31, 3.4, (.1, 0, .9)); return dict(spp=160)
@szene
def zoll_c():
    himmel('leer', .3, .4, grund='#0a0908'); tisch('#6a4a2c', '#2a180c', (5, 2.2)); w = einfach('akte', '#efe8d6', .85); g = np.random.default_rng(5); wandfeld(8, 3, (0, 2.6, 1.2), (0, 0, 0), 3, '#4a4a44', '#ffc070', .08, (8, 3))
    for x, y, n in ((-1.35, .55, 62), (-.72, .72, 90), (1.25, .7, 74), (1.75, .35, 38)): [kiste(.46, .60, .0085, w if i % 9 else einfach('mappe', ('#a8683a', '#5a7a6a', '#8a3a34')[i // 9 % 3], .7), (x + g.normal() * .012, y + g.normal() * .012, .005 + i * .0092), (0, 0, g.normal() * 4), .001) for i in range(n)]
    e = leer((.12, -.28, .006), (0, 0, -4)); sw = einfach('druck', '#22242a', .8); ro = einfach('rot', '#b8281c', .6)
    def f(): kiste(.92, 1.16, .004, w, bev=.001); schrift('FORMULAR 27-B', .075, sw, (0, .48, .004), (0, 0, 0), .0004, ENG); [kiste(.78, .004, .001, sw, (0, .36 - i * .075, .0035), bev=0) for i in range(10)]; [schrift(t, .044, sw, (-.38, .385 - i * .15, .004), (0, 0, 0), .0004, ENG, False) for i, t in enumerate(('Name des Schiffes', 'Grund der Reise', 'Ladung', 'Zuletzt gesehen in', 'Nächste Angehörige'))]; q = leer((.12, -.34, .006), (0, 0, 14)); alles(q, lambda: ([kiste(a, b, .001, ro, p, bev=0) for a, b, p in ((.56, .012, (0, .085, 0)), (.56, .012, (0, -.085, 0)), (.012, .17, (-.275, 0, 0)), (.012, .17, (.275, 0, 0)))], schrift('GEPRÜFT', .115, ro, (0, 0, 0), (0, 0, 0), .0005, ENG)))
    alles(e, f); dreh([(.15, 0), (.15, .05), (.045, .10), (.045, .24), (.085, .30), (.07, .37), (0, .39)], einfach('stempel', '#6a1a14', .25, Coat_Weight=.7), (.86, -.42, .0)); zyl(.18, .05, metall('#30343a'), (1.32, -.55, .025)); zyl(.15, .02, ro, (1.32, -.55, .055)); becher((-.75, -.5, 0), (0, 0, 150), '#e8e2d4', 3.0); m = messing(); rohr([(-.4, .9, 0), (-.4, .9, .75), (-.25, .65, 1.0), (-.1, .4, .98)], .016, m); dreh([(.03, .12), (.10, .08), (.19, 0)], lack('#1f5a40', .25, .2), (-.02, .28, .90), (-24, 0, 0)); punkt((0, .22, .86), 34, '#ffc070', .05); flaeche((2.6, -2.4, 2.2), (.3, 0, .1), 34, 1, '#a8c0ff'); kamera((.12, -2.65, 1.55), (.16, .1, .18), 32, 3.4, (.1, -.2, 0)); return dict(spp=128)

# ==================== Auftraege, Gefechte ====================
@szene
def m_kopf():
    himmel('leer', .3, .5, grund='#0c0a08'); wandfeld(7, 3.4, (0, .5, 0), (0, 0, 0), 21, '#5a4438', '#ff8a40', .05, (5, 3)); w = einfach('steck', '#d8c39a', .9); sw = einfach('druck', '#241a14', .8); e = leer((0, -.05, 0), (0, 3, 0)); g = np.random.default_rng(4)
    def f(): kiste(1.16, .010, 1.56, w, bev=.002); schrift('GESUCHT', .24, sw, (0, -.008, .60), (90, 0, 0), .0008, SERIF); foto('pirat.jpg', .86, .68, (0, -.008, .10), (0, 0, 0), grau=True); [kiste(a, .004, b, sw, p, bev=0) for a, b, p in ((.90, .012, (0, -.008, .45)), (.90, .012, (0, -.008, -.25)), (.012, .70, (-.44, -.008, .10)), (.012, .70, (.44, -.008, .10)))]; schrift('TOT GENÜGT', .12, sw, (0, -.008, -.40), (90, 0, 0), .0008, SERIF); schrift('Belohnung: erheblich', .068, sw, (0, -.008, -.56), (90, 0, 0), .0006, SERIF); [zyl(.022, .03, metall('#8a8a8c'), (x, -.01, z), (90, 0, 0)) for x in (-.53, .53) for z in (-.73, .73)]
    alles(e, f)
    for x, z, k, t in ((-1.05, .25, 9, 'SCHMUGGEL'), (1.10, .15, -7, 'FLUCHT')): q = leer((x, .0, z), (0, k, 0), .72); alles(q, lambda: (kiste(1.0, .010, 1.4, einfach('alt', '#b8a27c', .9), bev=.002), schrift('GESUCHT', .20, sw, (0, -.008, .54), (90, 0, 0), .0008, SERIF), kiste(.74, .004, .62, einfach('graubild', '#4a4038', .9), (0, -.008, .08), bev=0), schrift(t, .10, sw, (0, -.008, -.40), (90, 0, 0), .0006, SERIF)))
    for x, z in ((.38, .62), (-.30, -.10), (.86, -.42), (-.92, .58)): zyl(.026, .06, einfach('loch', '#050404', .9), (x, -.05, z), (90, 0, 0), 20); ring(.030, .008, metall('#a89a88', .3, .5), (x, -.068, z), (90, 0, 0), 24)
    flaeche((-1.6, -2, 1.7), (0, 0, 0), 60, .4, '#ffc890'); flaeche((2.2, -1.6, -.6), (0, 0, 0), 14, .6, '#ff7a40'); kamera((-.35, -4.0, -.05), (0, 0, .0), 42, 3, (0, 0, .1)); return dict(spp=128)
@szene
def m_esk():
    s = himmel('gasblau', .75); licht(s, 8, 1.4, 4); lade('s_frachter', (.5, .8, .05), (6, -4, 24), 4.6, .2); lade('s_falk', (-1.7, -1.4, -.55), (8, -8, 22), 1.2, .3); lade('s_falk', (.9, -2.0, .55), (-8, -4, 24), 1.0, .3); lade('s_frachter', (4.4, 7, 1.1), (0, 0, 24), 4.6, .2); lade('s_hellebarde', (-2.6, 4, 1.0), (0, 0, 24), 1.8, .3); kamera((0, -6.8, .1), (0, 0, 0), 42, 6, (0, -.8, 0))
@szene
def m_berg():
    s = himmel('nebel', .7); licht(s, 7, 1, 5); bruch('s_karawane', (.6, 1.8, .2), (20, -14, 200), 4.4, ((.35,), (.7,)), .6, seed=9); lade('s_einsiedler', (-1.8, -.6, .35), (6, 6, -14), 1.9, .08); d = metall('#a89a80', .35, .5); rohr([V((-.95 + .22 * i, -.8 + .02 * i, .30 - .05 * i - .05 * math.sin(i * .8))) for i in range(7)], .012, d); o = leer((.52, -1.0, -.08), (20, 30, 10), .34); alles(o, lambda: (kiste(.8, .5, .5, lack('#e0581a', .4, .8), bev=.05), [kiste(.05, .54, .54, d, (x, 0, 0), bev=.02) for x in (-.25, .25)], ball(.07, leucht('#ff3018', 50), (0, -.2, .28)))); truemmer(200, (.4, 0, 0), (2.4, 1.4, .9), .045); strahl((-1.2, -1.0, .35), (1.8, -.05, -.45), 2.6, .05, '#fff0d8', 1.0, .5, 1.4); kamera((0, -6.6, .1), (0, 0, 0), 42, 5, (0, -.9, 0))
@szene
def m_ith():
    s = himmel('vesper', .6); licht(s, 3.2, .5, 5, '#b8d8ff'); o = obsidian(4, sc=2.6); g = np.random.default_rng(3); [kristall(.12 + .10 * g.random(), .9 + .7 * g.random(), o, (.55 + 1.05 * math.cos(a), .6, 1.05 * math.sin(a)), (math.cos(a), g.normal() * .3, math.sin(a)), 5, .4, i) for i, a in enumerate(np.arange(14) * TAU / 14)]; ball(.22, leucht('#b8fff4', 16), (.55, .6, 0)); punkt((.55, -.4, 0), 120, '#6ff4e4', .2); [ring(.36 + .16 * i, .005, leucht('#7ffbe8', 5 - .5 * i), (.55, .5 - .35 * i, 0), (90, 0, 0)) for i in range(7)]; lade('s_albatros', (-1.7, -1.6, -.35), (8, -6, 30), 1.3, .12); kamera((0, -6.6, .1), (0, 0, 0), 42, 5, (0, -.6, 0))
@szene
def raid_k():
    s = himmel('halden', .65); licht(s, 8, 1.3, 4); refugium((.3, 2.0, -.95), (14, 0, 20), .9); jaeger([('s_korsar', (-1.5, -1.6, .35), (10, 14, 40), 1.7, .4), ('s_falk', (.6, -2.2, .72), (-14, 10, 70), 1.0, .4), ('s_falk', (2.2, -.8, .7), (12, 8, 120), 1.2, .4), ('s_sperling', (-.4, .6, 1.25), (0, 10, 60), .9, .4)]); g = np.random.default_rng(3); r = leucht('#ffb040', 30); [rohr([p, p + V((.9, 2.6, -.9)).normalized() * .4], .006, r) for p in [V((-.9 + g.normal() * .4, -.8 + g.normal() * .6, .1 + g.normal() * .3)) for _ in range(22)]]; feuer(.20, (1.0, 1.2, -.55), 3, 9); punkt((1.0, .8, -.4), 30, '#ff8a30', .1); kamera((0, -6.6, .5), (0, 0, .02), 40, 6, (0, 0, 0))
@szene
def raid_i():
    s = himmel('leer', .7); licht(s, 4, .8, 4, '#c8d8ff'); refugium((.2, 2.0, -.95), (14, 0, 60), .9, schaden=.5); g = np.random.default_rng(3); [lade('s_splitter', (g.normal() * 1.9, -1 + g.random() * 3, .75 + g.normal() * .32), (g.normal() * 20, 24, 60 + g.normal() * 40), .8, 0, glut=1.9) for i in range(9)]; lade('s_chorist', (-1.5, -1.6, .55), (0, 14, 42), 1.7, 0, glut=1.8); [(feuer(.12 + .10 * g.random(), p, i, 9), punkt(V(p) + V((0, -.5, .2)), 24, '#ff8a30', .1)) for i, p in enumerate(((.9, 1.2, -.5), (-.5, 1.4, -.5), (1.7, 1.9, -.7)))]; c = leucht('#7ffbe8', 26); [rohr([a, b], .008, c) for a, b in (((-1.0, -1.2, .35), (.3, 1.4, -.5)), ((1.4, .2, .8), (1.0, 1.4, -.5)))]; punkt((-.6, -1.6, .3), 30, '#6ff4e4', .2); kamera((0, -6.6, .5), (0, 0, .02), 40, 6, (0, 0, 0))
@szene
def sieg():
    s = himmel('halden', .75); licht(s, 9, 1.4, 6, '#ffe0b8'); lade('s_falk', (-.5, -1.2, .1), (10, -10, 32), 2.5, .25, russ=.15); bruch('s_korsar', (2.2, 2.6, -.2), (30, 20, 120), 3.0, ((.45,),), .8, 30, seed=3); bruch('s_falk', (-2.8, 4, .9), (50, 10, 60), 2.0, ((.5,),), .8, 30, seed=5); feuer(.42, (2.0, 2.2, .1), 4, 8); punkt((1.8, 1.4, .2), 60, '#ff8a30', .2); truemmer(260, (.8, 1, 0), (2.6, 1.6, 1), .045); funkeln(200, (1, 1, 0), (2.2, 1.4, .9), .006, '#ffa040', 12); kamera((0, -6.8, 0), (0, 0, .05), 42, 5, (-.4, -1.4, 0))
@szene
def flucht():
    s = himmel('blau', .35); licht(s, 6, 1, 4); g = np.random.default_rng(3); L = leucht('#a8d0ff', 9); L2 = leucht('#ffffff', 16)
    for i in range(420): a = g.random() * TAU; r = 1.1 + g.random() ** .6 * 3.4; y = g.uniform(-3, 14); l = .3 + 2.4 * g.random(); rohr([(r * math.cos(a), y, r * math.sin(a) * .8), (r * math.cos(a) * 1.0, y + l, r * math.sin(a) * .8)], .004 + .006 * g.random(), L if i % 3 else L2)
    lade('s_falk', (.05, -1.6, -.12), (0, 0, 82), 2.1, .5, russ=.2); ball(.5, leucht('#cfe4ff', 5), (.2, 16, .3)); punkt((.2, 2, .6), 200, '#a8c8ff', .5); [rohr([(x, -4.6, z), (x * .5, 1.5, z * .5)], .010, leucht('#ff5a28', 24)) for x, z in ((-1.4, .5), (1.6, -.35), (1.0, .62))]; kamera((0, -6.6, .45), (.05, 0, .02), 34, 5, (0, -1.6, 0))
@szene
def verlust():
    s = himmel('glut', .4); licht(s, 4, .7, 4, '#ffc0a0'); bruch('s_falk', (1.3, .8, .15), (24, 30, 200), 3.2, ((.4,), (.68,)), .8, 26, seed=6, russ=.9); g = np.random.default_rng(3); e = leer((-1.25, -1.9, -.15), (20, 0, 24), .42); w = lack('#e8d8c0', .4, .8); o = lack('#d8551a', .4, .8); d = metall('#3a3c40')
    alles(e, lambda: (dreh([(0, -.95), (.4, -.9), (.62, -.6), (.66, .3), (.4, .85), (.18, 1.0), (0, 1.02)], w), ring(.66, .05, o, (0, 0, -.1)), ring(.60, .05, o, (0, 0, .42)), zyl(.20, .10, d, (0, -.62, .1), (80, 0, 0)), zyl(.15, .12, leucht('#ffc880', 3), (0, -.63, .1), (80, 0, 0)), ball(.06, leucht('#ff3018', 60), (0, 0, 1.08)))); punkt((-1.2, -2.4, .4), 4, '#ff4020', .05); truemmer(300, (.6, 1, 0), (2.6, 1.6, 1), .05); funkeln(120, (1.2, .6, 0), (1.6, 1, .7), .005, '#ff8a40', 8); kamera((0, -6.6, .05), (0, 0, 0), 42, 5, (-.6, -1.4, 0))
@szene
def k_thule():
    s = himmel('lochfern', .7); licht(s, 6, 1.1, 5); lade('o_thule_w', (1.2, 3.4, .1), (16, -8, 30), 5.0, russ=.3); lade('s_sperling', (-1.5, -1.8, -.1), (12, -8, -28), 1.7, .2, ton='#d8a888'); truemmer(260, (0, .6, 0), (2.8, 2, 1.1), .05); strahl((-1.0, -2.0, -.15), (1.6, 2.6, .2), 3.4, .04, '#ffe8c8', .9, .5, 1.4); kamera((0, -6.8, 0), (0, 0, 0), 42, 5, (-.3, -1.2, 0))
@szene
def k_solvang():
    s = himmel('vesper', .75); licht(s, 6, 1.3, 5); lade('s_albatros', (.7, .2, .1), (10, -8, 24), 3.6, .15); jaeger([('s_sperling', (-2.0, -1.5, -.35), (14, 0, 26), 1.1, .5), ('s_sperling', (-2.4, .8, .85), (-14, 0, 14), 1.1, .5)]); r = leucht('#ffb040', 40); [rohr([V((-1.4, -1.2, -.25)) + V((1.7, 1.1, .3)) * t, V((-1.4, -1.2, -.25)) + V((1.7, 1.1, .3)) * (t + .1)], .009, r) for t in (.1, .35, .6)]; brocken_viele(22, 7, (3.6, 5, 1.4), (0, 6, 0), .2); feuer(.10, (.4, -.35, .15), 3, 9); kamera((0, -6.8, .1), (0, 0, 0), 42, 6, (0, -.8, 0))
@szene
def k_kairos():
    s = himmel('halden', .7); licht(s, 8, 1.2, 5); refugium((1.0, 3.4, -1.15), (12, 0, 40), 1.0, schaden=.6); lade('s_falk', (-1.3, -1.5, .2), (12, 8, -34), 1.9, .3, ton='#e0a080'); lade('s_sperling', (1.9, -.6, .8), (-14, 0, 205), 1.1, .4); brocken_viele(16, 9, (3.6, 4, 1.3), (0, 6, .4), .2); kamera((0, -6.8, .3), (0, 0, .05), 42, 5, (-.2, -1.3, 0))
@szene
def k_ocker():
    s = himmel('sand', .85, 1.1); licht(s, 6, 1.6, 3, '#ffd8a0'); lade('s_sandlaeufer', (.4, .6, -.15), (6, -4, 24), 2.9, .15); [lade('s_splitter', p, r, 1.1, 0, glut=2.) for p, r in (((-1.5, -1.6, .65), (10, 30, -30)), ((1.9, -1.2, .8), (-10, 40, 210)), ((-.3, 2.4, 1.3), (0, 40, 240)))]; dunst(.075, (16, 10, 7), (1., .62, .30), .4, (0, 3, 0), .4); punkt((-1.2, -2, .7), 14, '#6ff4e4', .1); funkeln(500, (0, 0, 0), (2.6, 2, 1.1), .006, '#ffc070', 2.5); kamera((0, -6.8, .1), (0, 0, 0), 42, 6, (0, -.8, 0)); return dict(spp=192)
@szene
def k_keno():
    s = himmel('ithwelt', .7); licht(s, 6, 1, 5); lade('o_keno_r', (1.3, 5, .1), (6, 10, 20), 6.2, glut=1.5); [lade('s_splitter', p, r, 1.2, 0, glut=1.9) for p, r in (((.2, -1.4, .45), (10, 0, 232)), ((1.6, -.6, -.45), (-14, 0, 220)))]; lade('s_chorist', (-.5, 1.4, .1), (0, 0, 236), 2.0, 0, glut=1.8); lade('s_falk', (-2.0, -2.2, -.6), (6, -4, 34), 1.0, .2); punkt((.4, -2.4, .2), 30, '#6ff4e4', .2); kamera((0, -6.8, 0), (0, 0, 0), 42, 6, (0, -.8, 0))
@szene
def k_nadir():
    s = himmel('gift', .65); licht(s, 6, 1, 5, '#ffe0b0'); lade('o_nadir_st', (1.4, 4.4, .2), (6, 0, 30), 6.4); jaeger([('s_korsar', (-1.0, -1.0, .15), (8, 8, -30), 2.4, .3), ('s_falk', (1.0, -1.6, -.55), (-8, 0, 215), 1.2, .3), ('s_sperling', (2.2, -.4, .6), (10, 0, 205), 1.1, .3)]); truemmer(160, (0, 0, 0), (2.8, 2, 1.1), .045, einfach('knochen', '#c8bca4', .8)); kamera((0, -6.8, 0), (0, 0, 0), 42, 5, (0, -1.3, 0))
@szene
def k_bastion():
    s = himmel('terra', .75); licht(s, 8, 1.3, 5); lade('o_castellan_st', (2.0, 9, .6), (6, 0, 20), 7); lade('s_phalanx', (.2, .2, .2), (4, -4, 214), 3.6, .15, glut=1.8); jaeger([('s_hellebarde', (-1.9, .8, .75), (8, 0, 222), 1.9, .3), ('s_hellebarde', (2.3, -.6, -.45), (-8, 0, 206), 1.9, .3)]); [punkt(p, 16, '#6ff0e0', .05) for p in ((-.5, -1.4, .4), (-2.1, -.4, .8), (1.9, -1.8, -.4))]; kamera((0, -6.8, -.1), (0, 0, .05), 42, 6, (0, -1, 0))
@szene
def k_kathedrale():
    s = himmel('terra', .7); licht(s, 4, .7, 5, '#c8d8ff'); lade('s_kathedrale', (.4, 3.4, .35), (10, 0, 240), 5.6, 0, glut=1.8); jaeger([('s_hellebarde', (-2.1, -1.6, -.55), (6, -8, 40), 1.1, .4), ('s_phalanx', (2.0, -1.4, -.75), (0, 6, 120), 1.6, .25)]); [lade('s_splitter', p, r, .7, 0, glut=1.9) for p, r in (((-1.6, .4, .9), (0, 20, 240)), ((2.4, .6, .7), (0, -20, 220)), ((.6, -1.6, -.2), (30, 0, 230)))]; punkt((.2, -.2, .3), 220, '#6ff4e4', .4); kamera((0, -6.8, -.15), (0, 0, .1), 40, 6, (0, 0, 0))
@szene
def k_schwelle():
    s = himmel('lochnah', .8); licht(s, 6, .8, 6, '#ffd8b0'); lade('s_kathedrale', (.5, 5, .4), (6, 0, 258), 5.0, 0, glut=1.8); [lade('s_waechter', p, r, 2.2, 0, glut=1.8) for p, r in (((-2.4, 4, .5), (0, 0, 250)), ((3.4, 4, .3), (0, 0, 240)))]; jaeger([('s_aeonenklinge', (-.1, -1.8, -.45), (4, -6, 70), 1.8, .3), ('s_hellebarde', (-1.8, -1.2, -.75), (0, 0, 66), 1.1, .3), ('s_ornis', (1.5, -1.0, -.65), (0, 0, 84), 1.3, .25), ('s_korsar', (2.5, -.6, -.95), (0, 0, 88), 1.3, .3), ('s_phalanx', (-2.7, -.2, -.75), (0, 0, 58), 1.6, .2)]); kamera((0, -6.8, .1), (0, 0, .02), 40, 6, (0, -1, 0))
# Kampagnenentscheidungen
@szene
def w_varga():
    himmel('leer', .3, .35, grund='#07090c'); halle(14, '#3c4654', '#8fc0ff'); kiste(2.6, 1.2, .08, metall('#5a626c', .3, .4), (0, .3, .84), bev=.02); [kiste(.10, .9, .8, metall('#3a4048'), (x, .3, .4), bev=.01) for x in (-1.1, 1.1)]; o = obsidian(4.5, '#7ffbe8', 7); d = metall('#8a9098', .25, .4); [kiste(.9, .56, .06, d, (0, .2, z), bev=.02) for z in (.92, 1.46)]; [kiste(.06, .06, .54, d, (x * .42, .2 + y * .25, 1.19), bev=.01) for x in (-1, 1) for y in (-1, 1)]; kiste(.78, .44, .48, glas('#dff4ff', .0, 1.08), (0, .2, 1.19), bev=.01); kristall(.09, .40, o, (-.04, .2, 1.0), (.16, 0, 1), 5, .4, 3); punkt((0, -.1, 1.2), 16, '#6ff4e4', .05); punkt((0, .5, 1.3), 24, '#6ff4e4', .08)
    astronaut((-1.55, .35, 0), (0, 0, 72), .98, dict(arm_l=(28, 14, 40), arm_r=(30, 6, 96), bein_l=(2, 6, 4), bein_r=(-2, 6, 4)), '#24365e', '#c8ccd4', '#c8d8f0'); astronaut((1.55, .15, 0), (0, 0, -78), .98, dict(arm_l=(60, 8, 30), arm_r=(20, 14, 30), bein_l=(2, 6, 4), bein_r=(-2, 6, 4))); punkt((0, .2, 3.0), 300, '#dfe8ff', .3, 100, (0, .3, .8)); flaeche((-2.6, -3, 2), (0, 0, 1), 200, 1, '#ffd8b0'); flaeche((2.8, -2.6, 2.4), (.6, .2, 1), 120, 1, '#bfd8ff'); kamera((0, -3.9, 1.5), (0, .4, 1.16), 31, 3, (0, .1, 1.2)); return dict(spp=160)
@szene
def w_krail():
    s = himmel('halden', .65); licht(s, 7, 1, 6); e = lade('s_falk', (.55, .4, .1), (34, 24, 200), 3.0, 0, ton='#e0a080', russ=.6); feuer(.13, (1.35, .0, .2), 3, 8); punkt((1.2, -.6, .3), 22, '#ff8a30', .1); d = metall('#2e3238', .3, .4); [(rohr([(x, -4.9, z), (x * .62, -3.0, z * .60)], .10, d), rohr([(x * .66, -3.1, z * .62), (x * .60, -2.9, z * .58)], .125, d), ring(.10, .012, leucht('#ff8a3a', 10), (x * .598, -2.89, z * .578), (90, 0, 0))) for x, z in ((-1.35, -.62), (1.35, -.62))]; g = np.random.default_rng(4); funkeln(160, (1.6, .1, .4), (.4, .3, .25), .006, '#ff9a40', 14); truemmer(140, (.4, .2, 0), (2.2, 1.4, .9), .04); refugium((-3.4, 9, .6), (10, 0, 10), 1.1); kamera((0, -6.6, .1), (0, 0, 0), 40, 4, (.4, 0, 0))
@szene
def w_thron():
    s = himmel('wueste', .8, .9); st = fels('#a8743e', '#5a3416', .7, .9); kiste(16, 18, .3, st, (0, 4, -.15)); g = np.random.default_rng(3); m = messing('#d8a040', .2); [(zyl(.42, 7, st, (x * 3.3, y, 3.4), seg=10), zyl(.55, .4, st, (x * 3.3, y, .2), seg=10)) for x in (-1, 1) for y in (-1, 2.2, 5.4)]; [kiste(4.6 - i * .9, 3.4 - i * .7, .24, st, (0, 5.2 + i * .2, .12 + i * .24), bev=.03) for i in range(4)]; b = holz('#3a1c10', '#160a05', .8, .25); kiste(1.3, .9, .5, b, (0, 5.6, 1.2), bev=.04); kiste(1.3, .18, 2.8, b, (0, 6.1, 2.4), bev=.05); [kiste(.18, .9, .5, b, (x, 5.6, 1.65), bev=.04) for x in (-.62, .62)]; ring(1.05, .07, m, (0, 6.0, 3.9), (90, 0, 0)); [rohr([(1.12 * math.cos(a), 6.0, 3.9 + 1.12 * math.sin(a)), (1.5 * math.cos(a), 6.0, 3.9 + 1.5 * math.sin(a))], .035, m) for a in np.arange(16) * TAU / 16]
    kiste(1.5, 9, .02, einfach('laeufer', '#7a1c1c', .9, Sheen_Weight=.6), (0, 1, .01)); [(zyl(.30, .7, m, (x * 1.7, 3.1, .35), r2=.42), feuer(.24, (x * 1.7, 3.1, .86), 5, 6, sc=(1, 1, 1.4)), punkt((x * 1.6, 2.8, 1.3), 90, '#ff9a40', .15)) for x in (-1, 1)]; a = astronaut((.85, 4.0, .26), (0, 0, -12), 1.0, STEH, '#8a4a1c', '#e8b040', '#f0b040'); astronaut((-1.15, -.6, 0), (0, 0, 196), .98, dict(arm_l=(8, 10, 12), arm_r=(8, 10, 12), bein_l=(3, 5, 4), bein_r=(-3, 5, 4), kopf=(-8, 0))); licht(s, 7, 1.4, 3, '#ffd8a0'); dunst(.012, (14, 18, 9), (1, .75, .45), .5, (0, 4, 4)); kamera((-.5, -4.6, 1.3), (.1, 2, 1.62), 30, 4, (0, .6, 1.2)); return dict(spp=192)
@szene
def w_hafen():
    s = himmel('gift', .55); licht(s, 4, .8, 4, '#ffd0a0'); d = metall('#3a3632', .45, .8); r = lack('#6a3a24', .5, 1.); kiste(9, 1.8, .16, d, (0, -.2, -1.02), (0, 0, 0), .03); [kiste(.10, 1.8, .03, r, (-4 + i * .5, -.2, -.93)) for i in range(17)]; bo = einfach('knochen', '#b8ab92', .7); [rohr([V((x + .9 * math.sin(t) * .2, 1.8, -1.5 + 0)) + V((0, .5 * math.sin(t * 1.0), 3.3 * math.sin(t))) if False else V((x, 3.0 - 2.6 * math.cos(t), -1.4 + 3.0 * math.sin(t))) for t in np.linspace(0, pi * .92, 30)], .10, bo) for x in (-3, -1.5, 0, 1.5, 3)]; lade('s_korsar', (-1.7, 1.8, .15), (0, 0, -20), 2.5, 0); lade('s_falk', (1.9, 2.1, .2), (0, 0, 200), 2.0, 0)
    for x, c, k, z in ((-1.0, '#3a302c', 18, 0), (-.45, '#4a3a2a', 4, 0), (.2, '#2c2a2c', -10, 0)): astronaut((x, -.1 + .2 * abs(x), -.94), (0, 0, k), .72, dict(arm_l=(12, 34, 80), arm_r=(20, 20, 60), bein_l=(2, 10, 4), bein_r=(-2, 10, 4)), c, '#c8281a', '#ff6a30')
    astronaut((.95, -1.35, -.94), (0, 0, 158), .72, STEH); [ (rohr([(x, .75, -.94), (x, .75, .1)], .02, d), ball(.05, leucht('#ff9a40', 40), (x, .72, .12)), punkt((x, .5, .2), 14, '#ff9a40', .05)) for x in (-2.2, -.7, .8, 2.3)]; zyl(.18, .38, r, (1.9, -.5, -.75)); feuer(.13, (1.9, -.5, -.50), 4, 8, sc=(1, 1, 1.5)); punkt((1.8, -.8, -.3), 14, '#ff8a30', .05); kamera((.1, -5.0, -.15), (0, 0, -.08), 36, 4, (0, -.4, -.2)); return dict(spp=160)
@szene
def w_tor():
    s = himmel('lochnah', .95); licht(s, 3, .5, 6, '#ffd8b0'); lade('o_saum_r', (0, 4, .1), (0, 0, 4), 5.4, glut=1.7); lade('s_aeonenklinge', (0, -2.2, -.72), (0, 0, 88), 1.1, .2); funkeln(500, (0, 3, 0), (2.4, 1.4, 1.1), .008, '#ffc878', 7); punkt((0, 1.5, 0), 160, '#6ff4e4', .5); kamera((0, -6.8, .0), (0, 0, 0), 38, 6, (0, 1, 0))
@szene
def ende_siegel():
    s = himmel('lochfern', .8); licht(s, 4, .8, 5, '#c8d8ff'); g = np.random.default_rng(3); st = einfach('staub', '#c89a4a', .6, Emission_Color=hexc('#ffb860'), Emission_Strength=.8); schar([(V((1.1 + r * math.cos(a), 4 + g.normal() * .15 + r * math.sin(a) * .5, r * math.sin(a) * .92)), .003 + .012 * g.random() ** 4) for a, r in zip(g.random(26000) * TAU, 1.80 + np.abs(g.normal(size=26000)) * .24)], st, 1); ball(1.62, einfach('schwarz', '#000000', 1., Specular_IOR_Level=0.), (1.1, 4, 0)); astronaut((-1.45, -1.6, -.98), (0, 0, 206), .78, dict(arm_l=(8, 8, 12), arm_r=(8, 8, 12), bein_l=(2, 5, 4), bein_r=(-2, 5, 4), kopf=(-4, 0))); brocken(1.5, fels('#4a4640', '#1a1816'), 6, (-1.8, -1.2, -1.95), (1.5, 1, .68), 6, .3, 3); flaeche((-3, -4, 2), (-1.4, -1.6, 0), 24, .8, '#8fb8ff'); kamera((0, -6.6, .05), (0, 0, .02), 40, 5, (-1, -.8, 0))
@szene
def ende_teilen():
    s = himmel('gruen', .85); licht(s, 6, 1.5, 4, '#ffe0b8'); f = fels('#5a4a36', '#241a10', 2); brocken(3.0, f, 9, (.2, 1.0, -3.0), (1.5, 1, .70), 7, .12, 1); o = obsidian(2.4, '#8ffbe8', 5); g = np.random.default_rng(4); baum((.35, .2, -.98), (0, 0, 20), 1.9, holz('#2a2a30', '#101014', 2, .5), laub('#3fb0a0'), leucht('#a8fff0', 1.4), 4, 5, 8, .035); punkt((.35, -.2, .6), 14, '#8ffbe8', .3); gr = laub('#4f8a40'); P, F = [], []
    for i in range(5200): x, y = g.uniform(-3.4, 3.8), g.uniform(-2.2, 1.6); z = -.96 - .07 * ((x - .2) ** 2 / 2.2 + (y - .6) ** 2) * .55; h = .04 + .08 * g.random(); n = len(P); P += [(x - .007, y, z - .12), (x + .007, y, z - .12), (x + g.normal() * .03, y + g.normal() * .03, z + h)]; F.append([n, n + 1, n + 2])
    netz('gras', P, F, None, gr); astronaut((-1.0, -.7, -1.06), (0, 0, 118), .72, dict(arm_l=(50, 10, 20), arm_r=(20, 10, 30), bein_l=(2, 6, 4), bein_r=(-2, 6, 4), kopf=(-6, 0))); e = leer((1.65, -.3, -1.05), (0, 0, 0)); alles(e, lambda: (kristall(.17, 1.35, o, (0, 0, 0), (-.06, 0, 1), 5, .5, 3), kristall(.05, .62, o, (-.12, -.04, .82), (-.9, 0, -.25), 4, .6, 4), kristall(.05, .55, o, (.12, -.04, .80), (.5, 0, -.8), 4, .6, 5), ball(.05, leucht('#a8fff0', 26), (-.06, -.12, 1.08)))); punkt((1.4, -.9, .1), 4, '#8ffbe8', .05); lade('o_aurelia_st', (-2.9, 11, 1.9), (0, 0, 20), 3.4); kamera((0, -5.6, -.25), (.1, 0, .02), 38, 4, (0, -.3, 0)); return dict(spp=128)
@szene
def ende_macht():
    s = himmel('lochnah', .95); licht(s, 2.4, .4, 7, '#ffd0a0'); lade('o_saum_r', (0, 7, .1), (0, 0, 4), 6.4, glut=2.); astronaut((0, -2.2, -1.12), (0, 0, 180), .98, dict(arm_l=(20, 74, 10), arm_r=(20, 74, 10), bein_l=(2, 8, 4), bein_r=(-2, 8, 4), kopf=(-12, 0)), '#3a3a42', '#6ff0e0', licht_=False); [rohr([V((x * .72, -2.2, .28)) + V((x * .25 * i, .5 * i, .10 * math.sin(i * 1.1 + k) + .06 * i)) for i in range(9)], .006, leucht('#7ffbe8', 16)) for x in (-1, 1) for k in range(4)]; [punkt((x * .9, -2.6, .3), 8, '#6ff4e4', .1) for x in (-1, 1)]; o = obsidian(3, sc=2.4); kiste(4.4, 2.2, .3, o, (0, -1.6, -1.27), bev=.05); g = np.random.default_rng(5); funkeln(260, (0, -1, .1), (1.8, 1.2, .8), .006, '#ffc878', 7); kamera((0, -6.2, -.35), (0, 0, .06), 38, 5, (0, -2, 0)); return dict(spp=128)
@szene
def abbruch():
    himmel('leer', .3, .4, grund='#0a0807'); tisch(); w = einfach('bogen', '#efe6d0', .85); sw = einfach('druck', '#22201e', .8); ro = einfach('rot', '#b8281c', .6); g = np.random.default_rng(6)
    def blatt(x0, x1, rot, loc):
        e = leer(loc, (0, 0, rot))
        def f():
            n = 40; rand = lambda t, k: .018 * math.sin(t * 40 + k) + .012 * math.sin(t * 97 + k * 2); P = []
            for i in range(n + 1): y = -.62 + 1.24 * i / n; P += [(x0 + (rand(i / n, 1) if x0 > -.4 else 0), y, 0), (x1 + (rand(i / n, 1) if x1 < .4 else 0), y, .0)]
            netz('halb', P, [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(n)], None, w).modifiers.new('d', 'SOLIDIFY').thickness = .002; [kiste((x1 - x0) * .78 * (1 if i % 4 != 3 else .5), .012, .001, sw, ((x0 + x1) / 2, .30 - i * .075, .003), bev=0) for i in range(10)]; schrift('AUF' if x0 < -.4 else 'TRAG', .15, sw, (x1 - .17 if x0 < -.4 else x0 + .25, .46, .003), (0, 0, 0), .0004, ENG)
        alles(e, f); return e
    blatt(-.48, 0, 9, (-.30, -.15, .012)); blatt(0, .48, -11, (.34, -.22, .012)); q = leer((.66, -.62, .020), (0, 0, 9)); alles(q, lambda: ([kiste(a, b, .001, ro, p, bev=0) for a, b, p in ((.86, .014, (0, .10, 0)), (.86, .014, (0, -.10, 0)), (.014, .21, (-.425, 0, 0)), (.014, .21, (.425, 0, 0)))], schrift('STORNIERT', .145, ro, (0, 0, 0), (0, 0, 0), .0005, ENG))); None; becher((-1.25, .45, 0), (0, 0, 130), '#8a3a2a', 3.4); zyl(.118, .02, einfach('kaffee', '#1c0c05', .05), (-1.25, .45, .24)); [ring(.13, .004, einfach('fleck', '#3a1c0c', .3), (-.95 + i * .3, -.7 + i * .06, .001)) for i in range(2)]; rohr([(1.15, .3, .03), (1.5, -.3, .03)], .02, einfach('stift', '#1a3a6a', .2, Coat_Weight=1.)); flaeche((-2.8, .6, 2.4), (0, 0, 0), 110, .5, '#ffc070'); flaeche((2.5, -1, 1.6), (.2, 0, 0), 14, 1, '#8fb0ff'); kamera((.05, -2.25, 1.75), (.05, -.10, 0), 36, 4, (0, -.2, 0)); return dict(spp=128)

# ==================== Werft (Kauf, Verkauf) und Refugium (Abriss) ====================
RUMPF = dict(sperling=3.0, grille=3.3, dromedar=2.9, falk=3.3, mantis=3.4, sandlaeufer=2.8, korsar=3.5, ornis=3.5, hellebarde=3.6, albatros=3.6, karawane=4.0, astrolabium=3.5, phalanx=3.9, leviathan=4.2, exzellenz=3.8, aeonenklinge=3.6, rochen=3.5, einsiedler=3.3, meduse=3.4, ammonit=2.8)
def werft(n, gr):
    def f():
        k = sorted(RUMPF).index(n); C1, C2 = [('#ffc890', '#6fa8ff'), ('#dfe8ff', '#ff9a50'), ('#ffe0b0', '#6fd8d0')][k % 3]; himmel('leer', .3, .45, grund='#0a0c10'); kiste(18, 14, .1, metall('#2c3036', .22, .5), (0, 2, -1.45)); wandfeld(16, 6, (0, 5.2, 1.2), (0, 0, 0), 30 + k, ('#3a4450', '#4a4238', '#38463f')[k % 3], C1, .3, (13, 5)); d = metall('#5a5f66', .35, .5); [kiste(.16, .3, 6.4, d, (x, 4.6, 1.4), bev=.02) for x in (-5.4, -2.7, 2.7, 5.4)]; ring(2.3, .03, leucht(C1, 2.6), (0, .2, -1.385)); ring(2.5, .012, leucht(C2, 2.4), (0, .2, -1.39)); [kiste(.9, .09, .012, einfach('warn%d' % (i % 2), ('#e8b020', '#1a1a1c')[i % 2], .6), (-4.2 + i * .9, -1.75, -1.395), (0, 0, 24), .002) for i in range(10)]
        lade('s_' + n, (0, .2, .02), (0, -2, 212), gr, 0, glut=1.3); A, B = C1, C2; flaeche((-3.4, -2.6, 3.0), (0, .2, 0), 330, 1.6, A); flaeche((3.8, 1.8, 2.4), (0, .2, .1), 300, 1.4, B); flaeche((0, 1, 4.0), (0, .2, 0), 200, 3, '#ffffff'); flaeche((.6, -5.5, -.4), (0, .2, 0), 46, 2, '#dfe4f0'); [punkt((x, 3.6, 2.7), 60, C1, .2) for x in (-3.6, 0, 3.6)]; kamera((-.3, -6.3, .75), (0, .2, -.06), 42, 7, (0, -.6, 0))
    return f
for n_, g_ in RUMPF.items(): S['schiff_' + n_] = werft(n_, g_)
def bauplatz(n):
    def f():
        s = himmel('halden', .7); licht(s, 8, 1.4, 3); f_ = fels('#6a6058', '#2a2420', 1.2); brocken(4.4, f_, 21, (0, 1.6, -3.72), (1.5, 1.2, .72), 7, .13, 3); g = np.random.default_rng(len(n)); lade('b_' + n, (.35, .0, -.62), (0, 0, 24), 2.0, glut=1.6); N = [b for b in ('habitat', 'lager', 'turm', 'hydro', 'sensor') if b != n]; [lade('b_' + N[i], p, (0, 0, 40 * i), 1.5, glut=1.6) for i, p in enumerate(((-2.6, 2.4, -1.12), (2.8, 2.5, -1.18), (.9, 4.2, -1.2)))]; m = lack('#e8b020', .4, .9); d = metall('#4a4c50', .4, .6); e = leer((-1.35, -.9, -.78), (0, 0, -24), .62)
        alles(e, lambda: ([kiste(.9, .16, .20, d, (0, y, .10), bev=.05) for y in (-.24, .24)], kiste(.70, .40, .26, m, (-.04, 0, .33), bev=.04), kiste(.28, .30, .26, glas('#cfe4f0', .02, 1.1), (.10, 0, .56), bev=.03), kiste(.32, .34, .03, m, (.10, 0, .70), bev=.01), rohr([(-.18, 0, .46), (.05, .0, 1.02), (.62, 0, 1.12)], .045, m), rohr([(.62, 0, 1.12), (.92, 0, .74)], .035, m), rohr([(.92, 0, .74), (.92, 0, .52)], .012, d), ball(.13, d, (.92, 0, .42)), ball(.03, leucht('#ff9a20', 60), (.02, 0, .74)))); punkt((-1.2, -1.2, -.1), 4, '#ff9a20', .05); [zyl(.05, .13, lack('#e8601c', .5, .6), (x, y, -.72), r2=.012) for x, y in ((-.7, -1.35), (-.1, -1.5), (.5, -1.55), (1.1, -1.45), (1.6, -1.1))]; kamera((0, -5.6, .55), (.05, .2, -.02), 40, 5, (.1, -.5, -.2))
    return f
for n_ in ('zentrale', 'reaktor', 'habitat', 'hydro', 'eismine', 'mine', 'schmelze', 'fabrik', 'lager', 'dock', 'labor', 'sensor', 'turm', 'werft', 'sammler', 'resonator'): S['bau_' + n_] = bauplatz(n_)
