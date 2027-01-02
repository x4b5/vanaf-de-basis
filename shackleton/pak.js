/* Twee pond per man. De gewichten zijn ruwe schattingen van ons, behalve de grens (2 pond, 907 gram) en de banjo (12 pond, volgens Lansing). */
(function () {
  'use strict';
  const { ORANJE, HOUT, GEEL, ROOD, INKT, WIT, GRIJS, tekst, lijn, pad, rond, vak, zet, $, nl } = T;
  const D = [['goud', 'Handvol gouden munten', 200], ['horloge', 'Gouden horloge', 130], ['bijbel', 'Bijbel van de koningin', 1100], ['dagboek', 'Dagboek en potlood', 350], ['foto', 'Foto’s van thuis', 60], ['trui', 'Extra trui', 700], ['borstel', 'Tandenborstel', 20], ['roman', 'Boek', 450], ['tabak', 'Tabak en pijp', 180], ['banjo', 'Banjo', 5440]];
  const keus = new Set(), GRENS = 907;
  $('pak-dingen').innerHTML = D.map(d => `<button type="button" data-d="${d[0]}" aria-pressed="false">${d[1]}<small>${d[0] === 'banjo' ? '' : 'ongeveer '}${nl(d[2])} gram</small></button>`).join('');
  const som = () => D.reduce((a, d) => a + (keus.has(d[0]) ? d[2] : 0), 0);
  const teken = zet('pakplaat', b => {
    const h = 128, w = som(), te = w > GRENS, max = 1500, x0 = 14, br = b - 28, x = g => x0 + Math.min(g, max) / max * br;
    let s = vak(x0, 46, br, 40, '#f6e9cd', 9, INKT, 2) + `<path d="M${x0 + 8} 51H${x0 + br - 8}M${x0 + 8} 81H${x0 + br - 8}" stroke="#b98d55" stroke-width="1.6" stroke-dasharray="6 5"/>`, a = 0;
    D.forEach((d, i) => { if (!keus.has(d[0]) || a > max) return; const v = x(a), t = x(a + d[2]); s += vak(v, 46, t - v, 40, te ? '#ee8f8a' : i % 2 ? '#c99663' : '#e8b45f', 0, INKT, 1.5); a += d[2]; });
    s += lijn(x(GRENS), 34, x(GRENS), 98, ROOD, 4) + tekst(x(GRENS), 26, 'grens: 907 gram', { anker: 'middle', vet: 1 });
    s += tekst(x0, 118, w ? `${nl(w)} gram${te ? ', dat is ' + nl(w - GRENS) + ' gram te zwaar' : ''}` : 'Je zak is leeg', { vet: 1, maat: 16 });
    return { h, s };
  });
  $('pak-dingen').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; const d = k.dataset.d; keus.has(d) ? keus.delete(d) : keus.add(d); k.setAttribute('aria-pressed', keus.has(d)); teken(); });
  $('pak-klaar').addEventListener('click', () => {
    const uit = [], h = d => keus.has(d);
    if (!keus.size) uit.push('Je neemt niets mee. Dat scheelt gewicht bij het lopen. Maar je hebt ook niets om de lange maanden op het ijs mee door te komen.');
    else if (som() > GRENS && !h('banjo')) uit.push('Je bent te zwaar. Er moet iets in de sneeuw blijven.');
    if (h('banjo')) uit.push('De banjo woog zes keer zoveel als was toegestaan en ging toch mee. Hij was van Leonard Hussey, de weerkundige. Shackleton gaf er zelf toestemming voor. Hij noemde muziek een onmisbaar medicijn voor het hoofd.<a class="noot" href="#n-lansing"></a>');
    else uit.push('Je laat de banjo liggen. Dat ligt voor de hand, want hij weegt zes keer zoveel als mag. Shackleton maakte juist daarvoor een uitzondering.');
    if (h('goud') || h('horloge')) uit.push('Goud is op het ijs niets waard. Shackleton gooide zijn eigen gouden munten in de sneeuw, waar iedereen bij stond.<a class="noot" href="#n-lansing"></a>');
    if (h('bijbel')) uit.push('De bijbel was een geschenk van koningin Alexandra. Shackleton scheurde het blad met haar handschrift eruit en nog een paar bladzijden, en liet de rest achter.<a class="noot" href="#n-south4"></a>');
    if (h('foto')) uit.push('Foto’s van thuis gingen juist wel mee.<a class="noot" href="#n-south4"></a>');
    if (h('dagboek')) uit.push('Dagboeken hoefden in het echt niet onder de twee pond te blijven, in deze proef wel. Dat de mannen ze mochten meenemen, is de reden dat wij weten wat er gebeurde.');
    window.Logboek?.zet('banjo', h('banjo') ? 'Je nam de banjo mee.' : 'Je liet de banjo liggen.', h('banjo')); $('pak-tekst').innerHTML = uit.join(' ');
  });
})();
