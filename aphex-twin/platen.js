/* Tijdlijn van alle namen en platen, en wie hem beïnvloedde. Een plaat erbij is een regel in P: [jaar, naam, titel, uitleg]. */
(function () {
  'use strict';
  const { $, T, f1, inkt } = Beeld;
  const RIJ = { a: ['Aphex Twin', 0.62], x: ['AFX', 0.42], o: ['Andere namen', 0.22], s: ['Samen en los', 0.85] };
  const P = [
    [1991.7, 'a', 'Analogue Bubblebath', 'De eerste plaat, op het kleine label Mighty Force uit Exeter. Kiss FM in Londen draait hem, en daardoor hoort platenmaatschappij R&S ervan.'],
    [1991.95, 's', 'Rephlex begint', 'Met zijn vriend Grant Wilson-Claridge begint hij een eigen label. Het bestaat tot 2014 en brengt ook muziek van tientallen anderen uit.'],
    [1992.05, 'a', 'Digeridoo', 'In januari op R&S, in april in Engeland. De eerste hit: nummer 55.'],
    [1992.4, 'o', 'Caustic Window', 'Een reeks harde technoplaatjes in kleine oplage, onder deze naam uitgebracht op Rephlex in 1992 en 1993.'],
    [1992.85, 'a', 'Selected Ambient Works 85–92', 'Op 9 november, bij het label Apollo. Een goede plaat om mee te beginnen als je hem nog niet kent. In 2012 noemde Fact het de beste plaat van de jaren negentig.'],
    [1993.05, 'o', 'Surfing on Sine Waves', 'Als Polygon Window, zijn eerste plaat voor Warp. Harder en dansbaarder dan de ambient van een paar maanden eerder.'],
    [1993.5, 'o', 'Universal Indicator', 'Kale acidtechno, samen met Mike Dred, uitgebracht zonder namen op de hoes.'],
    [1993.9, 'a', 'On', 'Een ep, een korte plaat met een paar nummers, met regen, piano en een onregelmatige beat. Komt in de Engelse top 40.'],
    [1994.2, 'a', 'Selected Ambient Works Volume II', 'Op 7 maart, bij Warp. Ruim tweeënhalf uur, bijna zonder drums en bijna zonder titels. Komt op nummer 11.'],
    [1994.8, 'a', 'Classics', 'De vroege harde nummers van R&S bij elkaar, met Digeridoo.'],
    [1995.3, 'a', '…I Care Because You Do', 'Op 24 april. Op de hoes staat zijn eigen gezicht, dat hij zelf schilderde in Photoshop. Zware beats met strijkers erboven. Componist Philip Glass maakte van één nummer een versie voor orkest.'],
    [1995.8, 'x', 'Hangable Auto Bulb', 'Twee ep’s waarop de drums te snel worden om op te dansen. Het begin van drill ’n’ bass.'],
    [1996.5, 's', 'Expert Knob Twiddlers', 'Als Mike & Rich, met zijn vriend Mike Paradinas (µ-Ziq). Vrolijk geknutsel van twee mensen achter dezelfde knoppen.'],
    [1996.85, 'a', 'Richard D. James Album', 'Op 4 november. In 33 minuten versnipperde drums, strijkers en kinderliedjes. Goede tweede plaat om op te zetten.'],
    [1997.75, 'a', 'Come to Daddy', 'Begonnen als grap: een ‘waardeloos death-metaldeuntje’, zei hij zelf. Met de film van Chris Cunningham wordt het zijn bekendste beeld. Nummer 36.'],
    [1999.2, 'a', 'Windowlicker', 'Op 22 maart. Nummer 16 in Engeland, single van het jaar volgens NME. Op de achterkant zit het gezicht in het geluid.'],
    [2001.8, 'a', 'Drukqs', 'Op 22 oktober. Dertig stukken: de helft razende elektronica, de helft piano. Critici waren verdeeld. Bevat Avril 14th en QKThr, nu zijn twee meest gehoorde stukken.'],
    [2003.2, 'a', '26 Mixes for Cash', 'Remixen, bewerkingen van nummers van anderen, bij elkaar op één plaat. De titel betekent ‘26 bewerkingen voor geld’, en zo was het ook bedoeld: hij deed het voor het geld.'],
    [2005.2, 'x', 'Analord', 'Elf platen in acht maanden, met oude apparaten in plaats van een computer. Zijn eerste nieuwe werk in jaren.'],
    [2006.3, 'x', 'Chosen Lords', 'Tien stukken uit de Analord-reeks, op één cd.'],
    [2007.5, 'o', 'Rushup Edge', 'Van The Tuss. Volgens het label gevonden via MySpace, gemaakt door ene Karen Tregaskin. Luisteraars geloofden het niet. In 2014 werd bevestigd dat hij het was.'],
    [2014.45, 'o', 'Caustic Window LP', 'Een plaat uit 1994 die nooit uitkwam. Er dook een proefpersing op. Luisteraars brachten via Kickstarter samen het geld op, en iedereen die meebetaalde kreeg de muziek als bestand. Daarna ging de plaat voor 46.300 dollar naar Markus Persson, de maker van Minecraft.'],
    [2014.72, 'a', 'Syro', 'Het eerste album met nieuw werk als Aphex Twin in dertien jaar. Wint een Grammy en komt in Engeland op nummer 8.'],
    [2015.06, 'a', 'Computer Controlled Acoustic Instruments pt2', 'Dertien stukken voor piano en trommels die door een computer worden bespeeld.'],
    [2015.3, 's', '230 stukken op SoundCloud', 'Anoniem, maandenlang. Een inkijk in bijna dertig jaar aan bandjes.'],
    [2016.5, 'a', 'Cheetah', 'Gemaakt rond de Cheetah MS800, een synthesizer die bekendstaat als lastig te programmeren.'],
    [2018.7, 'a', 'Collapse', 'Op 14 september. De film flitst zo fel dat een tv-zender hem na een epilepsietest niet uitzond.'],
    [2022.72, 's', 'Samplebrain', 'Geen plaat, wel een gratis programma, gebouwd door Dave Griffiths. Een eenvoudige versie ervan staat hierboven op deze pagina.'],
    [2023.57, 'a', 'Blackbox Life Recorder 21f', 'Op 28 juli, na vijf jaar stilte. Vier stukken, en een Grammynominatie.'],
    [2024.95, 'a', 'Music from the Merch Desk', 'Op 17 december, zonder aankondiging. 38 stukken die eerder alleen bij concerten te koop waren.'],
    [2026.83, 'a', 'Drukqs, opnieuw uitgebracht', 'Op 30 oktober 2026, 25 jaar na de eerste persing. Voor het eerst in jaren weer overal op plaat en cassette te koop.']
  ];
  let nu = 4; const svg = $('p-platen');
  function teken() {
    const B = Math.max(290, svg.clientWidth || 290), smal = B < 640, k = Object.keys(RIJ), rij = smal ? 74 : 62, L = smal ? 6 : 140, H = k.length * rij + 30, van = 1991, tot = 2027.3, X = j => L + 12 + (j - van) / (tot - van) * (B - L - 26); svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.style.height = H + 'px';
    let s = ''; for (let j = 1995; j <= 2025; j += smal ? 10 : 5) s += `<path d="M${f1(X(j))} 0V${H - 24}" stroke="#ead9c9" stroke-width="2"/><text x="${f1(X(j))}" y="${H - 6}" text-anchor="middle" style="font-size:15px">${j}</text>`;
    k.forEach((r, i) => { const y = i * rij + (smal ? 48 : 32); s += `<text x="0" y="${smal ? y - 26 : y + 6}" style="font-size:16px;font-weight:600">${RIJ[r][0]}</text><path d="M${L} ${y}H${B}" stroke="#ead9c9" stroke-width="2"/>`; });
    const hang = {}; P.forEach((p, i) => { const r = k.indexOf(p[1]), y0 = r * rij + (smal ? 48 : 32), x = X(p[0]), h = hang[p[1]] || (hang[p[1]] = { x: -99, n: 0 }), dicht = x - h.x < (smal ? 9 : 15); h.n = dicht ? (h.n + 1) % 3 : 0; h.x = x; const y = y0 + [0, -13, 13][h.n]; s += `<circle data-p="${i}" cx="${f1(x)}" cy="${y}" r="${nu === i ? 11 : 7.5}" fill="${nu === i ? '#0b8fb0' : inkt(RIJ[p[1]][1])}" stroke="${T}" stroke-width="2"/>`; }); svg.innerHTML = s;
    const p = P[nu]; $('plaat-uit').innerHTML = `<p class="jaartal">${Math.floor(p[0])}, ${RIJ[p[1]][0].toLowerCase().replace('aphex twin', 'als Aphex Twin').replace('afx', 'als AFX').replace('andere namen', 'onder een andere naam').replace('samen en los', 'met anderen, of geen gewone plaat')}</p><h3>${p[2]}</h3><p>${p[3]}</p>`;
  }
  svg.addEventListener('click', e => { const r = svg.getBoundingClientRect(), x = e.clientX, y = e.clientY; let best = -1, a = 34; svg.querySelectorAll('[data-p]').forEach(c => { const b = c.getBoundingClientRect(), q = Math.hypot(b.left + b.width / 2 - x, b.top + b.height / 2 - y); if (q < a) { a = q; best = +c.dataset.p; } }); if (best >= 0) { nu = best; teken(); } });
  $('plaat-terug').addEventListener('click', () => { nu = (nu + P.length - 1) % P.length; teken(); }); $('plaat-verder').addEventListener('click', () => { nu = (nu + 1) % P.length; teken(); }); let br = 0; new ResizeObserver(() => { if (svg.clientWidth !== br) { br = svg.clientWidth; teken(); } }).observe(svg);

  // ---- wat erin ging, wat eruit kwam
  const IN = { acid: ['Acid en techno', 'Uit Chicago en Detroit. Hij beweert dat hij zulke muziek al maakte voordat hij haar hoorde. Newbuild van 808 State uit 1988 noemt hij wel als vroeg voorbeeld. Hoe acid klinkt en werkt, bouw je na bij <a href="../synthesizers/#acid">synthesizers</a>.'], satie: ['Erik Satie', 'Franse componist van korte, kale pianostukken rond 1890. De pianostukken op Drukqs worden er vaak naast gelegd.'], cage: ['John Cage', 'Legde vanaf 1940 schroeven en rubber tussen pianosnaren. Aphex Twin liet daar een computer op los.'], eno: ['Brian Eno', 'Gaf in 1978 ambient zijn naam: muziek die je kunt negeren of volgen. In 1993 schreef journalist Simon Reynolds dat Aphex Twin hem pas kort kende.'], stock: ['Karlheinz Stockhausen', 'Liet rond 1960 horen dat ritme en toon in elkaar overgaan. In 1995 kreeg hij muziek van Aphex Twin te horen. Zijn advies: luister naar mijn werk en houd op met die herhalingen.'], jungle: ['Jungle', 'Versneld en verknipt slagwerk uit Londen, begin jaren negentig. Zijn vriend Luke Vibert dreef hem naar nog snellere drums.'] };
  const UIT = { radiohead: ['Radiohead', 'Thom Yorke noemde hem zijn grootste invloed. Rond 2000 zette de band de gitaren weg voor Kid A. Wat ze toen deden, staat bij <a href="../radiohead/#kid">Radiohead</a>.'], daft: ['Daft Punk', 'Thomas Bangalter noemde Windowlicker een van de voorbeelden voor Discovery uit 2001.'], breakcore: ['Breakcore', 'Kid606 en Venetian Snares maakten de drums nog sneller en ruwer. Venetian Snares verstopte ook plaatjes in zijn geluid: zijn katten.'], orkest: ['Orkesten', 'Alarm Will Sound speelde in 2005 een hele plaat van hem na op gewone instrumenten. De London Sinfonietta deed het een jaar later.'], kanye: ['Kanye West', 'Avril 14th zit in Blame Game uit 2010, opnieuw ingespeeld. Aphex Twin was er niet blij mee: hij zei dat West hem had willen afzetten.'], tiktok: ['Jongeren met een telefoon', 'QKThr, een stukje van anderhalve minuut uit 2001, staat onder miljoenen korte filmpjes. Daardoor had hij in januari 2026 op YouTube meer luisteraars per maand dan Taylor Swift: 448 tegen 399 miljoen. Die telling neemt al die filmpjes mee.'] };
  const knoppen = (el, l) => { el.innerHTML = Object.entries(l).map(([k, v]) => `<button type="button" data-w="${k}" aria-pressed="false">${v[0]}</button>`).join(''); }; knoppen($('k-in'), IN); knoppen($('k-uit'), UIT);
  const toonW = b => { $('lijn').querySelectorAll('[data-w]').forEach(x => x.setAttribute('aria-pressed', x === b)); const v = IN[b.dataset.w] || UIT[b.dataset.w]; $('t-lijn').innerHTML = `<b>${v[0]}.</b> ${v[1]}`; }; $('lijn').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) toonW(b); }); toonW($('k-uit').firstChild);
})();
