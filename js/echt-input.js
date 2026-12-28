'use strict';
/* EventEternity – Eingabe für das Echtzeitgefecht: Tastatur und Gamepad (Standardbelegung), dazu Dialogbedienung mit dem Gamepad */

const Eingabe = {
  tasten: new Set(), art: 'kb', maus: { an: false, x: 0, y: 0, l: false, r: false, t: 0 }, pad: null, vor: [], achse: { x: 0, y: 0, rx: 0, ry: 0 }, rep: 0,
  /* Tastennamen nach Lage (e.code), damit deutsche und englische Tastaturen gleich liegen */
  init() {
    addEventListener('keydown', e => { this.art = 'kb'; this.tasten.add(e.code); }); addEventListener('keyup', e => { this.tasten.delete(e.code); if (e.code === 'Space' && UI.echt().running) e.preventDefault(); });
    this.mausInit(); addEventListener('blur', () => { this.los(); UI.echt().verloren(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.los(); UI.echt().verloren(); } });
    addEventListener('gamepadconnected', e => { UI.toast(TR`Gamepad erkannt: ${U.esc(e.gamepad.id.replace(/\s*\(.*$/, '').slice(0, 40))}`, 'good'); this.start(); }); addEventListener('gamepaddisconnected', () => { this.pad = null; this.art = 'kb'; UI.echt().verloren(); });
  },
  /* Maus über dem Bild: Bewegung oder Klick schaltet das Zielen mit der Maus ein */
  mausInit() { const M = this.maus, f = e => { if (e.target !== Gfx.canvas || e.pointerType === 'touch') { if (e.type === 'pointerup') M.l = M.r = false; return; } if (e.type !== 'pointermove' || Math.hypot(e.clientX - M.x, e.clientY - M.y) > 3) { M.an = true; M.t = performance.now(); if (this.art === 'pad' && e.type === 'pointerdown') { this.art = 'kb'; if (UI.echt().running) UI.echt().hudBau(); } } M.x = e.clientX; M.y = e.clientY; M.l = !!(e.buttons & 1); M.r = !!(e.buttons & 2); }; for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(t, f); },
  los() { this.tasten.clear(); this.maus.l = this.maus.r = false; },
  an(...c) { return c.some(x => this.tasten.has(x)); },
  /* Abfrage läuft nur, solange ein Gamepad da ist */
  start() { if (this.laeuft) return; this.laeuft = true; const f = () => { this.lies(); if (!this.pad) { this.laeuft = false; return; } requestAnimationFrame(f); }; requestAnimationFrame(f); },
  vorhanden() { try { return [...navigator.getGamepads()].some(Boolean); } catch (e) { return false; } },
  tot(v) { const a = Math.abs(v); return a < .18 ? 0 : Math.sign(v) * (a - .18) / .82; },
  lies() {
    let g = null; try { g = [...navigator.getGamepads()].find(p => p && p.connected && p.buttons.length > 9) || null; } catch (e) { } this.pad = g; if (!g) { this.vor = []; return; }
    const b = g.buttons.map(x => x.pressed || x.value > .35), A = this.achse; [A.x, A.y, A.rx, A.ry] = [0, 1, 2, 3].map(i => this.tot(g.axes[i] || 0)); const neu = b.map((x, i) => x && !this.vor[i]); if (neu.some(Boolean) || Math.abs(A.x) + Math.abs(A.y) + Math.abs(A.rx) + Math.abs(A.ry) > .5) { if (this.art !== 'pad') { this.art = 'pad'; Snd.start(); if (UI.echt().running) UI.echt().hudBau(); } } this.b = b; this.vor = b;
    /* Dialoge und Menüs: Steuerkreuz oder Stick wählt, A bestätigt, B schließt */
    const M = U.$('#modal'), C = U.$('#comm'), dlg = !M.hidden ? M : !C.hidden ? C : null; if (dlg) { this.richtung(b, A, dlg); if (neu[0] || (neu[9] && dlg === C)) { const f = document.activeElement; if (dlg === C && UI.dNext) UI.dNext(); else if (f && dlg.contains(f) && f.click) f.click(); else { const q = U.$('button:not([disabled])', dlg); if (q) q.focus(); } } if (dlg === M && neu[1]) { const x = U.$('[data-x]', M); if (x) x.click(); } return; }
    if (UI.echt().running) UI.echt().padTasten(neu, b, A);
  },
  /* wiederholtes Weiterspringen im Menü */
  richtung(b, A, el) { const x = (b[15] ? 1 : 0) - (b[14] ? 1 : 0) || (Math.abs(A.x) > .5 ? Math.sign(A.x) : 0), y = (b[13] ? 1 : 0) - (b[12] ? 1 : 0) || (Math.abs(A.y) > .5 ? Math.sign(A.y) : 0), t = performance.now(); if (!x && !y) { this.rep = 0; return; } if (this.rep > t) return; this.rep = t + (this.rep ? 150 : 330); this.springe(el, x, y); },
  /* Auswahl zum nächstgelegenen Knopf in Richtung x/y */
  springe(el, x, y) {
    const L = U.$$('button:not([disabled]),select,input', el).filter(q => q.offsetParent !== null), f = document.activeElement; if (!L.length) return; if (!f || !el.contains(f) || f === el) { L[0].focus(); return; } const r = f.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let b = null, bd = 1e9;
    for (const q of L) { if (q === f) continue; const s = q.getBoundingClientRect(), dx = s.left + s.width / 2 - cx, dy = s.top + s.height / 2 - cy, v = dx * x + dy * y; if (v < 4) continue; const luecke = x ? Math.max(0, Math.max(s.top, r.top) - Math.min(s.bottom, r.bottom)) : Math.max(0, Math.max(s.left, r.left) - Math.min(s.right, r.right)), d = v + luecke * 4 + Math.abs(x ? dy : dx) * .3; if (d < bd) { bd = d; b = q; } } if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); Snd.fx('hover'); }
  },
  /* Vibration: stark = tiefer Motor, fein = hoher Motor */
  ruettel(stark, fein, ms) { if (!this.pad || this.art !== 'pad' || UI.set.pad === false) return; const v = this.pad.vibrationActuator; if (!v || !v.playEffect) return; const t = performance.now(), k = stark + fein; if (t < (this.rt || 0) && k < (this.rk || 0)) return; this.rt = t + ms; this.rk = k; try { const p = v.playEffect('dual-rumble', { duration: ms, strongMagnitude: U.clamp(stark, 0, 1), weakMagnitude: U.clamp(fein, 0, 1) }); if (p && p.catch) p.catch(() => {}); } catch (e) { } },
  /* kleines Maussymbol mit der gedrückten Taste, solange die Maus zielt */
  zeigt(g) { return this.maus.an && this.art !== 'pad' ? `<svg class="mau" viewBox="0 0 14 18" role="img" aria-label="${this.name('f' + g)}"><rect x="1" y="1" width="12" height="16" rx="6"/><path d="${g === 1 ? 'M7 1.5V8H1.5V7A5.5 5.5 0 0 1 7 1.5' : 'M7 1.5V8H12.500V7A5.5 5.5 0 0 0 7 1.5'}"/></svg>` : ''; },
  /* Beschriftung passend zum Gerät */
  ps() { return !!this.pad && /054c|dualsense|dualshock|playstation|wireless controller/i.test(this.pad.id); },
  name(k) {
    if (this.art === 'pad') { const p = this.ps(), n = { f1: p ? 'R2' : 'RT', f2: p ? 'L2' : 'LT', drift: p ? 'L1' : 'LB', objekt: '', ziel: p ? 'R1' : 'RB', nah: 'R3', pause: p ? 'Options' : 'Start', m0: p ? '✕' : 'A', m1: p ? '○' : 'B', m2: p ? '□' : 'X', m3: p ? '△' : 'Y', m4: 'L3', m5: p ? 'Create' : 'Back', ps: '◂', pe: '▸', pw: '▴', pr: '▾', ok: p ? '✕' : 'A', zurueck: p ? '○' : 'B' }[k]; if (n) return n; }
    return { f1: this.maus.an ? TR('Linksklick') : 'J', f2: this.maus.an ? TR('Rechtsklick') : 'K', drift: '⇧', objekt: 'T', ziel: 'Tab', nah: 'R', pause: TR('Leertaste'), m0: 'Q', m1: 'E', m2: 'F', m3: 'C', m4: 'V', m5: 'B', ps: '1', pe: '2', pw: '3', pr: '4', ok: '↵', zurueck: 'Esc' }[k] || '';
  },
};
