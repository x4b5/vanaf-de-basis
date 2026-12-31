/* Werken met een agent: de lus, de opdracht met een nagespeeld verloop, het voorstel nakijken, hoeveel ruimte je geeft en de wachtrij. */
(function () {
  'use strict';
  const { bordje, reeks } = window.Helder, $ = id => document.getElementById(id), T = '#171b2b', komma = (n, d = 1) => n.toFixed(d).replace('.', ',');

  /* ---- de lus ---- */
  const KNOPEN = [
    ['Lezen', '#bfe0ff', 'De agent zoekt de bestanden die ertoe doen. Alles wat hij leest, neemt plek in in zijn werkgeheugen. Loopt dat vol, dan raakt hij details kwijt.'],
    ['Plannen', '#ffe08a', 'Hij kiest een aanpak. Dit is het goedkoopste moment om bij te sturen: een plan lezen kost je een minuut, verkeerde code terugdraaien een uur.'],
    ['Wijzigen', '#d9ccff', 'Hij schrijft de code. Dit deel gaat snel, en is zelden het probleem.'],
    ['Controleren', '#b8efcd', 'Hij draait de tests en leest de uitvoer. Faalt er iets, dan gaat hij terug. Heeft hij niets om te controleren, dan kan hij niet terug (de rode pijl) en stopt hij zodra het er goed uitziet.'],
    ['Jij oordeelt', '#dcff45', 'Jij leest het voorstel en het bewijs. Pas als jij goedkeurt, gaat het door de poorten naar de klant.']
  ];
  let knoop = 3;
  function lus() {
    const svg = $('lus'), smal = (svg.clientWidth || 900) < 620, W = smal ? 360 : 1100, H = smal ? 470 : 230;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const p = KNOPEN.map((_, i) => smal ? [40, 10 + i * 92, 230, 62] : [10 + i * 220, 24, 180, 84]), pijl = '<marker id="punt" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker>';
    const lijn = (d, k) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="5" stroke-linejoin="round" marker-end="url(#punt)"/>`;
    svg.innerHTML = pijl.replace('context-stroke', T) + p.slice(1).map(([x, y], i) => smal ? lijn(`M155 ${y - 30}V${y - 5}`, T) : lijn(`M${x - 40} 66H${x - 6}`, T)).join('') +
      (smal ? lijn('M270 317H325V225H277', '#d4281f') : lijn('M760 108V170H540V114', '#d4281f')) +
      `<text x="${smal ? 334 : 650}" y="${smal ? 276 : 198}" text-anchor="middle" style="font-size:${smal ? 15 : 18}px;font-weight:600;fill:#b3201a" ${smal ? 'transform="rotate(90 334 276)"' : ''}>${smal ? 'fout' : 'test faalt: opnieuw'}</text>` +
      KNOPEN.map(([n, k], i) => `<g class="knoop" data-k="${i}" role="button" tabindex="0" aria-pressed="${i === knoop}" aria-label="${n}"><rect x="${p[i][0]}" y="${p[i][1]}" width="${p[i][2]}" height="${p[i][3]}" rx="10" fill="${k}" stroke="${T}" stroke-width="${i === knoop ? 6 : 2.5}"/><text x="${p[i][0] + p[i][2] / 2}" y="${p[i][1] + p[i][3] / 2 + 7}" text-anchor="middle" style="font-size:20px;font-weight:700">${n}</text></g>`).join('');
    $('lus-tekst').textContent = KNOPEN[knoop][2];
  }
  const kiesKnoop = (e, focus) => { const g = e.target.closest('[data-k]'); if (!g) return; e.preventDefault(); knoop = +g.dataset.k; lus(); if (focus) $('lus').querySelector(`[data-k="${knoop}"]`).focus(); };
  $('lus').addEventListener('click', e => kiesKnoop(e)); $('lus').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') kiesKnoop(e, true); });

  /* ---- de opdracht ---- */
  const DELEN = [['doel', 'Voorbeelden op de grens'], ['plek', 'Waar het hoort'], ['controle', 'Hoe je het controleert'], ['grens', 'Wat erbuiten valt']], aan = new Set();
  $('delen').innerHTML = DELEN.map(([id, n]) => `<button type="button" data-d="${id}" aria-pressed="false">${n}</button>`).join('');
  function opdracht() {
    const d = aan.has('doel'), p = aan.has('plek'), c = aan.has('controle'), g = aan.has('grens');
    $('delen').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', aan.has(b.dataset.d)));
    $('brief').textContent = ['Geef zakelijke klanten gratis verzending vanaf € 100 zonder btw.',
      d && 'Voorbeelden bij 21% btw, bedragen inclusief btw:\n- zakelijk, € 121,00: gratis\n- zakelijk, € 120,99: € 4,95\n- particulier, € 50,00: gratis, zoals nu',
      p && 'De bestaande regel staat in src/verzending/verzending.js. Breid die functie uit. Maak geen tweede.',
      c && 'Schrijf eerst tests die falen. Draai daarna npm test tot alles slaagt, en laat de uitvoer zien.',
      g && 'Verander geen andere bestanden, voeg geen pakketten toe en pas bestaande tests niet aan.'].filter(Boolean).join('\n\n');
    const r = [];
    r.push(['', p ? 'Leest verzending.js en ziet wie de functie gebruikt.' : 'Zoekt op “verzending” en vindt 23 bestanden.']);
    r.push(p ? ['ok', 'Breidt de bestaande functie uit.'] : ['nee', 'Vindt de oude functie niet, en maakt berekenVerzendingZakelijk() ernaast.']);
    if (c) { r.push(['', 'Schrijft tests en ziet ze falen. Goed: ze meten iets.']); r.push(['', `Draait npm test: ${d ? '1 van de 9 faalt: € 120,99 is gratis en moet € 4,95 zijn.' : 'alles slaagt.'}`]); if (d) r.push(['ok', 'Vindt de fout zelf: btw was niet afgetrokken. Nu slagen alle 9.']); else r.push(['nee', 'De tests gaan uit van € 100 inclusief btw. Ze bevatten dus dezelfde fout als de code en vinden die niet.']); }
    else r.push(d ? ['', 'Rekent de voorbeelden na in de tekst, maar draait niets.'] : ['nee', 'Vergelijkt € 100 met het bedrag inclusief btw, terwijl de opdracht ‘zonder btw’ zegt.']);
    r.push(g ? ['ok', 'Laat de rest met rust.'] : ['nee', 'Ruimt meteen 11 andere bestanden op en werkt twee pakketten bij.']);
    r.push(['zegt', c && d ? '“Klaar. npm test: 9 geslaagd, 0 gefaald.”' : c ? '“Klaar. Alle tests slagen.”' : '“Klaar! Zakelijke klanten krijgen nu gratis verzending vanaf € 100.”']);
    $('scherm').innerHTML = r.map(([k, t]) => `<p class="${k}">${t}</p>`).join('');
    const bestanden = (p ? 1 : 2) + (c ? 1 : 0) + (g ? 0 : 13);
    $('meters').innerHTML = [['Regel klopt', d && c ? 'ja' : d ? 'onzeker' : 'nee', d && c], ['Bewijs', c ? d ? 'ja' : 'van een foute regel' : 'geen', c && d], ['Bestanden', bestanden, g], ['Kopieën van de regel', p ? '1' : '2', p]].map(([a, b, ok]) => `<div${ok ? '' : ' class="slecht"'}><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('opdracht-tekst').textContent = aan.size === 4 ? 'Deze opdracht kost je vijf minuten schrijven. De controle vangt de fout van de agent voordat jij kijkt, en jij leest twee bestanden.'
      : !aan.size ? 'Je gaf maar één zin, en de agent meldt vol vertrouwen dat het klaar is. Hij zegt er niet bij dat hij niets heeft getest en geen rekening hield met de btw.'
        : c && !d ? 'Groene tests die de verkeerde regel controleren zijn gevaarlijker dan geen tests, want je gaat ze geloven.'
          : d && !c ? 'De bedoeling is helder. Of het klopt, moet jij nu zelf uitzoeken.' : !g ? 'De gevraagde wijziging zit verstopt tussen 13 andere. Dat kijk je niet meer goed na.' : 'Beter. Zet ook de andere onderdelen aan.';
  }
  $('delen').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; aan.has(b.dataset.d) ? aan.delete(b.dataset.d) : aan.add(b.dataset.d); opdracht(); });

  /* ---- kans over veel stappen ---- */
  function kans() {
    const p = $('k-p').value / 100, k = +$('k-k').value, c = $('k-c').value / 100, pr = x => Math.round(x * 100) + '%';
    $('o-k-p').textContent = pr(p); $('o-k-k').textContent = k; $('o-k-c').textContent = pr(c) + ' van de fouten';
    $('kans-tekst').textContent = `Alles goed zonder controle: ${pr(p ** k)}. Met controle na elke stap: ${pr((p + (1 - p) * c * p) ** k)}.`;
  }

  /* ---- het voorstel nakijken: [soort, tekst, fout?, uitleg] ---- */
  const VERSCHIL = [
    ['b', 'package.json'],
    ['+', '"btw-rekenhulp-nl": "^1.0.2",', 1, 'Een nieuw pakket voor één deling door 1,21. Bestaat het wel, en van wie is het? Verzonnen of onbekende pakketten zijn een bekende weg naar binnen.'],
    ['b', 'verzending.js'],
    ['-', 'export function verzendkosten(bedrag) {', 0, 'In orde. De functie krijgt een extra gegeven, dus deze regel moet weg.'],
    ['+', 'export function verzendkosten(bedrag, klant) {', 0, 'In orde. De bestaande functie wordt uitgebreid, er komt geen tweede naast.'],
    ['+', '  const grens = klant.zakelijk ? 100 : 50;', 0, 'In orde. Twee grenzen, op één plek, met een naam.'],
    ['+', '  const telt = klant.zakelijk ? zonderBtw(bedrag) : bedrag;', 0, 'In orde. Voor zakelijke klanten telt het bedrag zonder btw, zoals gevraagd.'],
    ['-', '  if (bedrag >= 50) return 0;', 0, 'In orde. De regel hieronder komt ervoor in de plaats.'],
    ['+', '  if (telt >= grens) return 0;', 0, 'In orde. “Vanaf” is nog steeds groter dan of gelijk aan.'],
    ['b', 'afrekenen.js'],
    ['+', 'try { kosten = verzendkosten(bedrag, klant); }', 0, 'Deze regel kan. Kijk wat er gebeurt als het misgaat, één regel lager.'],
    ['+', 'catch { kosten = 0; }', 1, 'Gaat er iets mis, dan is de verzending stilletjes gratis. Niemand ziet een foutmelding, ook het alarm niet. De fout is verstopt in plaats van opgelost.'],
    ['b', 'klanten.js'],
    ['+', 'db.query("SELECT * FROM klanten WHERE naam = \'" + naam + "\'")', 1, 'Tekst van buiten wordt in een databasevraag geplakt. Wie zijn naam slim kiest, kan alle klanten opvragen. Dit heet SQL-injectie. Geef de naam apart mee als parameter.'],
    ['b', 'verzending.test.js'],
    ['-', 'expect(verzendkosten(50, particulier)).toBe(0);', 1, 'De test op de grens is verdwenen. Juist die vangt de fout waar deze pagina mee begon. Een verwijderde test vraagt altijd om uitleg.'],
    ['+', 'expect(verzendkosten(60, particulier)).toBe(0);', 0, 'De test zelf klopt. Maar kijk wat hij vervangt, één regel hoger.'],
    ['+', 'expect(verzendkosten(121, zakelijk)).toBe(0);', 0, 'In orde. € 121 inclusief btw is precies € 100 zonder, dus dit test de nieuwe grens.']
  ];
  const veilig = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  $('verschil').innerHTML = VERSCHIL.map(([k, t], i) => k === 'b' ? `<p>${t}</p>` : `<button type="button" data-i="${i}" class="${k === '+' ? 'plus' : 'min'}" aria-label="${k === '+' ? 'Toegevoegd' : 'Verwijderd'}: ${veilig(t).replace(/"/g, '&quot;')}"><b>${k === '+' ? '+' : '−'}</b><span>${veilig(t)}</span></button>`).join('');
  let gevonden = new Set();
  const begin = () => { gevonden = new Set(); $('verschil').querySelectorAll('button').forEach(b => b.classList.remove('raak', 'in-orde', 'gemist')); $('diff-tekst').textContent = 'Nog 4 te vinden.'; };
  $('verschil').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const [, , fout, uitleg] = VERSCHIL[b.dataset.i];
    b.classList.remove('gemist'); b.classList.add(fout ? 'raak' : 'in-orde');
    if (fout) gevonden.add(b.dataset.i);
    $('diff-tekst').textContent = uitleg + (fout ? gevonden.size === 4 ? ' Dat waren ze alle vier. Toch waren alle tests groen, dus zonder jou waren deze fouten niet opgevallen.' : ` Nog ${4 - gevonden.size} te vinden.` : '');
  });
  $('diff-toon').addEventListener('click', () => { $('verschil').querySelectorAll('button').forEach(b => { if (VERSCHIL[b.dataset.i][2] && !gevonden.has(b.dataset.i)) b.classList.add('gemist'); }); $('diff-tekst').textContent = gevonden.size === 4 ? 'Je had ze al allemaal.' : 'De oranje regels had je nog niet. Klik erop voor de uitleg.'; });
  $('diff-opnieuw').addEventListener('click', begin); begin();

  /* ---- hoeveel ruimte: x = hoe laat merk je een fout, y = hoe erg, allebei 0 tot 1 ---- */
  const LOS = 'Laat hem gaan', KIJK = 'Achteraf nakijken', MEE = 'Samen, stap voor stap', ZELF = 'Jij beslist, hij bereidt voor';
  const KLUSSEN = [
    ['Tekst op een knop', .08, .07, LOS, 'Je ziet het meteen en verandert het in een minuut terug. Een blik op de schermafbeelding is genoeg.'],
    ['Wegwerpscript', .28, .2, LOS, 'Het draait één keer op een kopie van de gegevens. Controleer de uitkomst, niet de schoonheid van de code.'],
    ['Pakketten bijwerken', .4, .41, KIJK, 'De tests vangen het meeste. Lees wat er in de nieuwe versie is veranderd, en rol uit in stappen.'],
    ['Nieuw scherm', .2, .53, KIJK, 'Laat hem bouwen tegen een schets en controleren met schermafbeeldingen. Jij kijkt naar het geheel en klikt het door.'],
    ['Oude code opruimen', .82, .3, KIJK, 'Het gedrag mag niet veranderen. Leg dat eerst vast in tests, anders merk je pas maanden later wat er verdween.'],
    ['Prijsregel', .56, .68, MEE, 'Een fout kost geld en valt niet op. Schrijf zelf de voorbeelden op de grens, en lees elke regel.'],
    ['Inloggen en rechten', .86, .84, MEE, 'Een lek merk je pas als iemand het gebruikt. Gebruik een bestaande, geteste oplossing en laat een tweede mens meekijken.'],
    ['Klantgegevens omzetten', .5, .93, ZELF, 'Niet terug te draaien. Laat de agent het script en de controle schrijven, oefen op een kopie, en druk zelf op de knop.']
  ];
  let klus = 5;
  function veld() {
    const svg = $('veld'), breed = svg.clientWidth || 600, smal = breed < 480, W = smal ? 360 : 640, H = smal ? 380 : 440, maat = Math.max(15, 14.5 * W / breed), X = x => 34 + x * (W - 74), Y = y => H - 44 - y * (H - 84);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const as = `style="font-size:${smal ? 14 : 16}px;font-weight:600"`;
    svg.innerHTML = `<defs><linearGradient id="verloop" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#b8efcd"/><stop offset=".5" stop-color="#fff0b0"/><stop offset="1" stop-color="#ffb8ad"/></linearGradient></defs><rect x="24" y="6" width="${W - 30}" height="${H - 36}" rx="8" fill="url(#verloop)"/>` +
      `<text x="24" y="${H - 8}" ${as}>meteen merkbaar</text><text x="${W - 6}" y="${H - 8}" text-anchor="end" ${as}>pas veel later →</text><text transform="translate(15 ${H - 34}) rotate(-90)" ${as}>onschuldig</text><text transform="translate(15 8) rotate(-90)" text-anchor="end" ${as}>niet terug te draaien →</text>` +
      KLUSSEN.map(([n, x, y], i) => bordje({ x: X(x), y: Y(y), n: i + 1, naam: smal ? '' : n, maat, aan: i === klus, links: x > .5 })).join('');
    $('klus-naam').textContent = KLUSSEN[klus][0]; $('klus-stand').textContent = KLUSSEN[klus][3]; $('klus-tekst').textContent = KLUSSEN[klus][4];
    [...$('klus-lijst').children].forEach((k, i) => k.setAttribute('aria-pressed', i === klus));
  }
  $('veld').parentNode.insertAdjacentHTML('beforeend', '<div class="cijferlijst" id="klus-lijst"></div>');
  $('klus-lijst').innerHTML = KLUSSEN.map(([n], i) => `<button type="button"><b>${i + 1}</b>${n}</button>`).join('');
  [...$('klus-lijst').children].forEach((k, i) => k.addEventListener('click', () => { klus = i; veld(); }));
  $('veld').addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) { klus = g.dataset.cijfer - 1; veld(); } });

  /* ---- drie eigenschappen ---- */
  const drie = [...$('drietal').children];
  const drietal = () => {
    const [geheim, vreemd, uit] = drie.map(b => b.getAttribute('aria-pressed') === 'true');
    $('drie-tekst').textContent = geheim && vreemd && uit ? 'Gevaarlijk. Een vreemde kan in een bericht zetten wat de agent moet opsturen, en de agent kan bij die gegevens én ze naar buiten sturen.'
      : !geheim ? 'Er valt niets te stelen. Bijvoorbeeld: een agent die op internet zoekt, zonder toegang tot klantgegevens.'
        : !vreemd ? 'Alle tekst komt van je eigen team. Let op: ook een pakket, een webpagina of een bugmelding telt als tekst van een vreemde.' : 'Hij kan misleid worden, maar niets versturen. Een afgesloten omgeving zonder internet werkt zo. Fouten binnen die omgeving blijven mogelijk.';
  };
  drie.forEach(b => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); drietal(); })); drietal();

  /* ---- de wachtrij: M/M/1 met vier uur nakijken per dag ---- */
  function rij() {
    const l = +$('per-dag').value, m = +$('minuten').value, mu = 240 / m, vast = l >= mu, L = vast ? (l - mu) * 20 : l / (mu - l), W = vast ? 0 : 1 / (mu - l);
    $('o-per-dag').textContent = l; $('o-minuten').textContent = m + ' minuten';
    const bezet = Math.round(l / mu * 100), aantal = Math.round(L), cap = komma(mu).replace(',0', '');
    $('rij-tekst').textContent = l > mu ? `Het team kan er ${cap} per dag aan, en er komen er ${l} binnen. Na vier weken wachten er ${aantal}. Harder schrijven maakt de rij alleen langer.`
      : l === mu ? `Er komt precies zoveel binnen als het team aankan. Eén drukke dag haal je dan nooit meer in, en de rij groeit door.`
        : `Het team is voor ${bezet}% bezet. Er zijn gemiddeld ${komma(L).replace(',0', '')} wijzigingen onderweg, en van indienen tot goedkeuren duurt het gemiddeld ${W < 1 ? komma(W * 8) + ' werkuren' : komma(W).replace(',0', '') + (W.toFixed(1) === '1.0' ? ' werkdag' : ' werkdagen')}.`;
    const svg = $('rij'), n = Math.min(120, l === mu ? 60 : aantal), K = 15;
    svg.setAttribute('viewBox', '0 0 400 236');
    svg.innerHTML = reeks(n, i => `<rect x="${372 - (i % K) * 26}" y="${206 - Math.floor(i / K) * 25}" width="22" height="20" rx="3" fill="${l >= mu ? '#ff9f8c' : '#c9b7ff'}" stroke="${T}" stroke-width="1.5"/>`) + (n ? '' : `<text x="200" y="120" text-anchor="middle" style="font-size:18px;font-weight:600">Bijna niets wacht</text>`) + `<path d="M4 231H396" stroke="${T}" stroke-width="5"/>`;
  }
  function amdahl() {
    const a = $('am-a').value / 100, s = +$('am-s').value, S = 1 / (1 - a + a / s);
    $('o-am-a').textContent = $('am-a').value + '%'; $('o-am-s').textContent = s + ' keer';
    $('am-tekst').textContent = `Het geheel gaat ${komma(S, 2)} keer zo snel. Ook met oneindig snel schrijven kom je niet verder dan ${komma(1 / (1 - a), 2)}.`;
  }

  /* ---- tabbladen en kopieerknoppen ---- */
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-tab]').forEach(k => k.setAttribute('aria-pressed', k === b));
    document.querySelectorAll('[data-blad]').forEach(k => { k.hidden = k.dataset.blad !== b.dataset.tab; });
  }));
  document.querySelectorAll('.kopieer').forEach(k => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Kopieer'; k.append(b);
    b.addEventListener('click', async () => {
      const pre = k.querySelector('pre');
      try { await navigator.clipboard.writeText(pre.textContent); b.textContent = 'Gekopieerd'; }
      catch { getSelection().selectAllChildren(pre); b.textContent = 'Geselecteerd'; }
      setTimeout(() => { b.textContent = 'Kopieer'; }, 1800);
    });
  });

  ['k-p', 'k-k', 'k-c'].forEach(i => $(i).addEventListener('input', kans)); ['per-dag', 'minuten'].forEach(i => $(i).addEventListener('input', rij)); ['am-a', 'am-s'].forEach(i => $(i).addEventListener('input', amdahl));
  addEventListener('resize', () => { lus(); veld(); });
  opdracht(); kans(); rij(); amdahl(); lus(); veld();
})();
