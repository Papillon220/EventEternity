# EventEternity - Buehne fuer die Ereignisbilder: Himmel, Spielmodelle, Requisiten, Licht, Kamera.
# Ansicht: Kamera blickt grob nach +y, x nach rechts, z nach oben.
import bpy, sys, os, json, math, time
import numpy as np
from mathutils import Vector, Matrix, Euler
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'figuren')); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('MH_DATEN', '.')
from basis import M, hexc, netz, tube, quader, scheibe, kugel, einfach, stoff, leder, metall, lack, leucht, _o
import bmesh
D = os.environ['EE_DATEN']; W, H = 1280, 560; C = bpy.context; rnd = np.random.default_rng(1)
V = Vector; pi = math.pi; TAU = 2 * pi
def lack(col, rau=.35, kratz=.5, sc=1.):
    """Lack fuer meterhohe Teile: abgestossene Kanten, Schmutzlaeufer, einzelne Schrammen"""
    m = M('lack'); a = hexc(col); g = m.add('NewGeometry').outputs['Pointiness']; n = m.noise(7 * sc, 12, .72)
    k = m.math('MAXIMUM', m.ramp(m.math('ADD', g, m.math('MULTIPLY', m.math('SUBTRACT', n, .5), .16)), (.545, (0, 0, 0)), (.57, (1, 1, 1))), m.ramp(m.noise(5 * sc, 14, .78), (.70, (0, 0, 0)), (.72, (.8, .8, .8)))); k = m.math('MULTIPLY', k, min(1, kratz * 1.1))
    mp = m.add('Mapping', {'Vector': m.co()}); mp.inputs['Scale'].default_value = (9 * sc, 9 * sc, .8 * sc); l = m.add('TexNoise', {'Scale': 1.4, 'Detail': 8, 'Vector': mp.outputs[0]}).outputs[0]; d = m.ramp(m.math('MULTIPLY', m.math('ADD', l, m.noise(1.6 * sc, 8, .65)), .5), (.40, (1, 1, 1)), (.68, (.38, .34, .30)))
    m.P(Base_Color=m.mix(k, m.mix(1., a, d, 'MULTIPLY'), (.20, .19, .18)), Metallic=m.math('MULTIPLY', k, .8), Roughness=m.math('ADD', rau, m.math('MULTIPLY', n, .22)), Normal=m.bump(m.noise(30 * sc, 6, .7), .08, .01), Coat_Weight=.12); return m.m
def lin(c): return hexc(c) if isinstance(c, str) else c

# ---------- Szene ----------
def neu(seed=1):
    global rnd; rnd = np.random.default_rng(seed)
    for k in ('objects', 'meshes', 'curves', 'lights', 'cameras', 'worlds', 'metaballs', 'hair_curves', 'fonts', 'particles'):
        L = getattr(bpy.data, k, None)
        if L: [L.remove(x) for x in list(L) if not (k == 'fonts' and x.users)]
    for m in list(bpy.data.materials): bpy.data.materials.remove(m)
    for g in list(bpy.data.images):
        if g.name.startswith('himmel'): bpy.data.images.remove(g)
    MAT.clear()
