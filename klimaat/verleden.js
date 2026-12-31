/* Wie warmt de aarde op? Het model tegen de metingen, en waar de warmte en de CO₂ blijven. */
(function () {
  'use strict';
  const { $, T, nl, graad, pad, vak, woord, maat, bij, op, w, warm, f1 } = window.Teken, K = window.Klimaat, G = K.GEMETEN;
  const SOORT = [
    { id: 'zon', naam: 'De zon', bij: 'schommelt nauwelijks', kleur: '#e0a400' }, { id: 'vulkaan', naam: 'Vulkanen', bij: 'koelen een paar jaar', kleur: '#7a55b5' },
    { id: 'co2', naam: 'CO₂', bij: 'uit kolen, olie, gas, ontbossing', kleur: '#d6322b' }, { id: 'gassen', naam: 'Andere gassen', bij: 'vooral methaan, lachgas, ozon', kleur: '#e8772e' },
    { id: 'aerosol', naam: 'Stof in de lucht', bij: 'en ontbost land: kaatsen zonlicht terug', kleur: '#5f7d92' }];
  const aan = { zon: 1, vulkaan: 1 };
  $('oorzaken').innerHTML = SOORT.map(s => `<button type="button" data-id="${s.id}" style="--k:${s.kleur}" aria-pressed="${!!aan[s.id]}"><i></i><span>${s.naam}<br><small>${s.bij}</small></span><small></small></button>`).join('');
  $('oorzaken').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; aan[k.dataset.id] = aan[k.dataset.id] ? 0 : 1; k.setAttribute('aria-pressed', !!aan[k.dataset.id]); dader(); });
  const vol = K.verleden(K.ALLES);
  const fout = r => Math.sqrt(K.gem(r.map((t, i) => (t - G[i]) ** 2)));
  function dader() {
    const r = K.verleden(aan), n = SOORT.filter(s => aan[s.id]).map(s => s.id), eind = r.T[r.T.length - 1], mens = n.filter(i => i !== 'zon' && i !== 'vulkaan').length;
    [...$('oorzaken').children].forEach(k => { const los = K.verleden({ [k.dataset.id]: 1 }).T[G.length - 1]; k.lastElementChild.textContent = (los >= .05 ? '+' : '') + nl(Math.abs(los) < .005 ? 0 : los, 1) + '°'; });
    $('dader-tekst').textContent = !n.length ? 'Zonder oorzaken blijft het model op nul. Zet er een aan.' : n.length === 5 ? `Alle oorzaken samen geven in 2025 ${graad(eind, 1)} opwarming. De lijn volgt de metingen, op de grillen van losse jaren na. Die komen vooral van El Niño, en die zit niet in dit model.` : !mens ? `Met alleen natuurlijke oorzaken komt het model in 2025 op ${graad(eind, 1)}. De dalen na grote uitbarstingen kloppen, de opwarming ontbreekt.` : `Dit model komt in 2025 op ${graad(eind, 1)}. ` + (eind > 1.65 ? 'Dat is te warm. Er mist iets dat koelt.' : eind < 1.1 ? 'Dat is te koud. Er mist iets dat opwarmt.' : 'Het einde klopt aardig, maar kijk ook naar het verloop ervoor.');
    const jr = i => 1850 + i, pt = r.T.map((t, i) => [jr(i), t]);
    window.tekenGrafiek($('dader-svg'), { x: [1850, 2027], y: [-.8, 2.2], xas: [1850, 1900, 1950, 2000].map(v => [v, v]), yas: [-.5, 0, .5, 1, 1.5, 2].map(v => [v, nl(v, 1)]), xnaam: '', ynaam: 'graden boven 1850–1900',
      lijnen: [{ pt: G.map((t, i) => [jr(i), t]), kleur: '#a9bcc8', naam: 'gemeten', bij: [1853, .42] }, { pt, kleur: '#d6322b', naam: 'model', bij: [1853, .66] }] });
    $('dader-svg').querySelectorAll('.lijn')[0].style.strokeWidth = 5;
  }
  bij(dader);

  /* ---- Honderd hokjes: waar blijft het? (Global Carbon Budget 2026; IPCC AR6 via Forster e.a. 2026) ---- */
  const DEEL = { warmte: { d: [[91, 'oceaan', '#1f6fae'], [5, 'land', '#7a9c5c'], [3, 'smeltend ijs', '#a9d6ec'], [1, 'lucht', '#e0402f']] }, co2: { d: [[48, 'blijft in de lucht', '#e0402f'], [27, 'oceaan', '#1f6fae'], [22, 'land en planten', '#7a9c5c'], [3, 'onzekerheid in de metingen', '#c9d3d9']] } };
  Object.keys(DEEL).forEach(k => bij(() => {
    const svg = $('deel-' + k), b = maat(svg, b => { const n = b < 420 ? 20 : 25; return 100 / n * Math.floor(b / n) + 34 + Math.ceil(DEEL[k].d.length / 2) * 28; }); if (!b) return;
    const n = b < 420 ? 20 : 25, m = Math.floor(b / n), rijen = 100 / n; let s = '', i = 0;
    // per kolom vullen, zodat elke soort één blok is
    DEEL[k].d.forEach(([a, , kl]) => { for (let q = 0; q < a; q++, i++) s += vak(Math.floor(i / rijen) * m + 1.5, i % rijen * m + 1.5, m - 3, m - 3, kl, 0, 3); });
    DEEL[k].d.forEach(([a, t, kl], j) => { const x = j % 2 * b / 2, y = rijen * m + 26 + Math.floor(j / 2) * 28; s += vak(x + 2, y - 13, 16, 16, kl, 0, 3) + woord(x + 26, y, `${a} ${t === 'onzekerheid in de metingen' ? 'rest' : t}`, 15); });
    svg.innerHTML = s;
  }));

  /* ---- Verdieping: het tweelagenmodel met zelfgekozen gevoeligheid ---- */
  op(['ecs', 'pin'], () => {
    const ecs = w('ecs'), pin = w('pin'), h = K.verleden(K.ALLES, ecs);
    $('o-ecs').textContent = graad(ecs); $('o-pin').textContent = nl(pin, 1) + ' W/m²';
    const F = Array.from({ length: 12 }, (_, i) => i === 1 ? -pin : i === 2 ? -pin * .45 : i === 3 ? -pin * .14 : 0), v = K.tweeLagen(F, ecs).T;
    window.tekenGrafiek($('g-ecs'), { x: [1850, 2027], y: [-.8, 2.4], xas: [1850, 1900, 1950, 2000].map(q => [q, q]), yas: [-.5, 0, .5, 1, 1.5, 2].map(q => [q, nl(q, 1)]), xnaam: '', ynaam: 'graden boven 1850–1900',
      lijnen: [{ pt: G.map((t, i) => [1850 + i, t]), kleur: '#a9bcc8', naam: 'gemeten', bij: [1853, .5] }, { pt: h.T.map((t, i) => [1850 + i, t]), kleur: '#d6322b', naam: 'model', bij: [1853, .78] }] });
    window.tekenGrafiek($('g-pin'), { x: [0, 11], y: [-1, .2], xas: [0, 2, 4, 6, 8, 10].map(q => [q, q]), yas: [-1, -.75, -.5, -.25, 0].map(q => [q, nl(q, 2)]), xnaam: 'jaren', ynaam: 'afkoeling na één uitbarsting', lijnen: [{ pt: v.map((t, i) => [i, t]), kleur: '#7a55b5' }] });
    $('ecs-uit').textContent = `Gevoeligheid ${graad(ecs)}: het model komt in 2025 op ${graad(h.T[175], 2)}, met een onbalans van ${nl(h.eind[2], 2)} W/m². Gemiddelde fout per jaar: ${nl(fout(h.T), 2)} graden. De uitbarsting koelt op zijn diepst ${graad(-Math.min(...v), 2)}.`;
  });
})();
