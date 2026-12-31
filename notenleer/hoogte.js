/* Twee tonen tegelijk, zuiver tegenover gelijkzwevend, en de grafiek van ruwheid. */
(function () {
  'use strict';
  const N = window.Noten, S = window.Schrift, K = window.Klank, { $, f, getal } = S, LAAG = 220;
  const RUST = [[2, 1, 'octaaf'], [3, 2, 'kwint'], [4, 3, 'kwart'], [5, 4, 'grote terts'], [6, 5, 'kleine terts'], [5, 3, 'grote sext']], schuif = $('tweede'), el = $('p-tril'); let osc;
  const dicht = h => RUST.map(([p, q, n]) => ({ p, q, n, cent: 1200 * Math.log2(h / LAAG / (p / q)) })).sort((a, b) => Math.abs(a.cent) - Math.abs(b.cent))[0];
  function teken() {
    const h = +schuif.value, b = S.svg(el, 156), duur = b < 560 ? 0.03 : 0.055, X = t => 8 + t / duur * (b - 16), bij = dicht(h), raak = Math.abs(bij.cent) < 9; let s = '';
    const rij = (hz, y, kl) => { for (let k = 0; k / hz <= duur + 1e-9; k++) s += `<circle cx="${f(X(k / hz))}" cy="${y}" r="6.5" fill="${kl}"/>`; };
    for (let k = 0; k / LAAG <= duur; k++) { const t = k / LAAG, mis = Math.abs(t * h - Math.round(t * h)); if (mis < 0.04) s += `<path d="M${f(X(t))} 38V118" stroke="#ffd84a" stroke-width="9" stroke-linecap="round"/>`; }
    rij(h, 38, N.KLEUR[0]); rij(LAAG, 118, N.KLEUR[5]);
    s += `<text x="4" y="18" style="font-size:15px">${getal(h)} trillingen per seconde</text><text x="4" y="148" style="font-size:15px">${LAAG} trillingen per seconde</text>`; el.innerHTML = s;
    $('o-tweede').textContent = getal(h) + ' Hz'; if (osc) osc.frequency.setTargetAtTime(h, osc.context.currentTime, 0.015);
    $('tril-tekst').textContent = h === LAAG ? 'Precies dezelfde toon.' : raak ? `${bij.p} trillingen tegen ${bij.q}. ${bij.q === 1 ? 'Bij elke trilling' : 'Om de ' + bij.q + ' trillingen'} van de lage toon vallen ze gelijk. Deze afstand heet een ${bij.n}.` : Math.abs(h - LAAG) < 15 ? `Bijna gelijk. Je hoort het geluid ${getal(h - LAAG)} keer per seconde aanzwellen. Zo stem je een gitaar: draaien tot dat ophoudt.` : 'De gele strepen, waar trillingen samenvallen, staan ver uit elkaar of ontbreken. Zoek een plek met een vast, kort patroon.';
  }
  $('tril-sprong').innerHTML = RUST.slice(0, 4).reverse().map(([p, q, n]) => `<button type="button" data-h="${Math.round(LAAG * p / q)}">${n[0].toUpperCase() + n.slice(1)}</button>`).join('');
  $('tril-sprong').addEventListener('click', e => { const d = e.target.closest('[data-h]'); if (d) { schuif.value = d.dataset.h; teken(); } });
  schuif.addEventListener('input', teken); S.opnieuw(teken);
  const bron = (ctx, bus, golf, h, sterk = 0.13) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.setPeriodicWave(golf); o.frequency.value = h; g.gain.value = sterk; o.connect(g).connect(bus); o.start(); return o; };
  K.houd($('hoor-tril'), (ctx, bus, golf) => { osc = bron(ctx, bus, golf, +schuif.value); return [osc, bron(ctx, bus, golf, LAAG)]; });

  const SOORT = { terts: ['Grote terts', [5 / 4], [4]], kwint: ['Kwint', [3 / 2], [7]], drie: ['Akkoord', [5 / 4, 3 / 2], [4, 7]] }; let keus = 'terts';
  const zeg = () => { $('stem-tekst').textContent = { terts: 'Op de piano is de grote terts 14 honderdsten van een halve toon te wijd. Luister lang genoeg en je hoort hem zweven.', kwint: 'De kwint scheelt maar 2 honderdsten. Dat merkt bijna niemand.', drie: 'Een koor zonder begeleiding schuift vaak vanzelf naar de zuivere versie. Een piano kan dat niet.' }[keus]; };
  S.keuze($('stem-keus'), Object.fromEntries(Object.entries(SOORT).map(([k, v]) => [k, v[0]])), k => { K.stop(); keus = k; zeg(); }, keus); zeg();
  const klank = hs => (ctx, bus, golf) => [261.63, ...hs().map(v => 261.63 * v)].map(h => bron(ctx, bus, golf, h, 0.11));
  K.houd($('hoor-rein'), klank(() => SOORT[keus][1])); K.houd($('hoor-gelijk'), klank(() => SOORT[keus][2].map(m => 2 ** (m / 12))));

  const NAMEN = { 3: 'kleine terts', 4: 'grote terts', 5: 'kwart', 7: 'kwint', 9: 'sext', 12: 'octaaf' };
  function ruw() {
    const n = +$('boven').value, r = $('p-ruw'), b = S.svg(r, 240), X = c => 14 + c / 12.4 * (b - 28), w = []; for (let c = 0; c <= 12.4; c += 0.04) w.push([c, N.ruwheid([261.63, 261.63 * 2 ** (c / 12)], n)]);
    const top = Math.max(...w.map(p => p[1])), Y = v => 200 - v / top * 165; let s = Object.entries(NAMEN).map(([c, t], i) => `<path d="M${f(X(c))} 26V204" stroke="#d9c3cd" stroke-width="1.5"/>` + S.zeg(b < 560 ? { 3: 'kl.t.', 4: 'gr.t.', 5: 'kwart', 7: 'kwint', 9: 'sext', 12: 'oct.' }[c] : t, Math.min(X(c), b - 26), b < 560 ? 218 + (i % 2) * 17 : 218 + (c === '4' ? 17 : 0), 14)).join('');
    s += `<path d="M${w.map(([c, v]) => f(X(c)) + ' ' + f(Y(v))).join('L')}" fill="none" stroke="${N.KLEUR[0]}" stroke-width="3.5" stroke-linejoin="round"/><text x="14" y="16" style="font-size:14px">ruwer ↑</text>`; r.innerHTML = s; $('o-boven').textContent = n;
    $('ruw-tekst').textContent = n === 1 ? 'Zonder boventonen is er maar één bult, vlak na het begin. Een octaaf of kwint heeft dan niets bijzonders.' : n < 4 ? 'Er komen dalen bij het octaaf en de kwint.' : 'De dalen liggen bij de kwart, de kwint, de sext en het octaaf. Dat zijn de afstanden die in veel muziek als rustpunt dienen. Het model gaat uit van gewone boventonen; een bel of gamelan heeft andere, en dan verschuiven de dalen.';
  }
  $('boven').addEventListener('input', ruw); S.opnieuw(ruw);
})();
