'use strict';
/* EventEternity – Renderer, Nachbearbeitung, Himmel, Himmelskörper, Kamera, Beschriftungen */

const GLSL = {
  noise: `
  float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`,
  /* Schwarzes Loch: ro/rd in Einheiten des Schwarzschildradius, Scheibe in y=0 */
  hole: `
  vec3 diskCol(float r,float a,float t,float dop){float n=0.,w=1.;for(int i=0;i<4;i++){float fi=float(i);n+=w*vn(vec3(r*(2.2+fi*2.4),cos(a)*r*(.8+fi*.7)-t*.4,sin(a)*r*(.8+fi*.7)));w*=.55;}n=pow(n*.52,2.2)*2.4;float f=smoothstep(2.6,3.4,r)*(1.-smoothstep(7.,13.,r));vec3 c=mix(vec3(1.,.86,.66),vec3(1.,.36,.09),smoothstep(3.,9.5,r));return c*n*f*pow(max(dop,.05),2.6)*(9./pow(r*.42,1.7));}
  vec4 hole(vec3 ro,vec3 rd,float t,out vec3 outd){vec3 p=ro,v=rd;vec3 h=cross(p,v);float h2=dot(h,h);vec3 col=vec3(0.);float tr=1.;outd=rd;float cap=0.;
    for(int i=0;i<STEPS;i++){float r=length(p);if(r<1.02){cap=1.;break;}if(r>dot(ro,ro)&&r>30.&&dot(p,v)>0.)break;float dt=clamp(r*.11,.045,4.);vec3 a=-1.5*h2*p/pow(r,5.);vec3 q=p+v*dt;v=v+a*dt;
      if(p.y*q.y<0.){float k=p.y/(p.y-q.y);vec3 c=mix(p,q,k);float R=length(c.xz);if(R>2.5&&R<13.){float ang=atan(c.z,c.x);float w=1./sqrt(R)*1.25;float an=ang+t*w*.35;vec3 tv=normalize(vec3(-c.z,0.,c.x));float dop=1.+.62*dot(tv,-normalize(v))/sqrt(R*.33);vec3 e=diskCol(R,an,t*.12,dop);float al=clamp(length(e)*.5,0.,.86);col+=tr*e;tr*=1.-al;}}
      p=q;if(r>60.&&dot(p,v)>0.)break;}
    outd=normalize(v);return vec4(col,cap>.5?0.:tr);}`,
};

