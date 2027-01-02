/* Beide kanten van Antarctica op dezelfde dag. */
(function () {
  'use strict';
  const { ORANJE, PAARS, ROOD, INKT, IJS, WIT, pool, kust, route, naam, bol, rond, raam, zet, schuif, $ } = T;
  const SG = [-36.6, -54.3], EI = [-54.8, -61.1], EV = [166.4, -77.6];
  const M = [['December 1914', SG, 'De Endurance verlaat Zuid-Georgië en vaart het ijs in.', [155, -56], 'De Aurora, het schip van de tweede ploeg, vertrekt uit Australië. Kapitein Aeneas Mackintosh denkt dat Shackleton misschien deze zomer al oversteekt. Er is haast.'],
    ['Januari 1915', [-31.5, -76.6], 'Het schip zit vast. Van een oversteek komt deze zomer niets. Niemand kan dat doorgeven.', EV, 'Ze landen en beginnen meteen met voedsel wegbrengen. De tien honden die meegaan, sterven allemaal.'],
    ['7 mei 1915', [-42, -75.5], 'Winter. Het schip drijft mee met het ijs.', EV, 'Een storm rukt de Aurora los en blaast haar de zee op, met bijna alle voorraden nog aan boord. Tien mannen staan op de kust. Ze hebben de kleren die ze aanhebben en resten uit oude hutten.'],
    ['Oktober 1915', [-51.5, -69.1], 'De Endurance wordt verpletterd. De 28 mannen gaan het ijs op.', [168, -78.8], 'Zij trekken sleden met honderden kilo’s naar het zuiden. Ze maken broeken van een oude tent.'],
    ['26 januari 1916', [-52.6, -65.2], 'De mannen wonen op een drijvende ijsschots, in Patience Camp, en wachten tot het ijs hen bij open water brengt.', [171.5, -83.5], 'Het laatste voedsel ligt klaar aan de voet van de bergen. De opdracht is volbracht, voor iemand die niet komt. Een van hen, dominee Arnold Spencer-Smith, ligt dan al ziek alleen in een tent op de terugweg.'],
    ['9 maart 1916', [-53.5, -63.2], 'De schots wordt kleiner. Land is te zien en niet te bereiken.', [169, -78.3], 'Spencer-Smith sterft aan scheurbuik en uitputting, bijna terug bij de hut. De anderen hadden hem veertig dagen op de slede getrokken.'],
    ['8 mei 1916', [-37.4, -54.2], 'Shackleton ziet de zwarte kliffen van Zuid-Georgië.', [166.6, -77.75], 'Mackintosh en Victor Hayward willen terug naar de hut op Cape Evans, over zee-ijs dat pas is dichtgevroren. De rest raadt het af. Er komt een sneeuwstorm, en ze worden nooit teruggevonden. Hun sporen eindigen bij open water.'],
    ['30 augustus 1916', EI, 'Alle 22 mannen van Elephant Island worden gered.', EV, 'Zeven mannen wachten in de hut op Cape Evans. Ze weten nog steeds niets van Shackleton.'],
    ['10 januari 1917', null, 'De weggeblazen Aurora had in 1916 Nieuw-Zeeland bereikt en is daar hersteld. Shackleton reist ernaartoe en vaart mee om de andere ploeg op te halen.', EV, 'Shackleton loopt met twee anderen het ijs op en vraagt hoeveel er nog leven. Zeven van de tien.']];
  let teken = () => {}; const i = schuif('rosstijd', v => M[v][0], () => bij());
  teken = zet('rossplaat', b => {
    const h = Math.min(b * 0.86, 480), p = pool(b * 0.5, h * 0.53, h * 1.72, 0), m = M[i.v]; let s = kust(GEO.plaat, p, '#dcebee', '#9dbcc2', 1) + kust(GEO.ant, p, IJS, '#7ea3a8', 1.4) + kust(GEO.zuid, p);
    const w = M.slice(0, i.v + 1).map(q => q[1]).filter(Boolean); s += route([...w, w[w.length - 1]], p, ORANJE, 3.5);
    if (i.v >= 4) s += route([EV, [170, -80.5], [171.5, -83.5]], p, PAARS, 3.5);
    const [px, py] = p(0, -90); s += rond(px, py, 4, INKT, WIT, 2) + naam(px + 9, py + 5, 'Zuidpool', { vet: 0 });
    const e = p(...m[3]); e[1] = Math.min(e[1], h - 20); s += bol(...e, PAARS, 11) + naam(e[0] + (e[0] > b - 130 ? -16 : 16), e[1] + 6, 'Rosszee-ploeg', { anker: e[0] > b - 130 ? 'end' : 'start' });
    if (m[1]) { const o = p(...m[1]); s += bol(...o, ORANJE, 11) + naam(o[0] + (o[0] < 130 ? 16 : -16), o[1] + (o[0] < 130 ? 5 : 24), 'Shackleton', { anker: o[0] < 130 ? 'start' : 'end' }); } else s += bol(e[0] - 20, e[1] + 6, ORANJE, 10);
    return { h, s: raam(b, h, s) };
  });
  function bij() { teken(); const m = M[i.v]; if ($('ross-w')) { $('ross-w').textContent = m[2]; $('ross-r').textContent = m[4]; } }
  bij();
})();
