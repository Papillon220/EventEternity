# EventEternity - Bausteine fuer die Figurenbilder (Blender 4.5, Cycles)
# Netz, Formziele, Haut, Haare: MakeHuman (CC0)
import bpy, bmesh, os, math, glob
import numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree

MH = os.environ['MH_DATEN']
DATA = MH + '/repo/makehuman-master/makehuman/data'
SYS = MH + '/makehuman_system_assets'
C = bpy.context

def B(p):                       # MakeHuman -> Blender (Meter, z oben, Blick nach -y)
    p = np.asarray(p, float); return np.stack([p[..., 0], -p[..., 2], p[..., 1]], -1) * .1
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def hexc(h, a=1.):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c) + (a,)

def obj(path):
    V, T, G = [], [], {}; g = 'x'
    for l in open(path, encoding='utf8', errors='replace'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): T.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g = l[2:].strip()
        elif l.startswith('f '):
            q = [p.split('/') for p in l.split()[1:]]
            G.setdefault(g, []).append(([int(p[0]) - 1 for p in q], [int(p[1]) - 1 if len(p) > 1 and p[1] else 0 for p in q]))
    return np.array(V), np.array(T if T else [[0, 0]]), G

def ziel(V, name, w):
    if not w: return
    for l in open(f'{DATA}/targets/{name}.target', encoding='utf8', errors='replace'):
        p = l.split()
        if len(p) == 4 and p[0][0] != '#': V[int(p[0])] += w * np.array([float(p[1]), float(p[2]), float(p[3])])

class Kopf:
    """Grundnetz mit Formzielen; passt Zubehoer (.mhclo) an."""
    def __init__(s, sex='female', alter=.3, rasse=None, muskel=0, gewicht=0, form=None, mimik=None, haltung=(0, 0, 0), kopf=1):
        s.V, s.T, s.G = obj(DATA + '/3dobjs/base.obj')
        rasse = rasse or {'caucasian': 1}
        for r, w in rasse.items():
            ziel(s.V, f'macrodetails/{r}-{sex}-young', w * (1 - alter)); ziel(s.V, f'macrodetails/{r}-{sex}-old', w * alter)
        mu = 'maxmuscle' if muskel > 0 else 'minmuscle'; ge = 'maxweight' if gewicht > 0 else 'minweight'
        a, b = abs(muskel), abs(gewicht)
        for al, w in (('young', 1 - alter), ('old', alter)):
            for m, wm in (('averagemuscle', 1 - a), (mu, a)):
                for g, wg in (('averageweight', 1 - b), (ge, b)):
                    if w * wm * wg and not (m == 'averagemuscle' and g == 'averageweight' and False):
                        ziel(s.V, f'macrodetails/universal-{sex}-{al}-{m}-{g}', w * wm * wg)
        for k, w in (form or {}).items():
            if '/lr-' in k:
                for c in 'lr': ziel(s.V, k.replace('/lr-', f'/{c}-'), w)
            else: ziel(s.V, k, w)
        s.ruhe = s.V.copy()
        for k, w in (mimik or {}).items():
            for c in (('left', 'right') if '*' in k else ('',)):
                ziel(s.V, 'expression/units/caucasian/' + k.replace('*', c), w)
        s.halt = [math.radians(a) for a in haltung]
        e = lambda g: np.array(sorted({i for f, _ in s.G[g] for i in f}))
        s.auge = {c: s.V[e(f'helper-{c}-eye')].mean(0) for c in 'lr'}
        s.nacken = B((s.V[e('joint-neck')].mean(0) if 'joint-neck' in s.G else np.array([0, 5.6, -.2])))
        s.schulter = np.abs(B(s.V[e('joint-l-shoulder')].mean(0)) * [1, 0, 0]) + B(s.V[e('joint-l-shoulder')].mean(0)) * [0, 1, 1]; s.arm = 33
    def pose(s, P):
        """Kopfdrehung (Gier, Nick, Roll) weich in den Hals auslaufend; Schultern leicht gesenkt."""
        P = np.asarray(P, float).copy(); n = s.nacken
        for v in (-1, 1):
            c = s.schulter * np.array([v, 1, 1]); x = P[:, 0] * v; q = P - c; f = sm(-.045, .045, (x - c[0] * v)) * (P[:, 2] < n[2] + .02); a = v * math.radians(s.arm) * f
            P = np.where((x > 0)[:, None], c + np.stack([q[:, 0] * np.cos(a) + q[:, 2] * np.sin(a), q[:, 1], -q[:, 0] * np.sin(a) + q[:, 2] * np.cos(a)], -1), P)
        q = P - n; t = q @ np.array([0, -.42, .907]); w = sm(-.035, .085, t)
        y, p, r = s.halt
        R = lambda f: np.array((Matrix.Rotation(y * f, 3, 'Z') @ Matrix.Rotation(p * f, 3, 'X') @ Matrix.Rotation(r * f, 3, 'Y')))
        M = np.stack([R(f) for f in np.linspace(0, 1, 33)]); k = np.round(w * 32).astype(int)
        return n + np.einsum('nij,nj->ni', M[k], q)
    def fit(s, mhclo):
        d = os.path.dirname(mhclo); sc = [1, 1, 1]; R = []; on = False; ob = None
        for l in open(mhclo, encoding='utf8', errors='replace'):
            p = l.split()
            if not p: continue
            if p[0] in ('x_scale', 'y_scale', 'z_scale'):
                i = 'xyz'.index(p[0][0]); sc[i] = abs(s.V[int(p[1])][i] - s.V[int(p[2])][i]) / float(p[3])
            elif p[0] == 'obj_file': ob = p[1]
            elif p[0] == 'verts': on = True
            elif on:
                if p[0].lstrip('-').isdigit() and len(p) in (1, 9): R.append(p)
                else: on = False
        out = np.zeros((len(R), 3))
        for i, p in enumerate(R):
            if len(p) == 1: out[i] = s.V[int(p[0])]
            else:
                a, b, c = int(p[0]), int(p[1]), int(p[2]); w = [float(x) for x in p[3:9]]
                out[i] = s.V[a] * w[0] + s.V[b] * w[1] + s.V[c] * w[2] + np.array(w[3:]) * sc
        _, T, G = obj(d + '/' + ob); F = [f for g in G.values() for f in g]
        tex = None
        for m in sorted(glob.glob(d + '/*.mhmat')):
            for l in open(m, encoding='utf8', errors='replace'):
                if l.startswith('diffuseTexture'): tex = d + '/' + l.split(None, 1)[1].strip()
        return out, T, F, tex

