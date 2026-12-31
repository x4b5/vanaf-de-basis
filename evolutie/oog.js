/* Van lichtgevoelige vlek naar oog met lens, volgens Nilsson en Pelger. Links de doorsnede, rechts wat het oog ziet. */
(function () {
  'use strict';
  const { $, nl, pad, rond, ei, vak, woord, maat, bij, keuzes, f1, T, mix } = window.Teken, M = window.Model;
  const FASE = [[90, 'Een platte vlek met cellen die licht voelen. Het dier merkt daarmee het verschil tussen licht en donker, en dus een schaduw die langskomt. Waar het licht vandaan komt, blijft onbekend.'], [600, 'Een kuiltje. De rand werpt schaduw, dus de cellen op de ene kant vangen ander licht dan die op de andere. Dat geeft een richting.'], [1050, 'De opening knijpt samen. Elke cel kijkt nu naar een kleiner stuk van de wereld en er ontstaan grove vormen.'], [1300, 'Een gaatje, zoals bij de nautilus. De vis is nu een vage vlek op de juiste plek. Er valt nog maar weinig licht naar binnen, en verder dichtknijpen maakt het alleen donkerder.'], [1700, 'In het oog zit doorzichtige gelei. In de opening wordt die in het midden iets dichter, waardoor ze het licht buigt en bundelt: een begin van een lens. Voor een scherper beeld hoeft de opening nu niet nog kleiner te worden.'], [1830, 'Een bolle lens, zoals bij vissen en inktvissen. Hier houdt het model op. Een iris, een ooglid en kleuren zien horen er niet bij.']];
  function doorsnede(stap) {
    const svg = $('oog-svg'), h = 330, b = maat(svg, h); if (!b) return; const o = M.oog(stap), s = Math.min(1.25, b / 400), cy = h / 2, bodem = b * .5 + 78 * s;
    const punt = (t, d) => { const r = o.R + d; return [bodem + d * s - (r - r * Math.cos(t)) * s, cy + r * Math.sin(t) * s]; }, n = 60, rij = d => Array.from({ length: n + 1 }, (_, i) => punt(-o.boog / 2 + o.boog * i / n, d)), lijn = l => l.map(p => p.map(f1).join(' ')).join('L');
    const bi = rij(0), bu = rij(17), pi = rij(32), rand = [bi[0], bi[n]]; let s1 = '';
    // huid: vanaf de randen van de vlek naar boven en onder
    const hx = f1(Math.min(bi[0][0], pi[0][0])), huid = `M${lijn([...pi].reverse())}L${hx} ${f1(pi[0][1])}V-10H${b + 10}V${h + 10}H${hx}V${f1(pi[n][1])}Z`;
    s1 += vak(0, 0, b, h, '#e4f2f6') + pad(huid, '#f3c9ae') + pad(`M${lijn(bi)}Z`, '#cfe8f0') + pad(`M${lijn(bu)}L${lijn([...pi].reverse())}Z`, '#4a2b3f');
    for (let i = 0; i < n; i++) s1 += pad(`M${lijn([bi[i], bi[i + 1], bu[i + 1], bu[i]])}Z`, i % 2 ? '#ff9a3d' : '#ffb765');
    const g = o.gat * s / 2, mond = (rand[0][0] + rand[1][0]) / 2;
    if (o.lens > 0) s1 += rond(mond + 4, cy, (6 + o.lens * 1.05 * o.gat / 2) * s, mix('#cfe8f0', '#5aa6e0', .35 + .65 * o.lens), 'stroke="#2470c8" stroke-width="2"');
    // twee stralen van ver, die op de bodem een vlek belichten zo breed als het oog onscherp is
    const vlek = Math.min(g, bodem * .9) * (1 - o.lens * .97), q = Math.min(g * .86, h * .42);
    [-1, 1].forEach(k => { s1 += pad(`M0 ${f1(cy + k * q)}H${f1(mond)}L${f1(bodem - o.R * s + Math.sqrt(Math.max(0, (o.R * s) ** 2 - Math.min(q, vlek) ** 2)))} ${f1(cy + k * Math.min(q, vlek))}`, 'none', 3, '#e0a800'); });
    const lab = (x, y, t, naar, e) => `<path d="M${f1(x)} ${f1(y)}L${naar.map(f1).join(' ')}" stroke="${T}" stroke-width="1.5"/>` + woord(x + (e ? 5 : -5), y + 5, t, 14.5, `text-anchor="${e ? 'start' : 'end'}" paint-order="stroke" stroke="#f3c9ae" stroke-width="5"`);
    s1 += woord(10, cy - q - 9 > 16 ? cy - q - 9 : 18, 'licht', 14.5) + lab(b - 108, 28, 'zintuigcellen', punt(-o.boog * .22, 8), true) + lab(b - 108, h - 22, 'donkere laag', punt(o.boog * .25, 25), true) + (o.lens > .4 ? woord(mond + 4, cy + (14 + o.gat / 2 * o.lens) * s + 18, 'lens', 14.5, 'text-anchor="middle" paint-order="stroke" stroke="#f3c9ae" stroke-width="5"') : '');
    svg.innerHTML = s1;
  }
  function beeld(stap) {
    const svg = $('beeld-svg'), h = 330, b = maat(svg, h); if (!b) return; const o = M.oog(stap), sig = o.hoek / 90 * b / 2.35, kruip = stap > 538 ? .38 * Math.min(1, (stap - 538) / 687) * (1 - .85 * o.lens) : 0;
    const vis = (x, y, s, k, d) => `<g transform="translate(${x} ${y}) scale(${s})">${pad('M-70 0C-40 -42 30 -42 66 -4C40 34 -36 38 -70 0L-104 -30L-98 0L-104 30Z', k)}${pad('M-10 -32L12 -58L26 -26Z', d)}${rond(42, -8, 7, '#fff')}${rond(44, -8, 4, '#1a1a1a')}${pad('M62 4Q48 10 38 6', 'none', 3, '#1a1a1a')}</g>`;
    svg.innerHTML = `<defs><filter id="waas" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="${f1(Math.min(260, sig))}"/></filter><linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f1f2"/><stop offset="1" stop-color="#2f8fb0"/></linearGradient></defs><g filter="url(#waas)">${vak(-b, -h, b * 3, h * 1.01, '#c9f1f2')}${vak(-b, 0, b * 3, h, 'url(#water)')}${vak(-b, h - 1, b * 3, h, '#2f8fb0')}${pad(`M0 ${h}V${h - 50}Q${b * .3} ${h - 90} ${b * .55} ${h - 40}T${b} ${h - 60}V${h}Z`, '#d9b56a')}${pad(`M${b * .14} ${h - 50}q-20 -60 4 -110q18 50 6 110M${b * .22} ${h - 60}q-10 -50 10 -84q14 40 2 84`, '#2d7a4a')}${vis(b * .6, h * .4, b / 420, '#a33c0c', '#7c2a06')}</g>${kruip > .01 ? vak(0, 0, b, h, '#0a1018', 0, `opacity="${f1(kruip * 10) / 10}"`) : ''}`;
  }
  function teken() {
    const stap = Number($('oog-stap').value), o = M.oog(stap), g = M.generaties(stap); $('o-oog').textContent = nl(stap);
    doorsnede(stap); beeld(stap);
    $('oog-tekst').innerHTML = FASE.find(f => stap < f[0])[1] + ` <b>${stap ? `Dit is ${nl(Math.round(g / 100) * 100)} generaties na de vlek.` : ''}</b>`; $('oog-hoek').textContent = `Eén cel op de bodem kijkt hier naar een stuk wereld van ongeveer ${nl(o.hoek, o.hoek < 10 ? 1 : 0)} graden breed. Bij jou is dat, in het scherpste punt van je oog, minder dan een honderdste graad.`;
  }
  const zet = keuzes($('oog-fase'), [{ id: '0', naam: 'Platte vlek' }, { id: '538', naam: 'Kuil' }, { id: '1225', naam: 'Gaatje' }, { id: '1829', naam: 'Lens' }], '0', id => { $('oog-stap').value = id; teken(); });
  $('oog-stap').addEventListener('input', () => { zet($('oog-stap').value); teken(); }); bij(teken);
})();
