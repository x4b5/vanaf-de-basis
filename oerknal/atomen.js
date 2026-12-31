/* Honderd stippen, elk een procent van je gewicht. De kleur is de plek waar die atomen ontstonden. Samenstelling: leerboekwaarden; herkomst: Johnson (Science, 2019). */
(function () {
  'use strict';
  const K = window.Korrel, { $, stip, tekst } = K, KL = { oer: K.PROTON, zwaar: '#2b5fd9', licht: '#ff9a00', dwerg: '#0b8f6a', bots: '#7a3fc9' };
  const STOF = [
    ['Waterstof', 9.5, 10, 'oer', 'Ontstaan bij de oerknal, nog voor de eerste sterren. Elke waterstofkern in jou is dus 13,8 miljard jaar oud. Alle andere stoffen in je lijf zijn later in sterren gemaakt.'],
    ['Zuurstof', 65, 65, 'zwaar', 'Bijna helemaal uit zware sterren die ontploften. Zulke sterren leven kort, enkele tot tientallen miljoenen jaren.'],
    ['Koolstof', 18.5, 18, 'licht', 'Voor een deel uit sterren als de zon, die hun buitenkant wegblazen, en voor een deel uit zware sterren.'],
    ['Stikstof', 2.6, 3, 'licht', 'Vooral uit sterren die iets zwaarder zijn dan de zon, aan het eind van hun leven.'],
    ['Calcium en andere', 4.4, 4, 'dwerg', 'Calcium, fosfor en ijzer komen uit ontploffende zware sterren en uit witte dwergen die ontploffen. Een witte dwerg is de kleine, hete kern die van een lichte ster overblijft. Een snufje jodium en goud komt uit botsende neutronensterren, de zeer dichte resten van ontplofte zware sterren.']
  ];
  /* een lijf van stippen, rij voor rij: midden en halve breedte */
  const RIJEN = [[2], [4], [4], [2], [8], [8], [2, 6, 2], [2, 6, 2], [2, 6, 2], [2, 6, 2], [4], [3, 3], [3, 3], [2, 2], [2, 2], [2, 2], [2, 2]], PLEK = [];
  RIJEN.forEach((rij, y) => { const n = rij.reduce((a, b) => a + b, 0), gat = rij.length === 3 ? 0.9 : rij.length === 2 ? 0.7 : 0; let x = -(n - 1 + gat * (rij.length - 1)) / 2; rij.forEach((k, i) => { if (i) x += gat; for (let j = 0; j < k; j++) PLEK.push([x++, y]); }); });
  const r = K.dobbel(5), RIJ = STOF.flatMap((s, i) => Array(s[2]).fill(i)); for (let i = RIJ.length - 1; i; i--) { const j = Math.floor(r() * (i + 1)); [RIJ[i], RIJ[j]] = [RIJ[j], RIJ[i]]; }
  let kies = 0;
  function teken() {
    const svg = $('p-lijf'), b = K.doek(svg, 470), m = 26, w = +$('lijf').value; svg.innerHTML = PLEK.map(([x, y], i) => { const s = RIJ[i], aan = s === kies; return stip(b / 2 + x * m, 26 + y * m, aan ? 11.5 : 9, KL[STOF[s][3]], `data-s="${s}" opacity="${aan ? 1 : 0.32}" ${aan ? `stroke="${K.INKT}" stroke-width="2"` : ''}`); }).join('');
    $('o-lijf').textContent = `${w} kilo`; const s = STOF[kies]; $('lijf-kg').textContent = `${s[0]}: ${K.rondaf(w * s[1] / 100)} kilo`; $('lijf-tekst').textContent = s[4]; document.querySelectorAll('#lijf-lijst button').forEach((k, i) => k.setAttribute('aria-pressed', i === kies));
  }
  $('lijf-lijst').innerHTML = STOF.map((s, i) => `<button type="button" data-s="${i}"><i style="background:${KL[s[3]]}"></i>${s[0]}</button>`).join('');
  document.addEventListener('click', e => { const k = e.target.closest('#lijf-lijst [data-s], #p-lijf [data-s]'); if (k) { kies = +k.dataset.s; teken(); } }); K.schuif('lijf', teken);
  if (PLEK.length !== 100) console.error('lijf telt', PLEK.length);
})();
