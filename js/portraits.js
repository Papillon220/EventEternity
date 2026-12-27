'use strict';
/* EventEternity – Funkporträts: vorgerenderte Bilder (siehe tools/figuren) mit Überlagerungen für Lidschlag und Mund.
   Lage der Überlagerungen in Prozent des Bildes: [links, oben, Breite, Höhe]; 1 = Augen zu, 2/3 = Mund halb/weiter offen */

const Portrait = {
  pos: {"varga":{"1":[35.47,32.0,35.0,11.75],"2":[32.66,44.62,40.62,23.5],"3":[32.66,44.62,40.62,23.5]},"solvang":{"1":[30.16,32.0,34.84,11.75],"2":[27.34,44.62,40.47,23.5],"3":[27.34,44.62,40.47,23.5]},"krail":{"1":[35.47,32.0,35.0,11.75],"2":[32.66,44.62,40.62,23.5],"3":[32.66,44.62,40.62,23.5]},"baronin":{"1":[30.47,33.12,35.0,11.75],"2":[27.66,45.75,40.62,23.62],"3":[27.66,45.75,40.62,23.62]},"omun":{"1":[36.88,38.88,31.56,10.5]},"hohenfels":{"1":[30.16,38.25,33.12,11.12],"2":[27.5,50.25,38.44,22.38],"3":[27.5,50.25,38.44,22.38]},"pirat":{},"vesta":{"1":[30.47,32.0,35.0,11.75],"2":[27.66,44.62,40.62,23.5],"3":[27.66,44.62,40.62,23.5]},"echo":{"1":[38.75,47.88,25.62,8.62]}},
  T: [],
  has(id) { return !!this.pos[id]; },
  src: (id, k) => `img/${id}${k ? `_${k}.webp` : '.jpg'}`,
  html(id) { return this.has(id) ? `<div class="pic"><div class="face"><img alt="" src="${this.src(id)}">${Object.entries(this.pos[id]).map(([k, p]) => `<img alt="" class="ov" data-k="${k}" src="${this.src(id, k)}" style="left:${p[0]}%;top:${p[1]}%;width:${p[2]}%;height:${p[3]}%">`).join('')}</div></div>` : ''; },
  preload() { for (const id in this.pos) for (const k of ['', ...Object.keys(this.pos[id])]) { const i = new Image(); i.src = this.src(id, k); } },
  stop() { this.T.forEach(clearTimeout); this.T = []; },
  /* belebt das Bild in root: blinzelt von selbst, bewegt den Mund für ms Millisekunden */
  live(root, ms) {
    this.stop(); const ov = {}; for (const e of root.querySelectorAll('.ov')) ov[e.dataset.k] = e; const show = (k, on) => ov[k] && ov[k].classList.toggle('on', on), later = (f, t) => this.T.push(setTimeout(f, t)); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (ov[1]) { const blink = () => { show(1, true); later(() => { show(1, false); later(blink, Math.random() < .15 ? 180 : 2200 + Math.random() * 3800); }, 120); }; later(blink, 900 + Math.random() * 2500); }
    if (ov[2] && ms) { const end = performance.now() + ms; let last = 0; const talk = () => { const rest = performance.now() >= end; let k = rest ? 0 : Math.random() < .16 ? 0 : Math.random() < .6 ? 2 : 3; if (k === last && !rest) k = k === 2 ? 3 : 2; show(2, k === 2); show(3, k === 3); last = k; if (!rest) later(talk, k ? 75 + Math.random() * 70 : 110 + Math.random() * 190); }; later(talk, 60); }
  },
};