def netz(name, P, F, T=None, mat=None, glatt=True, sub=0):
    me = bpy.data.meshes.new(name)
    fl = [f[0] if isinstance(f, tuple) else f for f in F]
    me.from_pydata([tuple(p) for p in P], [], fl)
    if T is not None:
        u = me.uv_layers.new(name='UV'); u.data.foreach_set('uv', np.array([T[i] for f in F for i in f[1]], float).ravel())
    me.polygons.foreach_set('use_smooth', [glatt] * len(me.polygons)); me.update()
    o = bpy.data.objects.new(name, me); C.collection.objects.link(o)
    if mat: me.materials.append(mat)
    if sub: m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = sub
    return o

def tube(P, r, mat, zu=False, name='rohr'):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3
    s = cu.splines.new('POLY'); s.points.add(len(P) - 1)
    for i, p in enumerate(P): s.points[i].co = (*p, 1)
    s.use_cyclic_u = zu; s.use_smooth = True
    o = bpy.data.objects.new(name, cu); C.collection.objects.link(o); cu.materials.append(mat); cu.use_fill_caps = True
    return o

# ---------- Materialien
class M:
    """kleiner Helfer fuer Knotenmaterialien"""
    def __init__(s, name):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.n = s.t.nodes
        s.p = s.n['Principled BSDF']; s.out = s.n['Material Output']
    def add(s, typ, ein=None, **kw):
        n = s.n.new('ShaderNode' + typ)
        for k, v in kw.items(): setattr(n, k, v)
        for k, v in (ein or {}).items(): s.set(n, k, v)
        return n
    def set(s, n, k, v):
        i = n.inputs[k]
        if hasattr(v, 'links') or isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
        else:
            if i.type == 'RGBA' and len(v) == 3: v = (*v, 1)
            i.default_value = v
    def P(s, **kw):
        for k, v in kw.items(): s.set(s.p, k.replace('_', ' '), v)
        return s
    def math(s, op, a, b=0., c=0.):
        n = s.add('Math', operation=op); s.set(n, 0, a); s.set(n, 1, b); s.set(n, 2, c); return n.outputs[0]
    def mix(s, f, a, b, typ='MIX'):
        n = s.add('Mix', data_type='RGBA', blend_type=typ)
        for i, v in ((0, f), (6, a), (7, b)): s.set(n, i, v)
        return n.outputs[2]
    def ramp(s, f, *st):
        n = s.add('ValToRGB'); e = n.color_ramp.elements
        while len(e) < len(st): e.new(.5)
        for q, (p, c) in zip(e, st): q.position = p; q.color = c if len(c) == 4 else (*c, 1)
        s.set(n, 0, f); return n.outputs[0]
    def noise(s, scale, detail=6, rough=.55, co=None, dist=0):
        n = s.add('TexNoise', {'Scale': scale, 'Detail': detail, 'Roughness': rough, 'Distortion': dist}); s.set(n, 'Vector', co or s.co()); return n.outputs[0]
    def co(s):
        if not hasattr(s, '_c'): s._c = s.add('TexCoord').outputs['Object']
        return s._c
    def bump(s, h, stark=.3, dist=.001, normal=None):
        n = s.add('Bump', {'Strength': stark, 'Distance': dist, 'Height': h})
        if normal: s.set(n, 'Normal', normal)
        return n.outputs[0]

