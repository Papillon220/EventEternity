# EventEternity - Ereignisbilder. Aufruf: EE_DATEN=<daten> blender -b --factory-startup -P szenen.py -- <ausgabe> <name ...|alle>
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import buehne; from buehne import *; from buehne import _o, _f32
S = {}
def szene(f): S[f.__name__] = f; return f

FD = 'C:/Windows/Fonts/'; HAND, SCHREIB, SERIF, ENG = FD + 'segoepr.ttf', FD + 'Inkfree.ttf', FD + 'georgia.ttf', FD + 'arialbd.ttf'

# ==================== Wracks ====================
@szene
def wrack1():
    s = himmel('eis', .55); licht(s, 9, 1.6, 3); bruch('s_leviathan', (.35, 0, .12), (8, -10, 28), 4.1, ((.42,), (.7,)), .5, seed=4); truemmer(130, (0, 0, 0), (2.4, 1.2, .9), .04); o = einfach('orange', '#e87a1c', .45, Subsurface_Weight=.2, Subsurface_Scale=.02); r = rnd
    for i in range(46): q = ball(.034, o, (r.normal() * .9 - .5, -2.2 + r.normal() * .9, -.35 + r.normal() * .35))
    for x in (-.5, .3, 1.1): kugel(.02, leucht('#ff2a14', 60)).location = (x, -.75, .55)
    astronaut((-1.45, -2.9, -.42), (14, 20, 70), .30, dict(arm_l=(80, 20, 20), arm_r=(50, 50, 40), bein_l=(30, 10, 50), bein_r=(5, 12, 40))); kamera((0, -7, .2), (0, 0, 0), 44, 5, (0, -1, 0))
@szene
def wrack2():
    s = himmel('glut', .6); licht(s, 8, 1.2, 4, (1, .85, .7)); g = [('s_hellebarde', (-1.5, -.6, .1), (20, 14, 30), 2.6, 3), ('s_korsar', (1.5, -1.2, -.35), (-30, 10, 200), 1.9, 4), ('s_phalanx', (.6, 2.6, .75), (10, -12, 150), 3.4, 5), ('s_ornis', (3.1, 2.2, -.4), (60, 0, 80), 2.2, 6), ('s_falk', (-3.1, 2.4, -.9), (-40, 20, 10), 1.9, 7), ('s_mantis', (-.2, 4.5, -.9), (30, 40, 20), 2.2, 8), ('s_sperling', (4.6, 5, 1.6), (90, 0, 20), 1.8, 9)]
    for n, l, r, m, k in g: bruch(n, l, r, m, ((.3 + .1 * (k % 4),),), .6, 22, seed=k)
    truemmer(320, (0, 1, 0), (3.2, 2, 1.1), .05); kamera((0, -7.5, .3), (0, 0, 0), 40, 6, (0, -.8, 0))
@szene
def kapsel():
    s = himmel('blau', .5); licht(s, 5, .8, 3); e = leer((.15, 0, 0), (14, 64, 12)); w = lack('#c9ccc8', .35, .5); d = metall('#33363c', .4, .5); c = '#8fe4ff'
    def f():
        dreh([(.0, -1.08), (.30, -1.06), (.44, -.94), (.47, -.8), (.47, -.62), (.40, -.60)], w); dreh([(.0, 1.08), (.30, 1.06), (.44, .94), (.47, .8), (.47, .62), (.40, .60)], w)
        P = [(.46 * math.cos(t), .46 * math.sin(t), z) for z in (-.66, .66) for t in np.linspace(-.35, pi + .35, 40)]; q = netz('wanne', P, [[i, i + 1, i + 41, i + 40] for i in range(39)], None, w); q.modifiers.new('d', 'SOLIDIFY').thickness = .05
        P = [(.44 * math.cos(t), .44 * math.sin(t), z) for z in (-.63, .63) for t in np.linspace(pi + .35, TAU - .35, 40)]; q = netz('deckel', P, [[i, i + 1, i + 41, i + 40] for i in range(39)], None, None); q.modifiers.new('d', 'SOLIDIFY').thickness = .012
        m = M('frost'); n = m.noise(5, 11, .7); zz = m.add('SeparateXYZ', {'Vector': m.co()}).outputs[2]; m.P(Base_Color=(.86, .95, 1, 1), Transmission_Weight=1., IOR=1.12, Roughness=m.math('MULTIPLY', m.ramp(m.math('ADD', n, m.math('MULTIPLY', m.math('ABSOLUTE', zz), .45)), (.55, (0, 0, 0)), (.86, (1, 1, 1))), .55)); q.data.materials.append(m.m)
        for z in (-.64, -.22, .22, .64): ring(.46, .022, d, (0, 0, z))
        for t in (pi + .33, TAU - .33): rohr([(.46 * math.cos(t), .46 * math.sin(t), -.64), (.46 * math.cos(t), .46 * math.sin(t), .64)], .02, d)
        for z in (-.60, .60): ring(.36, .014, leucht(c, 9), (0, 0, z))
        kiste(.5, .12, 1.15, einfach('polster', '#2c3a4a', .8), (0, .28, 0), bev=.05); kiste(.26, .04, .12, d, (0, -.45, -.80)); 
        schrift('STABIL', .062, leucht('#7dffb0', 7), (0, -.476, -.80), (90, 0, 0), .001, ENG)
    alles(e, f); a = astronaut((0, 0, 0), (0, 0, 0), .62, dict(arm_l=(16, 8, 30), arm_r=(16, 8, 30), bein_l=(0, 3, 4), bein_r=(0, 3, 4)), visier=None, licht_=False); a.parent = e; a.location = (0, .13, -.60)
    q = leer((0, 0, 0)); q.parent = e; l = punkt((0, -.22, .45), 7, c, .1); l.parent = e; l = punkt((0, -.22, -.35), 5, c, .1); l.parent = e
    z = kiste(.44, .004, .17, einfach('klebeband', '#e8dfc4', .7), (.0, -.479, .80), (0, 3, 0), .001); z.parent = e
    for i, t in enumerate(('Bitte erst nach', 'dem Krieg wecken')): o = schrift(t, .050, einfach('filz', '#15151c', .8), (0, -.4825, .832 - i * .064), (90, 3, 0), .0003, HAND); o.parent = e
    funkeln(160, (0, -.3, 0), (1.5, .7, .6), .0035, '#cfeeff', 3); kamera((-.35, -4.3, .1), (.1, 0, 0), 50, 3.2, (.1, -.45, 0))
@szene
def ladung():
    s = himmel('meridian', .7); licht(s, 8, 1.4, 3); F = ['#b0562a', '#3a6a8a', '#8a8f94', '#c09a3a', '#6a3a7a', '#46684a']; g = np.random.default_rng(12); container('#6a3a7a', (-1.05, -.9, .15), (16, -12, 24), .74, 'MERIDIAN'); q = container('#c09a3a', (1.35, -.4, -.35), (-24, 14, 52), .72, None, True); astronaut((.35, -2.0, -.75), (6, 10, 210), .42, dict(arm_l=(60, 20, 30), arm_r=(20, 40, 30), bein_l=(16, 8, 40))); l = punkt((0, 0, 0), 16, '#ffc070', .1); l.parent = q; l.location = (.6, 0, .1)
    for i in range(20): container(F[i % 6], (g.normal() * 3.2, 1.8 + g.random() * 9, g.normal() * 1.4), tuple(g.random(3) * 360), .62, 'MERIDIAN' if i % 3 == 0 else None)
    truemmer(50, (0, -1, 0), (2, 1, .8), .035); kamera((0, -7, .2), (0, 0, 0), 42, 5, (0, -1.6, 0))
@szene
def geister():
    s = himmel('gasrot', .85, 1.); flaeche((0, 6.5, 2.4), (0, 0, .4), 160, 5, '#ffb080', 2.4); flaeche((0, -3.5, 4), (0, 1, .5), 60, 3, '#ffd8b0'); w = holz('#4a2816', '#241009', .5, .25); g = messing(); t = einfach('tuch', '#e9e1d0', .8, Sheen_Weight=.4); r = rnd
    kiste(9, 11, .1, einfach('teppich', '#4a1219', .9, Sheen_Weight=.5), (0, 1, -.05)); kiste(9, .3, .75, w, (0, 5, .32)); kiste(9, .4, .5, w, (0, 5, 3.1))
    for x in (-3.4, -1.7, 0, 1.7, 3.4): kiste(.14, .3, 2.6, w, (x, 5, 1.9)); rohr([(x + .1, 4.82, .7), (x + .1, 4.82, 2.85)], .018, g)
    kiste(1.5, 6.2, .06, t, (0, 1.2, .80), bev=.02); [kiste(1.5, .012, .34, t, (0, y, .63), bev=.004) for y in (-1.9, 4.3)]; [kiste(.012, 6.2, .34, t, (x, 1.2, .63), bev=.004) for x in (-.75, .75)]; po = einfach('porz', '#efeae0', .15, Coat_Weight=.8); gl = glas()
    for i in range(6):
        y = -1.2 + i * 1.0
        for x in (-1, 1):
            zyl(.15, .012, po, (x * .52, y, .845), r2=.11); zyl(.10, .010, po, (x * .52, y, .856), r2=.07); dreh([(0, 0), (.035, .002), (.006, .012), (.005, .09), (.035, .12), (.042, .17), (.034, .21)], gl, (x * .30, y + .2, .83)); ball(.031, einfach('wein', '#4a0410', .05, Transmission_Weight=.3), (x * .30, y + .2, .968), (1, 1, .55)); [rohr([(x * .52, y + d, .845), (x * .38 + x * .28, y + d, .847)], .005, g) for d in (-.19, .19)]
            for k in (0,): kiste(.44, .46, .07, einfach('polster', '#6a1a22', .8), (x * 1.18, y, .48), bev=.03); kiste(.07, .46, .68, w, (x * 1.40, y, .82), (0, x * 6, 0), .03); [kiste(.04, .04, .46, w, (x * (1.18 + a * .18), y + b * .19, .23)) for a in (-1, 1) for b in (-1, 1)]
    for y in (-.7, 1.3, 3.3):
        zyl(.075, .02, g, (0, y, .84)); rohr([(0, y, .84), (0, y, 1.12)], .012, g); 
        for x in (-.13, 0, .13): rohr([(0, y, 1.0), (x * .8, y, 1.0), (x, y, 1.10 + (.04 if x == 0 else 0))], .008, g); zyl(.013, .16, po, (x, y, 1.18 + (.04 if x == 0 else 0))); ball(.014, leucht('#ffb050', 60), (x, y, 1.295 + (.04 if x == 0 else 0)), (1, 1, 2.1))
        punkt((0, y, 1.42), 16, '#ffa850', .06)
    [wandfeld(9, 3.6, (x * 4.3, 1, 1.7), (0, 0, -90 * x), 4 + x, '#3a2016', '#ffb060', .05, (9, 3)) for x in (-1, 1)]
    kamera((.55, -4.1, 1.55), (0, 2.2, 1.05), 30, 4, (0, -.4, 1)); return dict(spp=160)
@szene
def sonde():
    s = himmel('lochfern', .75); licht(s, 8, 1.3, 3); e = leer((.2, 0, 0), (18, -20, 24)); w = einfach('schuessel', '#d9d6cc', .5); g = einfach('goldfolie', '#c08a34', .3, .9); gm = M('folie'); gm.P(Base_Color=hexc('#c98f35'), Metallic=1., Roughness=.26, Normal=gm.bump(gm.noise(16, 6, .7), .9, .04)); d = metall('#5a5d62', .4, .5)
    def f():
        q = dreh([(r, .30 * (r / 1.0) ** 2) for r in np.linspace(.03, 1.0, 26)], w, (0, 0, .30), n=96); q.modifiers.new('d', 'SOLIDIFY').thickness = .02; ring(1.0, .018, d, (0, 0, .60)); [rohr([(.7 * math.cos(a), .7 * math.sin(a), .45), (0, 0, 1.12)], .012, d) for a in (.3, 2.4, 4.5)]; zyl(.12, .12, w, (0, 0, 1.12), r2=.05)
        zyl(.46, .30, gm.m, (0, 0, .06), seg=10); [kiste(.22, .05, .22, d, (.45 * math.cos(a), .45 * math.sin(a), .06), (0, 0, math.degrees(a) + 90)) for a in np.arange(5) * TAU / 5 + .31]
        def mast(p, q, n):
            p, q = V(p), V(q); a = (q - p).normalized(); u = a.cross(V((0, 0, 1))).normalized() * .05; v = a.cross(u).normalized() * .05; C_ = [u, -u * .5 + v * .87, -u * .5 - v * .87]; [rohr([p + c, q + c], .006, d) for c in C_]; [rohr([p.lerp(q, i / n) + C_[i % 3], p.lerp(q, (i + 1) / n) + C_[(i + 1) % 3]], .004, d) for i in range(n)]
        mast((.45, 0, 0), (2.5, .1, -.1), 34); mast((-.45, 0, 0), (-1.5, -.2, -.35), 16); [zyl(.09, .26, d, (-1.0 - i * .24, -.12 - .04 * i, -.2 - .06 * i), (0, 80, 8)) for i in range(3)]; kiste(.24, .2, .2, gm.m, (1.25, .05, -.05)); rohr([(0, .4, 0), (.7, 2, -.8)], .006, d); rohr([(0, .4, 0), (-.7, 2, -.8)], .006, d)
        ro = M('rille'); co = ro.add('SeparateXYZ', {'Vector': ro.co()}); rr = ro.math('SQRT', ro.math('ADD', ro.math('POWER', co.outputs[0], 2.), ro.math('POWER', co.outputs[1], 2.))); ro.P(Base_Color=hexc('#e0a83c'), Metallic=1., Roughness=.18, Normal=ro.bump(ro.math('SINE', ro.math('MULTIPLY', rr, 900.)), .35, .002)); zyl(.19, .012, ro.m, (0, -.475, .06), (90, 0, 0), 96); zyl(.05, .014, gm.m, (0, -.478, .06), (90, 0, 0))
    alles(e, f); flaeche((-1.4, -4, 1.2), (.2, 0, 0), 60, .8, '#ffe0b0'); astronaut((-1.15, -1.75, -.62), (8, -14, -152), .60, dict(arm_l=(20, 30, 40), arm_r=(95, 25, 15), bein_l=(20, 10, 40), bein_r=(-5, 12, 30))); kamera((0, -6.2, -.1), (.1, 0, .05), 44, 4, (0, -.8, 0))