MAT = {}
META = json.load(open(D + '/himmel.json'))
def _f32(name, w, h):
    im = bpy.data.images.new('himmel_' + name, w, h, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Non-Color'
    a = np.nan_to_num(np.fromfile(f'{D}/{name}.f32', np.float32)).clip(0, 60); a[3::4] = 1; im.pixels.foreach_set(a); im.update(); return im
def himmel(n, hell=.62, umg=.9, spiegel=False, grund=None):
    """Tafel als Hintergrund fuer Kamerastrahlen, dieselbe Umgebung unscharf als Licht"""
    w = bpy.data.worlds.new('w'); C.scene.world = w; w.use_nodes = True; t = w.node_tree; N = t.nodes; N.clear(); L = t.links.new
    out = N.new('ShaderNodeOutputWorld'); mx = N.new('ShaderNodeMixShader'); lp = N.new('ShaderNodeLightPath'); a = N.new('ShaderNodeBackground'); b = N.new('ShaderNodeBackground')
    if grund is not None: b.inputs[0].default_value = lin(grund); b.inputs[1].default_value = 1; a.inputs[0].default_value = lin(grund); a.inputs[1].default_value = umg
    else:
        ti = N.new('ShaderNodeTexImage'); ti.image = _f32('h_' + n, 1600, 700); ti.extension = 'EXTEND'; tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L(tc.outputs['Window'], mp.inputs[0]); L(mp.outputs[0], ti.inputs[0])
        if spiegel: mp.inputs['Scale'].default_value = (-1, 1, 1); mp.inputs['Location'].default_value = (1, 0, 0)
        te = N.new('ShaderNodeTexEnvironment'); te.image = _f32('u_' + n, 1024, 512); L(ti.outputs[0], b.inputs[0]); b.inputs[1].default_value = hell; L(te.outputs[0], a.inputs[0]); a.inputs[1].default_value = umg
        if spiegel: tg = N.new('ShaderNodeTexCoord'); m2 = N.new('ShaderNodeMapping'); m2.vector_type = 'TEXTURE'; m2.inputs['Scale'].default_value = (-1, 1, 1); L(tg.outputs['Generated'], m2.inputs[0]); L(m2.outputs[0], te.inputs[0])
    L(lp.outputs['Is Camera Ray'], mx.inputs[0]); L(a.outputs[0], mx.inputs[1]); L(b.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    if n in META: s = META[n]['s']; return V((-s[0] if spiegel else s[0], -s[2], s[1])).normalized()
def sonne(d, st=4., col=(1, .93, .84), weich=1.2):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = st; l.color = lin(col)[:3]; l.angle = math.radians(weich); o = bpy.data.objects.new('s', l); C.collection.objects.link(o); o.rotation_euler = V(d).to_track_quat('Z', 'Y').to_euler(); return o
def flaeche(loc, ziel, st, gr, col=(1, 1, 1), h=None):
    l = bpy.data.lights.new('f', 'AREA'); l.energy = st; l.size = gr; l.color = lin(col)[:3]
    if h: l.shape = 'RECTANGLE'; l.size_y = h
    o = bpy.data.objects.new('f', l); C.collection.objects.link(o); o.location = loc; o.rotation_euler = (V(ziel) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; return o
def punkt(loc, st, col=(1, .8, .6), r=.03, spot=None, ziel=None):
    l = bpy.data.lights.new('p', 'SPOT' if spot else 'POINT'); l.energy = st; l.color = lin(col)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); C.collection.objects.link(o); o.location = loc; o.visible_camera = o.visible_transmission = False
    if spot: l.spot_size = math.radians(spot); l.spot_blend = .5; o.rotation_euler = (V(ziel) - V(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o
def kamera(loc, ziel=(0, 0, 0), brenn=40, blende=0, fokus=None, roll=0):
    ca = bpy.data.cameras.new('k'); o = bpy.data.objects.new('k', ca); C.collection.objects.link(o); C.scene.camera = o; ca.lens = brenn; ca.sensor_width = 36; ca.clip_end = 5000; ca.clip_start = .01
    o.location = loc; o.rotation_euler = ((V(ziel) - V(loc)).to_track_quat('-Z', 'Y') @ Euler((0, 0, math.radians(roll))).to_quaternion()).to_euler()
    if blende: ca.dof.use_dof = True; ca.dof.aperture_fstop = blende; ca.dof.focus_distance = (V(fokus if fokus is not None else ziel) - V(loc)).length
    return o
def dunst(dichte=.02, gr=60, col=(1, 1, 1), aniso=.5, loc=(0, 0, 0), noise=0):
    o = quader(gr, gr, gr, None, 0, 'dunst') if not isinstance(gr, tuple) else quader(*gr, None, 0, 'dunst'); o.location = loc
    m = bpy.data.materials.new('dunst'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); a = t.nodes.new('ShaderNodeOutputMaterial'); v = t.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Color'].default_value = lin(col) if len(lin(col)) == 4 else (*col, 1); v.inputs['Density'].default_value = dichte; v.inputs['Anisotropy'].default_value = aniso; t.links.new(v.outputs[0], a.inputs['Volume'])
    if noise: x = t.nodes.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = noise; x.inputs['Detail'].default_value = 4; c = t.nodes.new('ShaderNodeTexCoord'); q = t.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = dichte * 5; q.inputs[2].default_value = -dichte * 1.9; q.use_clamp = False; z = t.nodes.new('ShaderNodeMath'); z.operation = 'MAXIMUM'; z.inputs[1].default_value = 0; t.links.new(c.outputs['Object'], x.inputs['Vector']); t.links.new(x.outputs[0], q.inputs[0]); t.links.new(q.outputs[0], z.inputs[0]); t.links.new(z.outputs[0], v.inputs['Density'])
    o.data.materials.clear(); o.data.materials.append(m); return o
_gpu = False
def rendern(aus, spp=96, bounces=6):
    global _gpu; s = C.scene; s.render.engine = 'CYCLES'
    if not _gpu:
        p = C.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices(); [setattr(d, 'use', d.type == 'OPTIX') for d in p.devices]; _gpu = True
    y = s.cycles; y.device = 'GPU'; y.samples = int(spp * float(os.environ.get('EE_SPP', 1))); y.use_adaptive_sampling = True; y.adaptive_threshold = .02; y.use_denoising = True; y.denoiser = 'OPENIMAGEDENOISE'; y.denoising_use_gpu = True; y.max_bounces = bounces; y.transparent_max_bounces = 16; y.sample_clamp_indirect = 6; y.sample_clamp_direct = 0; y.caustics_reflective = y.caustics_refractive = False; y.volume_step_rate = 4; y.volume_max_steps = 128
    s.render.use_persistent_data = False; k = float(os.environ.get('EE_KLEIN', 1)); s.render.resolution_x = int(W * k); s.render.resolution_y = int(H * k); s.render.resolution_percentage = 100; s.view_settings.view_transform = 'Raw'; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; s.render.image_settings.color_mode = 'RGB'; s.render.filepath = aus + '.exr'; t = time.time(); bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(aus + '.exr'); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); np.save(aus + '.npy', a.reshape(h, w, 4)[::-1, :, :3].astype(np.float16)); bpy.data.images.remove(im); os.remove(aus + '.exr'); print('BILD', os.path.basename(aus), round(time.time() - t, 1), 's', flush=True)

# ---------- Spielmodelle ----------
def _spielmat(q, ton=None, russ=0., glut=1.):
    key = json.dumps([q.get(k) for k in ('basic', 'col', 'rough', 'metal', 'em', 'ei', 'map', 'nor', 'rm', 'mm', 'emap', 'bump', 'tr', 'op')] + [ton, russ, glut])
    if key in MAT: return MAT[key]
    m = M('spiel'); uv = m.add('UVMap').outputs[0]; co = m.co()
    def tex(t, farbe=False):
        im = bpy.data.images.load(f"{D}/tex/{t['n']}.png", check_existing=True)
        if farbe and not t['s'] or not farbe: im.colorspace_settings.name = 'Non-Color'
        mp = m.add('Mapping', {'Vector': uv}); mp.inputs['Scale'].default_value = (*t['r'], 1); mp.inputs['Location'].default_value = (*t['o'], 0); return m.add('TexImage', {'Vector': mp.outputs[0]}, image=im)
    col = (*q['col'], 1)
    if q['basic']:
        e = m.mix(1., tex(q['map'], True).outputs[0], col, 'MULTIPLY') if q['map'] else col; m.P(Base_Color=(0, 0, 0, 1), Roughness=1., Specular_IOR_Level=0., Emission_Color=e, Emission_Strength=glut * 1.); MAT[key] = m.m; return m.m
    vc = m.add('Attribute', attribute_name='ao').outputs['Fac']; T = tex(q['map'], True) if q['map'] else None; c = m.mix(1., T.outputs[0], col, 'MULTIPLY') if T else col
    c = m.mix(1., c, m.ramp(vc, (0, (.12, .12, .12)), (1, (1, 1, 1))), 'MULTIPLY')
    if ton: c = m.mix(1., c, lin(ton), 'MULTIPLY')
    rau = q['rough']; met = q['metal']
    if q['rm']: s = m.add('SeparateColor', {'Color': tex(q['rm']).outputs[0]}); rau = m.math('MULTIPLY', s.outputs[1], rau)
    if q['mm']: s = m.add('SeparateColor', {'Color': tex(q['mm']).outputs[0]}); met = m.math('MULTIPLY', s.outputs[2], met)
    if russ: k = m.math('MULTIPLY', m.ramp(m.noise(1.6, 9, .68), (.36, (0, 0, 0)), (.62, (1, 1, 1))), russ); c = m.mix(k, c, (.012, .010, .009, 1)); rau = m.math('MAXIMUM', rau, m.math('MULTIPLY', k, .85))
    nor = None
    if q['nor']: nm = m.add('NormalMap', {'Color': tex(q['nor']).outputs[0], 'Strength': 1.}); nm.uv_map = 'uv'; nor = nm.outputs[0]
    if q['bump']: nor = m.bump(m.noise(9, 12, .7), .6, .05)
    m.P(Base_Color=c, Roughness=rau, Metallic=met)
    if nor: m.P(Normal=nor)
    if max(q['em']) > 0:
        e = (*q['em'], 1)
        if q['emap']: e = m.mix(1., tex(q['emap'], True).outputs[0], e, 'MULTIPLY')
        m.P(Emission_Color=e, Emission_Strength=q['ei'] * glut)
    if q['tr'] and q['map']: m.P(Alpha=T.outputs[1])
    elif q['tr'] and q['op'] < 1: m.P(Alpha=q['op'])
    MAT[key] = m.m; return m.m
def _roh(n):
    J = json.load(open(f'{D}/{n}.json')); A = np.fromfile(f'{D}/{n}.bin', np.float32).reshape(-1, 9); o = 0; P = []
    for q in J['P']: P.append((q, A[o:o + q['n']])); o += q['n']
    return J, P
def _mesh(name, A, mat):
    n = len(A); me = bpy.data.meshes.new(name); me.vertices.add(n); me.vertices.foreach_set('co', A[:, :3].ravel()); me.loops.add(n); me.loops.foreach_set('vertex_index', np.arange(n, dtype=np.int32)); me.polygons.add(n // 3); me.polygons.foreach_set('loop_start', np.arange(0, n, 3, dtype=np.int32))
    uv = me.uv_layers.new(name='uv'); uv.data.foreach_set('uv', A[:, 6:8].ravel()); at = me.attributes.new('ao', 'FLOAT', 'POINT'); at.data.foreach_set('value', A[:, 8].copy()); me.update(); me.polygons.foreach_set('use_smooth', [True] * (n // 3)); me.normals_split_custom_set(A[:, 3:6].tolist()); me.materials.append(mat); me.update(calc_edges=True)
    o = bpy.data.objects.new(name, me); C.collection.objects.link(o); return o
def leer(loc=(0, 0, 0), rot=(0, 0, 0), s=1.):
    e = bpy.data.objects.new('e', None); C.collection.objects.link(e); e.location = loc; e.rotation_euler = [math.radians(a) for a in rot]; e.scale = (s,) * 3 if not isinstance(s, tuple) else s; return e
def strahl(p, d, L, r, col, st, r2=.02, weich=1.6):
    """leuchtender Kegel (Triebwerk, Scheinwerfer): am Rand weich, laeuft in der Laenge aus"""
    d = V(d).normalized(); me = bpy.data.meshes.new('str'); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=False, segments=40, radius1=r, radius2=max(r2, .001), depth=1); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('strahl', me); C.collection.objects.link(o); o.scale = (1, 1, L); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); o.location = V(p) + d * L / 2
    m = bpy.data.materials.new('str'); m.use_nodes = True; t = m.node_tree; N = t.nodes; N.clear(); X = t.links.new; out = N.new('ShaderNodeOutputMaterial'); ad = N.new('ShaderNodeAddShader'); tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); tc = N.new('ShaderNodeTexCoord'); se = N.new('ShaderNodeSeparateXYZ'); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5
    def ma(op, a, b): n = N.new('ShaderNodeMath'); n.operation = op; n.use_clamp = op == 'SUBTRACT'; [X(v, n.inputs[i]) if hasattr(v, 'links') else setattr(n.inputs[i], 'default_value', v) for i, v in enumerate((a, b))]; return n.outputs[0]
    X(tc.outputs['Object'], se.inputs[0]); f = ma('SUBTRACT', .5, se.outputs[2]); f = ma('POWER', f, 1.8); g = ma('POWER', ma('SUBTRACT', 1., lw.outputs['Facing']), weich); X(ma('MULTIPLY', ma('MULTIPLY', f, g), st), em.inputs[1]); em.inputs[0].default_value = lin(col) if len(lin(col)) == 4 else (*col, 1); X(tr.outputs[0], ad.inputs[0]); X(em.outputs[0], ad.inputs[1]); X(ad.outputs[0], out.inputs[0]); m.cycles.emission_sampling = 'NONE'; me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); o.visible_shadow = False; return o
_gr = {}
def mass(n):
    if n not in _gr: a = np.fromfile(f'{D}/{n}.bin', np.float32).reshape(-1, 9)[:, :3]; _gr[n] = float(np.ptp(a, axis=0).max())
    return _gr[n]
def lade(n, loc=(0, 0, 0), rot=(0, 0, 0), gr=2., schub=.0, ton=None, russ=0., glut=1., lampen=True, eltern=None):
    """Spielmodell: s_<rumpf>, o_<ort>, b_<bau>; vorwaerts = +x. rot in Grad"""
    J, P = _roh(n); s = gr / mass(n); e = leer(loc, rot, s); e['roh'] = n; T = []
    for q, A in P:
        if len(A) < 3: continue
        o = _mesh(n, A, _spielmat(q, ton, russ, glut)); o.parent = e; T.append(o)
        if q['tr']: o.visible_shadow = False
    Z = lambda p: V((p[0], -p[2], p[1]))
    if lampen:
        for p, gr, c in J['L']:
            o = kugel(gr * .07, leucht((*[min(1., x) for x in c], 1), 14)); o.location = Z(p); o.parent = e
    if schub:
        for p, d, r, c in J['F']:
            k = max(c) or 1; f = [x / k for x in c]; a = Z(p); d = Z(d).normalized(); o = strahl(a, d, r * (3 + 11 * schub), r * .82, (*f, 1), 5 + 16 * schub); o.parent = e; o = strahl(a, d, r * (1.6 + 5 * schub), r * .5, (*[.5 + .5 * x for x in f], 1), 16 + 26 * schub); o.parent = e
            l = punkt(a + d * r * .8, 30 * r * r * (schub + .2), f, r * .4); l.parent = e
    if eltern: e.parent = eltern
    e['t'] = len(T); return e
def bruch(n, loc=(0, 0, 0), rot=(0, 0, 0), gr=2., schnitte=((0, 1),), spalt=.5, dreh=10, zack=.16, russ=.75, glut=.0, ton=None, seed=1, funken=True):
    """Spielmodell in Stuecke gerissen; schnitte = Lage entlang der Laengsachse"""
    J, P = _roh(n); r = np.random.default_rng(seed); G = leer(loc, rot, gr / mass(n)); A = np.concatenate([a for _, a in P]); lo, hi = A[:, :3].min(0), A[:, :3].max(0); L = hi - lo; ph = r.random(12) * 9
    cuts = sorted(c[0] for c in schnitte); st = [leer() for _ in range(len(cuts) + 1)]
    for q, a in P:
        if len(a) < 3 or q['tr']: continue
        c = a[:, :3].reshape(-1, 3, 3).mean(1); u = c / L.max(); wel = sum(np.sin(u @ (r2 := np.array([np.sin(ph[i] * 3) * 14, np.cos(ph[i] * 5) * 17, np.sin(ph[i] * 7) * 17])) + ph[i]) for i in range(5)) * zack / 5 * 1.7 + (r.random(len(c)) - .5) * zack * .22
        t = (c[:, 0] - lo[0]) / L[0] + wel * L[1:].max() / L[0]; k = np.searchsorted(cuts, t); d = np.min([abs(t - x) for x in cuts], 0) * L[0]; weg = r.random(len(c)) < np.exp(-d / (.05 * L[0])) * .7
        for i in range(len(cuts) + 1):
            f = (k == i) & ~weg
            if f.any(): o = _mesh(n, a.reshape(-1, 3, 9)[f].reshape(-1, 9), _spielmat(q, ton, russ, glut)); o.parent = st[i]
    dk = MAT.setdefault('innen', metall('#25211e', .5, .7, .3)); gl = leucht('#ff7a26', 14)
    for i, e in enumerate(st):
        a = (i - len(cuts) / 2); piv = V(((lo[0] + L[0] * ((cuts[i - 1] if i else 0) + (cuts[i] if i < len(cuts) else 1)) / 2), 0, (lo[2] + hi[2]) / 2)); q = Euler([math.radians(dreh) * r.uniform(-1, 1) for _ in range(3)]).to_matrix().to_4x4(); e.matrix_world = Matrix.Translation(V((a * spalt * L[0] * .22, r.uniform(-.06, .06) * L[1], r.uniform(-.12, .12) * L[2])) + piv) @ q @ Matrix.Translation(-piv); e.parent = G
        for x in ([cuts[i - 1]] if i else []) + ([cuts[i]] if i < len(cuts) else []):
            X = lo[0] + L[0] * x; f = (abs(A[:, 0] - X) < L[0] * .04); B = A[f][:, :3] if f.any() else A[:, :3]; b0, b1 = np.percentile(B[:, 1:], 22, 0), np.percentile(B[:, 1:], 78, 0); w = (b1 - b0)
            for _ in range(26):
                p = V((X + r.uniform(-.05, .05) * L[0], r.uniform(b0[0], b1[0]), r.uniform(b0[1], b1[1]))); d = V((r.normal() * 1.6, r.normal() * .5, r.normal() * .5)).normalized() * L[0] * r.uniform(.03, .10); o = tube([p, p + d * .5 + V((0, 0, .004)), p + d], L[0] * r.uniform(.0010, .0032), dk); o.parent = e
            for _ in range(5): o = quader(L[0] * r.uniform(.005, .02), max(w[0], .02) * r.uniform(.3, 1), max(w[1], .02) * r.uniform(.02, .3), dk, 0); o.location = (X + r.uniform(-.04, .04) * L[0], (b0[0] + b1[0]) / 2, r.uniform(b0[1], b1[1])); o.parent = e
            if funken:
                for _ in range(9): o = kugel(L[0] * r.uniform(.0008, .0024), gl); o.location = (X + r.uniform(-.03, .03) * L[0], r.uniform(b0[0], b1[0]), r.uniform(b0[1], b1[1])); o.parent = e
    return G
def truemmer(n, um=(0, 0, 0), weit=3., gr=.05, mat=None, seed=3, flach=.4):
    r = np.random.default_rng(seed); L = [mat] if mat else [MAT.setdefault('tr1', metall('#6a6c70', .45, .7, .25)), MAT.setdefault('tr2', metall('#2b2a2a', .5, .6, .3)), MAT.setdefault('tr3', lack('#8a5a36', .5, .8))]; weit = weit if isinstance(weit, tuple) else (weit,) * 3; O = []
    for i in range(n):
        g = gr * (.25 + r.pareto(2.2) * .7); g = min(g, gr * 4); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: v.co = V((v.co.x * r.uniform(.6, 1.6), v.co.y * r.uniform(.3, 1.1), v.co.z * r.uniform(.05, flach))) + V(r.normal(size=3) * .13)
        o = _o(bm, L[i % len(L)], 0, 't', False); o.scale = (g,) * 3; o.location = V(um) + V(r.normal(size=3)) * V(weit); o.rotation_euler = r.random(3) * 6; O.append(o)
    return O
_ico = {}
def schar(L, mat, sub=2, name='schar'):
    """viele Kugeln in einem Netz; L = [(Ort oder Matrix, Radius), ...]"""
    if sub not in _ico: bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); bm.verts.ensure_lookup_table(); _ico[sub] = (np.array([v.co[:] for v in bm.verts]), np.array([[v.index for v in f.verts] for f in bm.faces])); bm.free()
    P, F = _ico[sub]; n = len(P); A = np.empty((len(L) * n, 3), np.float32)
    for i, (m, r) in enumerate(L):
        if isinstance(m, Matrix): q = np.array(m); A[i * n:(i + 1) * n] = (P * r) @ q[:3, :3].T + q[:3, 3]
        else: A[i * n:(i + 1) * n] = P * r + np.array(m)
    G = (F[None] + (np.arange(len(L)) * n)[:, None, None]).reshape(-1, 3); me = bpy.data.meshes.new(name); me.vertices.add(len(A)); me.vertices.foreach_set('co', A.ravel()); me.loops.add(G.size); me.loops.foreach_set('vertex_index', G.ravel().astype(np.int32)); me.polygons.add(len(G)); me.polygons.foreach_set('loop_start', np.arange(0, G.size, 3, dtype=np.int32)); me.polygons.foreach_set('use_smooth', [True] * len(G)); me.update(calc_edges=True); me.materials.append(mat); o = bpy.data.objects.new(name, me); C.collection.objects.link(o); return o
def funkeln(n, um, weit, r0, col, st, seed=4):
    r = np.random.default_rng(seed); m = leucht(col, st); weit = weit if isinstance(weit, tuple) else (weit,) * 3
    return schar([(V(um) + V(r.normal(size=3)) * V(weit), r0 * (.3 + r.random() ** 3 * 1.8)) for i in range(n)], m, 1, 'fk')

# ---------- Werkstoffe ----------
def fels(col='#6f655a', col2=None, sc=1., rau=.95, eis=0.):
    m = M('fels'); a = lin(col); b = lin(col2) if col2 else tuple(x * .35 for x in a[:3]) + (1,); n1 = m.noise(1.3 * sc, 14, .62); n2 = m.noise(7 * sc, 12, .7); vo = m.add('TexVoronoi', {'Scale': 3.4 * sc, 'Vector': m.co()}).outputs[0]
    c = m.mix(m.ramp(n1, (.35, (0, 0, 0)), (.65, (1, 1, 1))), b, a); c = m.mix(.5, c, m.ramp(n2, (.3, (.35, .35, .35)), (.7, (1, 1, 1))), 'MULTIPLY'); h = m.math('ADD', m.math('MULTIPLY', n2, .5), m.math('ADD', n1, m.math('MULTIPLY', m.math('SMOOTH_MIN', vo, .35, .2), .8)))
    m.P(Base_Color=c, Roughness=rau, Normal=m.bump(h, .9, .10 / sc)); return m.m
def eis(col='#bfe2f2', trueb=.35, ior=1.31, wellig=.55):
    m = M('eis'); n = m.noise(2.2, 10, .65); m.P(Base_Color=lin(col), Roughness=m.math('ADD', .04, m.math('MULTIPLY', m.ramp(n, (.4, (0, 0, 0)), (.7, (1, 1, 1))), trueb)), IOR=ior, Transmission_Weight=.93, Normal=m.bump(m.math('ADD', n, m.math('MULTIPLY', m.noise(14, 8, .7), .3)), wellig, .06), Specular_IOR_Level=.6); return m.m
def glas(col='#ffffff', rau=.0, ior=1.45): return einfach('glas', col, rau, Transmission_Weight=1., IOR=ior)
def obsidian(adern=2.5, col='#4ff0dc', sc=3., rau=.12):
    m = M('obs'); nn = m.add('TexNoise', {'Scale': 1.7 * sc, 'Detail': 5}); m.t.links.new(m.co(), nn.inputs['Vector']); a = m.add('VectorMath', operation='SCALE'); m.set(a, 0, nn.outputs[1]); a.inputs['Scale'].default_value = .5 / sc; b = m.add('VectorMath', operation='ADD'); m.set(b, 0, m.co()); m.set(b, 1, a.outputs[0]); v = m.add('TexVoronoi', {'Scale': sc, 'Vector': b.outputs[0]}, feature='DISTANCE_TO_EDGE')
    ad = m.math('MULTIPLY', m.ramp(v.outputs[0], (0, (1, 1, 1)), (.03, (0, 0, 0))), m.ramp(m.noise(.55 * sc, 3), (.46, (0, 0, 0)), (.62, (1, 1, 1))))
    m.P(Base_Color=hexc('#0b1016'), Roughness=m.math('ADD', rau, m.math('MULTIPLY', m.noise(6 * sc, 7), .2)), Specular_IOR_Level=.9, Coat_Weight=.5, Emission_Color=lin(col), Emission_Strength=m.math('MULTIPLY', ad, adern), Normal=m.bump(m.noise(2.4 * sc, 6, .6), .35, .05)); return m.m
def holz(col='#5a3018', col2='#2a130a', sc=1., rau=.32):
    m = M('holz'); mp = m.add('Mapping', {'Vector': m.co()}); mp.inputs['Scale'].default_value = (9 * sc, 9 * sc, .9 * sc); n = m.add('TexNoise', {'Scale': 2.4, 'Detail': 9, 'Roughness': .62, 'Distortion': 1.4, 'Vector': mp.outputs[0]}).outputs[0]
    m.P(Base_Color=m.mix(m.ramp(n, (.35, (0, 0, 0)), (.66, (1, 1, 1))), lin(col2), lin(col)), Roughness=rau, Coat_Weight=.4, Coat_Roughness=.18, Normal=m.bump(n, .2, .004)); return m.m
def messing(col='#c9964a', rau=.24): return metall(col, rau, .45, .4)
def laub(col='#3f7a2c'):
    m = M('laub'); i = m.add('ObjectInfo').outputs['Random']; g = m.add('NewGeometry').outputs['Random Per Island']; m.P(Base_Color=m.mix(g, lin(col), tuple(x * 1.9 for x in lin(col)[:3]) + (1,)), Roughness=.5, Subsurface_Weight=.15, Subsurface_Scale=.02, Transmission_Weight=.12); return m.m

# ---------- Requisiten ----------
def brocken(r=1., mat=None, seed=1, loc=(0, 0, 0), sc=(1, .85, .8), sub=6, rauh=.42, krater=5):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); o = _o(bm, mat or MAT.setdefault('fels', fels()), 0, 'fels'); me = o.data; n = len(me.vertices); a = np.empty(n * 3, np.float32); me.vertices.foreach_get('co', a); p = a.reshape(-1, 3); g = np.random.default_rng(seed); d = np.ones(n)
    for k, am in ((1.4, .34), (2.9, .20), (6, .10), (12, .05), (25, .024), (50, .011)):
        for _ in range(4): w = g.normal(size=3); w /= np.linalg.norm(w); w2 = g.normal(size=3); d += rauh * am * (1 - 2 * np.abs(np.sin(p @ w * k + 2 * np.sin(p @ w2 * k * .7 + g.random() * 6) + g.random() * 6))) * .5
    for _ in range(krater): w = g.normal(size=3); w /= np.linalg.norm(w); R = g.uniform(.12, .42); q = np.linalg.norm(p - w, axis=1) / R; d += R * .30 * (np.clip(q, 0, 1) ** 2 - 1) * (q < 1) + R * .09 * np.exp(-((q - 1.06) / .13) ** 2)
    p = p * d[:, None] * np.array(sc) * r; me.vertices.foreach_set('co', p.astype(np.float32).ravel()); me.update(); o.location = loc; return o