def bild(path, nc=False):
    im = bpy.data.images.load(path, check_existing=True)
    if nc: im.colorspace_settings.name = 'Non-Color'
    return im

def haut(path, ton=(1, 1, 1), satt=1., rau=.42, sss=.12, falten=1., schmutz=0., narbe=None, ansatz=True):
    m = M('haut'); t = m.add('TexImage', image=bild(path) if isinstance(path, str) else path); c = t.outputs[0]
    h = m.add('HueSaturation', {'Saturation': satt, 'Color': c}).outputs[0]
    col = m.mix(1., h, ton, 'MULTIPLY')
    fl = m.noise(38, 5, .6); col = m.mix(.10, col, m.ramp(fl, (.3, (.62, .30, .24)), (.7, (1, .93, .86))), 'MULTIPLY')
    if schmutz: col = m.mix(m.math('MULTIPLY', m.ramp(m.noise(22, 9, .7), (.5, (0, 0, 0)), (.75, (1, 1, 1))), schmutz), col, (.05, .035, .025))
    an = m.add('Attribute', attribute_name='ansatz'); col = m.mix(an.outputs['Alpha'] if ansatz else 0., col, an.outputs['Color'])
    g = m.add('RGBToBW', {'Color': c}).outputs[0]
    poren = m.add('TexVoronoi', {'Scale': 900., 'Vector': m.co()}).outputs[0]
    n1 = m.bump(g, .55 * falten, .0035); n2 = m.bump(poren, .16, .0006, n1); n3 = m.bump(m.noise(420, 4), .22, .0008, n2)
    r = m.math('ADD', rau - .10, m.math('MULTIPLY', m.noise(70, 5), .22))
    m.P(Base_Color=col, Roughness=r, Specular_IOR_Level=.42, Normal=n3, Subsurface_Weight=sss, Subsurface_Radius=(1., .35, .2), Subsurface_Scale=.012)
    m.p.subsurface_method = 'RANDOM_WALK'
    return m

def einfach(name, col, rau=.5, metall=0., **kw):
    m = M(name); m.P(Base_Color=col if not isinstance(col, str) else hexc(col), Roughness=rau, Metallic=metall, **kw); return m.m

def stoff(col, col2=None, rau=.75, fein=2600., grob=.5, glanz=.4, abnutz=.25):
    """gewebter Stoff mit Falten und Gebrauchsspuren"""
    m = M('stoff'); a = hexc(col); b = hexc(col2) if col2 else tuple(x * .55 for x in a[:3]) + (1,)
    big = m.noise(14, 7, .6); f = m.noise(120, 5, .65)
    c = m.mix(m.math('MULTIPLY', big, .8), a, b); c = m.mix(m.math('MULTIPLY', m.ramp(f, (.5, (0, 0, 0)), (.8, (1, 1, 1))), abnutz), c, tuple(min(1, x * 2.2 + .02) for x in a[:3]))
    w1 = m.add('TexWave', {'Scale': fein * .16, 'Vector': m.co()}, bands_direction='X').outputs[0]
    w2 = m.add('TexWave', {'Scale': fein * .16, 'Vector': m.co()}, bands_direction='Z').outputs[0]
    n = m.bump(m.math('MULTIPLY', w1, w2), .25, .0004); n = m.bump(m.noise(26, 4, .5, dist=1.2), grob, .006, n)
    m.P(Base_Color=c, Roughness=rau, Normal=n, Sheen_Weight=glanz, Sheen_Roughness=.4, Specular_IOR_Level=.3); return m.m

def leder(col, rau=.42, abnutz=.5, korn=520.):
    m = M('leder'); a = hexc(col); w = m.ramp(m.noise(34, 10, .72), (.48, (0, 0, 0)), (.68, (1, 1, 1)))
    c = m.mix(m.math('MULTIPLY', w, abnutz), a, tuple(min(1, x * 3. + .03) for x in a[:3]))
    v = m.add('TexVoronoi', {'Scale': korn, 'Vector': m.co()}).outputs[0]
    n = m.bump(v, .3, .0007); n = m.bump(m.noise(30, 6, .6, dist=.8), .55, .005, n)
    m.P(Base_Color=c, Roughness=m.math('ADD', rau - .1, m.math('MULTIPLY', w, .25)), Normal=n, Specular_IOR_Level=.5); return m.m

def metall(col, rau=.3, abnutz=.5, dunkel=.2):
    m = M('metall'); a = hexc(col); w = m.ramp(m.noise(40, 10, .7), (.45, (0, 0, 0)), (.7, (1, 1, 1)))
    c = m.mix(m.math('MULTIPLY', w, abnutz), a, tuple(x * dunkel for x in a[:3]))
    m.P(Base_Color=c, Metallic=1., Roughness=m.math('ADD', rau, m.math('MULTIPLY', w, .3)), Normal=m.bump(m.noise(300, 5, .7), .12, .0006)); return m.m

