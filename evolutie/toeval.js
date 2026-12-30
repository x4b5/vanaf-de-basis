/* Toeval: een variant die niets uitmaakt, in twaalf groepen naast elkaar. */
(function () {
  'use strict';
  const { $, nl, bij, grafiek } = window.Teken, M = window.Model, G = 100, KL = ['#2470c8', '#d93d7c', '#1d8a4c', '#e07a12', '#7a4fc4', '#138a94'];
  let groepen = [];
  const n = () => Math.round(5 * Math.pow(400, $('t-n').value / 100));
  const net = v => v < 20 ? v : v < 200 ? Math.round(v / 5) * 5 : Math.round(v / 50) * 50;
  function draai() { const m = net(n()); groepen = Array.from({ length: 12 }, () => M.drift(m, .5, G)); $('o-t-n').textContent = nl(m) + ' dieren'; }
  function teken() {
    grafiek($('t-svg'), { h: 300, x: [0, G], y: [0, 1], links: 48, rechts: 16, tx: [0, 25, 50, 75, 100].map(v => [v, v]), ty: [[0, '0%'], [.5, '50%'], [1, '100%']], onder: 'generatie', boven: 'Aandeel van de variant', reeksen: groepen.map((g, i) => ({ punten: g.map((p, j) => [j, p]), kleur: KL[i % 6], dik: 2.5 })) });
    const e = groepen.map(g => g[G]), weg = e.filter(p => p === 0).length, al = e.filter(p => p === 1).length;
    $('t-tekst').innerHTML = weg + al === 0 ? '<b>Na honderd generaties hebben alle twaalf groepen nog beide varianten.</b> In een grote groep middelt het toeval uit.' : `<b>In ${nl(weg)} van de twaalf groepen is de variant verdwenen, in ${nl(al)} heeft iedereen hem.</b> Niets eraan was beter of slechter.`;
  }
  $('t-n').addEventListener('input', () => { draai(); teken(); }); $('t-weer').addEventListener('click', () => { draai(); teken(); });
  draai(); bij(teken);
})();
