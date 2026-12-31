/* De tien functies als stapels taken, en de verdeling van acht uur klantenservice. Functies, taken en uren zijn een rekenvoorbeeld. */
(function () {
  'use strict';
  const { blok, plank, woord, teken, op, komma, kies, ROOD, $ } = window.Blokken;

  // Eén blok is één dag per week. a = AI kan het grotendeels, s = samen, h = mensenwerk.
  const FUNCTIES = [
    { naam: 'Service', vol: 'Klantenservice', blokken: [['Vragen over bezorging', 'a'], ['Retouren regelen', 's'], ['Productadvies', 's'], ['Klachten uitzoeken', 's'], ['Bemiddelen bij conflicten', 'h']], zin: 'De routinevragen verdwijnen, de moeilijke gevallen blijven. Gemiddeld wordt het werk zwaarder, ook als het aantal uren daalt.' },
    { naam: 'Chat', vol: 'Chat en telefoon', blokken: [['Vragen over bezorging', 'a'], ['Chatvragen beantwoorden', 'a'], ['Retouren regelen', 's'], ['Productadvies', 's'], ['Telefoongesprekken', 'h']], zin: 'Bij deze functie en bij de klantenservice valt allebei werk weg. De winkel kan het werk dat overblijft samenvoegen tot één baan. Zo kan er een functie verdwijnen, ook al kan AI geen van beide functies helemaal overnemen.' },
    { naam: 'Content', vol: 'Teksten en beeld', blokken: [['Productteksten schrijven', 'a'], ['Vertalen naar het Duits', 'a'], ['Foto’s bewerken', 'a'], ['Webwinkel bijwerken', 's'], ['Fotograferen', 'h']], zin: 'Samen met de startfunctie is dit de functie waarin AI het meeste kan overnemen. Bijna alles wat deze medewerker maakt, is tekst of beeld op een scherm, en juist dat kan AI goed.' },
    { naam: 'Marketing', vol: 'Marketing', blokken: [['Nieuwsbrief schrijven', 'a'], ['Advertenties maken', 's'], ['Cijfers analyseren', 's'], ['Strategie bepalen', 's'], ['Klanten spreken op beurzen', 'h']], zin: 'AI maakt in korte tijd tien versies van een advertentie. Daardoor wordt het maken minder belangrijk en het kiezen belangrijker: iemand moet weten welke versie klopt en klanten aanspreekt.' },
    { naam: 'Financiën', vol: 'Financiële administratie', blokken: [['Facturen boeken', 'a'], ['Herinneringen sturen', 'a'], ['Salarissen verwerken', 's'], ['Jaarcijfers opstellen', 's'], ['Afwijkingen uitzoeken', 'h']], zin: 'Gewone software nam hier al veel over, ruim voor de komst van taalmodellen. De extra winst is daardoor kleiner dan de kleuren doen denken.' },
    { naam: 'Inkoop', vol: 'Inkoop', blokken: [['Prijzen vergelijken', 'a'], ['Voorraad voorspellen', 's'], ['Bestellen', 's'], ['Onderhandelen', 'h'], ['Leveranciers bezoeken', 'h']], zin: 'AI kan prijzen en voorraden vergelijken. Een afspraak met een leverancier blijft mensenwerk, want daarvoor zijn vertrouwen nodig en iemand die mag beslissen.' },
    { naam: 'Magazijn', vol: 'Magazijn', blokken: [['Voorraad tellen', 's'], ['Inpakken', 'h'], ['Inpakken', 'h'], ['Schappen vullen', 'h'], ['Vrachtwagen lossen', 'h']], zin: 'Een taalmodel doet geen lichamelijk werk. Daarvoor is een robot nodig, met heel andere kosten en beperkingen.' },
    { naam: 'Expeditie', vol: 'Expeditie en planning', blokken: [['Roosters maken', 's'], ['Inpakken', 'h'], ['Inpakken', 'h'], ['Retouren beoordelen', 'h'], ['Vrachtwagen lossen', 'h']], zin: 'Alleen de planning is schermwerk. De rest van de week verandert nauwelijks.' },
    { naam: 'Werkplaats', vol: 'Werkplaats', blokken: [['Onderdelen opzoeken', 's'], ['Storingen zoeken', 's'], ['Repareren', 'h'], ['Wielen bouwen', 'h'], ['Wielen bouwen', 'h']], zin: 'AI kan meedenken over de oorzaak van een storing. De reparatie zelf blijft handwerk.' },
    { naam: 'Starter', vol: 'Startfunctie', blokken: [['Vragen over bezorging', 'a'], ['Adressen verbeteren', 'a'], ['Retouren invoeren', 'a'], ['Teksten nakijken', 's'], ['Meelopen met een collega', 'h']], zin: 'Een starter leert het vak door eenvoudig werk te doen, en juist dat werk kan AI het makkelijkst overnemen. Verderop op deze pagina zie je wat er gebeurt als er daardoor geen starters meer worden aangenomen.' }
  ];
  const svg = $('winkel'); let gekozen = 2;
  const tel = k => FUNCTIES.reduce((n, m) => n + m.blokken.filter(b => b[1] === k).length, 0);
  $('winkel-tekst').textContent = `Van de 50 blokken kan AI er ${tel('a')} grotendeels overnemen en bij ${tel('s')} helpen. Bij elke functie blijft er werk voor een mens over, maar bij de ene functie veel minder dan bij de andere.`;

  function winkel() {
    const klein = svg.clientWidth < 700, per = klein ? 5 : 10, B = Math.max(300, svg.clientWidth), vak = (B - (klein ? 8 : 40)) / per, bb = vak * (klein ? 0.84 : 0.76), bh = klein ? 26 : 36, rij = 5 * bh + (klein ? 58 : 72), maat = klein ? Math.min(14, vak / 5.4) : 16;
    let s = '';
    FUNCTIES.forEach((m, i) => {
      const x = (klein ? 4 : 20) + vak * (i % per + 0.5), y0 = Math.floor(i / per) * rij + 16, voet = y0 + 5 * bh, aan = i === gekozen;
      s += `<g class="functie${aan ? ' aan' : ''}" data-i="${i}" role="button" tabindex="0" aria-pressed="${aan}" aria-label="${m.vol}"><rect class="achter" x="${x - vak / 2 + 2}" y="${y0 - 10}" width="${vak - 4}" height="${rij - 8}" rx="10"/>` +
        m.blokken.map((b, j) => blok(x - bb / 2, y0 + j * bh, bb, bh, b[1])).join('') + woord(x, voet + (klein ? 27 : 38), m.naam, maat, 'text-anchor="middle" class="vet"') + '</g>';
      if (i % per === per - 1) s += `<g pointer-events="none">${plank(klein ? 2 : 8, voet, B - (klein ? 4 : 16), klein ? 7 : 11)}</g>`;
    });
    op(svg, B, rij * (10 / per) + 2, s);
  }
  const SOORT = { a: 'AI, met controle', s: 'samen', h: 'mensenwerk' };
  function functie() {
    const m = FUNCTIES[gekozen];
    $('functie').innerHTML = `<h2>${m.vol}</h2><ul>` + m.blokken.map(([n, k]) => `<li><svg viewBox="0 0 46 26" aria-hidden="true">${blok(2, 2, 42, 22, k)}</svg><span>${n}</span><i>${SOORT[k]}</i></li>`).join('') + `</ul><p>${m.zin}</p>`;
  }
  const zet = i => { gekozen = i; winkel(); functie(); };
  svg.addEventListener('click', e => { const g = e.target.closest('.functie'); if (g) zet(Number(g.dataset.i)); });
  svg.addEventListener('keydown', e => {
    const g = e.target.closest('.functie');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const i = Number(g.dataset.i); zet(i); svg.querySelector(`[data-i="${i}"]`).focus(); }
  });
  teken(winkel); functie();

  /* Uren per taak: zelf, samen, en bij AI de controle plus het verwachte herstel. */
  const KLUSSEN = [
    { naam: 'Vragen over bezorging', zelf: 2, samen: 1, ai: 0.2, herstel: 0.1 },
    { naam: 'Retouren aanmelden', zelf: 1.5, samen: 0.8, ai: 0.3, herstel: 0.2 },
    { naam: 'Productadvies', zelf: 1.5, samen: 0.7, ai: 0.1, herstel: 1.6, zin: '<b>Productadvies:</b> AI geeft een overtuigend advies, maar sommige onderdelen passen niet op de fiets van de klant. Die komen terug, en dat kost meer tijd dan het advies bespaarde.' },
    { naam: 'Een boze klant', zelf: 1, samen: 1, ai: 0.1, herstel: 2, zin: '<b>Boze klant:</b> door een automatisch antwoord wordt de klant nog bozer. Een medewerker moet daarna toch bellen, en dat gesprek duurt langer dan wanneer hij meteen had gebeld.' },
    { naam: 'Schadeclaim beoordelen', zelf: 1.5, samen: 1.1, ai: 0.3, herstel: 2.2, zin: '<b>Schadeclaim:</b> AI belooft de klant een vergoeding die niet mag. Een medewerker moet die belofte terugdraaien. Dat kost veel overleg, en de klant vertrouwt de winkel minder.' },
    { naam: 'Dagverslag', zelf: 0.5, samen: 0.2, ai: 0.1, herstel: 0 }
  ];
  const wie = ['ai', 'ai', 'ai', 'zelf', 'zelf', 'ai'];
  $('klussen').innerHTML = KLUSSEN.map((k, i) => `<div class="klus"><p id="kl${i}"><b>${k.naam}</b> <span>${komma(k.zelf)} uur</span></p><div class="keuzerij" role="group" aria-labelledby="kl${i}">` +
    [['zelf', 'Mens'], ['samen', 'Samen'], ['ai', 'AI']].map(([w, t]) => `<button type="button" data-i="${i}" data-w="${w}" aria-pressed="${w === wie[i]}">${t}</button>`).join('') + '</div></div>').join('');

  function dag() {
    const svg = $('dagbalk'), B = Math.max(260, svg.clientWidth);
    const som = f => KLUSSEN.reduce((n, k, i) => n + f(k, wie[i]), 0), werk = som((k, w) => k[w]), herstel = som((k, w) => w === 'ai' ? k.herstel : 0), vrij = 8 - werk - herstel, u = (B - 2) / Math.max(8, werk + herstel);
    let s = `<rect x="1" y="30" width="${B - 2}" height="50" rx="6" fill="#fff" stroke="var(--ti)" stroke-width="2" stroke-dasharray="6 6"/>`, x = 1;
    [['zelf', 'h'], ['samen', 's'], ['ai', 'a']].forEach(([w, soort]) => { const t = som((k, v) => v === w ? k[w] : 0); if (t > 0.01) { s += blok(x, 30, t * u, 50, soort); x += t * u; } });
    if (herstel > 0.01) s += `<rect x="${x}" y="30" width="${herstel * u}" height="50" rx="5" fill="${ROOD}" stroke="var(--ti)" stroke-width="2.4"/>`;
    s += woord(0, 20, `werk ${komma(werk)}`, 15, 'class="vet"') + woord(B, 20, vrij < -0.05 ? `${komma(-vrij)} uur te kort` : `vrij ${komma(vrij)} uur`, 15, 'text-anchor="end" class="vet"') + (herstel > 0.01 ? woord(Math.min(B - 60, Math.max(66, x + herstel * u / 2)), 102, `herstel ${komma(herstel)}`, 15, 'text-anchor="middle" class="vet"') : '');
    op(svg, B, 110, s);
    const alles = wie.every(w => w === 'ai'), fout = KLUSSEN.filter((k, i) => wie[i] === 'ai' && k.zin);
    $('dag-tekst').innerHTML = `<p>${alles ? `Alles uitbesteed levert maar ${komma(vrij)} uur op. Bijna de hele winst gaat op aan herstel.` : vrij < -0.05 ? `Deze verdeling kost ${komma(8 - vrij)} uur, dus meer dan een werkdag. Het herstellen van fouten kost meer tijd dan AI bespaart.` : vrij < 0.05 ? (wie.every(w => w === 'zelf') ? 'Zonder AI is de dag precies vol.' : 'Deze verdeling levert geen vrije tijd op.') : vrij > 4.25 ? `${komma(vrij)} uur vrij. Dat is in dit voorbeeld het maximum: alleen de voorspelbare taken gaan volledig naar AI.` : `${komma(vrij)} uur vrij, na aftrek van controle en herstel. Met een andere verdeling kan het ${komma(4.3)} uur worden.`}</p>` + (fout.length ? '<ul>' + fout.map(k => `<li>${k.zin}</li>`).join('') + '</ul>' : '');
  }
  $('klussen').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wie[b.dataset.i] = b.dataset.w; kies(b.parentElement, b); dag(); });
  teken(dag);
})();