def lack(col, rau=.35, kratz=.5):
    """lackiertes Metall mit abgeplatzten Kanten"""
    m = M('lack'); a = hexc(col); g = m.add('NewGeometry').outputs['Pointiness']
    k = m.ramp(m.math('ADD', g, m.math('MULTIPLY', m.math('SUBTRACT', m.noise(60, 9, .75), .5), .22)), (.54, (0, 0, 0)), (.58, (1, 1, 1)))
    k = m.math('MULTIPLY', k, kratz * 1.6); d = m.ramp(m.noise(16, 8, .7), (.4, (1, 1, 1)), (.75, (.35, .32, .3)))
    m.P(Base_Color=m.mix(k, m.mix(1., a, d, 'MULTIPLY'), (.42, .40, .38)), Metallic=m.math('MULTIPLY', k, .9), Roughness=m.math('ADD', rau, m.math('MULTIPLY', m.noise(45, 8, .7), .25)),
        Normal=m.bump(m.noise(180, 6, .7), .1, .0008), Coat_Weight=.15); return m.m

def leucht(col, st=5.):
    m = M('leucht'); m.P(Base_Color=(0, 0, 0, 1), Emission_Color=hexc(col) if isinstance(col, str) else col, Emission_Strength=st); return m.m

def haarmat(tex, ton=None, hell=1., rau=.38):
    m = M('haar'); t = m.add('TexImage', image=bild(tex)); c = t.outputs[0]
    if ton:
        g = m.add('RGBToBW', {'Color': c}).outputs[0]; c = m.mix(1., tuple(x * hell for x in hexc(ton)[:3]), m.ramp(m.math('MULTIPLY', g, 1.), (0, (.12, .12, .12)), (.5, (1.6, 1.6, 1.6))), 'MULTIPLY')
    m.P(Base_Color=c, Alpha=t.outputs[1], Roughness=rau, Specular_IOR_Level=.5, Anisotropic=.6,
        Normal=m.bump(m.add('RGBToBW', {'Color': t.outputs[0]}).outputs[0], .5, .002)); return m.m

def augenmat(farbe, glut=None):
    m = M('auge'); t = m.add('TexImage', image=bild(f'{SYS}/eyes/materials/{farbe}_eye.png')); c = t.outputs[0]
    m.P(Base_Color=m.mix(1., c, (.86, .84, .82), 'MULTIPLY'), Roughness=.12, Coat_Weight=1., Coat_Roughness=.02, Specular_IOR_Level=.5, Subsurface_Weight=.05, Subsurface_Scale=.003, Alpha=t.outputs[1])
    return m

