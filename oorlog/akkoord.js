/* Het onderhandelingsmodel van Fearon (1995). Een grens tussen 0 en 100; Blauw wil hem ver naar rechts, Oranje ver naar links. */
(function () {
  'use strict';
  const { $, K, T, nl, vak, pad, rond, woord, MIDDEN, EIND, maat, op, w, keuzes, wijd } = window.Teken;
  const SOORT = {
    bekend: { naam: 'Alles is bekend', geval: 'Zolang vechten iets kost en beide kanten elkaars kracht kennen, is er altijd een grens waar ze allebei beter af mee zijn. Zet de kosten op nul en de ruimte is weg.' },
    optimist: { naam: 'Allebei te optimistisch', schuif: ['Beide overschatten hun kans met', 25, 40], geval: 'Een leger heeft redenen om te bluffen en zwakke plekken te verzwijgen. Daardoor kunnen beide kanten oprecht denken dat zij winnen. In augustus 1914 rekenden aan meerdere kanten mensen op een korte oorlog.' },
    morgen: { naam: 'De ander wordt sterker', schuif: ['Oranje wint er straks bij', 40, 60], geval: 'Blauw kan nu een goede grens krijgen, maar Oranje kan niet beloven die te respecteren als het straks sterker is. Dan lijkt nu vechten beter dan later. Duitse generaals noemden in 1914 het groeiende Russische leger. Hoe zwaar dat woog, is onder historici omstreden.' },
    heilig: { naam: 'Niet te verdelen', geval: 'Een stad, een heilige plek of een kroon laat zich slecht doormidden snijden. Dan blijven alleen de uitersten over. Jeruzalem is het bekendste voorbeeld. Vaak is er wel iets te bedenken, zoals gedeeld bestuur, maar dan moet je elkaar vertrouwen.' },
    leider: { naam: 'De leider wint erbij', schuif: ['Voordeel voor de leider van Blauw', 35, 50], geval: 'Wie beslist, draagt niet altijd de kosten. Een leider kan met een oorlog aan de macht blijven terwijl anderen sneuvelen. De Argentijnse junta die in 1982 de Falklandeilanden bezette, stond thuis onder zware druk.' } };
  let nu = 'bekend';
  function teken() {
    const s = SOORT[nu], p = w('kracht'), c = w('kosten'), e = s.schuif ? w('extra') : 0;
    let lo = p - c, hi = p + c;
    if (nu === 'optimist') { lo += e; hi -= e; } if (nu === 'morgen') hi -= e; if (nu === 'leider') lo += e;
    lo = Math.min(100, Math.max(0, lo)); hi = Math.min(100, Math.max(0, hi));
    const uiterst = nu === 'heilig' ? (lo <= 0 ? 0 : hi >= 100 ? 100 : null) : null, kan = nu === 'heilig' ? uiterst !== null : hi - lo > .4;
    $('o-kracht').textContent = p + ' van de 100'; $('o-kosten').textContent = c + ' km per partij'; $('extra-vak').hidden = !s.schuif;
    if (s.schuif) { $('extra-naam').textContent = s.schuif[0]; $('o-extra').textContent = nu === 'leider' ? e + ' km waard' : e + ' punten'; }
    $('akkoord-getal').textContent = kan ? (nu === 'heilig' ? 'Alles voor één' : nl(hi - lo) + ' km ruimte') : 'Geen akkoord'; $('akkoord-getal').style.color = '';
    $('akkoord-tekst').textContent = nu === 'heilig' ? (kan ? `Alleen omdat ${uiterst ? 'Blauw' : 'Oranje'} zo veel sterker is, geeft de ander alles op.` : `Op papier is er ruimte tussen ${nl(lo)} en ${nl(hi)}, maar alleen 0 en 100 zijn mogelijk. Geen van beide is goed genoeg voor allebei.`)
      : kan ? `Elke grens tussen ${nl(lo)} en ${nl(hi)} kilometer is voor beide partijen beter dan vechten.` : `Blauw wil minstens ${nl(lo)} kilometer. Oranje geeft hooguit ${nl(hi)}. Voor allebei lijkt vechten nu beter dan toegeven, al zijn ze samen slechter af.`;
    $('akkoord-geval').textContent = s.geval;
    const svg = $('akkoord-svg'), b = maat(svg, 340); if (!b) return;
    const smal = b < 560, L = 18, x = v => L + v / 100 * (b - 2 * L), y0 = 84, h = 150, a = Math.min(lo, hi), z = Math.max(lo, hi), m = smal ? 14.5 : 16;
    let g = vak(x(0), y0, x(100) - x(0), h, K.zand, 0, 10) + vak(x(0), y0, x(a) - x(0), h, K.blauw) + vak(x(z), y0, x(100) - x(z), h, K.oranje) + vak(x(a), y0, x(z) - x(a), h, kan ? K.groen : hi - lo > .4 ? '#b9d8c2' : K.rood);
    // hoogtelijnen, alleen als kaartbeeld
    for (let i = 0; i < 7; i++) { const u = x(8 + i * 15), v = y0 + 38 + (i % 3) * 37; for (let r = 1; r < 4; r++) g += `<ellipse cx="${u}" cy="${v}" rx="${r * 15}" ry="${r * 9}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.5" transform="rotate(${i * 23 - 50} ${u} ${v})"/>`; }
    g = `<defs><clipPath id="land"><rect x="${x(0)}" y="${y0}" width="${x(100) - x(0)}" height="${h}" rx="10"/></clipPath></defs><g clip-path="url(#land)">${g}</g>`;
    if (nu === 'heilig') [0, 100].forEach(v => { g += pad(`M${x(v)} ${y0 - 8}V${y0 + h + 8}`, 'none', 6, uiterst === v ? K.groen : T); });
    const mid = (x(a) + x(z)) / 2, wt = kan ? 'akkoord kan hier' : hi - lo > .4 ? 'niet te verdelen' : 'geen grens past', half = wijd(wt, 600) * m / 2 + 8, mx = Math.min(b - half, Math.max(half, mid));
    const naam = vak(mx - half, y0 + h / 2 - 15, half * 2, 30, '#fff', 0, 15) + woord(mx, y0 + h / 2 + 5.5, wt, m, MIDDEN + ' class="vet"');
    const v1 = 'Zo loopt vechten gemiddeld af', hv = wijd(v1, 400) * m / 2 + 4, px = Math.min(b - hv, Math.max(hv, x(p)));
    g += pad(`M${x(p)} 40V${y0 + h}`, 'none', 3, T, 'stroke-dasharray="3 7"') + rond(x(p), 40, 6, T) + woord(px, 24, v1, m, MIDDEN) + naam;
    g += pad(`M${x(0)} ${y0 + h + 20}H${x(lo)}M${x(lo)} ${y0 + h + 11}v18`, 'none', 5, K.blauw) + pad(`M${x(100)} ${y0 + h + 66}H${x(hi)}M${x(hi)} ${y0 + h + 57}v18`, 'none', 5, K.oranje);
    g += woord(x(0), y0 + h + 44, `Blauw eist minstens ${nl(lo)}`, m, 'class="vet"') + woord(x(100), y0 + h + 90, `Oranje eist minstens ${nl(100 - hi)}`, m, EIND + ' class="vet"');
    svg.innerHTML = g;
  }
  keuzes($('akkoord-soort'), Object.entries(SOORT).map(([id, s]) => ({ id, naam: s.naam })), nu, id => { nu = id; const s = SOORT[id].schuif; if (s) { $('extra').max = s[2]; $('extra').value = s[1]; } teken(); });
  op(['kracht', 'kosten', 'extra'], teken);
})();