def rohr(P, r, mat, **k): return tube([V(p) for p in P], r, mat, **k)
def zyl(r, h, mat, loc=(0, 0, 0), rot=(0, 0, 0), seg=48, r2=None, bev=.004): o = scheibe(r, h, mat, seg, r2, bev); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; return o
def kiste(a, b, c, mat, loc=(0, 0, 0), rot=(0, 0, 0), bev=.006): o = quader(a, b, c, mat, bev); o.location = loc; o.rotation_euler = [math.radians(x) for x in rot]; return o
def ball(r, mat, loc=(0, 0, 0), s=(1, 1, 1), seg=0):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=r); o = _o(bm, mat, 0, 'ball'); o.location = loc; o.scale = s; return o
def ring(R, r, mat, loc=(0, 0, 0), rot=(0, 0, 0), n=96, bogen=TAU, start=0):
    zu = bogen >= TAU - .01; o = tube([V((R * math.cos(t), R * math.sin(t), 0)) for t in np.linspace(start, start + bogen, n + 1)[:n if zu else None]], r, mat, zu); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; return o
def dreh(prof, mat, loc=(0, 0, 0), rot=(0, 0, 0), n=72, s=1.):
    """Drehkoerper aus [(r, z), ...]"""
    P = [(r * math.cos(t) * s, r * math.sin(t) * s, z * s) for r, z in prof for t in np.linspace(0, TAU, n, endpoint=False)]; k = len(prof); F = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(k - 1) for j in range(n)]; o = netz('dreh', P, F, None, mat); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; return o
