/* Halte 5: de tokamak. Grootte en magneetveld staan in de hoofdlijn; temperatuur en dichtheid in de verdieping. Zolang de lezer die niet aanraakt, volgt de dichtheid het veld (zie vanzelf).
   Rekenmodel: dichtheid n in 10^20 deeltjes per m³ en één gemiddelde temperatuur, 2/3 van die in het hart. De kans op fusie komt uit de formule van Bosch en Hale (1992).
   Het volume en de tijd dat de warmte binnenblijft schalen vanaf ITER (6,2 m, 5,3 tesla). De factor 3,2 s en de macht 1,7 zijn zo gekozen dat ITER op 500 MW en Q = 10 uitkomt. */
(function () {
  'use strict';
  const { pad, buis, rond, vak, getal, loop, keuze, INKT, ROZE, BLAUW, GROEN, ORANJE, GEEL, GRIJS, BLEEK } = window.Neon, { bordje, reeks } = window.Helder, $ = id => document.getElementById(id);
  const KEV = 11.604; // miljoen graden per keV
  function kans(T) {
    const o = 1 - T * (1.51361e-2 + T * (4.60643e-3 - T * 1.0675e-4)) / (1 + T * (7.51886e-2 + T * (1.35e-2 + T * 1.366e-5))), th = T / o, x = Math.cbrt(34.3827 ** 2 / (4 * th));
    return 1.17302e-15 * th * Math.sqrt(x / (1124656 * T ** 3)) * Math.exp(-3 * x);
  }
  function reken({ t, n, b, r }) {
    const T = t / 1.5 / KEV, V = 830 * (r / 6.2) ** 3, tau = 3.2 * (r / 6.2) ** 1.7 * (b / 5.3), n2 = n * n * 1e40;
    const fusie = n2 / 4 * kans(T) * 2.818e-12 * V / 1e6, weg = (3 * n * 1e20 * T * 1.602e-16 / tau + 9.1e-37 * n2 * Math.sqrt(T)) * V / 1e6;
    const druk = 2 * n * 1e20 * T * 1.602e-16 / 1e5, houdt = 3.4 * (b / 5.3) ** 2, erin = Math.max(0, weg - fusie / 5);
    return { fusie, erin, tau, druk, houdt, los: druk > houdt, Q: erin > 0 ? fusie / erin : Infinity };
  }
  window.Reactor = { reken, kans, bij: null };

  const DELEN = [
    ['Plasma', 'Hier vindt de fusie plaats. Het gas is honderdduizenden keren dunner dan lucht. Door de hitte is de druk toch een paar keer zo hoog als die van de buitenlucht. Er zit minder dan een gram brandstof tegelijk in.'],
    ['D-magneten', 'Deze staan rechtop om de ring. Ze maken het sterke veld dat rondloopt. Ze werken pas goed als ze bijna 270 graden onder nul zijn, een paar meter van het heetste plasma.'],
    ['Ringmagneten', 'Deze liggen plat om de hele machine. Ze houden het plasma op zijn plek en geven het zijn vorm.'],
    ['Middenspoel', 'Deze magneet verandert steeds van sterkte en trekt zo een stroom door het plasma. Die stroom draait de magneetlijnen. Omdat dat niet eindeloos kan, werkt een tokamak in pulsen.'],
    ['Wand', 'De neutronen vliegen hierin en maken hem heet. In een echte centrale zit er lithium in, dat nieuwe brandstof maakt. ITER test dat met een paar proefstukken.'],
    ['Uitlaat', 'Hier verlaten het helium en verontreinigingen het plasma. Geen ander onderdeel krijgt zo veel warmte te verwerken. Daarom is het van wolfraam.'],
    ['Verwarming', 'Snelle deeltjes en microgolven verwarmen het plasma. Dat is de energie die erin gaat.']
  ];
  const MACHINES = { klein: 'Klein, 1 meter', jet: 'JET', iter: 'ITER', sparc: 'SPARC' }, STAND = { klein: [50, 0.5, 3, 1], jet: [120, 0.4, 3.4, 2.95], iter: [150, 1, 5.3, 6.2], sparc: [150, 3.5, 12.2, 1.85] };
  const UITLEG = { klein: '', jet: 'JET was een Europese proefreactor in Engeland, die in 2023 stopte. ', iter: 'ITER wordt gebouwd in Frankrijk. De machine heeft nog niet gedraaid, dus dit is berekend. ', sparc: 'SPARC wordt gebouwd in Amerika. De machine heeft nog niet gedraaid, dus dit is berekend. ' };
  // dichtheid bij een gekozen magneetveld: zo dat ITER op 1 en SPARC op 3,5 uitkomt, en bij zwakke velden onder de drukgrens
  const vanzelf = b => { const x = b / 5.3; return Math.min(5, x ** (x < 1 ? 2 : 1.5)); };
  const svg = $('p-reactor'), mijn = { t: 150, n: 1, vrij: false }; let gekozen = 1, m, s, naam = 'jet', smal = false;

  const UIT = 45; // zo ver staan de twee sneden uit het midden, zodat je de achterkant van de ring ziet
  // een D, met de rechte kant naar het midden; de linkerhelft is het spiegelbeeld
  const vorm = (x0, x1, h, kant, y = 300) => { const w = x1 - x0, X = f => (kant ? x0 + UIT + w * f : 900 - x0 - UIT - w * f).toFixed(1), Y = f => (y + h * f).toFixed(1); return `M${X(0)} ${Y(-.3)}C${X(0)} ${Y(-.47)} ${X(.2)} ${Y(-.5)} ${X(.38)} ${Y(-.5)}C${X(.75)} ${Y(-.5)} ${X(1)} ${Y(-.28)} ${X(1)} ${Y(0)}C${X(1)} ${Y(.28)} ${X(.75)} ${Y(.5)} ${X(.38)} ${Y(.5)}C${X(.2)} ${Y(.5)} ${X(0)} ${Y(.47)} ${X(0)} ${Y(.3)}Z`; };
  const deel = (n, t) => `<g class="deel" data-cijfer="${n}">${t}</g>`;
  function basis() {
    let t = '<defs><radialGradient id="r-hart"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffb3ea"/><stop offset="1" stop-color="#ff4fc8"/></radialGradient></defs>';
    t += pad('M-200 582H1100', 'none', 5, GRIJS);
    // achterkant: ringmagneten, hoepels, wand en plasma lopen achter de middenspoel langs
    t += deel(3, pad('M31 158C190 20 710 20 869 158', 'none', 16) + pad('M31 158C190 20 710 20 869 158', 'none', 10, '#fff1a8'));
    t += deel(2, [262, 322, 382, 518, 578, 638].map(x => pad(`M${x} 505V150Q${x} 92 ${x + (x < 450 ? 34 : -34)} 92H450`, 'none', 20) + pad(`M${x} 505V150Q${x} 92 ${x + (x < 450 ? 34 : -34)} 92H450`, 'none', 14, '#a9cbff')).join(''));
    t += deel(5, pad('M200 160C300 100 600 100 700 160V440C600 390 300 390 200 440Z', '#c9f5de', 3) + pad([300, 350, 400, 500, 550, 600].map(x => { const u = Math.abs(x - 450) / 250, z = 28 * u * u; return `M${x} ${116 + z}V${403 + z}`; }).join('') + 'M200 230C300 172 600 172 700 230M200 370C300 316 600 316 700 370', 'none', 2, '#7fdcab'));
    t += deel(1, '<g id="r-achter">' + pad('M200 200C300 140 600 140 700 200V398C600 346 300 346 200 398Z', ROZE) + pad('M200 262C300 206 600 206 700 262V336C600 284 300 284 200 336Z', '#ffd0f1') + '</g>');
    for (const k of [0, 1]) {
      t += deel(2, `<g class="spoel">` + pad(vorm(505, 802, 424, k), BLAUW, 4) + pad(vorm(515, 791, 402, k), 'none', 3, '#bcd7ff') + '</g>' + pad(vorm(532, 772, 366, k), '#f6efff', 3));
      t += deel(5, pad(vorm(543, 760, 342, k), GROEN, 4) + pad(vorm(570, 733, 292, k), '#ffe9f9', 3));
      const X = x => k ? x + UIT : 900 - x - UIT;
      t += deel(6, pad(`M${X(590)} 416L${X(612)} 438L${X(655)} 438L${X(684)} 408L${X(672)} 456L${X(600)} 456Z`, '#6b5a7a', 4) + pad(`M${X(612)} 470V${520}`, 'none', 18) + pad(`M${X(612)} 470V${520}`, 'none', 12, ORANJE));
      t += deel(3, [[826, 158], [842, 300], [826, 442]].map(([x, y]) => vak(X(x) - 17, y - 17, 34, 34, GEEL, 4, 6) + pad(`M${X(x) - 7} ${y - 7}v14M${X(x) + 7} ${y - 7}v14`, 'none', 3)).join(''));
      t += deel(1, `<g class="snee">` + pad(vorm(582, 718, 238, k, 292), 'url(#r-hart)', 4) + '</g>');
    }
    t += deel(4, vak(415, 58, 70, 490, ORANJE, 4, 12) + reeks(6, i => pad(`M419 ${108 + i * 80}H481`, 'none', 4)) + reeks(6, i => pad(`M429 ${88 + i * 80}H471`, 'none', 5, '#ffe0b3')));
    t += deel(7, buis('M990 240L773 270', ROZE, 16) + pad('M787 258l-16 12l20 9', 'none', 5));
    return t + '<g id="r-mens"></g><g id="r-vlieg"></g><g id="r-flits"></g><g id="r-label"></g>';
  }
  function mens() {
    const h = 1.75 * 24.9 * 6.2 / s.r, x = smal ? 60 : -52, y = 580, u = h / 100, p = (a, b) => `${(x + a * u).toFixed(1)} ${(y - b * u).toFixed(1)}`;
    return rond(x, y - 90 * u, (9 * u).toFixed(1), '#ffd9b8', 3) + pad(`M${p(-13, 76)}Q${p(0, 82)} ${p(13, 76)}L${p(10, 40)}L${p(9, 0)}H${(x + 2 * u).toFixed(1)}L${p(0, 34)}L${p(-2, 0)}H${(x - 9 * u).toFixed(1)}L${p(-10, 40)}Z`, '#8f6bd8', 3);
  }
  const KLIK = [[200, 292, 166, 300, 200, 290], [757, 474, 760, 560, 742, 556], [869, 160, 908, 92, 850, 92], [450, 80, 562, 28, 450, 30], [152, 180, 116, 40, 150, 60], [200, 446, 200, 560, 200, 550], [868, 257, 925, 208, 846, 236]];
  function labels() {
    const b = svg.clientWidth, vb = smal ? 900 : 1080, maat = Math.max(16, 14.5 * vb / b);
    svg.querySelector('#r-label').innerHTML = DELEN.map(([n], i) => { const k = KLIK[i], [x, y] = smal ? [k[4], k[5]] : [k[2], k[3]]; return bordje({ x: smal ? Math.min(862, x) : x, y, n: i + 1, naam: smal ? '' : n, naar: i ? [k[0], k[1]] : undefined, maat, aan: gekozen === i + 1, links: [2, 4, 5, 6].includes(i) }); }).join('');
  }
  function kiesDeel(n) { gekozen = n; [...$('delen').children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === n)); $('deel-tekst').innerHTML = `<b>${DELEN[n - 1][0]}.</b> ${DELEN[n - 1][1]}`; labels(); }

  const mw = v => v === 0 ? '0 MW' : v < 0.1 ? 'bijna 0' : getal(v, v < 10 ? 1 : 0) + ' MW';
  function toon() {
    s = { t: mijn.t, n: mijn.n, b: +$('r-b').value, r: +$('r-r').value }; m = reken(s);
    $('r-t').value = s.t; $('r-n').value = s.n; $('o-t').textContent = getal(s.t) + ' miljoen °C'; $('o-n').textContent = getal(s.n, 1) + ' · 10²⁰ per m³'; $('o-b').textContent = getal(s.b, 1) + ' tesla'; $('o-r').textContent = getal(s.r, 1) + ' meter';
    const { fusie, erin, los } = m, Q = los ? 0 : m.Q, uit = los ? 0 : fusie, groot = Math.max(erin, uit, 0.001);
    $('q').textContent = Q === Infinity ? '∞' : getal(Q, Q < 10 ? (Q < 0.1 ? 2 : 1) : 0);
    $('in-b').style.width = erin / groot * 100 + '%'; $('uit-b').style.width = uit / groot * 100 + '%'; $('in-t').textContent = mw(erin); $('uit-t').textContent = mw(uit);
    $('q-tekst').textContent = (UITLEG[naam] || '') + (los ? 'De druk van het plasma is groter dan de magneten aankunnen. Het raakt de wand en dooft. Sterkere magneten, minder gas of een lagere temperatuur helpen.'
      : Q === Infinity ? 'Het hete helium dat bij de fusie ontstaat, houdt het plasma op temperatuur, zonder verwarming van buiten. Dat heeft nog geen enkele machine met magneten bereikt.'
      : Q >= 10 ? 'Er komt minstens tien keer zo veel uit als erin gaat. Dat verwachten de ontwerpers ook van ITER en SPARC.'
      : Q >= 1 ? 'Er komt meer uit het plasma dan erin gaat. Voor een centrale is dit nog te weinig.'
      : Q >= 0.1 ? 'Er is fusie, maar er gaat meer energie in dan eruit komt.'
      : s.t < 60 ? 'Er is bijna geen fusie. Het plasma is te koud.' : 'Er is bijna geen fusie. Een klein plasma verliest zijn warmte te snel, zoals een kop thee sneller afkoelt dan een vol bad.');
    const gloei = Math.min(1, 0.25 + s.t / 200); svg.querySelector('#r-achter').style.opacity = los ? 0.1 : gloei * 0.85; svg.querySelectorAll('.snee').forEach(g => { g.style.opacity = los ? 0.25 : gloei; });
    svg.querySelectorAll('.spoel').forEach(g => { g.style.filter = `saturate(${(0.35 + s.b / 13).toFixed(2)}) brightness(${(1.25 - s.b / 45).toFixed(2)})`; });
    svg.querySelector('#r-flits').innerHTML = los ? [[787, 220], [787, 350], [113, 220], [113, 350]].map(([x, y]) => pad(Array.from({ length: 9 }, (_, i) => { const h = i / 9 * 6.283, r = i % 2 ? 14 : 32; return (i ? 'L' : 'M') + (x + Math.cos(h) * r).toFixed(1) + ' ' + (y + Math.sin(h) * r).toFixed(1); }).join('') + 'Z', GEEL, 4)).join('') : '';
    svg.querySelector('#r-mens').innerHTML = mens();
    if (window.Reactor.bij) window.Reactor.bij(s, m);
  }
  // neutronen vliegen uit het plasma de wand in; hoe meer fusie, hoe meer
  let vlieg = [], tel = 0;
  function beweeg(dt) {
    if (!m) return; if (m.los) vlieg = []; const veel = m.los || m.fusie < 0.05 ? 0 : Math.min(26, 2 + 5 * Math.log10(1 + m.fusie * 3)); tel += dt * veel;
    while (tel > 1) { tel--; const k = Math.random() < 0.5, h = Math.random() * 6.283; vlieg.push({ x: k ? 695 : 205, y: 292, h, r: 10 }); }
    vlieg = vlieg.filter(v => (v.r += dt * 210) < 92 + Math.abs(Math.sin(v.h)) * 60);
    svg.querySelector('#r-vlieg').innerHTML = vlieg.map(v => rond(v.x + Math.cos(v.h) * v.r, v.y + Math.sin(v.h) * v.r, 5.5, '#fff', 2.6)).join('');
  }
  const zetMachine = k => { naam = k; const [t, n, b, r] = STAND[k]; Object.assign(mijn, { t, n, vrij: false }); $('r-b').value = b; $('r-r').value = r; toon(); };
  function maak() { smal = svg.clientWidth < 640; svg.setAttribute('viewBox', smal ? '0 0 900 600' : '-100 0 1080 600'); if (!svg.firstChild) svg.innerHTML = basis(); toon(); labels(); }

  $('delen').innerHTML = DELEN.map(([n], i) => `<button type="button"><b>${i + 1}</b>${n}</button>`).join('');
  [...$('delen').children].forEach((k, i) => k.addEventListener('click', () => kiesDeel(i + 1)));
  svg.addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) kiesDeel(+g.dataset.cijfer); });
  svg.innerHTML = basis();
  const kies = keuze($('machines'), MACHINES, zetMachine, 'jet');
  ['r-t', 'r-n', 'r-b', 'r-r'].forEach(id => $(id).addEventListener('input', () => {
    naam = ''; kies(null);
    if (id === 'r-t' || id === 'r-n') Object.assign(mijn, { t: +$('r-t').value, n: +$('r-n').value, vrij: true });
    else if (!mijn.vrij) Object.assign(mijn, { t: 150, n: vanzelf(+$('r-b').value) });
    toon();
  }));
  window.Reactor.toon = toon;
  addEventListener('resize', maak); maak(); kiesDeel(1); loop(svg, beweeg);
})();
