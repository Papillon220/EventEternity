'use strict';
/* EventEternity – Sprachen. Deutsch ist die Quelle, js/en.js das Wörterbuch dazu (deutscher Text -> englischer Text).
   TR('Text') übersetzt feste Texte, TR`Noch ${n} Tage` solche mit Werten; der Schlüssel lautet dann „Noch {0} Tage“.
   Die Datentabellen (Schiffe, Systeme, Kampagne, Ereignisse) übersetzt daten() einmal nach dem Laden. */

const I18N = {
  KEY: 'evententernity.lang', d: {}, lang: 'de', namen: { de: 'Deutsch', en: 'English' },
  /* Bilder mit Schrift gibt es zusätzlich in img/szenen/en/ */
  schilder: new Set('abbruch arzt denkmal funker kapsel m_kopf morgen post2 postboje schach2 schreiber schuld2 schuldner zeichnung zeugin zoll_b zoll_c'.split(' ')),
  init() {
    let l = null, L = null; try { L = localStorage; l = L.getItem(this.KEY); } catch (e) { /* Speicher gesperrt */ }
    /* erster Start: Sprache des Browsers; Spielstände aus der Zeit vor der Umschaltung sind deutsch */
    if (!this.namen[l]) {
      let alt = false; try { alt = ['auto', '1', '2', '3'].some(k => L.getItem('evententernity.' + k)); } catch (e) { }
      l = !alt && typeof navigator !== 'undefined' && navigator.language && !/^de/i.test(navigator.language) ? 'en' : 'de'; try { L.setItem(this.KEY, l); } catch (e) { }
    }
    this.lang = l; this.en = l === 'en'; this.loc = this.en ? 'en-GB' : 'de-DE'; this.komma = this.en ? '.' : ','; this.pz = this.en ? '%' : ' %';
    if (typeof document !== 'undefined') { document.documentElement.lang = l; if (this.en) document.write('<script src="js/en.js"><\/script>'); }
  },
  satz(key, v) { const t = (this.en && this.d[key]) || key; return v.length ? t.replace(/\{(\d+)\}/g, (_, i) => v[i]) : t; },
  /* englische Hauptwörter im Satz klein: „2 Jumps“ -> „2 jumps“ */
  klein(s) { return this.en ? s.charAt(0).toLowerCase() + s.slice(1) : s; },
  bild(n) { return this.en && this.schilder.has(n) ? 'en/' + n : n; },
  /* alle Texte einer Tabelle an Ort und Stelle ersetzen */
  gehe(o, f, seen = new Set()) { if (!o || typeof o !== 'object' || seen.has(o)) return o; seen.add(o); for (const k of Object.keys(o)) { const x = o[k]; if (typeof x === 'string') { const y = f(x, k); if (y !== x) o[k] = y; } else this.gehe(x, f, seen); } return o; },
  daten() {
    if (!this.en) return; /* ein einzelnes kleingeschriebenes Wort ist ein Kennwort des Codes, kein Text */
    const f = x => !/^[a-z_0-9]+$/.test(x) && Object.prototype.hasOwnProperty.call(this.d, x) ? this.d[x] : x, seen = new Set();
    for (const o of [FACTIONS, GOODS, MATS, ECON, SYSTEMS, POI, STARS, PLANETS, BUILDINGS, DEPOSITS, TECHS, RANKS, NAMES.pirate, NAMES.ship, HULLS, DTYPE, ARC, WEAPONS, CORES, UTILS, MODS, PAINTS, CAST, ORIGINS, CAMPAIGN, CODEX, RUMORS, VERSES, EVENTS, ENCOUNTERS, MISSION_TXT, RAID_TXT, Funde]) this.gehe(o, f, seen);
  },

  /* ---------- Sprache wechseln: Spielstände mitnehmen und neu laden ---------- */
  laden() { return new Promise((ok, no) => { if (Object.keys(this.d).length) return ok(); const s = document.createElement('script'); s.src = 'js/en.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); },
  /* Texte, die schon im Spielstand stehen (Aufträge, Logbuch, Schiffsnamen), in die andere Sprache bringen */
  umsetzer(nach) {
    const map = new Map(), muster = []; for (const [de, en] of Object.entries(this.d)) { const [a, b] = nach === 'en' ? [de, en] : [en, de]; if (!map.has(a)) map.set(a, b); if (/\{0\}/.test(a) && a.replace(/\{\d+\}|[^A-Za-zÄÖÜäöüß]/g, '').length > 4) muster.push([a, b]); }
    muster.sort((x, y) => y[0].length - x[0].length); const re = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    for (const m of muster) { m[2] = []; m[3] = new RegExp('^' + m[0].split(/(\{\d+\})/).map(t => { const q = t.match(/^\{(\d+)\}$/); if (q) { m[2].push(+q[1]); return '([^]*?)'; } return re(t); }).join('') + '$'); }
    const f = (s, tief = 0) => {
      if (s.length < 2 || tief > 4) return s; if (map.has(s)) return map.get(s); const r = s.match(/^(\s*)([^]*?)(\s*)$/); if ((r[1] || r[3]) && r[2]) return r[1] + f(r[2], tief + 1) + r[3];
      for (const [, b, idx, x] of muster) { const m = s.match(x); if (m) { const v = {}; idx.forEach((i, k) => { v[i] = f(m[k + 1], tief + 1); }); return b.replace(/\{(\d+)\}/g, (_, i) => v[i] === undefined ? '' : v[i]); } }
      /* zwei Bausteine nebeneinander: „Drei Schwestern“ + „tragen einen Brief“ */
      for (let i = s.indexOf(' '); i > 0; i = s.indexOf(' ', i + 1)) if (map.has(s.slice(0, i)) && map.has(s.slice(i + 1))) return map.get(s.slice(0, i)) + ' ' + map.get(s.slice(i + 1));
      return /<[^>]+>/.test(s) ? s.split(/(<[^>]+>)/).map(t => t[0] === '<' ? t : f(t, tief + 1)).join('') : s;
    }; return f;
  },
  async wechsel(l) {
    if (l === this.lang || !this.namen[l]) return; await this.laden(); const f = this.umsetzer(l); if (UI.playing && G && !BattleView.running) Game.save();
    for (const k of ['auto', '1', '2', '3']) { const g = Game.read(k); if (!g) continue; const nm = g.name; this.gehe(g, x => f(x)); g.name = nm; try { localStorage.setItem(SAVE + k, JSON.stringify(g)); } catch (e) { } }
    try { localStorage.setItem(this.KEY, l); } catch (e) { } location.reload();
  },
};
function TR(s, ...v) { return typeof s === 'string' ? I18N.satz(s, v) : I18N.satz(s.reduce((a, t, i) => a + '{' + (i - 1) + '}' + t), v); }
I18N.init();
