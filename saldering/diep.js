/* De grafieken in de ingeklapte verdieping: de bandafstand van een zonnecel en de residuele stroomvraag van het land.
   De assen en lijnen staan in ../energie/grafiek.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), teken = window.tekenGrafiek;
  const getal = (x, n = 0) => x.toLocaleString('nl-NL', { minimumFractionDigits: n, maximumFractionDigits: n }).replace('-', '−');
  const GEEL = '#f0a000', GROEN = '#1f6b40', ROOD = '#e8503a';

  /* ---- Welk deel van de zonne-energie kan een cel met deze bandafstand hooguit omzetten? Zon als gloeiend lichaam van 6.000 kelvin. ---- */
  const kT = 8.617e-5 * 6000, STAP = 0.005, fotonen = []; // aantal fotonen per energie, in willekeurige eenheden
  for (let E = STAP; E < 9; E += STAP) fotonen.push([E, E * E / (Math.exp(E / kT) - 1)]);
  const ALLES = fotonen.reduce((t, [E, n]) => t + E * n, 0);
  const deel = g => g * fotonen.reduce((t, [E, n]) => t + (E >= g ? n : 0), 0) / ALLES, teLaag = g => fotonen.reduce((t, [E, n]) => t + (E < g ? E * n : 0), 0) / ALLES;
  const kromme = Array.from({ length: 51 }, (_, i) => { const g = 0.5 + i * 0.05; return [g, deel(g)]; });
  function gat() {
    const g = Number($('gat').value), u = deel(g), weg = teLaag(g);
    $('o-gat').textContent = getal(g, 2) + ' eV';
    teken($('g-gat'), { x: [0.5, 3], y: [0, 0.5], xas: [0.5, 1, 1.5, 2, 2.5, 3].map(v => [v, getal(v, 1)]), yas: [0, 0.1, 0.2, 0.3, 0.4, 0.5].map(v => [v, getal(v * 100) + '%']), xnaam: 'bandafstand in elektronvolt', ynaam: 'hoogst haalbaar aandeel',
      lijnen: [{ pt: kromme, kleur: GEEL }], punten: [{ x: 1.12, y: deel(1.12), kleur: '#fff' }, { x: g, y: u, kleur: GEEL }] });
    $('g-gat-tekst').textContent = `Bij ${getal(g, 2)} eV gaat ${getal(weg * 100)}% van de energie verloren in fotonen die te zwak zijn, en ${getal((1 - weg - u) * 100)}% als warmte. Hooguit ${getal(u * 100)}% blijft over. ${Math.abs(g - 1.12) < 0.011 ? 'Dit is silicium.' : 'De witte stip is silicium.'}`;
  }

  /* ---- Een zonnige dag in het hele land. De dagvorm van de vraag is getekend, in gigawatt. ---- */
  const bult = (t, m, b) => Math.exp(-(((t - m) / b) ** 2));
  const vraag = t => 10.4 + 3.6 * bult(t, 9, 2.6) + 2.4 * bult(t, 13.5, 3) + 5 * bult(t, 19, 2.6), zon = t => { const s = (t - 6) / 15; return s > 0 && s < 1 ? 0.65 * Math.sin(Math.PI * s) ** 1.6 : 0; };
  function eend() {
    const gw = Number($('gw').value), rest = t => vraag(t) - gw * zon(t);
    $('o-gw').textContent = gw + ' gigawattpiek';
    teken($('g-eend'), { x: [0, 24], y: [-15, 20], xas: [0, 6, 12, 18, 24].map(v => [v, v]), yas: [-10, 0, 10, 20].map(v => [v, getal(v)]), xnaam: 'uur van de dag', ynaam: 'gigawatt',
      lijnen: [{ f: vraag, kleur: GROEN, naam: 'vraag', bij: [0.6, 13] }, { f: rest, kleur: ROOD, naam: 'na aftrek van zon', bij: [13.5, -13], kant: 'middle' }] });
    let laag = Infinity, om = 0, klim = 0; for (let t = 0; t <= 24; t += 0.25) if (rest(t) < laag) { laag = rest(t); om = t; }
    for (let t = 14; t <= 21; t += 0.25) klim = Math.max(klim, rest(t + 3) - rest(t));
    $('g-eend-tekst').textContent = `De laagste residuele vraag is ${getal(laag, 1)} gigawatt, rond ${Math.round(om)} uur. ${laag < 0 ? 'Er is dan meer zonnestroom dan verbruik: het overschot moet naar het buitenland, in opslag, of panelen gaan uit.' : 'Andere bronnen moeten dat leveren.'} In de drie steilste uren van de avond moet er ${getal(klim, 1)} gigawatt bijkomen.`;
  }

  $('gat').addEventListener('input', gat);
  $('gw').addEventListener('input', eend);
  const alles = () => { gat(); eend(); };
  addEventListener('resize', alles);
  alles();
})();
