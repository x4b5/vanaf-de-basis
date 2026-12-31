/* Zelf een stijl mengen: vijf knoppen, en de pagina zoekt op welke bestaande stijl er het dichtst bij ligt.
   TREK legt per stijl vast hoe er gespeeld wordt en welke drums eronder zitten; tempo, vervorming en stemming komen uit stijlen.js. */
(function () {
  'use strict';
  const { $, keuze, schuif } = window.Ger, Sp = window.Speler, P = window.Patch;
  const SPEEL = {
    lang: ['Laten klinken', '0 - - - 3 - - - 5 - - - 3 - - - | 0 - - - 7 - - - 6 - - - 3 - - -'], kort: ['Kort en rechttoe', 'M0 . M0 . M3 . M3 . M5 . M5 . M3 . M3 . | M0 . M0 . M7 . M7 . M6 . M5 . M3 . M3 .'],
    demp: ['Gedempt hakken', 'x0 x0 x0 x0 3 - x0 x0 x0 x0 5 - x0 x0 3 - | x0 x0 x0 x0 7 - x0 x0 6 - x0 x0 5 - 3 -'], galop: ['Galop', 'x0 - x0 x0 3 - x0 x0 x0 - x0 x0 5 - 3 - | x0 - x0 x0 7 - x0 x0 x0 - x0 x0 6 - 3 -'],
    tremolo: ['Snel heen en weer (tremolo)', 's12 s12 s12 s12 s15 s15 s15 s15 s17 s17 s17 s17 s15 s15 s15 s15 | s12 s12 s12 s12 s19 s19 s19 s19 s18 s18 s18 s18 s15 s15 s15 s15'], gaten: ['Met gaten', '0 . . x0 . 3 . x0 x0 . 5 . . x0 3 . | 0 . . x0 . 7 . x0 x0 . 6 . . 0 3 -']
  }, DRUM = {
    rock: ['Rockbeat', { k: 'x..x..x.x.x.....', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' }], traag: ['Half zo snel', { k: 'x..x..x...x.....', s: '........X.......', o: 'x...x...x...x...' }], dubbel: ['Dubbele bas', { k: 'xxxxxxxxxxxxxxxx', s: '....X.......X...', r: 'x...x...x...x...' }],
    skank: ['Thrashbeat', { k: 'x...x...x...x...', s: '..X...X...X...X.', h: 'x...x...x...x...' }], blast: ['Blastbeat', { k: 'x.x.x.x.x.x.x.x.', s: '.X.X.X.X.X.X.X.X', r: 'x.x.x.x.x.x.x.x.' }], machine: ['Drumcomputer', { k: 'x...x...x...x...', s: '....X.......X...', h: 'xxxxxxxxxxxxxxxx' }]
  };
  const TREK = { garage: 'kort rock', bluesrock: 'lang rock', hardrock: 'lang rock', heavy: 'lang rock', punk: 'kort rock', klassiek: 'demp rock', nwobhm: 'galop rock', hardcore: 'kort skank', speed: 'demp dubbel', glam: 'kort rock', thrash: 'demp skank', doom: 'lang rock', death: 'tremolo dubbel', power: 'galop dubbel', grind: 'tremolo blast', industrial: 'gaten machine', groove: 'gaten rock', funk: 'gaten rock', grunge: 'lang rock', black: 'tremolo blast', stoner: 'lang rock', gothic: 'lang rock', numetal: 'gaten rock', melodeath: 'tremolo skank', postmetal: 'lang rock', metalcore: 'demp traag', deathcore: 'gaten traag', djent: 'gaten traag', blues: 'kort rock', prog: 'demp rock', folk: 'galop rock', symfonisch: 'galop dubbel', blackgaze: 'tremolo blast' };
  let speel = 'demp', drum = 'skank';
  const spec = () => ({ bpm: bpm.v, stem: 40 - diep.v, g: SPEEL[speel][1], d: DRUM[drum][1], amp: { gain: 1.5 * 1.27 ** kraak.v, hoog: 5400, mid: kraak.v > 7 ? -5 : 2, strak: 90 }, galm: 0.1, kit: { hard: Math.min(1, kraak.v / 9) } });
  function dichtst() {
    const g = 1.5 * 1.27 ** kraak.v, d = Object.entries(TREK).map(([id, t]) => { const s = Sp.bij[id], [a, b] = t.split(' '); return [id, 2.2 * Math.abs(Math.log2(s.bpm / bpm.v)) + 0.55 * Math.abs(Math.log2(s.amp.gain / g)) + 0.13 * Math.abs(s.stem - (40 - diep.v)) + (a === speel ? 0 : 0.75) + (b === drum ? 0 : 0.75)]; }).sort((x, y) => x[1] - y[1]); return d;
  }
  function toon() {
    const [[id, a], [id2]] = dichtst(), s = Sp.bij[id]; $('bouw-patch').innerHTML = P.svg(s);
    $('bouw-tekst').innerHTML = `<b>${a < 0.6 ? `Dit is ${s.naam.toLowerCase().replace('nwobhm', 'NWOBHM')}.` : a < 1.5 ? `Dit lijkt het meest op ${s.naam.toLowerCase().replace('nwobhm', 'NWOBHM')}.` : `Dit bestaat nog bijna niet. Het dichtst erbij ligt ${s.naam.toLowerCase().replace('nwobhm', 'NWOBHM')}.`}</b> ${s.draai} Op de tweede plaats komt ${Sp.bij[id2].naam.toLowerCase().replace('nwobhm', 'NWOBHM')}. <button type="button" class="los" data-stijl="${id}">Hoor ${s.naam.toLowerCase().replace('nwobhm', 'NWOBHM')}</button>`;
  }
  let wacht = 0; const anders = () => { toon(); if (Sp.nu && Sp.nu.sleutel === 'bouw') { clearTimeout(wacht); wacht = setTimeout(hoor, 160); } }, hoor = () => Sp.eigen(spec(), 'bouw', 'Jouw stijl', { sub: `${bpm.v} tellen per minuut` });
  const bpm = schuif('b-tempo', v => `${v} per minuut`, anders), kraak = schuif('b-kraak', v => ['bijna schoon', 'licht', 'licht', 'stevig', 'stevig', 'zwaar', 'zwaar', 'heel zwaar', 'heel zwaar', 'extreem', 'extreem'][v], anders), diep = schuif('b-diep', v => v === 0 ? 'gewoon' : `${v} halve ${v === 1 ? 'toon' : 'tonen'} lager`, anders);
  const zs = keuze($('b-speel'), Object.entries(SPEEL).map(([k, [n]]) => [k, n]), k => { speel = k; anders(); }, speel), zd = keuze($('b-drum'), Object.entries(DRUM).map(([k, [n]]) => [k, n]), k => { drum = k; anders(); }, drum);
  Sp.knop($('bouw-hoor'), () => 'bouw', hoor);
  $('bouw-gok').addEventListener('click', () => { const r = a => a[Math.floor(Math.random() * a.length)]; speel = r(Object.keys(SPEEL)); drum = r(Object.keys(DRUM)); zs(speel, true); zd(drum, true); $('b-tempo').value = 60 + Math.floor(Math.random() * 16) * 10; $('b-kraak').value = Math.floor(Math.random() * 11); $('b-diep').value = Math.floor(Math.random() * 11); [bpm, kraak, diep].forEach(s => s.bij()); toon(); hoor(); });
  toon();
})();
