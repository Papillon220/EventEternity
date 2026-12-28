'use strict';
/* EventEternity – eigene Baupläne der Waffen, die sich früher ein Modell teilten. Rohr zeigt nach +z, Achshöhe .42 */

Object.assign(WEAPON_KITS, {
  /* Kugelturm mit zwei dünnen, steilen Rohren */
  kuppel(k) {
    k.sph('hull', .46, [0, .52, 0], [1, .92, 1], false, 22); k.torus('acc', .47, .035, [0, .46, 0], [Math.PI / 2, 0, 0], 28, Math.PI * 2, 6); k.box('glass', .5, .07, .1, [0, .72, .34], [-.5, 0, 0]); k.box('dark', .3, .56, .12, [0, .62, .4], [-.25, 0, 0]);
    for (const x of [.1, -.1]) { k.cyl('metal', .036, .05, 1.0, [x, .74, .86], [-.24, 0, 0], false, 8); k.cyl('dark', .058, .058, .16, [x, .85, 1.3], [-.24, 0, 0], false, 8); for (let i = 0; i < 4; i++) k.torus('dark', .055, .012, [x, .66 + i * .024, .56 + i * .1], [-.24, 0, 0], 12, Math.PI * 2, 5); }
    k.vcyl('metal', .02, .03, .3, [-.3, .95, -.15], false, 6); k.sph('glow', .04, [-.3, 1.1, -.15], [1, 1, 1], false, 8); k.box('hull2', .2, .24, .5, [.52, .4, -.1]); k.torus('dark', .16, .045, [.42, .44, .22], [0, 1.1, 0], 14, 2.4, 6);
  },
  /* drei lange Rohre im Dreieck, zwei Trommelmagazine */
  multi(k) {
    k.cyl('hull2', .33, .36, .5, [0, .5, .5], [0, 0, 0], false, 6); k.cyl('acc', .345, .345, .07, [0, .5, .78], [0, 0, 0], false, 6);
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + Math.PI / 2, x = Math.cos(a) * .17, y = .5 + Math.sin(a) * .17; k.cyl('metal', .062, .085, 1.5, [x, y, 1.45], [0, 0, 0], false, 10); k.cyl('dark', .098, .098, .28, [x, y, 2.14], [0, 0, 0], false, 10); for (let j = 0; j < 3; j++) k.box('metal', .21, .028, .035, [x, y, 2.05 + j * .08]); }
    for (const z of [1.15, 1.6]) k.cyl('hull2', .27, .27, .07, [0, .5, z], [0, 0, 0], false, 6); for (const s of [1, -1]) { k.cyl('hull', .27, .27, .34, [s * .56, .46, -.05], [0, Math.PI / 2, 0], false, 18); k.cyl('acc', .2, .2, .36, [s * .56, .46, -.05], [0, Math.PI / 2, 0], false, 18); k.torus('dark', .19, .05, [s * .36, .5, .28], [0, s * 1.2, 0], 14, 2.4, 6); }
  },
  /* vier schräg gestellte Startzellen mit Suchköpfen, dahinter die Leitschüssel */
  lenk(k) {
    k.box('hull2', .7, .2, .7, [0, .4, -.05]); for (const s of [1, -1]) { k.box('hull', .06, .5, .5, [s * .56, .58, 0]); for (let i = 0; i < 2; i++) { const y = .56 + i * .36, z = .18 - i * .06; k.box('hull', .5, .32, 1.35, [s * .27, y, z], [-.16, 0, 0]); k.box('acc', .52, .05, .1, [s * .27, y + .19, z + .52], [-.16, 0, 0]); k.box('dark', .4, .23, .02, [s * .27, y + .11, z + .67], [-.16, 0, 0]); k.cyl('metal', .1, .1, .1, [s * .27, y + .115, z + .7], [-.16, 0, 0], false, 14); k.sph('glow', .06, [s * .27, y + .12, z + .77], [1, 1, .8], false, 10); } }
    k.dish([0, 1.14, -.45], .3); k.box('dark', .3, .12, .3, [0, 1.06, -.42]);
  },
  /* Stimmgabel: zwei Zinken, dazwischen steht die Ladung */
  ion(k) {
    k.cyl('hull2', .26, .34, .4, [0, .46, .4], [0, 0, 0], false, 8); for (const s of [1, -1]) { k.loft('metal', 'box', [[.45, .07, .13, .46, s * .2], [.9, .055, .11, .46, s * .3], [1.9, .035, .06, .46, s * .2]]); k.box('acc', .1, .3, .1, [s * .3, .46, .92]); for (let i = 0; i < 5; i++) k.torus('dark', .09, .022, [s * (.29 - i * .018), .46, 1.08 + i * .13], [0, 0, 0], 12, Math.PI * 2, 5); k.sph('hull', .13, [s * .42, .46, .15], [1, 1, 1.6], false, 12); }
    k.sph('glow', .13, [0, .46, 1.2], [1, 1, 1.4], false, 14); k.sph('glow', .06, [0, .46, 1.62], [1, 1, 1.4], false, 10); k.torus('metal', .19, .02, [0, .46, 1.2], [0, 0, 0], 24, Math.PI * 2, 6); k.cyl('glow', .06, .06, .5, [0, .46, .75], [0, 0, 0], false, 8);
  },
  /* hoher Turm mit zwei übereinanderliegenden Linsen und Suchkopf */
  laserturm(k) {
    k.vcyl('hull2', .34, .42, .4, [0, .4, 0], false, 8); k.loft('hull', 'oct', [[-.5, .3, .28, .86], [-.2, .42, .4, .88], [.35, .38, .36, .88], [.5, .26, .26, .88]]); for (const y of [.72, 1.02]) { k.cyl('dark', .15, .16, .5, [0, y, .68], [0, 0, 0], false, 14); k.torus('acc', .16, .025, [0, y, .92], [0, 0, 0], 18, Math.PI * 2, 6); k.sph('glow', .115, [0, y, .93], [1, 1, .4], false, 14); }
    for (const s of [1, -1]) { k.box('hull3', .07, .52, .6, [s * .44, .86, -.05]); for (let i = 0; i < 4; i++) k.box('dark', .09, .05, .5, [s * .46, .7 + i * .11, -.05]); } k.vcyl('metal', .025, .035, .34, [.16, 1.42, -.2], false, 6); k.box('hull2', .34, .08, .1, [.16, 1.6, -.2], [0, .5, 0]); k.sph('glow', .035, [.16, 1.68, -.2], [1, 1, 1], false, 8);
  },
  /* sehr langer Strahler: Linsensäule, offener Kern, Kühlrippen */
  lanze(k) {
    k.loft('hull', 'hex', [[-.7, .2, .2, .5], [-.4, .36, .32, .5], [.4, .34, .3, .5], [.7, .22, .2, .5]]); for (const s of [1, -1]) { k.wing('hull2', [s * .3, .5, -.1], .8, [s * .78, .62, -.3], .4, .06, .03, false); for (let i = 0; i < 7; i++) k.box('dark', .04, .3, .05, [s * .37, .5, -.35 + i * .12]); }
    k.cyl('glow', .06, .06, 2.1, [0, .5, 1.7], [0, 0, 0], false, 10); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; k.loft('metal', 'box', [[.6, .035, .035, .5 + Math.sin(a) * .2, Math.cos(a) * .2], [2.8, .02, .02, .5 + Math.sin(a) * .11, Math.cos(a) * .11]]); }
    for (let i = 0; i < 6; i++) { const r = .24 - i * .02; k.torus(i % 2 ? 'metal' : 'acc', r, .03, [0, .5, .8 + i * .38], [0, 0, 0], 22, Math.PI * 2, 6); k.cyl('glass', r * .92, r * .92, .02, [0, .5, .8 + i * .38], [0, 0, 0], false, 18); } k.sph('glow', .1, [0, .5, 2.86], [1, 1, .7], false, 12); k.cyl('dark', .09, .09, 1.1, [.26, .28, .3], [0, 0, 0], true, 8);
  },

  /* Ith: fünf Splitter um ein Licht */
  splitterstrahl(k) { for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3, x = Math.cos(a) * .24, y = .44 + Math.sin(a) * .22; k.loft('ith', 'dia', [[-.35 - (i % 2) * .15, .02, .02, y, x], [.05, .11, .09, y, x], [.9 + (i % 3) * .22, .004, .004, .44 + (y - .44) * .25, x * .25]]); } k.sph('glow', .11, [0, .44, .35], [1, 1, 1.5], false, 14); },
  /* lange Klinge, durch zwei Ringe gesteckt */
  aeonenlanze(k) { k.loft('ith', 'dia', [[-1.0, .02, .02, .5], [-.35, .2, .16, .5], [.2, .13, .11, .5], [2.6, .006, .006, .5]]); k.torus('ith', .46, .045, [0, .5, .05], [0, 0, 0], 42, Math.PI * 2, 5); k.torus('ith', .3, .032, [0, .5, .85], [0, 0, .4], 32, Math.PI * 2, 5); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .78; k.loft('ith', 'dia', [[-.55, .01, .01, .5 + Math.sin(a) * .46, Math.cos(a) * .46], [.02, .07, .07, .5 + Math.sin(a) * .46, Math.cos(a) * .46], [.55, .01, .01, .5 + Math.sin(a) * .4, Math.cos(a) * .4]]); } k.sph('glow', .09, [0, .5, .05], [1, 1, 2.4], false, 14); k.sph('glow', .05, [0, .5, .85], [1, 1, 2], false, 10); },
  /* zerbrochener Reif um eine stehende Kugel */
  stillefeld(k) { k.sph('glow', .2, [0, .72, 0], [1, 1, 1], false, 22); for (let i = 0; i < 3; i++) k.torus('ith', .52, .055, [0, .72, 0], [.35, .3, i * 2.094], 18, 1.45, 5); for (let i = 0; i < 4; i++) k.torus('ith', .8, .035, [0, .72, 0], [Math.PI / 2 - .3, 0, i * 1.571 + .5], 14, 1.0, 5); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; k.loft('ith', 'dia', [[-.12, .008, .008], [0, .05, .05], [.2, .008, .008]], [Math.cos(a) * .98, .72 + Math.sin(a * 2) * .16, Math.sin(a) * .98], [Math.PI / 2, 0, 0]); } k.loft('ith', 'dia', [[0, .2, .2], [.3, .1, .1], [.42, .01, .01]], [0, .02, 0], [-Math.PI / 2, 0, 0]); },
  /* Krallen halten einen Horizont fest */
  horizont(k) { for (let i = 0; i < 6; i++) { const a = i * 1.047, c = Math.cos(a), s = Math.sin(a), y = .62; k.loft('ith', 'dia', [[-.9, .03, .03, y + s * .12, c * .12], [-.3, .16, .14, y + s * .42, c * .42], [.5, .12, .1, y + s * .66, c * .66], [1.25, .06, .05, y + s * .54, c * .54], [1.75, .006, .006, y + s * .26, c * .26]]); } k.sph('dark', .32, [0, .62, .75], [1, 1, 1], false, 26); k.torus('glow', .43, .028, [0, .62, .75], [0, 0, 0], 48, Math.PI * 2, 8); k.torus('glow', .5, .012, [0, .62, .75], [1.25, .2, 0], 48, Math.PI * 2, 6); k.sph('glow', .12, [0, .62, -.35], [1, 1, 1.8], false, 14); },
});
