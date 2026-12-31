/* De arm: wat kan hij zonder het brein? Kies een taak, voorspel, en kijk wat een losse arm deed in het laboratorium. */
(function () {
  'use strict';
  const { $, K, pad, vak, rond, ei, woord, maat, bij, w, speel, keuzes, lijn, arm, midden, f1, nl } = window.Teken;
  const glad = (a, b, x) => { const q = Math.max(0, Math.min(1, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
  const TAAK = {
    strek: { knop: 'Zich strekken', vraag: 'Kan een losse arm een vloeiende strekbeweging maken?', ja: true, uitleg: 'Ja. Onderzoekers prikkelden in 2001 de zenuwstreng van een arm die van het brein was losgemaakt. Er liep een bocht van de wortel naar de punt, bijna gelijk aan die van een levend dier dat naar iets reikt. Het brein hoeft dus alleen te zeggen dát de arm moet strekken. Hoe dat moet, zit in de arm.' },
    knijp: { knop: 'Terugtrekken bij pijn', vraag: 'Trekt een losse arm zich terug als je erin knijpt?', ja: true, uitleg: 'Ja, binnen een seconde. Losse armen van tien octopussen krompen ineen en bogen van de prikkel weg. Dat heet een reflex. Jij trekt je hand ook van een hete pan voordat je brein het weet.' },
    pak: { knop: 'Iets vastpakken', vraag: 'Kan een losse arm nog iets vastgrijpen?', ja: true, uitleg: 'Ja. Tot ongeveer een uur na het losmaken grepen de zuignappen alles wat ze raakten, op één ding na: de huid van een octopus. In die huid zit een stof die het grijpen remt. Zo raakt een dier met acht plakkende armen niet in zichzelf verward.' },
    leer: { knop: 'Kiezen wat hij leerde', vraag: 'Kiest een arm zelf de buis waar gisteren eten lag?', ja: false, uitleg: 'Nee. Dat bleek bij levende octopussen, met al hun armen er nog aan. Vijf van de zes leerden in een doolhof met twee buizen links of rechts te kiezen. Daarna deden ze het ook goed met een arm die nog nooit had geoefend. De les zat dus niet in de arm maar in het brein, waar alle armen er iets aan hebben.' },
    oog: { knop: 'Reiken naar wat het oog ziet', vraag: 'Vindt een losse arm een doel dat alleen de ogen zien?', ja: false, uitleg: 'Nee. Een octopus kan zijn arm door een buis en buiten het water naar een zichtbaar doel sturen, maar daarvoor moeten beeld en arm samenkomen in het brein. De arm heeft zelf geen beeld.' }
  };
  let taak = 'strek', gok = {}, vast = false, q = 0, stop = () => {};
  function teken() {
    const svg = $('a-svg'), W = maat(svg, b => b < 560 ? 300 : 360); if (!W) return; const H = W < 560 ? 300 : 360, y0 = H * .52, bx = Math.max(74, W * .13), x0 = bx + Math.max(44, W * .06), L = Math.min(W - x0 - 34, 720), dik = W < 560 ? 40 : 58;
    let s = vak(0, 0, W, H, K.water) + pad(`M0 ${H - 26}Q${W * .3} ${H - 40} ${W * .6} ${H - 24}T${W} ${H - 30}V${H}H0Z`, '#ecd9ad');
    const wieg = Math.sin(q * 6.283) * .04;
    const krul = W < 560 ? .42 : .6; let hoek = u => -.12 + .5 * Math.sin(u * 4.4) + wieg, P, extra = '', na = '';
    if (taak === 'strek') { const b = .12 + .9 * q; hoek = u => { const recht = -.05; return u < b ? recht : recht - 2.2 * glad(b, b + .1, u) - 13 * Math.max(0, u - b - .05); }; }
    if (taak === 'knijp') { const k = q < .2 ? 0 : q < .5 ? glad(.2, .42, q) : 1 - .5 * glad(.6, 1, q); hoek = u => (1 - k) * (.02 + .3 * Math.sin(u * 4)) + k * (1.0 * Math.sin(u * 15) - .5 * u); }
    if (taak === 'pak') { const k = glad(.15, .85, q); hoek = u => .06 - .15 * Math.sin(u * 3) + k * 5.6 * Math.max(0, u - krul) / (1 - krul); }
    if (taak === 'leer') { const k = vast && !TAAK.leer.ja ? glad(.2, 1, q) : 0; hoek = u => .02 + .1 * Math.sin(u * 5 + q * 9) + (.5 * Math.sin(q * 12)) * glad(.5, 1, u); }
    if (taak === 'oog') hoek = u => .1 + .16 * Math.sin(u * 5 + q * 6) + (.35 * Math.sin(q * 9) + .3) * glad(.4, 1, u);
    const lang = taak === 'knijp' ? L * (1 - .1 * (q > .2 ? glad(.2, .42, q) : 0)) : taak === 'leer' ? L * .7 : taak === 'oog' ? L * .74 : L * .95;
    P = lijn(x0 - 6, y0 - (taak === 'strek' ? -10 : 0), lang, dik, hoek);
    const op = u => P[Math.round(u * (P.length - 1))];
    if (taak === 'leer') { const tx = x0 + L * .74, tb = W - tx - 14; extra = [[-1, 'eten'], [1, 'leeg']].map(([k, t]) => { const y = y0 + k * 58; return pad(`M${f1(tx)} ${f1(y - 24)}H${f1(tx + tb)}M${f1(tx)} ${f1(y + 24)}H${f1(tx + tb)}`, 'none', 4, '#7c8f98') + (t === 'eten' ? krab(tx + tb * .62, y + 6, .55) : ''); }).join(''); }
    if (taak === 'oog') { const tx = W - 60; na = krab(tx, H * .22, .8) + rond(tx, H * .22, 40, 'none', `stroke="${K.zenuw}" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"`); }
    if (taak === 'pak') { const e = lijn(x0 - 6, y0, lang, dik, u => .06 - .15 * Math.sin(u * 3) + 5.6 * Math.max(0, u - krul) / (1 - krul)).filter(p => p.u >= krul + .02), mx = e.reduce((t, p) => t + p.x, 0) / e.length, my = e.reduce((t, p) => t + p.y, 0) / e.length, R = lang * (1 - krul) / 5.6; extra = rond(mx, my, R - dik * .16, K.steen, `stroke="${K.inkt}" stroke-width="2.5"`); }
    if (taak === 'knijp') { const e = op(.7), o = q < .2 ? 1 : 0; if (q < .35) na = pad(`M${f1(e.x - 34)} ${f1(e.y - 78)}Q${f1(e.x - 30)} ${f1(e.y - 40)} ${f1(e.x - 5)} ${f1(e.y - 12 - (q < .1 ? 10 : 0))}M${f1(e.x + 34)} ${f1(e.y - 78)}Q${f1(e.x + 30)} ${f1(e.y - 40)} ${f1(e.x + 5)} ${f1(e.y - 12 - (q < .1 ? 10 : 0))}`, 'none', 6, '#7c8f98'); }
    s += extra + arm(P, 1);
    // de zenuwstreng, met de plek waar het signaal nu is
    s += pad(midden(P, .02, .96), 'none', 5, K.zenuw);
    const vuur = taak === 'strek' ? .12 + .9 * q : taak === 'knijp' ? .7 : taak === 'pak' ? .84 : -1; if (vuur > 0 && vuur < 1 && q > .02 && q < .98) { const e = op(Math.min(.98, vuur)); s += rond(e.x, e.y, 13, K.fel, `stroke="${K.zenuw}" stroke-width="4"`); }
    // het brein, los van de arm
    s += ei(bx - 22, y0, 44, 50, K.organ, `stroke="${K.inkt}" stroke-width="2.5"`) + pad(`M${bx - 50} ${y0 - 14}q14 -20 28 0t28 0M${bx - 52} ${y0 + 10}q14 -18 28 0t30 0`, 'none', 4, K.zenuw) + pad(`M${bx + 22} ${y0 - 34}l14 68`, 'none', 5, '#d12a2a') + woord(bx - 22, y0 + 76, 'brein', 15.5, 'text-anchor="middle" class="vet"') + woord(bx + 40, y0 - 44, 'los', 15.5, 'class="vet" text-anchor="middle"') + na;
    svg.innerHTML = s;
  }
  function krab(x, y, s) { return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${pad('M-22 6l-16 10M-20 12l-12 16M22 6l16 10M20 12l12 16M-20 -4l-14 -12M20 -4l14 -12', 'none', 5, '#8d2517')}${rond(-38, -20, 9, '#d1462f', `stroke="${K.inkt}" stroke-width="2.5"`)}${rond(38, -20, 9, '#d1462f', `stroke="${K.inkt}" stroke-width="2.5"`)}${ei(0, 4, 27, 19, '#d1462f', `stroke="${K.inkt}" stroke-width="2.5"`)}${rond(-9, -8, 4, K.inkt)}${rond(9, -8, 4, K.inkt)}</g>`; }
  function toon() {
    const t = TAAK[taak], g = gok[taak]; $('a-vraag').textContent = t.vraag; $('a-ja').setAttribute('aria-pressed', g === true); $('a-nee').setAttribute('aria-pressed', g === false);
    $('a-tekst').textContent = g === undefined ? 'Wat denk je? Kies ja of nee, dan zie je wat er gebeurt.' : (g === t.ja ? 'Je voorspelling klopt. Het antwoord: ' : 'Je voorspelling klopt niet. Het juiste antwoord: ') + t.uitleg;
    const n = Object.keys(gok).length, goed = Object.keys(gok).filter(k => gok[k] === TAAK[k].ja).length; $('a-stand').textContent = n ? `${goed} van ${n} goed voorspeld` + (n === 5 ? '. De grens: bewegen en reageren kan de arm zelf, leren en plannen doet het brein.' : '') : '';
  }
  const kies = keuzes('a-taak', Object.entries(TAAK).map(([k, t]) => [k, t.knop]), taak, k => { stop(); taak = k; q = 0; vast = false; toon(); teken(); });
  const raad = v => { gok[taak] = v; toon(); stop(); q = 0; stop = speel(taak === 'knijp' ? 1800 : 2600, x => { q = x; teken(); }); };
  $('a-ja').addEventListener('click', () => raad(true)); $('a-nee').addEventListener('click', () => raad(false));
  toon(); bij(teken);

  /* tasten in een donker hol: je krijgt alleen wat een zuignap doorgeeft */
  const DING = [
    { x: 12, naam: 'een steen', hard: 95, eet: 3, rot: 6, zelf: 0, goed: false, zin: 'Hard, en er kwam geen smaak van af.' },
    { x: 31, naam: 'een verse krab', hard: 82, eet: 78, rot: 8, zelf: 0, goed: true, zin: 'Hard, met de smaak van prooi en bijna geen bacteriën.' },
    { x: 50, naam: 'je eigen arm', hard: 14, eet: 10, rot: 5, zelf: 92, goed: false, zin: 'Zacht, met de stof uit octopushuid die het grijpen remt.' },
    { x: 69, naam: 'een dode krab van dagen oud', hard: 74, eet: 52, rot: 94, zelf: 0, goed: false, zin: 'Prooi, maar dik bedekt met bacteriën. In het laboratorium lieten octopussen zulke krabben liggen.' },
    { x: 88, naam: 'een mossel', hard: 97, eet: 61, rot: 10, zelf: 0, goed: true, zin: 'Zo hard als de steen, maar met de smaak van prooi.' }];
  const keus = {}; const bijDing = p => DING.find(d => Math.abs(d.x - p) <= 6);
  function hol() {
    const p = w('t-plek'), d = bijDing(p), W = maat($('t-svg'), 250); $('t-pak').disabled = $('t-laat').disabled = !d;
    if (W) {
      const x = v => 20 + (W - 40) * v / 100, r = W < 500 ? 20 : 30; let s = vak(0, 0, W, 250, '#4a2a44') + pad(`M0 0H${W}V50Q${W * .8} 84 ${W * .55} 60T0 70Z`, '#6d4a63') + pad(`M0 250V208Q${W * .3} 196 ${W * .6} 210T${W} 204V250Z`, '#6d4a63');
      DING.forEach((q, i) => { const k = i in keus; s += k ? tekenDing(i, x(q.x), 186, r / 30) : `<ellipse cx="${f1(x(q.x))}" cy="188" rx="${r}" ry="${r * .8}" fill="#5c3854" class="vraag"/><text x="${f1(x(q.x))}" y="194" text-anchor="middle" style="font-size:18px;fill:#fff">?</text>`; });
      const L = [[-20, 96], [x(p) * .5, 92], [x(p) - 10, 104], [x(p), 128], [x(p) + (d ? 6 : 14), d ? 160 : 146]]; const P = window.Teken.langs(L, 44, 70, .3); s += arm(P, -1) + pad(midden(P, 0, .97), 'none', 4, K.zenuw);
      $('t-svg').innerHTML = s;
    }
    $('t-balk').innerHTML = [['hard', 'Hardheid', '#8a7a84'], ['eet', 'Smaak van prooi', K.huid], ['rot', 'Bacteriën', '#5d8f2a'], ['zelf', 'Octopushuid', K.zenuw]].map(([k, n, c]) => `<div><span>${n}</span><i style="--v:${d ? d[k] : 0}%;--c:${c}"></i></div>`).join('');
    const i = DING.indexOf(d), klaar = Object.keys(keus).length;
    $('t-tekst').textContent = !d ? (klaar === 5 ? `Je hebt alles gevoeld: ${DING.filter((q, j) => keus[j] === q.goed).length} van de 5 goed, zonder iets te zien.` : 'De arm voelt niets. Schuif verder het hol in.') : i in keus ? `Het was ${d.naam}. ${d.zin} ${keus[i] === d.goed ? 'Goede keus.' : d.goed ? 'Dit had je kunnen eten.' : 'Dit had je beter laten liggen.'}` : 'Er ligt iets. Lees wat de zuignap doorgeeft en beslis.';
  }
  function tekenDing(i, x, y, s) { const o = `stroke="${K.inkt}" stroke-width="2.5"`; return i === 1 ? krab(x, y, s) : i === 3 ? `<g opacity=".75">${krab(x, y, s)}</g>` + [[-14, 4], [6, -4], [14, 10], [-2, 12]].map(([a, b]) => rond(x + a * s, y + b * s, 4.5 * s, '#a5d65a')).join('') : i === 0 ? pad(`M${x - 28 * s} ${y + 18 * s}l8 -30l24 -8l22 14l4 24Z`, K.steen, 2.5) : i === 4 ? pad(`M${x - 28 * s} ${y + 16 * s}Q${x - 14 * s} ${y - 34 * s} ${x + 28 * s} ${y + 4 * s}Q${x + 10 * s} ${y + 26 * s} ${x - 28 * s} ${y + 16 * s}Z`, '#3f4f8a', 2.5) : arm(window.Teken.langs([[x - 34 * s, y + 20 * s], [x - 10 * s, y - 14 * s], [x + 16 * s, y - 6 * s], [x + 14 * s, y + 14 * s], [x, y + 10 * s]], 24 * s)); }
  $('t-plek').addEventListener('input', hol);
  const beslis = v => { const d = bijDing(w('t-plek')); if (d) { keus[DING.indexOf(d)] = v; hol(); } };
  $('t-pak').addEventListener('click', () => beslis(true)); $('t-laat').addEventListener('click', () => beslis(false)); bij(hol);

  /* twee richtingen: hoeveel zenuwvezels lopen er tussen arm en brein */
  const RICHT = { op: [['zintuigcellen in de zuignappen', 18e6], ['vezels naar het brein', 14e4]], neer: [['vezels vanuit het brein', 32e3], ['cellen die spieren aansturen', 3e6]] };
  let kant = 'op';
  function vezels() {
    const W = maat($('v-svg'), 230); if (!W) return; const [a, b] = RICHT[kant], h = n => Math.max(2.5, 150 * Math.sqrt(n / 18e6)), A = h(a[1]), B = h(b[1]), l = 16, r = W - 16, m = 88;
    $('v-svg').innerHTML = vak(0, 0, W, 230, '#fff') + pad(`M${l} ${m - A / 2}C${W * .5} ${m - A / 2} ${W * .5} ${m - B / 2} ${r} ${m - B / 2}V${m + B / 2}C${W * .5} ${m + B / 2} ${W * .5} ${m + A / 2} ${l} ${m + A / 2}Z`, K.zenuwLicht, 2.5, K.zenuw) + pad(`M${W / 2 - 12} ${m - 9}l12 9l-12 9`, 'none', 4, K.zenuw) + woord(l, 196, nl(a[1]), 20, 'class="vet"') + woord(l, 218, W < 480 ? a[0].replace(' in de zuignappen', '').replace(' vanuit het brein', ' uit het brein') : a[0], 15) + woord(r, 196, nl(b[1]), 20, 'class="vet" text-anchor="end"') + woord(r, 218, W < 480 ? b[0].replace('cellen die spieren aansturen', 'spierzenuwcellen') : b[0], 15, 'text-anchor="end"');
    $('v-tekst').textContent = kant === 'op' ? 'Van elke 130 cellen die iets voelen of proeven, gaat er ongeveer één lijn naar het brein. De rest wordt in de arm zelf verwerkt. Het brein krijgt dus alleen een samenvatting van wat de armen voelen.' : 'Voor alle acht armen samen zijn er maar 32 duizend lijnen omlaag. Eén lijn staat tegenover bijna honderd cellen die spieren aansturen. Voor een bevel per spier is dat veel te weinig, voor een opdracht als ‘strek je’ of ‘pak dat’ is het genoeg.';
  }
  keuzes('v-kant', [['op', 'Van arm naar brein'], ['neer', 'Van brein naar arm']], kant, k => { kant = k; vezels(); }); bij(vezels);
})();