def kristall(r, h, mat, loc=(0, 0, 0), richt=(0, 0, 1), n=6, sp=.28, seed=0):
    g = np.random.default_rng(seed); bm = bmesh.new(); a0 = g.random() * 6; U_ = [bm.verts.new((r * .8 * math.cos(a0 + TAU * i / n), r * .8 * math.sin(a0 + TAU * i / n), 0)) for i in range(n)]; O_ = [bm.verts.new((r * g.uniform(.8, 1.1) * math.cos(a0 + TAU * i / n), r * g.uniform(.8, 1.1) * math.sin(a0 + TAU * i / n), h * (1 - sp) * g.uniform(.86, 1.06))) for i in range(n)]; t = bm.verts.new((r * g.uniform(-.2, .2), r * g.uniform(-.2, .2), h))
    for i in range(n): j = (i + 1) % n; bm.faces.new((U_[i], U_[j], O_[j], O_[i])); bm.faces.new((O_[i], O_[j], t))
    bm.faces.new(U_[::-1]); o = _o(bm, mat, r * .02, 'kr', False); o.location = loc; o.rotation_euler = V(richt).to_track_quat('Z', 'Y').to_euler(); return o
# Beschriftungen der englischen Bildvarianten: EE_SPRACHE=en setzen, Ergebnis nach img/szenen/en/ legen und den Namen in js/i18n.js (schilder) eintragen
EN = {} if os.environ.get('EE_SPRACHE') != 'en' else {
    'STABIL': 'STABLE', 'Bitte erst nach': 'Please do not wake', 'dem Krieg wecken': 'until after the war', 'FLUGSCHREIBER': 'FLIGHT RECORDER', 'NICHT ÖFFNEN': 'DO NOT OPEN',
    'GRUBE 9': 'PIT 9', 'QUARANTÄNE': 'QUARANTINE', 'ABSTAND HALTEN': 'KEEP YOUR DISTANCE', 'RADIO SAUM': 'RADIO FRINGE', 'RETTUNGSKAPSEL 2': 'ESCAPE POD 2', 'POST': 'MAIL', 'Freibund · Linie Halden': 'Free League · Halden Line',
    'DANKE': 'THANKS', 'An den Fremden': 'To the stranger', 'mit dem Schiff': 'with the ship', 'Nicht für das Geld.': 'Not for the money.', 'Für den Morgen,': 'For the morning', 'an dem ihr kamt.': 'you came.',
    'Lieber Fremder,': 'Dear stranger,', 'der Brief war elf Jahre': 'the letter took eleven', 'unterwegs. Sie hat ihn': 'years to arrive. She', 'dreimal gelesen.': 'read it three times.',
    'Dann hat sie gelacht.': 'Then she laughed.', 'Das hatten wir lange': 'We had not heard', 'nicht gehört.': 'that in a long time.', 'Danke.': 'Thank you.', 'VERSIEGELT': 'SEALED', 'ZOLL': 'CUSTOMS', 'FORMULAR 27-B': 'FORM 27-B', 'GEPRÜFT': 'CLEARED', 'Name des Schiffes': 'Name of ship', 'Grund der Reise': 'Reason for travel', 'Ladung': 'Cargo', 'Zuletzt gesehen in': 'Last seen at', 'Nächste Angehörige': 'Next of kin',
    'GESUCHT': 'WANTED', 'TOT GENÜGT': 'DEAD WILL DO', 'Belohnung: erheblich': 'Reward: considerable', 'SCHMUGGEL': 'SMUGGLING', 'FLUCHT': 'ESCAPE', 'AUF': 'CON', 'TRAG': 'TRACT', 'STORNIERT': 'CANCELLED',
    'ER BLIEB': 'HE STAYED', 'Du hättest es': 'You might have', 'sehen können.': 'seen it. For', 'Ich habe es dir': 'forty years', 'vierzig Jahre lang': 'I never', 'nicht gesagt.': 'told you.', 'Danke für jeden': 'Thank you for', 'einzelnen Zug.': 'every move.',
    'ELEGIE 3': 'ELEGY 3', 'ELEGIE': 'ELEGY', 'MORGEN': 'MORNING', 'VERLUSTE': 'LOSSES', 'KARAWANE 7': 'CARAVAN 7'}