# ---------- Koerper zusammensetzen
class Figur:
    def __init__(s, K, hautmat, augen='brown', brauen='eyebrow001', brauenton=None, wimpern='eyelashes01', gier=0, nick=0, glut=None, glutst=9., zaehne=True, hautsub=2, unten=0.):
        s.K = K; b = K.G['body']; s.F = b
        s.Q = B(K.V); s.P = K.pose(s.Q); s.haut = netz('koerper', s.P, [f for f in b if s.hals(f[0], unten)], K.T, hautmat.m, sub=hautsub)
        s.bvh = BVHTree.FromPolygons([Vector(p) for p in s.P], [f for f, _ in b])
        P, T, F, _ = K.fit(SYS + '/eyes/high-poly/high-poly.mhclo'); P = K.pose(B(P)); n = P[:, 0] > P[:, 0].mean()
        s.augen = []
        for c in (n, ~n):
            q = P[c]; m = (q.max(0) + q.min(0)) / 2; s.augen.append(Vector(m))
            R = np.array(Matrix.Rotation(math.radians(gier), 3, 'Z') @ Matrix.Rotation(math.radians(nick), 3, 'X')); P[c] = m + (q - m) @ R.T
        am = augenmat(augen)
        if glut:
            t = [x for x in am.n if x.type == 'TEX_IMAGE'][0]
            L_ = am.add('RGBToBW', {'Color': t.outputs[0]}).outputs[0]; am.P(Emission_Color=hexc(glut), Emission_Strength=am.math('MULTIPLY', am.math('MAXIMUM', am.math('SUBTRACT', .34, L_), .012), glutst))
        s.auge = netz('augen', P, F, T, am.m, sub=1)
        s.teil(SYS + f'/eyebrows/{brauen}/{brauen}.mhclo', brauenton, hell=1.) if brauen else None
        s.teil(SYS + f'/eyelashes/{wimpern}/{wimpern}.mhclo', None) if wimpern else None
        if zaehne:
            for q in ('teeth/teeth_base/teeth_base', 'tongue/tongue01/tongue01'):
                P, T, F, tex = K.fit(f'{SYS}/{q}.mhclo'); m = M('zahn'); t = m.add('TexImage', image=bild(tex))
                m.P(Base_Color=t.outputs[0], Roughness=.25, Subsurface_Weight=.1, Subsurface_Scale=.004); netz('mund', K.pose(B(P)), F, T, m.m, sub=1)
    def hals(s, f, tief=0.):
        q = np.mean([s.Q[i] for i in f], 0); n = s.K.nacken
        return q[2] > n[2] - .07 + tief and math.hypot(q[0], q[1] - n[1]) < .08 or q[2] > n[2] + .005
    def teil(s, mhclo, ton=None, hell=1., mat=None, versch=(0, 0, 0), skal=1., name='teil', sub=0):
        P, T, F, tex = s.K.fit(mhclo); P = B(P); c = P.mean(0); P = c + (P - c) * skal + np.array(versch)
        return netz(name, s.K.pose(P), F, T, mat or haarmat(tex, ton, hell), sub=sub)
    def huelle(s, behalte, ab, mat, dick=.0015, schnitte=(), glatt=6, name='huelle', sub=1, falten=0., bev=0.):
        """Kleidungsstueck: Koerperflaeche nach aussen versetzt, mit Ebenen sauber zugeschnitten"""
        bm = bmesh.new(); vs = {}
        for f, _ in s.F:
            if behalte(np.mean([s.P[i] for i in f], 0), np.mean([s.Q[i] for i in f], 0)):
                q = []
                for i in f:
                    if i not in vs: vs[i] = bm.verts.new(s.P[i])
                    q.append(vs[i])
                try: bm.faces.new(q)
                except ValueError: pass
        for _ in range(glatt): bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
        bm.normal_update()
        for v in bm.verts:
            a = ab(v.co) if callable(ab) else ab
            if falten: a += falten * (noise.noise(Vector((v.co.x * 9, v.co.y * 9, v.co.z * 22))) + .5 * noise.noise(v.co * 40))
            v.co += v.normal * a
        for p, n in schnitte:
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=p, plane_no=n, clear_outer=True)
        me = bpy.data.meshes.new(name); bm.normal_update()
        s.rand = s._raender(bm); bm.to_mesh(me); bm.free()
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(mat)
        o = bpy.data.objects.new(name, me); C.collection.objects.link(o)
        if sub: m = o.modifiers.new('u', 'SUBSURF'); m.levels = m.render_levels = sub; m.boundary_smooth = 'PRESERVE_CORNERS'
        m = o.modifiers.new('d', 'SOLIDIFY'); m.thickness = dick; m.offset = 1
        if bev: m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 2
        return o
    def _raender(s, bm):
        nb = {}
        for e in bm.edges:
            if e.is_boundary:
                a, b = e.verts; nb.setdefault(a, []).append(b); nb.setdefault(b, []).append(a)
        L = []; weg = set()
        for v in sorted(nb, key=lambda v: len(nb[v])):
            if v in weg: continue
            l = [v]; weg.add(v)
            while True:
                n = [q for q in nb[l[-1]] if q not in weg]
                if not n: break
                l.append(n[0]); weg.add(n[0])
            if len(l) > 5: L.append(([p.co.copy() for p in l], l[0] in nb[l[-1]]))
        return L
    def saum(s, mat, r=.0016, wo=None):
        for P, zu in s.rand:
            if wo:
                k = []
                for p in P:
                    if wo(p): k.append(p)
                    elif len(k) > 4: tube(k, r, mat); k = []
                    else: k = []
                if len(k) > 4: tube(k, r, mat, zu and len(k) == len(P))
            else: tube(P, r, mat, zu)
    def radius(s, m, th, z, mx=9.):
        o = Vector((m[0], m[1], z)); d = Vector((math.sin(th), -math.cos(th), 0)); h = s.bvh.ray_cast(o, d)
        return min(h[3], mx) if h[3] else mx
    def ring(s, m, unten, oben, ab0, ab1, mat, th0=0., th1=2 * math.pi, nu=72, nv=8, dick=.002, mx=.075, name='ring', glatt=3, bev=.0008):
        """Kragen/Band um den Hals; unten/oben/ab sind Zahlen oder Funktionen des Winkels (0 = vorn)"""
        f = lambda q, t: q(t) if callable(q) else q
        zu = abs(th1 - th0 - 2 * math.pi) < 1e-6; n = nu if zu else nu + 1; R = np.zeros((nv + 1, n)); Z = R.copy(); TH = np.array([th0 + (th1 - th0) * i / nu for i in range(n)])
        for j in range(nv + 1):
            v = j / nv
            for i, t in enumerate(TH):
                Z[j, i] = f(unten, t) * (1 - v) + f(oben, t) * v; R[j, i] = s.radius(m, t, Z[j, i], mx) + f(ab0, t) * (1 - v) + f(ab1, t) * v
        for _ in range(glatt):
            q = (np.roll(R, 1, 1) + np.roll(R, -1, 1) + 2 * R) / 4
            if not zu: q[:, 0] = R[:, 0]; q[:, -1] = R[:, -1]
            R = q
        P = [(m[0] + math.sin(t) * R[j, i], m[1] - math.cos(t) * R[j, i], Z[j, i]) for j in range(nv + 1) for i, t in enumerate(TH)]
        F = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(nv) for i in range(n if zu else n - 1)]
        o = netz(name, P, F, None, mat); q = o.modifiers.new('d', 'SOLIDIFY'); q.thickness = dick; q.offset = 1
        if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = 2
        s.kante = lambda j: [Vector(P[j * n + i]) for i in range(n)]; s.zu = zu
        return o