const Gfx = {
  view: null, t: 0, labels: [], offX: 0, offTarget: 0, shake: 0, quality: 1, fade: 1, fadeT: 0, warp: 0,
  init(canvas) {
    this.canvas = canvas; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.outputEncoding = THREE.LinearEncoding; r.toneMapping = THREE.NoToneMapping; r.autoClear = true;
    this.cam = new THREE.PerspectiveCamera(45, 1, .1, 4000); this.pm = new THREE.PMREMGenerator(r); this.size = new THREE.Vector2();
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.comp = new THREE.EffectComposer(r, rt);
    this.rp = new THREE.RenderPass(new THREE.Scene(), this.cam); this.comp.addPass(this.rp);
    this.bloom = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), .62, .62, .82); this.comp.addPass(this.bloom);
    this.fin = new THREE.ShaderPass(new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, fade: { value: 1 }, warp: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, asp: { value: 1 }, wl: { value: [0, 1, 2].map(() => new THREE.Vector4()) } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D tDiffuse;uniform float t,fade,warp,asp;uniform vec4 wl[3];uniform vec3 tint;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 c=v-.5,m=v;float d=dot(c,c);vec2 o=c*d*(.006+warp*.12);for(int i=0;i<3;i++)if(wl[i].w>0.){vec2 q=(v-wl[i].xy)*vec2(asp,1.);float l=length(q)+1e-4,e=l-wl[i].z;m-=q/l*exp(-e*e*700.)*wl[i].w/vec2(asp,1.);}vec3 k=vec3(texture2D(tDiffuse,m+o).r,texture2D(tDiffuse,m).g,texture2D(tDiffuse,m-o).b);if(isnan(k.r+k.g+k.b)||isinf(k.r+k.g+k.b))k=vec3(0.);k=aces(k*1.05);k*=tint;k*=1.-d*.85;k=pow(k,vec3(1./2.2));float l=dot(k,vec3(.3,.6,.1));k=mix(vec3(l),k,1.06);k+=(h(v*913.+fract(t))-.5)*.028;gl_FragColor=vec4(k*fade,1.);}` })); this.comp.addPass(this.fin);
    this.lab = document.getElementById('labels'); addEventListener('resize', () => this.resize()); this.resize(); this.input(); this.last = performance.now(); requestAnimationFrame(() => this.loop());
  },
  resize() { const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, [1, 1.35, 2][this.quality]) * [.75, 1, 1][this.quality]; this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); this.comp.setPixelRatio(dpr); this.comp.setSize(w, h); this.w = w; this.h = h; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); },
  setQuality(q) { this.quality = q; this.bloom.enabled = q > 0; this.resize(); },
  setView(v, instant) {
    if (this.view === v) return; const go = () => { if (this.view && this.view.leave) this.view.leave(); this.clearLabels(); this.view = v; if (v.enter) v.enter(); this.orbit = v.orbit; this.rp.scene = v.scene; this.cam.fov = v.fov || 45; this.cam.updateProjectionMatrix(); this.fadeT = 1; };
    if (instant || !this.view) { this.fade = 0; go(); } else { this.fadeT = 0; this.pending = go; }
  },
  loop() { requestAnimationFrame(() => this.loop()); const n = performance.now(), dt = Math.min(.05, (n - this.last) / 1000); this.last = n; this.frame(dt); },
  frame(dt) {
    this.t += dt; this.fade += U.clamp(this.fadeT - this.fade, -dt * 4.5, dt * 2.4); if (this.pending && this.fade <= .02) { const p = this.pending; this.pending = null; p(); } const v = this.view; if (!v) return;
    this.offX += (this.offTarget - this.offX) * Math.min(1, dt * 5); if (Math.abs(this.offX) > .5) this.cam.setViewOffset(this.w, this.h, this.offX, 0, this.w, this.h); else this.cam.clearViewOffset();
    if (v.orbit) v.orbit.update(this.cam, dt); if (v.update) v.update(dt, this.t);
    if (this.shake > .001) { const s = this.shake; this.cam.position.x += (Math.random() - .5) * s; this.cam.position.y += (Math.random() - .5) * s; this.cam.position.z += (Math.random() - .5) * s; this.shake *= Math.pow(.02, dt); }
    this.cam.updateMatrixWorld(); const u = this.fin.uniforms; u.t.value = this.t; u.fade.value = U.smooth(this.fade); u.warp.value = this.warp; u.asp.value = this.w / this.h; this.comp.render(dt); this.drawLabels();
  },
  /* --- Beschriftungen --- */
  label(html, pos, cls = '', on) { const el = document.createElement(on ? 'button' : 'div'); el.className = 'lab ' + cls; el.innerHTML = html; if (on) el.addEventListener('click', e => { e.stopPropagation(); on(e); }); this.lab.appendChild(el); const l = { el, pos, vis: true }; this.labels.push(l); return l; },
  dropLabel(l) { l.el.remove(); const i = this.labels.indexOf(l); if (i >= 0) this.labels.splice(i, 1); },
  clearLabels() { for (const l of this.labels) l.el.remove(); this.labels = []; },
  drawLabels() { const p = this._v || (this._v = new THREE.Vector3()); for (const l of this.labels) { p.copy(l.pos.isObject3D ? l.pos.getWorldPosition(p) : l.pos); if (l.dy) p.y += l.dy; p.project(this.cam); const s = l.vis && p.z < 1 && Math.abs(p.x) < 1.15 && Math.abs(p.y) < 1.15; if (s && UI.playing && !UI.kampf()) { const x = (p.x * .5 + .5) * this.w, y = (-p.y * .5 + .5) * this.h; if (x < 150 || (x < 420 && y < 190)) { l.el.style.display = 'none'; continue; } } l.el.style.display = s ? '' : 'none'; if (s) l.el.style.transform = `translate(${((p.x * .5 + .5) * this.w).toFixed(1)}px,${((-p.y * .5 + .5) * this.h).toFixed(1)}px)`; } },
  /* --- Eingabe --- */
  input() {
    const c = this.canvas; let d = null; const pts = new Map(); let pinch = 0;
    c.addEventListener('contextmenu', e => { e.preventDefault(); });
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); d = { x: e.clientX, y: e.clientY, m: false, b: e.button }; });
    c.addEventListener('pointermove', e => { const v = this.view; if (!v) return; if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch && v.orbit) v.orbit.zoom(pinch / q); pinch = q; if (d) d.m = true; return; } if (d) { const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.m && Math.hypot(dx, dy) < 5) return; d.m = true; d.x = e.clientX; d.y = e.clientY; if (v.orbit) (d.b === 1 || e.shiftKey || (v.panRight && d.b === 2)) ? v.orbit.pan(dx, dy) : v.orbit.drag(dx, dy); } else if (v.hover) v.hover(e.clientX, e.clientY); });
    const up = e => { pts.delete(e.pointerId); pinch = 0; if (d && !d.m && this.view && e.type === 'pointerup') { if (d.b === 2) { if (this.view.right) this.view.right(e.clientX, e.clientY); } else if (this.view.click) this.view.click(e.clientX, e.clientY); } d = null; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); if (this.view && this.view.orbit) this.view.orbit.zoom(Math.exp(e.deltaY * .0011)); }, { passive: false });
  },
  ray(x, y) { const r = this._r || (this._r = new THREE.Raycaster()); r.setFromCamera(new THREE.Vector2(x / this.w * 2 - 1, -(y / this.h) * 2 + 1), this.cam); return r; },
  planeHit(x, y, h = 0) { const r = this.ray(x, y).ray, k = (h - r.origin.y) / r.direction.y; return k > 0 ? r.origin.clone().addScaledVector(r.direction, k) : null; },

  /* --- Himmel --- */
  skyCache: new Map(),
  sky(key, o) {
    if (this.skyCache.has(key)) { const c = this.skyCache.get(key); this.skyCache.delete(key); this.skyCache.set(key, c); return c; }
    const res = this.quality ? 1024 : 512, rt = new THREE.WebGLCubeRenderTarget(res, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(.1, 10, rt), s = new THREE.Scene(), rg = U.rng(key);
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, defines: { OCT: 6, STEPS: 260 }, uniforms: { a: { value: new THREE.Color(o.a) }, b: { value: new THREE.Color(o.b) }, off: { value: new THREE.Vector3(rg() * 50, rg() * 50, rg() * 50) }, ax: { value: new THREE.Vector3(rg() - .5, .9, rg() - .5).normalize() }, dens: { value: o.dens ?? 1 }, bh: { value: (o.bh || new THREE.Vector3(1, .1, .3)).clone().normalize() }, bd: { value: o.bd || 160 }, tilt: { value: o.tilt ?? .16 } },
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 a,b,off,ax,bh;uniform float dens,bd,tilt;${GLSL.noise}${GLSL.hole}
      vec3 bg(vec3 r){vec3 q=r*2.1+off;float w=fbm(q+fbm(q*1.7)*1.4);float n=fbm(q*1.3+w*1.8);float band=exp(-pow(dot(r,ax)*2.4+(n-.5)*.9,2.)*2.2);float dark=smoothstep(.42,.72,fbm(q*2.6+4.));vec3 c=mix(a,b,smoothstep(.32,.68,w))*pow(n,2.4)*(.35+band*2.1)*dens;c*=1.-dark*.75*band;c+=vec3(.9,.8,.7)*band*pow(n,3.)*.12;return c*.55+vec3(.0025,.003,.005);}
      void main(){vec3 r=normalize(d);vec3 f=bh,ri=normalize(cross(vec3(0.,1.,0.),f)),up=cross(f,ri);vec3 lr=vec3(dot(r,ri),dot(r,up),dot(r,f));float ca=lr.z;vec3 col;float lim=cos(min(1.45,22./bd));
        if(ca>lim){float ct=cos(tilt),st=sin(tilt);vec3 ro=vec3(0.,st*bd,-ct*bd);vec3 rd=vec3(lr.x,lr.y*ct-lr.z*st,lr.y*st+lr.z*ct);float b0=-dot(ro,rd);float skip=max(0.,b0-26.);ro+=rd*skip;vec3 od;vec4 h=hole(ro,rd,3.,od);vec3 lo=vec3(od.x,od.y*ct+od.z*st,-od.y*st+od.z*ct);vec3 wd=normalize(ri*lo.x+up*lo.y+f*lo.z);col=bg(wd)*h.a+h.rgb*.42;float k=length(lr.xy)/lr.z*bd;col+=vec3(1.,.5,.2)*.05*exp(-k*.16);}else col=bg(r);
        gl_FragColor=vec4(col,1.);}` });
    s.add(new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32), m)); cc.update(this.r, s); m.dispose();
    const env = this.pm.fromCubemap(rt.texture).texture, out = { tex: rt.texture, env, rt }; this.skyCache.set(key, out); if (this.skyCache.size > 6) { const [k, v] = this.skyCache.entries().next().value; this.skyCache.delete(k); v.rt.dispose(); v.env.dispose(); } return out;
  },
  starfield(n = 3500, R = 1800, seed = 1) {
    const r = U.rng(seed), p = new Float32Array(n * 3), c = new Float32Array(n * 3), z = new Float32Array(n); for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * 6.283, s = Math.sqrt(1 - u * u); p[i * 3] = Math.cos(a) * s * R; p[i * 3 + 1] = u * R; p[i * 3 + 2] = Math.sin(a) * s * R; const k = r(), b = .35 + Math.pow(r(), 5) * 2.6; c[i * 3] = b * (k < .3 ? 1 : k < .7 ? .85 : .65); c[i * 3 + 1] = b * (k < .3 ? .75 : .85); c[i * 3 + 2] = b * (k < .3 ? .5 : 1); z[i] = 1.1 + Math.pow(r(), 7) * 2.6; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('sz', new THREE.BufferAttribute(z, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec3 color;attribute float sz;varying vec3 c;void main(){c=color;vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=q.xyww;gl_Position.z=q.w*.99999;gl_PointSize=sz*1.5;}', fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*smoothstep(.5,.1,d),1.);}' })); m.frustumCulled = false; m.renderOrder = -5; return m;
  },
  skyFor(sysId) {
    const S = SYSTEMS[sysId], tint = { konkordat: ['#1c3f7a', '#8a5a3a'], tharsis: ['#7a3a12', '#c98a3a'], meridian: ['#43247a', '#b0486a'], freibund: ['#0f4a4a', '#6a5a2a'], gilde: ['#2a2440', '#8a7a4a'], korsaren: ['#5a1812', '#3a2a18'] }[S.fac] || { M: ['#48202a', '#1c3a5a'], G: ['#1c4a4a', '#7a5a2a'], W: ['#223a6a', '#5a6a8a'], N: ['#1a2a7a', '#6a3a8a'], BH: ['#6a2a0c', '#d07a30'] }[S.star] || ['#2a3a6a', '#7a4a3a'];
    const d = Math.hypot(S.x, S.y); return this.sky(sysId + this.quality, { a: tint[0], b: tint[1], bh: new THREE.Vector3(-S.x || -.86, d * .16 || .12, -S.y || -.5), bd: S.star === 'BH' ? 21 : 36 + d * 1.9, dens: S.fac === 'gilde' ? .7 : 1.1, tilt: S.star === 'BH' ? .13 : .2 });
  },
  dress(scene, sysId) { const s = this.skyFor(sysId); scene.background = s.tex; scene.environment = s.env; },

  /* --- Himmelskörper --- */
  sphereGeo: null,
  /* Der Planeten-Shader braucht je nach Treiber mehrere Sekunden. Er wird deshalb beim Titelbild nebenläufig
     übersetzt (KHR_parallel_shader_compile). Der Browser hält das Ergebnis vor, three.js bekommt es später sofort. */
  warm() {
    if (this.warmed || !this.r.getContext().getExtension('KHR_parallel_shader_compile')) return; this.warmed = true; const s = new THREE.Scene(); s.add(this.planet('barren', 1, 1)); this.ahead(s); Feuer.vorbereiten(); this.ahead(Feuer.sz); let i = 0;
    /* danach die Schiffsmaterialien unter dem Licht von Hangar und Weltraum, eins nach dem anderen */
    const rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType }), jobs = [], out = new THREE.Scene(); out.environment = this.skyFor('kairos').env; sunRig(out, 0xffffff, new THREE.Vector3(1, 1, 1)); const geo = new THREE.BoxGeometry(); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(72).fill(1), 3));
    const step = () => {
      if (!this.ready()) return setTimeout(step, 250); /* der Planeten-Shader hat Vorrang */
      if (!jobs.length) { if (!HangarView.scene) HangarView.build(); for (const [z, L] of [[HangarView.scene, ['hull', 'glass', 'decal', 'lit', 'gold', 'film', 'wand']], [out, ['hull', 'glass', 'decal', 'lit', 'rock', 'gold', 'film', 'ith']]]) for (const k of L) jobs.push([z, k]); }
      const [z, k] = jobs[i++], m = Mat.get(k === 'wand' ? 'lit' : k, 0x808080, .5).clone(); if (k === 'wand') m.side = THREE.BackSide; const q = new THREE.Scene(); q.environment = z.environment; z.traverse(o => { if (o.isLight) q.add(o.clone()); }); q.add(new THREE.Mesh(geo, m)); const old = this.r.getRenderTarget(); this.r.setRenderTarget(rt); this.ahead(q); this.r.setRenderTarget(old); if (i < jobs.length) setTimeout(step, 90); else { rt.dispose(); Feuer.leise(); }
    }; setTimeout(step, 700);
  },
  ready() { const p = this.warmP && this.warmP[0]; if (!p) return !!this.warmed || !this.r.getContext().getExtension('KHR_parallel_shader_compile'); return !!this.r.getContext().getProgramParameter(p, 0x91B1); },
  /* übersetzt das erste Programm der Szene im Hintergrund, ohne auf das Ergebnis zu warten */
  ahead(s) {
    const g = this.r.getContext(), src = [], bind = [], own = ['shaderSource', 'bindAttribLocation', 'linkProgram'];
    g.shaderSource = (sh, t) => { src.push([g.getShaderParameter(sh, g.SHADER_TYPE), t]); WebGL2RenderingContext.prototype.shaderSource.call(g, sh, t); };
    g.bindAttribLocation = (p, i, n) => { bind.push([i, n]); WebGL2RenderingContext.prototype.bindAttribLocation.call(g, p, i, n); };
    g.linkProgram = () => { throw src; };
    try { this.r.compile(s, this.cam); } catch (e) { if (e !== src) console.warn(e); } finally { for (const k of own) delete g[k]; }
    if (src.length < 2) return; const p = g.createProgram(); (this.warmP = this.warmP || []).push(p); for (const [t, x] of src.slice(0, 2)) { const sh = g.createShader(t); g.shaderSource(sh, x); g.compileShader(sh); g.attachShader(p, sh); } for (const [i, n] of bind) g.bindAttribLocation(p, i, n); g.linkProgram(p);
  },
  planet(type, r, seed, city) {
    const T = { barren: [0, '#6b5d50', '#a89880', '#3a322c', '#a08a70', 0], desert: [0, '#a5602c', '#e0a860', '#5a2c14', '#ffb070', .35], ice: [0, '#8fb4c8', '#eef6fa', '#4a6a80', '#a0d8ff', .5], lava: [2, '#2a1a16', '#4a3028', '#ff5a18', '#ff7030', .3], toxic: [0, '#5a6a2a', '#a8b050', '#2a3a18', '#c0f060', .9], ith: [3, '#14181c', '#2c343a', '#4fe0d0', '#50e8d8', .1], ocean: [1, '#0b2f52', '#2a6a8a', '#8a9a60', '#70b8ff', .7], terran: [1, '#0c2c50', '#4a7040', '#b09a68', '#80b8ff', .75], gasblue: [4, '#3a5a9a', '#a8c4e8', '#1a2a60', '#80a8ff', 0], gasred: [4, '#8a3a24', '#e0b088', '#4a1c18', '#ff9060', 0], gasgreen: [4, '#4a7a6a', '#c0d8b0', '#1c3a3a', '#a0ffd0', 0], gassand: [4, '#a87a4a', '#f0d8a8', '#5a3a20', '#ffd090', 0] }[type] || [0, '#888', '#bbb', '#555', '#fff', 0];
    const C = h => new THREE.Color(h).convertSRGBToLinear(); this.sphereGeo = this.sphereGeo || new THREE.SphereGeometry(1, 96, 64);
    const m = new THREE.ShaderMaterial({ defines: { OCT: 6 }, uniforms: { k: { value: T[0] }, a: { value: C(T[1]) }, b: { value: C(T[2]) }, c: { value: C(T[3]) }, at: { value: C(T[4]) }, cl: { value: T[5] }, sun: { value: new THREE.Vector3() }, sc: { value: new THREE.Color(1, 1, 1) }, sd: { value: seed % 97 }, t: { value: 0 }, city: { value: city ? 1 : 0 } },
      vertexShader: 'varying vec3 o,n,w;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `varying vec3 o,n,w;uniform int k;uniform vec3 a,b,c,at,sun,sc;uniform float cl,sd,t,city;${GLSL.noise}
      float H(vec3 p){return fbm(p*2.2+sd)+.35*fbm(p*7.+sd);}
      void main(){vec3 p=normalize(o),N=normalize(n),L=normalize(sun-w),V=normalize(cameraPosition-w);vec3 col;vec3 em=vec3(0.);float spec=0.;
        if(k==4){float tw=fbm(p*vec3(3.,1.2,3.)+sd);float y=p.y*7.+tw*1.9;float s=fbm(vec3(y,sd,tw*3.));float f=fbm(vec3(p.x*5.+t*.01,p.y*22.+tw*4.,p.z*5.)+sd);col=mix(a,b,smoothstep(.25,.75,s));col=mix(col,c,smoothstep(.55,.8,f)*.6);vec3 sp=normalize(vec3(.7,-.32,.6));float q=length((p-sp)*vec3(1.,2.,1.));col=mix(col,b*1.25,smoothstep(.34,.18,q)*(.6+.4*sin(q*50.)));}
        else{float h=H(p);float e=.012;vec3 g=vec3(H(p+vec3(e,0,0))-h,H(p+vec3(0,e,0))-h,H(p+vec3(0,0,e))-h)/e;if(k==1){float land=smoothstep(.66,.69,h);col=mix(mix(a*.6,b*.55,smoothstep(.5,.66,h)),mix(b,c,smoothstep(.72,.9,h)),land);col=mix(col,vec3(.85),smoothstep(.74,.84,abs(p.y)+h*.12));N=normalize(N-g*.05*land);spec=(1.-land);if(city>.5||sd>60.){float ct=smoothstep(.55,.8,vn(p*46.+sd))*smoothstep(.45,.7,fbm(p*9.))*land;em=vec3(1.,.62,.28)*ct*1.6;}}
          else{col=mix(a,b,smoothstep(.45,.95,h));col=mix(col,c,smoothstep(.62,.35,h)*.8);N=normalize(N-g*.09);
            if(k==2){float cr=1.-smoothstep(.0,.055,abs(fbm(p*4.+sd)-.5));cr*=smoothstep(.3,.6,fbm(p*3.+9.));em=c*cr*3.+vec3(1.,.7,.3)*pow(cr,4.)*2.;}
            if(k==3){vec3 gq=abs(fract(p*9.)-.5);float ln=smoothstep(.03,.0,min(gq.x,min(gq.y,gq.z)));float rn=step(.72,vn(floor(p*38.)));em=c*(ln*.35+rn*smoothstep(.5,.7,fbm(p*5.))*.5)*(.6+.4*sin(t*.5+p.y*9.));}}
          if(cl>0.){float cw=fbm(p*3.4+vec3(t*.006,sd,0.)+fbm(p*6.)*.8);float cm=smoothstep(.62-cl*.16,.86,cw)*min(1.,cl*1.3);col=mix(col,mix(vec3(.85),at,.25),cm);spec*=1.-cm;em*=1.-cm;}}
        float nl=dot(N,L),df=smoothstep(-.06,1.,nl)*1.25*step(-.06,nl);float dn=smoothstep(.12,-.12,dot(normalize(n),L));vec3 li=col*sc*(df*1.15+.008);li+=sc*spec*pow(max(dot(reflect(-L,N),V),0.),60.)*1.1*step(0.,nl);li+=em*(k==1?dn:1.);float fr=pow(1.-max(dot(normalize(n),V),0.),3.);li+=at*fr*smoothstep(-.25,.6,dot(normalize(n),L))*(k==0&&cl<.01?.15:.9);gl_FragColor=vec4(li,1.);}` });
    const g = new THREE.Group(), me = new THREE.Mesh(this.sphereGeo, m); me.scale.setScalar(r); g.add(me);
    if (type !== 'barren' && type !== 'ith') { const at = new THREE.Mesh(this.sphereGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { at: m.uniforms.at, sun: m.uniforms.sun }, vertexShader: 'varying vec3 n,w;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'varying vec3 n,w;uniform vec3 at,sun;void main(){vec3 V=normalize(cameraPosition-w),N=normalize(n);float f=pow(clamp(dot(N,-V)*3.1,0.,1.),2.2);float l=smoothstep(-.35,.5,dot(N,normalize(sun-w)));gl_FragColor=vec4(at*f*l*.95,1.);}' })); at.scale.setScalar(r * 1.045); g.add(at); }
    if (type.startsWith('gas') && seed % 3 !== 1) { const rg = new THREE.RingGeometry(r * 1.45, r * 2.35, 128, 1), rm = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, defines: { OCT: 4 }, uniforms: { r: { value: r }, sun: m.uniforms.sun, c: { value: C(T[2]) }, sd: { value: seed % 31 }, sc: m.uniforms.sc }, vertexShader: 'varying vec3 o,w;varying vec3 pc;void main(){o=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;pc=modelMatrix[3].xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec3 o,w,pc;uniform float r,sd;uniform vec3 sun,c,sc;${GLSL.noise}void main(){float q=length(o.xy)/r;float n=vn(vec3(q*26.,sd,0.))*.6+vn(vec3(q*90.,sd,3.))*.4;float a=smoothstep(1.45,1.52,q)*smoothstep(2.35,2.2,q)*smoothstep(.28,.62,n);vec3 L=normalize(sun-w),d=w-pc;float b=dot(d,L);float pr=length(d-L*b);float sh=(b<0.&&pr<r)?.06:1.;gl_FragColor=vec4(c*sc*sh*.85,a*.8);}` }); const ring = new THREE.Mesh(rg, rm); ring.rotation.x = Math.PI / 2 - .35; ring.rotation.y = .2; g.add(ring); }
    g.userData = { mat: m, body: me, r }; return g;
  },
  star(cls) {
    const S = STARS[cls], g = new THREE.Group(), c = new THREE.Color(S.color).convertSRGBToLinear(); this.sphereGeo = this.sphereGeo || new THREE.SphereGeometry(1, 96, 64);
    const m = new THREE.ShaderMaterial({ defines: { OCT: 5 }, uniforms: { c: { value: c }, t: { value: 0 } }, vertexShader: 'varying vec3 o,n,w;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec3 o,n,w;uniform vec3 c;uniform float t;${GLSL.noise}void main(){vec3 V=normalize(cameraPosition-w);float f=fbm(o*5.+t*.05+fbm(o*11.-t*.04));float mu=max(dot(normalize(n),V),0.);vec3 k=mix(c*1.1,vec3(1.,.95,.88),smoothstep(.35,.75,f)*.6);gl_FragColor=vec4(k*(1.3+f*2.4)*(.55+.7*mu),1.);}` });
    const b = new THREE.Mesh(this.sphereGeo, m); b.scale.setScalar(S.size); g.add(b); const s1 = Models.glow(S.color, S.size * 7), s2 = Models.glow(S.color, S.size * 18); s2.material.opacity = .28; g.add(s1, s2);
    if (cls === 'N') for (const s of [1, -1]) { const j = new THREE.Mesh(new THREE.ConeGeometry(2.2, 46, 24, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(.25, .5, 1), transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); j.position.y = s * 23; j.rotation.x = s > 0 ? Math.PI : 0; const h = new THREE.Group(); h.add(j); h.rotation.z = .4; g.add(h); }
    g.userData = { mat: m }; return g;
  },
  /* Animiertes Schwarzes Loch als Bildtafel */
  holePlane(size, o = {}) {
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, defines: { STEPS: this.quality ? 150 : 90, OCT: 4 }, uniforms: { t: { value: 0 }, tilt: { value: o.tilt ?? .2 }, roll: { value: o.roll || 0 }, gain: { value: o.gain || 1 }, stars: { value: o.stars ? 1 : 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 v;uniform float t,tilt,roll,gain,stars;${GLSL.noise}${GLSL.hole}
      void main(){vec2 q=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*v*15.;float D=26.;float ct=cos(tilt),st=sin(tilt);vec3 r=normalize(vec3(q,D));vec3 ro=vec3(0.,st*D,-ct*D),rd=vec3(r.x,r.y*ct-r.z*st,r.y*st+r.z*ct);vec3 od;vec4 h=hole(ro,rd,t,od);float e=1.-smoothstep(.8,1.,length(v));vec3 c=h.rgb*gain;float a=clamp(max(1.-h.a,length(h.rgb)),0.,1.);if(stars>.5){float s=pow(vn(od*420.),30.)*2.2;float dv=length(od-rd);c+=vec3(.8,.9,1.)*s*h.a*smoothstep(.02,.12,dv);}gl_FragColor=vec4(c*e,a*e);}` });
    m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); p.userData.mat = m; return p;
  },
};

class Orbit {
  constructor(o = {}) { Object.assign(this, { tx: 0, ty: 0, tz: 0, d: 20, yaw: .6, pitch: .45, min: 3, max: 200, pmin: -1.2, pmax: 1.45, auto: 0, k: 5, limit: 0 }, o); this.c = null; }
  drag(dx, dy) { this.yaw -= dx * .005; this.pitch = U.clamp(this.pitch + dy * .005, this.pmin, this.pmax); this.touched = Gfx.t; }
  pan(dx, dy) { const s = this.d * .0012, c = Math.cos(this.yaw), n = Math.sin(this.yaw); this.tx += (-dx * c - dy * n) * s; this.tz += (dx * n - dy * c) * s; if (this.limit) { this.tx = U.clamp(this.tx, -this.limit, this.limit); this.tz = U.clamp(this.tz, -this.limit, this.limit); } }
  zoom(f) { this.d = U.clamp(this.d * f, this.min, this.max); }
  to(p, d) { this.tx = p.x; this.ty = p.y; this.tz = p.z; if (d) this.d = d; }
  snap() { this.c = null; }
  update(cam, dt) { if (this.auto && !(this.touched > Gfx.t - 6)) this.yaw += this.auto * dt; const g = [this.tx, this.ty, this.tz, this.d, this.yaw, this.pitch]; if (!this.c) this.c = g.slice(); const k = 1 - Math.exp(-dt * this.k); for (let i = 0; i < 6; i++) this.c[i] += (g[i] - this.c[i]) * k; const [x, y, z, d, a, p] = this.c; cam.position.set(x + Math.sin(a) * Math.cos(p) * d, y + Math.sin(p) * d, z + Math.cos(a) * Math.cos(p) * d); cam.lookAt(x, y, z); }
}