def schrift(t, gr, mat, loc=(0, 0, 0), rot=(90, 0, 0), tief=.002, font=None, mitte=True):
    t = EN.get(t, t)
    c = bpy.data.curves.new('s', 'FONT'); c.body = t; c.size = gr; c.extrude = tief; c.align_x = 'CENTER' if mitte else 'LEFT'; c.align_y = 'CENTER'
    if font: c.font = bpy.data.fonts.load(font, check_existing=True)
    o = bpy.data.objects.new('schrift', c); C.collection.objects.link(o); c.materials.append(mat); me = bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); me.polygons.foreach_set('use_smooth', [False] * len(me.polygons)); bpy.data.objects.remove(o); bpy.data.curves.remove(c); me.materials.clear(); me.materials.append(mat); o = bpy.data.objects.new('schrift', me); C.collection.objects.link(o); o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]; return o
def an(o, e): o.parent = e; return o
def alles(e, f):
    """Requisiten aus f() an einen Leerknoten haengen"""
    v = set(bpy.data.objects); f(); [setattr(o, 'parent', e) for o in bpy.data.objects if o not in v and o.parent is None and o is not e]; return e
def container(col='#b0562a', loc=(0, 0, 0), rot=(0, 0, 0), s=1., txt=None, offen=False):
    e = leer(loc, rot, s); m = MAT.setdefault('cont' + col, lack(col, .5, .9)); d = MAT.setdefault('cdark', metall('#2c2d30', .5, .6)); L, B, H_ = 2.4, 1., 1.05
    def f():
        for sy in (-1, 1):
            for i in range(20): kiste(.062, .05, H_ * .9, m, (-L / 2 + .12 + i * .114, sy * B / 2, 0), bev=.008)
            kiste(L * .97, .03, H_ * .94, m, (0, sy * (B / 2 - .015), 0))
        for i in range(20): kiste(.062, B * .9, .04, m, (-L / 2 + .12 + i * .114, 0, H_ / 2), bev=.008)
        kiste(L * .97, B, .04, m, (0, 0, H_ / 2 - .03)); kiste(L * .97, B, .06, d, (0, 0, -H_ / 2)); kiste(.03, B, H_, m, (-L / 2 + .02, 0, 0))
        for x in (-1, 1):
            for y in (-1, 1): kiste(.08, .08, H_ + .06, d, (x * L / 2, y * B / 2, 0), bev=.01); [kiste(.13, .12, .1, d, (x * L / 2, y * B / 2, z * H_ / 2), bev=.015) for z in (-1, 1)]
        for y in (-1, 1): a = 105 if offen else 0; q = leer((L / 2, y * B / 2, 0), (0, 0, y * a)); t = kiste(.04, B * .48, H_ * .94, m, (0, -y * B * .24, 0)); t.parent = q; [setattr(rohr([(.04, -y * B * k, -H_ * .45), (.04, -y * B * k, H_ * .45)], .013, d), 'parent', q) for k in (.14, .34)]
        if txt: w = MAT.setdefault('weiss', einfach('w', '#d8d4c8', .6)); schrift(txt, .3, w, (0, -B / 2 - .028, .05)); 
    return alles(e, f)
