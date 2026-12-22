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
  const vlak = (pts, attr) => `<path d="M${pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}Z" ${attr}/>`;
  function blok(u, v, b, h, dik, d, voor, boven, zij, lijn = '#06302f') {
    const s = `stroke="${lijn}" stroke-width="1.6" stroke-linejoin="round"`;
    return vlak([P(u + b, v, d), P(u + b, v, d + dik), P(u + b, v + h, d + dik), P(u + b, v + h, d)], `fill="${zij}" ${s}`) +
      vlak([P(u, v, d), P(u, v, d + dik), P(u + b, v, d + dik), P(u + b, v, d)], `fill="${boven}" ${s}`) +
      vlak([P(u, v, d), P(u + b, v, d), P(u + b, v + h, d), P(u, v + h, d)], `fill="${voor}" ${s}`);
  }
  const punt = (u, v, r, k) => { const [x, y] = P(u, v); return `<ellipse cx="${x}" cy="${y}" rx="${r * 0.8}" ry="${r}" fill="${k}"/>`; };

  const LAGEN = [
    () => blok(0, 0, 200, 240, 10, 0, '#f4fbfa', '#ffffff', '#c3d6d3') + blok(84, 200, 32, 5, 1, -1, '#0f8a80', '#0f8a80', '#0f8a80', 'none'),
    () => blok(10, 14, 180, 212, 5, 0, '#176b4a', '#2c8f66', '#0f4a33') +
      blok(26, 34, 56, 44, 6, -6, '#22282b', '#444c50', '#111') + blok(104, 34, 66, 26, 6, -6, '#22282b', '#444c50', '#111') +
      [0, 1, 2, 3, 4].map(i => blok(106 + i * 13, 76, 7, 18, 5, -5, '#d6a63c', '#f0cf7d', '#94701f')).join('') +
      blok(28, 156, 60, 46, 14, -14, '#d95f35', '#f08a62', '#9a3d1d') + blok(112, 150, 52, 52, 10, -10, '#d9dfe0', '#fff', '#a5b0b2') +
      [[34, 104, 60], [34, 116, 84], [34, 128, 50]].map(([u, v, b]) => vlak([P(u, v), P(u + b, v), P(u + b, v + 3), P(u, v + 3)], 'fill="#8fe0b8"')).join(''),
    () => { let s = ''; for (let r = 3; r >= 0; r--) for (let k = 0; k < 4; k++) s += blok(6 + k * 48, 8 + r * 57, 44, 53, 46, 0, '#2aa79b', '#9fe9df', '#12695f') + blok(12 + k * 48, 14 + r * 57, 12, 5, 2, -2, '#d6a63c', '#f0cf7d', '#94701f') + blok(32 + k * 48, 14 + r * 57, 12, 5, 2, -2, '#444c50', '#777', '#222'); return s; },
    () => { let s = blok(10, 20, 180, 200, 12, 0, '#8c9a9d', '#c7d1d3', '#5d6a6d'); for (let i = 0; i < 12; i++) s += blok(18 + i * 14, 28, 5, 120, 12, -12, '#aebabd', '#e2e9ea', '#6d7a7d'); return s + blok(26, 162, 70, 44, 14, -14, '#c2542b', '#e8835c', '#87330f') + blok(116, 162, 54, 44, 8, -8, '#22282b', '#444', '#111'); },
    () => blok(0, 0, 200, 240, 8, 0, '#d2dedc', '#eef5f4', '#9db0ad') + [[20, 20], [170, 20], [20, 214], [170, 214]].map(([u, v]) => punt(u + 5, v + 3, 6, '#4d6463')).join('')
  ];

  function teken() {
    const t = Number($('open').value) / 100, svg = $('lagen'), schaal = svg.clientWidth / 760, r = Math.max(15, 15 / schaal);
    // dichtgeklapt sluiten de lagen op elkaar aan; de cellen zijn 46 diep
    const dicht = [0, 14, 22, 74, 92], ver = [0, 118, 236, 398, 520];
    const x0 = 300 * (1 - t) + 22 * t;
    let uit = '';
    for (let i = 4; i >= 0; i--) {
      const d = dicht[i] + (ver[i] - dicht[i]) * t;
      const [mx, my] = P(100, -14);
      uit += `<g class="laag${i === gekozen ? ' aan' : ''}" data-deel="${i}" transform="translate(${(x0 + d).toFixed(1)} ${(44 - d * 0.06 - 8 * t).toFixed(1)})">${LAGEN[i]()}` +
        (t > 0.45 ? `<g class="nummer"><circle cx="${mx + 14}" cy="${my - r - 6}" r="${r}"/><text x="${mx + 14}" y="${my - r - 6}" dy=".36em" text-anchor="middle" style="font-size:${r * 1.15}px">${i + 1}</text></g>` : '') + '</g>';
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
  $('cel').innerHTML =
    '<rect class="grafiet" x="40" y="60" width="230" height="200" rx="6"/>' + [0, 1, 2, 3, 4].map(i => `<path class="gl" d="M46 ${68 + i * 48}H264"/>`).join('') +
    '<rect class="vloeistof" x="270" y="60" width="196" height="200"/><path class="scheiding" d="M368 60V260"/>' +
    '<rect class="ijzer" x="466" y="60" width="230" height="200" rx="6"/>' + [0, 1, 2, 3, 4].map(i => `<path class="ijl" d="${Array.from({ length: 11 }, (_, k) => `${k ? 'L' : 'M'}${474 + k * 21} ${(k % 2 ? 62 : 72) + i * 47}`).join('')}"/>`).join('') +
    '<path class="draad" d="M155 60V24H581V60"/><circle class="lampje" cx="368" cy="24" r="16"/>' +
    Array.from({ length: N }, (_, i) => `<circle class="ion" r="9" style="transition-delay:${(i % 6) * 50}ms"/>`).join('');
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
