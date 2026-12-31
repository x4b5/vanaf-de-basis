/* De proef bovenaan: zeg de kleur, lees het woord niet. Meet per kaart de tijd tot de juiste knop. */
(function () {
  'use strict';
  const { $, nl, zet, hoofd, tekst, lijn, vak, rond, JIJ, PAARS, ANDER, BLEEK, WIT, INKT, LIJN, noteer, naBeeld } = T;
  const KLEUR = { rood: '#d02f2f', blauw: '#2458d8', groen: '#1c8a45', geel: '#d79a00' }, NAMEN = Object.keys(KLEUR), VORM = { rood: 'rode', blauw: 'blauwe', groen: 'groene', geel: 'gele' };
  let kaart = null, rij = [], nr = -1, sinds = 0, tijden = [], fout = 0, tekenUit = null;
  const plaat = zet('stroopkaart', b => {
    const smal = b < 420, h = smal ? 300 : 400, hh = h - 24, x = (b - hh * 0.84) / 2;
    const cx = x + hh * 0.385, cy = 24 + hh * 0.37, kb = hh * 0.56, kh = kb * 0.5;
    const w = kaart || { woord: 'groen', inkt: 'rood' };
    return { h, vel: '#eef2c6', s: hoofd(x, 24, hh, ANDER) + vak(cx - kb / 2, cy - kh / 2, kb, kh, WIT, 10) + (w.leeg ? '' : `<text x="${cx}" y="${cy}" dy=".34em" text-anchor="middle" style="font-size:${kb * 0.27}px;font-weight:600;fill:${KLEUR[w.inkt]}">${w.woord}</text>`) + (nr >= 0 ? tekst(16, 28, `Kaart ${Math.min(nr + 1, rij.length)} van ${rij.length}`, { vet: true }) : '') };
  });
  const knoppen = [...document.querySelectorAll('[data-inkt]')], zeg = $('stroop-tekst');
  function maakRij() {
    const uit = [];
    for (let i = 0; i < 24; i++) { const inkt = NAMEN[i % 4], anders = NAMEN.filter(n => n !== inkt); uit.push({ inkt, gelijk: i < 12, woord: i < 12 ? inkt : anders[(i + (i >> 2)) % 3] }); }
    for (let poging = 0; poging < 200; poging++) { // schud tot er geen twee dezelfde inktkleuren na elkaar komen
      for (let i = 23; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [uit[i], uit[j]] = [uit[j], uit[i]]; }
      if (uit.every((k, i) => !i || k.inkt !== uit[i - 1].inkt)) break;
    }
    return uit;
  }
  function volgende() {
    nr++; if (nr >= rij.length) return klaar();
    kaart = { leeg: true }; sinds = 0; plaat();
    setTimeout(() => { if (nr < 0) return; kaart = rij[nr]; plaat(); naBeeld(t => { sinds = t; }); }, 450);
  }
  function antwoord(kleur) {
    if (nr < 0 || !sinds) return;
    const t = performance.now() - sinds, k = rij[nr]; sinds = 0;
    if (kleur === k.inkt) tijden.push({ t, gelijk: k.gelijk }); else fout++;
    zeg.textContent = kleur === k.inkt ? 'Goed. Kijk naar de inkt, niet naar het woord.' : `Dat was ${VORM[k.inkt]} inkt. Deze kaart telt niet mee.`;
    volgende();
  }
  function klaar() {
    nr = -1; kaart = null; plaat(); $('stroop-start').hidden = false; $('stroop-start').textContent = 'Nog een keer'; knoppen.forEach(k => { k.disabled = true; });
    const g = tijden.filter(x => x.gelijk).map(x => x.t), a = tijden.filter(x => !x.gelijk).map(x => x.t);
    if (g.length < 5 || a.length < 5) { zeg.textContent = 'Te weinig goede antwoorden om iets te zeggen. Probeer het nog eens, iets rustiger.'; return; }
    const mg = M.mediaan(g), ma = M.mediaan(a), v = Math.round(ma - mg);
    $('stroop-uit').hidden = false;
    zeg.textContent = v > 0 ? `Botste het woord met de inkt, dan had je ${nl(v)} milliseconden (duizendsten van een seconde) meer nodig. Zo lang duurde het om het gelezen woord opzij te zetten.` : `Bij jou kostte een botsend woord nu geen extra tijd (verschil: ${nl(v)} milliseconden; een min betekent dat je juist sneller was). Met twaalf kaarten per soort kan toeval dat doen. Probeer het nog eens.`;
    const vol = tijden.slice(); tekenUit = uitslag(vol, mg, ma); noteer('stroop', v);
  }
  let laatste = null;
  function uitslag(alle, mg, ma) {
    laatste = { alle, mg, ma };
    if (tekenUit) { tekenUit(); return tekenUit; }
    return zet('stroop-plaat', b => {
      const { alle, mg, ma } = laatste, max = Math.max(1000, Math.min(2600, Math.ceil(Math.max(...alle.map(x => x.t)) / 200) * 200)), x = t => 16 + (b - 34) * Math.min(t, max) / max;
      const rij = (y, naam, deel, m, kleur) => tekst(16, y - 20, naam, { vet: true }) + lijn(x(0), y + 8, x(max), y + 8, LIJN, 2) + deel.map(d => rond(x(d.t), y + 8, 7, kleur, 'opacity=".55"')).join('') + lijn(x(m), y - 8, x(m), y + 24, INKT, 3) + tekst(Math.min(x(m) + 7, b - 70), y - 6, nl(Math.round(m)) + ' ms', { vet: true, maat: 14 });
      return { h: 190, s: rij(46, 'Woord en inkt gelijk', alle.filter(d => d.gelijk), mg, JIJ) + rij(120, 'Woord en inkt botsen', alle.filter(d => !d.gelijk), ma, PAARS) + [0, 0.5, 1].map(q => tekst(x(max * q), 178, nl(max * q) + ' ms', { maat: 14, anker: q === 0 ? 'start' : q === 1 ? 'end' : 'middle' })).join('') };
    });
  }
  $('stroop-start').addEventListener('click', () => { rij = maakRij(); nr = -1; tijden = []; fout = 0; $('stroop-start').hidden = true; knoppen.forEach(k => { k.disabled = false; }); zeg.textContent = 'Kies steeds de kleur van de inkt. Toetsen 1 tot en met 4 werken ook.'; volgende(); });
  knoppen.forEach(k => k.addEventListener('pointerdown', e => { e.preventDefault(); antwoord(k.dataset.inkt); }));
  knoppen.forEach(k => k.addEventListener('click', e => { if (e.detail === 0) antwoord(k.dataset.inkt); })); // toetsenbord en hulpmiddelen
  addEventListener('keydown', e => { if (nr >= 0 && '1234'.includes(e.key) && !e.repeat) antwoord(NAMEN[e.key - 1]); });
})();
