/* Lijsten: oneindig veel bussen op een rij krijgen, paren maken, en alle breuken nummeren. */
(function () {
  'use strict';
  const { K, $, f1, getal, pad, streep, rond, vak, tekst, doek, keuze, tik, opnieuw } = window.T, M = window.Model;

  /* ---- bussen zonder einde: in welke volgorde stappen ze uit? ---- */
  const NAAM = { bus: 'Eerst bus 1 helemaal, dan bus 2', stoel: 'Eerst van elke bus stoel 1', schuin: 'Schuin heen, steeds een baan verder', hoek: 'Steeds een groter vierkant' };
  let orde = 'bus', doel = [3, 4];
  function bussen() {
    const el = $('p-bussen'), smal = el.clientWidth < 560, S = smal ? 6 : 10, B = 6, w0 = el.clientWidth, links = smal ? 56 : 74, c = (w0 - links - 26) / S, r = Math.min(26, c * 0.42), rij = Math.min(62, Math.max(48, c)), h = 34 + B * rij + 26, w = doek(el, h);
    const X = s => links + (s - 0.5) * c, Y = b => 34 + (b - 0.5) * rij, f = M.VOLGORDE[orde]; let s = '';
    s += tekst(X(1), 18, 'stoel 1', { maat: 14.5 }); for (let i = 2; i <= S; i++) s += tekst(X(i), 18, i, { maat: 14.5 });
    for (let b = 1; b <= B; b++) s += vak(links - 6, Y(b) - r - 5, w, 2 * r + 10, K.bleek, 14) + tekst(links - 14, Y(b) + 5, `bus ${b}`, { aan: 'end', maat: smal ? 14 : 15.5, vet: 600 });
    s += tekst(links - 14, h - 6, '⋮', { aan: 'end', maat: 20 }) + tekst(w - 10, Y(1) + 5, '…', { maat: 18 });
    const pt = []; for (let b = 1; b <= B; b++) for (let i = 1; i <= S; i++) if (f(b, i) < Infinity) pt.push([f(b, i), X(i), Y(b)]); pt.sort((a, b) => a[0] - b[0]);
    let d = '', vorig = -9; pt.forEach(([n, x, y]) => { d += `${n === vorig + 1 ? 'L' : 'M'}${f1(x)} ${f1(y)}`; vorig = n; });
    s += pad(d, 'none', 5, K.deur);
    for (let b = 1; b <= B; b++) for (let i = 1; i <= S; i++) { const n = f(b, i), ja = n < Infinity, uit = doel[0] === b && doel[1] === i; s += `<g class="tik" data-plek="${b},${i}" tabindex="${uit ? 0 : -1}" role="button" aria-label="Bus ${b}, stoel ${i}${ja ? `, nummer ${n}` : ', nooit aan de beurt'}">` + rond(X(i), Y(b), r, ja ? K.goud : K.wit, uit ? 5 : 2, uit ? K.paars : ja ? K.inkt : K.grijs) + (ja ? tekst(X(i), Y(b) + 6, n, { maat: n > 99 ? 14.5 : 16.5, vet: 600 }) : '') + '</g>'; }
    el.innerHTML = s;
    const n = f(...doel), wie = `De reiziger uit bus ${doel[0]}, stoel ${doel[1]}`;
    $('bussen-tekst').textContent = n < Infinity ? `${wie} krijgt kamer ${n}. ${orde === 'schuin' || orde === 'hoek' ? 'In deze volgorde komt iedereen aan de beurt, ook de reizigers die niet meer op de tekening passen.' : `Maar ${orde === 'bus' ? 'bus 1 raakt nooit leeg, dus bus 2' : 'er is altijd een volgende bus, dus stoel 2'} komt niet aan de beurt.`}`
      : `${wie} is nooit aan de beurt. ${orde === 'bus' ? 'Bus 1 raakt niet leeg, dus aan bus 2 begin je niet.' : 'Er is altijd nog een bus, dus aan stoel 2 begin je niet.'}`;
  }
  tik($('p-bussen'), 'plek', v => { doel = v.split(',').map(Number); bussen(); });
  $('p-bussen').addEventListener('keydown', e => { const p = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (!p) return; const n = $('p-bussen').querySelector(`[data-plek="${doel[0] + p[0]},${doel[1] + p[1]}"]`); if (!n) return; e.preventDefault(); doel = [doel[0] + p[0], doel[1] + p[1]]; bussen(); $('p-bussen').querySelector(`[data-plek="${doel.join(',')}"]`).focus(); });
  keuze($('orde'), NAAM, 'bus', k => { orde = k; bussen(); }); addEventListener('resize', bussen);

  /* ---- paren: op hun eigen plek, of naast elkaar gelegd ---- */
  const WAT = { even: 'Even getallen', kwadraat: 'Kwadraten', honderd: 'Honderdtallen', heel: 'Alle hele getallen, ook onder nul' };
  const MEER = { even: 'even getallen', kwadraat: 'kwadraten', honderd: 'honderdtallen' };
  let wat = 'even', paar = false;
  function paren() {
    const el = $('p-paren'), smal = el.clientWidth < 560, n = smal ? 8 : 16, h = 190, w = doek(el, h), c = w / (n + 0.5), X = i => (i - 0.5) * c, r = Math.min(20, c * 0.44), R = M.REEKS[wat]; let s = '';
    const y1 = 44, y2 = 146, blok = (x, y, t, k) => vak(x - r, y - r, 2 * r, 2 * r, k, k === K.goud ? 3 : r) + tekst(x, y + 5.5, t, { maat: String(t).length > 3 ? 14.5 * Math.min(1, r / 18) : 15.5, vet: 600, kleur: k === K.rood ? '#fff' : '' });
    if (paar) { for (let i = 1; i <= n; i++) s += streep(X(i), y1, X(i), y2, 4, K.deur) + blok(X(i), y1, i, K.rood) + blok(X(i), y2, String(R.f(i)).replace('-', '−'), K.goud); }
    else if (wat === 'heel') { const m = Math.floor(n / 2); for (let i = 1; i <= n; i++) { const v = i - m; if (v > 0) s += streep(X(i), y1, X(i), y2, 4, K.deur) + blok(X(i), y1, v, K.rood); s += blok(X(i), y2, String(v).replace('-', '−'), K.goud); } }
    else { const stap = wat === 'honderd' ? 50 : 1; for (let i = 1; i <= n; i++) { const v = i * stap; let in_ = false; for (let k = 1; k <= 40; k++) if (R.f(k) === v) in_ = true; s += (in_ ? streep(X(i), y1, X(i), y2, 4, K.deur) + blok(X(i), y2, v, K.goud) : vak(X(i) - r, y2 - r, 2 * r, 2 * r, 'none', 3, 2, K.grijs, 'stroke-dasharray="3 5"')) + blok(X(i), y1, v, K.rood); } }
    el.innerHTML = s;
    const N = Math.pow(10, +$('ver').value); $('o-ver').textContent = getal(N);
    $('paren-tekst').textContent = paar ? `Zo blijft er niets over. Zelfs getal ${getal(N)} heeft een eigen partner: ${getal(R.f(N))}. Dat geldt bij elk getal dat je noemt, dus zijn er evenveel van.`
      : wat === 'heel' ? `Tussen −${getal(N)} en ${getal(N)} liggen ${getal(R.tot(N))} hele getallen, en maar ${getal(N)} daarvan zijn telgetallen. Zo bekeken zijn er onder en boven nul samen ruim twee keer zoveel.`
      : `Tot en met ${getal(N)} tel je ${getal(R.tot(N))} ${MEER[wat]}. Dat is ${(R.tot(N) / N * 100).toLocaleString('nl-NL', { maximumSignificantDigits: 2 })} procent. Zo bekeken zijn er veel minder van.`;
  }
  $('ver').addEventListener('input', paren);
  keuze($('leg'), { plek: 'Laat ze op hun plek', paar: 'Leg ze in paren' }, 'plek', k => { paar = k === 'paar'; if ($('p-paren').innerHTML) paren(); });
  keuze($('wat'), WAT, 'even', k => { wat = k; paren(); }); addEventListener('resize', paren);

  /* ---- alle breuken op een rij ---- */
  const br = (t, n) => `${t}/${n}`;
  function breuk() {
    const t = +$('teller').value, n = +$('noemer').value, g = M.ggd(t, n), a = t / g, b = n / g, plek = M.plekBreuk(t, n); $('o-teller').textContent = t; $('o-noemer').textContent = n;
    const el = $('p-breuk'), w0 = el.clientWidth, per = w0 < 560 ? 5 : 9, begin = Math.max(1, plek - Math.floor(per / 2)), h = 118; doek(el, h); const c = w0 / per, L = M.breuken(begin + per); let s = streep(0, 52, w0, 52, 4, K.deur);
    for (let i = 0; i < per; i++) { const p = begin + i, [x, y] = L[p - 1], uit = p === plek, m = Math.min(c * 0.86, 84); s += vak(i * c + c / 2 - m / 2, 24, m, 56, uit ? K.goud : K.bleek, 4, uit ? 4 : 2, uit ? K.inkt : K.deur) + tekst(i * c + c / 2, 59, br(x, y), { vet: 600, maat: x > 9 && y > 9 ? 17 : 20 }) + tekst(i * c + c / 2, 106, p, { maat: 15.5 }); }
    el.innerHTML = s;
    $('breuk-tekst').textContent = `${g > 1 ? `${br(t, n)} is hetzelfde als ${br(a, b)}. Dubbele slaan we over. ` : ''}De breuk ${br(a, b)} staat op plek ${getal(plek)} van de lijst.`;
  }
  ['teller', 'noemer'].forEach(i => $(i).addEventListener('input', breuk)); opnieuw(breuk);
})();
