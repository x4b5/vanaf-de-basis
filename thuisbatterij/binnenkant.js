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
  const INKT = '#0b3b43', WIT = '#ffffff';
  const vlak = (pts, vul, dik = 1.8, lijn = INKT) => `<path d="M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}Z" fill="${vul}" stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round"/>`;
  function blok(u, v, b, h, dik, d, [voor, boven, zij], lijn = 1.8) {
    return vlak([P(u + b, v, d), P(u + b, v, d + dik), P(u + b, v + h, d + dik), P(u + b, v + h, d)], zij, lijn) +
      vlak([P(u, v, d), P(u, v, d + dik), P(u + b, v, d + dik), P(u + b, v, d)], boven, lijn) +
      vlak([P(u, v, d), P(u + b, v, d), P(u + b, v + h, d), P(u, v + h, d)], voor, lijn);
  }
  const punt = (u, v, r, vul = WIT) => { const [x, y] = P(u, v); return `<ellipse cx="${x}" cy="${y}" rx="${r * 0.8}" ry="${r}" fill="${vul}" stroke="${INKT}" stroke-width="1.6"/>`; };
  const lijn = (pts, dik = 1, kleur = INKT) => `<path d="M${pts.map(([u, v]) => P(u, v).map(n => n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const reeks = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  // elk onderdeel zijn eigen kleur: voorkant, bovenkant, zijkant
  const KAP = ['#ffffff', '#ffffff', '#cfe3e4'], PRINT = ['#3fbf7a', '#7ee0a6', '#279257'], CHIP = ['#35545c', '#5b7f88', '#22393f'], GOUD = ['#ffc91f', '#ffe27a', '#d99a00'], ORANJE = ['#ff8a4c', '#ffb48a', '#d9602a'], CEL = ['#22b8a6', '#8ce8dc', '#0f8a80'], STAAL = ['#b9d2ea', '#dcebf8', '#86a9cc'], PLAAT = ['#ffe3b8', '#fff1d9', '#e0b679'];

  const LAGEN = [
    () => blok(0, 0, 200, 240, 12, 0, KAP) + blok(76, 196, 48, 8, 2, -2, CEL) + reeks(5, i => lijn([[70, 28 + i * 8], [130, 28 + i * 8]], 2.6, '#9dbcc0')),
    () => blok(10, 14, 180, 212, 6, 0, PRINT) + reeks(5, i => lijn([[32 + i * 10, 82], [32 + i * 10, 100 + i * 6], [104 + i * 7, 100 + i * 6], [104 + i * 7, 146]], 1.8, '#c9f7d9')) +
      blok(26, 34, 56, 44, 8, -8, CHIP) + blok(104, 34, 66, 26, 8, -8, CHIP) + reeks(5, i => blok(106 + i * 13, 74, 8, 18, 6, -6, GOUD, 1.2)) + blok(28, 156, 60, 46, 14, -14, ORANJE) + blok(112, 150, 52, 52, 12, -12, KAP),
    () => { let s = ''; for (let r = 3; r >= 0; r--) for (let k = 0; k < 4; k++) { const u = 6 + k * 48, v = 8 + r * 57; s += blok(u, v, 44, 53, 46, 0, CEL) + blok(u + 5, v + 7, 13, 8, 3, -3, GOUD, 1.2) + blok(u + 25, v + 7, 13, 8, 3, -3, CHIP, 1.2) + lijn([[u + 26, v + 22], [u + 17, v + 36], [u + 25, v + 36], [u + 19, v + 48]], 2.6, '#ffffff'); } return s; },
    () => blok(10, 20, 180, 200, 12, 0, STAAL) + reeks(9, i => blok(18 + i * 19, 30, 8, 114, 14, -14, STAAL, 1.4)) + blok(26, 162, 70, 44, 14, -14, ORANJE) + lijn([[36, 182], [46, 170], [58, 186], [70, 200], [80, 188]], 0.1) + blok(116, 162, 54, 44, 8, -8, CHIP),
    () => blok(0, 0, 200, 240, 8, 0, PLAAT) + blok(24, 60, 152, 14, 6, -6, STAAL) + blok(24, 168, 152, 14, 6, -6, STAAL) + [[20, 20], [180, 20], [20, 220], [180, 220]].map(([u, v]) => punt(u, v, 7, '#86a9cc')).join('')
  ];
  const KORT = ['Kap', 'Bewaker', 'Cellen', 'Omvormer', 'Achterplaat'];

  const nummer = (x, y, i, naar, r) => `<g class="bordje${i === gekozen ? ' aan' : ''}"><path class="lijntje" d="M${x} ${y}L${naar.join(' ')}"/><circle cx="${naar[0]}" cy="${naar[1]}" r="3.6" fill="${INKT}"/>${r < 18 ? `<rect class="strook" x="${x - r}" y="${y - r}" width="${r * 2 + KORT[i].length * 8.6 + 14}" height="${r * 2}" rx="${r}"/>` : ''}<circle class="knop" cx="${x}" cy="${y}" r="${r}"/><text class="nr" x="${x}" y="${y}" dy=".35em" text-anchor="middle" style="font-size:${r * 1.15}px">${i + 1}</text>` + (r < 18 ? `<text class="naam" x="${x + r + 5}" y="${y}" dy=".35em" style="font-size:15px">${KORT[i]}</text>` : '') + '</g>';

  function teken() {
    const t = Number($('open').value) / 100, svg = $('lagen'), schaal = svg.clientWidth / 760, r = Math.max(15, 15 / schaal);
    // dichtgeklapt sluiten de lagen op elkaar aan; de cellen zijn 46 diep
    const dicht = [0, 14, 22, 74, 92], ver = [0, 118, 236, 398, 520];
    const x0 = 300 * (1 - t) + 22 * t;
    let uit = '', cijfers = '';
    for (let i = 4; i >= 0; i--) {
      const d = dicht[i] + (ver[i] - dicht[i]) * t;
      const [mx, my] = P(100, [0, 14, 8, 20, 0][i], i === 2 ? 22 : 3);
      uit += `<g class="laag${i === gekozen ? ' aan' : ''}" data-deel="${i}" transform="translate(${(x0 + d).toFixed(1)} ${(44 - d * 0.06 - 8 * t).toFixed(1)})">${LAGEN[i]()}</g>`;
      // de cijfers komen als laatste, zodat er nooit een laag overheen valt
      if (t > 0.45) cijfers += `<g data-deel="${i}" transform="translate(${(x0 + d).toFixed(1)} ${(44 - d * 0.06 - 8 * t).toFixed(1)})">${nummer(mx + 6, my - r - 22, i, [mx, my], r)}</g>`;
    }
    svg.innerHTML = uit + cijfers;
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
  const vak = (x, y, b, h, vul, dik = 2.4, r = 0) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" fill="${vul}" stroke="${INKT}" stroke-width="${dik}"/>`;
  $('cel').innerHTML =
    vak(28, 60, 12, 208, '#f0a34a') + vak(696, 60, 12, 208, '#c3d3da') +
    vak(40, 60, 230, 208, '#dfe8ea') + [0, 1, 2, 3, 4].map(i => `<path d="M46 ${68 + i * 48}H264" stroke="#4f6a72" stroke-width="9" stroke-linecap="round"/>`).join('') +
    vak(270, 60, 196, 208, '#c8effa') + '<path d="M368 66V262" stroke="#ffffff" stroke-width="16"/><path d="M368 66V262" stroke="#2f9fc4" stroke-width="8" stroke-dasharray="13 9"/>' +
    vak(466, 60, 230, 208, '#ffd9c2') + `<path d="${[0, 1, 2, 3, 4].map(i => 'M' + Array.from({ length: 11 }, (_, k) => `${474 + k * 21} ${(k % 2 ? 63 : 72) + i * 48}`).join('L')).join('')}" fill="none" stroke="#ea6a3c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M34 60V24H350M386 24H702V60" fill="none" stroke="${INKT}" stroke-width="4" stroke-linejoin="round"/>` + '<g class="stralen"><path d="M368 -3v-7M346 5l-6 -6M390 5l6 -6M341 38l-7 5M395 38l7 5"/></g><circle class="lampje" cx="368" cy="24" r="18"/>' + `<path d="M360 30l4 -12l4 9l4 -9l4 12" fill="none" stroke="${INKT}" stroke-width="2"/>` +
    Array.from({ length: N }, (_, i) => `<g class="ion" style="transition-delay:${(i % 6) * 50}ms"><circle r="12"/><path d="M-5 0H5M0 -5V5"/></g>`).join('');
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