def treffer(objs, x, z, y=-1., richt=(0, 1, 0)):
    """Punkt+Normale auf der vordersten der Flaechen"""
    dg = C.evaluated_depsgraph_get(); best = None
    for o in objs:
        t = BVHTree.FromObject(o, dg); h = t.ray_cast(Vector((x, y, z)), Vector(richt))
        if h[0] and (best is None or h[3] < best[3]): best = h
    return best and (best[0], best[1])

def setze(o, loc, nor, dreh=0., ab=0.):
    """richtet die lokale z-Achse eines Objekts an der Normalen aus"""
    n = Vector(nor).normalized(); 
    if n.y > 0 and abs(n.z) < .9: n = -n
    x = Vector((0, 0, 1)).cross(n).normalized(); y = n.cross(x); R = Matrix((x, y, n)).transposed().to_4x4()
    o.matrix_world = Matrix.Translation(Vector(loc) + n * ab) @ R @ Matrix.Rotation(dreh, 4, 'Z'); return o

def quader(a, b, c, mat, bev=.0006, name='q'):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); 
    for v in bm.verts: v.co = (v.co.x * a, v.co.y * b, v.co.z * c)
    return _o(bm, mat, bev, name)
def scheibe(r, h, mat, seg=48, r2=None, bev=.0005, name='s'):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h); return _o(bm, mat, bev, name)
def kugel(r, mat, s=(1, 1, 1), name='k'):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=r)
    for v in bm.verts: v.co = (v.co.x * s[0], v.co.y * s[1], v.co.z * s[2])
    return _o(bm, mat, 0, name)
def stern(r, h, mat, n=5, i=.45, name='stern'):
    bm = bmesh.new(); P = [(math.cos(math.pi * k / n + math.pi / 2) * (r if k % 2 == 0 else r * i), math.sin(math.pi * k / n + math.pi / 2) * (r if k % 2 == 0 else r * i)) for k in range(2 * n)]
    u = [bm.verts.new((x, y, 0)) for x, y in P]; t = bm.verts.new((0, 0, h))
    for k in range(2 * n): bm.faces.new((u[k], u[(k + 1) % (2 * n)], t))
    return _o(bm, mat, 0, name, False)
def _o(bm, mat, bev, name, glatt=True):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    o = bpy.data.objects.new(name, me); C.collection.objects.link(o)
    if bev: m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 3; m.limit_method = 'ANGLE'
    if glatt:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(35))
    return o

def linie(objs, XZ, r, mat, ab=0., zu=False, y=-1., n=60, richt=(0, 1, 0), achse=1):
    """Paspel: Linienzug (x,z) auf die Kleidung projiziert"""
    XZ = np.array(XZ, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(XZ, axis=0), axis=1))]; t = np.linspace(0, d[-1], n)
    dg = C.evaluated_depsgraph_get(); T = [BVHTree.FromObject(o, dg) for o in objs]; P = []
    for a, b in zip(np.interp(t, d, XZ[:, 0]), np.interp(t, d, XZ[:, 1])):
        o = Vector((a, y, b)) if achse == 1 else Vector((a, b, y)); H = [h for h in (q.ray_cast(o, Vector(richt)) for q in T) if h[0]]
        if H: h = min(H, key=lambda h: h[3]); P.append(h[0] - Vector(richt) * ab)
    return tube(P, r, mat, zu) if len(P) > 1 else None

def flicken(objs, f, nu, nv, ab, dick, mat, richt=(0, 1, 0), bev=.0008, name='flicken', glatt=2):
    """aufgesetztes Teil: Raster f(u,v)->Startpunkt, auf die Kleidung projiziert"""
    dg = C.evaluated_depsgraph_get(); T = [BVHTree.FromObject(o, dg) for o in objs]; R = Vector(richt); D = np.full((nv + 1, nu + 1), np.nan); O = {}
    for j in range(nv + 1):
        for i in range(nu + 1):
            o = O[j, i] = Vector(f(i / nu, j / nv)); H = [h[3] for h in (q.ray_cast(o, R) for q in T) if h[0]]
            if H: D[j, i] = min(H)
    D = np.where(np.isnan(D), np.nanmedian(D), D)
    for _ in range(glatt): E = np.pad(D, 1, mode='edge'); D = (4 * D + E[:-2, 1:-1] + E[2:, 1:-1] + E[1:-1, :-2] + E[1:-1, 2:]) / 8
    P = [O[j, i] + R * (D[j, i] - ab) for j in range(nv + 1) for i in range(nu + 1)]; w = nu + 1
    F = [[j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i] for j in range(nv) for i in range(nu)]
    o = netz(name, P, F, None, mat); bm = bmesh.new(); bm.from_mesh(o.data); bm.normal_update()
    if sum(q.normal.dot(R) for q in bm.faces) > 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    bm.to_mesh(o.data); bm.free(); m = o.modifiers.new('d', 'SOLIDIFY'); m.thickness = dick; m.offset = 1
    if bev: m = o.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 3; m.limit_method = 'ANGLE'
    o['rand'] = [i for i in range(w)] + [j * w + nu for j in range(1, nv + 1)] + [nv * w + i for i in range(nu - 1, -1, -1)] + [j * w for j in range(nv - 1, 0, -1)]
    return o