@szene
def schreiber():
    s = himmel('terra', .7); licht(s, 9, 1.6, 4); e = leer((.62, -2.6, -.02), (20, 24, -18)); o = lack('#d8551a', .4, .8); d = metall('#3a3c40', .4, .5); w = einfach('weiss', '#eee8da', .6)
    def f():
        kiste(.9, .42, .40, o, bev=.03); [kiste(.045, .46, .44, d, (x, 0, 0), bev=.012) for x in (-.30, .30)]; zyl(.17, .30, o, (.58, 0, 0), (0, 90, 0), bev=.03); zyl(.05, .1, d, (.76, 0, 0), (0, 90, 0)); schrift('FLUGSCHREIBER', .062, w, (0, -.213, .05), (90, 0, 0), .001, ENG); schrift('NICHT ÖFFNEN', .044, w, (0, -.213, -.04), (90, 0, 0), .001, ENG); kiste(.5, .004, .012, w, (0, -.212, -.09)); rohr([(-.36, 0, .22), (-.36, 0, .30), (.0, 0, .33), (.36, 0, .30), (.36, 0, .22)], .02, d); ball(.03, leucht('#ff3018', 70), (-.40, -.19, .23))
    alles(e, f); punkt((.2, -3.1, .4), 3, '#ff4020', .03); astronaut((-.62, -2.2, -.88), (4, 12, 34), .95, dict(arm_l=(76, -4, 18), arm_r=(60, 20, 34), bein_l=(24, 8, 40), bein_r=(6, 10, 26), kopf=(-6, 30))); bruch('s_mantis', (1.6, 4, .9), (24, 30, 130), 3.2, ((.5,),), .7, 24, seed=5); truemmer(150, (0, 1, 0), (2.4, 1.6, 1), .05); kamera((0, -6, .1), (0, -1.4, .05), 44, 3, (.3, -2.7, 0))
@szene
def eisschiff():
    s = himmel('eis', .5, spiegel=True); d = V((s.x, .5, .45)); sonne(d, 10, '#ffe8d0'); sonne((-.5, -.8, .3), 2.4, '#9cc4ff', 10); brocken(1.45, eis('#cdeaf6', .10, 1.07, .30), 5, (0, 0, 0), (1.35, .8, .82), 6, .34, 0).data.polygons.foreach_set('use_smooth', [False] * 81920); lade('s_dromedar', (0, 0, .03), (8, 12, 24), 2.0, glut=2.4, ton='#ffffff'); punkt((.2, -.45, .5), 26, '#ffb468', .1); punkt((-.7, -.4, -.1), 14, '#ff9a50', .1); punkt((.3, 1.8, .3), 160, '#bfe4ff', .5)
    f = eis('#dff2fa', .3); g = rnd
    for i in range(26): p = V((g.normal() * 2.1, g.normal() * 1.2 - .4, g.normal() * 1.0)); (abs(p.x) > 1.5 or abs(p.z) > 1.1) and brocken(.03 + .12 * g.random() ** 2, f, i, p, sub=4)
    funkeln(200, (0, -1, 0), (2, 1, .9), .004, '#e4f6ff', 2.5); kamera((0, -6.4, .25), (0, 0, 0), 46, 5, (0, -.8, 0)); return dict(spp=160, bounces=14)
@szene
def graeber():
    s = himmel('gasblau', .7); licht(s, 5, .8, 3); m = lack('#7d828a', .3, .3); b = einfach('fahne', '#2b4f8e', .7, Sheen_Weight=.3); g = messing(); gm = leucht('#ffc070', 26); proto = []
    def sarg(p, k):
        e = leer(p, (0, 0, 24))
        def f():
            P = [(-.17, -.5), (.17, -.5), (.24, .28), (.13, .56), (-.13, .56), (-.24, .28)]; bm = bmesh.new(); u = [bm.verts.new((x, y, -.12)) for x, y in P]; o_ = [bm.verts.new((x * .92, y * .97, .12)) for x, y in P]; bm.faces.new(u[::-1]); bm.faces.new(o_); [bm.faces.new((u[i], u[(i + 1) % 6], o_[(i + 1) % 6], o_[i])) for i in range(6)]; _o(bm, m, .02, 'sarg', False); kiste(.20, .75, .012, b, (0, -.02, .125)); ring(.055, .008, g, (0, .12, .135)); ball(.016, gm, (0, .42, .14))
        alles(e, f)
    sarg((-3.6, -1.8, -.78), 0); E = [o for o in bpy.data.objects if o.type == 'EMPTY'][0]
    for r in range(12):
        for c in range(9): (r or c) and kopie(E, (-3.6 + c * 1.05 + r * .28, -1.8 + r * 1.5, -.78 + .02 * math.sin(c * 3 + r)), (0, 0, 24))
    astronaut((-.62, -2.6, -.72), (0, 0, 200), .62, dict(arm_l=(8, 6, 10), arm_r=(130, 30, 95), bein_l=(0, 4, 2), bein_r=(0, 4, 2), kopf=(10, 0)), acc='#2b4f8e'); kamera((0, -6.2, .55), (.2, 2, -.35), 34, 4, (-.5, -1.6, -.4))
@szene
def minen():
    s = himmel('gift', .6); licht(s, 8, 1, 4); m = lack('#4a4d44', .5, .9); d = metall('#2a2a2c', .5, .6); ro = leucht('#ff2410', 45); g = np.random.default_rng(6)
    def mine(p, r):
        e = leer(p, tuple(g.random(3) * 360), r)
        def f():
            ball(1, m); ring(1.0, .05, d); [zyl(.17, .10, d, (0, 0, z * 1.0)) for z in (-1, 1)]
            for i in range(18): y = 1 - (i + .5) / 9; q = math.sqrt(1 - y * y); a = i * 2.4; v = V((math.cos(a) * q, math.sin(a) * q, y)); rohr([v * .96, v * 1.30], .055, d); o = ball(.085, d, v * 1.32)
            for i in range(3): a = i * 2.09; ball(.075, ro, (math.cos(a) * .93, math.sin(a) * .93, .42))
        alles(e, f)
    mine((-1.35, -3.0, -.10), .44); E = [o for o in bpy.data.objects if o.type == 'EMPTY'][0]; Q = lambda p, r: kopie(E, p, tuple(g.random(3) * 360), r)
    Q((1.75, -1.6, .55), .36); Q((.55, -2.6, -.72), .22); [Q((g.normal() * 3.4, 1 + g.random() * 11, g.normal() * 1.5), .26 + .12 * g.random()) for _ in range(26)]
    bruch('s_karawane', (.7, 3.4, .1), (14, 12, 158), 4.2, ((.5,),), .8, 16, seed=8); punkt((-1.2, -3.6, .3), 3, '#ff3018', .03); kamera((0, -6.4, .1), (0, 0, 0), 40, 3.2, (-.6, -2.4, 0))
