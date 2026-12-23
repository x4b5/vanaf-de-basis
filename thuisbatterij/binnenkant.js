/* De opengewerkte batterij: vijf lagen die je uit elkaar schuift, en één cel waarin je lithium heen en weer ziet gaan. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const DELEN = [
    ['De kap', 'Beschermt de binnenkant tegen stof, water en stoten. Er zit niets in dat stroom bewaart.'],
    ['De bewaker (BMS)', 'Een printplaat die spanning, stroom en temperatuur in de gaten houdt. Wordt iets te warm of te vol, dan schakelt hij de batterij uit. Let hierop bij het kopen: de brandweer noemt het als eerste.'],
    ['De cellen', 'Hier zit de stroom. In een batterij van 5 kWh zitten vaak 16 platte cellen achter elkaar, elk ongeveer 3,2 volt en 0,3 kWh. Eén cel is dus genoeg om een halve liter water vijf keer te koken.'],
    ['De omvormer', 'Batterijen en panelen werken met gelijkstroom, je stopcontacten met wisselstroom. De omvormer vertaalt, en bij elke vertaling gaat iets verloren als warmte. De ribbels voeren die warmte af. Bij sommige merken hangt hij los naast de batterij.'],
    ['De achterplaat', 'Hangt aan een muur die niet kan branden, met ruimte eromheen om af te koelen.']
  ];
  let gekozen = 2;

  // Een vlak dat schuin naar rechts wegloopt. (u, v) ligt op het vlak, d is de diepte.
  const P = (u, v, d = 0) => [u * 0.8 + d, 78 + v + u * 0.3 - d * 0.2];
  const PAPIER = 'var(--papier)', LICHT = 'url(#ets-licht)', HALF = 'url(#ets-half)', DIEP = 'url(#ets-diep)', VLAK = 'var(--laagvlak)';
  const vlak = (pts, vul, dik = 1.4) => `<path d="M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}Z" fill="${vul}" stroke="var(--inkt)" stroke-width="${dik}" stroke-linejoin="round"/>`;
  function blok(u, v, b, h, dik, d, voor = VLAK, boven = PAPIER, zij = HALF, lijn = 1.4) {
    return vlak([P(u + b, v, d), P(u + b, v, d + dik), P(u + b, v + h, d + dik), P(u + b, v + h, d)], zij, lijn) +
      vlak([P(u, v, d), P(u, v, d + dik), P(u + b, v, d + dik), P(u + b, v, d)], boven, lijn) +
      vlak([P(u, v, d), P(u + b, v, d), P(u + b, v + h, d), P(u, v + h, d)], voor, lijn);
  }
  const punt = (u, v, r, vul = PAPIER) => { const [x, y] = P(u, v); return `<ellipse cx="${x}" cy="${y}" rx="${r * 0.8}" ry="${r}" fill="${vul}" stroke="var(--inkt)" stroke-width="1.3"/>`; };
  const lijn = (pts, dik = 1) => `<path d="M${pts.map(([u, v]) => P(u, v).map(n => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="var(--inkt)" stroke-width="${dik}" stroke-linecap="round"/>`;
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  const LAGEN = [
    () => blok(0, 0, 200, 240, 12, 0) + lijn([[8, 8], [192, 8], [192, 232], [8, 232], [8, 8]], 0.8) + blok(76, 200, 48, 6, 2, -2, 'var(--accent)') +
      reeks(7, i => lijn([[70, 26 + i * 5], [130, 26 + i * 5]], 1.6)) + [[14, 14], [186, 14], [14, 226], [186, 226]].map(([u, v]) => punt(u, v, 3)).join(''),
    () => blok(10, 14, 180, 212, 5, 0) +
      reeks(6, i => lijn([[30 + i * 9, 80], [30 + i * 9, 96 + i * 5], [104 + i * 6, 96 + i * 5], [104 + i * 6, 146]], 0.9)) +
      blok(26, 34, 56, 44, 8, -8, DIEP) + reeks(6, i => lijn([[30 + i * 9, 79], [30 + i * 9, 86]], 2)) + blok(104, 34, 66, 26, 8, -8, HALF) +
      reeks(5, i => blok(106 + i * 13, 72, 8, 20, 6, -6, LICHT)) +
      blok(28, 156, 60, 46, 14, -14, LICHT) + lijn([[38, 160], [38, 186]], 2.4) + lijn([[60, 160], [60, 186]], 2.4) +
      blok(112, 150, 52, 52, 12, -12, 'url(#ets-vlak)') + [[18, 22], [182, 22], [18, 218], [182, 218]].map(([u, v]) => punt(u, v, 4)).join(''),
    () => { let s = ''; for (let r = 3; r >= 0; r--) for (let k = 0; k < 4; k++) { const u = 6 + k * 48, v = 8 + r * 57; s += blok(u, v, 44, 53, 46, 0, 'url(#ets-accent)', PAPIER, 'url(#ets-accent-diep)') + blok(u + 6, v + 8, 11, 6, 3, -3, PAPIER) + blok(u + 26, v + 8, 11, 6, 3, -3, DIEP) + vlak([P(u + 7, v + 24), P(u + 37, v + 24), P(u + 37, v + 44), P(u + 7, v + 44)], PAPIER, 0.9) + lijn([[u + 12, v + 31], [u + 32, v + 31]], 0.8) + lijn([[u + 12, v + 37], [u + 26, v + 37]], 0.8); } return s; },
    () => blok(10, 20, 180, 200, 12, 0) + reeks(12, i => blok(18 + i * 14, 28, 5, 120, 14, -14, PAPIER, PAPIER, HALF, 1)) +
      blok(26, 162, 70, 44, 14, -14, LICHT) + lijn([[34, 178], [42, 168], [52, 178], [62, 188], [72, 178]], 2) + blok(116, 162, 54, 44, 8, -8, DIEP) + punt(128, 214, 4) + punt(144, 214, 4) + punt(160, 214, 4),
    () => blok(0, 0, 200, 240, 8, 0) + blok(24, 60, 152, 12, 6, -6, LICHT) + blok(24, 168, 152, 12, 6, -6, LICHT) + reeks(3, i => punt(50 + i * 50, 66, 4, DIEP) + punt(50 + i * 50, 174, 4, DIEP)) +
      [[20, 20], [180, 20], [20, 220], [180, 220]].map(([u, v]) => punt(u, v, 6, DIEP)).join('')
  ];

  function teken() {
    const t = Number($('open').value) / 100, svg = $('lagen'), schaal = svg.clientWidth / 760, r = Math.max(15, 15 / schaal);
    // dichtgeklapt sluiten de lagen op elkaar aan; de cellen zijn 46 diep
    const dicht = [0, 14, 22, 74, 92], ver = [0, 118, 236, 398, 520];
    const x0 = 300 * (1 - t) + 22 * t;
    let uit = '';
    for (let i = 4; i >= 0; i--) {
      const d = dicht[i] + (ver[i] - dicht[i]) * t;
      const [mx, my] = P(100, [0, 14, 8, 20, 0][i], i === 2 ? 22 : 3);
      uit += `<g class="laag${i === gekozen ? ' aan' : ''}" data-deel="${i}" transform="translate(${(x0 + d).toFixed(1)} ${(44 - d * 0.06 - 8 * t).toFixed(1)})">${LAGEN[i]()}` +
        (t > 0.45 ? window.Plaat.label({ x: mx + 6, y: my - r - 26, n: i + 1, naar: [mx, my], maat: r * 1.15, aan: i === gekozen }) : '') + '</g>';
    }
    svg.innerHTML = uit;
    svg.classList.toggle('open', t > 0.45);
    $('o-open').textContent = t < 0.05 ? 'dicht' : t > 0.95 ? 'helemaal open' : Math.round(t * 100) + '% open';
    $('deel-naam').textContent = `${gekozen + 1}. ${DELEN[gekozen][0]}`;
    $('deel-tekst').textContent = DELEN[gekozen][1];
    document.querySelectorAll('#delen button').forEach((k, i) => k.setAttribute('aria-pressed', i === gekozen));
  }

  function kies(i) { gekozen = i; if (Number($('open').value) < 50) $('open').value = 100; teken(); }
  $('delen').innerHTML = DELEN.map((d, i) => `<button type="button" aria-pressed="false"><b>${i + 1}</b>${d[0]}</button>`).join('');
  document.querySelectorAll('#delen button').forEach((k, i) => k.addEventListener('click', () => kies(i)));
  $('lagen').addEventListener('click', e => { const g = e.target.closest('[data-deel]'); if (g) kies(Number(g.dataset.deel)); });
  $('open').addEventListener('input', teken);

  /* ---- Eén cel: lithium verhuist van rechts (ijzerfosfaat) naar links (grafiet) als je laadt ---- */
  const N = 24;
  const thuisL = i => [66 + (i % 6) * 34, 92 + Math.floor(i / 6) * 48], thuisR = i => [492 + (i % 6) * 34, 92 + Math.floor(i / 6) * 48];
  const { pad, vak } = window.Plaat;
  const zeshoek = (x, y) => `M${x} ${y}l8.5 -5l8.5 5v0l8.5 -5l8.5 5`;
  $('cel').innerHTML =
    vak(40, 60, 230, 200, 'url(#ets-half)', 2) + [0, 1, 2, 3].map(i => vak(46, 74 + i * 48, 218, 36, 'var(--papier)', 1)).join('') + pad([0, 1, 2, 3, 4].map(i => [0, 1, 2, 3, 4, 5].map(k => zeshoek(52 + k * 34, 67 + i * 47.4)).join('')).join(''), 'none', 2.4) +
    vak(270, 60, 196, 200, 'var(--papier)', 2) + pad(Array.from({ length: 12 }, (_, i) => `M280 ${74 + i * 16}q10 -6 20 0t20 0t20 0M392 ${74 + i * 16}q10 -6 20 0t20 0t20 0`).join(''), 'none', 0.8) +
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => vak(362, 62 + i * 22, 12, 15, 'url(#ets-diep)', 1.2)).join('') +
    vak(466, 60, 230, 200, 'url(#ets-licht)', 2) + pad([0, 1, 2, 3, 4].map(i => `M${Array.from({ length: 11 }, (_, k) => `${474 + k * 21} ${(k % 2 ? 63 : 72) + i * 46.5}`).join('L')}`).join(''), 'none', 2.4) +
    vak(28, 60, 12, 200, 'url(#ets-diep)', 1.6) + vak(696, 60, 12, 200, 'url(#ets-diep)', 1.6) +
    pad('M34 60V24H350M386 24H702V60', 'none', 2) + '<g class="stralen"><path d="M368 -3v-7M346 5l-6 -6M390 5l6 -6M341 38l-7 5M395 38l7 5"/></g><circle class="lampje" cx="368" cy="24" r="18"/><path d="M360 30l4 -12l4 9l4 -9l4 12" fill="none" stroke="var(--inkt)" stroke-width="1.6"/>' +
    Array.from({ length: N }, (_, i) => `<circle class="ion" r="9.5" style="transition-delay:${(i % 6) * 50}ms"/>`).join('');
  const ionen = [...document.querySelectorAll('#cel .ion')];
  let vorig = 50;
  function tekenCel() {
    const vol = Number($('lading').value), links = Math.round(vol / 100 * N);
    ionen.forEach((c, i) => { const [x, y] = i < links ? thuisL(i) : thuisR(i); c.style.transform = `translate(${x}px,${y}px)`; });
    $('o-lading').textContent = vol + '% vol';
    $('cel').classList.toggle('geeft', vol < vorig);
    $('cel-tekst').textContent = vol === 100 ? 'Vol. Al het lithium zit links in het grafiet. Er past niets meer bij: de bewaker stopt het laden.'
      : vol === 0 ? 'Leeg. Al het lithium zit weer rechts. Er valt niets meer te halen.'
      : vol > vorig ? 'Je laadt. De zonnestroom duwt lithium naar links, het grafiet in.'
      : vol < vorig ? 'Je ontlaadt. Het lithium wil terug naar rechts. De elektronen moeten via de draad, en dat is de stroom waar je lamp op brandt.'
      : 'Schuif naar rechts om te laden en naar links om stroom te gebruiken.';
    vorig = vol;
  }
  $('lading').addEventListener('input', tekenCel);

  /* ---- De foto: eerst raden, dan klikken ---- */
  const FOTO = [
    [25, 19, 'Een omvormer voor de zonnepanelen. Rechts hangt er nog een. Die maakt van de gelijkstroom van het dak wisselstroom.'],
    [63, 19, 'Bijna. Dit is de omvormer van de batterij. Bij dit merk hangt hij los, en niet in de kast zelf.'],
    [25, 69, 'Een kast met schakelaars en zekeringen. Daarmee zet een installateur alles veilig uit.'],
    [62, 80, 'Ja, dit is de batterij. Je ziet de stapel: elke witte laag is een blok met cellen. Wil je meer opslag, dan komt er een laag bij.']
  ];
  $('stippen').innerHTML = FOTO.map((f, i) => `<button type="button" aria-label="Nummer ${i + 1}" aria-pressed="false" style="left:${f[0]}%;top:${f[1]}%">${i + 1}</button>`).join('');
  [...$('stippen').children].forEach((k, i, alle) => k.addEventListener('click', () => {
    alle.forEach(x => x.setAttribute('aria-pressed', x === k));
    $('foto-tekst').textContent = `${i + 1}. ${FOTO[i][2]}`;
  }));

  window.addEventListener('resize', teken);
  teken(); tekenCel();
})();
