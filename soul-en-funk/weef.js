/* Zelf weven: zes rijen van zestien stappen. Je zet slagen aan en uit, of schuift een hele speler op. De meter telt hoeveel slagen vlak vóór een lege, zwaardere plek vallen. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, KLEUR, INKT, doek, lijn, vlak, tekst, loop, stil, klem } = window.Teken;
  const RIJ = [['h', 'Hihat', 'slag'], ['s', 'Snaredrum', 'slag'], ['k', 'Bastrom', 'slag'], ['bas', 'Bas', 'bas'], ['gitaar', 'Gitaar', 'gitaar'], ['blaas', 'Blazers', 'blaas']], TOON = '00a0770350a7035a';
  const VOOR = [
    ['Alles op de tel', ['x.x.x.x.x.x.x.x.', '....x.......x...', 'x.......x.......', 'x...x...x...x...', 'x...x...x...x...', 'x.......x.......'], 'Bijna alle slagen vallen precies op een tel, dus niets verrast je. Schuif de gitaar één vakje op en luister wat er verandert.'],
    ['Soul', ['x.x.x.x.x.x.x.x.', '....x.......x...', 'x.....x.x.......', 'x..x..x.x...x.x.', '....x.......x...', '..............x.'], 'De gitaar valt samen met de klap en de bas danst eromheen. Zo speelde de studioband van Stax in Memphis het vaak.'],
    ['Funk', ['x.x.x.x.x.x.x.x.', '....x..x.x..x..x', 'x.x...x...x.....', 'x..x......x..x..', '..x..x.x..x..x.x', 'x.........x.....'], 'Bastrom, bas en blazers landen samen op de eerste stap. Daarna zoekt iedereen een gat.'],
    ['Zonder één', ['x.x.x.x.x.x.x.x.', '....x..x.x..x..x', '......x...x..x..', '...x......x..x..', '..x..x.x..x..x.x', '..........x...x.'], 'Dit lijkt op het voorbeeld Funk, maar op de eerste stap speelt nu alleen de hihat. Hoor je dat het lastiger wordt om te weten waar de maat begint?'],
    ['Te veel', ['xxxxxxxxxxxxxxxx', '.x.xx.xx.x.xx.xx', '.x.x..xx.xx..x.x', '.xx.xx.x.xx.xx.x', '.xx.xx.xx.xx.xx.', '.x..x.xx..x.xx.x'], 'Bijna alle gaten zijn dicht. Er gebeurt zoveel tegelijk dat je geen patroon meer herkent. Haal slagen weg tot je de spelers weer uit elkaar kunt houden.']
  ];
  let R, nu = 2, eigen = false; const ras = $('weefraster'), meet = $('p-u'), laad = i => { nu = i; eigen = false; R = VOOR[i][1].map(p => [...p].map(c => c === 'x')); };
  laad(2);
  const pat = (r, f) => R[r].map((a, i) => a ? f(i) : '.').join(''), groove = () => ({ t: 106, m: 1, d: { h: pat(0, i => i % 4 ? 'o' : 'x').replace(/o/g, 'x'), s: pat(1, i => i === 4 || i === 12 ? 'x' : 'o'), k: pat(2, () => 'x') }, bas: ['bas', 28, pat(3, i => TOON[i]), { kort: .2, g: 1.1 }], gitaar: ['tjik', 'E9', pat(4, () => 'x'), { g: 1.1 }], blaas: ['koper', 'E9', pat(5, () => 'x'), { kort: .16, g: 1.1 }] });
  /* Longuet-Higgins en Lee: gewicht per plek in de maat, 0 is het zwaarst */
  const G = Array.from({ length: 16 }, (_, i) => i === 0 ? 0 : i === 8 ? -1 : i % 4 === 0 ? -2 : i % 2 === 0 ? -3 : -4);
  const sync = rij => { const on = rij.map((a, i) => a ? i : -1).filter(i => i >= 0); let s = 0; on.forEach((n, j) => { const eind = on[(j + 1) % on.length] + (j + 1 >= on.length ? 16 : 0); let z = -9; for (let q = n + 1; q < eind; q++) z = Math.max(z, G[q % 16]); if (z > G[n]) s += z - G[n]; }); return s; };
  const maat = () => R.slice(1).reduce((s, r) => s + sync(r), 0), aantal = () => R.slice(1).flat().filter(Boolean).length;
  window.Weefmaat = { sync, G };
  const speel = () => S.lus(K.lus(groove())), aan = S.hoor('weef-hoor', 'Jouw weefsel', () => { speel(); rol(); }), straks = S.straks(() => { if (aan()) speel(); });
  ras.innerHTML = RIJ.map(([, n, k], r) => `<div class="baan" style="--k:${KLEUR[k]}"><span class="naam">${n}</span><button type="button" class="schuif" data-op="${r}" data-d="-1" aria-label="${n} één stap eerder">←</button><div class="stappen">${Array.from({ length: 16 }, (_, i) => `<button type="button" data-r="${r}" data-s="${i}" class="${i % 4 ? '' : 'tel'}" aria-label="${n}, stap ${i + 1}"></button>`).join('')}</div><button type="button" class="schuif" data-op="${r}" data-d="1" aria-label="${n} één stap later">→</button></div>`).join('');
  const vak = [...ras.querySelectorAll('[data-s]')]; let oud = -1;
  const loopt = () => { const s = aan() && !stil ? Math.floor(S.fase() * 16) : -1; if (s === oud) return; oud = s; vak.forEach(b => b.classList.toggle('nu', +b.dataset.s === s)); }, rol = loop(loopt, () => aan());
  function u() { const { c, b, h } = doek(meet); if (!b) return; const s = maat(), MAX = 60, X = v => 24 + klem(v / MAX, 0, 1) * (b - 48), Y = v => { const z = (v / MAX - .42) / .3; return h - 44 - Math.exp(-z * z / 1.6) * (h - 84); }; vlak(c, 0, 0, b, h, '#fff', 4); lijn(c, Array.from({ length: 61 }, (_, i) => [X(i), Y(i)]), '#c9b8dc', 6); lijn(c, [[X(s), Y(s)], [X(s), h - 34]], INKT, 2.5); c.fillStyle = '#ffc83d'; c.strokeStyle = INKT; c.lineWidth = 3; c.beginPath(); c.arc(X(s), Y(s), 11, 0, 7); c.fill(); c.stroke(); tekst(c, 'voorspelbaar', 14, h - 12, '#65557a'); tekst(c, 'niet meer te volgen', b - 14, h - 12, '#65557a', 'right'); tekst(c, 'zin om te bewegen', 14, 24, '#65557a'); }
  function toon() {
    vak.forEach(b => b.setAttribute('aria-pressed', R[b.dataset.r][b.dataset.s])); const een = R.slice(1).filter(r => r[0]).length, vol = Array.from({ length: 16 }, (_, i) => R.slice(1).some(r => r[i])).filter(Boolean).length, s = maat(), n = aantal();
    $('weef-tekst').textContent = eigen ? (n === 0 ? R[0].some(Boolean) ? 'Alleen de hihat speelt nog. Zet er een bastrom bij op stap één.' : 'Leeg. Begin met de bastrom op stap één.' : een === 0 ? 'Op stap één speelt niemand, de hihat niet meegerekend. Dat mag, maar dan is het lastiger om te horen waar de maat begint.' : n > 44 ? 'Er is bijna geen gat meer over. Probeer eens een speler half leeg te maken.' : s < 8 ? 'Vooral slagen op de tel. Schuif één speler een vakje op.' : s > 42 ? 'Heel veel slagen naast de tel. Hou één speler simpel, dan heeft de rest iets om tegenaan te leunen.' : 'Er vallen genoeg slagen op de tel om de maat te volgen, en genoeg ernaast om het spannend te houden.') : VOOR[nu][2];
    $('weef-cijfers').innerHTML = `<span><b>${een} van 5</b>spelers op stap één, zonder de hihat</span><span><b>${16 - vol}</b>stappen waarop hooguit de hihat speelt</span><span><b>${s}</b>punten verrassing</span>`; [...$('weef-voor').children].forEach((b, i) => b.setAttribute('aria-pressed', !eigen && i === nu)); u();
  }
  $('weef-voor').innerHTML = VOOR.map(([n], i) => `<button type="button" data-v="${i}">${n}</button>`).join('');
  $('weef-voor').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { laad(+b.dataset.v); toon(); straks(); } });
  $('weef-wis').addEventListener('click', () => { R = R.map(r => r.map(() => false)); eigen = true; toon(); straks(); });
  ras.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.op) { const r = R[b.dataset.op]; +b.dataset.d > 0 ? r.unshift(r.pop()) : r.push(r.shift()); } else R[b.dataset.r][b.dataset.s] = !R[b.dataset.r][b.dataset.s]; eigen = true; toon(); straks(); });
  addEventListener('resize', u); toon();
})();
