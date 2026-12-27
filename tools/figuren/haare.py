# Strähnen-Frisuren: wenige gefuehrte Leitsträhnen ueber der Kopfhaut, viele interpolierte Haare
from basis import *
from mathutils.kdtree import KDTree
nrm = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)

class Haare:
    def __init__(s, fig, seed=3):
        s.f = fig; s.K = fig.K; s.r = np.random.default_rng(seed); s.P = B(s.K.V)         # ungedrehter Kopf
        F = [f for f, _ in s.K.G['body']]; s.bvh = BVHTree.FromPolygons([Vector(p) for p in s.P], F)
        E = (B(s.K.auge['l']) + B(s.K.auge['r'])) / 2; s.E = E; s.H = E + np.array([0, .095, .018])
        kopf = [f for f in F if s.P[f[0]][2] > E[2] - .14 and abs(s.P[f[0]][0]) < .12]
        T = np.array([t for f in kopf for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3 if len(f) > 3 else 2]))]); s.T = s.P[T]
        s.A = .5 * np.linalg.norm(np.cross(s.T[:, 1] - s.T[:, 0], s.T[:, 2] - s.T[:, 0]), axis=1)
    def winkel(s, p):
        d = p - s.H; az = np.degrees(np.arctan2(np.abs(d[..., 0]), -d[..., 1])); el = np.degrees(np.arctan2(d[..., 2], np.hypot(d[..., 0], d[..., 1]))); return az, el
    def ansatz(s, p, stirn=0., rasur=0., geheim=0.):
        """Dichte der Kopfhaut 0..1 aus der Haarlinie"""
        az, el = s.winkel(p)
        l = np.interp(az, [0, 20, 32, 41, 49, 55, 62, 72, 80, 104, 126, 180], [24 + stirn, 25 + stirn + geheim * .4, 25 + stirn + geheim, 20 + stirn, 9, -6, -15, -11, 3, 2, -28, -44])
        return sm(l - 3., l + 7.5, el + 2.2 * np.sin(p[..., 0] * 160) * np.cos(p[..., 1] * 140))
    def saat(s, n, maske):
        out = np.zeros((0, 3)); w = s.A / s.A.sum(); c = s.T.mean(1); w = w * (maske(c) > .001); w = w + 1e-12 * (w.sum() > 0) * 0; w /= w.sum()
        while len(out) < n:
            k = s.r.choice(len(w), n, p=w); a, b = s.r.random((2, n, 1)); f = a + b > 1; a = np.where(f, 1 - a, a); b = np.where(f, 1 - b, b)
            t = s.T[k]; q = t[:, 0] + a * (t[:, 1] - t[:, 0]) + b * (t[:, 2] - t[:, 0]); out = np.concatenate([out, q[s.r.random(n) < maske(q)]])
        return out[:n]
    def auf(s, p, hoehe):
        hoehe = np.broadcast_to(hoehe, (len(p),))
        q = p.copy(); N = np.zeros_like(p)
        for i, x in enumerate(p):
            l, n, _, d = s.bvh.find_nearest(Vector(x)); sd = (Vector(x) - l).dot(n); N[i] = n
            if sd < hoehe[i]: q[i] = np.array(l) + np.array(n) * hoehe[i]
        return q, N
    def kaemme(s, maske, fluss, laenge, heben, n=1500, schritte=14, viele=60000, dicke=.00011, strae=.5, kraus=.0012, streu=.25, mat=None, scheitel=None, spitze=.25, name='haar', weg=None):
        """fluss(p,d,t,wurzel)->Richtung; laenge(wurzel)->m; heben(t,wurzel)->Abstand zur Haut"""
        g = s.saat(n, lambda p: (maske(p) > .05) * 1.); L = laenge(g); p, N = s.auf(g, np.full(n, 1e-4)); G = [p]; d = N
        for k in range(1, schritte):
            t = k / (schritte - 1); d = nrm(fluss(p, d, t, g)); p = p + d * (L / (schritte - 1))[:, None]; p, _ = s.auf(p, heben(t, g)); G.append(p)
        G = np.stack(G, 1); D = G - G[:, :1]
        r = s.saat(viele, maske); kd = KDTree(n); sch = (lambda q: np.sign(q[..., 0] - scheitel) * .05) if scheitel is not None else (lambda q: q[..., 0] * 0)
        gs = sch(g)
        for i, q in enumerate(g): kd.insert(Vector((q[0] + gs[i], q[1], q[2])), i)
        kd.balance(); rs = sch(r); I = np.zeros((viele, 3), int); W = np.zeros((viele, 3))
        for i, q in enumerate(r):
            for j, (_, a, b) in enumerate(kd.find_n(Vector((q[0] + rs[i], q[1], q[2])), 3)): I[i, j] = a; W[i, j] = 1 / (b + 1e-4) ** 2
        W /= W.sum(1, keepdims=True); X = r[:, None] + np.einsum('ij,ijkl->ikl', W, D[I])
        t = np.linspace(0, 1, schritte)[None, :, None]
        X += (G[I[:, 0]] - X) * (strae * t ** 1.2)                                         # Straehnenbildung
        ph = s.r.random((viele, 1, 3)) * 6.28; fr = 3 + 5 * s.r.random((viele, 1, 1))
        X += kraus * t * np.sin(t * fr + ph) + (s.r.normal(size=(viele, 1, 3)) * .0011 * t)
        wild = s.r.random((viele, 1, 1)) < .035; X += wild * t ** 1.5 * s.r.normal(size=(viele, 1, 3)) * .006
        k = 1 - streu * s.r.random(viele); ti = np.linspace(0, 1, schritte)[None] * k[:, None] * (schritte - 1); i0 = np.minimum(ti.astype(int), schritte - 2); fx = (ti - i0)[..., None]
        a = np.arange(viele)[:, None]; X = X[a, i0] * (1 - fx) + X[a, i0 + 1] * fx
        if weg: X = X[~weg(X)]
        return s.zeichne(X, dicke, mat, spitze, name)
    def zeichne(s, X, dicke, mat, spitze=.25, name='haar', pose=True):
        n, k, _ = X.shape; Q = X.reshape(-1, 3); Q = s.K.pose(Q) if pose else Q
        h = bpy.data.hair_curves.new(name); h.add_curves([k] * n); h.attributes['position'].data.foreach_set('vector', Q.astype(np.float32).ravel())
        R = np.tile(dicke * np.concatenate([np.ones(k - 3), [.85, .6, spitze]]), n) if k > 4 else np.full(n * k, dicke)
        at = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); at.data.foreach_set('value', R.astype(np.float32))
        o = bpy.data.objects.new(name, h); C.collection.objects.link(o); h.materials.append(mat); return o
    def kopfhaut(s, maske, col, staerke=.8):
        """dunkler Haaransatz auf der Haut (Farbattribut, das haut() auswertet)"""
        w = maske(s.P) * staerke; at = s.f.haut.data.color_attributes.new('ansatz', 'FLOAT_COLOR', 'POINT'); c = np.array(hexc(col))
        at.data.foreach_set('color', np.concatenate([np.tile(c[:3], (len(w), 1)), w[:, None]], 1).astype(np.float32).ravel())
    def knoten(s, c, r, mat, n=9000, dicke=.00013):
        """gedrehter Haarknoten"""
        t = np.linspace(0, 1, 26)[None]; a = s.r.random((n, 1)) * 6.28; q = s.r.random((n, 1)); z = a + t * 2.6; b = s.r.normal(size=(n, 1)) * .5 + q * 6.28 + t * 2.2
        R = r * (.62 + .38 * np.cos(b)) + s.r.normal(size=(n, 1)) * .0008; X = np.stack([R * np.cos(z), r * .55 * np.sin(b) * np.ones_like(z), R * np.sin(z)], -1); return s.zeichne(np.array(c) + X, dicke, mat)

def haarstoff(col, rau=.28, varia=.35, grau=0.):
    m = M('strang'); c = hexc(col); z = m.add('HairInfo').outputs['Random']
    b = m.add('BsdfHairPrincipled'); b.parametrization = 'COLOR'
    k = m.mix(z, tuple(x * (1 - varia) for x in c[:3]), tuple(min(1, x * (1 + varia)) for x in c[:3]))
    if grau: k = m.mix(m.math('GREATER_THAN', m.math('FRACT', m.math('MULTIPLY', z, 77.7)), 1 - grau), k, (.55, .53, .50))
    m.set(b, 'Color', k); m.set(b, 'Roughness', rau); m.set(b, 'Radial Roughness', .35); m.set(b, 'Coat', .1); m.t.links.new(b.outputs[0], m.out.inputs[0]); return m.m
