/* De bovenste kilometer: lucht onder druk, kleuren die verdwijnen, verstoppen, de nachtelijke trek en de sneeuw. */
(function () {
  'use strict';
  const { $, K, nl, meter, water, rgb, vak, rond, ei, pad, woord, zet, lampje, ruis, maat, bij, op, w, keuzes, reeks, f1, wijd } = window.Teken, M = window.Model, { dier } = window.Dieren;
  const wit = 'class="wit"', witv = 'class="wit vet"', midden = 'text-anchor="middle"';

  /* 1. ballon met lucht naast een ballon met water */
  let mol = 6 * M.totaal(0), knal = false;
  function lucht() {
    const d = w('l-diep'), W = maat($('l-svg'), 400); $('o-l-diep').textContent = meter(d);
    let v = mol / M.totaal(d); if (v > 9) knal = true;
    if (W) {
      const H = 400, y = 112 + d / 60 * 210, r = 46 * Math.cbrt(v / 6), a = W * .36, b = W * .72; let s = '';
      s += reeks(32, i => vak(0, 20 + i * 12, W, 12.6, water(i * 2))) + vak(0, 0, W, 20, '#e9f7fd');
      for (let m = 0; m <= 60; m += 10) s += `<path d="M0 ${112 + m * 3.5}H${W}" stroke="#fff" stroke-opacity=".28"/>` + woord(10, 107 + m * 3.5, m + ' m', 15, wit);
      if (knal) s += reeks(9, i => pad(`M${a + Math.cos(i * .7) * 26} ${y + Math.sin(i * .7) * 26}l${f1(Math.cos(i * .7) * 26)} ${f1(Math.sin(i * .7) * 26)}`, 'none', 9, K.rood)) + woord(a, y + 6, 'knal', 18, `${witv} ${midden}`);
      else s += pad(`M${a} ${y + r}v34`, 'none', 2, '#fff') + rond(a, y, r, K.rood) + ei(a - r * .35, y - r * .4, r * .22, r * .14, '#ffb3a6') + pad(`M${a - 5} ${y + r + 7}l5 -8l5 8Z`, K.rood);
      s += pad(`M${b} ${y + 46}v34`, 'none', 2, '#fff') + rond(b, y, 46, '#8fdcf5') + ei(b - 16, y - 18, 10, 6, '#fff') + pad(`M${b - 5} ${y + 53}l5 -8l5 8Z`, '#8fdcf5');
      s += woord(a, 48, 'lucht', 16, `class="vet" ${midden}`) + woord(b, 48, 'water', 16, `class="vet" ${midden}`);
      $('l-svg').innerHTML = s;
    }
    const x = knal ? 'De ballon is geknapt. De lucht die je op diepte bijvulde, zette bij het stijgen uit tot er geen ruimte meer was. Met longen vol lucht uit een duikfles gebeurt hetzelfde. Daarom leert elke duiker als eerste: nooit je adem inhouden als je stijgt.' :
      d < 1 ? (v > 6.3 ? `De ballon is opgezwollen tot ${nl(v, 1)} liter, maar houdt het nog net.` : 'Aan de oppervlakte zit er zes liter lucht in, ongeveer zoveel als in je longen. Laat hem zakken.') :
      `De druk is hier ${nl(M.totaal(d), 1)} keer die aan de oppervlakte. De lucht neemt hier ${nl(v, 1)} liter in. Het water in de andere ballon is niet zichtbaar kleiner geworden.`;
    $('l-tekst').textContent = x;
  }
  op(['l-diep'], lucht);
  $('l-vul').addEventListener('click', () => { mol = 6 * M.totaal(w('l-diep')); knal = false; lucht(); });

  /* 2. kleuren op diepte, uitgerekend uit de verzwakking per kleur */
  let kl = false;
  // Zuiver rood (650 nm) dooft het snelst. Geel en wit kaatsen ook geel licht (575 nm) terug, en dat komt verder.
  const KB = [.36, .05, .019], verf = (hex, L, d) => { const c = [1, 3, 5].map(p => parseInt(hex.slice(p, p + 2), 16)), m = Math.min(1, Math.max(0, c[1] / Math.max(c[0], 1) - .32) / .5), r = d === undefined ? 1 : Math.exp((KB[0] - (.36 + (.089 - .36) * m)) * d); return 'rgb(' + c.map((v, i) => Math.round(Math.min(255, v * L[i] * (i ? 1 : r)))).join(',') + ')'; };
  function kleur() {
    const d = w('k-diep'), svg = $('k-svg'), W = maat(svg, b => b < 640 ? 330 : 400); $('o-k-diep').textContent = meter(d);
    if (W) {
      const H = W < 640 ? 330 : 400, over = KB.map(k => Math.exp(-k * d)), oog = 1 / Math.max(over[2], .02) ** .62;
      const L = over.map(v => v * oog), D = kl ? [1.02, .98, .86] : L, bg = rgb(d * 1.6 + 25), h = W < 640 ? .62 : .95;
      let s = vak(0, 0, W, H, `rgb(${bg.join(',')})`); if (kl) s += `<radialGradient id="g-k"><stop offset="0" stop-color="${K.lamp}" stop-opacity=".55"/><stop offset="1" stop-color="${K.lamp}" stop-opacity="0"/></radialGradient>` + ei(W / 2, H * .5, W * .55, H * .6, 'url(#g-k)');
      // een rif met één ding per kleur
      s += pad(`M0 ${H}V${H - 60}Q${W * .3} ${H - 100} ${W * .55} ${H - 56}T${W} ${H - 80}V${H}Z`, verf('#b9ab94', D, kl ? undefined : d));
      const kleurDier = (t) => t.replace(/#[0-9a-f]{6}/gi, c => verf(c, D, kl ? undefined : d)).replace(/"#fff"/g, `"${verf('#ffffff', D, kl ? undefined : d)}"`);
      s += zet(W * .24, H * .6, h, kleurDier(dier('garnaal')));
      const vis = (x, y, c, c2, z) => zet(x, y, z, pad('M-70 0Q-30 -44 30 -22L70 -36Q58 0 70 36L30 22Q-30 44 -70 0Z', verf(c, D, kl ? undefined : d)) + pad('M-10 -34Q0 0 -10 33L12 30Q20 0 12 -30Z', verf(c2, D, kl ? undefined : d)) + rond(-42, -6, 7, verf('#ffffff', D, kl ? undefined : d)) + rond(-43, -6, 4, '#0a1c38'));
      s += vis(W * .64, H * .24, '#ffd21f', '#ffffff', h) + vis(W * .3, H * .2, '#2f7fe8', '#0f3f9a', h * .8) + vis(W * .82, H * .52, '#ff8a1f', '#ffffff', h * .75);
      s += reeks(4, i => pad(`M${W * .55 + i * 17 * h} ${H - 62}q${-16 + i * 9} -40 0 -78t${4 - i * 3} -52`, 'none', 9 * h, verf('#2fae4e', D, kl ? undefined : d)));
      s += reeks(5, i => pad(`M${W * .9} ${H - 70}q${(i - 2) * 9} -30 ${(i - 2) * 19 * h} ${-74 * h}`, 'none', 10 * h, verf('#e0218a', D, kl ? undefined : d)));
      svg.innerHTML = s;
    }
    const r = M.over(.36, d) * 100;
    $('k-balk').innerHTML = M.KLEUREN.map(([n, , k, c]) => { const v = M.over(k, d) * 100; return `<div><span>${n}</span><i style="--v:${f1(v)}%;--c:${c}"></i><b>${v >= 1 ? nl(v) : v >= .05 ? nl(v, 1) : '0'}%</b></div>`; }).join('');
    $('k-tekst').textContent = kl && d >= 2 ? 'Een lamp brengt de kleuren terug, want dit licht hoeft maar een paar meter water door. De garnaal was al die tijd rood. Er was alleen geen rood licht om dat te laten zien.' :
      d < 2 ? 'Vlak onder de oppervlakte is elke kleur er nog. Zak langzaam en let op de garnaal.' : d < 12 ? `Van het rode licht is nog ${nl(r)} procent over. De garnaal wordt eerst bruin, dan grijs.` : d < 40 ? 'Rood is weg en oranje bijna. Het geel begint te vergroenen. De garnaal is donker blauwgroen, net als het water.' : d < 110 ? 'Alleen blauw, violet en wat groen zijn over. Een dier dat rood is, valt nu weg tegen het donker.' : 'Alles is blauw of zwart. Wie hier rood is, is onzichtbaar.';
  }
  op(['k-diep'], kleur);
  $('k-lamp').addEventListener('click', e => { kl = !kl; e.currentTarget.setAttribute('aria-pressed', kl); e.currentTarget.textContent = kl ? 'Lamp aan' : 'Lamp uit'; kleur(); });

  /* 3a. van onderaf gezien: maak de buik even licht als het water erboven */
  function buik() {
    const d = w('b-diep'), b = w('b-licht') / 100, W = maat($('b-svg'), 340); $('o-b-diep').textContent = meter(d); $('o-b-licht').textContent = nl(b * 100) + ' procent';
    // helderheid op een logaritmische schaal: 300 m is 1, 900 m is 0
    const doel = 1 - (d - 300) / 600, verschil = b - doel;
    const tint = q => { const a = [9, 26, 64], c = [88, 172, 232]; return `rgb(${a.map((v, i) => Math.round(v + (c[i] - v) * q)).join(',')})`; };
    if (W) {
      const H = 340, z = Math.min(1.9, W / 270);
      const stip = Math.abs(verschil) < .045 ? .12 : f1(Math.min(.9, .2 + b * .7) * 10) / 10; let s = `<radialGradient id="g-b"><stop offset="0" stop-color="${tint(doel)}"/><stop offset="1" stop-color="${tint(Math.max(0, doel - .22))}"/></radialGradient>` + vak(0, 0, W, H, tint(Math.max(0, doel - .22))) + ei(W / 2, H / 2, W * .75, H * .85, 'url(#g-b)');
      // bijlvis van onderaf: smal lijf, kleine vinnen; de lampen vullen het silhouet
      const vorm = 'M-86 0Q-60 -24 -10 -22Q34 -18 62 -5L92 -20Q86 0 92 20L62 5Q34 18 -10 22Q-60 24 -86 0Z';
      s += zet(W / 2, H / 2, z, pad(vorm, tint(b)) + pad('M-20 -21Q0 -52 22 -50Q16 -30 14 -17ZM-20 21Q0 52 22 50Q16 30 14 17Z', tint(b)) + (b > .03 ? reeks(9, i => ei(-58 + i * 13, -6, 3.6, 5, K.gloed, `opacity="${stip}"`) + ei(-58 + i * 13, 6, 3.6, 5, K.gloed, `opacity="${stip}"`)) : ''));
      $('b-svg').innerHTML = s;
    }
    $('b-tekst').textContent = Math.abs(verschil) < .045 ? 'Weg. Van onderaf is de vis even helder als het water erboven. Verander nu de diepte: dan kloppen de lampen niet meer en zie je hem weer.' : verschil < 0 ? (b < .02 ? 'Met de lampen uit is de vis een donkere vlek tegen het laatste daglicht. Rovers die omhoog kijken, zien precies dit.' : 'Nog te donker. Er blijft een schaduw over.') : 'Te fel. Nu is de vis juist een lamp in het donker.';
  }
  op(['b-diep', 'b-licht'], buik);

  /* 3b. vier huiden in een zoeklicht */
  const HUID = [['Zilver', .55, .6], ['Rood', .012, .45], ['Zwart', .02, .02], ['Ultrazwart', .004, .004]]; let zoek = 'blauw';
  function huid() {
    const svg = $('h-svg'), W = maat(svg, b => b < 640 ? 404 : 240); if (!W) return;
    const smal = W < 640, H = smal ? 404 : 240, c = zoek === 'blauw' ? [96, 190, 255] : [255, 90, 70]; let s = vak(0, 0, W, H, '#071230');
    HUID.forEach(([n, bl, ro], i) => {
      const x = smal ? W * (i % 2 ? .75 : .25) : W * (.125 + i * .25), y = smal ? 88 + (i > 1 ? 190 : 0) : 104, R = zoek === 'blauw' ? bl : ro, q = Math.min(1, Math.log10(1 + R * 500) / Math.log10(301));
      s += ei(x, y, 74, 62, `rgb(${c.join(',')})`, 'opacity=".13"');
      const f = `rgb(${[7, 18, 48].map((v, j) => Math.round(v * .9 + (c[j] - v) * q)).join(',')})`;
      s += zet(x, y, .72, pad('M-80 4Q-60 -40 0 -36Q40 -30 62 -6L94 -30Q86 0 94 30L62 10Q30 36 -10 36Q-60 34 -80 4Z', f) + pad('M-78 8Q-58 20 -40 12', 'none', 3, '#071230') + rond(-48, -8, 7, '#071230'));
      s += woord(x, y + 90, n, 16, `${witv} ${midden}`) + woord(x, y + 110, `kaatst ${nl(R * 100, R < .01 ? 1 : 0)}% terug`, 14.5, `${wit} ${midden}`);
    });
    svg.innerHTML = s;
    $('h-tekst').textContent = zoek === 'blauw' ? 'Bijna alle lichtgevende dieren maken blauw licht, want dat komt het verst. Een zilveren huid spiegelt het terug en verraadt zichzelf. Rood en zwart slikken bijna alles in, en ultrazwart het meest.' : 'De draakvis, een rover uit de diepzee, heeft onder elk oog een rode lamp en kan zelf rood zien. Bijna geen ander diepzeedier kan dat. De rode vermomming werkt nu niet meer, en de prooi merkt niet dat hij beschenen wordt.';
  }
  keuzes('h-lamp', [['blauw', 'Blauw zoeklicht'], ['rood', 'Rood zoeklicht']], 'blauw', k => { zoek = k; huid(); }); bij(huid);

  /* 4. de trek: wat een echolood op één dag ziet */
  function trek() {
    const u = w('n-uur'), svg = $('n-svg'), W = maat(svg, 400); $('o-n-uur').textContent = `${Math.floor(u)}.${String(Math.round(u % 1 * 60)).padStart(2, '0')} uur`;
    const L = M.laag(u), l = 52, y = m => 34 + m * .56, x = t => l + (W - l - 12) * t / 24;
    if (W) {
      const H = 400; let s = vak(0, 0, W, H, water(700)) + reeks(24, i => vak(x(i), 0, (W - l - 12) / 24 + .8, 34, M.zon(i + .5) > .75 ? '#a8e0fa' : M.zon(i + .5) > .2 ? '#ffb27d' : '#24407e'));
      s += reeks(34, i => vak(l, 34 + i * 11, W - l - 12, 11.6, water(i * 19)));
      [0, 200, 400, 600].forEach(m => { s += `<path d="M${l} ${y(m)}H${W - 12}" stroke="#fff" stroke-opacity=".25"/>` + woord(l - 7, y(m) + 5, m, 15, `${wit} text-anchor="end"`); });
      for (let i = 0; i < 1100; i++) { const t = ruis(i) * 24, r = ruis(i + 3000) - .5, blijf = i % 6 === 0, m = blijf ? 450 + r * 150 : Math.max(6, M.laag(t) + r * (70 + 70 * M.zon(t))); s += rond(x(t), y(m), 1.7, t <= u ? '#ffffff' : '#9ec3ea', `opacity="${t <= u ? .9 : .22}"`); }
      s += `<path d="M${x(u)} 34V${H}" stroke="${K.lamp}" stroke-width="3"/>` + rond(x(u), y(L), 9, K.lamp);
      s += woord(x(12), 23, 'dag', 15, `class="vet" ${midden}`) + woord(x(2.6), 23, 'nacht', 15, `${witv} ${midden}`) + woord(x(21.4), 23, 'nacht', 15, `${witv} ${midden}`);
      svg.innerHTML = s;
    }
    const v = Math.abs(M.laag(u + .5) - M.laag(u - .5));
    $('n-tekst').textContent = v > 40 ? (u < 12 ? 'De zon komt op en de hele laag zakt. Wie nu te laat is, wordt gezien.' : 'Het schemert. Miljarden dieren zwemmen omhoog, even snel als het water boven hen donker wordt.') : L > 300 ? 'Overdag hangt de laag rond 450 meter. Daar is het zo schemerig dat rovers weinig zien.' : 'In het donker eten de dieren zich vol in de bovenste honderd meter. Een kleiner deel blijft altijd beneden.';
  }
  op(['n-uur'], trek);

  /* 5. hoeveel er overblijft van wat valt */
  function val() {
    const d = w('s-diep'), W = maat($('s-svg'), 380); $('o-s-diep').textContent = meter(d); const g = M.sneeuw(d) * 100;
    if (W) {
      const H = 380, y = m => 16 + (m - 100) / 10800 * (H - 60); let s = reeks(38, i => vak(0, i * 10, W, 10.6, water(100 + i * 285)));
      const n = W < 640 ? 420 : 800; for (let i = 0; i < n; i++) { const p = ruis(i), m = 100 / p ** (1 / .858); if (m > 10900) continue; for (let j = 0; j < 3; j++) { const q = ruis(i * 3 + j + 900), r = ruis(i * 3 + j + 7000), e = 100 + (m - 100) * r; s += rond(q * W, y(e), 1.2 + (i % 4) * .4, '#fff', 'opacity=".8"'); } }
      s += vak(0, H - 34, W, 34, K.bodem) + `<path d="M0 ${y(d)}H${W}" stroke="${K.lamp}" stroke-width="3"/>` + vak(12, y(d) + (d > 8500 ? -42 : 8), 104, 32, K.lamp, 16) + woord(64, y(d) + (d > 8500 ? -20 : 30), nl(g, g < 10 ? 1 : 0) + ' gram', 17, `class="vet" ${midden}`);
      $('s-svg').innerHTML = s;
    }
    $('s-tekst').textContent = d < 200 ? `Hier is nog ${nl(g)} gram over van de honderd gram koolstof die op honderd meter langskwam. Dieper wordt het snel minder.` : d < 1500 ? `Er is nog ${nl(g)} gram over. De rest is onderweg opgegeten, vooral door bacteriën en kleine kreeftachtigen.` : d < 6000 ? `Op ${meter(d)} komt nog ${nl(g, 1)} gram aan. Alles wat hier leeft, moet het daarmee doen.` : `Volgens deze berekening is er nog ${nl(g, 1)} gram over. Toch is er in een trog, een lange kloof in de zeebodem, meer te eten dan op de vlakte ernaast: langs de steile wanden glijdt voedsel naar het diepste punt.`;
  }
  op(['s-diep'], val);
})();
