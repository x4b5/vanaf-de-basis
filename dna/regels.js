/* De tomaat en de Europese regels, en de grens die de lezer zelf trekt.
   De regels komen uit Verordening (EU) 2026/1388, die geldt vanaf 17 juli 2028. */
(function () {
  'use strict';
  const { pad, vak, rond, INKT, $ } = window.Dna, { reeks } = window.Helder;

  const tomaat = (x, y, r) => rond(x, y, r, '#f0483e') + `<ellipse cx="${x - r * 0.35}" cy="${y - r * 0.4}" rx="${r * 0.22}" ry="${r * 0.14}" fill="#ff9b8f"/>` + pad(`M${x} ${y - r * 0.62}l${-r * 0.5} ${-r * 0.2}l${r * 0.34} ${-r * 0.08}l${-r * 0.02} ${-r * 0.34}l${r * 0.26} ${r * 0.24}l${r * 0.36} ${-r * 0.2}l${-r * 0.14} ${r * 0.36}l${r * 0.24} ${r * 0.26}Z`, '#3f9a54');
  function oordeel() {
    const n = Number($('aantal').value), her = document.querySelector('input[name=herkomst]:checked').value, gif = $('spuit').checked, straks = document.querySelector('input[name=wanneer]:checked').value === 'straks';
    if (her === 'vreemd') return { etiket: true, zaad: true, kop: 'Strenge regels', tekst: 'De plant bevat DNA van een soort waarmee een tomaat niet kan kruisen. Daarvoor blijven de bestaande regels gelden: een risicobeoordeling, een vergunning en een vermelding op het etiket.' };
    if (!straks) return { etiket: true, zaad: true, kop: 'Strenge regels', tekst: 'Tot 17 juli 2028 telt de omvang van de aanpassing niet mee. Ook bij één veranderde letter zijn een vergunning en een etiket nodig.' };
    if (gif || n > 20) return { etiket: true, zaad: true, kop: 'Strenge regels', tekst: (gif ? 'Een plant die tegen onkruidverdelger kan, valt nooit onder de lichtere regels, hoe klein de aanpassing ook is.' : 'Meer dan twintig aanpassingen is te veel voor de lichtere categorie.') + ' Er is een vergunning nodig, en op het etiket moet staan dat het product genetisch gemodificeerd is.' };
    return { etiket: false, zaad: true, kop: 'Lichtere regels', tekst: 'De EU ziet deze tomaat als gelijkwaardig aan een plant uit gewone veredeling. Na een controle is er geen vergunning meer nodig. Op de zak met zaad staat de techniek vermeld, op de verpakking in de winkel niet.' };
  }
  function tekenRegels() {
    const o = oordeel(), n = Number($('aantal').value);
    $('o-aantal').textContent = n;
    let s = vak(0, 0, 640, 330, '#e3f3dc') + vak(0, 262, 640, 68, '#c9a27c');
    // de zak met zaad
    s += pad('M42 116q46 -14 122 0l10 150q-70 14 -142 0Z', '#f4dfb4', 4) + pad('M46 116l10 -26h94l10 26', '#e8cc94', 4) + vak(62, 150, 84, 74, '#fff', 5, 3) + tomaat(104, 178, 17) + vak(70, 203, 68, 14, '#8f1d5e', 3);
    // de kist met tomaten
    s += reeks(7, i => tomaat(262 + i * 54, 170 - (i % 2) * 8, 32)) + reeks(6, i => tomaat(290 + i * 54, 196, 32));
    s += vak(222, 198, 384, 30, '#d9a566', 3, 4) + vak(222, 236, 384, 30, '#d9a566', 3, 4) + vak(232, 192, 18, 82, '#b98247', 2, 4) + vak(578, 192, 18, 82, '#b98247', 2, 4);
    // het bordje
    s += pad('M414 150V104', 'none', 6) + vak(290, 18, 248, 88, '#fff', 8, 4) + `<text x="414" y="${o.etiket ? 52 : 70}" text-anchor="middle" class="bord">Tomaten</text>` + (o.etiket ? vak(300, 65, 228, 32, '#8f1d5e', 5) + '<text x="414" y="87" text-anchor="middle" class="ggo">genetisch gemodificeerd</text>' : '');
    $('winkel').innerHTML = s;
    $('regel-kop').textContent = o.kop; $('regel-tekst').textContent = o.tekst;
  }
  document.querySelectorAll('#tomaat input').forEach(k => k.addEventListener('input', tekenRegels));
  tekenRegels();

  const GRENS = [
    ['Een bacterie die insuline maakt', 'voor mensen met suikerziekte', 'Mag. Dit gebeurt al jaren, met een vergunning en in gesloten tanks.', true],
    ['Een tomaat met één letter anders', 'die daardoor beter tegen een ziekte kan', 'Mag, met een vergunning. Vanaf 17 juli 2028 gelden er lichtere regels.', true],
    ['De bloedcellen van een volwassene', 'die ernstig ziek is door sikkelcelziekte', 'Mag. Het middel is in februari 2024 in Europa goedgekeurd. Het Zorginstituut wil het pas in het basispakket als de prijs flink daalt.', true],
    ['De lever van een zieke baby', 'met een middel dat maar bij één kind past', 'Kan alleen als onderzoek. In de Verenigde Staten kreeg de eerste baby het in 2025.', true],
    ['Een embryo met een dodelijke ziekte', 'zodat ook de nakomelingen gezond blijven', 'Mag niet. De Embryowet verbiedt het als er een zwangerschap uit komt.', false],
    ['Een embryo, voor een langer kind', 'zonder medische reden', 'Mag niet. Het kan ook niet: met lengte hangen ruim twaalfduizend plaatsen in het DNA samen, die elk maar een klein beetje uitmaken. Eén aanpassing maakt een kind dus niet merkbaar langer.', false]
  ];
  const keus = GRENS.map(() => null);
  $('grens').innerHTML = GRENS.map((g, i) => `<li data-i="${i}"><p><b>${g[0]}</b> ${g[1]}</p><div class="twee" role="group" aria-label="${g[0]}"><button type="button" data-k="1" aria-pressed="false">Toestaan</button><button type="button" data-k="0" aria-pressed="false">Niet toestaan</button></div><p class="nl" aria-live="polite" hidden><b>Nu in Nederland:</b> ${g[2]}</p></li>`).join('');
  $('grens').addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return;
    const li = k.closest('li'), i = Number(li.dataset.i);
    keus[i] = k.dataset.k === '1';
    li.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === k));
    li.querySelector('.nl').hidden = false; li.classList.toggle('ja', keus[i]); li.classList.toggle('nee', !keus[i]);
    const open = keus.filter(v => v === null).length;
    if (open) { $('grens-tekst').textContent = `Nog ${open} ${open === 1 ? 'toepassing' : 'toepassingen'} te beoordelen.`; return; }
    const af = keus.map((v, j) => v !== GRENS[j][3] ? GRENS[j][0].toLowerCase() : '').filter(Boolean), ja = keus.filter(Boolean).length;
    $('grens-tekst').textContent = `Je staat ${ja} van de 6 toepassingen toe. ` + (af.length ? `Je wijkt af van de huidige regels bij: ${af.join(', ')}.` : 'Dat komt overeen met de huidige regels.');
  });
})();
