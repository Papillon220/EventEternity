'use strict';
/* EventEternity – Start, Titelbild, Tastatur */

const Main = {
  origin: 'soeldner', diff: 'normal',
  init() {
    try { Gfx.init(U.$('#view')); } catch (e) { const f = U.$('#fatal'); f.hidden = false; f.innerHTML = `<h1>${TR('WebGL fehlt')}</h1><p>${TR('EventEternity braucht einen Browser mit aktivierter 3D-Beschleunigung (WebGL 2). Bitte die Hardwarebeschleunigung einschalten oder einen aktuellen Browser verwenden.')}</p>`; console.error(e); return; }
    UI.loadSet(); document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [k, ...r] = b.dataset.a.split(':'); if (UI.playing && (UI.lock || BattleView.running || !U.$('#comm').hidden)) return; if (A[k]) A[k](...r); });
    document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.c; if (!k) return; if (k === 'lang') { I18N.wechsel(e.target.value); return; } if (k.startsWith('ar')) { Archiv.change(k, e.target.value); return; } if (k === 'pilot') { const s = A._s(), v = e.target.value || null; for (const x of G.ships) if (v && x.pilot === v) x.pilot = null; s.pilot = v; UI.refresh(); return; } if (e.target.type === 'checkbox') UI.set[k] = e.target.checked; else UI.set[k] = +e.target.value; UI.applySet(); });
    addEventListener('keydown', e => this.key(e)); const wake = () => { Snd.start(); }; setTimeout(() => { Portrait.preload(); try { Gfx.warm(); } catch (e) { console.warn(e); } }, 400); addEventListener('pointerdown', wake); addEventListener('keydown', wake); document.addEventListener('pointerover', e => { if (e.target.closest && e.target.closest('#nav button,#title button')) Snd.fx('hover'); }); this.title();
  },
  key(e) {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (!U.$('#comm').hidden) { if ((e.key === ' ' || e.key === 'Enter') && UI.dNext) { e.preventDefault(); UI.dNext(); } return; } if (!U.$('#modal').hidden || !UI.playing) return; if (BattleView.running) { BattleView.key(e); return; } if (Fly.job) { if ([' ', 'Enter', 'Escape'].includes(e.key)) { e.preventDefault(); Fly.skip(); } return; } if (!UI.idle() || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = { m: 'map', y: 'system', t: 'station', f: 'fleet', r: 'base', o: 'tech', l: 'log', escape: 'menu' }[e.key.toLowerCase()]; if (k) { if (k === 'menu' && UI.scr === 'menu') UI.go('system'); else if (!(k === 'station' && !UI.docked()) && !((k === 'base' || k === 'tech') && !G.base.owned)) UI.go(k); }
  },
  title() {
    UI.playing = false; for (const i of ['top', 'nav', 'track', 'panel']) U.$('#' + i).hidden = true; Gfx.offTarget = innerWidth > 900 ? -innerWidth * .15 : 0; Gfx.setView(TitleView); Snd.music('title'); const T = U.$('#title'), last = ['auto', '1', '2', '3'].map(k => [k, Game.read(k)]).filter(x => x[1]).sort((a, b) => b[1].saved - a[1].saved)[0]; T.hidden = false; T.className = '';
    T.innerHTML = `<div class="tw"><h1>Event<span>Eternity</span></h1><p class="verse">${VERSES[0]}</p><nav>${last ? `<button data-t="cont" class="pri">${TR('Fortsetzen')}<small>${U.esc(last[1].name)}, ${SYSTEMS[last[1].loc.sys].name}</small></button>` : ''}<button data-t="new" class="${last ? '' : 'pri'}">${TR('Neues Spiel')}</button><button data-t="load">${TR('Spiel laden')}</button><button data-t="set">${TR('Einstellungen')}</button><button data-t="help">${TR('Anleitung')}</button></nav></div><p class="foot">${TR('Am besten mit Kopfhörern.')}</p>`;
    T.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; Snd.start(); Snd.fx('ui'); const k = b.dataset.t; if (k === 'cont') { Game.load(last[0]); this.go(); } else if (k === 'new') this.create(); else if (k === 'load') this.sub(TR('Spiel laden'), UI.slots(true) + `<div class="row"><button data-a="import">${TR('Datei importieren')}</button></div>`); else if (k === 'set') this.sub(TR('Einstellungen'), UI.setHtml()); else if (k === 'help') UI.help(); };
  },
  sub(t, h) { const m = UI.modal(`<h2>${t}</h2>${h}<div class="chs"><button data-x class="pri"><span>${TR('Schließen')}</span></button></div>`, 'wide'); m.onclick = e => { if (e.target.closest('[data-x]')) { m.onclick = null; UI.close(); } }; },
  create() {
    const T = U.$('#title'), dr = () => { const nm = U.$('#cn') ? U.$('#cn').value : ''; T.className = 'make'; T.innerHTML = `<div class="mk"><h2>${TR('Wer warst du vor Thule?')}</h2><div class="ors">${Object.keys(ORIGINS).map(k => { const o = ORIGINS[k]; return `<button data-o="${k}" class="${this.origin === k ? 'on' : ''}"><h3>${o.name}</h3><p class="lore">${o.desc}</p><small>${o.bonus}</small></button>`; }).join('')}</div><div class="mkr"><label>${TR('Name')}<input id="cn" maxlength="22" placeholder="${TR('Captain …')}" value="${U.esc(nm)}"></label><div class="seg">${[['leicht', TR('Leicht')], ['normal', TR('Normal')], ['schwer', TR('Schwer')]].map(([k, n]) => `<button data-d="${k}" class="${this.diff === k ? 'on' : ''}">${n}</button>`).join('')}</div></div><div class="mkb"><button data-n="back">${TR('Zurück')}</button><button data-n="go" class="pri">${TR('Aufwachen')}</button></div></div>`; }; dr();
    T.onclick = e => { const b = e.target.closest('button'); if (!b) return; Snd.fx('ui'); if (b.dataset.o) { this.origin = b.dataset.o; dr(); } else if (b.dataset.d) { this.diff = b.dataset.d; dr(); } else if (b.dataset.n === 'back') this.title(); else if (b.dataset.n === 'go') { Game.fresh(U.$('#cn').value.trim() || U.pick(NAMES.last), this.origin, this.diff); this.go(); } };
  },
  /* wartet mit Anzeige, bis der Planeten-Shader übersetzt ist, statt das Bild einfrieren zu lassen */
  go() {
    if (Gfx.ready()) return this.begin(); UI.close(); const T = U.$('#title'), t0 = performance.now(); T.hidden = false; T.className = ''; T.onclick = null; T.innerHTML = `<div class="tw boot"><p class="verse">${TR('Bordsysteme fahren hoch …')}</p><i></i></div>`;
    const w = () => { if (Gfx.ready() || performance.now() - t0 > 30000) this.begin(); else setTimeout(w, 120); }; w();
  },
  begin() { U.$('#title').hidden = true; UI.close(); U.$('#toasts').innerHTML = ''; UI.playing = true; UI.lock = 0; UI.tab = 'markt'; UI.poiSel = G.loc.poi; UI.sel = null; UI.slot = null; SystemView.sysId = null; if (Gfx.view === SystemView) SystemView.load(G.loc.sys); UI.enterSystem(); if (G.story.ch === 0 && G.story.step === 0) UI.hidePanel(true); Game.save(); setTimeout(() => Story.pump(), 900); },
};
addEventListener('DOMContentLoaded', () => Main.init());
