/* De diagnose als mobile van vijf voorwaarden, medicijngebruik per groep, en hoe klachten door de jaren wisselen. */
(function () {
  'use strict';
  const { K, $, f1, tekst, tafereel, arm, recht, honderd, doek, keuze, tik, opnieuw } = T;
  {
    const VW = ['Genoeg kenmerken', 'Al vóór je twaalfde', 'Op meer plekken', 'Echte hinder', 'ADHD is de beste verklaring'];
    const WIE = {
      mees: ['Mees, 8', [1, 1, 1, 1, 1], 'Mees rent, roept door de klas en vergeet zijn tas. Dat was al zo in de kleuterklas, en ook thuis en bij voetbal. Hij heeft er ruzie door en leert minder dan hij kan. In dit voorbeeld is aan alle vijf de voorwaarden voldaan. Als een behandelaar dat na gesprekken en onderzoek ook vindt, past de diagnose ADHD.'],
      noor: ['Noor, 34', [1, 1, 1, 1, 1], 'Noor viel als kind niemand op: een stil, dromerig meisje dat alles op het laatste moment deed. Met keihard werken hield ze het vol, tot er een baan en een gezin bij kwamen. Ze werd eerst voor een burn-out behandeld. Haar moeder herkent de vergeetachtigheid al van de basisschool. De burn-out verklaart niet waarom ze er toen al last van had. Ook bij Noor is aan alle vijf de voorwaarden voldaan, al zag jarenlang niemand het.'],
      samir: ['Samir, 22', [1, 0, 1, 1, 0], 'Samir kan zich nergens meer op concentreren. Vroeger had hij daar geen last van. Het begon een jaar geleden, met nachtdiensten en vijf uur slaap. Twee platen ontbreken: het speelde niet in zijn kindertijd, en slaapgebrek verklaart het beter. Zijn klachten zijn echt, maar het ligt meer voor de hand om eerst iets aan zijn slaap te doen dan om ADHD te behandelen.'],
      lotte: ['Lotte, 10', [1, 1, 0, 1, 1], 'Lotte is onrustig op school. Thuis, bij haar oma en bij dansles gaat het goed. De plaat ‘op meer plekken’ ontbreekt. Dan is de eerste vraag wat er op school speelt: is het werk te moeilijk of te makkelijk, of wordt ze gepest?'],
      erik: ['Erik, 41', [1, 1, 1, 0, 1], 'Erik herkent bijna alle kenmerken, zijn hele leven al. Hij heeft er weinig last van, want zijn werk past bij hem en thuis hebben hij en zijn partner er goede afspraken over gemaakt. Zonder hinder is er geen stoornis, en dus geen diagnose. Dat kan veranderen als zijn leven verandert.']
    }, svg = $('p-diagnose'); let nu = 'mees', klaar = false;
    function teken() {
      const [, heeft, uitleg] = WIE[nu], B = doek(svg, 300), cx = B / 2, hb = Math.min(320, B / 2 - 34), t = tafereel(), X = [-1, -0.5, 0, 0.5, 1], scheef = X.reduce((a, x, i) => a + (heeft[i] ? x : 0), 0) * 16, r = Math.min(38, hb * 0.2), Y = x => 62 + 26 * x * x + x * scheef;
      t.draad(recht(cx, 0, cx, 62), 2).draad(`M${f1(cx - hb)} ${f1(Y(-1))}Q${f1(cx)} ${f1(2 * 62 - (Y(-1) + Y(1)) / 2)} ${f1(cx + hb)} ${f1(Y(1))}`, 3.6);
      X.forEach((x, i) => { const px = cx + x * hb, l = i % 2 ? 104 : 30, py = Y(x) + l + r; if (heeft[i]) t.draad(recht(px, Y(x), px, py - r), 1.7); t.plaat({ x: px, y: heeft[i] ? py : py + 12, r, kleur: K.groen, vorm: T.SOORTEN[i % 4], hol: !heeft[i], op: tekst(px, (heeft[i] ? py : py + 12) + 6, i + 1, { vet: 600, kleur: heeft[i] ? '#fff' : K.inkt }) }); });
      svg.innerHTML = t.uit(); $('diagnose-tekst').textContent = uitleg;
      $('diagnose-lijst').innerHTML = VW.map((v, i) => `<li class="${heeft[i] ? 'ja' : 'nee'}"><b>${i + 1}</b> ${v}<span>${heeft[i] ? 'ja' : 'nee'}</span></li>`).join('');
    }
    keuze($('diagnose-keus'), Object.fromEntries(Object.entries(WIE).map(([k, w]) => [k, w[0]])), 'mees', k => { nu = k; if (klaar) teken(); }); klaar = true; opnieuw(teken);
  }
  {
    const RIJ = [['Onderzoek: wie heeft ADHD?', 'volwassenen, 2019–2022', 27, 37], ['Medicijnen, 18 t/m 25 jaar', '2025', 43, 37], ['Medicijnen, 26 t/m 39 jaar', '2025', 36, 33], ['Medicijnen, 40 t/m 60 jaar', '2025', 16, 16]], svg = $('p-gebruik');
    opnieuw(() => {
      const h = 104, B = doek(svg, RIJ.length * h + 4), t = tafereel({ dx: 4, dy: 7 }), s = (B - 118) / 45; let los = '';
      RIJ.forEach(([naam, wanneer, v, m], i) => { const y = i * h + 6; los += tekst(0, y + 14, `${naam} <tspan style="font-weight:400">(${B < 420 ? wanneer.replace('volwassenen, ', '') : wanneer})</tspan>`, { aan: 'start', vet: 600, maat: B < 420 ? 14.5 : 16 }); t.draad(recht(2, y + 24, 2, y + 84), 3); [[v, K.paars, 'vrouwen'], [m, K.turkoois, 'mannen']].forEach(([n, kl, wie], j) => { const yy = y + 28 + j * 28, b = n * s; t.vorm(`M2 ${yy}H${f1(b - 10)}Q${f1(b + 4)} ${yy} ${f1(b)} ${yy + 12}Q${f1(b - 3)} ${yy + 24} ${f1(b - 14)} ${yy + 24}H2Z`, kl); los += tekst(b + 12, yy + 18, `${n} ${wie}`, { aan: 'start', maat: 15, vet: 600 }); }); });
      svg.innerHTML = t.uit() + los;
    });
  }
  {
    /* 558 kinderen, gevolgd van ongeveer 8 tot 25 jaar (Sibley 2022), afgerond op honderd. De lijnen rechts zijn voorbeelden. */
    const G = { wissel: [64, K.oranje, 'Wisselend', 'Ongeveer 64 van de 100: de klachten werden duidelijk minder en later weer erger. Bij een deel waren ze een tijd helemaal weg. Dit was verreweg de grootste groep.', [2, 1, 1, 2, 2, 0, 1, 2]], deels: [16, K.turkoois, 'Deels over', 'Ongeveer 16 van de 100: de klachten namen op een gegeven moment af en bleven daarna minder, maar verdwenen niet helemaal.', [2, 2, 2, 1, 1, 1, 1, 1]], blijf: [11, K.paars, 'Steeds aanwezig', 'Ongeveer 11 van de 100: bij elke meting voldeden ze aan de voorwaarden voor ADHD.', [2, 2, 2, 2, 2, 2, 2, 2]], over: [9, K.groen, 'Weg tot het eind', 'Ongeveer 9 van de 100: de klachten verdwenen en bleven weg tot het eind van het onderzoek, rond het 25ste jaar.', [2, 2, 2, 1, 2, 0, 0, 0]] };
    const svg = $('p-beloop'), reeks = Object.entries(G).flatMap(([k, g]) => Array(g[0]).fill(k)); let nu = 'wissel', klaar = false;
    function teken() {
      const bw = svg.clientWidth, smal = bw < 620, gb = smal ? bw : Math.min(300, bw * 0.42), g = honderd(0, 6, gb, smal ? 20 : 10, i => reeks[i] === nu ? G[nu][1] : K.bleek, i => `data-groep="${reeks[i]}" style="cursor:pointer"`), y0 = smal ? g.h + 40 : 40, H = y0 + 236, x0 = smal ? 74 : gb + 120, B = doek(svg, Math.max(H, g.h + 16)), x1 = B - 18, t = tafereel({ dx: 5, dy: 8 }), rij = G[nu][4], X = i => x0 + i / 7 * (x1 - x0), Y = n => y0 + (2 - n) * 80; let los = '';
      ['volledig', 'minder', 'weg'].forEach((w, i) => { los += `<path d="${recht(x0 - 8, y0 + i * 80, x1, y0 + i * 80)}" stroke="#a9a294" stroke-width="1.2" stroke-dasharray="3 5"/>` + tekst(x0 - 16, y0 + i * 80 + 5, w, { aan: 'end', maat: 15 }); });
      t.draad(rij.map((n, i) => `${i ? 'L' : 'M'}${f1(X(i))} ${f1(Y(n))}`).join(''), 3); rij.forEach((n, i) => t.plaat({ x: X(i), y: Y(n), r: 12, kleur: G[nu][1], vorm: 'schijf' }));
      svg.innerHTML = g.svg + los + t.uit() + tekst(x0, y0 + 200, '10 jaar', { aan: 'start', maat: 15 }) + tekst(x1, y0 + 200, '25 jaar', { aan: 'end', maat: 15 }) + tekst((x0 + x1) / 2, y0 + 226, 'voorbeeld van één persoon', { maat: 15 }); $('beloop-tekst').textContent = G[nu][3];
    }
    const zet = keuze($('beloop-keus'), Object.fromEntries(Object.entries(G).map(([k, g]) => [k, g[2]])), 'wissel', k => { nu = k; if (klaar) teken(); }); klaar = true; tik(svg, 'groep', zet); opnieuw(teken);
  }
})();
