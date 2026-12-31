/* Drie voorwaarden aan en uit, en de vinken van Daphne Major. */
(function () {
  'use strict';
  const { $, KLEUR, nl, pad, rond, vak, woord, maat, bij, beest, grafiek, f1, T, omrand } = window.Teken, M = window.Model;
  const aan = { verschil: true, erfelijk: true, selectie: true }, G = 100, heet = { warmte: .95, grond: .5, jagers: .5 }; let oud = null, lijn = null, staal = [];
  function draai() {
    oud = lijn; let pop = M.begin();
    if (!aan.verschil) { pop = M.begin(); const d = pop[0].dna; for (let k = 0; k < d.length; k++) d[k] = (k >> 1) % 2; pop.forEach(p => p.dna.set(d)); pop.forEach(p => { p.z.oren = Math.min(1, Math.max(0, .5 + (p.z.oren - .5) * .33)); }); }
    const bron = pop.map(d => ({ dna: d.dna })), o = { ...heet }; lijn = [[0, M.gemiddeld(pop).oren]];
    // hier telt alleen de oorgrootte: de vacht staat uit door haar ideaal gelijk te houden aan wat er is
    for (let g = 1; g <= G; g++) { const w = pop.map(d => .96 * Math.exp(-1.6 * (d.z.oren - o.warmte) ** 2)), gem = w.reduce((a, b) => a + b, 0) / w.length; pop.forEach((d, i) => { d.leeft = Math.random() < (aan.selectie ? w[i] : gem); }); pop = M.voortplant(pop, { erfelijk: aan.erfelijk, bron, mutatie: aan.verschil ? .001 : 0 }); if (!pop.length) break; lijn.push([g, M.gemiddeld(pop).oren]); }
    staal = pop.slice(0, 8);
  }
  function teken() {
    grafiek($('drie-svg'), { h: 270, x: [0, G], y: [.3, 1], links: 62, rechts: 80, tx: [0, 25, 50, 75, 100].map(v => [v, v]), ty: [[.3, 'klein'], [1, 'groot']], onder: 'generatie', boven: 'Gemiddelde oorgrootte',
      reeksen: [{ punten: [[0, .95], [G, .95]], kleur: KLEUR.oren, dik: 2, streep: true, vaag: .7 }, ...(oud ? [{ punten: oud, kleur: '#b9aca6', dik: 3, naam: 'vorige' }] : []), { punten: lijn, kleur: KLEUR.oren, naam: 'nu', dik: 4 }] });
    const svg = $('drie-staal'), b = maat(svg, 130), n = b < 560 ? 4 : 8; if (b) svg.innerHTML = staal.slice(0, n).map((d, i) => beest(b / n * (i + .5) - 4, 118, Math.min(.95, b / n / 105), { kleur: .35, vacht: .25, poten: .5, oren: d.z.oren })).join('');
    const uit = Object.keys(aan).filter(k => !aan[k]), ver = lijn[lijn.length - 1][1];
    $('drie-tekst').innerHTML = !uit.length ? `<b>Het gemiddelde stijgt</b>, van ${nl(100 * lijn[0][1])} naar ${nl(100 * ver)} op een schaal van 100. Geen enkel dier kreeg tijdens zijn leven grotere oren.` :
      uit.length > 1 ? '<b>Er gebeurt niets blijvends.</b> Eén ontbrekende voorwaarde is al genoeg om de verandering te stoppen.' :
      { verschil: '<b>Vlak.</b> Alle dieren hebben hetzelfde DNA. De hitte eist nog steeds slachtoffers, maar er valt niets te kiezen.', erfelijk: '<b>Vlak.</b> Dieren met grote oren overleven vaker, maar hun jongen lijken niet op hen. Elke generatie begint opnieuw.', selectie: '<b>Geen richting.</b> Elk dier heeft evenveel kans. De lijn zwerft een beetje, door toeval.' }[uit[0]];
  }
  Object.keys(aan).forEach(k => $('v-' + k).addEventListener('click', () => { aan[k] = !aan[k]; $('v-' + k).setAttribute('aria-pressed', aan[k]); draai(); teken(); }));
  $('drie-weer').addEventListener('click', () => { draai(); teken(); });
  draai(); bij(teken);

  // de vinken: gemeten in 1976, 1977 en 1978
  function vinken() {
    const svg = $('vink-svg'), b = maat(svg, 210); if (!b) return; const S = $('v-s').value / 100, h = $('v-h').value / 100, R = h * S, L = 24, W = b - 48, X = v => L + (v - 9.1) / .95 * W, smal = b < 520;
    $('o-v-s').textContent = nl(S, 2) + ' mm'; $('o-v-h').textContent = nl(h, 2);
    const punt = (v, y, kl, t, e) => `<path d="M${f1(X(v))} 100V${y < 100 ? y - 12 : y + 4}" stroke="${T}" stroke-width="1.5"/>` + rond(X(v), 100, 9, kl, `stroke="${T}" stroke-width="2"`) + woord(X(v) + (e ? 6 : -6), y, t, 14.5, `text-anchor="${e ? 'start' : 'end'}"`);
    svg.innerHTML = `<path d="M${L} 100H${b - L}" stroke="${T}" stroke-width="2"/>` + [9.2, 9.4, 9.6, 9.8, 10].map(v => `<path d="M${f1(X(v))} 95v10" stroke="${T}"/>` + woord(X(v), 200, nl(v, 1), 14, 'text-anchor="middle"')).join('') + punt(9.31, 60, '#fff', smal ? 'vóór: 9,31' : 'vóór de droogte: 9,31', 1) + punt(9.31 + S, 30, '#8a5426', `overlevers: ${nl(9.31 + S, 2)}`, S < .3) + punt(9.7, 172, '#1d8a4c', smal ? 'gemeten: 9,70' : 'jongen, gemeten: 9,70') + punt(9.31 + R, 146, '#ffcf4a', `voorspeld: ${nl(9.31 + R, 2)}`, X(9.31 + R) < b - 130);
    $('vink-tekst').textContent = `De jongen schuiven ${nl(h, 2)} × ${nl(S, 2)} = ${nl(R, 2)} mm op.`;
  }
  ['v-s', 'v-h'].forEach(i => $(i).addEventListener('input', vinken)); bij(vinken);
})();