def rahmen(o, r, mat, ab=(0, 0, 0)): return tube([o.data.vertices[i].co + Vector(ab) for i in o['rand']], r, mat, True)

class Maler:
    """malt Narben, Adern und Bemalung in eine Kopie der Hauttextur"""
    def __init__(s, K, path):
        im = bild(path); s.W, s.H = im.size; a = np.zeros(s.W * s.H * 4, np.float32); im.pixels.foreach_get(a); s.a = a.reshape(s.H, s.W, 4); s.K = K; s.P = B(K.V)
        s.F = K.G['body']; s.bvh = BVHTree.FromPolygons([Vector(p) for p in s.P], [f for f, _ in s.F])
    def uv(s, p):
        from mathutils.interpolate import poly_3d_calc
        l, n, i, d = s.bvh.find_nearest(Vector(p)); f, t = s.F[i]; w = poly_3d_calc([Vector(s.P[k]) for k in f], l); return sum(np.array(s.K.T[k]) * q for k, q in zip(t, w))
    def vorn(s, x, z): h = s.bvh.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0))); return h[0]
    def strich(s, P, r, col, deck=1., n=160, zitter=0., spitz=True):
        P = np.array([tuple(p) for p in P]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.linspace(0, d[-1], n)
        Q = np.stack([np.interp(t, d, P[:, k]) for k in range(3)], 1); c = np.array(col[:3])
        if zitter: Q += np.array([[noise.noise(Vector((q[2] * 130, q[0] * 130, k * 7))) for k in range(3)] for q in Q]) * zitter
        px = r * s.W * .62; M = np.zeros((s.H, s.W), np.float32)
        for i, q in enumerate(Q):
            u = s.uv(q); x, y = u[0] * s.W, u[1] * s.H; e = max(.7, px * (math.sin(math.pi * min(.97, max(.06, i / n))) ** .6 if spitz else 1)); k = int(e * 3) + 2
            x0, y0 = int(x) - k, int(y) - k; X, Y = np.meshgrid(np.arange(x0, x0 + 2 * k + 1), np.arange(y0, y0 + 2 * k + 1)); g = np.clip(1.5 - np.hypot(X - x, Y - y) / e, 0, 1)
            sl = np.s_[max(0, y0):min(s.H, y0 + 2 * k + 1), max(0, x0):min(s.W, x0 + 2 * k + 1)]
            if g[max(0, -y0):, max(0, -x0):][:M[sl].shape[0], :M[sl].shape[1]].shape == M[sl].shape: M[sl] = np.maximum(M[sl], g[max(0, -y0):, max(0, -x0):][:M[sl].shape[0], :M[sl].shape[1]])
        M = (M * deck)[..., None]; s.a[..., :3] = s.a[..., :3] * (1 - M) + c * M
    def fertig(s, name):
        im = bpy.data.images.new(name, s.W, s.H, alpha=True); im.pixels.foreach_set(s.a.astype(np.float32).ravel()); im.update(); im.pack(); return im

def tuchfall(fig, vorn, hinten, breit, R, mat, extra=(), pin=.10, frames=70, res=.011, dick=.0012, steif=6., oben=.012, spreiz=.02, kopfab=.004):
    """echte Stoffsimulation: Schleier/Kapuze faellt ueber Kopf und Schultern"""
    P = fig.P; k = [f for f, _ in fig.F if all(P[i][2] > fig.K.nacken[2] - .42 for i in f)]; idx = sorted({i for f in k for i in f}); re = {a: b for b, a in enumerate(idx)}
    ko = netz('kollision', P[idx], [[re[i] for i in f] for f in k]); 
    for o in (ko, *extra): c = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = kopfab; o.collision.cloth_friction = 22
    kp = P[P[:, 2] > fig.K.nacken[2] + .1]; zt = kp[:, 2].max() + oben; cx = kp[np.argmax(kp[:, 2])][0]; zs = fig.K.nacken[2] + .035
    ns, nv = int(2 * breit / res), int((hinten - vorn) / res); V = []; pi = []
    for j in range(nv + 1):
        y = vorn + (hinten - vorn) * j / nv
        for i in range(ns + 1):
            s = -breit + 2 * breit * i / ns; a = abs(s); g = math.copysign(1, s)
            if a < R * math.pi / 2: x = R * math.sin(a / R); z = zt - R * (1 - math.cos(a / R))
            else:
                l = a - R * math.pi / 2; h = zt - R - zs
                if l < h: x = R + spreiz * l / h; z = zt - R - l
                else: x = R + spreiz + (l - h) * .93; z = zs - (l - h) * .36
            if j == 0 and a < pin: pi.append(len(V))
            V.append((cx + g * x, y, z))
    F = [[j * (ns + 1) + i, j * (ns + 1) + i + 1, (j + 1) * (ns + 1) + i + 1, (j + 1) * (ns + 1) + i] for j in range(nv) for i in range(ns)]
    o = netz('tuch', V, F, None, mat); g = o.vertex_groups.new(name='p'); g.add(pi, 1., 'ADD')
    m = o.modifiers.new('cl', 'CLOTH'); q = m.settings; q.quality = 7; q.mass = .25; q.tension_stiffness = q.compression_stiffness = 14; q.shear_stiffness = 4; q.bending_stiffness = steif * .05; q.air_damping = 1.6
    q.vertex_group_mass = 'p'; m.collision_settings.distance_min = .003; m.collision_settings.use_self_collision = True; m.collision_settings.self_distance_min = .002; m.point_cache.frame_end = frames
    for i in range(1, frames + 1): C.scene.frame_set(i)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); bpy.data.objects.remove(o); bpy.data.objects.remove(ko)
    n = bpy.data.objects.new('tuch', me); C.collection.objects.link(n); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    for t, kw in (('SMOOTH', dict(iterations=2, factor=.5)), ('SUBSURF', dict(levels=1, render_levels=1)), ('SOLIDIFY', dict(thickness=dick, offset=1))):
        a = n.modifiers.new(t, t); [setattr(a, k, v) for k, v in kw.items()]
    n['rand'] = list(range(ns + 1)); return n