def astronaut(loc=(0, 0, 0), rot=(0, 0, 0), s=1., pose=None, col='#c9c5ba', acc='#d8702a', visier='#d9a04a', licht_=True, seed=1):
    """Raumanzug, 1.85 hoch, blickt nach -y. pose: Winkel in Grad {arm_l:(vor,seit,beuge), arm_r, bein_l:(vor,seit,knie), bein_r, kopf:(nick,dreh)}"""
    p = dict(arm_l=(18, 14, 24), arm_r=(18, 14, 24), bein_l=(4, 5, 8), bein_r=(-4, 5, 10), kopf=(0, 0)); p.update(pose or {}); e = leer(loc, rot, s); g = np.random.default_rng(seed)
    st = M('anzug'); a = lin(col); n = st.noise(5, 9, .65); w1 = st.noise(130, 2); st.P(Base_Color=st.mix(st.ramp(n, (.42, (0, 0, 0)), (.72, (1, 1, 1))), a, tuple(x * .45 for x in a[:3]) + (1,)), Roughness=.82, Sheen_Weight=.3, Normal=st.bump(st.math('ADD', st.math('MULTIPLY', st.noise(11, 4, .5, dist=1.6), 1.), st.math('MULTIPLY', w1, .06)), .55, .035)); st = st.m
    ac = lack(acc, .45, .5); du = metall('#2a2c30', .5, .4); me = metall('#a9adb2', .3, .4); hs = einfach('schale', '#d6d3ca', .35, Coat_Weight=.4); K = []
    def kap(A, B, r1, r2): A, B = V(A), V(B); k = max(3, int((B - A).length / .022)); [K.append((A.lerp(B, i / k), r1 + (r2 - r1) * i / k)) for i in range(k + 1)]
    R = lambda ax, w: Matrix.Rotation(math.radians(w), 3, ax); hu, br = .93, 1.40; G = {}
    kap((0, 0, hu - .02), (0, 0, br - .06), .155, .175); kap((-.10, 0, br - .02), (.10, 0, br - .02), .13, .13); kap((-.075, 0, hu - .02), (.075, 0, hu - .02), .13, .13)
    for sd, z in (('l', 1), ('r', -1)):
        f, q, b = p['arm_' + sd]; S = V((z * .215, 0, br)); d = R('X', f) @ (R('Y', -z * q) @ V((0, 0, -1))); E = S + d * .285; d2 = (R('X', f + b) @ (R('Y', -z * q * .7) @ V((0, 0, -1)))); Hn = E + d2 * .27; kap(S, E, .088, .074); kap(E, Hn, .074, .060); G['h' + sd] = (Hn, d2, z); G['e' + sd] = (E, d); G['s' + sd] = (S, d)
        f, q, b = p['bein_' + sd]; S = V((z * .098, 0, hu - .04)); d = R('X', f) @ (R('Y', -z * q) @ V((0, 0, -1))); E = S + d * .42; d2 = R('X', f - b) @ (R('Y', -z * q) @ V((0, 0, -1))); Fs = E + d2 * .40; kap(S, E, .108, .088); kap(E, Fs, .088, .078); G['f' + sd] = (Fs, d2, z, f - b); G['k' + sd] = (E, d)
    o = schar([(q, r * (1 + .03 * math.sin(i * 1.7))) for i, (q, r) in enumerate(K)], st, 2, 'anzug'); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .016; m.use_smooth_shade = True; m = o.modifiers.new('s', 'SMOOTH'); m.iterations = 5; m.factor = .6; o.parent = e
    def f():
        def reif(P, d, r, h, mt): o = scheibe(r, h, mt, 40, None, .006); o.location = P; o.rotation_euler = V(d).to_track_quat('Z', 'Y').to_euler(); return o
        for sd, z in (('l', 1), ('r', -1)):
            Hn, d, _ = G['h' + sd]; reif(Hn - d * .015, d, .069, .035, me); reif(G['s' + sd][0] + G['s' + sd][1] * .07, G['s' + sd][1], .098, .028, ac); hand = ball(.048, du, Hn + d * .05, (1, .75, 1.25)); hand.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); sx = d.cross(V((0, 1, .2))).normalized()
            for i in range(4): A = Hn + d * .085 + sx * (i - 1.5) * .023; kr = d.lerp(V((0, -1, 0)), .30 + .08 * i).normalized(); rohr([A, A + d * .03, A + d * .04 + kr * .035], .0125, du)
            rohr([Hn + d * .035 + sx * z * .03, Hn + d * .06 + sx * z * .06, Hn + d * .09 + sx * z * .062], .0135, du)
            Fs, d, _, w = G['f' + sd]; vo = V((0, -1, 0)); vo = (R('X', w) @ vo).normalized(); q = leer(Fs + d * .06); q.rotation_euler = Matrix((V((1, 0, 0)), -vo, -d)).transposed().to_euler(); b1 = ball(.085, du, (0, -.05, -.01), (.78, 1.55, .72)); b1.parent = q; b2 = kiste(.125, .27, .032, me, (0, -.05, -.062), bev=.012); b2.parent = q; reif(Fs - d * .02, d, .092, .03, me); kn = ball(.066, hs, G['k' + sd][0] + V((0, -.045, 0)), (1, .55, 1.2))
        reif((0, 0, hu + .055), (0, 0, 1), .178, .045, du); reif((0, 0, br + .085), (0, 0, 1), .135, .04, me)
        ho = leer((0, 0, br + .235), (p['kopf'][0], 0, p['kopf'][1])); h1 = ball(.158, hs, (0, .012, 0), (1, 1.02, 1.04)); h1.parent = ho; vi = ball(.150, einfach('visier', visier, .05, 1.) if visier else glas('#dfeaf2', .02), (0, -.022, -.004), (.93, 1.0, .82)); vi.parent = ho; rv = ring(.128, .011, du, (0, -.085, -.004), (90, 0, 0)); rv.scale = (1, .88, 1); rv.parent = ho
        for z in (-1, 1): q = kiste(.03, .10, .05, ac, (z * .158, -.005, .045), bev=.01); q.parent = ho; q = zyl(.017, .02, leucht('#fff2d8', 40 if licht_ else 0), (z * .158, -.063, .045), (90, 0, 0)); q.parent = ho
        kiste(.36, .17, .50, hs, (0, .225, br - .13), bev=.035); kiste(.30, .06, .16, du, (0, .315, br - .05), bev=.02); [zyl(.055, .40, me, (z * .10, .30, br - .22)) for z in (-1, 1)]; kiste(.2, .07, .13, du, (0, -.185, br - .13), bev=.014)
        for i, c in enumerate(('#ff5a2a', '#6fe0a0', '#8cc8ff')): kiste(.03, .012, .014, leucht(c, 9), (-.055 + i * .05, -.224, br - .10), bev=.002)
        for z in (-1, 1): rohr([(z * .11, -.16, br + .06), (z * .125, -.19, br - .08), (z * .12, -.17, br - .25), (z * .13, -.05, br - .36)], .014, du); rohr([(z * .07, -.19, br - .17), (z * .15, -.22, br - .24), (z * .20, -.06, br - .22), (z * .17, .16, br - .2)], .016, me)
        kiste(.09, .004, .06, ac, (.10, -.178, br - .0), bev=.004)
    alles(e, f); return e

