/* Een klap die wordt doorgegeven, tot iemand hem houdt. */
(function () {
  'use strict';
  const { LICHT, LOOD, INKT, BLEEK, ROOD, WIT, tekst, lijn, rond, figuur, vak, zet, klik, raak, $ } = T;
  const M = ['directeur', 'chef', 'Els', 'zoon', 'zusje', 'hond'], D = ['De directeur scheldt de chef uit.', 'De chef geeft Els een sneer over haar werk.', 'Els valt thuis uit tegen haar zoon.', 'De zoon pest zijn zusje.', 'Het zusje schopt de hond.', 'De hond kan het aan niemand doorgeven.'];
  let houder = -1, waar = 0, klok = 0;
  const teken = zet('ketenplaat', b => {
    const h = 250, st = b / 6, m = Math.min(st * 1.15, 104), y = i => 126 + i * 15, x = i => st * (i + 0.5); let s = '';
    M.forEach((naam, i) => {
      const vast = i === houder; if (vast) s += rond(x(i), y(i) - m * 0.45, m * 0.62, waar === i ? LICHT : '#fff1a8', 'none', 0);
      s += lijn(x(i) - st / 2, y(i), x(i) + st / 2, y(i), INKT) + `<g ${raak('p', i, `${naam}: ${vast ? 'houdt de klap vast' : 'geeft de klap door'}`)}>${vak(x(i) - st / 2, y(i) - m, st, m + 24, 'transparent')}${figuur(x(i), y(i), i === 5 ? m * 0.62 : m * (i > 2 ? 0.8 : 1), i < waar || i === waar ? '#e2dcee' : WIT)}</g>` + tekst(x(i), y(i) + 19, naam, { anker: 'middle', maat: b < 480 ? 12.5 : 15, vet: vast });
      if (i === waar) s += rond(x(i), y(i) - m * 0.34, Math.min(17, st * 0.26), LOOD, WIT, 2.5);
    });
    return { h, s };
  });
  function stap() {
    teken(); const vast = waar === houder;
    if (vast) { $('keten-tekst').textContent = `${D.slice(0, waar).join(' ')} Hier stopt het. ${waar === 0 ? 'De directeur' : waar === 2 ? 'Els' : waar === 4 ? 'Het zusje' : 'De ' + M[waar]} houdt de klap bij zich, en ${waar === 5 ? 'had ook geen keus' : 'niemand daaronder merkt er iets van. Er komt geen applaus en geen vergoeding. Er blijft een leegte over, en die doet pijn'}.`; $('laat').disabled = false; return; }
    $('keten-tekst').textContent = D[waar]; if (waar < 5) { waar++; klok = setTimeout(stap, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1600 : 1300); } else { $('keten-tekst').textContent = 'De klap is helemaal beneden aangekomen, bij wie zich het minst kan verweren. Niemand in de rij vond zichzelf gemeen. Ieder was gekwetst en gaf dat door aan iemand die niet terug kon slaan.'; $('laat').disabled = false; }
  }
  $('laat').addEventListener('click', () => { clearTimeout(klok); waar = 0; $('laat').disabled = true; stap(); });
  klik('ketenplaat', 'p', v => { clearTimeout(klok); houder = houder === +v ? -1 : +v; waar = 0; $('laat').disabled = false; $('keten-tekst').textContent = houder < 0 ? 'Iedereen geeft de klap weer door.' : `${M[houder][0].toUpperCase() + M[houder].slice(1)} probeert de klap te houden. Laat hem nu vallen.`; teken(); });
})();
