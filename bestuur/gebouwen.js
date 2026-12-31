/* Zes opengewerkte gebouwen, en in welke volgorde ze bij een conflict aan zet zijn. Elke instelling houdt haar eigen kleur. */
(function () {
  'use strict';
  const { $, altijd, breed, zet, zetel, INKT, VEL } = Teken;
  const G = {
    tk: ['Tweede Kamer', '#2f9e8f', '#d5f0eb', '150 gekozen leden. Zij controleren het kabinet, mogen wetten wijzigen en zelf voorstellen maken. Zonder haar steun kan een minister niet aanblijven.'],
    ek: ['Eerste Kamer', '#7b4fc9', '#e8defa', '75 leden, gekozen door de Provinciale Staten en vier kiescolleges. Zij vergaderen doorgaans één dag per week en mogen een wet aannemen of verwerpen, niet veranderen.'],
    kab: ['Kabinet', '#e8862e', '#fde6cf', 'De ministers en staatssecretarissen, met de minister-president als voorzitter. Zij maken beleid, dienen de meeste wetten in en voeren ze uit. Een minister mag geen Kamerlid zijn.'],
    rvs: ['Raad van State', '#c79a00', '#fbf0c4', 'Adviseert over elk wetsvoorstel van de regering, voordat de Kamer het ziet. Het advies is openbaar en niet bindend. Een andere afdeling is de hoogste rechter in geschillen met de overheid.'],
    rech: ['Rechter', '#2f6fd0', '#d9e6fb', 'Beslist in geschillen en toetst of de overheid zich aan de wet houdt. Rechters worden voor het leven benoemd, tot hun zeventigste, zodat niemand ze om een uitspraak kan ontslaan.'],
    kon: ['Koning', '#c2408f', '#f9dcec', 'Vormt samen met de ministers de regering en ondertekent wetten. De ministers zijn verantwoordelijk voor wat hij doet, en dus beslist hij zelf niets.'],
  };
  const VOLG = ['tk', 'ek', 'kab', 'rvs', 'rech', 'kon'];
  const Z = {
    vertrouwen: ['Een minister verliest het vertrouwen', ['tk', 'kab'], ['De Tweede Kamer neemt een motie van wantrouwen aan. Daarvoor is een gewone meerderheid genoeg.', 'De minister stapt op, of het hele kabinet. Dit staat in geen enkele wet. Het is een gewoonte die ontstond na conflicten in 1866 en 1868.'], 'Meestal wacht een minister of staatssecretaris de stemming niet af en stapt die al eerder op. Tegen een heel kabinet werd zo’n motie één keer aangenomen, in 1939.'],
    ontbinden: ['Het kabinet wil nieuwe verkiezingen', ['kab', 'kon', 'tk'], ['De ministers besluiten de Tweede Kamer te ontbinden.', 'De Koning en een minister tekenen het besluit.', 'Binnen drie maanden is er een nieuwe Kamer.'], 'Zo houden Kamer en kabinet elkaar in evenwicht. Over hetzelfde conflict mag het maar één keer; ook dat is een ongeschreven regel.'],
    fout: ['De Eerste Kamer vindt een fout in een wet', ['ek', 'kab', 'tk', 'ek'], ['De Eerste Kamer mag de tekst niet veranderen en dreigt tegen te stemmen.', 'De minister belooft een reparatiewet, een novelle.', 'De Tweede Kamer stemt over die reparatie.', 'Pas daarna stemt de Eerste Kamer over beide.'], 'De novelle is een omweg om toch te kunnen wijzigen. Verderop zie je hoe dat in april 2026 misliep.'],
    recht: ['Een wet botst met een grondrecht', ['rech', 'kab', 'tk', 'ek'], ['De rechter mag een wet niet aan de Grondwet toetsen. Dat verbiedt artikel 120. Aan verdragen, zoals dat over de rechten van de mens, mag het wel. Botst een wet met zo’n verdrag, dan past de rechter die wet niet toe.', 'Het kabinet past zijn beleid aan of stelt een nieuwe wet voor.', 'De Tweede Kamer beslist.', 'De Eerste Kamer ook.'], 'Het kabinet wil het verbod deels opheffen. De Raad van State adviseerde daar in december 2026 over; het voorstel moet nog door beide Kamers, twee keer.'],
    grondwet: ['De Grondwet moet anders', ['rvs', 'tk', 'ek', 'tk', 'ek', 'kon'], ['De Raad van State adviseert.', 'De Tweede Kamer stemt, gewone meerderheid.', 'De Eerste Kamer stemt, gewone meerderheid. Dan volgt eerst een Tweede Kamerverkiezing.', 'De nieuwe Tweede Kamer stemt opnieuw. Nu is tweederde nodig.', 'De Eerste Kamer ook, met tweederde.', 'De Koning en de ministers tekenen.'], 'De kiezer zit er bewust tussen. Zo ligt een bindend referendum sinds januari 2025 bij de Eerste Kamer, voor de laatste stemming.'],
    koning: ['De Koning wil een wet niet tekenen', ['kon', 'kab', 'tk'], ['Zonder de handtekening van de Koning is er geen wet.', 'De ministers zijn verantwoordelijk voor alles wat de Koning doet. Zijn weigering is dus meteen hun probleem.', 'De Kamer roept niet de Koning maar het kabinet ter verantwoording.'], 'Daarom blijft het bij een theoretische mogelijkheid.'],
  };
  let gekozen = 'tk', zaak = null;
  const vak = (x, y, w, h, k, l = INKT, d = 2, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${k}" stroke="${l}" stroke-width="${d}"/>`;
  const pop = (x, y, k, m = 1) => `<path d="M${x - 9 * m} ${y + 22 * m}Q${x - 9 * m} ${y + 6 * m} ${x} ${y + 6 * m}T${x + 9 * m} ${y + 22 * m}Z" fill="${k}" stroke="${INKT}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="${7 * m}" fill="#f6d7bd" stroke="${INKT}" stroke-width="1.6"/>`;
  // elk gebouw is 300 bij 210, met de vloer op 196
  const DAK = { tk: 'M10 62L150 40L290 62Z', ek: 'M10 62L60 18H240L290 62Z', kab: 'M88 62V40Q88 26 150 8Q212 26 212 40V62Z', rvs: 'M10 62H290L262 34H38Z', rech: 'M10 62L150 12L290 62Z', kon: 'M10 62V44H100L150 10L200 44H290V62Z' };
  const BIN = {
    tk: k => { let s = ''; [[42, 9], [66, 13], [90, 17]].forEach(([r, n]) => { for (let i = 0; i < n; i++) { const h = Math.PI * (.06 + .88 * i / (n - 1)); s += `<circle cx="${(150 + r * 1.32 * Math.cos(h)).toFixed(1)}" cy="${(184 - r * Math.sin(h)).toFixed(1)}" r="6.500" fill="${k}" stroke="${INKT}" stroke-width="1.4"/>`; } }); return s + vak(134, 170, 32, 26, '#fff') + pop(150, 154, '#fff', .8); },
    ek: k => { let s = ''; for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { s += `<circle cx="${28 + r * 23}" cy="${84 + i * 20}" r="8" fill="${k}" stroke="${INKT}" stroke-width="1.4"/><circle cx="${272 - r * 23}" cy="${84 + i * 20}" r="8" fill="${k}" stroke="${INKT}" stroke-width="1.4"/>`; } return s + vak(118, 92, 64, 22, '#fff') + pop(150, 78, '#fff', .8) + vak(138, 144, 24, 52, '#fff'); },
    kab: k => { let s = ''; for (let i = 0; i < 7; i++) s += pop(48 + i * 34, 96, k); s += `<ellipse cx="150" cy="142" rx="126" ry="24" fill="#fff" stroke="${INKT}" stroke-width="2"/>`; for (let i = 0; i < 6; i++) s += `<rect x="${58 + i * 34}" y="134" width="14" height="10" fill="#fbe9d8" stroke="${INKT}" stroke-width="1"/>`; return s + `<path d="M70 166V196M230 166V196" stroke="${INKT}" stroke-width="5"/>`; },
    rvs: k => { let s = ''; [40, 125, 210].forEach(x => { s += pop(x + 25, 104, k) + vak(x - 8, 128, 66, 8, '#fff') + `<path d="M${x} 136V196M${x + 50} 136V196" stroke="${INKT}" stroke-width="3"/>` + vak(x + 2, 112, 12, 16, '#fff', INKT, 1.4); }); return s + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => vak(24 + i * 28.500, 70, 22, 16, i % 2 ? '#fff' : k, INKT, 1.4)).join(''); },
    rech: k => pop(90, 98, INKT) + pop(150, 90, INKT) + pop(210, 98, INKT) + vak(56, 122, 188, 24, k) + vak(66, 146, 168, 50, '#fff') + `<path d="M150 154V184M128 162H172M128 162L120 176H136ZM172 162L164 176H180Z" fill="none" stroke="${INKT}" stroke-width="2.4" stroke-linejoin="round"/>` + pop(30, 158, '#fff') + pop(270, 158, '#fff'),
    kon: k => pop(150, 98, k, 1.3) + `<path d="M140 92L139 80L145 85L150 77L155 85L161 80L160 92Z" fill="#ffd54a" stroke="${INKT}" stroke-width="1.6"/>` + vak(86, 134, 128, 12, '#fff') + `<path d="M98 146V196M202 146V196" stroke="${INKT}" stroke-width="5"/>` + `<path d="M120 128H156L160 134H116Z" fill="#fff" stroke="${INKT}" stroke-width="1.6"/><path d="M164 112L150 131" stroke="#d3202f" stroke-width="4" stroke-linecap="round"/>` + vak(24, 78, 34, 50, '#fff') + vak(242, 78, 34, 50, '#fff'),
  };
  function huis(id, x, y, m, nr) {
    const [naam, k, licht] = G[id], stap = zaak ? Z[zaak][1].map((s, i) => s === id ? i + 1 : 0).filter(Boolean) : [], uit = zaak && !stap.length;
    return `<g transform="translate(${x} ${y}) scale(${m})" data-huis="${id}" style="cursor:pointer" opacity="${uit ? .35 : 1}"><path d="${DAK[id]}" fill="${k}" stroke="${INKT}" stroke-width="2.4" stroke-linejoin="round"/>${vak(10, 62, 280, 136, licht, id === gekozen && !zaak ? '#d3202f' : INKT, id === gekozen && !zaak ? 5 : 2.4)}${BIN[id](k)}<path d="M0 199H300" stroke="${INKT}" stroke-width="4"/>` +
      stap.map((n, i) => `<circle cx="${28 + i * 46}" cy="42" r="21" fill="#d3202f" stroke="#fff" stroke-width="3"/><text x="${28 + i * 46}" y="50" text-anchor="middle" style="font-size:23px;font-weight:600;fill:#fff">${n}</text>`).join('') + `</g>`;
  }
  function plaat() {
    const el = $('gebouwen'), w = breed(el), kol = w < 620 ? 2 : 3, vakw = w / kol, m = (vakw - 22) / 300, hoog = 200 * m + 52; let s = `<rect width="${w}" height="${hoog * 6 / kol + 14}" rx="12" fill="${VEL}"/>`;
    VOLG.forEach((id, i) => { const x = (i % kol) * vakw + 11, y = Math.floor(i / kol) * hoog + 10; s += huis(id, x, y, m, i + 1) + `<text x="${x + 150 * m}" y="${y + 200 * m + 24}" text-anchor="middle" style="font-size:16px;font-weight:600">${G[id][0]}</text>`; });
    zet(el, w, hoog * 6 / kol + 14, s);
    $('gebouw-tekst').innerHTML = zaak ? `<h3>${Z[zaak][0]}</h3><ol>${Z[zaak][2].map(r => `<li>${r}</li>`).join('')}</ol><p style="margin-top:10px">${Z[zaak][3]}</p>` : `<h3>${G[gekozen][0]}</h3><p>${G[gekozen][3]}</p>`;
  }
  $('zaken').innerHTML = Object.entries(Z).map(([k, z]) => `<button type="button" data-zaak="${k}" aria-pressed="false">${z[0]}</button>`).join('');
  $('zaken').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; zaak = zaak === b.dataset.zaak ? null : b.dataset.zaak; $('zaken').querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k.dataset.zaak === zaak)); plaat(); });
  $('gebouwen').addEventListener('click', e => { const g = e.target.closest('[data-huis]'); if (!g) return; gekozen = g.dataset.huis; zaak = null; $('zaken').querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', false)); plaat(); });
  altijd(plaat);
})();