def licht(d, key=7., fuell=1.1, kant=0., col=(1, .93, .84), kuehl='#9db8e0', vor=.55):
    """Sonne aus der Richtung der Tafel, etwas zur Kamera gedreht, dazu schwaches Gegenlicht"""
    d = V(d); d = V((d.x, min(d.y, .6) - vor, max(d.z, .15))).normalized(); sonne(d, key, col); sonne((-d.x * .8, -.8, -.25), fuell, kuehl, 20)
    if kant: sonne((-d.x, .8, .5), kant, col, 3)
def ast(e, p, d, L, r, tiefe, holz_, blatt, g, wuchs=.34):
    """verzweigt rekursiv; blatt sammelt (Punkt, Richtung)"""
    P = [V(p)]; d = V(d).normalized()
    for i in range(5): d = (d + V(g.normal(size=3)) * .16 + V((0, 0, .05))).normalized(); P.append(P[-1] + d * L / 5)
    o = tube(P, r, holz_); o.parent = e; me = o.data
    if tiefe <= 1:
        for i in range(2, 6): blatt.append((P[i], d))
    if tiefe <= 0: return
    for i in range(g.integers(2, 4) + (tiefe > 2)):
        q = P[int(g.integers(3, 6))]; w = (d + V(g.normal(size=3)) * .62 + V((0, 0, .12))).normalized(); ast(e, q, w, L * g.uniform(.62, .84), r * .62, tiefe - 1, holz_, blatt, g)
def baum(loc=(0, 0, 0), rot=(0, 0, 0), h=1., mat=None, blatt=None, blueten=None, tiefe=4, seed=2, dichte=7, gr=.035):
    g = np.random.default_rng(seed); e = leer(loc, rot, h); B = []; ast(e, (0, 0, -.03), (0, 0, 1), .42, .040, tiefe, mat or holz('#4a3526', '#1e130c', 2, .8), B, g)
    for m, n, s in ((blatt or laub(), dichte, gr), *(((blueten, 2, gr * .7),) if blueten else ())):
        if n <= 0: continue
        P, F = [], []
        for p, d in B:
            for _ in range(n):
                c = V(p) + V(g.normal(size=3)) * .055; a = V(g.normal(size=3)).normalized(); b = a.cross(V(g.normal(size=3))).normalized(); l = s * g.uniform(.6, 1.3); i = len(P); P += [c - a * l, c + b * l * .42, c + a * l, c - b * l * .42]; F.append([i, i + 1, i + 2, i + 3])
        o = netz('laub', P, F, None, m); o.parent = e
    return e