# ---------- Szene
def licht(loc, ziel, staerke, groesse, col=(1, 1, 1), form='DISK'):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = staerke; l.size = groesse; l.shape = form; l.color = col[:3]
    o = bpy.data.objects.new('l', l); C.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(ziel) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def hintergrund(col, m, art='bruecke', seed=1):
    """unscharfer Innenraum: Wandpaneele, Leuchtstreifen, Anzeigen"""
    rng = np.random.default_rng(seed); wand = metall('#2a2f38', .45, .6, .4); y = m.y + 1.5; c = hexc(col)
    licht((m.x + .9, m.y + .5, m.z + 1.3), (m.x - .2, y + .4, m.z), 55, .5, c); licht((m.x - 1.1, m.y + .7, m.z - .9), (m.x + .3, y + .4, m.z + .2), 26, .4, hexc('#ffb887'))
    netz('wand', [(-3, y + .5, -2), (3, y + .5, -2), (3, y + .5, 4), (-3, y + .5, 4)], [[0, 1, 2, 3]], None, wand)
    for i in range(-5, 6):
        q = quader(.05 + .05 * rng.random(), .25, 4, wand, .01); q.location = (m.x + i * .23, y + .3, m.z)
    for i in range(16):
        x = m.x + (rng.random() - .5) * 2.; z = m.z + (rng.random() - .4) * 1.3; k = rng.random()
        kol = c if k < .6 else hexc('#ffb566') if k < .85 else hexc('#bfe4ff')
        if art == 'bruecke': q = quader(.012 + .03 * rng.random(), .01, .06 + .3 * rng.random(), leucht(kol, 3 + 5 * rng.random()))
        elif art == 'dunkel': q = kugel(.014 + .02 * rng.random(), leucht(kol, 6 + 10 * rng.random()))
        else: q = quader(.05 + .22 * rng.random(), .01, .010 + .02 * rng.random(), leucht(kol, 3 + 5 * rng.random()))
        q.location = (x, y + .12, z)

def szene(m, W, H, spp, brenn=85, abst=1.5, hoch=.0, seit=.0, blende=2.2, fokus=None, welt=(.012, .015, .022), belicht=0.):
    s = C.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = spp; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02; s.cycles.max_bounces = 8; s.cycles.transparent_max_bounces = 24; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.threads_mode = 'FIXED'; s.render.threads = int(os.environ.get('KERNE', 14)); s.cycles.sample_clamp_indirect = 4
    s.render.resolution_x = W; s.render.resolution_y = H; s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = belicht
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*welt, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1
    ca = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', ca); C.collection.objects.link(o); s.camera = o
    ca.lens = brenn; ca.sensor_width = 36; ca.sensor_height = 36; ca.sensor_fit = 'VERTICAL'
    o.location = (m.x + seit, m.y - abst, m.z + hoch); o.rotation_euler = (Vector(m) - o.location).to_track_quat('-Z', 'Y').to_euler()
    ca.dof.use_dof = True; ca.dof.aperture_fstop = blende; ca.dof.focus_distance = (Vector(fokus or m) - o.location).length
    return o
