/* De winkel met tien mensen, en de maandag van Samira. De mensen, hun klussen en de uren zijn verzonnen. */
(function () {
  'use strict';
  const { blok, pop, plank, woord, teken, op, komma, TRUI, $ } = window.Blokken;

  // Eén blok is één dag per week. a = AI doet het grotendeels, s = samen, h = mensenwerk.
  const MENSEN = [
    { naam: 'Samira', werk: 'klantenservice', trui: 'service', blokken: [['Vragen over bezorging', 'a'], ['Retouren regelen', 's'], ['Advies over maten', 's'], ['Klachten uitzoeken', 's'], ['Boze klanten bellen', 'h']], zin: 'De makkelijke vragen gaan weg, de moeilijke blijven. Haar werk wordt interessanter, maar ook zwaarder.' },
    { naam: 'Joost', werk: 'klantenservice', trui: 'service', blokken: [['Vragen over bezorging', 'a'], ['De chat beantwoorden', 'a'], ['Retouren regelen', 's'], ['Advies over maten', 's'], ['Klanten bellen', 'h']], zin: 'Met Samira samen hebben ze straks geen tien dagen werk meer. Dan moet er iets anders bij komen.' },
    { naam: 'Fenna', werk: 'teksten en foto’s', trui: 'tekst', blokken: [['Productteksten schrijven', 'a'], ['Vertalen naar het Duits', 'a'], ['Foto’s bewerken', 'a'], ['De webwinkel bijwerken', 's'], ['Foto’s maken', 'h']], zin: 'Bij haar gaat het meeste uit de stapel. Bijna al haar werk eindigt in tekst of beeld op een scherm.' },
    { naam: 'Daan', werk: 'marketing', trui: 'tekst', blokken: [['De nieuwsbrief', 'a'], ['Advertenties maken', 's'], ['Cijfers bekijken', 's'], ['Een plan bedenken', 's'], ['Klanten spreken op beurzen', 'h']], zin: 'De AI maakt in een minuut twintig advertenties. Hij moet nu vooral kunnen kiezen welke goed is.' },
    { naam: 'Ria', werk: 'administratie', trui: 'geld', blokken: [['Facturen boeken', 'a'], ['Herinneringen sturen', 'a'], ['Salarissen', 's'], ['De jaarcijfers', 's'], ['Uitzoeken wat niet klopt', 'h']], zin: 'Een deel van haar werk was al door gewone software overgenomen, lang voor de AI van nu.' },
    { naam: 'Olek', werk: 'inkoop', trui: 'geld', blokken: [['Prijzen vergelijken', 'a'], ['De voorraad voorspellen', 's'], ['Bestellen', 's'], ['Onderhandelen', 'h'], ['Leveranciers bezoeken', 'h']], zin: 'De AI rekent voor hem. De afspraak maakt hij zelf, omdat de ander hem kent.' },
    { naam: 'Mo', werk: 'magazijn', trui: 'doos', blokken: [['Voorraad tellen', 's'], ['Inpakken', 'h'], ['Inpakken', 'h'], ['Schappen vullen', 'h'], ['De vrachtwagen lossen', 'h']], zin: 'Een chatbot heeft geen handen. Voor dit werk heb je een robot nodig, en die is een stuk duurder.' },
    { naam: 'Lieke', werk: 'magazijn', trui: 'doos', blokken: [['Roosters maken', 's'], ['Inpakken', 'h'], ['Inpakken', 'h'], ['Retouren bekijken', 'h'], ['De vrachtwagen lossen', 'h']], zin: 'Haar stapel blijft bijna heel. Alleen achter de computer scheelt het haar tijd.' },
    { naam: 'Teun', werk: 'fietsenmaker', trui: 'fiets', blokken: [['Onderdelen opzoeken', 's'], ['Bedenken wat er stuk is', 's'], ['Repareren', 'h'], ['Wielen bouwen', 'h'], ['Wielen bouwen', 'h']], zin: 'De AI denkt mee over het kraakje. Het wiel moet hij zelf rechttrekken.' },
    { naam: 'Noor', werk: 'net begonnen', trui: 'starter', blokken: [['Vragen over bezorging', 'a'], ['Adressen verbeteren', 'a'], ['Retouren invoeren', 'a'], ['Teksten nakijken', 's'], ['Meelopen met Samira', 'h']], zin: 'Starters krijgen het simpele werk, want daar leer je van. Juist dat werk kan de AI. Verderop kom je Noor weer tegen.' }
  ];
  const svg = $('winkel');
  let gekozen = 0, open = false;

  function winkel() {
    const breed = svg.clientWidth, klein = breed < 700, per = klein ? 5 : 10, B = klein ? 390 : 1180, vak = (B - (klein ? 8 : 40)) / per;
    const bb = vak * (klein ? 0.84 : 0.76), bh = klein ? 24 : 33, ph = klein ? 76 : 104, rij = 5 * bh + ph + (klein ? 52 : 74), maat = klein ? 15 : 17;
    let s = '';
    MENSEN.forEach((m, i) => {
      const x = (klein ? 4 : 20) + vak * (i % per + 0.5), y0 = Math.floor(i / per) * rij + 14, voet = y0 + 5 * bh + ph, aan = i === gekozen;
      s += `<g class="mens${aan ? ' aan' : ''}" data-i="${i}" role="button" tabindex="0" aria-pressed="${aan}" aria-label="${m.naam}, ${m.werk}"><rect class="achter" x="${x - vak / 2 + 2}" y="${y0 - 9}" width="${vak - 4}" height="${rij - 8}" rx="12"/>` +
        // de blokken die AI kan liggen bovenop
        m.blokken.map((b, j) => blok(x - bb / 2 + (j % 2 ? 1.6 : -1.6), y0 + j * bh, bb, bh, open ? b[1] : '')).join('') +
        pop(x, voet, ph, TRUI[m.trui]) + woord(x, voet + (klein ? 28 : 38), m.naam, maat, 'text-anchor="middle" class="vet"') + '</g>';
      if (i % per === per - 1) s += `<g pointer-events="none">${plank(klein ? 2 : 8, voet, B - (klein ? 4 : 16), klein ? 9 : 14)}</g>`;
    });
    op(svg, B, rij * (10 / per) + 4, s);
  }

  const SOORT = { a: 'AI doet het grotendeels', s: 'samen', h: 'mensenwerk' };
  function persoon() {
    const m = MENSEN[gekozen];
    $('persoon').innerHTML = `<h2>${m.naam}, ${m.werk}</h2><ul>` + m.blokken.map(([n, k]) => `<li><svg viewBox="0 0 46 26" aria-hidden="true">${blok(2, 2, 42, 22, open ? k : '')}</svg><span>${n}</span>${open ? `<i>${SOORT[k]}</i>` : ''}</li>`).join('') + '</ul>' + (open ? `<p>${m.zin}</p>` : '');
  }
  function kies(i) { gekozen = i; winkel(); persoon(); }
  svg.addEventListener('click', e => { const g = e.target.closest('.mens'); if (g) kies(Number(g.dataset.i)); });
  svg.addEventListener('keydown', e => {
    const g = e.target.closest('.mens');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const i = Number(g.dataset.i); kies(i); svg.querySelector(`[data-i="${i}"]`).focus(); }
  });
  $('toon').addEventListener('click', () => {
    open = !open;
    const tel = k => MENSEN.reduce((n, m) => n + m.blokken.filter(b => b[1] === k).length, 0);
    $('toon').setAttribute('aria-pressed', open); $('toon').textContent = open ? 'Verberg het weer' : 'Laat zien wat AI kan'; $('sleutel').hidden = !open;
    $('winkel-tekst').innerHTML = open ? `Van de 50 blokken kan de AI er ${tel('a')} grotendeels overnemen. Toch is er <b>niemand</b> van wie de hele stapel verdwijnt. Klik iedereen maar na.` : 'Wie zit er volgens jou straks zonder werk? Kies iemand, en kijk dan of het klopt.';
    winkel(); persoon();
  });
  teken(winkel); persoon();

  /* De maandag van Samira. Uren per klus: zelf, samen, en voor de AI de tijd voor nakijken plus het herstel dat later komt. */
  const KLUSSEN = [
    { naam: '‘Waar blijft mijn pakje?’', zelf: 2, samen: 1, ai: 0.2, herstel: 0.1, zin: 'De AI zoekt het pakje op en antwoordt meteen. Eén klant belt toch nog even.' },
    { naam: 'Retouren aanmelden', zelf: 1.5, samen: 0.8, ai: 0.3, herstel: 0.2, zin: 'Dat loopt goed. Twee labels hadden het verkeerde adres.' },
    { naam: 'Welke ketting past er?', zelf: 1.5, samen: 0.7, ai: 0.1, herstel: 1.6, zin: 'De AI klonk heel zeker, maar noemde vier keer de verkeerde ketting. Die komen allemaal terug.' },
    { naam: 'Een woedende klant', zelf: 1, samen: 1, ai: 0.1, herstel: 2, zin: 'De klant kreeg een keurig bericht van een computer en is nu nóg bozer. Samira moet alsnog bellen, en er staat al een recensie online.' },
    { naam: 'Een gebroken frame', zelf: 1.5, samen: 1.1, ai: 0.3, herstel: 2.2, zin: 'De AI beloofde een nieuwe fiets. Dat had niet gemogen, en nu moet jij het uitleggen.' },
    { naam: 'Het verslag van de dag', zelf: 0.5, samen: 0.2, ai: 0.1, herstel: 0, zin: 'Prima verslag.' }
  ];
  const wie = KLUSSEN.map(() => 'zelf');
  let gedraaid = false;
  $('klussen').innerHTML = KLUSSEN.map((k, i) => `<div class="klus"><p id="kl${i}"><b>${k.naam}</b> <span>${komma(k.zelf)} uur</span></p><div class="keuzerij" role="group" aria-labelledby="kl${i}">` +
    [['zelf', 'Samira'], ['samen', 'Samen'], ['ai', 'AI']].map(([w, t]) => `<button type="button" data-i="${i}" data-w="${w}" aria-pressed="${w === 'zelf'}">${t}</button>`).join('') + '</div></div>').join('');

  function dagbalk() {
    const svg = $('dagbalk'), B = Math.max(280, svg.clientWidth), u = B / 8, maat = 16;
    const werk = KLUSSEN.reduce((n, k, i) => n + k[wie[i]], 0), herstel = KLUSSEN.reduce((n, k, i) => n + (wie[i] === 'ai' ? k.herstel : 0), 0), vrij = 8 - werk - herstel;
    let s = `<rect x="1" y="30" width="${B - 2}" height="56" rx="8" fill="#fff" stroke="var(--ti)" stroke-width="2" stroke-dasharray="6 6"/>`;
    if (gedraaid) {
      let x = 0;
      KLUSSEN.forEach((k, i) => { s += blok(x, 30, k[wie[i]] * u, 56, wie[i] === 'zelf' ? 'h' : ''); if (wie[i] !== 'zelf') s += blok(x, 30, k[wie[i]] * u, 56, wie[i] === 'ai' ? 'a' : 's'); x += k[wie[i]] * u; });
      if (herstel > 0.05) s += `<rect x="${x}" y="30" width="${herstel * u}" height="56" rx="5" fill="#ff7f6b" stroke="var(--ti)" stroke-width="2.4"/>`;
      s += woord(0, 20, `werk ${komma(werk)} uur`, maat, 'class="vet"') + (herstel > 0.05 ? woord(B / 2, 108, `herstellen ${komma(herstel)} uur`, maat, 'text-anchor="middle" class="vet"') : '') + woord(B, 20, vrij > 0.04 ? `vrij ${komma(vrij)} uur` : vrij < -0.04 ? `overwerk ${komma(-vrij)} uur` : 'niets vrij', maat, 'text-anchor="end" class="vet"');
    } else s += woord(0, 20, 'maandag', maat, 'class="vet"') + woord(B, 20, '8 uur', maat, 'text-anchor="end" class="vet"');
    op(svg, B, 116, s);
    return { herstel, vrij };
  }
  $('klussen').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    wie[b.dataset.i] = b.dataset.w; gedraaid = false;
    b.parentElement.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k === b));
    dagbalk(); $('dag-tekst').innerHTML = '<p>Draai de dag om te zien hoe het afloopt.</p>';
  });
  $('draai').addEventListener('click', () => {
    gedraaid = true;
    const { herstel, vrij } = dagbalk(), alles = wie.every(w => w === 'ai'), niets = wie.every(w => w === 'zelf');
    const kop = niets ? 'Een gewone maandag. Alles af, en geen minuut over.' : alles ? `Je gaf alles weg, en je houdt maar ${komma(vrij)} uur over. De rest van de dag ben je puin aan het ruimen.`
      : vrij >= 4.25 ? `${komma(vrij)} uur vrij. Beter dan dit wordt het niet.` : vrij >= 4 ? `${komma(vrij)} uur vrij. Gelukt! Er is nog een klein beetje te winnen.` : `${komma(vrij)} uur vrij.${herstel > 1 ? ' Er ging te veel mis.' : ' Er zit nog meer in.'}`;
    $('dag-tekst').innerHTML = `<p><b>${kop}</b></p><ul>` + KLUSSEN.map((k, i) => wie[i] === 'ai' ? `<li>${k.zin}</li>` : '').join('') + '</ul>';
    if (!niets) $('dag-les').hidden = false;
  });
  teken(dagbalk);
})();