def feuer(r, loc, seed=1, st=9., dunkel=.5, sc=(1, 1, 1)):
    """erstarrter Feuerball"""
    m = M('feuer'); n = m.noise(1.5, 12, .68, dist=.7); n2 = m.noise(4.5, 9, .7); q = m.math('ADD', m.math('MULTIPLY', n, .7), m.math('MULTIPLY', n2, .35)); c = m.ramp(q, (.43, (.0, .0, .0)), (.50, (.22, .012, .002)), (.57, (1., .16, .02)), (.70, (1., .62, .22)))
    m.P(Base_Color=(.02, .015, .012, 1), Roughness=1., Emission_Color=c, Emission_Strength=st, Normal=m.bump(q, 1., .2)); o = brocken(r, m.m, seed, loc, sc, 6, .60, 0); return o
def geist(e, col='#6ff0e0', st=1.6, kern=.02):
    """macht ein geladenes Modell durchscheinend"""
    m = bpy.data.materials.new('geist'); m.use_nodes = True; t = m.node_tree; N = t.nodes; N.clear(); X = t.links.new; o = N.new('ShaderNodeOutputMaterial'); a = N.new('ShaderNodeAddShader'); tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; X(lw.outputs['Facing'], q.inputs[0]); q.inputs[1].default_value = st * .22; q.inputs[2].default_value = st * kern; X(q.outputs[0], em.inputs[1]); em.inputs[0].default_value = lin(col); tr.inputs[0].default_value = (.93, .95, .96, 1); X(tr.outputs[0], a.inputs[0]); X(em.outputs[0], a.inputs[1]); X(a.outputs[0], o.inputs[0]); m.cycles.emission_sampling = 'NONE'
    for c in e.children_recursive:
        if c.type == 'MESH' and c.name[:6] != 'strahl': c.data.materials.clear(); c.data.materials.append(m); c.visible_shadow = False
    return e
def wal(loc, rot=(0, 0, 0), gr=1., col='#7fd8ff', st=1.5):
    e = leer(loc, rot, gr); T = np.linspace(0, 1, 34); P, F = [], []; n = 28
    for t in T:
        r = .19 * math.sin(pi * min(1, t * 1.02) ** .62) ** .8 * (1 - .55 * t) + .004; z = -.05 * math.sin(pi * t) + .12 * max(0, t - .6) ** 1.5
        for a in np.linspace(0, TAU, n, endpoint=False): k = 1 + .10 * (math.sin(a * 9) if math.sin(a) < -.2 and t < .55 else 0); P.append((.5 - t, math.cos(a) * r * 1.05 * k, math.sin(a) * r * (.92 if math.sin(a) > 0 else 1.1) * k + z))
    F = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(len(T) - 1) for j in range(n)]; netz('wal', P, F, None, None).parent = e
    def flosse(Q): o = netz('fl', [V(q) for q in Q], [[0, 1, 2, 3], [3, 2, 4, 5]], None, None, sub=2); o.modifiers.new('d', 'SOLIDIFY').thickness = .012; o.parent = e
    for y in (-1, 1): flosse([(.22, y * .13, -.07), (.10, y * .14, -.09), (.00, y * .32, -.16), (.10, y * .32, -.15), (-.10, y * .50, -.20), (-.02, y * .48, -.19)]); flosse([(-.44, y * .0, .02), (-.52, y * .0, .02), (-.60, y * .14, .05), (-.50, y * .14, .05), (-.66, y * .25, .06), (-.62, y * .25, .06)])
    geist(e, col, st, .05); g = np.random.default_rng(int(abs(loc[0]) * 99)); L = leucht(col, 7)
    for i in range(46): t = g.uniform(.05, .85); a = g.uniform(.1, 3.0); r = .19 * math.sin(pi * t ** .62) ** .8 * (1 - .55 * t); o = kugel(.004 * g.uniform(.5, 1.6), L); o.location = (.5 - t, math.cos(a) * r, math.sin(a) * r * .9 - .05 * math.sin(pi * t)); o.parent = e
    return e
# ---------- Innenraeume ----------
def wandfeld(b, h, loc=(0, 0, 0), rot=(0, 0, 0), seed=1, col='#3b4048', licht_col=None, tief=.10, n=(8, 4)):
    e = leer(loc, rot); g = np.random.default_rng(seed); m = MAT.setdefault('wf' + col, lack(col, .5, .5)); m2 = MAT.setdefault('wf2', metall('#24272c', .5, .5)); 
    def f():
        kiste(b, .04, h, m2, (0, .1, 0)); dx, dz = b / n[0], h / n[1]
        for i in range(n[0]):
            for j in range(n[1]):
                k = g.random(); x, z = -b / 2 + dx * (i + .5), -h / 2 + dz * (j + .5); t = tief * g.uniform(.25, 1)
                if k < .62: kiste(dx * .95, t, dz * .94, m, (x, .08 - t / 2, z), bev=.012)
                elif k < .78:
                    for q in range(6): kiste(dx * .8, .03, dz * .06, m2, (x, .05, z + (q - 2.5) * dz * .13), (24, 0, 0), .004)
                elif k < .9: kiste(dx * .9, .03, dz * .9, m2, (x, .06, z)); [zyl(dx * .05 * g.uniform(.6, 1.6), dz * .98, m2 if q % 2 else m, (x + (q - 1.5) * dx * .2, 0, z)) for q in range(4)]
                else: kiste(dx * .9, t, dz * .9, m, (x, .08 - t / 2, z), bev=.01); (kiste(dx * .5, .01, dz * .10, leucht(licht_col or '#ffb060', 6), (x, .07 - t, z + dz * .2), bev=.002))
    alles(e, f); return e
def becher(loc, rot=(0, 0, 0), col='#d8d2c4', s=1.):
    e = leer(loc, rot, s); m = einfach('keramik', col, .22, Coat_Weight=.6); alles(e, lambda: (dreh([(0, 0), (.036, 0), (.040, .006), (.042, .09), (.0385, .09), (.037, .010), (0, .008)], m), ring(.026, .006, m, (.043, 0, .046), (90, 0, 0), 32, pi * 1.1, -pi * .55))); return e

def kopie(e, loc, rot=(0, 0, 0), s=1.):
    """Zweitstueck mit gemeinsamen Netzen"""
    n = leer(loc, rot, s); inv = e.matrix_world.inverted(); C.view_layer.update(); inv = e.matrix_world.inverted()
    for c in e.children_recursive:
        if c.type in ('MESH', 'FONT', 'LIGHT'): q = bpy.data.objects.new(c.name, c.data); C.collection.objects.link(q); q.visible_shadow = c.visible_shadow; q.parent = n; q.matrix_local = inv @ c.matrix_world; [setattr(q.modifiers.new(m.name, m.type), 'thickness', m.thickness) for m in c.modifiers if m.type == 'SOLIDIFY']
    return n
