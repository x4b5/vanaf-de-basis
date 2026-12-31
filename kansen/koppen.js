/* Eén uitkomst, vier koppen; een as die niet bij nul begint; en de nierstenen van 1986. */
(function () {
  'use strict';
  const { $, nl, pct, zet, lijn, vak, tekst, chip, INKT, ROOD, WIT, RAND, GEEL, BLAUW, schuif } = T;
  const BASIS = (1 / 12 + 1 / 15) / 2, NA = BASIS * 1.18;
  zet('worstplaat', b => {
    const w = b - 32, r = b > 700 ? 6 : 4, kol = Math.floor(w / (2 * r + 2)), n = 1000, a = Math.round(BASIS * 1000), z = Math.round(NA * 1000); let s = tekst(16, 24, 'Duizend mensen, een heel leven', { vet: true });
    for (let i = 0; i < n; i++) s += chip(16 + r + i % kol * (2 * r + 2), 38 + r + Math.floor(i / kol) * (2 * r + 2), r, i < a ? 'rood' : i < z ? 'geel' : 'wit');
    return { h: 38 + Math.ceil(n / kol) * (2 * r + 2) + 14, s };
  });
  const KOP = {
    relatief: ['Elke dag worst: 18% meer kans op darmkanker', `Klopt. De kans stijgt met een factor 1,18. De kop zegt niet waarvan het 18% is, en dat blijkt ${pct(BASIS, 1)} te zijn.`],
    absoluut: ['Elke dag worst: ruim één extra geval per honderd mensen', `Klopt. Van ongeveer ${nl(BASIS * 100, 1)} naar ${nl(NA * 100, 1)} per honderd. Dit is het getal dat je nodig hebt om zelf te kiezen.`],
    niet: ['91 van de 100 dagelijkse worsteters krijgen geen darmkanker', `Klopt ook. Zonder dagelijkse worst zijn het er ongeveer 93. Zo’n kop stelt gerust door de andere kant te tellen.`],
    land: ['Elke dag worst: ruim 1.300 extra gevallen', `Klopt, als het gaat om honderdduizend mensen die hun leven lang elke dag worst eten. Van hen krijgen er ${nl(BASIS * 18000)} extra darmkanker. Voor de overheid is dat een nuttig getal. Staat die honderdduizend er niet bij, dan zegt het niets over jouw eigen kans.`]
  };
  document.querySelectorAll('[data-kop]').forEach(k => k.addEventListener('click', () => { document.querySelectorAll('[data-kop]').forEach(q => q.setAttribute('aria-pressed', q === k)); $('kop-groot').textContent = KOP[k.dataset.kop][0]; $('kop-tekst').textContent = KOP[k.dataset.kop][1]; }));
  document.querySelector('[data-kop=relatief]').click();

  let tekenAs = null; const sa = schuif('as', v => nl(v / 10, 1) + '%', () => tekenAs());
  tekenAs = zet('asplaat', b => {
    const van = sa.v / 1000, tot = 0.092, H = 200, top = 20, x0 = 62, y = p => top + H * (1 - (p - van) / (tot - van)), bw = Math.min(300, (b - x0 - 40) / 2.6);
    let s = lijn(x0, top, x0, top + H, INKT, 2) + lijn(x0, top + H, b - 16, top + H, INKT, 2) + [van, (van + tot) / 2, tot].map(p => tekst(x0 - 8, y(p) + 5, pct(p, 1), { anker: 'end', maat: 14 })).join('');
    [[BASIS, 'Gemiddeld', WIT], [NA, 'Elke dag worst', ROOD]].forEach(([p, n, k], i) => { const x = x0 + 24 + i * (bw + Math.min(60, b * 0.08)); s += vak(x, y(p), bw, top + H - y(p), k, 3) + tekst(x + bw / 2, top + H + 22, n, { anker: 'middle', maat: 14 }) + tekst(x + bw / 2, y(p) - 6, pct(p, 1), { anker: 'middle', vet: true, maat: 14 }); });
    const lijkt = (NA - van) / (BASIS - van); $('as-tekst').textContent = sa.v === 0 ? 'De as begint bij nul. De rechterstaaf is 1,18 keer zo hoog, precies het echte verschil.' : `De as begint bij ${pct(van, 1)}. De rechterstaaf lijkt nu ${nl(lijkt, 1)} keer zo hoog, terwijl de cijfers gelijk zijn gebleven.`;
    return { h: top + H + 34, s };
  });

  // Nierstenen: Charig e.a. 1986. [kleine stenen gelukt, totaal, grote gelukt, totaal]
  const NIER = { open: ['Open operatie', 81, 87, 192, 263], gaatje: ['Via een gaatje', 234, 270, 55, 80] };
  const klein = n => n[1] / n[2], groot = n => n[3] / n[4], deelGroot = n => n[4] / (n[2] + n[4]);
  let keuze = null, tekenNier = null;
  const s1 = schuif('nier-open', v => v + '% groot', () => tekenNier()), s2 = schuif('nier-gaatje', v => v + '% groot', () => tekenNier());
  tekenNier = zet('nierplaat', b => {
    const links = b < 560 ? 16 : 150, w = b - links - 24, x = p => links + w * (p - 0.6) / 0.4; let s = '', h = 0; const totaal = [];
    [[NIER.open, s1.v / 100], [NIER.gaatje, s2.v / 100]].forEach(([n, d], i) => {
      const y = 62 + i * 112, k = klein(n), g = groot(n), t = g * d + k * (1 - d);
      s += tekst(b < 560 ? 16 : 16, b < 560 ? y - 40 : y + 5, n[0], { vet: true }) + lijn(x(g), y, x(k), y, INKT, 4);
      s += `<circle cx="${x(g)}" cy="${y}" r="11" fill="#fff" stroke="${INKT}" stroke-width="3"/><circle cx="${x(k)}" cy="${y}" r="6" fill="#fff" stroke="${INKT}" stroke-width="3"/>`;
      s += tekst(x(g), y + 32, `groot ${pct(g)}`, { anker: 'middle', maat: 14 }) + tekst(Math.min(x(k), b - 40), y + 32, `klein ${pct(k)}`, { anker: 'middle', maat: 14 });
      s += chip(x(t), y, 13, 'rood') + tekst(x(t), y - 20, `samen ${pct(t)}`, { anker: 'middle', vet: true, kleur: ROOD }); h = y + 50;
      totaal.push(t);
    });
    const [a, c] = totaal, echt = s1.v === 75 && s2.v === 23;
    $('nier-tekst').textContent = (echt ? 'Zo was het in 1986. ' : '') + (Math.abs(a - c) < 0.005 ? 'Samengeteld doen ze het nu even goed.' : a > c ? 'Samengeteld wint de open operatie.' : 'Samengeteld wint het gaatje.') + ' Per soort steen is de open operatie steeds beter, waar je de schuiven ook zet.' + (s1.v === s2.v ? ' Beide behandelingen hebben nu evenveel grote stenen. Daarom wint de open operatie ook in het totaal.' : '');
    return { h, s };
  });
  document.querySelectorAll('[data-nier]').forEach(k => k.addEventListener('click', () => {
    keuze = k.dataset.nier; document.querySelectorAll('[data-nier]').forEach(q => q.setAttribute('aria-pressed', q === k)); $('nier-na').hidden = false;
    $('nier-keus').textContent = keuze === 'gaatje' ? 'Op het totaal af is dat de logische keuze. Splits nu uit naar de grootte van de steen, en de keuze keert om.' : 'Je kiest tegen de totaalcijfers in, en daar is een goede reden voor. Die zie je als je uitsplitst naar de grootte van de steen.';
    dispatchEvent(new Event('resize'));
  }));
  $('nier-na').hidden = true;
  $('nier-terug').addEventListener('click', () => { s1.zet(75); s2.zet(23); tekenNier(); });
})();
