/* Zoeken: een doel dat eruit springt tegenover een doel dat je alleen aan een combinatie herkent. Naar Treisman en Gelade (1980). */
(function () {
  'use strict';
  const { $, INK, BLAUW, ORANJE, GROEN, zeg, lijn, stip, balk, svg, opnieuw, getal, schud, pauze } = window.Teken, M = window.Model;
  const el = $('p-zoek'), tekst = $('zoek-tekst'), start = $('zoek-start'), AANTAL = [6, 14, 26], B = 700, H = 420;
  let rij = [], nr = -1, t0 = 0, bezig = false, tijden = [], doel = null;
  const vorm = (x, y, rond, k, extra = '') => rond ? stip(x, y, 19, k, 'none', 0, extra) : balk(x - 17, y - 17, 34, 34, k, 0, extra);
  function veld(soort, n) {
    const plek = []; for (let r = 0; r < 5; r++) for (let k = 0; k < 8; k++) plek.push([55 + k * 84 + (Math.random() - .5) * 34, 50 + r * 80 + (Math.random() - .5) * 30]);
    const p = schud(plek).slice(0, n); doel = p[0];
    return p.map(([x, y], i) => i === 0 ? stip(x, y, 40, 'transparent', 'none', 0, 'data-doel="1"') + vorm(x, y, true, BLAUW, 'data-doel="1"') : soort === 0 ? vorm(x, y, true, ORANJE) : i % 2 ? vorm(x, y, true, ORANJE) : vorm(x, y, false, BLAUW)).join('');
  }
  async function volgende() {
    nr++; el.innerHTML = '';
    if (nr >= rij.length) { bezig = false; start.disabled = false; start.textContent = 'Nog een keer'; const h = [0, 1].map(s => M.helling(AANTAL.map(n => [n, M.mediaan(tijden.filter(t => t[0] === s && t[1] === n).map(t => t[2]))])).b); const meds = [0, 1].map(s => AANTAL.map(n => Math.round(M.mediaan(tijden.filter(t => t[0] === s && t[1] === n).map(t => t[2]))))); window.Bewaar.zet('zoek', { h: h.map(x => Math.round(x) || 0), meds }); uit(); return; }
    await pauze(450); if (!bezig) return; const [s, n] = rij[nr]; el.innerHTML = veld(s, n); t0 = performance.now(); tekst.textContent = `Ronde ${nr + 1} van ${rij.length}. Tik op de blauwe cirkel.`;
  }
  el.addEventListener('pointerdown', e => { if (!bezig || !doel) return; if (e.target.closest('[data-doel]')) { const [s, n] = rij[nr]; tijden.push([s, n, performance.now() - t0]); doel = null; volgende(); } });
  start.addEventListener('click', () => { rij = schud([0, 1].flatMap(s => AANTAL.flatMap(n => Array.from({ length: 4 }, () => [s, n])))); nr = -1; tijden = []; bezig = true; start.disabled = true; volgende(); });
  const uit = () => {
    const g = $('p-zoektijd'), v = window.Bewaar.get('zoek'), b = svg(g, 290), l = 52, r = b - 20, o = 236, boven = 24, top = Math.max(2000, ...(v ? v.meds.flat() : [])), x = n => l + (n - 2) / 28 * (r - l), y = t => o - t / top * (o - boven);
    g.innerHTML = [0, 1000, 2000].filter(t => t <= top).map(t => lijn(`M${l} ${y(t)}H${r}`, '#d9d6e4', 1.5) + zeg(`${t / 1000} s`, l - 8, y(t) + 5, { anker: 'end', maat: 14 })).join('') + AANTAL.map(n => zeg(n, x(n), o + 22, { anker: 'middle', maat: 14 })).join('') + zeg('aantal vormen in beeld', (l + r) / 2, o + 46, { anker: 'middle', maat: 14 }) +
      (v ? v.meds.map((m, s) => lijn('M' + m.map((t, i) => `${x(AANTAL[i]).toFixed(1)} ${y(t).toFixed(1)}`).join('L'), s ? INK : '#1c7a2c', 4, s ? '' : 'stroke-dasharray="2 9"') + m.map((t, i) => stip(x(AANTAL[i]), y(t), 6, s ? INK : GROEN, INK, 2)).join('')).join('') : zeg('Hier komen jouw tijden', (l + r) / 2, 130, { anker: 'middle' }));
    if (v && !bezig) tekst.textContent = `Alleen kleur: elke vorm erbij kostte je ${getal(v.h[0])} milliseconden. Kleur en vorm samen: ${getal(v.h[1])} milliseconden. ${v.h[1] > v.h[0] + 4 ? 'De tweede lijn loopt steiler, zoals in het laboratorium.' : 'Bij jou scheelt het weinig. Met vier metingen per punt speelt toeval een grote rol.'}`;
  };
  opnieuw(uit);
  const rust = () => { el.innerHTML = vorm(350, 175, true, BLAUW) + zeg('Dit is het doel: een blauwe cirkel', 350, 245, { maat: 30, anker: 'middle' }); }; rust();
})();
