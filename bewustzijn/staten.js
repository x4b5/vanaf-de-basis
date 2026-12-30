/* De kaart van toestanden en de echo in het netwerk. */
(function () {
  'use strict';
  const { $, INK, VOL, GEEL, BLEEK, svg, zeg, lijn, vlak, stip, hol, balk, opnieuw, getal, keuze, klik } = window.Teken, M = window.Model;
  // [naam, wakker 0..1, beleving 0..1, uitleg, labelkant]
  const S = [
    ['Klaarwakker', .93, .93, 'Je ogen zijn open, je reageert, en je maakt van alles mee. Op beide assen sta je hoog. Dat lijkt vanzelfsprekend, tot je ziet hoe vaak ze uit elkaar lopen.', 'l'],
    ['Droomslaap', .2, .76, 'Je reageert nauwelijks en je spieren liggen stil, maar je beleeft een hele wereld. Wie uit deze slaap wordt gewekt, vertelt meestal een droom. Hoe dat werkt, staat op de pagina over slaap.', 'r'],
    ['Diepe slaap', .13, .16, 'Weinig wakker en meestal weinig beleving. Maar niet nul: ook uit deze slaap gewekte mensen melden soms een beeld of een gedachte.', 'r'],
    ['Narcose', .05, .05, 'Bij een gewone narcose met bijvoorbeeld propofol verdwijnt na de eerste minuten meestal elke beleving. Mensen zeggen achteraf dat er geen tijd voorbijging.', 'r'],
    ['Ketamine', .1, .62, 'Ook een narcosemiddel: je reageert niet meer. Toch vertellen veel mensen achteraf over levendige, droomachtige ervaringen.', 'r'],
    ['Coma', .05, .27, 'De ogen blijven dicht, ook bij pijn. Hoeveel iemand in coma beleeft, is meestal niet na te gaan. De hoogte van deze stip is dus onzeker. Een coma duurt meestal hooguit enkele weken. Daarna volgt herstel, overlijden, of een van de toestanden rechts op de kaart.', 'r'],
    ['Niet-responsief', .72, .07, 'De ogen gaan open en dicht, er is een ritme van slapen en waken, maar geen teken dat iemand iets begrijpt. Vroeger heette dit de vegetatieve toestand, nu het niet-responsief waaksyndroom. Hoe hoog deze stip hoort, is onzeker: van buiten zie je dat de ogen open zijn, maar niet of iemand iets beleeft.', 'l'],
    ['Minimaal bewust', .73, .36, 'Af en toe is er een duidelijk teken: iemand volgt met de ogen, of knijpt soms op verzoek. Het verschil met iemand die niet-responsief is, dus nooit zo’n teken geeft, is klein en wordt aan het bed geregeld gemist.', 'l'],
    ['Locked-in', .92, .74, 'Door schade in de hersenstam kan iemand bijna niets meer bewegen, vaak alleen de ogen. De beleving is er gewoon nog. Wie dat niet weet, kan ten onrechte denken dat de patiënt buiten bewustzijn is.', 'l'],
    ['Slaapwandelen', .56, .22, 'Iemand loopt, opent deuren en ontwijkt meubels, en weet er de volgende dag meestal niets van. Sommigen herinneren zich wel een flard. Over hoeveel ze op dat moment beleven, is geen zekerheid.', 'l']
  ];
  let kies = 0;
  opnieuw(kaart);
  function kaart() {
    const el = $('p-staten'), B0 = el.getBoundingClientRect().width || 700, klein = B0 < 560, h = klein ? 430 : 480, B = svg(el, h), l = 34, r = B - 8, o = h - 38, X = v => l + 16 + v * (r - l - 32), Y = v => o - 12 - v * (o - 34);
    el.innerHTML = balk(l, 8, r - l, o - 8, BLEEK) + lijn(`M${l} 8V${o}H${r}`, INK, 2.5) + zeg('hoe wakker iemand is, van buiten te zien →', r, o + 26, { anker: 'end', maat: 14 }) + `<g transform="translate(18 ${o}) rotate(-90)">${zeg('wat iemand beleeft →', 0, 0, { maat: 14 })}</g>` +
      S.map(([n, w, b, , kant0], i) => { const kant = klein && n === 'Slaapwandelen' ? 'r' : kant0, boven = klein && n === 'Niet-responsief', x = X(w), y = Y(b), aan = i === kies, rad = klein ? 11 : 14; return `<g data-staat="${i}" role="button" tabindex="0" aria-label="${n}" aria-pressed="${aan}">` + balk(kant === 'l' ? x - 130 : x - 16, y - 21, 146, 42, 'transparent') + (b > .3 ? stip(x, y, rad, VOL, INK, 2.5) : hol(x, y, rad)) + (aan ? stip(x, y, rad + 6, 'none', INK, 3) : '') + zeg(n, boven ? x : x + (kant === 'l' ? -rad - 9 : rad + 9), boven ? y - rad - 7 : y + 5, { anker: boven ? 'middle' : kant === 'l' ? 'end' : 'start', maat: klein ? 14 : 16, vet: aan }) + '</g>'; }).join('');
    $('staten-naam').textContent = S[kies][0]; $('staten-tekst').textContent = S[kies][3];
  }
  klik($('p-staten'), 'data-staat', i => { kies = +i; kaart(); });

  // de tik: een netwerk met twee schuiven
  const g = M.net(), sam = $('samen'), eig = $('eigen'), P = [['Wakker', 45, 85], ['Droomslaap', 38, 80], ['Diepe slaap', 5, 50], ['Epileptische aanval', 90, 4]];
  let film = M.echo(g, .45 * .5 / .5, .85), t = 0, loop = 0, waarde = 0;
  const reken = () => { film = M.echo(g, +sam.value / 100 * .8, +eig.value / 100, 0, 50); waarde = M.rijkdom(film); };
  function hoofd() {
    const el = $('p-echo'), B = svg(el, 340), R = Math.min(B / 2 - 24, 145), cx = B / 2, cy = 180, nu = film[Math.min(t, 49)];
    el.innerHTML = vlak(`M${cx - 18} ${cy - R - 4}L${cx} ${cy - R - 24}L${cx + 18} ${cy - R - 4}Z`, '#fff', INK, 2.5) + stip(cx, cy, R + 8, '#fff', INK, 2.5) + g.punt.map((p, i) => g.buren[i].map(j => `M${(cx + p[0] * R * .92).toFixed(0)} ${(cy + p[1] * R * .92).toFixed(0)}L${(cx + g.punt[j][0] * R * .92).toFixed(0)} ${(cy + g.punt[j][1] * R * .92).toFixed(0)}`).join('')).map(d => lijn(d, '#e4dcc4', .5 + sam.value / 45)).join('') + g.punt.map((p, i) => t && nu[i] ? stip(cx + p[0] * R * .92, cy + p[1] * R * .92, 8, VOL) : stip(cx + p[0] * R * .92, cy + p[1] * R * .92, 6, '#fff', INK, 1.8, 'stroke-dasharray="3 3"')).join('');
  }
  function strook() {
    const el = $('p-strook'), h = 262, B = svg(el, h), l = 4, vb = (B - l) / 50, vh = 3.6; let s = zeg('elk rijtje is een gebied, de tijd loopt naar rechts', l, 14, { maat: 14 });
    s += balk(l, 24, B - l, 60 * vh, '#fff'); for (let i = 0; i < 60; i++) { let d = ''; for (let k = 0; k < Math.min(t, 50); k++) if (film[k][i]) d += `M${(l + k * vb).toFixed(1)} ${(24 + i * vh).toFixed(1)}h${(vb + .3).toFixed(1)}v${vh}h-${(vb + .3).toFixed(1)}z`; if (d) s += vlak(d, VOL); }
    el.innerHTML = s;
  }
  opnieuw(() => { hoofd(); strook(); });
  function tik() {
    cancelAnimationFrame(loop); reken(); t = matchMedia('(prefers-reduced-motion: reduce)').matches ? 49 : 0; let v = 0;
    const st = n => { if (n - v > 45) { v = n; t++; hoofd(); strook(); } if (t < 50) loop = requestAnimationFrame(st); else {
      const s = +sam.value, e = +eig.value, p = Math.round(waarde * 100);
      $('echo-tekst').textContent = `Rijkdom van de echo: ${p} op een schaal van 0 tot 100. ` + (waarde > .5 ? 'De echo is grillig: dit patroon valt niet kort samen te vatten.' : s < 35 ? 'De tik dooft vlak bij de plek waar je hem gaf. De gebieden praten nauwelijks met elkaar.' : e < 45 ? 'De tik gaat overal heen, maar iedereen doet hetzelfde. Eén regel beschrijft het hele beeld.' : 'Een beetje van allebei: de echo reist, maar herhaalt zich snel.');
    } }; loop = requestAnimationFrame(st);
  }
  const uitv = () => { $('o-samen').textContent = sam.value; $('o-eigen').textContent = eig.value; };
  const zetP = keuze($('echo-keus'), P.map(p => p[0]), i => { sam.value = P[i][1]; eig.value = P[i][2]; uitv(); tik(); }); [sam, eig].forEach(s => { s.addEventListener('input', () => { uitv(); zetP(-1); t = 0; hoofd(); strook(); }); }); $('echo-tik').addEventListener('click', tik); uitv(); reken();

  opnieuw(() => {
    const R = [['Wakker', .39, .70, 1], ['Droomslaap', .36, .56, 1], ['Ketamine', .36, .52, 1], ['Diepe slaap', .15, .31, 0], ['Propofol', .23, .31, 0], ['Xenon', .11, .31, 0]], el = $('p-pci'), h = R.length * 34 + 56, B = svg(el, h), l = 96, X = v => l + (B - l - 10) * v / .75;
    el.innerHTML = lijn(`M${X(.31)} 4V${h - 44}`, INK, 2.5) + R.map(([n, a, b, v], i) => { const y = 10 + i * 34; return zeg(n, 0, y + 16) + (v ? balk(X(a), y, X(b) - X(a), 22, VOL) : balk(X(a), y, X(b) - X(a), 22, '#fff', 0, `stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"`)); }).join('') + [0, .31, .7].map(v => zeg(getal(v, v ? 2 : 0), X(v), h - 24, { anker: 'middle', maat: 14, vet: v === .31 })).join('') + zeg('grens', X(.31), h - 6, { anker: 'middle', maat: 14 });
  });
})();
