/* De grote stationsklok, de drie delen van elke klok, en de slinger die je zelf afstelt. */
(function () {
  'use strict';
  const { K, $, rustig, f1, pad, streep, rond, vak, tekst, doek, wijzerplaat, getal, rondaf, veel, duur, loop, keuze, opnieuw } = window.T, M = window.Model;

  /* ---- kop: de tijd nu, en hoofd tegen voeten ---- */
  const groot = $('stationsklok'), begin = performance.now(), PER_SEC = M.grond(1.6) * 1e15;
  function kop() {
    const d = new Date(), sec = d.getSeconds() + d.getMilliseconds() / 1000, min = d.getMinutes() + sec / 60;
    groot.innerHTML = wijzerplaat(200, 200, 182, { uur: (d.getHours() % 12 + min / 60) / 12, min: min / 60, sec: (rustig ? Math.floor(sec) : sec) / 60, streepjes: 60 }); window.T.emaille(groot);
    $('hoofd-voeten').textContent = getal((performance.now() - begin) / 1000 * PER_SEC, 2);
  }
  kop(); if (rustig) setInterval(kop, 1000); else loop(groot, kop);

  /* ---- de drie delen ----
     fout: hoeveel seconde hij per seconde kan afwijken */
  const KLOK = {
    slinger: { naam: 'Slinger, 1656', tril: 'Slinger', teller: 'Tandrad met anker', soort: 'slinger', fout: 15 / 86400, keer: '1 zwaai per seconde bij een slinger van een meter', uitleg: 'De slinger geeft bij elke zwaai een tandwiel één tand vrij. Het raderwerk maakt daar minuten en uren van.' },
    kwarts: { naam: 'Kwarts, nu', tril: 'Kristal', teller: 'Chip', soort: 'vork', fout: 0.5 / 86400, keer: '32.768 trillingen per seconde', uitleg: 'Een stemvorkje van kwarts, een soort kristal, gaat trillen als er elektrische spanning op staat. Een chip deelt het aantal vijftien keer door twee, en dan blijft er één tik per seconde over. Zo werkt bijna elk horloge.' },
    cesium: { naam: 'Cesiumfontein', tril: 'Atomen', teller: 'Teller voor microgolven', soort: 'atoom', fout: 1.6e-16, keer: '9,2 miljard trillingen per seconde', uitleg: 'Een wolkje cesiumatomen wordt omhoog geschoten en valt terug, als water in een fontein. Onderweg worden ze bestraald met microgolven, onzichtbare straling zoals in een magnetron. De atomen vangen die alleen op als de straling precies het goede aantal keer per seconde trilt. Vangen ze minder, dan is de bron van de straling iets verlopen en wordt hij bijgestuurd. Elk cesiumatoom is gelijk, dus hoeft niemand de klok te ijken.' },
    licht: { naam: 'Lutetiumion, 2026', tril: 'Eén ion', teller: 'Laser met frequentiekam', soort: 'ion', fout: 1e-19, keer: 'honderden biljoenen trillingen per seconde', uitleg: 'Een ion is een atoom met een elektrische lading. Hier is het een ion van het metaal lutetium. Het idee is hetzelfde als bij cesium, maar met zichtbaar licht, dat veel sneller trilt. Geen teller kan dat bijhouden. Een frequentiekam, een laser met duizenden kleuren op gelijke afstand, brengt het tempo terug tot iets telbaars.' }
  };
  let soort = 'slinger', deel = 0, tijd = 0.25;
  const NAMEN = () => [KLOK[soort].tril, KLOK[soort].teller, 'Wijzer'];
  function delen() {
    const el = $('p-klok'), h = 270, b = doek(el, h), smal = b < 560, m = b / 6, y = 132, z = Math.min(1, b / 620), k = KLOK[soort], w = Math.sin(tijd * 2 * Math.PI);
    let s = '';
    const pijl = x => streep(x - 16 * z, y, x + 8 * z, y, 6, K.grijs) + pad(`M${f1(x + 6 * z)} ${y - 11}L${f1(x + 24 * z)} ${y}L${f1(x + 6 * z)} ${y + 11}Z`, K.grijs);
    s += pijl(b / 3 - 2) + pijl(b * 2 / 3 - 2);
    // 1: wat trilt
    if (k.soort === 'slinger') { const a = w * 0.28, L = 128 * Math.max(z, 0.8), x2 = m + Math.sin(a) * L, y2 = 56 + Math.cos(a) * L; s += vak(m - 34 * z, 48, 68 * z, 9, K.inkt) + streep(m, 56, x2, y2, 5) + rond(x2, y2, 21 * Math.max(z, 0.75), K.geel, 5); }
    else if (k.soort === 'vork') { const u = w * 5 * z, q = 17 * Math.max(z, 0.7); s += pad(`M${f1(m - q - u)} 62V150Q${f1(m - q)} 172 ${m} 172Q${f1(m + q)} 172 ${f1(m + q + u)} 150V62`, 'none', 15 * Math.max(z, 0.75), K.blauw) + streep(m, 176, m, 206, 11); }
    else {
      const n = k.soort === 'ion' ? 1 : 9;
      for (let i = 0; i < n; i++) { const x = n === 1 ? m : m + [0, -30, 30, -16, 16, -34, 34, -12, 14][i] * z, yy = n === 1 ? y : y + [0, -8, 6, -34, -30, 26, 32, 36, 32][i] + w * 3 * (i % 2 ? 1 : -1); s += rond(x, yy, n === 1 ? 20 : 10, n === 1 ? K.paars : K.blauw, 4); }
      let d = ''; const gl = n === 1 ? 9 : 24; for (let x = -52 * z; x <= 52 * z; x += 1.5) d += (d ? 'L' : 'M') + f1(m + x) + ' ' + f1(208 + Math.sin(x / gl * 2 * Math.PI / z - tijd * 12) * 13);
      s += pad(d, 'none', 4, n === 1 ? K.oranje : K.geel);
      if (n === 1) s += [-1, 1].map(t => vak(m + t * 44 * z - 6, 78, 12, 108, K.steen, 0, 4)).join('');
    }
    // 2: wat telt
    const cx = b / 2;
    if (k.soort === 'slinger') { const R = 44 * Math.max(z, 0.72), stap = Math.floor(tijd * 2) / 24 * Math.PI * 2 / 2; let d = ''; for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI + stap, c = (i + 0.35) / 24 * 2 * Math.PI + stap; d += `${i ? 'L' : 'M'}${f1(cx + Math.sin(a) * (R + 11))} ${f1(y + 12 - Math.cos(a) * (R + 11))}L${f1(cx + Math.sin(c) * R)} ${f1(y + 12 - Math.cos(c) * R)}`; } s += pad(d + 'Z', K.oranje, 4) + rond(cx, y + 12, R * 0.35, K.wit, 4) + `<g transform="rotate(${f1(w * 6)} ${f1(cx)} ${y - R - 14})">` + pad(`M${f1(cx - R * 0.8)} ${f1(y - R + 14)}Q${f1(cx)} ${f1(y - R - 32)} ${f1(cx + R * 0.8)} ${f1(y - R + 14)}`, 'none', 9) + '</g>'; }
    else { const q = 48 * Math.max(z, 0.72); for (let i = -2; i <= 2; i++) s += streep(cx + i * q * 0.36, y - q - 14, cx + i * q * 0.36, y + q + 14, 6, K.midden); s += vak(cx - q, y - q, 2 * q, 2 * q, K.inkt, 6); const kam = k.soort === 'ion', n = kam ? 9 : 5; for (let i = 0; i < n; i++) s += kam ? streep(cx - q * 0.75 + i * q * 1.5 / (n - 1), y + q * 0.6, cx - q * 0.75 + i * q * 1.5 / (n - 1), y - q * (0.1 + 0.5 * Math.exp(-((i - 4) ** 2) / 8)), 4, `hsl(${i * 34} 95% 62%)`) : vak(cx - q * 0.8 + i * q * 0.33, y - q * 0.2, q * 0.24, q * 0.4, (Math.floor(tijd * 16) >> (4 - i)) & 1 ? K.geel : '#33405c'); }
    // 3: de wijzer
    s += wijzerplaat(b * 5 / 6, y, 58 * Math.max(z, 0.72), { uur: 10.15 / 12, min: 0.15, sec: Math.floor(tijd * 2) / 60 });
    const maat = 16, by = 248; NAMEN().forEach((n, i) => { const x = b * (2 * i + 1) / 6; s += window.Helder.bordje({ x: smal ? x : x - window.Helder.wijd(n, 600) * maat / 2, y: by, n: i + 1, naam: smal ? '' : n, maat, aan: deel === i + 1 }); });
    el.innerHTML = s;
  }
  const DEEL = {
    1: () => `Wat trilt: ${KLOK[soort].keer}. ${soort === 'slinger' ? 'De tekening loopt op ware snelheid.' : 'In de tekening gaat het enorm vertraagd.'}`,
    2: () => KLOK[soort].uitleg, 3: () => 'De wijzer laat alleen zien hoever de teller is. Hij is het zichtbaarste deel van de klok en doet voor de nauwkeurigheid niets.'
  };
  function klokTekst() {
    const k = KLOK[soort]; $('klok-tekst').textContent = deel ? DEEL[deel]() : `${k.keer[0].toUpperCase() + k.keer.slice(1)}. ${k.uitleg}`;
    $('klok-lijst').innerHTML = NAMEN().map((n, i) => `<button type="button" data-cijfer="${i + 1}" aria-pressed="${deel === i + 1}"><b>${i + 1}</b>${n}</button>`).join(''); fout(); delen();
  }
  /* de schaal: elke stap naar rechts is tien keer zo lang */
  function fout() {
    const el = $('p-fout'), b = doek(el, 124), t = 1 / KLOK[soort].fout, x0 = 16, x1 = b - 22, lo = 3, hi = 19.4, X = s => x0 + (Math.log10(s) - lo) / (hi - lo) * (x1 - x0), smal = b < 560;
    const ijk = [[3600, 'uur'], [86400 * 30, 'maand'], [M.JAAR * 100, 'eeuw'], [M.JAAR * 1e6, smal ? '' : 'miljoen jaar'], [13.8e9 * M.JAAR, 'heelal']];
    el.innerHTML = vak(x0, 50, x1 - x0, 14, K.bleek) + vak(x0, 50, X(t) - x0, 14, K.rood) + ijk.map(([s, n]) => streep(X(s), 42, X(s), 72, 4) + tekst(X(s), 94, n, { maat: 15 })).join('') + tekst(X(13.8e9 * M.JAAR), 112, 'nu 13,8 miljard jaar oud', { maat: 14, aan: 'end' }) + rond(X(t), 57, 12, K.wit, 5, K.rood) + tekst(Math.max(x0, Math.min(X(t), x1)), 30, duur(t), { maat: 19, vet: 600, aan: X(t) < b * 0.25 ? 'start' : X(t) > b * 0.7 ? 'end' : 'middle' });
  }
  const kiesDeel = e => { const k = e.target.closest('[data-cijfer]'); if (k) { deel = deel === +k.dataset.cijfer ? 0 : +k.dataset.cijfer; klokTekst(); } };
  $('p-klok').addEventListener('pointerdown', kiesDeel); /* de tekening wordt elk beeldje vernieuwd, dus een click komt niet aan */ $('klok-lijst').addEventListener('click', kiesDeel);
  keuze($('klok-keus'), Object.fromEntries(Object.entries(KLOK).map(([k, v]) => [k, v.naam])), 'slinger', k => { soort = k; deel = 0; klokTekst(); });
  addEventListener('resize', klokTekst);
  if (!rustig) loop($('p-klok'), dt => { tijd += dt / 2; delen(); });

  /* ---- de slinger ---- */
  const PLEK = { utrecht: ['Utrecht', 9.812], cayenne: ['Cayenne, bij de evenaar', 9.780], maan: ['Op de maan', 1.62], mars: ['Op Mars', 3.71] };
  let plek = 'utrecht', fase = 0.8;
  const zwaai = () => M.slinger(+$('lengte').value / 100, PLEK[plek][1]);
  function slinger() {
    const el = $('p-slinger'), h = 300, b = doek(el, h), L = +$('lengte').value * 1.75, x = b / 2, a = 0.2 * Math.cos(fase * Math.PI), x2 = x + Math.sin(a) * L, y2 = 22 + Math.cos(a) * L;
    const spoor = pad(`M${f1(x - Math.sin(0.2) * L)} ${f1(22 + Math.cos(0.2) * L)}A${L} ${L} 0 0 0 ${f1(x + Math.sin(0.2) * L)} ${f1(22 + Math.cos(0.2) * L)}`, 'none', 4, K.grijs, 'stroke-dasharray="3 9"');
    el.innerHTML = vak(x - 90, 10, 180, 12, K.inkt) + spoor + streep(x, 22, x2, y2, 6) + rond(x2, y2, 24, K.rood, 6) + rond(x, 22, 7, K.inkt);
  }
  function slingerTekst() {
    const l = +$('lengte').value, t = zwaai(), fout = (1 / t - 1) * 86400, g = PLEK[plek][1], goed = g / Math.PI ** 2 * 100; $('o-lengte').textContent = `${getal(l, 1)} cm`;
    let z = `Eén zwaai duurt ${getal(t, 3)} seconde. `;
    if (Math.abs(fout) < 45) z += `Raak. Deze klok loopt ${duur(Math.max(1, Math.abs(fout)))} per dag ${fout > 0 ? 'voor' : 'achter'}${Math.abs(fout) > 15 ? ', nog iets slechter dan die van Huygens' : ', zo goed als die van Huygens'}. ${plek === 'utrecht' ? 'Neem hem nu mee naar Cayenne.' : ''}`;
    else z += `Je klok loopt ${duur(Math.abs(fout))} per dag ${fout > 0 ? 'voor: de slinger is te kort' : 'achter: de slinger is te lang'}. `;
    if (goed < 60) z += `Hier zou hij maar ${getal(goed, 0)} centimeter mogen zijn, omdat de zwaartekracht zoveel zwakker is.`;
    $('slinger-tekst').textContent = z; slinger();
  }
  $('lengte').addEventListener('input', slingerTekst);
  keuze($('slinger-plek'), Object.fromEntries(Object.entries(PLEK).map(([k, v]) => [k, v[0]])), 'utrecht', k => { plek = k; slingerTekst(); });
  addEventListener('resize', slinger);
  if (!rustig) loop($('p-slinger'), dt => { fase += dt / zwaai(); slinger(); });
})();
