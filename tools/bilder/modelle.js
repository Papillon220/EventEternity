// EventEternity - holt Schiffe, Stationen, Gebaeude und Himmel aus dem Spiel, damit Blender sie rendern kann.
// Aufruf: PW=<Ordner mit playwright-core> node modelle.js <index.html> <ausgabeordner> [modelle|himmel|alles]
const fs = require('fs'), path = require('path'), { chromium } = require((process.env.PW || '') + 'playwright-core');
const [html, out, was = 'alles'] = process.argv.slice(2); fs.mkdirSync(out + '/tex', { recursive: true });
/* Himmelstafeln: Sicht der Kamera entlang d, Planet pl = [Typ, Radius, x, y, Tiefe, Stadt], s = Richtung zur Sonne (Kamerasicht: x rechts, y oben, z zur Kamera) */
const T = {
  eis: { sys: 'thule', d: [.4, .05, -1], pl: ['ice', 60, -62, -44, 150], s: [.9, .35, -.1] }, halden: { sys: 'halden', d: [-.8, .1, .4], pl: ['barren', 26, 58, 16, 170], s: [-.8, .4, .3] },
  gasrot: { sys: 'lindwurm', d: [1, .05, .2], pl: ['gasred', 52, 70, 22, 210, 0, 42], s: [-.8, .25, .25] }, gasblau: { sys: 'aurelia', d: [-.3, 0, 1], pl: ['gasblue', 74, -96, 28, 210, 0, 42], s: [.8, .3, .2] },
  ozean: { sys: 'brack', d: [.3, .1, 1], pl: ['ocean', 120, 20, -138, 170], s: [-.6, .5, -.4] }, wueste: { sys: 'tharsis', d: [-1, .05, .1], pl: ['desert', 90, 74, -58, 170], s: [-.7, .5, -.1] },
  lava: { sys: 'kestrel', d: [.2, 0, -1], pl: ['lava', 44, -70, 20, 150], s: [.9, .1, -.3] }, terra: { sys: 'aurelia', d: [.8, 0, -.5], pl: ['terran', 110, -40, -118, 160, 1], s: [.5, .3, -.9] },
  gift: { sys: 'nadir', d: [-.6, 0, -.6], pl: ['toxic', 40, 66, -26, 150], s: [-.7, .3, .1] }, sand: { sys: 'zephyra', d: [.5, .1, .8], pl: ['gassand', 60, 62, 6, 200, 0, 42], s: [-.9, .1, .2] },
  ithwelt: { sys: 'styx', d: [.7, .1, .7], pl: ['ith', 70, -58, -46, 150], s: [.7, .5, .2] }, gruen: { sys: 'kairos', d: [.1, 0, 1], pl: ['gasgreen', 46, 64, 26, 190, 0, 42], s: [-.7, .35, .3] },
  loch: { sys: 'saum', loch: [330, 30, 14, 300, .2, -.2], s: [.35, .15, -.9] }, lochnah: { sys: 'saum', loch: [620, 0, 26, 300, .12, .16], s: [.05, .2, -1] }, lochfern: { sys: 'elegie', loch: [92, -58, 26, 300, .2, .5], s: [-.6, .3, -.6] },
  meridian: { sys: 'meridian', d: [.9, .1, -.4], s: [.7, .4, .2] }, omphalos: { sys: 'omphalos', d: [-.2, .2, -1], s: [-.6, .5, .1] }, vesper: { sys: 'vesper', d: [-.7, .1, .7], stern: ['N', 1.5, 40, 16, 190], s: [.6, .25, -.6] },
  nebel: { sky: ['#6a4210', '#d89a3a', 1.9], s: [.5, .5, -.4] }, teal: { sky: ['#0c4c4a', '#2f6a8a', 1.8], s: [-.6, .5, .1] }, violett: { sky: ['#43247a', '#b0486a', 1.7], s: [.7, .3, .1] }, leer: { sky: ['#182030', '#2a2420', .5], s: [-.7, .5, .3] }, blau: { sky: ['#1a2a7a', '#3a6aa0', 1.6], s: [.7, .5, .2] }, glut: { sky: ['#6a1a0c', '#d0602a', 1.7], s: [-.7, .4, 0] },
};
(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--mute-audio'] }), p = await b.newPage({ viewport: { width: 800, height: 450 } });
  p.on('pageerror', e => console.log('FEHLER', e.message)); await p.goto('file:///' + path.resolve(html).replace(/\\/g, '/')); await p.waitForFunction(() => typeof Gfx !== 'undefined' && Gfx.view); await p.waitForFunction(() => Gfx.ready(), null, { timeout: 60000 });
  await p.evaluate(() => {
    window.B64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
    window.IMG = new Map(); window.img = t => { if (!t || !t.image) return null; if (!IMG.has(t.image)) IMG.set(t.image, 't' + IMG.size); return { n: IMG.get(t.image), r: [t.repeat.x, t.repeat.y], o: [t.offset.x, t.offset.y], s: t.encoding === THREE.sRGBEncoding }; };
    window.AUS = (root, anim) => {
      if (anim) for (let i = 0; i < 40; i++) Models.animate(root, i * .05); root.updateMatrixWorld(true); const P = [], L = [], F = [], bin = [];
      root.traverse(o => {
        for (let q = o; q; q = q.parent) if (!q.visible) return;
        if (o.userData && o.userData.f && o.userData.r) { const v = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), d = new THREE.Vector3(0, 0, -1).transformDirection(o.matrixWorld), s = new THREE.Vector3().setFromMatrixScale(o.matrixWorld); F.push([v.toArray(), d.toArray(), o.userData.r * s.x, o.userData.f.material.uniforms.c.value.toArray()]); return; }
        if (o.isSprite) { const v = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), s = new THREE.Vector3().setFromMatrixScale(o.matrixWorld); if (!(o.parent && o.parent.userData.f)) L.push([v.toArray(), s.x, o.material.color.toArray()]); return; }
        if (!o.isMesh) return; const m = o.material; if (m.isShaderMaterial) return; let g = o.geometry; if (g.index) g = g.toNonIndexed(); const n = g.attributes.position.count, A = g.attributes, M = o.matrixWorld, N = new THREE.Matrix3().getNormalMatrix(M), v = new THREE.Vector3(), fl = M.determinant() < 0, a = new Float32Array(n * 9);
        for (let i = 0; i < n; i++) { const j = fl ? i - i % 3 + [0, 2, 1][i % 3] : i; v.fromBufferAttribute(A.position, j).applyMatrix4(M); a.set([v.x, -v.z, v.y], i * 9); v.fromBufferAttribute(A.normal, j).applyMatrix3(N).normalize(); a.set([v.x, -v.z, v.y], i * 9 + 3); a[i * 9 + 6] = A.uv ? A.uv.getX(j) : 0; a[i * 9 + 7] = A.uv ? A.uv.getY(j) : 0; a[i * 9 + 8] = m.vertexColors && A.color ? A.color.getX(j) : 1; }
        P.push({ n, basic: !!m.isMeshBasicMaterial, col: m.color.toArray(), rough: m.roughness ?? 1, metal: m.metalness ?? 0, em: m.emissive ? m.emissive.toArray() : [0, 0, 0], ei: m.emissiveIntensity ?? 1, map: img(m.map), nor: img(m.normalMap), rm: img(m.roughnessMap), mm: img(m.metalnessMap), emap: img(m.emissiveMap), bump: img(m.bumpMap), tr: m.transparent, op: m.opacity, side: m.side }); bin.push(B64(a));
      }); return { P, L, F, bin };
    };
  });
  const save = (n, r) => { const B = r.bin.map(x => Buffer.from(x, 'base64')); fs.writeFileSync(`${out}/${n}.bin`, Buffer.concat(B)); delete r.bin; fs.writeFileSync(`${out}/${n}.json`, JSON.stringify(r)); return r.P.reduce((a, q) => a + q.n / 3, 0) | 0; };
  if (was !== 'himmel') {
    const ids = await p.evaluate(() => ({ s: Object.keys(HULLS), st: Object.values(POI).filter(q => ['station', 'wreckst', 'ruine'].includes(q.t)).map(q => [q.id, q.t === 'station' ? q.st : q.t === 'wreckst' ? 'wreckst' : q.big ? 'schloss' : 'ruine', SYSTEMS[q.sys].fac]).concat([['scherbe', 'ruine', null]]), b: Object.keys(BUILDINGS), w: Object.keys(WEAPONS) }));
    for (const s of ids.s) console.log('schiff', s, save('s_' + s, await p.evaluate(h => { const n = Ships.npc(h, 3, ''); n.paint = 'werk'; const m = Models.ship(n); return AUS(m, 1); }, s)));
    for (const [i, t, f] of ids.st) console.log('station', i, save('o_' + i, await p.evaluate(([i, t, f]) => AUS(Models.station(t, f, i)), [i, t, f])));
    for (const s of ids.w) console.log('waffe', s, save('w_' + s, await p.evaluate(h => AUS(Models.weapon(h)), s)));
    for (const s of ids.b) console.log('bau', s, save('b_' + s, await p.evaluate(h => AUS(Models.building(h, 2)), s)));
    const im = await p.evaluate(() => [...IMG].map(([i, n]) => [n, (i.toDataURL ? i : (() => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c; })()).toDataURL('image/png')])); for (const [n, d] of im) fs.writeFileSync(`${out}/tex/${n}.png`, Buffer.from(d.split(',')[1], 'base64'));
  }
  if (was !== 'modelle') {
    const meta = {}; for (const [n, o] of Object.entries(T)) {
      const r = await p.evaluate(([n, o]) => {
        const R = Gfx.r, W = 1600, H = 700, V = (x, y, z) => new THREE.Vector3(x, y, z), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, W / H, .1, 5000); let S, dir;
        if (o.sky) { S = Gfx.sky('tafel' + n, { a: o.sky[0], b: o.sky[1], bh: V(0, -1, 0), bd: 4000, dens: o.sky[2] }); dir = V(1, .1, .3); } else { S = Gfx.skyFor(o.sys); const y = SYSTEMS[o.sys]; dir = o.d ? V(...o.d) : V(.7, .1, .7); } dir.normalize();
        sc.background = S.tex; cam.lookAt(dir); cam.updateMatrixWorld(true); const c = o.sys ? new THREE.Color(STARS[SYSTEMS[o.sys].star].color) : new THREE.Color(1, .9, .8), cs = (x, y, z) => V(x, y, z).applyMatrix4(cam.matrixWorld), st = Gfx.starfield(5200, 1800, U.hash(n) % 99); sc.add(st);
        if (o.pl) { const [t, r, x, y, d, city, seed] = o.pl, g = Gfx.planet(t, r, seed || 71, city); g.position.copy(cs(x, y, -d)); const s = V(...o.s).transformDirection(cam.matrixWorld); g.userData.mat.uniforms.sun.value.copy(g.position).addScaledVector(s, 4000); g.userData.mat.uniforms.sc.value.copy(c).convertSRGBToLinear().lerp(new THREE.Color(1, 1, 1), .5); g.rotation.set(.3, 1.1, .12); if (t.startsWith('gas')) g.rotation.set(.34, .4, .3); sc.add(g); }
        if (o.loch) { const [s, x, y, d, ti, ro] = o.loch, h = Gfx.holePlane(s, { tilt: ti, roll: ro, stars: true, gain: .5 }); h.position.copy(cs(x, y, -d)); h.quaternion.copy(cam.quaternion); h.userData.mat.uniforms.t.value = 3; sc.add(h); }
        if (o.stern) { const [k, s, x, y, d] = o.stern, g = Gfx.star(k); g.scale.setScalar(s); g.position.copy(cs(x, y, -d)); sc.add(g); }
        const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType }), e2 = new THREE.WebGLRenderTarget(W * 2, H * 2, { type: THREE.HalfFloatType, samples: 4 }), old = R.getRenderTarget(), cp = m => { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); return s; }, oc = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
        R.setRenderTarget(e2); R.render(sc, cam); R.setRenderTarget(rt); R.render(cp(new THREE.ShaderMaterial({ uniforms: { t: { value: e2.texture } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);}' })), oc);
        const a = new Float32Array(W * H * 4); R.readRenderTargetPixels(rt, 0, 0, W, H, a);
        /* Umgebung: Blender sieht nach +y, das entspricht der Blickrichtung der Tafel */
        const E = new THREE.WebGLRenderTarget(1024, 512, { type: THREE.FloatType }), cq = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(.1, 5000, cq); R.setRenderTarget(old); cc.update(R, sc); R.setRenderTarget(E);
        R.render(cp(new THREE.ShaderMaterial({ uniforms: { t: { value: cq.texture }, m: { value: cam.matrixWorld } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform samplerCube t;uniform mat4 m;void main(){float a=(.5-v.x)*6.2831853,b=(v.y-.5)*3.1415927;vec3 d=vec3(cos(a)*cos(b),sin(a)*cos(b),sin(b));vec3 w=mat3(m)*vec3(d.x,d.z,-d.y);gl_FragColor=vec4(textureCube(t,vec3(-w.x,w.y,w.z)).rgb,1.);}' })), oc);
        const q = new Float32Array(1024 * 512 * 4); R.readRenderTargetPixels(E, 0, 0, 1024, 512, q); R.setRenderTarget(old); [rt, e2, E, cq].forEach(x => x.dispose()); return { a: B64(a), q: B64(q), c: c.toArray() };
      }, [n, o]);
      fs.writeFileSync(`${out}/h_${n}.f32`, Buffer.from(r.a, 'base64')); fs.writeFileSync(`${out}/u_${n}.f32`, Buffer.from(r.q, 'base64')); meta[n] = { s: o.s, c: r.c }; console.log('himmel', n);
    } fs.writeFileSync(out + '/himmel.json', JSON.stringify(meta));
  }
  await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 900)); process.exit(1); });