@szene
def bruecke():
    s = himmel('gasrot', .8); licht(s, 6, .5, 3); g = rnd; w = lack('#4a4f57', .5, .6); d = metall('#25282d', .5, .6); kiste(6, 4.2, .1, d, (0, .4, -.05)); [kiste(.012, 4.2, .012, leucht('#ff7a30', 5), (x, .4, .006)) for x in (-1.6, 1.6)]
    wandfeld(4.4, 2.6, (-2.9, .6, 1.25), (0, 0, 80), 3); wandfeld(4.4, 2.6, (2.9, .6, 1.25), (0, 0, -80), 5); [kiste(.16, .16, 2.7, w, (x, 2.55, 1.3), (0, x * 5, 0)) for x in (-2.2, 2.3)]
    for i in range(24): x = g.uniform(-2.6, 2.6); y = g.uniform(.05, .3); rohr([(x + .05 * math.sin(k * 1.3 + i) * k / 4, 2.45 + .03 * k * g.normal(), 2.62 - y * k * .28) for k in range(9)], .008 + .008 * g.random(), d)
    for x in (-1, 0, 1):
        q = leer((x * 1.25, 1.75 - abs(x) * .35, 0), (0, 0, -x * 26)); 
        def f():
            kiste(1.05, .5, .74, w, (0, 0, .37), bev=.04); kiste(1.05, .34, .05, d, (0, -.14, .78), (24, 0, 0), .02); c = ['#ff9a40', '#7fd8ff', '#ff9a40'][x + 1]; kiste(.62, .02, .36, leucht(c, 1.6 if x == 0 else .06), (0, .16, 1.02), (-10, 0, 0), .01); kiste(.68, .03, .42, d, (0, .185, 1.02), (-10, 0, 0), .02); [kiste(.04, .02, .008, leucht(['#ff5a30', '#ffc060', '#7dffb0'][i % 3], 7 if x == 0 or i % 4 == 0 else 0), (-.4 + (i % 9) * .1, -.20 + (i // 9) * .07, .80 - (i // 9) * -.03), (24, 0, 0), .002) for i in range(18)]
            if x == 0: [kiste(.03 + .1 * abs(math.sin(i * 5)), .004, .010, leucht('#dff6ff', 5), (-.16, .143, 1.12 - i * .03), (-10, 0, 0), .001) for i in range(8)]
        alles(q, f)
    le = lack('#5a2a1c', .42, .2); [kiste(*a) for a in ((.56, .56, .14, le, (-.85, .15, .55), (0, 0, 14), .05), (.54, .13, .76, le, (-.92, -.16, .96), (-10, 0, 14), .05), (.34, .12, .20, le, (-.94, -.26, 1.43), (-10, 0, 14), .05))]; [kiste(.09, .42, .06, w, (x - .85, .12 + x * .2, .80), (0, 0, 14), .02) for x in (-.34, .34)]; zyl(.07, .5, d, (-.85, .12, .25)); zyl(.30, .05, d, (-.85, .12, .03))
    punkt((0, 1.4, 1.2), 9, '#8fdcff', .15); becher((.62, -1.1, 1.32), (40, 30, 200), '#d8d2c4', 1.5); k = M('kaffee'); k.P(Base_Color=hexc('#2a1206'), Roughness=.05); [ball(r, k.m, p) for r, p in ((.030, (.78, -1.12, 1.50)), (.017, (.87, -1.1, 1.56)), (.011, (.72, -1.15, 1.58)), (.022, (.90, -1.05, 1.45)))]
    truemmer(70, (0, 1.4, 1.5), (1.6, .9, .6), .025); flaeche((-1.5, -2.6, 2.6), (0, 1, .8), 30, 1.4, '#ffd0a8'); kamera((.35, -3.3, 1.45), (0, 1.5, 1.12), 28, 3.5, (.5, -.8, 1.2)); return dict(spp=128)
@szene
def gewaechs():
    s = himmel('teal', .55); licht(s, 5, .9, 3); d = metall('#6b6f73', .4, .5); w = lack('#b8b4a6', .4, .7); zyl(1.32, .20, w, (0, 0, -.66), bev=.03); zyl(1.05, .28, d, (0, 0, -.88), r2=1.25); zyl(.4, .5, w, (0, 0, -1.2), r2=.8); [rohr([(1.33 * math.cos(a), 1.33 * math.sin(a), -.66), (1.62 * math.cos(a), 1.62 * math.sin(a), -.80)], .03, d) for a in np.arange(12) * TAU / 12]
    er = fels('#4a3522', '#1e140c', 6); q = brocken(1.18, er, 3, (0, 0, -.60), (1, 1, .16), 6, .3, 0); gr = laub('#4f8a30'); g = np.random.default_rng(3)
    for i, (x, y, h) in enumerate(((-.36, .1, 1.05), (.42, .28, .92), (.12, -.42, .62), (-.72, -.30, .5), (.80, -.18, .55))): baum((x, y, -.50), (0, 0, i * 70), h, blatt=gr, tiefe=4 if h > .6 else 3, seed=i + 2, dichte=8, gr=.036, blueten=einfach('bl', '#f4c6d4', .6) if i in (0, 2) else None)
    P, F = [], []
    for i in range(1700): a = g.random() * TAU; r = 1.12 * math.sqrt(g.random()); c = V((r * math.cos(a), r * math.sin(a), -.46)); n = len(P); h = .05 + .09 * g.random(); t = V((g.normal() * .03, g.normal() * .03, h)); P += [c - V((.006, 0, 0)), c + V((.006, 0, 0)), c + t]; F.append([n, n + 1, n + 2])
    netz('gras', P, F, None, gr); k = glas('#f4ffff', .0, 1.02); q = ball(1.28, k, (0, 0, -.56), (1, 1, 1.02)); q.modifiers.new('d', 'SOLIDIFY').thickness = .004; q.visible_shadow = False
    for a in np.arange(8) * TAU / 16: rohr([(1.29 * math.cos(a) * math.cos(t), 1.29 * math.sin(a) * math.cos(t), -.56 + 1.315 * math.sin(t)) for t in np.linspace(0, pi, 40)], .014, d)
    for t in (.35, .75, 1.12): ring(1.29 * math.cos(t), .012, d, (0, 0, -.56 + 1.315 * math.sin(t)))
    punkt((0, 0, .62), 42, '#ffe2a8', .14); punkt((-.5, -.6, .2), 10, '#ffd890', .1); truemmer(40, (0, 1, 0), (2.5, 1.5, 1), .03); q = lade('s_grille', (2.5, .8, .55), (6, 4, 200), 1.05, .2); kamera((.3, -5.6, .35), (.25, 0, -.12), 42, 5, (0, -1, 0)); return dict(spp=160, bounces=12)

# ==================== Anomalien ====================
@szene
def anom1():
    s = himmel('violett', .7); licht(s, 8, 1.4, 4); lade('s_hellebarde', (-1.15, -.9, -.12), (8, -4, 22), 2.6, .5); geist(lade('s_hellebarde', (1.6, .7, .35), (14, -8, 30), 2.6, .12), '#b8f4ff', 3.4); geist(lade('s_hellebarde', (3.6, 2.2, .85), (22, -12, 40), 2.6, 0), '#a0c8ff', 1.3); funkeln(260, (1.6, .5, .3), (1.2, .7, .4), .006, '#cffaff', 6); truemmer(30, (0, -1, 0), (2, 1, .8), .03); kamera((0, -7, .25), (.1, 0, .08), 42, 6, (-1, -.9, 0))
@szene
def anom2():
    s = himmel('nebel', .75); d = V((.5, .55, .5)); sonne(d, 8, '#ffd090', 2); sonne((-.6, -.7, .1), 1.6, '#ffb860', 20); lade('s_albatros', (-.1, .2, .05), (12, -10, 36), 3.4, .45, ton='#ffe8c0'); funkeln(900, (0, -.2, 0), (2.4, 1.6, 1), .006, '#ffb040', 5); funkeln(60, (0, -3, 0), (1.5, .8, .7), .008, '#ffd890', 7, 9); dunst(.055, (18, 8, 9), (1, .72, .34), .6, (0, .5, 0), .35); m = einfach('chronit', '#e0a040', .15, Transmission_Weight=.6, Emission_Color=hexc('#ff9a20'), Emission_Strength=.25)
    for i in range(24): kristall(.03 + .05 * rnd.random(), .16 + .2 * rnd.random(), m, (rnd.normal() * 1.9, -1.4 + rnd.normal(), rnd.normal() * .75), rnd.normal(size=3), seed=i)
    kamera((0, -6.6, .1), (0, 0, 0), 42, 4, (0, -.4, 0)); return dict(spp=128)
@szene
def anom3():
    s = himmel('vesper', .30, spiegel=True); licht(s, 4, .7, 5, '#a8d4ff'); lade('s_rochen', (-1.5, -1.6, -.35), (10, -10, 38), 1.5, .35)
    for i in range(5): R = .30 + i * .52 + .07 * i * i; o = ring(R, .012 + .004 * i, leucht('#7ff2ea', 13 - i * 1.7), (1.45, 1.6, .18), (74, 0, -34), 200); o.scale = (1, 1, 1); funkeln(60 + 30 * i, (1.45, 1.6, .18), (.5 * R, .4 * R, .45 * R), .006, '#aef8f0', 5, i)
    ball(.055, leucht('#e8fffc', 60), (1.45, 1.6, .18)); punkt((1.45, 1.5, .18), 60, '#8ff4ea', .1); kamera((0, -6.6, .2), (.1, 0, 0), 42, 6, (-1.4, -1.6, 0))
@szene
def uhr():
    s = himmel('blau', .62); licht(s, 7, 1.2, 4, '#ffe6c8'); h = holz('#7a4120', '#34180b', 1, .25); m = messing('#d8a24e', .18); e = leer((.62, .1, .02), (10, 13, -20), .74); z = einfach('ziffer', '#f1ead6', .4, Coat_Weight=.4); sw = einfach('schwarz', '#121014', .4); gl = glas('#ffffff', .0, 1.1)
    def f():
        kiste(.62, .36, .30, h, (0, 0, -1.02), bev=.02); kiste(.70, .42, .05, h, (0, 0, -1.18), bev=.015); kiste(.68, .40, .05, h, (0, 0, -.86), bev=.02); [kiste(.07, .30, 1.10, h, (x, 0, -.28), bev=.012) for x in (-.21, .21)]; kiste(.49, .03, 1.10, h, (0, .135, -.28)); kiste(.49, .30, .05, h, (0, 0, .27)); kiste(.64, .37, .05, h, (0, 0, .31), bev=.02); kiste(.60, .34, .62, h, (0, .02, .64), bev=.02); kiste(.68, .40, .05, h, (0, 0, .97), bev=.02)
        for x in (-1, 1): rohr([(x * .30, -.17, .35), (x * .30, -.17, .94)], .022, m); q = ring(.17, .035, h, (x * .16, -.05, 1.03), (90, 0, 0), 40, 2.6, .25); ball(.035, m, (x * .28, -.05, 1.06))
        ball(.05, m, (0, -.05, 1.17), (1, 1, 1.5)); zyl(.235, .02, z, (0, -.155, .64), (90, 0, 0), 96); ring(.24, .018, m, (0, -.165, .64), (90, 0, 0)); [schrift(t, .052, sw, (.19 * math.sin(i * TAU / 12), -.168, .64 + .19 * math.cos(i * TAU / 12)), (90, 0, 0), .0008, SERIF) for i, t in enumerate(('XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'))]
        for a, l, r in ((250, .11, .007), (48, .165, .005)): q = math.radians(a); rohr([(-.03 * math.sin(q), -.172, .64 - .03 * math.cos(q)), (l * math.sin(q), -.172, .64 + l * math.cos(q))], r, sw)
        zyl(.014, .02, m, (0, -.175, .64), (90, 0, 0)); a = math.radians(15); rohr([(0, -.02, .25), (.80 * math.sin(a) * .9, -.02, .25 - .80 * math.cos(a))], .007, m); zyl(.105, .03, m, (.72 * math.sin(a), -.03, .25 - .80 * math.cos(a)), (90, 0, 0), 64, bev=.01); [(rohr([(x, .06, .25), (x, .06, z_)], .003, m), zyl(.032, .24, m, (x, .06, z_ - .12))) for x, z_ in ((-.09, -.1), (.09, -.38))]
    alles(e, f); l = punkt((.1, -.3, .1), 1.5, '#ffd8a0', .1); l.parent = e; lade('s_falk', (-2.1, 2.4, .5), (6, 0, -28), 2.2, .1); astronaut((-1.0, -.9, -.75), (4, -6, 48), .62, dict(arm_l=(70, 20, 20), arm_r=(20, 40, 30), bein_l=(16, 8, 40), bein_r=(-4, 10, 30))); funkeln(120, (0, 0, 0), (1.8, 1, .8), .004, '#ffe0b0', 3); kamera((0, -5.4, .05), (0, 0, 0), 46, 3.5, (.4, -.5, 0))
@szene
def spiegel():
    s = himmel('omphalos', .8); licht(s, 8, 1.4, 4); B, H_, y = 3.4, 2.3, .6; r = leucht('#dfeaff', 5); d = metall('#c8d0dc', .12, .1)
    [rohr([(x, y, -H_ / 2), (x, y, H_ / 2)], .011, r) for x in (-.55, -.55 + B)]; [rohr([(-.55, y, z), (-.55 + B, y, z)], .011, r) for z in (-H_ / 2, H_ / 2)]
    m = bpy.data.materials.new('drueben'); m.use_nodes = True; t = m.node_tree; N = t.nodes; N.clear(); ti = N.new('ShaderNodeTexImage'); ti.image = _f32('h_lochnah', 1600, 700); tc = N.new('ShaderNodeTexCoord'); em = N.new('ShaderNodeEmission'); o = N.new('ShaderNodeOutputMaterial'); em.inputs[1].default_value = .55; mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (-.13, 0, 0); t.links.new(tc.outputs['Window'], mp.inputs[0]); t.links.new(mp.outputs[0], ti.inputs[0]); t.links.new(ti.outputs[0], em.inputs[0]); t.links.new(em.outputs[0], o.inputs[0]); X = -.55 + B / 2; c = netz('kasten', [(X + a * B / 2, y + b, z * H_ / 2) for b in (.004, 5) for a, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [[4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], None, m); c.visible_shadow = c.visible_diffuse = c.visible_glossy = False
    lade('s_falk', (-1.25, -1.6, -.15), (8, -6, 40), 1.7, .08); q = lade('s_aeonenklinge', (.75, 2.4, .12), (-6, -4, 150), 2.2, .3, glut=1.4); sonne((-.4, -.8, .4), 2, '#ffd8b0', 5); kamera((0, -7, .2), (.1, 0, 0), 42, 6, (0, -.6, 0))
@szene
def regen():
    s = himmel('teal', .75); licht(s, 6, 1.2, 5, '#dff2ff'); w = einfach('wasser', '#e8fbff', .0, Transmission_Weight=1., IOR=1.33, Emission_Color=hexc('#9fe4ff'), Emission_Strength=.05); g = np.random.default_rng(5); d = V((-.34, .1, -1)).normalized(); T = []
    for i in range(1500):
        p = V((g.uniform(-3.4, 3.4), g.uniform(-3.4, 5), g.uniform(-2.2, 2.2)))
        if abs(p.x - .55) < .42 and abs(p.y + .4) < .5 and -1.1 < p.z < .85: continue
        r = .012 * g.uniform(.5, 1.5); T.append((Matrix.Translation(p) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((1, 1, g.uniform(2.5, 7), 1)), r))
    schar(T, w); a = astronaut((.55, -.4, -.92), (0, 8, 18), .92, dict(arm_l=(30, 42, 22), arm_r=(52, 30, 30), bein_l=(12, 8, 30), bein_r=(-6, 8, 18), kopf=(-20, -8)))
    lade('s_dromedar', (-2.0, 3.0, .1), (4, 0, -30), 2.9, .1); kamera((0, -5.2, -.05), (0, 0, .02), 40, 2.8, (.5, -.6, 0)); return dict(spp=160, bounces=10)
@szene
def tuer():
    s = himmel('omphalos', .7, spiegel=True); licht(s, 4, .8, 3); h = lack('#2f5a4a', .45, 1.1); r = holz('#6a4226', '#2c1a0e', 1, .4); g = messing(); e = leer((.50, .2, -.02), (0, 0, -12), .86); ws = leucht('#ffc888', 1.5)
    def f():
        [kiste(.13, .2, 2.16, r, (x, 0, .02), bev=.012) for x in (-.52, .52)]; kiste(1.17, .2, .13, r, (0, 0, 1.14), bev=.012); kiste(1.28, .24, .05, r, (0, 0, 1.23), bev=.012); kiste(1.3, .5, .09, r, (0, -.08, -1.10), bev=.015); kiste(1.7, .8, .08, fels('#7a746a'), (0, -.18, -1.19), bev=.02)
        t = leer((-.45, -.08, 0), (0, 0, -62)); T = lambda o: setattr(o, 'parent', t); T(kiste(.90, .05, 2.08, h, (.45, 0, .03), bev=.008)); [T(kiste(.30, .03, b, h, (.45 + x * .19, y * .022, z), bev=.014)) for x in (-1, 1) for z, b in ((-.56, .66), (.42, .92)) for y in (-1, 1)]; [T(ball(.036, g, (.83, y * .06, -.02))) for y in (-1, 1)]; T(kiste(.05, .062, .17, g, (.83, 0, -.05), bev=.008)); T(schrift('47', .11, g, (.45, -.028, .98), (90, 0, 0), .006, SERIF)); [T(kiste(.24, .06, .05, g, (.45, 0, -.12), bev=.008)) for _ in (0,)]
        q = netz('licht', [(-.45, .06, -1.05), (.45, .06, -1.05), (.45, .06, 1.08), (-.45, .06, 1.08)], [[0, 1, 2, 3]], None, ws)
    alles(e, f); flaeche((.62, -.12, .1), (.15, -3, -.6), 60, .8, '#ffc27a', 1.9); strahl((.55, .0, -.05), (-.24, -1, -.12), 2.6, .5, '#ffb868', .05, 1.3); astronaut((-.85, -1.0, -1.06), (0, 0, 150), .80, dict(arm_l=(10, 10, 14), arm_r=(16, 14, 20), bein_l=(3, 5, 5), bein_r=(-3, 5, 5))); q = brocken(1.9, fels('#5c564e'), 9, (-.1, -.3, -2.62), (1.25, 1, .80), 6, .32, 4); kamera((0, -6.2, .25), (0, 0, -.08), 42, 4, (0, -1, 0)); return dict(spp=128)
@szene
def leuchtturm():
    s = himmel('lochfern', .55); licht(s, 6, 1, 4); brocken(1.5, fels('#6a645c'), 14, (.75, 0, -1.55), (1.15, 1, .75), 7, .5, 5); w = lack('#e6e0d2', .5, .7); r = lack('#a8261c', .5, .8); d = metall('#2c2e33', .4, .5); e = leer((.70, -.1, -.62), (0, 5, 0), .92)
    def f():
        for i in range(5): z0, z1 = i * .30, (i + 1) * .30; k = lambda z: .26 - .085 * z / 1.5; dreh([(k(z0), z0), (k(z1), z1)], r if i % 2 else w)
        [kiste(.05, .02, .09, leucht('#ffc070', 9), (0, -k(z) - .003, z), bev=.004) for z in (.42, .74, 1.05)]; kiste(.12, .03, .2, d, (.05, -.262, .10), bev=.01); zyl(.27, .035, d, (0, 0, 1.52)); ring(.262, .007, d, (0, 0, 1.64)); [rohr([(.262 * math.cos(a), .262 * math.sin(a), 1.53), (.262 * math.cos(a), .262 * math.sin(a), 1.64)], .005, d) for a in np.arange(18) * TAU / 18]; [rohr([(.14 * math.cos(a), .14 * math.sin(a), 1.53), (.14 * math.cos(a), .14 * math.sin(a), 1.80)], .008, d) for a in np.arange(8) * TAU / 8]; zyl(.075, .16, leucht('#fff0c8', 55), (0, 0, 1.66)); dreh([(.19, 1.80), (.12, 1.90), (.02, 1.97), (.006, 2.08)], r); ball(.02, d, (0, 0, 2.08))
        kiste(.42, .30, .20, w, (-.40, .02, .02)); netz('dach', [(-.64, -.18, .12), (-.16, -.18, .12), (-.16, .22, .12), (-.64, .22, .12), (-.64, .02, .27), (-.16, .02, .27)], [[0, 1, 5, 4], [2, 3, 4, 5], [0, 4, 3], [1, 2, 5]], None, r, glatt=False); kiste(.06, .02, .07, leucht('#ffc070', 9), (-.46, -.137, .03), bev=.003)
    alles(e, f); L = V((.84, -.1, .90)); strahl(L, (-1, -.18, .10), 6.5, .06, '#ffe6b0', .30, .95, 1.4); strahl(L, (1, .18, -.10), 5, .06, '#ffe6b0', .22, .7, 1.4); punkt(L, 26, '#ffe2a8', .08); lade('s_sperling', (-2.1, -.2, .92), (0, -4, 12), .75, .2); truemmer(26, (0, 1, -.6), (2.4, 1.2, .8), .05, fels('#6a645c'), 3, 1.); kamera((0, -6.6, .1), (0, 0, 0), 42, 6, (.6, -.5, 0)); return dict(spp=128)
@szene
def herde():
    s = himmel('blau', .55); licht(s, 6, 1, 3); wal((.75, -.5, .12), (8, -8, 200), 2.9, '#7fd8ff', 1.25); wal((-2.0, 1.6, .7), (4, -12, 208), 2.4, '#8fb8ff', 1.1); wal((2.9, 2.6, -.55), (0, 6, 196), 2.3, '#7ff0e0', 1.1); wal((-.9, .4, -.85), (10, -4, 212), 1.05, '#c8e8ff', 1.6); wal((-3.8, 5, -.3), (0, 0, 205), 2.6, '#8fa8ff', .8); wal((1.2, 6, 1.6), (0, -8, 200), 2.6, '#8fc8ff', .7)
    funkeln(900, (0, 0, 0), (2.8, 2, 1.1), .006, '#aee8ff', 4); lade('s_sperling', (-1.55, -2.3, -.32), (6, -4, 24), .60, .25); kamera((0, -7, .1), (0, 0, 0), 42, 7, (0, -.6, 0)); return dict(spp=128)
@szene
def stillstand():
    s = himmel('gruen', .5); licht(s, 6, 1, 3); bruch('s_phalanx', (0, .4, 0), (10, -8, 24), 4., ((.36,), (.62,)), 1.1, 26, seed=6, glut=0); g = np.random.default_rng(9)
    for i, (x, y, z, r) in enumerate(((-.35, -.1, .1, .62), (.45, .1, -.05, .56), (.05, -.25, .55, .34), (-.95, 0, -.25, .34), (1.05, -.1, .35, .30), (.1, -.4, -.45, .36))): feuer(r, (x, y, z), i + 3, 3.2)
    for i in range(46): v = V(g.normal(size=3)).normalized(); v.y *= .5; k = g.uniform(1.0, 2.6); p = v * k; tube([p, p + v * g.uniform(.1, .4)], .006 * g.uniform(.4, 1.5), leucht('#ff9a40', 12))
    truemmer(230, (0, -.3, 0), (1.8, 1, .9), .05); punkt((0, -1.1, .1), 120, '#ff8a3a', .4); astronaut((-1.55, -2.7, -.72), (0, 0, 200), .56, dict(arm_l=(20, 30, 30), arm_r=(88, 10, 8), bein_l=(12, 8, 20), bein_r=(-6, 8, 20))); kamera((0, -6.8, .15), (0, 0, 0), 42, 5, (0, -.8, 0))
@szene
def baum_():
    s = himmel('loch', .62, spiegel=True); licht(s, 6, 1.4, 5, '#ffd8b0'); f = fels('#5e574d', '#2a241e'); brocken(1.5, f, 21, (-.35, 0, -1.72), (1.45, 1, .72), 7, .36, 5); mo = laub('#5a7a2c'); g = np.random.default_rng(2); baum((-.55, -.05, -.72), (0, 6, 20), 1.42, blatt=laub('#4c8a34'), blueten=einfach('bl', '#fbd3dc', .6, Emission_Color=hexc('#ffb0c4'), Emission_Strength=.12), tiefe=5, seed=11, dichte=5, gr=.03)
    P, F = [], []
    for i in range(1500): a = g.random() * TAU; r = .9 * math.sqrt(g.random()); x, y = -.5 + r * math.cos(a) * 1.2, -.12 + r * math.sin(a) * .8; c = V((x, y, -.68 - .22 * r * r)); n = len(P); P += [c - V((.005, 0, 0)), c + V((.005, 0, 0)), c + V((g.normal() * .02, g.normal() * .02, .05 + .06 * g.random()))]; F.append([n, n + 1, n + 2])
    netz('gras', P, F, None, mo)
    for i in range(60): q = netz('bb', [(-.012, 0, 0), (0, .008, .003), (.012, 0, 0), (0, -.008, .003)], [[0, 1, 2, 3]], None, MAT.setdefault('blb', einfach('bl2', '#fbd3dc', .6))); q.location = (g.uniform(-1.6, 1.8), g.uniform(-1.4, .3), g.uniform(-.7, .7)); q.rotation_euler = g.random(3) * 6
    astronaut((.62, -.50, -.93), (0, 0, 50), .50, dict(arm_l=(30, 10, 60), arm_r=(30, 10, 60), bein_l=(80, 8, 70), bein_r=(86, 8, 60), kopf=(-14, 0))); punkt((-.5, -1.4, .6), 12, '#ffe0c0', .4); kamera((0, -5.6, .05), (0, 0, .02), 42, 4, (-.4, -.3, 0)); return dict(spp=128)

# ==================== Funksignale ====================
@szene
def notruf1():
    s = himmel('ozean', .7); licht(s, 8, 1.4, 4); bruch('s_dromedar', (.5, 0, .1), (24, -14, 30), 3.0, ((.16,),), .5, 14, russ=.45, seed=4); q = einfach('rauch', '#1a1715', 1.); g = rnd
    for i in range(9): feuer(.10 + .09 * g.random(), (-.95 - i * .16, .1 + g.normal() * .1, -.32 - .10 * i), i, 2.2 - i * .22)
    for i in range(3): ball(.022, leucht('#ff2a14', 60), (.2 + i * .55, -.62, .62 - .02 * i))
    punkt((1.5, -1.0, .6), 12, '#ff4028', .05); truemmer(70, (-.6, 0, 0), (1.6, 1, .7), .035); lade('s_falk', (-2.6, -1.4, .75), (-8, 14, -18), 1.0, .35); kamera((0, -7, .1), (.05, 0, 0), 42, 6, (.4, -.5, 0))
@szene
def haendler():
    s = himmel('sand', .7); licht(s, 8, 1.4, 4, (1, .88, .72)); e = lade('s_dromedar', (.35, 0, -.05), (8, -6, 154), 3.4, .15, ton='#c8b8a0'); g = rnd
    st = metall('#3a3d42', .4, .6); [(rohr([(x, -.5, z), (x + .1, -1.25, z + .06)], .010, st), ball(.018, MAT.setdefault('la', leucht('#ffb050', 16)), (x + .1, -1.27, z + .06))) for x, z in ((-.6, .42), (.1, .40), (.8, .38))]
    for i in range(7): x = -.5 + i * .33; [container, kiste][0](['#b0562a', '#3a6a8a', '#c09a3a'][i % 3], (x - .2, -1.35 + .3 * math.sin(i * 2), -1.0 + .10 * math.sin(i * 3)), (g.normal() * 8, g.normal() * 8, g.normal() * 30), .13)
    punkt((.2, -1.6, .3), 14, '#ffb060', .2); kamera((0, -6.6, -.05), (.15, 0, -.05), 42, 6, (.3, -.8, 0))
@szene
def pilger():
    s = himmel('loch', .55); licht(s, 7, 1.4, 6, '#ffd0a0'); lade('s_karawane', (-.95, .2, -.02), (4, -4, 40), 3.6, .1, ton='#b8a88c'); g = np.random.default_rng(3); li = leucht('#ffc070', 22); E = None
    for i in range(110):
        t = g.random() ** .8; p = V((-.4 + 2.6 * t + g.normal() * .28, -1.6 + t * 4.5, -.75 + t * .95 + g.normal() * .16))
        if E is None:
            E = leer(p, (0, 0, 0), .8); pa = einfach('papier', '#ffdca0', .8, Emission_Color=hexc('#ffa040'), Emission_Strength=1.6); alles(E, lambda: (dreh([(.03, 0), (.045, .02), (.05, .09), (.035, .125), (.02, .13)], pa), zyl(.032, .008, holz(), (0, 0, 0)), ball(.012, li, (0, 0, .05))))
        else: kopie(E, p, (g.normal() * 12, g.normal() * 12, 0), .65 + .5 * g.random())
    kamera((0, -7, .15), (0, 0, 0), 42, 5, (0, -1, 0))
@szene
def gluecksspiel():
    s = himmel('violett', .7, .5); m = messing('#e0ac58', .16); f = einfach('filz', '#0f5a3a', .9, Sheen_Weight=.6); w = holz('#5a2414', '#240c06', 1, .2); ro, sw, gr = (einfach(n, c, .3, Coat_Weight=.6) for n, c in (('rot', '#a81a14'), ('schw', '#101012'), ('gruen', '#0e7a40'))); el = einfach('elf', '#f2ead8', .15, Coat_Weight=.8); g = rnd
    e = leer((-.55, .1, 0), (0, 0, 12))
    def f_():
        dreh([(1.02, -.10), (1.06, .02), (1.02, .10), (.90, .06), (.80, -.02), (.78, -.03)], w, n=120); dreh([(.46, -.02), (.40, -.01), (.10, .05), (.05, .14), (.03, .20), (.06, .23), (.0, .27)], m, n=96); [rohr([(.05 * math.cos(a), .05 * math.sin(a), .16), (.24 * math.cos(a), .24 * math.sin(a), .17)], .014, m) for a in np.arange(4) * TAU / 4]; [ball(.028, m, (.25 * math.cos(a), .25 * math.sin(a), .17)) for a in np.arange(4) * TAU / 4]
        Z = (0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26)
        for i, z in enumerate(Z):
            a0, a1 = i * TAU / 37, (i + 1) * TAU / 37; mt = gr if z == 0 else ro if i % 2 else sw; T = np.linspace(a0, a1, 5); P = [(r * math.cos(t), r * math.sin(t), h) for r, h in ((.46, -.03), (.62, -.045), (.79, -.02)) for t in T]; netz('fach', P, [[k * 5 + j, k * 5 + j + 1, k * 5 + j + 6, k * 5 + j + 5] for k in range(2) for j in range(4)], None, mt); rohr([(.47 * math.cos(a0), .47 * math.sin(a0), -.015), (.63 * math.cos(a0), .63 * math.sin(a0), -.03)], .006, m); a = (a0 + a1) / 2; schrift(str(z), .072, el, (.71 * math.cos(a), .71 * math.sin(a), -.029), (0, -8, math.degrees(a) + 90 + 180), .0006, SERIF)
        ball(.030, el, (.545 * math.cos(-1.9), .545 * math.sin(-1.9), .0))
    alles(e, f_); kiste(7, 4, .1, f, (0, .6, -.16)); C_ = ['#a81a14', '#1a3f8a', '#0e7a40', '#d8a020', '#1a1a1e']
    for i in range(9):
        x, y = .95 + (i % 3) * .27 + g.normal() * .02, -.75 + (i // 3) * .28
        for k in range(int(g.integers(3, 13))): c = C_[(i * 2 + i // 3) % 5]; zyl(.105, .026, MAT.setdefault('chip' + c, einfach('c', c, .3, Coat_Weight=.3)), (x + g.normal() * .004, y + g.normal() * .004, -.095 + k * .029)); ring(.080, .004, el, (x, y, -.081 + k * .029), n=32)
    for i in range(5): zyl(.105, .026, MAT['chip#d8a020'], (.42 + i * .16, -1.12 + g.normal() * .08, -.095), (0, 0, 0))
    k = einfach('karte', '#f4efe2', .4); [(kiste(.24, .36, .004, k, (1.0 + i * .13, -1.28 + i * .02, -.10 + i * .005), (0, 0, 14 - i * 12), .002), schrift('AK'[i], .13, ro if i else sw, (1.0 + i * .13, -1.28 + i * .02, -.097 + i * .005), (0, 0, 14 - i * 12), .0004, SERIF)) for i in range(2)]
    flaeche((-.2, -.2, 2.6), (0, 0, 0), 70, .9, '#ffd09a'); flaeche((2.8, 1.5, 1.6), (0, 0, 0), 24, 1, '#ff5aa0'); flaeche((-3, 1.8, 1.2), (0, 0, 0), 26, 1, '#6a8aff'); [ball(.05 + .06 * g.random(), leucht(c, 5), (g.uniform(-4, 4), 5 + g.random() * 3, .3 + g.random() * 1.8)) for c in ('#ffb050', '#ff5a90', '#ffb050', '#7a9aff') * 6]; kamera((.35, -2.9, 1.25), (.18, 0, -.10), 34, 2.4, (-.2, -.5, 0)); return dict(spp=128)
@szene
def asteroid():
    s = himmel('halden', .6); licht(s, 8, 1.2, 4, (1, .9, .78)); f = fels('#7a6a56', '#2c241c'); brocken(2.3, f, 8, (.9, 1.0, -.4), (1.2, .8, .82), 7, .42, 6); st = metall('#5a4a3c', .5, .8, .3); o = lack('#c8782e', .5, 1.); li = leucht('#ffb45a', 26); e = leer((.25, -1.15, -.30), (0, 0, 14))
    def g_():
        ring(.62, .05, st, (0, .10, 0), (90, 0, 0)); ball(.58, einfach('loch', '#020202', 1.), (0, .30, 0), (1, .45, 1)); [kiste(.09, .14, 1.5, o, (x, -.08, .10), (0, -x * 14, 0), .01) for x in (-.72, .72)]; kiste(1.5, .16, .1, o, (0, -.08, .86), bev=.01); zyl(.19, .07, st, (0, -.18, .92), (90, 0, 0)); ring(.19, .014, st, (0, -.24, .92), (90, 0, 0)); rohr([(.0, -.18, .75), (0, -.18, -.18)], .012, st)
        kiste(.36, .26, .03, st, (0, -.18, -.42)); [rohr([(x, -.18 + y, -.42), (x, -.18 + y, -.16)], .012, o) for x in (-.17, .17) for y in (-.12, .12)]; kiste(.38, .28, .03, o, (0, -.18, -.15), bev=.008); [ball(.030, li, (.62 * math.cos(a), -.02, .62 * math.sin(a))) for a in np.arange(12) * TAU / 12]; ball(.026, li, (0, -.34, -.19))
        kiste(.50, .02, .15, lack('#d8c89a', .6, .9), (0, -.18, 1.04), bev=.004); schrift('GRUBE 9', .10, einfach('sw', '#1a1512', .7), (0, -.192, 1.04), (90, 0, 0), .001, ENG)
    alles(e, g_); punkt((.2, -1.7, -.2), 14, '#ffb060', .15); punkt((.25, -.8, -.35), 8, '#ff9a50', .1); kr = einfach('kr', '#7ff0ff', .08, Transmission_Weight=.6, Emission_Color=hexc('#40d0ff'), Emission_Strength=.7)
    for i in range(14): a = rnd.random() * 6; kristall(.03 + .03 * rnd.random(), .16 + .14 * rnd.random(), kr, (1.45 + .35 * math.cos(a), -1.25 + .1 * math.sin(a), .05 + .4 * math.sin(a)), (math.cos(a) * .5, -1, math.sin(a) * .6), seed=i)
    astronaut((-1.0, -2.1, -1.06), (0, 0, 156), .62, dict(arm_l=(10, 12, 14), arm_r=(70, 10, 20), bein_l=(3, 5, 5), bein_r=(-3, 5, 5))); truemmer(40, (0, 0, .5), (2.8, 1.4, .8), .06, f, 5, 1.); lade('s_einsiedler', (-2.2, 1.6, .75), (4, -4, -20), 1.4, .1); kamera((0, -6.4, .1), (0, 0, 0), 42, 5, (.2, -1.6, 0))
@szene
def zoll():
    s = himmel('terra', .7); licht(s, 8, 1.4, 5); lade('s_hellebarde', (.45, 0, 0), (26, -16, 150), 3.6, 0, russ=.25, lampen=True); r = leucht('#ff3a20', 40); [ball(.02, r, p) for p in ((-.9, -.6, .5), (1.2, -.6, .2))]; g = rnd; T = [(V((1.7 + t * 1.5, -.3 + g.normal() * .2 * t, .55 + t * .75 + g.normal() * .22 * t)), .004 + .012 * g.random() * t) for t in g.random(500)]
    schar(T, einfach('gas', '#cfe4ff', .3, Emission_Color=hexc('#9fc8ff'), Emission_Strength=.5), 1); lade('s_dromedar', (-2.35, -1.3, -.55), (4, 4, 22), 1.3, .2); kamera((0, -6.8, .1), (.1, 0, .05), 42, 6, (.3, -.6, 0))
@szene
def rennen():
    s = himmel('gasblau', .72, spiegel=True); licht(s, 9, 1.4, 4); m = metall('#8a8f98', .35, .5); g = np.random.default_rng(7)
    for i, (x, y, z, c) in enumerate(((-.9, -.8, -.12, '#ff7a30'), (1.05, 2.6, .35, '#50d8ff'), (2.4, 7, .85, '#ff7a30'), (2.6, 13, 1.35, '#50d8ff'))):
        R = 1.02; ring(R, .06, m, (x, y, z), (90, 0, -18 - i * 6)); e = leer((x, y, z), (0, 0, -18 - i * 6)); alles(e, lambda: ([kiste(.13, .16, .22, leucht(c, 9 if k % 2 else 3), (R * math.cos(a), -.05, R * math.sin(a)), (0, -math.degrees(a), 0), .02) for k, a in enumerate(np.arange(16) * TAU / 16)]))
    for n, p, ro, gr, t in (('s_falk', (-.75, -1.5, -.10), (34, 4, 62), 1.45, .9), ('s_ornis', (.55, .5, .15), (-20, -4, 60), 1.35, .9), ('s_grille', (1.35, 2.8, .20), (16, -6, 64), 1.2, .9), ('s_sperling', (-2.2, -2.2, -.42), (-24, 0, 50), .9, .9)): lade(n, p, ro, gr, t)
    f = eis('#cfe6f4', .5); [brocken(.04 + .16 * g.random() ** 2, fels('#9ab0c0', '#5a6c7c') if i == 0 else MAT.setdefault('ei', fels('#a8bccc', '#5a6c7c')), i, (g.normal() * 2.6, 1 + g.random() * 8, -1.05 + g.normal() * .28), sub=4) for i in range(70)]; kamera((-.2, -6.6, -.05), (.1, 0, .05), 38, 5, (-.4, -1, 0))
@szene
def funker():
    s = himmel('teal', .6); licht(s, 7, 1.1, 4); brocken(1.3, fels('#5a5f62'), 31, (.6, .3, -1.5), (1.2, 1, .6), 6, .45, 5); w = lack('#c4bfb0', .45, .9); d = metall('#4a4d52', .4, .6); r = leucht('#ff3018', 50); e = leer((.55, 0, -.82), (0, 0, 10))
    def f():
        def mast(x, y, h, b):
            K_ = [(-b, -b), (b, -b), (b, b), (-b, b)]; n = int(h / .16); q = lambda k, t: V((x + K_[k][0] * (1 - .7 * t), y + K_[k][1] * (1 - .7 * t), t * h)); [rohr([q(k, 0), q(k, 1)], .012, d) for k in range(4)]; [rohr([q(k, i / n), q((k + 1) % 4, (i + 1) / n)], .006, d) for i in range(n) for k in range(4)]
        mast(.05, .1, 1.62, .14); ball(.03, r, (.05, .1, 1.68)); rohr([(.05, .1, 1.6), (.05, .1, 2.0)], .007, d); [kiste(.34 - .06 * i, .02, .02, d, (.05, .1, 1.70 + i * .08)) for i in range(4)]
        for x, z, R, a, b in ((-.42, .62, .36, 62, -30), (.42, .95, .27, 70, 40), (.05, 1.2, .20, 80, -12)): q = dreh([(k * R, k * k * R * .42) for k in np.linspace(0, 1, 14)], w, (x, -.06, z), (a, 0, b), 56); q.modifiers.new('d', 'SOLIDIFY').thickness = .012; rohr([(x, .08, z - .1), (x, .02, z)], .03, d); rohr([(x, .1, 0), (x, .1, z)], .025, d)
        kiste(.62, .44, .34, w, (-.05, -.10, .16), bev=.03); kiste(.30, .02, .15, leucht('#ffb860', 4), (-.12, -.325, .19), bev=.01); kiste(.10, .02, .22, d, (.18, -.32, .12), bev=.01); kiste(.5, .02, .11, d, (-.05, -.32, .42), bev=.01); schrift('RADIO SAUM', .072, leucht('#ff7a40', 9), (-.05, -.335, .42), (90, 0, 0), .002, ENG)
    alles(e, f); punkt((.4, -.9, -.4), 5, '#ffa850', .1)
    for i in range(4): o = ring(.5 + i * .42, .004, leucht('#7fe8e0', 1.6 - i * .35), (.6, 0, .85), (90, 0, 10), 120)
    lade('s_grille', (-1.9, -.6, .1), (4, -4, 10), 1.0, .15); kamera((0, -6.4, .1), (.1, 0, .02), 42, 6, (.4, -.4, 0))
@szene
def arzt():
    s = himmel('gift', .55, spiegel=True); licht(s, 7, 1.3, 4); lade('s_karawane', (.3, 0, .1), (10, -8, 26), 4.0, 0, ton='#fff0d0', glut=.5); g = leucht('#ffd020', 14); d = metall('#33342f', .4, .5); E = None
    for i in range(16):
        a = i * TAU / 16; p = V((.3 + 2.35 * math.cos(a), .2 + 1.6 * math.sin(a), .05 - .42 * math.cos(a) + .22 * math.sin(a)))
        if E is None: E = leer(p); alles(E, lambda: (ball(.055, d, (0, 0, 0), (1, 1, .7)), ball(.028, g, (0, 0, .05)), ring(.07, .006, g)))
        else: kopie(E, p, (10, 10, 0))
    e = leer((-1.35, -2.2, -.32), (0, 12, 26), .8); gb = lack('#e8c020', .5, .8); sw = einfach('sw', '#15140f', .6)
    def f(): kiste(.95, .03, .56, gb, bev=.02); kiste(.88, .01, .49, sw, (0, -.016, 0), bev=.01); kiste(.86, .01, .47, gb, (0, -.019, 0), bev=.01); schrift('QUARANTÄNE', .115, sw, (0, -.026, .12), (90, 0, 0), .001, ENG); schrift('ABSTAND HALTEN', .062, sw, (0, -.026, .01), (90, 0, 0), .001, ENG); [ring(.05, .012, sw, (.055 * math.cos(a), -.026, -.13 + .055 * math.sin(a)), (90, 0, 0), 40) for a in (pi / 2, pi / 2 + 2.09, pi / 2 + 4.19)]; rohr([(-.3, .03, .28), (.3, .03, .28)], .02, d)
    alles(e, f); flaeche((-2.2, -4.5, .8), (-1.3, -2, -.3), 26, .6, '#fff0d0'); kamera((0, -6.8, .1), (0, 0, 0), 42, 5, (-.6, -1.6, 0))
@szene
def hochzeit():
    s = himmel('meridian', .75); licht(s, 7, 1.5, 4, '#ffe0d0'); lade('s_falk', (-1.75, .2, .12), (0, 0, 8), 2.1, 0, ton='#fff4e8'); lade('s_grille', (1.7, .2, .12), (0, 0, 172), 2.0, 0, ton='#fff4e8'); we = einfach('weiss', '#f8f2ea', .5, Sheen_Weight=.5); li = leucht('#ffc070', 24); g = rnd
    for k in range(3):
        A, B = V((-1.5 + .12 * k, -.55 - .12 * k, .62 + .05 * k)), V((1.5 - .12 * k, -.55 - .12 * k, .62 + .05 * k)); P = [A.lerp(B, t) + V((0, 0, (-.34 - .26 * k) * math.sin(pi * t))) for t in np.linspace(0, 1, 42)]; tube(P, .004, we); [ball(.017 if i % 2 else .024, li if i % 2 else MAT.setdefault('ro' + str(i % 3), einfach('ro', ('#e87a94', '#f4c0c8', '#f8efe4')[i % 3], .6)), p) for i, p in enumerate(P)]
    a = astronaut((-.24, -1.55, -.92), (0, 0, 62), .66, dict(arm_l=(16, 8, 24), arm_r=(58, 4, 24), bein_l=(3, 4, 5), bein_r=(-3, 4, 5)), '#2a2c36', '#c8a860', '#c8a860'); b = astronaut((.24, -1.55, -.92), (0, 0, -62), .66, dict(arm_l=(58, 4, 24), arm_r=(16, 8, 24), bein_l=(3, 4, 5), bein_r=(-3, 4, 5)), '#f4efe8', '#e87a94', '#e8c8a0')
    P, n = [], 36; g2 = np.random.default_rng(4)
    for i in range(16):
        t = i / 15
        for j in range(n): x = (j / (n - 1) - .5); P.append((.34 + .10 * t + .62 * t, -1.52 + x * (.20 + .42 * t), .14 - .95 * t ** .8 + .035 * math.sin(j * .9 + t * 3) * t + .12 * t * t))
    q = netz('schleier', P, [[i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j] for i in range(15) for j in range(n - 1)], None, einfach('tuell', '#ffffff', .9, Alpha=.34, Sheen_Weight=1.)); zyl(1.35, .05, metall('#8a8078', .3, .4), (0, -1.5, -.97)); ring(1.35, .012, li, (0, -1.5, -.94))
    for i in range(140): q = kiste(.022, .016, .001, MAT['ro' + str(i % 3)], (g.normal() * 1.2, -1.6 + g.normal() * .7, g.normal() * .55), tuple(g.random(3) * 360), 0)
    punkt((0, -2.4, .5), 9, '#ffd0a0', .3); kamera((0, -6.2, -.05), (0, 0, -.12), 40, 4, (0, -1.6, 0))
@szene
def hehler():
    s = himmel('glut', .55, .7); d = metall('#2e2a28', .5, .7); wandfeld(8, 3.4, (0, 2.4, 1.5), (0, 0, 0), 11, '#4a3a30', '#ff7a30', .16, (10, 4)); kiste(9, 6, .1, d, (0, 0, -.05)); g = np.random.default_rng(8); h = holz('#5a4028', '#22160c', 1, .6); G_ = messing()
    def kis(x, y, z, a, o=False):
        e = leer((x, y, z), (0, 0, a)); 
        def f(): [kiste(.9, .035, .075, h, (0, q * .29, .08 + i * .09), bev=.006) for q in (-1, 1) for i in range(5)]; [kiste(.035, .58, .075, h, (q * .44, 0, .08 + i * .09), bev=.006) for q in (-1, 1) for i in range(5)]; [kiste(.05, .05, .5, h, (a_ * .43, b * .28, .25), bev=.006) for a_ in (-1, 1) for b in (-1, 1)]; kiste(.88, .58, .03, h, (0, 0, .03)); (not o) and [kiste(.9, .10, .03, h, (0, -.24 + i * .12, .50), bev=.006) for i in range(5)]
        alles(e, f); return e
    kis(-1.15, .3, 0, 14, True); kis(1.35, .8, 0, -12); kis(1.30, .85, .53, 6); kis(-2.4, 1.0, 0, 30); [kiste(.9, .10, .03, h, (-.42, -.15 + i * .02, .05 + .02 * i), (0, 0, 40 + 22 * i), .006) for i in range(3)]; ob = obsidian(5, sc=9)
    for i in range(9): a = g.random() * 6; kristall(.035 + .03 * g.random(), .3 + .25 * g.random(), ob, (-1.15 + g.normal() * .17, .3 + g.normal() * .10, .22), (g.normal() * .4, g.normal() * .4, 1), 5, seed=i)
    punkt((-1.15, .25, .72), 9, '#5ff0dc', .08); [zyl(.09, .20, MAT.setdefault('fl%d' % (i % 3), einfach('fl', ('#3a7a4a', '#8a5a20', '#6a2a3a')[i % 3], .05, Transmission_Weight=.8)), (.95 + i * .16, .45, 1.14 if i < 4 else .1), r2=.03) for i in range(5)]
    li = zyl(.16, .10, d, (0, .4, 2.62), r2=.05); ball(.05, leucht('#ffc070', 50), (0, .4, 2.55)); punkt((0, .4, 2.45), 260, '#ffc890', .08); flaeche((2.6, -3.2, 2.4), (.2, .6, .7), 110, 1.4, '#ffd8b0'); astronaut((.12, .75, 0), (0, 0, -6), .92, dict(arm_l=(34, 34, 60), arm_r=(20, 40, 78), bein_l=(2, 7, 4), bein_r=(-2, 7, 4)), '#4a3a34', '#a8281a', '#b84a2a', False); flaeche((-3, -3, 2), (0, .5, .8), 90, 1.2, '#ff8a50'); kamera((.1, -3.6, 1.25), (0, .5, .84), 30, 2.8, (-.3, .3, .8)); return dict(spp=128)
@szene
def duell():
    s = himmel('glut', .7, spiegel=True); licht(s, 8, 1.2, 5, (1, .86, .7)); lade('s_korsar', (-1.55, .1, .1), (6, 0, 6), 2.5, .12); lade('s_hellebarde', (1.65, .1, .1), (-6, 0, 174), 2.5, .12); lade('s_grille', (0, 3.4, .85), (0, 0, 40), 1.1, 0); truemmer(60, (0, 1.4, 0), (3, 1, .8), .04)
    w = einfach('tuch', '#f0e8da', .7, Sheen_Weight=.4); P = [(x * .34, -1.35 + .05 * math.sin(x * 7 + z * 3), .30 + z * .24 + .04 * math.sin(x * 5)) for z in np.linspace(-.5, .5, 14) for x in np.linspace(-.5, .5, 18)]; q = netz('tuch', P, [[i * 18 + j, i * 18 + j + 1, (i + 1) * 18 + j + 1, (i + 1) * 18 + j] for i in range(13) for j in range(17)], None, w); astronaut((-.05, -1.35, -.86), (0, 0, 8), .52, dict(arm_l=(10, 158, 6), arm_r=(10, 30, 10), bein_l=(4, 6, 10), bein_r=(-4, 6, 14)), acc='#e8e0d0'); q.location = (.26, .0, .0); kamera((0, -6.8, .05), (0, 0, .02), 42, 6, (0, -.8, 0))
@szene
def schuldner():
    s = himmel('gasrot', .65); licht(s, 8, 1.3, 4); w = lack('#d86a1a', .4, .8); d = metall('#3a3c40', .4, .6); e = leer((-1.15, -1.9, -.18), (14, -18, 22), .62)
    def f():
        dreh([(0, -.86), (.30, -.84), (.44, -.68), (.52, -.4), (.52, .35), (.42, .62), (.20, .80), (0, .84)], w, (0, 0, 0), (0, 90, 0)); [ring(.53, .03, d, (x, 0, 0), (0, 90, 0)) for x in (-.4, .35)]; zyl(.20, .06, d, (0, -.50, .06), (90, 0, 0)); zyl(.155, .07, leucht('#ffc880', 1.8), (0, -.505, .06), (90, 0, 0)); ball(.075, einfach('kopf', '#1a1410', .8), (0, -.53, .04), (1, .3, 1.15)); schrift('RETTUNGSKAPSEL 2', .06, einfach('w', '#f4efe4', .6), (-.02, -.50, -.24), (74, 0, 0), .001, ENG); [zyl(.09, .16, d, (-.92, y, z), (0, 90, 0), r2=.05) for y in (-.18, .18) for z in (-.18, .18)]; ball(.035, leucht('#ff3018', 60), (.2, -.1, .56))
    alles(e, f); lade('s_mantis', (1.5, .6, .42), (10, 6, 200), 2.2, .4); lade('s_mantis', (2.4, 3.0, -.55), (-10, 4, 196), 2.2, .4); q = V((.55, .3, .3)); strahl((.75, .3, .35), V((-1.15, -1.9, -.18)) - V((.75, .3, .35)), 3.1, .03, '#dfeaff', .22, .55, 1.2); flaeche((.6, -.6, .4), (-1.15, -1.9, -.18), 60, .3, '#e4eeff'); truemmer(40, (-1.4, -.4, 0), (1.2, .8, .6), .03); kamera((0, -6.6, .1), (0, 0, 0), 42, 5, (-.8, -1.5, 0))
@szene
def werkstatt():
    s = himmel('halden', .65, spiegel=True); licht(s, 6, 1.2, 4); lade('s_einsiedler', (1.35, 1.5, .25), (4, -4, 196), 3.2, 0); lade('s_falk', (-.75, -.2, -.1), (14, 6, 30), 2.3, 0, russ=.6); o = lack('#e09a20', .4, .8); d = metall('#4a4d52', .35, .5)
    def arm(P): [rohr([P[i], P[i + 1]], .035 - .006 * i, o) for i in range(len(P) - 1)]; [ball(.055 - .007 * i, d, p) for i, p in enumerate(P)]
    arm([(1.1, .4, .65), (.5, -.1, 1.0), (-.15, -.45, .55), (-.35, -.5, .28)]); arm([(1.0, .4, -.35), (.45, -.5, -.72), (-.15, -.75, -.38), (-.3, -.62, -.16)]); g = rnd
    for p in ((-.35, -.52, .24), (-.3, -.64, -.14)):
        ball(.022, leucht('#e8f4ff', 160), p); punkt(V(p) + V((0, -.12, 0)), 22, '#bfe0ff', .03)
        for i in range(70): v = V((g.normal(), -abs(g.normal()) * .7, g.normal() - .2)).normalized(); r = .08 + .5 * g.random() ** 2; tube([V(p) + v * r, V(p) + v * (r + .03 + .05 * g.random())], .0022, MAT.setdefault('fu', leucht('#ffb860', 22)))
    astronaut((-1.55, -1.5, -.62), (6, -8, 215), .42, dict(arm_l=(80, 20, 30), arm_r=(90, 5, 10), bein_l=(30, 10, 50), bein_r=(-10, 10, 40)), acc='#e09a20'); kamera((0, -6.4, .05), (.05, 0, 0), 42, 5, (-.6, -.6, 0))
@szene
def lauscher():
    s = himmel('omphalos', .6); licht(s, 6, 1, 4, '#cfe0ff'); w = lack('#8a9098', .4, .7); d = metall('#33363c', .4, .5); e = leer((.75, .3, .05), (18, 0, -34), 1.02)
    def f():
        q = dreh([(k * 1.35, k * k * .55) for k in np.linspace(.03, 1, 30)], w, (0, 0, 0), (90, 0, 0), 96); q.modifiers.new('d', 'SOLIDIFY').thickness = .02; ring(1.36, .025, d, (0, -.55, 0), (90, 0, 0)); [rohr([(1.0 * math.cos(a), -.32, 1.0 * math.sin(a)), (0, -1.25, 0)], .015, d) for a in (.5, 2.6, 4.7)]; zyl(.12, .2, d, (0, -1.28, 0), (90, 0, 0)); ball(.05, leucht('#ff5a30', 40), (0, -1.42, 0)); [rohr([(1.35 * k * math.cos(a), -.55 * k * k - .012, 1.35 * k * math.sin(a)) for k in np.linspace(.1, 1, 14)], .008, d) for a in np.arange(12) * TAU / 12]; [ring(1.35 * k, .007, d, (0, -.55 * k * k - .012, 0), (90, 0, 0)) for k in (.3, .55, .8)]; zyl(.3, .5, d, (0, .3, 0), (90, 0, 0)); [kiste(1.5, .02, .34, einfach('solar', '#16264a', .15, .4), (x * 1.25, .62, 0), (20, 0, 0), .006) for x in (-1, 1)]
    alles(e, f); g = rnd; t = leucht('#8ff0d8', 2.2)
    for i in range(30): z = -.9 + i * .062; q = schrift(''.join(g.choice(list('01ABCDEF7#/:. '), 26)), .055, t, (-2.05 + .1 * math.sin(i), -.3, z), (90, 0, 14), .0002, FD + 'consola.ttf')
    lade('s_mantis', (-.5, 4, -.75), (0, 0, 20), 1.2, .1); kamera((0, -6.4, .1), (0, 0, 0), 42, 5, (.5, -.6, 0))
@szene
def katze():
    himmel('leer', .3, .15, grund='#05070a'); d = metall('#33373d', .5, .6); kiste(7, 5, .1, d, (0, .6, -.05)); wandfeld(7, 3, (0, 2.4, 1.4), (0, 0, 0), 5, '#3d4650', '#ff9a40', .14, (9, 3)); container('#46606e', (-1.45, 1.3, .53), (0, 0, 6), .9); container('#a8582c', (1.35, 1.2, .53), (0, 0, -8), .9, 'EE-07'); container('#8a8a80', (-1.2, 1.35, 1.52), (0, 0, -4), .85); g = rnd; h = holz('#7a5a34', '#3a2612', 1, .6); [kiste(.6, .5, .42, h, p, r, .01) for p, r in (((-.72, .1, .21), (0, 0, 12)), ((.95, -.1, .21), (0, 0, -16)), ((.92, -.06, .60), (0, 0, 9)))]; [kiste(.62, .012, .04, MAT.setdefault('ei', metall('#4a4440')), (-.72 + .05 * i, .1 - .26, .12 + i * .18), (0, 0, 12)) for i in range(2)]
    f = M('fell'); n = f.noise(9, 6, .6, dist=.6); f.P(Base_Color=f.mix(f.ramp(n, (.42, (0, 0, 0)), (.52, (1, 1, 1))), hexc('#c4743a'), hexc('#6a3614')), Roughness=.85, Sheen_Weight=.8, Sheen_Roughness=.4); K = leer((.10, -.35, 0), (0, 0, -14), 1.25); L = []
    def kap(A, B, a, b): [L.append((V(A).lerp(V(B), i / 12), a + (b - a) * i / 12)) for i in range(13)]
    kap((0, .16, .13), (0, .0, .30), .125, .085); kap((0, .0, .30), (0, -.05, .40), .075, .06); kap((0, -.05, .445), (0, -.065, .445), .078, .072); kap((0, -.12, .425), (0, -.135, .42), .036, .028); kap((-.045, -.06, .26), (-.045, -.09, .03), .038, .026); kap((.045, -.06, .26), (.045, -.09, .03), .038, .026); kap((-.09, .10, .09), (-.09, -.05, .035), .066, .036); kap((.09, .10, .09), (.09, -.05, .035), .066, .036); [L.append((V((-.045 + .09 * k, -.11, .022)), .028)) for k in (0, 1)]; [L.append((V((.10 + .16 * math.sin(t * 2.6), .20 - .34 * t, .035 + .02 * t)), .030 - .008 * t)) for t in np.linspace(0, 1, 26)]
    bm = bmesh.new(); [bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r, matrix=Matrix.Translation(p)) for p, r in L]; [bmesh.ops.create_cone(bm, segments=12, radius1=.032, radius2=.004, depth=.075, matrix=Matrix.Translation((x, -.045, .528)) @ Euler((.12, x * 4.5, 0)).to_matrix().to_4x4() @ Matrix.Diagonal((1, .5, 1, 1))) for x in (-.045, .045)]; o = _o(bm, f.m, 0, 'katze'); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .007; m.use_smooth_shade = True; m = o.modifiers.new('s', 'SMOOTH'); m.iterations = 6; m.factor = .5; o.parent = K
    ha = o.modifiers.new('h', 'PARTICLE_SYSTEM'); ps = o.particle_systems[0].settings; ps.type = 'HAIR'; ps.count = 26000; ps.hair_length = .026; ps.brownian_factor = .012; ps.normal_factor = .012; ps.object_align_factor = (0, .012, -.014); ps.radius_scale = .0006 / .01 * .1; ps.root_radius = .5; ps.tip_radius = .05; ps.child_type = 'NONE'
    gl = M('auge'); gl.P(Base_Color=hexc('#d8e84a'), Roughness=.03, Emission_Color=hexc('#c8f04a'), Emission_Strength=.9)
    for x in (-.034, .034): q = ball(.0165, gl.m, (x, -.124, .458)); q.parent = K; q = ball(.010, einfach('pup', '#050505', .05), (x * 1.0, -.1345, .458), (.42, .6, 1.2)); q.parent = K
    q = ball(.008, einfach('nase', '#d88a80', .4), (0, -.163, .430), (1.2, .7, .8)); q.parent = K; [setattr(rohr([(x * .012, -.158, .418), (x * .10, -.150, .430 + y * .02)], .0007, einfach('schn', '#f4f0e8', .5)), 'parent', K) for x in (-1, 1) for y in (-1, 0, 1)]
    zyl(.13, .05, metall('#9aa0a6', .3, .4), (-.36, -.62, .025), r2=.11); ball(.11, einfach('milch', '#f4f2ea', .2), (-.36, -.62, .044), (1, 1, .12)); becher((.48, -.72, .0), (0, 90, 30), '#b8c0c4', 1.); punkt((-.5, -1.7, 1.4), 70, '#ffd8a8', .06, 46, (.05, -.35, .25)); flaeche((2.6, .4, 2.2), (.1, -.3, .3), 60, .6, '#7fb8ff'); flaeche((-.2, .6, 2.9), (0, 2, .6), 90, 1.6, '#ffc890'); kamera((-.12, -2.75, .52), (.05, 0, .42), 36, 1.8, (.08, -.5, .5)); return dict(spp=160)
@szene
def lotse():
    himmel('leer', .3, .2, grund='#040406'); m = messing('#b88a48', .25); d = metall('#26231f', .45, .6); kiste(8, 6, .1, d, (0, .6, -.05)); wandfeld(8, 3.6, (0, 2.6, 1.7), (0, 0, 0), 8, '#322c26', '#ffa040', .2, (10, 4)); dreh([(.98, 0), (1.0, .10), (.92, .24), (.86, .26)], m, n=96); dreh([(.86, 2.42), (.92, 2.44), (1.0, 2.56), (.80, 2.72), (.3, 2.80), (0, 2.82)], m, n=96); gl = glas('#fff4e0', .0, 1.05); q = dreh([(.86, .24), (.86, 2.44)], gl, n=96); q.modifiers.new('d', 'SOLIDIFY').thickness = .02; [rohr([(.90 * math.cos(a), .90 * math.sin(a), .2), (.90 * math.cos(a), .90 * math.sin(a), 2.48)], .022, m) for a in np.arange(8) * TAU / 8 + .2]
    g = rnd; [rohr([V((x, .6, 2.6)) + V((.35 * x * k / 8, k * .22, .5 * math.sin(k * .5) - .08 * k)) for k in range(9)], .05 + .03 * g.random(), d) for x in (-.8, -.4, 0, .4, .8)]; dunst(.42, (1.6, 1.6, 2.1), (1, .58, .20), .2, (0, 0, 1.34)); punkt((0, .3, .35), 90, '#ff9a30', .3); punkt((0, .2, 2.3), 60, '#ffb050', .3)
    ha = einfach('haut', '#b8876a', .5, Subsurface_Weight=.3); L = []; K = leer((0, 0, 1.18), (0, 0, 16), 1.18)
    def kap(A, B, a, b): [L.append((V(A).lerp(V(B), i / 14), a + (b - a) * i / 14)) for i in range(15)]
    kap((0, 0, .60), (0, -.02, .62), .125, .12); kap((0, -.03, .50), (0, .0, .34), .055, .05); kap((-.12, .02, .29), (.12, .02, .29), .055, .055); kap((0, .02, .28), (0, .04, -.10), .115, .085); [kap((x * .15, .02, .28), (x * .26, -.05, .05), .04, .03) or kap((x * .26, -.05, .05), (x * .15, -.24, -.02), .03, .02) or kap((x * .07, .04, -.12), (x * .12, -.20, -.32), .06, .042) or kap((x * .12, -.20, -.32), (x * .05, .02, -.60), .042, .026) for x in (-1, 1)]
    o = schar(L, ha); mo = o.modifiers.new('r', 'REMESH'); mo.mode = 'VOXEL'; mo.voxel_size = .012; mo.use_smooth_shade = True; mo = o.modifiers.new('s', 'SMOOTH'); mo.iterations = 8; o.parent = K; [setattr(ball(.016, leucht('#ffd070', 30), (x * .045, -.128, .61)), 'parent', K) for x in (-1, 1)]; [setattr(rohr([(x, .08, .60), (x * 1.8, .18, .85), (x * 1.2, .2, 1.05)], .012, d), 'parent', K) for x in (-.09, -.03, .03, .09)]
    astronaut((-1.75, -.9, 0), (0, 0, 122), .95, dict(arm_l=(10, 10, 14), arm_r=(24, 16, 30), bein_l=(3, 5, 5), bein_r=(-3, 5, 5)), licht_=False); flaeche((3.4, -2, 2.6), (0, 0, 1.2), 34, 1, '#8fb0ff'); kamera((-.25, -5.0, 1.45), (-.1, 0, 1.32), 34, 3, (-.1, -.7, 1.2)); return dict(spp=160)
@szene
def postboje():
    s = himmel('teal', .65, spiegel=True); licht(s, 8, 1.4, 4, (1, .92, .8)); r = lack('#c0301c', .35, .9); d = metall('#54575c', .4, .5); w = einfach('w', '#f2ead8', .6); g = np.random.default_rng(9); e = leer((.45, 0, .02), (8, -9, -16), .92)
    def f():
        kiste(1.0, .62, 1.15, r, (0, 0, 0), bev=.05); q = zyl(.5, .60, r, (0, 0, .55), (90, 0, 0), 64); q.scale = (1, .62, 1); kiste(.62, .03, .10, einfach('sch', '#0a0808', .9), (0, -.315, .34), bev=.01); kiste(.72, .06, .05, d, (0, -.33, .43), (20, 0, 0), .012); schrift('POST', .24, w, (0, -.318, .06), (90, 0, 0), .003, ENG); schrift('Freibund · Linie Halden', .062, w, (0, -.318, -.16), (90, 0, 0), .001, HAND); ring(.10, .012, w, (-.10, -.318, -.36), (90, 0, 0), 40); [kiste(.26, .006, .012, w, (.10, -.316, -.36 + k * .045), bev=.002) for k in (-1, 0, 1)]
        [kiste(1.35, .02, .62, einfach('sol', '#14264c', .12, .5), (x * 1.32, .1, .1), (0, 0, x * 8), .01) for x in (-1, 1)]; [rohr([(x * .5, .1, .1), (x * .68, .1, .1)], .03, d) for x in (-1, 1)]; rohr([(.3, 0, 1.0), (.3, 0, 1.42)], .012, d); ball(.04, leucht('#ffb040', 50), (.3, 0, 1.46)); zyl(.32, .16, d, (0, 0, -.64), r2=.4)
        for i in range(5): kiste(.28, .30, .008, w, (-.18 + i * .09, -.42, .36 + i * .012), (24 - i * 9, g.normal() * 12, g.normal() * 20), .002)
    alles(e, f); si = einfach('siegel', '#9a1a14', .35)
    for i in range(46):
        q = leer((g.normal() * 1.9 - .5, -1.0 + g.normal() * 1.1, g.normal() * .75), tuple(g.random(3) * 360), .75 + .5 * g.random()); pa = MAT.setdefault('pa%d' % (i % 4), einfach('pa', ('#efe4c8', '#e8d8b0', '#dfe6ee', '#f2ddd0')[i % 4], .7)); [setattr(o, 'parent', q) for o in (kiste(.25, .16, .005, pa, bev=.001), zyl(.018, .004, si, (0, 0, .005)), rohr([(-.123, .078, .0035), (0, .0, .0045), (.123, .078, .0035)], .0012, einfach('kl', '#b8a888', .8) if i == 0 else MAT.setdefault('kl', einfach('kl', '#b8a888', .8))))]
    kamera((0, -5.8, .1), (.05, 0, .10), 42, 4, (.3, -.5, 0))

# ==================== Ruinen ====================
@szene
def ruine1():
    s = himmel('lochfern', .6); licht(s, 6, 1.1, 4, '#d8e8ff'); f = fels('#3c4046', '#16181c'); brocken(3.4, f, 6, (.3, 1.6, -3.55), (1.3, 1, .82), 7, .22, 5); g = np.random.default_rng(5); o1, o2 = obsidian(4, sc=5), obsidian(1.6, '#8ff8ec', 6)
    for r in range(7):
        for c in range(11):
            x, y = -2.9 + c * .58 + (r % 2) * .29, -1.7 + r * .85; z = -.98 - .035 * ((x - .3) ** 2 + (y - 1.2) ** 2 * .9) + .12; h = .42 + .38 * g.random(); e = leer((x, y, z), (g.normal() * 5, g.normal() * 5, g.random() * 360), 1)
            def f_():
                rohr([(0, 0, 0), (.01, 0, h * .3), (.0, .01, h * .55)], .014, o1)
                for k in range(int(g.integers(6, 11))): a, t = k * 2.4, .25 + .75 * k / 10; kristall(.022 + .012 * g.random(), h * g.uniform(.28, .52), o1 if k % 3 else o2, (0, 0, h * .55 * t), (math.cos(a) * .9, math.sin(a) * .9, .8 + t), 4, .5, k)
            if not (r == 1 and c == 6): alles(e, f_)
    e = leer((.92, -.85, -.92)); alles(e, lambda: [rohr([(0, 0, 0), (0, 0, .16)], .016, o1), kristall(.03, .22, o2, (.14, -.10, .02), (1, -.5, .15), 4, .5)]); astronaut((1.35, -1.55, -1.0), (0, 0, 144), .50, dict(arm_l=(50, 10, 20), arm_r=(10, 20, 20), bein_l=(0, 6, 4), bein_r=(0, 6, 4), kopf=(20, 0))); [punkt((x, y, -.4), 5, '#5ff0dc', .15) for x, y in ((-1.6, 0), (.4, 1.4), (2.0, .5))]; kamera((0, -6.2, .40), (.1, 0, -.42), 38, 4, (.4, -1.1, -.6)); return dict(spp=128)
@szene
def ruine2():
    himmel('leer', .3, .25, grund='#04070a'); o = obsidian(3.5, sc=1.4); f = fels('#2e3338', '#101316', 1.5); kiste(16, 14, .3, f, (0, 2, -.15)); g = np.random.default_rng(4)
    for i in range(9): x = -5.4 + i * 1.35; kristall(.55, 5.2 + g.random(), o, (x, 5.2 + g.normal() * .2, -.2), (g.normal() * .06, -.10, 1), 5, .2, i)
    for x in (-1, 1): [kristall(.5, 4.6, o, (x * 4.6, i * 1.7 - 1.2, -.2), (-x * .22, 0, 1), 5, .2, i + 20) for i in range(4)]
    dreh([(0, .80), (1.50, .80), (1.56, .86), (1.48, .92), (0, .92)], o, (0, 1.2, 0), n=7); dreh([(.7, 0), (.35, .3), (.3, .6), (.6, .82)], o, (0, 1.2, 0), n=7); st = metall('#4a4e55', .3, .3)
    for i in range(7):
        a = -pi / 2 + i * TAU / 7; k = 2.35 if i != 1 else 3.1; e = leer((k * math.cos(a), 1.2 + k * .95 * math.sin(a), 0), (0, 0, math.degrees(a) + 90 + (26 if i == 1 else 0)), 1.25)
        if i == 0: continue
        alles(e, lambda: (kristall(.30, .60, o, (0, 0, 0), n=6, sp=.02, seed=i), kristall(.26, 1.75, o, (0, -.22, .30), (0, -.22, 1), 5, .35, i + 3)))
    k = metall('#3f6a64', .22, .5, .5); dreh([(0, .93), (.12, .93), (.05, .98), (.05, 1.03), (.17, 1.12), (.21, 1.24), (.18, 1.36), (.185, 1.36), (.215, 1.24), (.165, 1.10)], k, (0, 1.2, 0), n=48, s=1.); ball(.185, leucht('#7ffbe8', 3), (0, 1.2, 1.29), (1, 1, .06)); punkt((0, 1.0, 1.65), 26, '#8ffbe8', .08); strahl((0, 1.2, 1.3), (.06, 0, 1), 1.5, .13, '#c8fff6', .5, .34, 1.4); punkt((0, 2.6, 3.6), 520, '#6fd8d0', .6); flaeche((-3.5, -2.5, 3.2), (0, 1, .8), 150, 1, '#ffc890')
    astronaut((-1.75, -1.0, 0), (0, 0, 140), .72, dict(arm_l=(10, 14, 18), arm_r=(66, 6, 20), bein_l=(3, 6, 5), bein_r=(-3, 6, 5))); kamera((.35, -4.6, 1.75), (0, 1.2, 1.12), 28, 4, (0, .8, 1.2)); return dict(spp=160)
@szene
def treppe():
    s = himmel('ithwelt', .45, .5); licht(s, 4, .7, 4, '#cfe4ff'); o = obsidian(3, sc=1.6); f = fels('#4a4e54', '#1a1c20', 1.2)
    for i in range(22): w = 3.6; kiste(w, .62, .34, f if i % 4 else o, (.2, -.6 + i * .52, -.95 - i * .30), bev=.012); 
    for x in (-1, 1): [kristall(.42, 3.4 - .02 * i, o, (.2 + x * 2.25, -.8 + i * 1.05, -2.3 - i * .52), (x * .12, 0, 1), 5, .25, i + (9 if x > 0 else 0)) for i in range(9)]
    li = leucht('#5ff5e0', 6); [rohr([(.2 + x * 1.72, -.85, -.76), (.2 + x * 1.72, 10.6, -7.3)], .018, li) for x in (-1, 1)]; punkt((.2, 8, -4.3), 2600, '#4ff0dc', 1.); punkt((.2, 2.5, -1.2), 60, '#5ff0dc', .3); dunst(.03, (8, 16, 9), (.6, 1, .95), .4, (0, 5, -4)); astronaut((.55, -.72, -.78), (0, 0, 176), .42, dict(arm_l=(8, 10, 14), arm_r=(14, 14, 24), bein_l=(3, 5, 5), bein_r=(-3, 5, 5))); astronaut((-.05, -.40, -.78), (0, 0, 196), .42, dict(arm_l=(40, 10, 40), arm_r=(14, 14, 24), bein_l=(3, 5, 5), bein_r=(12, 5, 24)), acc='#7a5ac0'); kamera((.1, -4.4, 1.35), (.15, 1.4, -1.1), 32, 6, (.2, -.5, -.6)); return dict(spp=160)
@szene
def bibliothek():
    himmel('leer', .3, .2, grund='#03060a'); o = obsidian(1.6, sc=1.8); f = einfach('boden', '#0b1014', .10); kiste(12, 24, .2, f, (0, 8, -.1)); g = np.random.default_rng(3); C_ = ['#5ff0e0', '#8fd8ff', '#c8fff4', '#ffc878']; T = [einfach('t%d' % i, c, .05, Transmission_Weight=.35, Emission_Color=hexc(c), Emission_Strength=(.30, .16, .7, 1.1)[i]) for i, c in enumerate(C_)]
    P = {i: ([], []) for i in range(4)}
    for x in (-1, 1):
        for b in range(10):
            y0 = -1.6 + b * 1.7; kristall(.20, 5.2, o, (x * 1.62, y0 - .85, -.2), (0, 0, 1), 5, .2, b); [kiste(.42, 1.5, .04, o, (x * 1.75, y0, .35 + k * .62), bev=.006) for k in range(7)]
            for k in range(7):
                y = y0 - .70
                while y < y0 + .68:
                    h, w = g.uniform(.30, .52), g.uniform(.012, .03)
                    if g.random() < .86: q = P[int(g.choice(4, p=(.55, .3, .12, .03)))]; n = len(q[0]); X = x * 1.72; q[0].extend([(X + a * .16, y + b_ * w / 2, .37 + k * .62 + c * h) for a in (-1, 1) for b_ in (-1, 1) for c in (0, 1)]); q[1].extend([[n + j for j in v] for v in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (1, 5, 7, 3), (0, 2, 6, 4))])
                    y += w + g.uniform(.012, .045)
    [netz('tafeln', *P[i], None, T[i], glatt=False) for i in range(4)]; [punkt((0, y, 3.2), 34, '#8ff0e4', .3) for y in (1, 5, 10)]; punkt((0, 15, 2), 320, '#7ff4e4', .6); a = astronaut((.12, .55, 0), (0, 0, 30), .88, dict(arm_l=(10, 10, 14), arm_r=(64, 4, 62), bein_l=(3, 5, 5), bein_r=(-3, 5, 5), kopf=(16, 0))); kiste(.02, .20, .34, T[3], (-.18, .10, 1.08), (0, 10, 30), .003); punkt((-.2, .0, 1.12), 5, '#ffc878', .05); kamera((-.35, -3.3, 1.35), (.0, 2, 1.32), 28, 3.5, (0, .5, 1)); return dict(spp=160)
@szene
def waage():
    himmel('leer', .3, .3, grund='#05070a'); o = obsidian(2.4, sc=1.6); m = messing('#c9a45a', .22); f = fels('#33383c', '#131517', 1.4); kiste(16, 14, .3, f, (0, 2, -.15)); [kristall(.5, 5.5, o, (-5.6 + i * 1.6, 5.4, -.2), (0, -.06, 1), 5, .2, i) for i in range(8)]; kristall(.34, 3.3, o, (0, 1, 0), (0, 0, 1), 6, .16, 40); dreh([(.95, 0), (.9, .14), (.5, .24), (.36, .3)], o, (0, 1, 0), n=6); w = math.radians(13); D_ = V((math.cos(w), 0, math.sin(w))); M_ = V((0, .62, 2.95)); [rohr([M_ + D_ * t * 2.1 + V((0, 0, .10 * math.cos(t * pi / 2))) for t in np.linspace(-1, 1, 30)], .055, m)]; ball(.15, leucht('#7ffbe8', 5), M_ + V((0, -.02, .08)))
    for x in (-1, 1):
        A = M_ + D_ * x * 2.1; z = A.z - 1.62; [rohr([A, (A.x + .62 * math.cos(a), A.y + .62 * math.sin(a), z)], .010, m) for a in (.5, 2.6, 4.7)]; q = dreh([(0, -.12), (.4, -.09), (.64, .0), (.68, .03)], m, (A.x, A.y, z), n=64); q.modifiers.new('d', 'SOLIDIFY').thickness = .02
        if x > 0: kr = einfach('licht', '#bffff4', .05, Emission_Color=hexc('#7ffbe8'), Emission_Strength=2.2); 
        else: [kristall(.07 + .05 * rnd.random(), .3 + .35 * rnd.random(), o, (A.x + rnd.normal() * .18, A.y + rnd.normal() * .16, z - .08), (rnd.normal() * .5, rnd.normal() * .5, 1), 5, .3, i) for i in range(12)]
    punkt((0, -.3, 3.0), 60, '#8ffbe8', .15); flaeche((-3, -3, 3.6), (0, .6, 1.4), 420, 1.6, '#bfe0ff'); flaeche((3.6, -2, 1.4), (1.6, .6, 1.2), 160, 1, '#ffc890'); flaeche((0, 3.4, 4.6), (0, 6, 1), 300, 2, '#6fd8d0'); astronaut((1.25, -.75, 0), (0, 0, 150), .92, dict(arm_l=(96, 0, 20), arm_r=(88, 6, 26), bein_l=(3, 6, 5), bein_r=(-3, 6, 5), kopf=(-14, 0))); container('#b0562a', (1.42, -.02, 1.30), (0, 0, 20), .16); kamera((.0, -5.4, 1.9), (0, 1, 1.95), 25, 4, (0, .4, 1.6)); return dict(spp=128)
@szene
def schlaefer():
    himmel('leer', .3, .25, grund='#04060a'); o = obsidian(2.2, sc=1.6); f = fels('#2c3136', '#0f1114', 1.4); kiste(14, 12, .3, f, (0, 2, -.15)); g = np.random.default_rng(6); [kristall(.45 + .25 * g.random(), 3.6 + 2 * g.random(), o, (-5 + i * 1.12, 4.4 + g.normal() * .4, -.3), (g.normal() * .15, -.12, 1), 5, .3, i) for i in range(10)]; e = leer((0, .9, 0), (0, 0, -16)); eg = einfach('eis2', '#d8fff8', .03, Transmission_Weight=1., IOR=1.10); fi = obsidian(5, '#8ffff0', 5)
    def f_():
        kristall(1.02, .62, o, (0, 0, 0), n=8, sp=.03, seed=3).scale = (1.55, .75, 1); q = kiste(2.6, .95, .74, eg, (0, 0, .97), bev=.10); L = []
        def kap(A, B, a, b): [L.append((V(A).lerp(V(B), i / 16), a + (b - a) * i / 16)) for i in range(17)]
        kap((-.95, 0, .92), (-.80, 0, .93), .10, .13); kap((-.80, 0, .93), (-.62, 0, .90), .06, .05); kap((-.55, -.17, .90), (-.55, .17, .90), .07, .07); kap((-.55, 0, .90), (.05, 0, .88), .15, .10); [kap((-.55, y * .22, .90), (-.15, y * .30, .86), .045, .035) or kap((-.15, y * .30, .86), (-.22, y * .06, 1.02), .035, .025) or kap((.05, y * .07, .88), (.60, y * .10, .88), .075, .05) or kap((.60, y * .10, .88), (1.12, y * .08, .86), .05, .03) for y in (-1, 1)]
        b = schar(L, fi); mo = b.modifiers.new('r', 'REMESH'); mo.mode = 'VOXEL'; mo.voxel_size = .014; mo = b.modifiers.new('d', 'DECIMATE'); mo.ratio = .10; [kristall(.022, .30 + .12 * g.random(), fi, (-.98, -.07 + .035 * i, .98), (-1, (i - 2) * .16, .35), 4, .6, i) for i in range(5)]
    alles(e, f_); punkt((0, .9, 1.9), 60, '#8ffbe8', .2); punkt((-.3, .75, .60), 12, '#7ffbe8', .2); punkt((-1.9, 2.2, 2.4), 90, '#5fc8d8', .4); astronaut((1.62, -.35, 0), (0, 0, 118), .92, dict(arm_l=(56, 10, 30), arm_r=(14, 14, 24), bein_l=(3, 6, 5), bein_r=(-3, 6, 5), kopf=(18, 0))); flaeche((3.2, -2.4, 2.6), (.4, .8, .9), 140, .8, '#ffd0a0'); flaeche((-3, -1.4, 3), (0, 1, .8), 150, 1.2, '#8fd8ff'); kamera((-.2, -3.9, 1.85), (.1, .8, .95), 30, 3, (.2, .4, 1)); return dict(spp=160, bounces=10)
@szene
def chor():
    s = himmel('lochnah', .42); licht(s, 5, 1, 5, '#ffe0c0'); f = fels('#3a3f45', '#15171a', 1.2); brocken(3.6, f, 15, (0, 1.2, -4.28), (1.35, 1.1, .92), 7, .16, 3); o = obsidian(2.6, sc=2.2); H_ = (2.0, 1.55, 2.35, 1.35, 1.8); F_ = ('#5ff0e0', '#7fd8ff', '#ffd08a', '#a8a0ff', '#8fffb8')
    for i in range(5):
        a = pi + .42 + i * (pi - .84) / 4 + pi; a = math.radians(-168 + i * 39 + 180); x, y = 2.35 * math.cos(a), 1.5 + 1.5 * math.sin(a); kristall(.30, H_[i], o, (x, y, -.98), (-x * .03, .03, 1), 6, .16, i); t = leucht(F_[i], 9); [ring(.36 + .10 * k, .008 - .002 * k, t if k == 0 else leucht(F_[i], 3), (x, y, -.98 + H_[i] * (.50 + .13 * k)), (0, 0, 0), 80) for k in range(3)]; punkt((x * .8, y - .5, .1), 16, F_[i], .12); ball(.06, t, (x, y - .30, -.98 + H_[i] * .72))
    astronaut((0, -.55, -1.02), (0, 0, 180), .62, dict(arm_l=(20, 46, 10), arm_r=(20, 46, 10), bein_l=(2, 7, 4), bein_r=(-2, 7, 4), kopf=(-10, 0))); kamera((0, -5.6, .25), (0, .5, -.02), 32, 5, (0, .2, 0)); return dict(spp=128)
@szene
def auge():
    s = himmel('vesper', .35); licht(s, 3.4, .6, 5, '#a8c8ff'); lade('s_waechter', (.7, .6, .05), (4, -4, 246), 3.9, 0, glut=1.6); punkt((.35, -1.7, .1), 60, '#6ff4e4', .2); g = rnd; [kristall(.03 + .04 * g.random(), .16 + .25 * g.random(), obsidian(4, sc=6) if i == 0 else MAT.setdefault('ob', obsidian(4, sc=6)), (g.normal() * 2.2, -.8 + g.normal() * 1.2, g.normal() * .95), g.normal(size=3), 5, .3, i) for i in range(34)]; lade('s_grille', (-1.75, -2.2, -.35), (6, -4, 26), .70, .12); kamera((0, -6.8, .05), (0, 0, 0), 42, 5, (0, -1.4, 0))
@szene
def spielzeug():
    himmel('leer', .3, .3, grund='#06080a'); f = fels('#4a4c4e', '#1c1d1f', 3); q = brocken(2.0, f, 12, (0, .6, -1.98), (1.6, 1, .92), 7, .10, 2); o = obsidian(3.2, '#7ffbe8', 16); b = metall('#7a6a4a', .3, .7, .4); e = leer((-.08, -.55, .06), (0, 0, 24), .62)
    def g_():
        kristall(.20, .74, o, (-.36, 0, .24), (1, 0, .06), 6, .45, 3); [kristall(.05, .30, o, (-.10, y * .10, .26), (-.35, y, .22), 4, .5, 5) for y in (-1, 1)]; kristall(.05, .22, o, (-.30, 0, .34), (-.5, 0, 1), 4, .5, 7)
        for x in (-.28, .20):
            rohr([(x, -.24, .10), (x, .24, .10)], .018, b); [(ring(.10, .022, b, (x, y, .10), (90, 0, 0), 48), [rohr([(x, y, .10), (x + .1 * math.cos(a), y, .10 + .1 * math.sin(a))], .009, b) for a in np.arange(5) * TAU / 5]) for y in (-.24, .24)]
        rohr([V((.40 + .11 * i, -.03 * math.sin(i * .8) * i * .5, .20 - .035 * i if i < 5 else .03)) for i in range(11)], .009, einfach('schnur', '#8a7a5a', .9))
    alles(e, g_); ball(.026, leucht('#9ffff0', 14), (-.02, -.70, .24)); punkt((0, -1.0, .45), 1.4, '#7ffbe8', .04); st = einfach('handschuh', '#b8b4a8', .8, Sheen_Weight=.3); g = np.random.default_rng(3); funkeln(120, (0, -.6, .3), (.6, .5, .25), .0018, '#ffe8c8', 1.6); flaeche((-1.4, -1.6, 1.5), (0, -.5, .1), 22, .35, '#ffd8a8'); flaeche((1.8, 1.2, 1.2), (0, -.4, .1), 26, .5, '#6fc8e0'); a = astronaut((.95, .55, -.10), (0, 0, -34), .92, dict(arm_l=(34, 10, 50), arm_r=(60, -4, 34), bein_l=(88, 12, 130), bein_r=(20, 8, 104), kopf=(24, 0))); a.location.z = -.42; flaeche((-1.2, -2.6, 1.8), (.8, .5, .5), 70, .7, '#ffe0c0'); kamera((-.12, -3.6, .75), (.22, 0, .50), 34, 2.4, (-.05, -.55, .16)); return dict(spp=128)

if __name__ == '__main__':
    import szenen2, szenen3; S.update(szenen2.S); S.update(szenen3.S); a = sys.argv[sys.argv.index('--') + 1:]
    for n in (list(S) if a[1:] == ['alle'] else a[1:]):
        try: neu(sum(map(ord, n))); t = time.time(); r = S[n]() or {}; print('BAU', n, round(time.time() - t, 1), flush=True); rendern(f'{a[0]}/{n}', **(r if isinstance(r, dict) else {}))
        except Exception as e:
            import traceback; print('FEHLER', n, e, flush=True); traceback.print_exc()
