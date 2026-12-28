'use strict';
/* EventEternity – Explosionen: vorberechnete Feuerbälle, Funken und zerbrechende Schiffe. Genutzt von allen drei Kampfansichten. */

/* Feuerbälle und Rauch. Die Grafikkarte berechnet beim Start einmal echte dreidimensionale Glutwolken und legt sie als
   Bildfolge ab (R = Hitze, G = Licht der Sonne, A = Dichte). Im Gefecht sind es dann nur noch Scheiben mit Blick zur Kamera. */
class Feuer {
  /* frei = im Raum: Schiffe und Felsen verdecken das Feuer */
  constructor(scene, n = 260, frei = false, sonne) {
    this.n = n; this.L = []; Feuer.fertig(); const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv);
    const A = (k, s) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.p = A('iP', 3); this.a = A('iA', 3); this.b = A('iB', 4); this.c = A('iC', 3); g.instanceCount = 0; this.g = g;
    const F = Feuer, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: frei, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { atlas: { value: F.rt.texture }, n: { value: F.rausch() }, sonne: { value: (sonne || new THREE.Vector3(-.75, .42, .5)).clone().normalize() } },
      /* iA: Größe, Neigung, Startwert (negativ = gespiegelt); iB: Alter, Reihe, Hitze (negativ = Staub in Farbe iC), Deckkraft */
      vertexShader: `attribute vec3 iP,iA,iC;attribute vec4 iB;uniform vec3 sonne;varying vec2 v,o;varying vec4 b;varying vec3 c;
        void main(){v=uv;float u=abs(iA.z);o=vec2(fract(u*3.7),fract(u*7.3));b=iB;c=iC;vec4 q=viewMatrix*vec4(iP,1.);vec2 s=(viewMatrix*vec4(sonne,0.)).xy;float w=atan(s.y,s.x+1e-5)-2.197+iA.y;
        /* die Bilder sind von links oben beleuchtet: dort spiegeln, dann zur Sonne drehen */ vec2 x=position.xy*iA.x,e=vec2(-.5857,.8105);if(iA.z<0.)x=2.*dot(x,e)*e-x;
        float C=cos(w),S=sin(w),d=max(.01,-q.z),n=1.-min(.35,iA.x*.2/d);b.w*=smoothstep(iA.x*.1,iA.x*.5,d);q.xyz*=n;q.xy+=mat2(C,S,-S,C)*x*n;gl_Position=projectionMatrix*q;}`,
      fragmentShader: `varying vec2 v,o;varying vec4 b;varying vec3 c;uniform sampler2D atlas,n;
        vec4 bild(float f,vec2 p){f=min(f,${F.N - 1}.);float i=f+b.y*${F.N}.;return texture2D(atlas,(vec2(mod(i,${F.X}.),floor(i/${F.X}.))+p)/vec2(${F.X}.,${F.Y}.));}
        void main(){float h=abs(b.z);vec2 r=texture2D(n,v*.9+o).rg-.5;vec2 p=clamp(v+vec2(r.x,texture2D(n,v*.9+o.yx+.37).r-.5)*.035,.004,.996);float f=(h<.5?.42+.58*b.x:b.x)*${F.N - 1}.;vec4 a=mix(bild(floor(f),p),bild(floor(f)+1.,p),fract(f));if(a.a<.004)discard;
        float T=min(1.25,a.r*1.5/a.a*h),L=a.g/a.a,D=1.+r.x*.55;vec3 g=max(c,vec3(.012));
        vec3 feuer=b.z<0.?vec3(0.):pow(g,vec3(mix(2.7,.22,clamp(T*1.05,0.,1.))))*(4.8*pow(T,2.3))*D;
        vec3 rauch=(b.z<0.?c*h*.38:vec3(.082,.075,.07))*(.14+1.5*L)*D;/* Spitzen dämpfen, sonst zeigt der Lichthof Kanten */ feuer/=1.+.22*max(feuer.r,feuer.g);float w=a.a*b.w*smoothstep(1.,.8,b.x);gl_FragColor=vec4((rauch+feuer)*w,w);}` });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 4; scene.add(this.m);
  }
  /* kachelbares Wolkenrauschen */
  static rausch() { return Tex.make('ek_rausch', 256, 256, (g, W) => { const R = U.rng(77), D = g.createImageData(W, W), f = new Float32Array(W * W); let amp = 1, sum = 0; for (let z = 4; z <= 64; z *= 2) { const G_ = Array.from({ length: z * z }, () => R()); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const u = x / W * z, v = y / W * z, i = u | 0, j = v | 0, a = U.smooth(u - i), b = U.smooth(v - j), q = (m, n) => G_[(n % z) * z + m % z]; f[y * W + x] += amp * U.lerp(U.lerp(q(i, j), q(i + 1, j), a), U.lerp(q(i, j + 1), q(i + 1, j + 1), a), b); } sum += amp; amp *= .56; } for (let i = 0; i < f.length; i++) { const k = U.clamp((f[i] / sum - .5) * 1.9 + .5, 0, 1) * 255; D.data[i * 4] = D.data[i * 4 + 1] = D.data[i * 4 + 2] = k; D.data[i * 4 + 3] = 255; } g.putImageData(D, 0, 0); }); }

  /* o: y Höhe, vx vy vz Bewegung, d Dauer, s0 s1 sichtbarer Durchmesser, h Hitze (unter .5 = Rauch, negativ = Staub), al Deckkraft, w Wartezeit */
  auf(x, z, c, o) { if (this.L.length >= this.n) this.L.shift(); const h = o.h === undefined ? 1 : o.h; this.L.push(Object.assign({ x, z, c, y: 1.2, vx: 0, vy: 0, vz: 0, t: 0, d: .8, s0: 2, s1: 5, h: 1, al: 1, w: 0, r: U.rnd(-1, 1) * (h >= .5 ? 1.3 : .6), vr: U.rnd(-.22, .22), s: U.rnd(.1, 9) * (Math.random() < .5 ? -1 : 1), v: U.int(0, Feuer.V - 1) }, o)); }
  /* auge: Ort der Kamera, dann wird von hinten nach vorn gezeichnet */
  schritt(dt, auge) {
    const P = this.p.array, A = this.a.array, B = this.b.array, C = this.c.array; let j = 0; this.L = this.L.filter(p => p.t < p.d);
    if (auge) { for (const p of this.L) p.e = (p.x - auge.x) ** 2 + (p.y - auge.y) ** 2 + (p.z - auge.z) ** 2; this.L.sort((a, b) => b.e - a.e); }
    for (const p of this.L) {
      if (p.w > 0) { p.w -= dt; continue; } p.t += dt; const k = Math.min(1, p.t / p.d), e = 1 - Math.pow(1 - k, 2.6), f = p.h > 0 && p.h < .5 ? .42 + .58 * k : k, b = Math.exp(-dt * 1.7); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= b; p.vy *= b; p.vz *= b;
      /* in den Bildern wächst die Wolke von 36 auf 72 % der Kachel */
      const J = j * 3, I = j++ * 4; P[J] = p.x; P[J + 1] = p.y; P[J + 2] = p.z; A[J] = (p.s0 + (p.s1 - p.s0) * e) / (.36 + .36 * (1 - Math.pow(1 - f, 3.2))); A[J + 1] = p.r + p.vr * p.t; A[J + 2] = p.s; B[I] = k; B[I + 1] = p.v; B[I + 2] = p.h; B[I + 3] = p.al * Math.min(1, p.t * (p.h > 0 && p.h < .5 ? 5 : 40) + .1); C[J] = p.c.r; C[J + 1] = p.c.g; C[J + 2] = p.c.b;
    }
    this.g.instanceCount = j; for (const a of [this.p, this.a, this.b, this.c]) a.needsUpdate = true;
  }

  /* ---------- Vorberechnung ---------- */
  static vorbereiten() {
    if (this.rt) return; const t = this.K = 256; this.rt = new THREE.WebGLRenderTarget(t * this.X, t * this.Y, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); this.i = 0; const s = this.sz = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { k: { value: 0 }, s: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform float k,s;
      float H(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float N(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+vec3(1,1,1)),f.x),f.y),f.z);}
      /* Blumenkohl: runde Beulen mit scharfen Falten */
      float B(vec3 p){float a=.55,r=0.;for(int i=0;i<5;i++){r+=a*abs(N(p)*2.-1.);p=p*2.07+vec3(3.1,1.7,5.3);a*=.5;}return r;}
      vec2 feld(vec3 p){float l=length(p),R=mix(.36,.72,1.-pow(1.-k,3.2));vec3 q=p/R,w=q*1.75+vec3(s*17.3,s*5.1,s*31.7);w+=(vec3(N(w*1.2+k*.9),N(w*1.2+vec3(9.2,3.1,k*.7)),N(w*1.2+vec3(4.4,17.,2.)))-.5)*.95;
        float b=B(w),d=1.02-l/R+(b-.4)*1.05;d-=smoothstep(.35,1.,k)*(.12+1.05*(1.-N(w*1.55+vec3(0.,k,7.)))*(.55+.45*N(w*3.7)));
        float h=smoothstep(.62,.06,b)*.62+smoothstep(.02,.7,d)*.55;return vec2(d,h);}
      void main(){float r=dot(v,v);vec4 o=vec4(0.);if(r<1.){float e=sqrt(1.-r),st=.042,tr=1.,z=e-st*H(vec3(v*97.,s));vec3 ld=normalize(vec3(-.55,.76,.5));
        for(int i=0;i<48;i++){if(z<-e||tr<.02)break;vec3 p=vec3(v,z);vec2 f=feld(p);if(f.x>0.){float de=smoothstep(0.,mix(.14,.42,k),f.x)*mix(26.,5.,sqrt(k)),a=1.-exp(-de*st);float sch=max(0.,feld(p+ld*.13).x),L=exp(-sch*7.)*(.55+.45*dot(normalize(p),ld));
          float T=clamp((1.42-1.5*pow(k,.62))*(.3+f.y),0.,1.5);o+=vec4(T/1.5,L,0.,1.)*a*tr;tr*=1.-a;}z-=st;}}
        o*=smoothstep(1.,.88,sqrt(r));gl_FragColor=o;}` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); q.frustumCulled = false; s.add(q);
  }
  /* n Bilder der Folge berechnen; wahr, wenn alles fertig ist */
  static schritt(n = 1) {
    this.vorbereiten(); const Z = this.N * this.V; if (this.i >= Z) return true; const r = Gfx.r, alt = r.getRenderTarget(), auto = r.autoClear, K = this.K, c = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(); r.autoClear = false; r.setRenderTarget(this.rt); if (!this.i) { r.setClearColor(0, 0); r.clear(); r.setClearColor(c, ca); }
    for (; n-- > 0 && this.i < Z; this.i++) { const i = this.i; this.mat.uniforms.k.value = i % this.N / (this.N - 1); this.mat.uniforms.s.value = 1 + (i / this.N | 0); this.rt.viewport.set(i % this.X * K, (i / this.X | 0) * K, K, K); this.rt.scissor.copy(this.rt.viewport); this.rt.scissorTest = true; if (this.i === Z - 1) this.rt.texture.generateMipmaps = true; r.setRenderTarget(this.rt); r.render(this.sz, this.cam); }
    r.setRenderTarget(alt); r.autoClear = auto; return this.i >= Z;
  }
  static fertig() { this.schritt(1e3); }
  /* im Leerlauf nach dem Start, ein Bild der Folge je Bildschirmbild */
  static leise() { if (!this.schritt(1)) requestAnimationFrame(() => this.leise()); }
}
/* N Bilder je Folge, V Folgen, X mal Y Kacheln */
Object.assign(Feuer, { N: 32, V: 3, X: 12, Y: 8 });

/* Aufbau einer Explosion. Gehört zu BattleView; die Echtzeitansichten erben davon und zeichnen nur anders (glanz, strich) */
const Knall = {
  knallBau(n, frei) { this.feuer = new Feuer(this.scene, Gfx.quality ? n : n >> 1, frei); const N = Gfx.quality ? 700 : 350; this.fk = { n: N, i: 0, p: new Float32Array(N * 3), v: new Float32Array(N * 3), l: new Float32Array(N), m: new Float32Array(N), w: new Float32Array(N), c: new Array(N) }; this.KE = []; this._kc = new THREE.Color(); },
  /* Scheibe zur Kamera und Streifen entlang d (Einheitsvektor) */
  glanz(p, s, c, k) { this.B.glow.bild(p, s, s, c, k); },
  strich(p, d, l, w, c, k) { this.B.bolt.achse(p, d, l, w, c, k); },
  schein(p, s, c, k) { this.B.ring.bild(p, s, s, c, k); },
  fein: .5, richtung: () => VR.zufall(),
  /* laufende Wirkung in Spielzeit: f(k, dt) je Bild, danach ende() */
  dauer(d, f, ende) { if (this.KE.length < 260) this.KE.push({ t: 0, d, f, ende }); else if (ende) ende(); },
  glut(p, c, o) { this.feuer.auf(p.x, p.z, c, Object.assign({ y: p.y }, o)); },
  frei() { return this.feuer.L.length < this.feuer.n * .8; },
  /* glühende Splitter als Leuchtspuren: erst weiß, dann Farbe c, zuletzt dunkelrot */
  funken(p, n, c, sp, life, w, v0) { const P = this.fk; for (; n-- > 0;) { const i = P.i = (P.i + 1) % P.n, j = i * 3, a = this.richtung(), s = sp * (.12 + .88 * Math.pow(Math.random(), 1.9)); P.p[j] = p.x; P.p[j + 1] = p.y; P.p[j + 2] = p.z; P.v[j] = a.x * s + (v0 ? v0.x : 0); P.v[j + 1] = a.y * s + (v0 ? v0.y : 0); P.v[j + 2] = a.z * s + (v0 ? v0.z : 0); P.l[i] = P.m[i] = life * U.rnd(.35, 1.3); P.w[i] = w * this.fein * U.rnd(.5, 1.3); P.c[i] = c; } },

  /* Explosion der Größe r an p. o: c Farbe, v Eigenbewegung, teile Trümmer, rauch 0 = ohne Rauch, gr große Explosion */
  knall(p0, r, o = {}) {
    const p = { x: p0.x, y: p0.y || 0, z: p0.z }, c = o.c || EF.expl, v = o.v || VR.neu(), gr = o.gr === undefined ? r > 4 : o.gr, D = .45 + .32 * Math.sqrt(r / 4), still = ruhig() ? .35 : 1, R = U.rnd, F = (q, a, s, x) => this.glut(q, c, Object.assign({ vx: v.x + a.x * s, vy: v.y + a.y * s, vz: v.z + a.z * s }, x)), O = VR.neu();
    /* Kern, dann Ballen, die in verschiedene Richtungen aufquellen */
    F(p, O, 0, { s0: r * .7, s1: r * 2.1, d: D * 1.25, h: 1.4 }); if (gr) F(VR.plus(p, this.richtung(), r * .2), O, 0, { s0: r * .5, s1: r * 1.8, d: D * 1.6, h: 1.25, w: .05 });
    for (let i = gr ? 8 + Math.min(6, r * .4) | 0 : 3; i-- > 0;) { const a = this.richtung(), q = R(.35, 1); F(VR.plus(p, a, r * .25), a, r * R(.7, 1.9), { s0: r * .35 * q, s1: r * 1.5 * q, d: D * R(.8, 1.5), h: R(1, 1.45), w: gr ? R(0, .14) : 0 }); }
    /* Stichflammen: eine Reihe kleiner werdender Ballen, die äußeren schneller */
    if (gr) for (let i = U.int(3, 5); i-- > 0;) { const a = this.richtung(), l = R(.7, 1.25); for (let j = 0; j < 11; j++) F(VR.plus(p, VR.norm(VR.plus(a, this.richtung(), .12)), r * .1 * j), a, r * l * (.7 + j * .2), { s0: r * .3 * (1 - j * .072), s1: r * .72 * (1 - j * .082), d: D * R(.45, .8) * (1.1 - j * .04), h: 1.3 - j * .035, al: .9, w: j * .006 }); }
    if (gr && o.rauch !== 0) for (let i = 0; i < 6; i++) { const a = this.richtung(); F(VR.plus(p, a, r * R(.3, .8)), a, r * R(.2, .55), { s0: r * .7, s1: r * R(1.4, 2.2), d: D * R(2.4, 4), h: .42, al: R(.35, .6), w: R(.1, .4) }); }
    /* Blitz und Widerschein */
    this.dauer(gr ? .15 : .1, k => { const q = (1 - k) * (1 - k) * still; this.glanz(p, r * (3.4 + k * 2), EF.weiss, (gr ? 1.3 : .6) * q); this.glanz(p, r * 1.5, EF.weiss, (gr ? 1.2 : .5) * q); }); this.dauer(D * .7, k => { const q = Math.pow(1 - k, 2.2) * (.85 + .15 * Math.sin(k * 60)); this.glanz(VR.plus(p, v, k * D * .7), r * (gr ? 6.5 : 4.5), c, .42 * q * still); });
    if (gr) { this.dauer(.5, k => { const e = 1 - Math.pow(1 - k, 2.5); this.schein(p, r * (.8 + 5 * e), c, .16 * (1 - k) * (1 - k)); });
      /* Nachzünder */
      for (let i = U.int(2, 4); i-- > 0;) { const a = this.richtung(), q = R(.35, 1) * r, w = R(.12, .6); this.dauer(w, () => { }, () => { if (this.closed) return; const e = VR.plus(VR.plus(p, v, w), a, q); F(e, a, r * .5, { s0: r * .22, s1: r * R(.7, 1.1), d: D * .8, h: 1.45 }); this.funken(e, 9, c, r * 2.4, .7, .1 + r * .008, v); this.dauer(.1, k => this.glanz(e, r * 1.2, EF.weiss, .45 * (1 - k) * still)); }); }
      for (let i = o.teile === undefined ? 7 : o.teile; i-- > 0;) this.truemmer(p, c, r, v); }
    this.funken(p, gr ? Math.min(120, 45 + r * 5) : 8 + r * 3, c, r * (gr ? 4.6 : 4), gr ? 1.1 : .5, .09 + Math.min(.16, r * .012), v); if (gr) this.funken(p, 30, c, r * 1.3, 2.4, .1 + Math.min(.1, r * .008), v);
  },

  /* ---------- Trümmer ---------- */
  /* verbogene Hüllenplatten mit gezackten Rändern */
  platte() {
    const G_ = Knall._pl || (Knall._pl = Array.from({ length: 6 }, (_, i) => { const r = U.rng(i + 31), n = 5 + (r() * 4 | 0), s = new THREE.Shape(), l = .5 + r() * .5; for (let k = 0; k <= n; k++) { const a = k % n / n * 6.283, q = .28 + (Math.sin(k % n * 7.3 + i * 5) * .5 + .5) * .34; k ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q * l) : s.moveTo(q, 0); } let g = new THREE.ExtrudeGeometry(s, { depth: .05 + r() * .09, bevelEnabled: false, steps: 1 }); if (g.index) g = g.toNonIndexed(); const P = g.attributes.position, b = .5 + r(); for (let k = 0; k < P.count; k++) P.setZ(k, P.getZ(k) + P.getX(k) * P.getX(k) * b + P.getX(k) * P.getY(k) * b); g.computeVertexNormals(); g.center(); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(P.count * 3).fill(1), 3)); return g; })); return G_[U.int(0, 5)];
  },
  /* drei Stufen der Abkühlung */
  stufe(c, k) { const M = Knall._st || (Knall._st = new Map()), s = k > .75 ? 0 : k > .5 ? 1 : k > .28 ? 2 : 3, key = c.getHex() + '_' + s; let m = M.get(key); if (!m) { m = Knall.kopie(Mat.get('hull', 0x3a3633)); m.emissive.copy(c).multiply(new THREE.Color(1, .8, .7)).multiplyScalar([2.4, 1.1, .35, 0][s]); M.set(key, m); } return m; },
  /* Kopie eines Materials, die sich den übersetzten Shader mit dem Vorbild teilt */
  kopie(m) { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; return q; },
  /* glühendes Trümmerstück mit durchgehender Feuer- und Rauchspur */
  truemmer(p, c, r, v0) {
    const a = this.richtung(), s = U.rnd(.35, 1.15) * Math.min(1.5, .1 + r / 7), v = VR.plus(v0, a, r * U.rnd(.8, 2.9)), x = { x: p.x, y: p.y, z: p.z }, m = new THREE.Mesh(this.platte(), this.stufe(c, 1)), d = U.rnd(1.1, 2.6), dr = [U.rnd(-7, 7), U.rnd(-7, 7), U.rnd(-5, 5)]; m.scale.setScalar(s); m.rotation.set(U.rnd(6), U.rnd(6), 0); this.fxg.add(m); let w = 0;
    this.dauer(d, (k, dt) => { const b = Math.exp(-dt * .55), l = VR.len(v) || 1, h = Math.max(0, 1 - k * 1.25), n = { x: v.x / l, y: v.y / l, z: v.z / l }; x.x += v.x * dt; x.y += v.y * dt; x.z += v.z * dt; v.x *= b; v.y *= b; v.z *= b; m.position.set(x.x, x.y, x.z); m.rotation.x += dr[0] * dt; m.rotation.y += dr[1] * dt; m.rotation.z += dr[2] * dt; m.material = this.stufe(c, h); m.scale.setScalar(s * Math.min(1, (1 - k) * 7)); if (h > 0) { const L = Math.min(l * .16, s * 7); this.strich(VR.plus(x, n, -L * .42), n, L, s * .5, c, 1.1 * h * h); this.glanz(x, s * 2.2, c, .5 * h); }
      w += l * dt; const q = s * .62; if (w > q && k < .8) { let i = 0; for (; w > q && i < 6; i++) { w -= q; if (this.frei()) this.glut(VR.plus(x, n, -w), c, { s0: s * .75, s1: s * U.rnd(1.6, 2.6), d: U.rnd(.45, .95), h: h > .3 ? .55 + h * .85 : .4, al: .75 * (1 - k), vx: v.x * .12 + U.rnd(-.4, .4), vy: v.y * .12 + U.rnd(-.4, .4), vz: v.z * .12 + U.rnd(-.4, .4) }); } if (i > 5) w = 0; } }, () => this.fxg.remove(m));
  },
  /* Rumpf eines Modells in Stücke teilen: jedes Dreieck gehört nach seiner Mitte zu einem Stück. Die Punkte bleiben gemeinsam */
  schnitt(id, body) {
    const S = Knall._sch || (Knall._sch = new Map()); if (S.has(id)) return S.get(id); const M = body.children.filter(x => x.isMesh && x.geometry.attributes.position), B = new THREE.Box3(); for (const m of M) { m.geometry.computeBoundingBox(); B.union(m.geometry.boundingBox); } const l = B.max.z - B.min.z, g = [B.min.z + l * .36, B.min.z + l * .64], w = l * .045, T = new Map(), C = B.getCenter(new THREE.Vector3()), z = [0, 1, 2].map(i => new THREE.Vector3(C.x, C.y, B.min.z + l * [.18, .5, .82][i]));
    for (const m of M) { const G_ = m.geometry, p = G_.attributes.position.array, I = G_.index && G_.index.array, n = I ? I.length : p.length / 3, t = [[], [], []]; for (let i = 0; i < n; i += 3) { const a = (I ? I[i] : i) * 3, b = (I ? I[i + 1] : i + 1) * 3, c = (I ? I[i + 2] : i + 2) * 3, x = (p[a] + p[b] + p[c]) / 3, y = (p[a + 1] + p[b + 1] + p[c + 1]) / 3, Z = (p[a + 2] + p[b + 2] + p[c + 2]) / 3 + w * (Math.sin(x * 9 / w * .05 + y * 23) + Math.sin(y * 17 + x * 31)); t[Z < g[0] ? 0 : Z < g[1] ? 1 : 2].push(a / 3, b / 3, c / 3); } T.set(G_, t.map(i => { if (!i.length) return null; const q = new THREE.BufferGeometry(); for (const k in G_.attributes) q.setAttribute(k, G_.attributes[k]); q.setIndex(i); q.boundingSphere = G_.boundingSphere || (G_.computeBoundingSphere(), G_.boundingSphere); return q; })); }
    const s = { T, g, z, l }; S.set(id, s); return s;
  },
  /* das Schiff zerbricht: ausgeglühte Rumpfstücke treiben auseinander, brennen an der Bruchstelle und vergehen */
  zerbrich(o, r, v0, c) {
    const body = o.m.userData.body; if (!body) return; const H = o.u.H, S = this.schnitt(H.model || o.u.ship.hull, body), D = new Map(), heiss = [], inv = new THREE.Matrix4(), M4 = new THREE.Matrix4(), N = [0, 1, 2].map(() => new THREE.Group()), L = o.u.L || o.L; o.g.updateMatrixWorld(true); inv.copy(body.matrixWorld).invert();
    const mat = m => { let q = D.get(m); if (!q) { q = this.kopie(m); if (q.isMeshBasicMaterial) { q.color.setScalar(.015); } else { q.color.lerp(new THREE.Color(.035, .03, .028), .82); q.envMapIntensity = .4; if (q.emissive) { q.emissive.setScalar(0); q.emissiveIntensity = 1; if (!q.emissiveMap) heiss.push(q); } } D.set(m, q); } return q; };
    N.forEach((g, i) => { M4.makeTranslation(S.z[i].x, S.z[i].y, S.z[i].z).premultiply(body.matrixWorld).decompose(g.position, g.quaternion, g.scale); }); const setz = (geo, m, rel, i) => { const q = new THREE.Mesh(geo, mat(m)); q.matrixAutoUpdate = false; q.matrix.makeTranslation(-S.z[i].x, -S.z[i].y, -S.z[i].z).multiply(rel); N[i].add(q); };
    body.traverse(x => { if (!x.isMesh || !x.material.color || !x.visible) return; const t = S.T.get(x.geometry); if (x.parent === body && t) { t.forEach((g, i) => { if (g) setz(g, x.material, x.matrix, i); }); return; } const rel = inv.clone().multiply(x.matrixWorld), z = rel.elements[14]; setz(x.geometry, x.material, rel, z < S.g[0] ? 0 : z < S.g[1] ? 1 : 2); });
    const w = L * .34, bug = new THREE.Vector3(0, 0, 1).applyQuaternion(N[0].quaternion); let rest = 3;
    N.forEach((g, i) => { const a = this.richtung(), q = r * U.rnd(.16, .3), s = i - 1, v = VR.neu(v0.x + bug.x * s * q * 1.5 + a.x * q * .6, v0.y + bug.y * s * q * 1.5 + a.y * q * .6, v0.z + bug.z * s * q * 1.5 + a.z * q * .6), ax = new THREE.Vector3(a.y, a.z, a.x).normalize(), dr = U.rnd(.5, 1.5) * Math.min(1.4, 8 / L), d = U.rnd(2.2, 3.4) + Math.min(1.6, L * .08), bruch = new THREE.Vector3(), S0 = g.scale.x; let f = 0; this.fxg.add(g);
      this.dauer(d, (k, dt) => { const t = k * d; g.position.x += v.x * dt; g.position.y += v.y * dt; g.position.z += v.z * dt; g.rotateOnWorldAxis(ax, dr * dt); if (!i) { const h = Math.exp(-t * 1.5); for (const m of heiss) m.emissive.copy(c).multiply(this._kc.setRGB(1, .55 + h * .3, .5)).multiplyScalar(.75 * h * h); } g.scale.setScalar(S0 * Math.min(1, (1 - k) * 12)); f -= dt;
        if (f <= 0 && dt > 0 && this.frei()) { f = .045 + k * .1; for (const e of i === 1 ? [-1, 1] : [-s]) { bruch.set(U.rnd(-.07, .07) * S.l, U.rnd(-.04, .04) * S.l, e * S.l * (i === 1 ? .14 : .17)); g.localToWorld(bruch); const h = 1 - k * 1.5; this.glut(bruch, c, { s0: w * .22, s1: w * U.rnd(.5, .95), d: U.rnd(.5, 1), h: h > .25 ? .55 + h * .7 : .4, al: .8 * (1 - k * .6), vx: v.x * .5, vy: v.y * .5, vz: v.z * .5 }); if (h > .2 && Math.random() < .5) this.funken(bruch, 1, c, w * 1.6, .7, .1, v); } } },
        () => { this.fxg.remove(g); if (!this.closed) this.knall(g.position, w * .5, { c, v, gr: false }); if (!--rest) for (const m of D.values()) m.dispose(); }); });
  },

  /* ---------- je Bild ---------- */
  knallBild(dt, auge) {
    const E = this.KE; this.KE = []; for (const e of E) { e.t += dt; if (e.t < e.d) { e.f(e.t / e.d, dt); this.KE.push(e); } else if (e.ende) e.ende(); }
    const P = this.fk, b = Math.exp(-dt * 1.15), C = this._kc, q = this._kq || (this._kq = VR.neu()), n = this._kn || (this._kn = VR.neu()); for (let i = 0; i < P.n; i++) { if (P.l[i] <= 0) continue; P.l[i] -= dt; const k = P.l[i] / P.m[i]; if (k <= 0) continue; const j = i * 3; P.p[j] += P.v[j] * dt; P.p[j + 1] += P.v[j + 1] * dt; P.p[j + 2] += P.v[j + 2] * dt; P.v[j] *= b; P.v[j + 1] *= b; P.v[j + 2] *= b; const x = P.v[j], y = P.v[j + 1], z = P.v[j + 2], l = Math.hypot(x, y, z) || 1, w = P.w[i], c = P.c[i], h = U.clamp((k - .45) * 1.6, 0, 1), a = U.clamp(k * 2.2, 0, 1); C.setRGB(U.lerp(c.r, 1, h), U.lerp(c.g * a, .92, h), U.lerp(c.b * a, .75, h)); n.x = x / l; n.y = y / l; n.z = z / l; q.x = P.p[j]; q.y = P.p[j + 1]; q.z = P.p[j + 2]; this.strich(q, n, Math.max(w * 2.4, Math.min(l * .05, w * 26)), w * (.7 + .9 * k), C, (.5 + 2 * k) * (.75 + .25 * Math.sin(i * 7 + P.l[i] * 40))); }
    this.feuer.schritt(dt, auge);
  },
  /* rundenbasiertes Gefecht: eigene kleine Zeichenstapel, die Echtzeitansichten haben ihre schon */
  rundBau() { const s = this.scene; EchtView.stapelTex(); const T = k => Tex.make('ek_' + k); this.B = { glow: new Stapel3(s, Tex.glow(), 260), bolt: new Stapel3(s, T('bolt'), 900), ring: new Stapel3(s, T('ring'), 20) }; this.knallBau(420, true); },
  rundBild(dt) { const c = Gfx.cam, e = c.matrixWorld.elements; Stapel3.R = VR.neu(e[0], e[1], e[2]); Stapel3.U = VR.neu(e[4], e[5], e[6]); Stapel3.P = c.position; this.knallBild(dt, c.position); for (const k in this.B) this.B[k].los(); },
};
Object.assign(BattleView, Knall);
