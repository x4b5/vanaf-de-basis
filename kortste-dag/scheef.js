/* De aarde op de kortste dag van het noordelijk halfrond, met een zelf gekozen helling en breedtegraad. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const RAD = Math.PI / 180;
  /* lengte van de dag in uren; -0,833 graden is de zonsrand met de breking van de lucht, net als bij de tijden hierboven */
  function daglengte(breedte, decl) {
    const b = Math.min(breedte, 89.999) * RAD, d = decl * RAD;
    const c = (Math.sin(-.833 * RAD) - Math.sin(b) * Math.sin(d)) / (Math.cos(b) * Math.cos(d));
    return c >= 1 ? 0 : c <= -1 ? 24 : 2 * Math.acos(c) / RAD / 15;
  }
  const duur = u => { const m = Math.round(u * 60); return Math.floor(m / 60) + ' uur' + (m % 60 ? ' en ' + m % 60 + ' min' : ''); };
  const PLEK = { 0: 'evenaar', 40: '40° · Madrid', 52: '52° · Utrecht', 60: '60° · Oslo', 71: '71° · Noordkaap', 90: 'noordpool' };

  const DELEN = [
    ['Noordpool', 'Hier steekt de aardas uit de aarde. De aarde draait elke dag één keer om die lijn. De stippellijn laat zien hoe rechtop zou zijn.'],
    ['Jouw plek', 'Dit punt legt elke dag de hele band af. Hoe groter het donkerblauwe stuk, hoe langer de nacht.'],
    ['Evenaar', 'De evenaar ligt altijd half in het licht. Daarom duurt de dag daar het hele jaar ongeveer 12 uur.'],
    ['Nachtkant', 'De helft van de aarde die van de zon af staat, is donker. Welke plekken daar liggen, hangt af van de scheve stand.']
  ];
  let gekozen = 1;

  function teken() {
    const hoek = Number($('hoek').value), br = Number($('breedte').value);
    const kort = daglengte(br, -hoek), lang = daglengte(br, hoek);
    $('o-hoek').textContent = hoek.toLocaleString('nl-NL') + '°';
    $('o-breedte').textContent = PLEK[br] || br + '° noorderbreedte';
    $('b-kort').textContent = duur(kort);
    $('b-lang').textContent = duur(lang);
    $('bol-tekst').textContent = kort === 0 ? 'De hele cirkel ligt in het donker. De zon komt deze dag niet op.'
      : hoek < 1 ? 'De aarde staat rechtop. Elke cirkel ligt half in het licht, waar je ook woont en welke dag het ook is.'
        : lang - kort < 1 ? 'Zo dicht bij de evenaar merk je bijna niets van de scheve stand.'
          : `Tussen de kortste en de langste dag zit hier ${duur(lang - kort)}.`;

    /* bol met straal 1 om (0,0); het licht komt van links, de noordpool helt ervan weg, dus naar rechts */
    const svg = $('bol'), smal = svg.clientWidth < 640, B = smal ? 520 : 1100, H = smal ? 400 : 440, R = smal ? 138 : 160, cx = smal ? 325 : 640, cy = H / 2, a = hoek * RAD;
    const maat = Math.max(17, 14.5 / ((svg.clientWidth || B) / B)), { pad, rond, ster, zon, verloop } = window.Teken, { bordje } = window.Helder;
    const as = [Math.sin(a), -Math.cos(a)]; // richting van de noordpool op het scherm
    const dwars = [Math.cos(a), Math.sin(a)];
    const h = Math.sin(br * RAD) * R, r = Math.cos(br * RAD) * R;
    const mid = [cx + as[0] * h, cy + as[1] * h];
    /* de breedtecirkel staat precies op zijn kant; een klein beetje kantelen maakt hem zichtbaar als ellips */
    const punt = t => { const p = Math.cos(t) * r, q = Math.sin(t) * r * .2; return [mid[0] + dwars[0] * p - as[0] * q, mid[1] + dwars[1] * p - as[1] * q]; };
    const boog = (van, tot) => { let d = ''; for (let i = 0; i <= 40; i++) { const [x, y] = punt(van + (tot - van) * i / 40); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; };
    /* het deel met daglicht is de kant naar de zon: links, dus rond t = pi */
    const half = Math.PI * kort / 24;
    const band = (soort, d) => `<path class="b-omlijn" d="${d}"/><path class="${soort}" d="${d}"/>`;
    const dag = kort > 0 ? band('b-dag', boog(Math.PI - half, Math.PI + half)) : '';
    const nacht = kort < 24 ? band('b-nacht', boog(Math.PI + half, 3 * Math.PI - half)) : '';
    /* de breedtelijnen, alleen de voorkant */
    const lijn = graden => {
      const h = Math.sin(graden * RAD) * R, r = Math.cos(graden * RAD) * R; let d = '';
      for (let i = 0; i <= 40; i++) { const t = -Math.PI + Math.PI * i / 40, p = Math.cos(t) * r, q = Math.sin(t) * r * .2; d += `${i ? 'L' : 'M'}${(cx + as[0] * h + dwars[0] * p - as[0] * q).toFixed(1)} ${(cy + as[1] * h + dwars[1] * p - as[1] * q).toFixed(1)}`; }
      return d;
    };
    const [px, py] = punt(Math.PI), zonR = smal ? 74 : 130, uit = R + 34;
    const pool = [cx + as[0] * uit, cy + as[1] * uit], zuid = [cx - as[0] * uit, cy - as[1] * uit];
    const ev = [cx - dwars[0] * R * .6 + as[0] * R * .16, cy - dwars[1] * R * .6 + as[1] * R * .16];
    /* sterren achter de nachtkant, stralen van de zon naar de dagkant */
    const rnd = window.Teken.dobbel(5); let sterren = '', stralen = '';
    for (let i = 0; i < (smal ? 14 : 40); i++) { const x = cx + 60 + rnd() * (B - cx - 70), y = 14 + rnd() * (H - 28); if (Math.hypot(x - cx, y - cy) > R + 18) sterren += ster(x, y, .7 + rnd() * .7); }
    for (let i = -3; i <= 3; i++) { const y = cy + i * R * .3, x = cx - Math.sqrt(R * R - (y - cy) ** 2) - 14; stralen += `M${zonR * 1.75 + 8} ${y}H${x}m-11 -7l11 7l-11 7`; }
    /* landen, in een bol met straal 100 die met de as meedraait */
    const land = `<g transform="translate(${cx} ${cy}) rotate(${hoek}) scale(${R / 100})">` + pad('M-30 -38Q-10 -46 10 -38L28 -34Q36 -14 48 -8Q40 8 28 18Q26 40 10 58Q0 62 -4 48Q-6 24 -12 8Q-34 8 -42 -6Q-42 -26 -30 -38Z', '#ffd98a') + pad('M-42 -6Q-34 8 -12 8Q-6 24 -4 48Q0 62 10 58Q26 40 28 18Q40 8 48 -8L36 -10Q0 -4 -42 -6Z', '#7cc968') +
      pad('M-32 -48L-28 -58Q-16 -62 -12 -72Q0 -84 14 -86Q40 -84 56 -66L70 -46Q60 -38 52 -30Q40 -32 36 -42Q20 -42 14 -50L6 -48Q-4 -54 -12 -52Q-20 -44 -32 -48Z', '#7cc968') + pad('M-34 -72q4 -8 9 -6q2 8 -5 14q-8 0 -4 -8Z', '#7cc968') + pad('M-100 -26Q-80 -16 -76 4Q-80 24 -94 36L-110 0Z', '#7cc968') + pad('M52 24q6 -4 6 4q-2 14 -8 14q-4 -8 2 -18Z', '#7cc968') + pad('M-50 86Q0 76 50 86L30 104H-30Z', '#ffffff') + pad('M-26 -97Q0 -86 26 -97L0 -108Z', '#ffffff') + '</g>';
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    svg.innerHTML = `<defs><clipPath id="k-bol"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>${verloop('v-ruimte', [['#fff0b8', 0], ['#ffd9b0', smal ? .3 : .36], ['#a9b4f0', smal ? .62 : .58], ['#4a60b8', 1]], true)}</defs>
      <rect width="${B}" height="${H}" fill="url(#v-ruimte)"/>${sterren}${zon(0, cy, zonR, 24)}
      ${pad(stralen, 'none', 4, '#ff9a3c')}
      <path class="b-as" d="M${zuid}L${pool}"/>
      <path class="b-recht" d="M${cx} ${cy - uit}V${cy + uit}"/>
      ${rond(cx, cy, R + 7, 'rgb(255 255 255 / .45)') + rond(cx, cy, R, '#6cc4f2')}
      <g clip-path="url(#k-bol)">${land}${[-60, -30, 30, 60].map(g => `<path class="b-lijn" d="${lijn(g)}"/>`).join('')}<path class="b-evenaar" d="${lijn(0)}"/>
      <rect x="${cx}" y="0" width="${R + 2}" height="${H}" fill="#1f2a72" fill-opacity=".62"/></g>
      ${nacht}${dag}
      <circle class="b-jij" cx="${px}" cy="${py}" r="9"/>` +
      [[pool[0] + as[0] * 14, Math.max(maat, pool[1] + as[1] * 2), null],
        [px - (smal ? 46 : 70), py - (br > 60 ? 44 : 30), [px, py], true],
        [ev[0] - R * .05, ev[1] + R * .42, ev, true],
        [cx + R * (smal ? .62 : .3), cy + R * .55, null]
      ].map(([x, y, naar, links], i) => bordje({ x, y, n: i + 1, naam: smal ? '' : DELEN[i][0], naar, links, maat, aan: i === gekozen })).join('');
    $('bol-uitleg').textContent = DELEN[gekozen][1];
    $('bol-lijst').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === gekozen));
  }
  ['hoek', 'breedte'].forEach(id => $(id).addEventListener('input', teken));
  DELEN.forEach(([naam], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = `<b>${i + 1}</b>${naam}`;
    b.addEventListener('click', () => { gekozen = i; teken(); });
    $('bol-lijst').append(b);
  });
  $('bol').addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) { gekozen = g.dataset.cijfer - 1; teken(); } });
  addEventListener('resize', teken);
  $('echt').addEventListener('click', () => { $('hoek').value = 23.4; $('breedte').value = 52; teken(); });
  teken();
})();
