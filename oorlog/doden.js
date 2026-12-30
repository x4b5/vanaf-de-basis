/* Honderd hokjes per oorlog: wie sterft er, en waaraan. */
(function () {
  'use strict';
  const { $, K, T, nl, vak, hokjes, woord, maat, bij, keuzes, legenda } = window.Teken;
  const SL = { nl: { naam: 'Nederland, 1940 – 1945', delen: [[40, '#1f2b33', 'vermoorde Joden, Roma en Sinti'], [20, K.paars, 'slechtere volksgezondheid'], [12, K.rood, 'burgers door oorlogsgeweld'], [8, '#c9a3e6', 'Hongerwinter'], [9, '#e08a7f', 'Japanse kampen en gevangenschap'], [6, '#6b7d84', 'dwangarbeid, kampen, executies'], [5, K.geel, 'militairen en zeelieden']],
      t: 'Naar schatting 250.000 Nederlanders stierven. De grootste groep is het gevolg van de moord op de Joden: 102.000 tot 104.000 mensen. Die moord was een doel op zich, uitgevoerd onder dekking van de oorlog. Indonesiërs staan niet in deze telling. Op Java alleen stierven tijdens de Japanse bezetting naar schatting 1,8 miljoen mensen extra, vooral door honger.' },
    bos: { naam: 'Bosnië, 1992 – 1995', delen: [[40, K.rood, 'burgers'], [59, K.geel, 'militairen'], [1, '#6b7d84', 'politie']], t: 'Onderzoekers verzamelden namen, en kwamen op 96.895. Tijdens de oorlog werd over 200.000 of meer gesproken. De telling is een ondergrens, en burgers ontbreken er vaker in dan soldaten. Alleen doden door geweld tellen mee.' },
    sl: { naam: 'Sierra Leone, 1991 – 2002', delen: [[6, K.rood, 'door geweld'], [94, K.paars, 'door ziekte en honger']], t: 'Van de naar schatting 462.000 doden stierf ongeveer 6 procent door geweld. De rest overleed aan ziekten die in vredestijd te behandelen zijn, zoals malaria en diarree. Klinieken waren weg, wegen onveilig en velden verlaten.' },
    dertig: { naam: 'Dertigjarige Oorlog, burgers', delen: [[3, K.rood, 'door soldaten'], [64, K.paars, 'pest'], [12, '#c9a3e6', 'honger'], [9, '#b48bd6', 'dysenterie en tyfus'], [12, '#d9d4c0', 'andere oorzaken']], t: 'In plaatselijke sterfteregisters uit Duitse streken komt maar 3 procent van de burgerdoden door geweld van soldaten. Rondtrekkende legers brachten de pest mee en aten de voorraden op. In die streken kromp de bevolking met naar schatting 40 procent, gerekend over vijftig jaar waarin ook de oorlog viel.' } };
  let nu = 'nl'; const svg = $('doden-svg');
  function teken() {
    const q = SL[nu]; $('doden-tekst').textContent = q.t; legenda($('doden-legenda'), q.delen.map(d => [d[1], `${d[0]} ${d[2]}`]));
    const b = maat(svg, b => { const per = b < 560 ? 10 : 20; return Math.ceil(100 / per) * Math.min(48, (b - 32) / per) + 32; }); if (!b) return;
    const per = b < 560 ? 10 : 20, m = Math.min(48, (b - 32) / per), x0 = (b - per * m) / 2; let i = 0, s = '';
    q.delen.forEach(([n, k]) => { for (let j = 0; j < n; j++, i++) s += vak(x0 + i % per * m, 16 + Math.floor(i / per) * m, m - 4, m - 4, k, 0, 4); });
    svg.innerHTML = s; svg.setAttribute('aria-label', `${q.naam}. Van elke honderd doden: ` + q.delen.map(d => `${d[0]} ${d[2]}`).join(', '));
  }
  keuzes($('doden-soort'), Object.entries(SL).map(([id, d]) => ({ id, naam: d.naam })), nu, id => { nu = id; teken(); }); bij(teken);
})();
