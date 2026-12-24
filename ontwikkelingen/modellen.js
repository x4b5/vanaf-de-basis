/* De rekenmodellen in de verdieping van elk pand. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { model, grafiek, komma, zet } = window.Diep, reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const K = window.Teken.KLEUR, ROOD = '#d9381b', GEEL = '#ffe27a', log = (a, b, n = 60) => reeks(n + 1, i => a * (b / a) ** (i / n));

  /* METR, Time Horizon 1.1: taaklengte in minuten bij 50% en 80% slaagkans */
  const HORIZON = [[60.4, 12.09], [203, 38.31], [293, 49.43], [718.8, 69.87]];
  const tijd = m => m < 1 ? komma(m * 60, 0) + ' seconden' : m < 90 ? komma(m, m < 10 ? 1 : 0) + ' minuten' : komma(m / 60) + ' uur';
  model('g-horizon', ['horizon-model', 'horizon-p'], (v, svg) => {
    const [t50, t80] = HORIZON[v['horizon-model']], b = Math.log(4) / Math.log(t50 / t80), p = t => 100 / (1 + (t / t50) ** b), q = v['horizon-p'] / 100, t = t50 * ((1 - q) / q) ** (1 / b);
    grafiek(svg, { x: [.1, 10000], y: [0, 100], logx: true, titel: 'slaagkans in procent', xas: [[.1, '6 s'], [1, '1 min'], [10, '10 min'], [60, '1 uur'], [480, '8 uur'], [10000, '1 maand']], yas: [[0, '0'], [50, '50'], [80, '80'], [100, '100']], lijnen: [{ p: log(.1, 10000).map(t => [t, p(t)]), kleur: K.ai, vlak: true }], punten: [{ x: t50, y: 50, kleur: '#ffffff', r: 5 }, { x: t80, y: 80, kleur: '#ffffff', r: 5 }, { x: t, y: q * 100, kleur: GEEL }] });
    zet('o-horizon-p', v['horizon-p'] + '%'); zet('t-horizon', `Bij ${v['horizon-p']}% slaagkans ligt de grens rond ${tijd(t)} mensenwerk. Bij 50% is dat ${tijd(t50)}.`);
  });

  model('g-gelijk', ['gelijk-n', 'gelijk-p'], ({ 'gelijk-n': n, 'gelijk-p': p }, svg) => {
    const g = m => Math.min(100, 100 * (p / 100 + 2.33 * Math.sqrt(p / 100 * (1 - p / 100) / m)));
    grafiek(svg, { x: [1, 100], y: [0, 100], titel: 'laadt tegelijk, in procent', xas: [[1, '1'], [20, '20'], [50, '50'], [100, '100 palen']], yas: [[0, '0'], [50, '50'], [100, '100']], lijnen: [{ p: reeks(100, i => [i + 1, g(i + 1)]), kleur: K.stroom, vlak: true }], punten: [{ x: 10, y: 71, kleur: '#2f86e8', r: 5 }, { x: 20, y: 56, kleur: '#2f86e8', r: 5 }, { x: n, y: g(n), kleur: GEEL }] });
    zet('o-gelijk-n', n); zet('o-gelijk-p', p + '%'); zet('t-gelijk', `Reken op ${komma(g(n), 0)}% tegelijk. Dat is ${komma(g(n) / 100 * n * 11, 0)} kW voor ${n} ${n === 1 ? 'paal' : 'palen'}, of ${komma(g(n) * .11)} kW per paal.`);
  });

  model('g-opslag', ['opslag-i', 'opslag-n'], ({ 'opslag-i': I, 'opslag-n': n }, svg) => {
    const k = m => I / m / .9 * 100, c = k(n);
    grafiek(svg, { x: [500, 10000], y: [0, 60], titel: 'cent per bewaarde kWh', xas: [[500, '500'], [4000, '4.000'], [10000, '10.000 keer']], yas: [[0, '0'], [27, '27'], [60, '60']], lijnen: [{ p: [[500, 27], [10000, 27]], kleur: ROOD, dik: 2.5, streep: true }, { p: reeks(96, i => [500 + i * 100, k(500 + i * 100)]), kleur: K.batterijen }], punten: c <= 60 ? [{ x: n, y: c, kleur: GEEL }] : [] });
    zet('o-opslag-i', '€ ' + I); zet('o-opslag-n', n.toLocaleString('nl-NL'));
    zet('t-opslag', `${komma(c)} cent per bewaarde kilowattuur. Na het einde van salderen scheelt zelf gebruiken in plaats van terugleveren ongeveer 27 cent (rode lijn), dus dit ${c < 27 ? 'verdient zich terug' : 'verdient zich niet terug'}.`);
  });

  model('g-spiegel', ['spiegel-t', 'spiegel-s'], ({ 'spiegel-t': T, 'spiegel-s': s }, svg) => {
    const C = d => reeks(s, i => i * 7).filter(q => q <= d).reduce((a, q) => a + 2 ** (-(d - q) / T), 0), p = [], R = 1 / (1 - 2 ** (-7 / T));
    for (let d = 0; d <= 168; d += .5) { if (d % 7 === 0 && d / 7 < s) p.push([d / 7, C(d) - 1]); p.push([d / 7, C(d)]); }
    const rest = C((s - 1) * 7 + 35) / C((s - 1) * 7) * 100;
    grafiek(svg, { x: [0, 24], y: [0, Math.max(2.4, R * 1.12)], titel: 'aantal doses in het lichaam', xas: [[0, 'start'], [8, 'week 8'], [16, 'week 16'], [24, 'week 24']], yas: reeks(Math.floor(Math.max(2.4, R * 1.12)) + 1, i => [i, String(i)]), lijnen: [{ p, kleur: K.afslanken, dik: 3, vlak: true }] });
    zet('o-spiegel-t', komma(T, T % 1 ? 1 : 0)); zet('o-spiegel-s', s); zet('t-spiegel', `In evenwicht is de piek ${komma(R)} keer één dosis. Vijf weken na de laatste dosis is er nog ${rest < .1 ? 'minder dan 0,1' : komma(rest, rest < 10 ? 1 : 0)}% over.`);
  });

  model('g-warmte', ['warmte'], ({ warmte }, svg) => {
    const T = 10 ** warmte, X = t => 5e9 * 6.62607e-34 / 1.380649e-23 / t, n = t => 1 / Math.expm1(X(t)), y = Math.max(1e-6, n(T)), kelvin = T < .1 ? komma(T * 1000, 0) + ' millikelvin' : komma(T, T < 10 ? 2 : 0) + ' kelvin';
    grafiek(svg, { h: 280, x: [.005, 320], y: [1e-6, 3000], logx: true, logy: true, links: 74, titel: 'storende fotonen, gemiddeld', xas: [[.02, 'chip'], [.24, '0,24 K'], [4, '4 K'], [293, 'kamer']], yas: [[1e-6, '0,000001'], [1e-3, '0,001'], [1, '1'], [1000, '1.000']], lijnen: [{ p: log(.017, 320).map(t => [t, n(t)]), kleur: K.quantum }], punten: [{ x: T, y, kleur: GEEL }] });
    const g = n(T); zet('o-warmte', kelvin); zet('t-warmte', g > 1 ? `Gemiddeld ${komma(g, g < 10 ? 1 : 0)} storende fotonen. Een qubit is hier onbruikbaar.` : g > .01 ? `Gemiddeld ${komma(g, 2)} foton. Te veel storing voor lange berekeningen.` : `Gemiddeld minder dan één foton op de ${g < 1e-6 ? 'miljoen' : Math.round(1 / g).toLocaleString('nl-NL')} metingen. Koud genoeg: andere storingen zijn nu belangrijker.`);
  });

  model('g-brier', ['brier-q', 'brier-p'], (v, svg) => {
    const q = v['brier-q'] / 100, p = v['brier-p'] / 100, E = a => (a - q) ** 2 + q * (1 - q);
    grafiek(svg, { x: [0, 100], y: [0, 1], titel: 'verwachte score bij elke genoemde kans', xas: [[0, '0%'], [50, '50%'], [100, '100%']], yas: [[0, '0'], [.5, '0,5'], [1, '1']], lijnen: [{ p: [[0, q * (1 - q)], [100, q * (1 - q)]], kleur: ROOD, dik: 2.5, streep: true }, { p: reeks(51, i => [i * 2, E(i / 50)]), kleur: K.kiosk }], punten: [{ x: p * 100, y: E(p), kleur: GEEL }] });
    zet('o-brier-q', v['brier-q'] + '%'); zet('o-brier-p', v['brier-p'] + '%'); zet('t-brier', `Verwachte score ${komma(E(p), 3)}. Daarvan is ${komma(q * (1 - q), 3)} toeval (rode lijn) en ${komma((p - q) ** 2, 3)} de eigen fout.`);
  });

  /* gegevens tonen met vingerafdrukken; crypto.subtle rekent de echte SHA-256 uit */
  const VELD = [['Achternaam', 'De Vries'], ['Geboortedatum', '14-03-1988'], ['Ouder dan 18', 'ja'], ['Nationaliteit', 'Nederlandse']], toon = new Set([2]);
  const zouten = VELD.map(() => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join(''));
  const hash = async t => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))), b => b.toString(16).padStart(2, '0')).join('');
  let ronde = 0;
  /* alle datums van 1930 tot en met 2029 proberen */
  async function raad(doel) {
    const d = new Date(Date.UTC(1930, 0, 1)); let n = 0;
    while (d.getUTCFullYear() < 2030) {
      const blok = []; for (let i = 0; i < 500; i++) { blok.push([d.getUTCDate(), d.getUTCMonth() + 1].map(q => String(q).padStart(2, '0')).join('-') + '-' + d.getUTCFullYear()); d.setUTCDate(d.getUTCDate() + 1); }
      const h = await Promise.all(blok.map(t => hash('Geboortedatum|' + t))), k = h.indexOf(doel); if (k >= 0) return [blok[k], n + k + 1]; n += 500;
    }
    return ['', n];
  }
  async function tekenHash() {
    if (!window.crypto?.subtle) return zet('t-hash', 'Je browser kan hier geen vingerafdrukken berekenen.');
    const r = ++ronde, zout = $('zout').checked, H = await Promise.all(VELD.map(([n, w], i) => hash((zout ? zouten[i] + '|' : '') + n + '|' + w))); if (r !== ronde) return;
    const teken = geraden => VELD.forEach(([n, w], i) => { const l = $('hashes').children[i], aan = toon.has(i), g = geraden && i === 1; l.className = aan ? 'toon' : g ? 'geraden' : ''; l.querySelector('span').textContent = aan ? `${n}: ${w}` : g ? `Geraden: ${geraden}` : 'onleesbaar voor de winkel'; l.querySelector('code').textContent = H[i].slice(0, 10) + '…' + (aan && zout ? ' zout ' + zouten[i].slice(0, 6) + '…' : ''); });
    teken(''); zet('t-hash', toon.size ? `De winkel leest ${toon.size} van de 4 regels en kan ${toon.size === 1 ? 'die' : 'ze'} controleren.` : 'De winkel ziet alleen vingerafdrukken.');
    if (!zout && !toon.has(1)) { const t0 = performance.now(), [d, n] = await raad(H[1]); if (r !== ronde) return; teken(d); zet('t-hash', `Zonder zout: de geboortedatum is geraden na ${n.toLocaleString('nl-NL')} pogingen, in ${komma((performance.now() - t0) / 1000)} seconden.`); }
  }
  VELD.forEach(([n], i) => { const l = document.createElement('label'); l.innerHTML = `<input type="checkbox" aria-label="${n} tonen"${toon.has(i) ? ' checked' : ''}><span></span><code></code>`; l.firstChild.addEventListener('input', e => { if (e.target.checked) toon.add(i); else toon.delete(i); tekenHash(); }); $('hashes').append(l); });
  $('zout').addEventListener('input', tekenHash); tekenHash();
})();
