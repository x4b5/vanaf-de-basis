/* Zoek het verschil: twee beelden om en om met een leeg beeld ertussen. Naar Rensink, O'Regan en Clark (1997). */
(function () {
  'use strict';
  const { $, INK, VOL, GEEL, BLEEK, zeg, lijn, vlak, stip, balk, getal, schud } = window.Teken;
  const el = $('p-kamer'), tekst = $('kamer-tekst'), start = $('kamer-start'), streek = `stroke="${INK}" stroke-width="2.5"`;
  /* Eén kamer, met per onderdeel een stand 0 of 1. Zo is er altijd precies één verschil. */
  const kamer = v => balk(0, 0, 760, 330, '#cfe3ef') + balk(0, 330, 760, 110, '#d9b98c') + lijn('M0 330H760', INK, 2.5) +
    // raam
    balk(60, 50, 150, 150, '#fff', 0, streek) + balk(72, 62, 126, 126, v.lucht ? '#f7b58d' : '#8cc7ee') + (v.wolk ? '' : vlak('M92 118a14 14 0 0 1 20-14a18 18 0 0 1 32 4a12 12 0 0 1 2 22h-44a11 11 0 0 1-10-12z', '#fff')) + lijn('M135 62V188', INK, 4) +
    // schilderij
    balk(300, 60, 130, 90, '#fff', 0, streek) + vlak('M312 138l34-46 22 28 16-18 34 36z', v.schilderij ? '#7a4fb0' : '#2f8f6b') + stip(400, 84, 9, GEEL) +
    // boekenplank
    balk(520, 130, 190, 10, '#8a5a34', 0, streek) + ['#d1495b', '#2e6f9e', '#edae49', '#5a7d4f', '#7a4fb0'].map((k, i) => v.boek && i === 3 ? '' : balk(534 + i * 24, 78 + (i % 2) * 8, 20, 52 - (i % 2) * 8, k, 0, streek)).join('') + vlak('M668 130v-22h28v22z', '#fff', INK, 2.5) + lijn('M682 108c-10-14-4-26 0-32M682 108c8-10 14-16 12-26', '#2f8f6b', 5) +
    // bank
    vlak('M250 330v-70q0-18 18-18h210q18 0 18 18v70z', '#5c84c4', INK, 2.5) + vlak('M230 372v-60q0-14 16-14t16 14v24h222v-24q0-14 16-14t16 14v60z', '#7ba0da', INK, 2.5) + lijn('M373 336V372', INK, 2.5) + balk(244, 372, 14, 14, INK) + balk(488, 372, 14, 14, INK) + `<g transform="rotate(-8 300 305)">${balk(276, 280, 50, 48, v.kussen ? '#ffd23f' : '#ef7f73', 6, streek)}</g>` +
    // lamp
    lijn('M600 390V250', INK, 5) + vlak('M566 252l14-58h40l14 58z', v.lamp ? '#9ad0b4' : '#ffe28a', INK, 2.5) + vlak('M574 396q26-14 52 0z', INK) +
    // tafel met kop
    balk(80, 348, 110, 10, '#8a5a34', 0, streek) + lijn('M94 358V410M176 358V410', INK, 5) + (v.kop ? '' : balk(112, 322, 26, 26, '#fff', 3, streek) + lijn('M138 328q14 2 0 14', INK, 3)) +
    // kat
    vlak(`M668 404q-4-46 28-46q4-22 0-34l12 10h10l12-10q4 26-8 36q14 14 12 44z`, v.kat ? '#8e8f98' : '#e0914f', INK, 2.5) + lijn('M734 402q26-4 14-34', v.kat ? '#8e8f98' : '#e0914f', 7);
  const OPTIES = { lucht: ['de lucht buiten', [72, 62, 126, 126]], wolk: ['de wolk', [84, 88, 72, 50]], schilderij: ['de bergen op het schilderij', [300, 60, 130, 90]], boek: ['een boek op de plank', [596, 70, 40, 64]], kussen: ['het kussen op de bank', [268, 272, 66, 64]], lamp: ['de lampenkap', [560, 188, 80, 68]], kop: ['de kop op tafel', [100, 314, 60, 40]], kat: ['de kat', [660, 318, 96, 92]] };
  let rij = [], ronde = -1, leeg = true, klok = 0, fase = 0, t0 = 0, tijden = [], wat = '', aan = false;
  const plaat = v => { el.innerHTML = kamer(v); };
  const licht = () => { el.innerHTML = '<rect width="760" height="440" fill="#d8d3c2"/>'; };
  const DUUR = [600, 150, 600, 150];
  function tik() { if (!aan) return; if (fase % 2 && leeg) licht(); else if (fase % 2 === 0) plaat({ [wat]: fase === 2 ? 1 : 0 }); const d = DUUR[fase]; fase = (fase + 1) % 4; if (!leeg && fase % 2) fase = (fase + 1) % 4; klok = setTimeout(tik, d); }
  const gem = v => v.reduce((a, b) => a + b, 0) / v.length;
  function volgende() {
    ronde++; clearTimeout(klok);
    if (ronde >= rij.length) { aan = false; plaat({}); start.disabled = false; start.textContent = 'Nog zes rondes'; const a = gem(tijden.filter(x => x[0]).map(x => x[1])), b = gem(tijden.filter(x => !x[0]).map(x => x[1])); window.Bewaar.zet('kamer', [a, b]); tekst.textContent = `Met een leeg beeld ertussen zocht je gemiddeld ${getal(a, 1)} seconden, zonder leeg beeld ${getal(b, 1)}. In elke ronde veranderde iets anders, en het ene valt meer op dan het andere. Met drie rondes per soort is dit dus een indruk en geen meting.`; $('kamer-geef').disabled = true; return; }
    [wat, leeg] = rij[ronde]; fase = 0; aan = true; t0 = performance.now(); tekst.textContent = `Ronde ${ronde + 1} van ${rij.length}, ${leeg ? 'met' : 'zonder'} leeg beeld ertussen. Eén ding verandert steeds. Tik erop.`; tik();
  }
  function gevonden(zelf) { if (!aan) return; aan = false; clearTimeout(klok); const s = (performance.now() - t0) / 1000, [naam, [x, y, b, h]] = OPTIES[wat]; tijden.push([leeg, s]); plaat({}); el.insertAdjacentHTML('beforeend', balk(x - 6, y - 6, b + 12, h + 12, 'none', 8, `stroke="${VOL}" stroke-width="6"`)); tekst.textContent = `${zelf ? 'Gevonden na' : 'Het was na'} ${getal(s, 1)} seconden: ${naam}.`; setTimeout(volgende, 2200); }
  el.addEventListener('click', e => { if (!aan) return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 760, y = (e.clientY - r.top) / r.height * 440, [a, b, w, h] = OPTIES[wat][1]; if (x > a - 14 && x < a + w + 14 && y > b - 14 && y < b + h + 14) gevonden(true); else tekst.textContent = 'Dat is het niet. Zoek verder.'; });
  $('kamer-geef').addEventListener('click', () => gevonden(false));
  start.addEventListener('click', () => { const s = schud(Object.keys(OPTIES)); tijden = []; ronde = -1; rij = s.slice(0, 6).map((k, i) => [k, i % 2 === 0]); start.disabled = true; $('kamer-geef').disabled = false; volgende(); });
  plaat({});
})();
