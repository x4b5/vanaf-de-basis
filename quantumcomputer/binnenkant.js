/* De opengewerkte machine: van de laptop tot één qubit. Links staat het geheel, rechts twee vergrootglazen. */
(function () {
  'use strict';
  const T = window.Teken, { bordje, reeks, f1 } = window.Helder, { pad, vak, rond, OP, NEER, INKT, STIL, GEEL } = T, $ = id => document.getElementById(id), svg = $('binnen');
  const DELEN = [
    { naam: 'Besturing', tekst: 'Een gewone computer vertaalt het programma naar rekenstappen, en elke rekenstap naar een signaal voor de qubits. Tijdens de berekening zoekt hij ook uit welke qubits een fout hebben. Dat moet heel snel, want bij deze chips komen er ongeveer elke microseconde, een miljoenste seconde, nieuwe controles binnen.' },
    { naam: 'Pulsgenerator', tekst: 'Dit apparaat maakt de signalen: korte pulsen van microgolven, dezelfde soort golven als in een magnetron. Eén puls is één rekenstap en duurt enkele tientallen miljardsten van een seconde. De sterkte en de duur bepalen hoe ver de pijl in de bol bovenaan deze pagina draait.' },
    { naam: 'Coaxkabels', tekst: 'De kabels brengen de pulsen naar de chip, maar er komt ook storing mee uit de warme kamer. Onderdelen op elke verdieping van de koelkast verzwakken alles samen ongeveer een miljoen keer. Beneden is er dan vrijwel geen storing meer over, terwijl de puls nog sterk genoeg is.' },
    { naam: 'Verdunningskoelkast', tekst: 'Elke verdieping is kouder dan die erboven. De bovenste is ongeveer −223 graden, de onderste een honderdste graad boven het absolute nulpunt, de laagst mogelijke temperatuur van −273 graden. Voor de laatste stap stromen twee soorten vloeibaar helium door elkaar. Dat mengen haalt warmte weg, zoals verdampend zweet je huid koelt.' },
    { naam: 'Chip', tekst: 'De gele kruisjes zijn de qubits. Naast elke qubit ligt een slingerende lijn, de resonator, die trilt op een eigen toonhoogte. Staat de qubit op 1, dan is die toon iets anders dan bij 0. Je meet dus de toon van de resonator en weet zo de stand van de qubit.' },
    { naam: 'Transmon', tekst: 'Dit is één qubit. Hij bestaat uit twee stukjes metaal dat stroom zonder weerstand geleidt, met daartussen een laagje van ongeveer een miljoenste millimeter dat geen stroom geleidt. Toch kunnen elektronen er in paren doorheen. Door dat laagje, de josephsonjunctie, heeft de schakeling net als een atoom vaste energieniveaus. De laagste twee zijn 0 en 1. De stap naar het derde niveau kost een andere hoeveelheid energie, zodat een puls voor 0 en 1 daar niet per ongeluk terechtkomt.' }
  ];
  let gekozen = 3;
  const deel = (n, s) => `<g class="deel" data-cijfer="${n}">${s}</g>`;
  const LAGEN = [[60, 122], [140, 112], [214, 100], [284, 88], [350, 76]], KOUD = ['#ffb98a', '#ffd0b0', '#e6d4fb', '#c6a9fa', '#9a6cf4'];

  function koelkast(x, y) {
    let s = vak(x - 150, y - 6, 300, 26, INKT, 6) + pad(`M${x - 138} ${y + 20}V${y + 410}q0 34 34 34H${x + 104}q34 0 34 -34V${y + 20}Z`, '#fff', 8, STIL);
    s += LAGEN.map(([h, b], i) => { const vorig = i ? LAGEN[i - 1][0] : 20; return vak(x - b + 8, y + vorig, 2 * b - 16, h - vorig, KOUD[i], 0, 'opacity=".45"'); }).join('');
    s += [-1, 1].map(k => vak(x + k * 66 - 4, y + 20, 8, 330, '#d99a2b', 3)).join('');
    s += LAGEN.map(([h, b]) => vak(x - b, y + h, 2 * b, 12, '#f0b63c', 6) + vak(x - b, y + h + 8, 2 * b, 4, '#c98a1e', 2)).join('');
    return s;
  }
  function kabels(x, y, van) {
    let s = pad(`M${van[0]} ${van[1]}C${van[0] + 70} ${van[1] - 90} ${x - 90} ${y - 70} ${x - 14} ${y}`, 'none', 9, OP[2]);
    [-36, -12, 12, 36].forEach((d, i) => { s += pad(`M${x + d} ${y}` + LAGEN.map(([h], j) => { const v = j ? LAGEN[j - 1][0] + 12 : 0; return `V${y + v}` + (j ? `q${i % 2 ? 9 : -9} ${(h - v) / 2} 0 ${h - v}` : `V${y + h}`); }).join('') + `V${y + 372}`, 'none', 5, i % 2 ? NEER[2] : OP[2]); });
    return s;
  }
  const chipje = (x, y) => vak(x - 40, y, 80, 34, '#f0b63c', 6) + vak(x - 24, y + 7, 48, 20, NEER[2], 3);
  const kruis = (x, y, s) => pad(`M${x - s} ${y}H${x + s}M${x} ${y - s}V${y + s}`, 'none', s * .46, GEEL);
  function chip(x, y, r) {
    const id = 'kijker-chip';
    let s = `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id})">` + rond(x, y, r, '#f7e3b5') + vak(x - 92, y - 92, 184, 184, NEER[2], 10) + vak(x - 84, y - 84, 168, 168, '#7d45ec', 6) + pad(`M${x} ${y - 84}V${y + 84}`, 'none', 5, '#d9c6ff');
    s += [-52, 0, 52].map(d => pad(`M${x - 48} ${y + d}h8v-10h7v20h7v-20h7v20h7v-10H${x}M${x + 48} ${y + d}h-8v-10h-7v20h-7v-20h-7v20h-7v-10H${x}`, 'none', 3, '#d9c6ff') + kruis(x - 62, y + d, 15) + kruis(x + 62, y + d, 15)).join('');
    return s + '</g>' + rond(x, y, r, 'none', 8, INKT);
  }
  function qubit(x, y, r) {
    const id = 'kijker-qubit';
    let s = `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id})">` + rond(x, y, r, '#7d45ec');
    s += [1, 2, 3].map(i => rond(x, y, i * 36, 'none', 7, ['#a67bf7', '#9766f3', '#8a55f0'][i - 1])).join('');
    s += vak(x - 96, y - 44, 78, 88, GEEL, 10) + vak(x + 18, y - 44, 78, 88, GEEL, 10) + vak(x - 20, y - 8, 17, 16, GEEL) + vak(x + 3, y - 8, 17, 16, GEEL) + vak(x - 3.5, y - 14, 7, 28, OP[2], 2);
    s += pad(`M${x - 58} ${y - 62}q58 -36 116 0m-18 -14l18 14l-22 6`, 'none', 6, '#fff') + pad(`M${x + 58} ${y + 62}q-58 36 -116 0m18 14l-18 -14l22 -6`, 'none', 6, '#fff');
    return s + '</g>' + rond(x, y, r, 'none', 8, INKT);
  }

  function teken() {
    const breed = svg.clientWidth || 1000, klein = breed < 700, B = klein ? 640 : 1180, H = klein ? 850 : 560, maat = Math.max(17, 15 / (breed / B));
    // plek van elk onderdeel, breed naast elkaar en op een telefoon onder elkaar
    const P = klein ? { lap: [96, 420], kast: [96, 170], koel: [430, 60], chip: [170, 700, 125], qubit: [470, 700, 125] } : { lap: [104, 400], kast: [270, 200], koel: [560, 62], chip: [850, 170, 125], qubit: [1040, 410, 125] };
    const [lx, ly] = P.lap, [kx, ky] = P.kast, [x, y] = P.koel, [cx, cy, cr] = P.chip, [qx, qy, qr] = P.qubit;
    const chipPlek = [x, y + 389];
    let s = vak(0, klein ? 532 : 506, B, klein ? 6 : 54, klein ? STIL : '#ffe3cb', 3);
    s += deel(2, vak(kx - 58, ky, 116, klein ? 196 : 306, INKT, 8) + reeks(klein ? 4 : 6, i => vak(kx - 48, ky + 12 + i * 47, 96, 36, i % 2 ? '#4a2a80' : '#5d38a0', 5) + rond(kx - 34, ky + 30 + i * 47, 5, GEEL) + pad(`M${kx - 14} ${ky + 30 + i * 47}q7 -20 14 0t14 0t14 0`, 'none', 4, i % 2 ? OP[1] : NEER[1])));
    s += deel(1, vak(lx - 74, ly, 148, 92, INKT, 8) + vak(lx - 66, ly + 8, 132, 76, '#fff', 4) + [0, 1, 2].map(i => pad(`M${lx - 54} ${ly + 26 + i * 20}h108`, 'none', 3, STIL) + vak(lx - 40 + i * 28, ly + 17 + i * 20, 18, 18, i % 2 ? NEER[2] : OP[2], 4)).join('') + pad(`M${lx - 88} ${ly + 94}H${lx + 88}l-10 12H${lx - 78}Z`, INKT));
    s += pad(klein ? `M${lx} ${ly}V${ky + 196}` : `M${lx} ${ly}V${ly - 60}H${kx - 58}`, 'none', 5, STIL);
    s += deel(4, koelkast(x, y)) + deel(3, kabels(x, y, [kx + 40, ky])) + deel(5, chipje(x, y + 372));
    s += pad(`M${chipPlek[0] + 24} ${chipPlek[1]}L${cx - cr * .7} ${cy + (klein ? -cr * .72 : cr * .72)}M${chipPlek[0] + 24} ${chipPlek[1]}L${cx + (klein ? cr * .5 : -cr * .2)} ${cy + (klein ? -cr * .86 : cr)}`, 'none', 3, INKT, 'stroke-dasharray="2 8"');
    s += deel(5, chip(cx, cy, cr));
    s += pad(`M${cx + 78} ${cy + (klein ? 0 : 58)}L${qx - qr * (klein ? 1 : .8)} ${qy - (klein ? 20 : qr * .6)}`, 'none', 3, INKT, 'stroke-dasharray="2 8"') + deel(6, qubit(qx, qy, qr));
    const L = klein ? [[40, 398, [70, 430]], [46, 142, [72, 190]], [196, 28, [274, 55]], [600, 40, [556, 130]], [60, 566, [100, 640]], [588, 566, [540, 640]]] : [[40, 360, [70, 420]], [262, 166, [274, 214], 1], [296, 64, [379, 113]], [716, 486, [694, 450]], [730, 38, [768, 84]], [922, 516, [950, 470], 1]];
    s += DELEN.map((d, i) => bordje({ x: L[i][0], y: L[i][1], n: i + 1, naam: klein ? '' : d.naam, naar: L[i][2], maat, aan: i === gekozen, links: L[i][3] && !klein })).join('');
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.innerHTML = s;
    svg.querySelectorAll('.deel').forEach(g => g.classList.toggle('aan', +g.dataset.cijfer === gekozen + 1));
    [...$('binnen-lijst').children].forEach((k, i) => k.setAttribute('aria-pressed', i === gekozen));
    $('binnen-naam').textContent = DELEN[gekozen].naam; $('binnen-tekst').textContent = DELEN[gekozen].tekst;
  }
  $('binnen-lijst').innerHTML = DELEN.map((d, i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${d.naam}</button>`).join('');
  const kies = e => { const g = e.target.closest('[data-cijfer]'); if (g) { gekozen = g.dataset.cijfer - 1; teken(); } };
  svg.addEventListener('click', kies); $('binnen-lijst').addEventListener('click', kies);
  addEventListener('resize', teken); teken();
})();
