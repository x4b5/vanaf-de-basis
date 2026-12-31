/* Van de opengewerkte winkel tot de draaiende dienst: de plaat van de winkel, zoeken in commits, de poorten, het uitrollen en het foutbudget. */
(function () {
  'use strict';
  const { bordje, reeks, f1 } = window.Helder, $ = id => document.getElementById(id), T = '#171b2b';
  const getal = n => Math.round(n).toLocaleString('nl-NL');

  /* ---- de winkel in doorsnede ---- */
  const vak = (x, y, b, h, vul, r = 6, dik = 3, lijn = T) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(b)}" height="${f1(h)}" rx="${r}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`;
  const lijn = (d, k = T, dik = 3, meer = '') => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${dik}" stroke-linecap="round" stroke-linejoin="round" ${meer}/>`;
  const vlek = (d, k, dik = 3) => `<path d="${d}" fill="${k}" stroke="${T}" stroke-width="${dik}" stroke-linejoin="round"/>`;
  const DELEN = [
    { naam: 'De telefoon van de klant', kort: 'Telefoon', tekst: 'Hier draait de voorkant: knoppen, plaatjes, het winkelmandje. Alles wat hier staat, kan de klant zelf veranderen. Vertrouw daarom nooit een prijs die van deze kant komt.',
      teken: () => vak(0, 0, 104, 190, T, 16) + vak(9, 16, 86, 158, '#eaf3ff', 6, 0) + vak(18, 28, 68, 44, '#ffb38a', 5, 2) + lijn('M34 40h36l-5 18H40ZM34 40l-4 -7h-6', T, 2.5) + lijn('M18 88h50M18 100h36', '#9aa3b8', 5) + vak(18, 122, 68, 26, '#dcff45', 6, 2.5) + lijn('M32 135h40', T, 4) },
    { naam: 'De voordeur', kort: 'Voordeur', tekst: 'Een vaste lijst vragen die de server beantwoordt, bijvoorbeeld “reken deze bestelling af”. Dat heet een API. Hier controleer je wie er vraagt en of de invoer klopt.',
      teken: () => vak(0, 0, 70, 190, '#ffcf5c', 4) + vak(12, 14, 46, 162, '#fff4d1', 3, 2) + vak(18, 24, 34, 34, '#fff', 3, 2) + lijn('M27 41l6 6l11 -13', '#12814a', 4) + `<circle cx="48" cy="104" r="5" fill="${T}"/>` + lijn('M20 142h28M20 154h28', '#d6a734', 4) },
    { naam: 'De server met jouw code', kort: 'Server', tekst: 'Hier woont de regel. De server rekent het bedrag opnieuw uit en vraagt om de verzendkosten. Van deze machine draaien er meestal meerdere, met precies dezelfde code.',
      teken: () => vak(0, 0, 250, 250, '#d9ccff', 10) + vak(14, 14, 222, 222, '#f6f2ff', 6, 2) + vak(28, 28, 126, 92, '#fff', 4, 2.5) + `<text x="38" y="48" style="font:700 12px var(--code)">verzending.js</text>` + vak(36, 58, 110, 20, '#dcff45', 3, 0) + `<text x="41" y="73" style="font:400 12px var(--code)">if (≥ 50) → 0</text>` + lijn('M40 92h84M40 104h56', '#b9bfcc', 5) + vak(168, 28, 54, 92, '#c9b7ff', 4, 2) + lijn('M178 44h34M178 58h34M178 72h20', '#5a35e0', 4) + reeks(3, i => vak(28, 134 + i * 32, 194, 24, '#fff', 4, 2) + `<circle cx="44" cy="${146 + i * 32}" r="5" fill="#12b866"/><circle cx="60" cy="${146 + i * 32}" r="5" fill="${i === 1 ? '#ffb020' : '#12b866'}"/>` + lijn(`M92 ${146 + i * 32}h114`, '#c4c9d6', 5, 'stroke-dasharray="1 10"')) },
    { naam: 'De database', kort: 'Database', tekst: 'Het geheugen van de winkel: bestellingen, voorraad, klanten. Code kun je terugdraaien, verdwenen gegevens niet. Daarom geldt hier de strengste toegang en staat er een kopie op een andere plek.',
      teken: () => reeks(3, i => { const y = 118 - i * 44; return vlek(`M0 ${y}v34a62 17 0 0 0 124 0v-34`, ['#1b6fd0', '#4c98ea', '#8cc2ff'][i]) + `<ellipse cx="62" cy="${y}" rx="62" ry="17" fill="#d7eaff" stroke="${T}" stroke-width="3"/>`; }) + lijn('M34 27l12 0M56 34h26M78 24h18', '#1b6fd0', 4) },
    { naam: 'De betaaldienst', kort: 'Betaaldienst', tekst: 'Software van een ander, die je huurt. Handig, tot die storing heeft. Bedenk vooraf wat jouw winkel dan doet: wachten, opnieuw proberen of later afrekenen. En zorg dat opnieuw proberen niet twee keer afschrijft.',
      teken: () => vak(0, 0, 136, 88, '#ff9f8c', 10) + vak(0, 18, 136, 18, T, 0, 0) + vak(14, 50, 34, 22, '#ffe27a', 4, 2) + lijn('M62 56h56M62 68h34', T, 4) },
    { naam: 'Het logboek', kort: 'Logboek', tekst: 'Elke stap laat een regel achter, met een tijd en een nummer. Als er morgen iemand belt dat zijn bestelling weg is, begint het zoeken hier. Schrijf geen wachtwoorden of kaartnummers op.',
      teken: () => vak(0, 0, 136, 96, '#b8efcd', 6) + vak(12, 12, 112, 72, '#fff', 3, 2) + lijn('M22 28h20M22 44h20M22 60h20M22 73h20', '#12814a', 4) + lijn('M52 28h58M52 44h38M52 73h48', '#b9bfcc', 4) + lijn('M52 60h52', '#d4281f', 4) }
  ];
  const RUIM = { b: 1140, h: 370, p: [[30, 76], [226, 76], [388, 46], [742, 14], [966, 40], [966, 218]], l: [[82, 300], [261, 300], [513, 326], [804, 206], [1034, 158], [1034, 342]], w: ['M134 171H226', 'M296 171H388', 'M638 110H742', 'M638 234H920V84H966', 'M638 266H966'] };
  const SMAL = { b: 380, h: 760, p: [[20, 20], [250, 20], [66, 260], [20, 556], [222, 540], [222, 652]], l: [[72, 232], [285, 232], [346, 290], [82, 742], [200, 556], [200, 668]], w: ['M124 115H250', 'M285 210V260', 'M100 510V562', 'M270 510V540', 'M316 400H372V700H358'] };
  const winkel = $('winkel');
  let deel = 2, stap = -1, loop = 0;
  function tekenWinkel() {
    const breed = winkel.clientWidth || 1000, S = breed < 640 ? SMAL : RUIM, schaal = breed / S.b, maat = Math.max(16, 14.5 / schaal);
    winkel.setAttribute('viewBox', `0 0 ${S.b} ${S.h}`);
    winkel.innerHTML = S.w.map((d, i) => { const aan = stap >= i + 1; return lijn(d, aan ? '#5a35e0' : '#c4c9d6', aan ? 9 : 6); }).join('') +
      DELEN.map((q, i) => `<g data-cijfer="${i + 1}" transform="translate(${S.p[i]})" opacity="${stap < 0 || i <= stap ? 1 : .35}">${q.teken()}</g>`).join('') +
      DELEN.map((q, i) => bordje({ x: S.l[i][0] - (S === RUIM ? q.kort.length * maat * .27 : 0), y: S.l[i][1], n: i + 1, naam: S === RUIM ? q.kort : '', maat, aan: i === deel })).join('');
    $('winkel-naam').textContent = DELEN[deel].naam; $('winkel-tekst').textContent = DELEN[deel].tekst;
    [...$('winkel-lijst').children].forEach((k, i) => k.setAttribute('aria-pressed', i === deel));
  }
  $('winkel-lijst').innerHTML = DELEN.map((q, i) => `<button type="button" aria-pressed="false"><b>${i + 1}</b>${q.kort}</button>`).join('');
  const kiesDeel = i => { clearInterval(loop); stap = -1; deel = i; $('afrekenen').disabled = false; tekenWinkel(); };
  [...$('winkel-lijst').children].forEach((k, i) => k.addEventListener('click', () => kiesDeel(i)));
  winkel.addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) kiesDeel(g.dataset.cijfer - 1); });
  $('afrekenen').addEventListener('click', () => {
    clearInterval(loop); stap = 0; deel = 0; $('afrekenen').disabled = true; tekenWinkel();
    loop = setInterval(() => { if (stap >= 5) { clearInterval(loop); $('afrekenen').disabled = false; return; } stap++; deel = stap; tekenWinkel(); }, 2600);
  });

  /* ---- zoeken in 64 commits ---- */
  const N = 64, com = $('commits');
  let dader, onder, boven, proeven, laatst;
  com.innerHTML = reeks(N, i => `<button type="button" data-i="${i}" aria-label="Commit ${i + 1}">${i + 1}</button>`);
  function zoekStand() {
    const klaar = boven - onder === 1;
    [...com.children].forEach((k, i) => {
      k.className = (i <= onder ? 'g' : i >= boven ? 'f' : '') + (i < onder || i > boven ? ' weg' : '') + (i === laatst ? ' test' : '') + (klaar && i === boven ? ' dader' : '');
      k.setAttribute('aria-label', `Commit ${i + 1}${i <= onder ? ', werkt' : i >= boven ? ', kapot' : ', onbekend'}`);
    });
    $('zoek-hulp').disabled = klaar;
    $('zoek-tekst').textContent = klaar ? `Gevonden: commit ${boven + 1} is de eerste kapotte, na ${proeven} ${proeven === 1 ? 'proef' : 'proeven'}. ${proeven <= 6 ? 'Eén voor één had het gemiddeld 32 proeven gekost.' : 'Kies steeds het midden, dan lukt het altijd in zes.'}`
      : laatst < 0 ? 'Commit 64 is kapot. Van de andere weet je nog niets.' : `Commit ${laatst + 1} ${laatst >= dader ? 'is kapot, dus de fout zit daar of eerder' : 'werkt, dus de fout kwam later'}. Nog ${boven - onder} ${boven - onder === 1 ? 'verdachte' : 'verdachten'} over.`;
  }
  const probeer = i => { if (boven - onder === 1 || i <= onder || i >= boven) return; proeven++; laatst = i; if (i >= dader) boven = i; else onder = i; zoekStand(); };
  const nieuw = () => { dader = Math.floor(Math.random() * (N - 6)) + 3; onder = -1; boven = N - 1; proeven = 0; laatst = -1; zoekStand(); };
  com.addEventListener('click', e => { const k = e.target.closest('button'); if (k) probeer(+k.dataset.i); });
  $('zoek-hulp').addEventListener('click', () => probeer(Math.floor((onder + boven) / 2)));
  $('zoek-opnieuw').addEventListener('click', nieuw);
  nieuw();

  /* ---- poorten: elke wijziging stopt bij de eerste open poort die haar fout kan zien ---- */
  const POORTEN = [['types', 'Typecontrole', 'seconden'], ['tests', 'Tests', 'minuten'], ['scan', 'Beveiligings\u00adscan', 'minuten'], ['mens', 'Mens kijkt na', 'uren'], ['canary', 'Canary', 'na uitrollen']];
  const PAKJES = [['Naam verkeerd gespeld', ['types', 'tests']], ['Grens klopt niet', ['tests']], ['Wachtwoord in de code', ['scan', 'mens']], ['Pakket met een lek', ['scan']], ['Wens verkeerd begrepen', ['mens']], ['Traag bij veel klanten', ['canary']]];
  const open = new Set(POORTEN.map(p => p[0]));
  $('poortknoppen').innerHTML = POORTEN.map(([id, naam]) => `<button type="button" data-p="${id}" aria-pressed="true">${naam}</button>`).join('');
  function poorten() {
    const bij = PAKJES.map(([, k]) => { const p = POORTEN.find(([id]) => open.has(id) && k.includes(id)); return p ? p[0] : 'klant'; });
    const pak = id => '<div class="pakjes">' + PAKJES.filter((p, i) => bij[i] === id).map(p => `<div class="pakje">${p[0]}</div>`).join('') + '</div>';
    $('lijn').innerHTML = POORTEN.map(([id, naam, duur]) => `<div class="poort${open.has(id) ? '' : ' uit'}"><b>${naam}</b><small>${open.has(id) ? duur : 'staat uit'}</small>${pak(id)}</div>`).join('') + `<div class="poort klant"><b>Klant</b><small>${bij.includes('klant') ? 'merkt het' : 'merkt niets'}</small>${pak('klant')}</div>`;
    $('poortknoppen').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', open.has(b.dataset.p)));
    const n = bij.filter(b => b === 'klant').length;
    $('poort-tekst').textContent = n === 6 ? 'Alle zes de fouten komen bij de klant aan. Je hoort er pas van als een klant erover klaagt.'
      : n ? `${n === 1 ? 'Eén fout komt' : n + ' fouten komen'} bij de klant aan. ${!open.has('types') && open.has('tests') ? 'De spelfout wordt nog wel gevangen, maar een poort later.' : 'Elke poort ziet een ander soort fout.'}`
        : !open.has('types') ? 'De spelfout wordt nu pas bij de tests gevonden. Dat duurt langer, maar de klant merkt niets.' : 'Alle zes de fouten worden tegengehouden, en elke poort houdt er minstens één tegen. De canary ziet de trage versie pas als een klein deel van de klanten haar al heeft. In het echt mist elke poort ook weleens iets, dus het is nuttig als twee poorten dezelfde fout kunnen vinden.';
  }
  $('poortknoppen').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; open.has(b.dataset.p) ? open.delete(b.dataset.p) : open.add(b.dataset.p); poorten(); });
  poorten();

  /* ---- uitrollen. De formule staat uitgelegd in index.html onder "Het rekenmodel" ---- */
  const DEEL = [1, 5, 10, 25, 50, 100], ERNST = [1, 2, 5, 10, 50, 100], PER_MIN = 6000, B = 0.005, TERUG = 2;
  function uitrol() {
    const d = DEEL[$('deel').value] / 100, e = ERNST[$('ernst').value] / 100;
    const n = 16 * (B * (1 - B) + e * (1 - e)) / (e - B) ** 2, meten = Math.max(1, n / (d * PER_MIN)), tijd = meten + TERUG, raak = d * PER_MIN * tijd * e;
    $('o-deel').textContent = DEEL[$('deel').value] + '%'; $('o-ernst').textContent = ERNST[$('ernst').value] + '%';
    $('geraakt').textContent = getal(raak);
    const duur = tijd < 60 ? `${getal(tijd)} minuten` : `${(tijd / 60).toFixed(1).replace('.', ',')} uur`;
    $('uitrol-tekst').textContent = `Na ${duur} draait iedereen weer op de oude versie. ` + (d === 1 ? 'Alle klanten kregen de foute versie tegelijk. Geef haar eerst aan een kleiner deel en kijk wat dat scheelt.'
      : e <= .02 && d <= .05 ? 'De fout is zo klein dat het lang duurt voor je hem van toeval kunt onderscheiden.' : `Had je de nieuwe versie meteen aan iedereen gegeven, dan waren er ${getal(PER_MIN * e * (Math.max(1, n / PER_MIN) + TERUG))} verzoeken mislukt.`);
    const op = Math.round(d * 100), mis = Math.round(op * e);
    $('klanten').setAttribute('viewBox', '0 0 400 200');
    $('klanten').innerHTML = reeks(100, i => { const k = i < mis ? '#d4281f' : i < op ? '#dcff45' : '#d7dbe5'; return `<rect x="${(i % 20) * 20 + 2}" y="${Math.floor(i / 20) * 40 + 4}" width="16" height="32" rx="4" fill="${k}" ${i < op ? `stroke="${T}" stroke-width="1.5"` : ''}/>`; });
  }
  ['deel', 'ernst'].forEach(i => $(i).addEventListener('input', uitrol)); uitrol();
  $('knight').innerHTML = reeks(8, i => { const x = 6 + i * 69, oud = i === 7; return vak(x, 8, 60, 72, oud ? '#ffc0b8' : '#dcff45', 5) + reeks(3, j => lijn(`M${x + 12} ${24 + j * 18}h24`, T, 3) + `<circle cx="${x + 48}" cy="${24 + j * 18}" r="4" fill="${oud ? '#d4281f' : '#12814a'}"/>`) + `<text x="${x + 30}" y="102" text-anchor="middle" style="font-size:16px;font-weight:600">${oud ? 'oud' : 'nieuw'}</text>`; });

  /* ---- hoeveel storing mag ---- */
  const NEGENS = [[90, 'Drie dagen per maand dicht. Voor een intern hulpje dat niemand mist, kan dat prima zijn.'], [99, 'Ruim zeven uur. Een persoon met een telefoon kan dit halen, als er ’s nachts niets belangrijks draait.'], [99.9, 'Drie kwartier. Haalbaar voor een klein team, als terugzetten snel gaat en iemand het alarm hoort.'], [99.99, 'Ruim vier minuten. Zo snel is geen mens uit bed. Het herstel moet vanzelf gaan, en je hebt overal een reserve van nodig.'], [99.999, 'Zesentwintig seconden. Dit is het niveau van een alarmcentrale. De internetverbinding van je klant is minder betrouwbaar.']];
  function negens() {
    const [p, t] = NEGENS[$('negens').value], m = (100 - p) / 100 * 30 * 24 * 60;
    $('o-negens').textContent = String(p).replace('.', ',') + '% van de tijd';
    $('storing').textContent = m >= 1440 ? `${getal(m / 1440)} dagen` : m >= 60 ? `${(m / 60).toFixed(1).replace('.', ',')} uur` : m >= 1 ? `${m.toFixed(1).replace('.', ',')} minuten` : `${getal(m * 60)} seconden`;
    $('negen-tekst').textContent = t;
  }
  $('negens').addEventListener('input', negens); negens();
  addEventListener('resize', tekenWinkel); tekenWinkel();
})();
