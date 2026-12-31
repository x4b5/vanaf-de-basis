/* De rekenmodellen en berichten in de verdieping. */
(function () {
  'use strict';
  const { model, grafiek, komma, zet } = window.Diep, reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)), GROEN = '#00a86b', ROOD = '#e5432f', GEEL = '#ffd84a';

  model('g-net', ['net-k', 'net-m'], ({ 'net-k': k, 'net-m': m }, svg) => {
    grafiek(svg, { x: [2, 20], y: [0, 400], titel: 'werk, in losse koppelingen', xas: [[2, '2'], [8, '8'], [14, '14'], [20, '20']], yas: [[0, '0'], [200, '200'], [400, '400']], lijnen: [{ p: reeks(37, i => [2 + i / 2, (2 + i / 2) ** 2]), kleur: ROOD }, { p: [[2, 4 * k], [20, 40 * k]], kleur: GROEN }], punten: [{ x: m, y: m * m, kleur: ROOD }, { x: m, y: 2 * k * m, kleur: GROEN }] });
    zet('o-net-k', komma(k, k % 1 ? 1 : 0) + ' keer zoveel'); zet('o-net-m', m);
    const los = m * m, st = 2 * k * m;
    zet('t-net', `Zonder standaard ${los} (rood), met standaard ${komma(st, 0)} (groen). ` + (st < los ? `De standaard loont.` : st === los ? 'Precies gelijk.' : `De standaard loont pas bij meer dan ${komma(2 * k, 0)} apps en evenveel diensten.`));
  });

  model('g-aanval', ['aanval-p', 'aanval-n'], ({ 'aanval-p': p, 'aanval-n': n }, svg) => {
    const P = q => (1 - (1 - p / 100) ** q) * 100;
    grafiek(svg, { x: [0, 500], y: [0, 100], titel: 'kans op minstens één succes, in procent', xas: [[0, '0'], [250, '250'], [500, '500 pogingen']], yas: [[0, '0'], [50, '50'], [100, '100']], lijnen: [{ p: reeks(101, i => [i * 5, P(i * 5)]), kleur: ROOD, vlak: true }], punten: [{ x: n, y: P(n), kleur: GEEL }] });
    zet('o-aanval-p', komma(p) + '%'); zet('o-aanval-n', n);
    zet('t-aanval', `De verdediging houdt ${komma(100 - p)}% tegen. Na ${n} ${n === 1 ? 'poging' : 'pogingen'} is de aanval toch met ${komma(P(n), 0)}% kans een keer gelukt.`);
  });

  model('g-keten', ['keten-p', 'keten-n'], ({ 'keten-p': p, 'keten-n': n }, svg) => {
    const S = q => (p / 100) ** q * 100;
    grafiek(svg, { x: [1, 50], y: [0, 100], titel: 'hele taak goed, in procent', xas: [[1, '1'], [25, '25'], [50, '50 stappen']], yas: [[0, '0'], [50, '50'], [100, '100']], lijnen: [{ p: reeks(50, i => [i + 1, S(i + 1)]), kleur: GROEN, vlak: true }], punten: [{ x: n, y: S(n), kleur: GEEL }] });
    zet('o-keten-p', komma(p) + '%'); zet('o-keten-n', n); zet('t-keten', `Na ${n} ${n === 1 ? 'stap' : 'stappen'} is ${komma(S(n), 0)}% van de taken helemaal goed gegaan.`);
  });

  /* ingekort: de namen van de velden in _meta beginnen in het echt met io.modelcontextprotocol/ */
  const META = '"_meta": {\n      "…/protocolVersion": "2026-07-28",\n      "…/clientInfo": { "name": "ai-app" },\n      "…/clientCapabilities": {}\n    }';
  const BERICHT = [
    ['1. Welke tools?', `{\n  "jsonrpc": "2.0",\n  "id": 1,\n  "method": "tools/list",\n  "params": {\n    ${META}\n  }\n}`, 'De app vraagt welke tools er zijn. Ze mag eerst server/discover sturen om versie en mogelijkheden op te halen. Elke server moet dat ondersteunen, maar een app hoeft het niet te gebruiken.'],
    ['2. De lijst', '{\n  "jsonrpc": "2.0",\n  "id": 1,\n  "result": {\n    "resultType": "complete",\n    "tools": [{\n      "name": "mail_zoeken",\n      "description": "Zoek mails op tekst",\n      "inputSchema": {\n        "type": "object",\n        "properties": {\n          "tekst": { "type": "string" }\n        },\n        "required": ["tekst"]\n      }\n    }],\n    "ttlMs": 300000,\n    "cacheScope": "public"\n  }\n}', 'Naam, beschrijving en toegestane invoer, in JSON Schema. De app zet dit in het gesprek, zodat het model weet wat er kan. ttlMs zegt hoelang de lijst geldig blijft: hier vijf minuten.'],
    ['3. De aanroep', `{\n  "jsonrpc": "2.0",\n  "id": 2,\n  "method": "tools/call",\n  "params": {\n    "name": "mail_zoeken",\n    "arguments": { "tekst": "dinsdag" },\n    ${META}\n  }\n}`, 'Het model schreef de naam en de argumenten. De app controleert ze tegen het schema en verstuurt het verzoek. Het model zelf verstuurt niets.'],
    ['4. Het antwoord', '{\n  "jsonrpc": "2.0",\n  "id": 2,\n  "result": {\n    "resultType": "complete",\n    "content": [{\n      "type": "text",\n      "text": "Anna: Kun je dinsdag\n        om 10 uur langskomen? …"\n    }]\n  }\n}', 'De uitkomst is gewone tekst die in het gesprek komt. Hier staat niet bij of die tekst te vertrouwen is. Dat is het probleem van de volgende stappen.']];
  const toon = i => {
    document.getElementById('bericht').textContent = BERICHT[i][1]; zet('t-bericht', BERICHT[i][2]);
    document.querySelectorAll('#bericht-keus button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  };
  BERICHT.forEach(([naam], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = naam; b.addEventListener('click', () => toon(i)); document.getElementById('bericht-keus').append(b); });
  toon(0);
})();
