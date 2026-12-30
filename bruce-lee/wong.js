/* Oakland, 1964: wie zegt hoe lang het duurde, en wat is die persoon van de vechters? */
(function () {
  'use strict';
  const { GEEL, GRIJS, WATER, ROOD, INKT, WIT, tekst, lijn, vak, zet, rij, $ } = T;
  const W = {
    polly: ['Een biograaf van Lee', 3, 3, GEEL, 'Ongeveer drie minuten', 'Dat staat in een reconstructie van ESPN, gemaakt met biograaf Matthew Polly, die er bijna een jaar onderzoek naar deed. Lee won volgens hem, en <b>geen van beiden zag er goed uit</b>. Lee was buiten adem.', 'Polly was er niet bij. Hij sprak met getuigen en vergeleek oude berichten.'],
    chin: ['David Chin', 0, 7, GRIJS, 'Niet meer dan zeven minuten', 'Lee sloeg meteen bij de begroeting. Wong ontweek, draaide weg en struikelde over een opstapje. Lee zat bovenop hem en riep in het Kantonees of hij zich overgaf. Volgens Chin deed Wong dat.', 'Chin kwam met Wong mee, en toch vertelt hij dat Lee won. Dat maakt hem een belangrijke getuige.'],
    linda: ['Linda Lee', 0, 0, GEEL, 'Geen tijd in onze bronnen, wel: Lee won', 'Haar verhaal lijkt in grote lijnen op dat van Chin. Wong gaf zich over nadat Lee hem op de grond had gekregen.', 'Zij was zijn vrouw en verstond geen Kantonees. Wat er geroepen werd, kon ze dus niet volgen.'],
    wong: ['Wong Jack Man', 20, 25, WATER, 'Twintig tot vijfentwintig minuten', 'Volgens Wong was het lang en onbeslist. Hij sprak tegen dat hij tegen een muur was geslagen of om genade had gevraagd, en zette zijn versie op de voorpagina van een Chinese krant. William Chen, die erbij was, noemde ook deze lange duur.', 'Hij was partij en schreef in het openbaar over zijn eigen nederlaag of gelijkspel. Later zei hij dat hij het niet opnieuw zou doen.']
  };
  let kies = 'chin';
  const teken = zet('wongplaat', b => {
    const smal = b < 600, l = smal ? 16 : 200, r = b - 24, x = m => l + m / 26 * (r - l), rh = smal ? 62 : 48, h = 4 * rh + 62; let s = '';
    [0, 5, 10, 15, 20, 25].forEach(m => { s += lijn(x(m), 16, x(m), h - 40, '#d9cda9', 1.5) + tekst(x(m), h - 18, m === 25 ? '25 min' : m, { anker: 'middle', maat: 14.5 }); });
    Object.entries(W).forEach(([k, w], i) => {
      const y = 22 + i * rh, on = k === kies, by = smal ? y + 22 : y + 4; if (on) s += vak(4, y - 6, b - 8, rh - 2, WIT, 6, INKT, 2.5);
      s += tekst(16, smal ? y + 13 : y + 23, w[0], { vet: on, maat: 16 });
      s += !w[2] ? tekst(x(0) + 8, by + 18, 'geen tijd genoemd', { maat: 15 }) : w[1] === 0 || w[1] === w[2] ? vak(x(0), by, x(w[2]) - x(0), 24, w[3], 4, INKT, 2) : vak(x(0), by, x(w[2]) - x(0), 24, WIT, 4, INKT, 2) + vak(x(0), by, x(w[1]) - x(0), 24, w[3], 4, INKT, 2);
      s += `<rect x="0" y="${y - 6}" width="${b}" height="${rh}" fill="transparent" ${T.raak('w', k, w[0])}/>`;
    });
    return { h, s };
  });
  const toon = () => { const w = W[kies]; $('wong-tekst').innerHTML = `<h3>${w[4]}</h3><p>${w[5]}</p><p><b>Weeg mee:</b> ${w[6]}</p>`; teken(); };
  const druk = rij('wong-kies', Object.entries(W).map(([k, w]) => [k, w[0]]), k => { kies = k; toon(); }, kies);
  T.klik('wongplaat', 'w', k => { kies = k; druk(k); toon(); }); toon();
})();
