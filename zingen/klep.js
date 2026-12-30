/* De klep: het hoofd van opzij met genummerde delen, en het beeld in het keelspiegeltje. */
(function () {
  'use strict';
  const T = window.Teken, H = window.Helder, { $ } = T, P = window.Keel.PLEK;
  const DELEN = [
    ['Stemplooien', 'De echte. Twee stroken slijmvlies over een spier, bij een man rond de 16 millimeter lang en bij een vrouw rond de 10. Ze sluiten de luchtpijp af, en kunnen trillen. In de volksmond heten ze stembanden, maar het zijn geen losse banden.', P.stem, [96, 516]],
    ['Valse stemplooien', 'Twee dikkere plooien vlak erboven. Ze knijpen dicht bij slikken, hoesten en tillen. Bij gewoon zingen blijven ze opzij. Bij een grunt juist niet.', P.vals, [96, 462]],
    ['Strotklepje', 'Een blaadje kraakbeen dat bij het slikken over de ingang kantelt.', P.klep, [436, 336]],
    ['Schildkraakbeen', 'Het grootste stuk kraakbeen van je strottenhoofd. De punt ervan is de adamsappel. Leg er een vinger op en slik: het hele strottenhoofd schiet omhoog.', P.kraak, [96, 408]],
    ['Luchtpijp', 'De weg naar je longen. Open gehouden door hoefijzers van kraakbeen.', P.pijp, [150, 570]],
    ['Slokdarm', 'De weg naar je maag, meteen achter de luchtpijp. Hij is plat zolang er niets doorheen gaat.', P.slok, [436, 540]],
    ['Tong', 'Veel groter dan het stuk dat je ziet. De wortel zit vast aan het tongbeen, en daar hangt je strottenhoofd weer aan.', P.tong, [66, 350]],
    ['Zacht gehemelte', 'Een klep naar je neus. Hangt hij omlaag, dan gaat er lucht door je neus en klinkt je stem nasaal.', P.gehemelte, [420, 130]]
  ];
  // hoofd: hoog, klep, zacht; spiegel: open, kiertje, knijp, dicht
  const DOE = [
    ['Ademen', 'De stemplooien staan wijd open. In het spiegeltje kijk je zo de luchtpijp in, tot op de ringen.', { hoog: 0, klep: 0, zacht: 0, open: 0.85, kiertje: 0, knijp: 0, dicht: 0 }],
    ['Zingen', 'De bekerkraakbeentjes, de twee knobbels onderin, draaien naar elkaar toe. De plooien raken elkaar en de lucht blaast ze telkens open. Dat gaat te snel om te zien: hier staat het sterk vertraagd.', { hoog: 0, klep: 0, zacht: 1, open: 0, kiertje: 0, knijp: 0, dicht: 0 }],
    ['Fluisteren', 'Er blijft achterin een kiertje open. De lucht ruist erdoorheen, maar de plooien trillen niet. Daarom kun je geen melodie fluisteren.', { hoog: 4, klep: 0, zacht: 1, open: 0.02, kiertje: 1, knijp: 0.45, dicht: 0 }],
    ['Slikken', 'Alles gaat tegelijk op slot: stemplooien dicht, valse stemplooien erbovenop, strottenhoofd omhoog en het strotklepje eroverheen. De hap glijdt erachterlangs.', { hoog: 28, klep: 1, zacht: 1, open: 0, kiertje: 0, knijp: 1, dicht: 1 }],
    ['Hoesten', 'De klep gaat dicht, de druk eronder loopt op, en dan springt hij open. De luchtstoot neemt mee wat er niet hoort.', { hoog: 8, klep: 0, zacht: 1, open: 0, kiertje: 0, knijp: 0.9, dicht: 0 }]
  ];
  let deel = 1, doe = 0, t0 = performance.now(), raf; const st = T.glijder({ ...DOE[0][2] }, () => {});
  function teken(nu = performance.now()) {
    const n = { ...st.nu }, s = (nu - t0) / 1000; let hap = null, golf = 0, lucht = null;
    if (doe === 1 && !T.stil) golf = 0.5 + 0.5 * Math.sin(s * 7); if (doe === 3) hap = T.stil ? 0.6 : Math.min(1, (s % 2.6) / 1.5);
    if (doe === 4 && !T.stil) { const c = s % 1.8, stoot = c > 1 && c < 1.35 ? Math.sin((c - 1) / 0.35 * Math.PI) : 0; n.open = stoot * 0.7; n.knijp = 0.9 - 0.6 * stoot; if (stoot > 0.1) lucht = -1.4; }
    if (doe === 0 && !T.stil) lucht = Math.sin(s * 1.6); else if (doe === 1) lucht = -0.5; else if (doe === 2) lucht = -0.35;
    const el = $('p-klep'), b = el.getBoundingClientRect().width || 460, klein = b < 420, maat = Math.max(16, 14.5 / (b / 520)); el.setAttribute('viewBox', '0 40 520 580');
    let svg = window.Keel.hoofd({ f1: doe === 1 ? 600 : 420, f2: 1400, rond: 0, hoog: n.hoog, klep: n.klep, zacht: n.zacht, stil: doe !== 1, gloed: doe === 1, hap: hap != null && hap < 1 ? hap : null });
    if (lucht != null && Math.abs(lucht) > 0.15) svg += T.pijl(272, lucht > 0 ? 545 : 600, 0, lucht > 0 ? 34 : -34, T.C.lucht, 3 + 4 * Math.min(1, Math.abs(lucht)));
    svg += DELEN.map(([naam, , naar, bij], i) => H.bordje({ x: bij[0], y: bij[1], n: i + 1, naam: '', naar: i === 2 ? [T.mix(naar[0], 312, n.klep), T.mix(naar[1], 412, n.klep) - n.hoog] : [naar[0], naar[1] - (i < 4 ? n.hoog : 0)], maat, aan: deel === i + 1 })).join(''); el.innerHTML = svg;
    $('p-spiegel').innerHTML = window.Keel.vanboven({ ...n, golf });
  }
  let zicht = false; function lus(nu) { teken(nu); raf = zicht && !T.stil ? requestAnimationFrame(lus) : 0; }
  new IntersectionObserver(e => { zicht = e[0].isIntersecting; if (zicht && !raf) raf = requestAnimationFrame(lus); }).observe($('p-klep'));
  function kiesDeel(i) { deel = i; $('klep-deel').innerHTML = `<b>${DELEN[i - 1][0]}.</b> ${DELEN[i - 1][1]}`; [...$('klep-lijst').children].forEach((k, j) => k.setAttribute('aria-pressed', j + 1 === i)); teken(); }
  $('klep-lijst').innerHTML = DELEN.map(([n], i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${n}</button>`).join('');
  [$('klep-lijst'), $('p-klep')].forEach(el => el.addEventListener('click', e => { const k = e.target.closest('[data-cijfer]'); if (k) kiesDeel(+k.dataset.cijfer); }));
  T.keuze($('klep-doe'), DOE.map(d => d[0]), i => { doe = i; t0 = performance.now(); $('klep-tekst').textContent = DOE[i][1]; st.naar(DOE[i][2], 260); setTimeout(teken, 300); }, 0); $('klep-tekst').textContent = DOE[0][1]; kiesDeel(1); T.opnieuw(teken);
})();
