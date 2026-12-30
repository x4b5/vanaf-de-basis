/* Het tafereel dat de camera ziet, laag voor laag getekend. Elke laag ligt op een echte afstand (in meters), want daaruit volgt
   hoe onscherp hij wordt. Maten: het beeld is 1536 bij 1024 punten, 50 mm lens op een sensor van 36 bij 24 mm, camera op 1,2 m hoogte.
   Per laag een tekening van de kleuren (wat licht terugkaatst) en soms een van de lampen (wat zelf licht geeft). */
(function () {
  'use strict';
  const B = 1536, H = 1024, TAU = Math.PI * 2;
  const doek = () => { const c = document.createElement('canvas'); c.width = B; c.height = H; return [c, c.getContext('2d')]; };
  let zaad = 7; const kans = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647, tussen = (a, b) => a + (b - a) * kans();
  const vlak = (c, k, ...p) => { c.fillStyle = k; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
  const lijn = (c, k, w, ...p) => { c.strokeStyle = k; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const rond = (c, k, x, y, r, r2 = r, a = 0) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, r, r2, a, 0, TAU); c.fill(); };
  const loop = (c, y0, y1, ...k) => { const g = c.createLinearGradient(0, y0, 0, y1); k.forEach((x, i) => g.addColorStop(i / (k.length - 1), x)); return g; };

  function lucht(licht) {
    const [d, c] = doek(), K = { zon: ['#5f9fe0', '#a9d0f0', '#dcebf2'], bewolkt: ['#b9c2cb', '#d3d9de', '#e2e5e6'], schemer: ['#5d73b5', '#c79ab5', '#ffc48a'], avond: ['#3b4f96', '#5d62a3', '#a57fa0'] }[licht];
    c.fillStyle = loop(c, 0, 620, ...K); c.fillRect(0, 0, B, H); zaad = 11;
    for (let i = 0; i < 9; i++) { const x = tussen(0, B), y = tussen(20, 330), s = tussen(50, 130); c.globalAlpha = licht === 'bewolkt' ? 0.5 : 0.62; for (let j = 0; j < 9; j++) rond(c, licht === 'zon' ? '#ffffff' : licht === 'bewolkt' ? '#eef0f1' : licht === 'schemer' ? '#ffb9a0' : '#7a74ad', x + tussen(-1.7, 1.7) * s, y + tussen(-0.16, 0.12) * s, s * tussen(0.3, 0.7), s * tussen(0.12, 0.24)); }
    c.globalAlpha = 1; return d;
  }

  // gevels op 40 meter: 53 punten per meter, de grond ligt daar op y = 576
  function gevels() {
    const [d, c] = doek(), [l, k] = doek(), G = 578; k.fillStyle = '#000'; k.clearRect(0, 0, B, H); zaad = 23;
    // kerktoren erachter
    c.fillStyle = '#8d5f4c'; c.fillRect(1010, 150, 96, 430); vlak(c, '#56616f', [1000, 152], [1116, 152], [1058, -30]); c.fillStyle = '#74493a'; for (let y = 170; y < 560; y += 11) c.fillRect(1010, y, 96, 1.6); c.fillStyle = '#3c2b2b'; c.fillRect(1040, 200, 14, 60); c.fillRect(1064, 200, 14, 60); rond(c, '#f3ead6', 1058, 300, 23); lijn(c, '#2b2b33', 3, [1058, 300], [1058, 284]); lijn(c, '#2b2b33', 3, [1058, 300], [1070, 304]);
    const KLEUR = ['#b45a43', '#e6d6b4', '#7d95a0', '#c98a4c', '#efe8da', '#93493d', '#d9b36a', '#8fa08a', '#c46f57', '#e2dccd', '#7a4a42', '#d6c2a4'];
    let x = -40, i = 0;
    while (x < B + 20) {
      const b = tussen(108, 160), h = tussen(330, 455), t = G - h, kl = KLEUR[i % KLEUR.length], steen = /^#(b4|93|7a|c4)/.test(kl);
      c.fillStyle = kl; c.fillRect(x, t, b, h); const m = x + b / 2, dak = '#4c4650';
      if (i % 3 === 0) { vlak(c, kl, [x, t], [x + b * 0.18, t], [x + b * 0.18, t - 26], [x + b * 0.34, t - 26], [x + b * 0.34, t - 52], [m - 10, t - 52], [m - 10, t - 72], [m + 10, t - 72], [m + 10, t - 52], [x + b * 0.66, t - 52], [x + b * 0.66, t - 26], [x + b * 0.82, t - 26], [x + b * 0.82, t], [x + b, t]); }
      else if (i % 3 === 1) { vlak(c, dak, [x - 5, t + 2], [x + b + 5, t + 2], [x + b - 16, t - 58], [x + 16, t - 58]); c.fillStyle = '#efe6d6'; c.fillRect(m - 15, t - 44, 30, 40); c.fillStyle = '#39445a'; c.fillRect(m - 10, t - 38, 20, 30); }
      else { vlak(c, kl, [x, t + 1], [x + b, t + 1], [m, t - 78]); lijn(c, '#efe6d6', 5, [x, t], [m, t - 78], [x + b, t]); }
      if (steen) { c.globalAlpha = 0.22; c.fillStyle = '#3a1f1a'; for (let y = t + 6; y < G; y += 7) c.fillRect(x, y, b, 1.2); c.globalAlpha = 1; }
      c.fillStyle = steen || kl === '#7d95a0' ? '#f1e9da' : '#a08f78'; c.fillRect(x, t - 2, b, 6);
      const n = b > 134 ? 3 : 2, w = b / (n * 1.7 + 0.6), et = Math.floor((h - 118) / 92);
      for (let e = 0; e < et; e++) for (let j = 0; j < n; j++) {
        const rx = x + (b - (n * w + (n - 1) * w * 0.62)) / 2 + j * w * 1.62, ry = t + 24 + e * 92, aan = kans() < 0.45;
        c.fillStyle = '#f7f2e8'; c.fillRect(rx - 4, ry - 4, w + 8, 66); c.fillStyle = '#33425a'; c.fillRect(rx, ry, w, 58); c.fillStyle = '#6f86a0'; vlak(c, '#6f86a0', [rx, ry], [rx + w * 0.7, ry], [rx, ry + 34]); c.fillStyle = '#f7f2e8'; c.fillRect(rx + w / 2 - 1.5, ry, 3, 58); c.fillRect(rx, ry + 19, w, 3);
        if (aan) { k.fillStyle = kans() < 0.3 ? '#b98d58' : '#c79049'; k.fillRect(rx, ry, w, 58); k.clearRect(rx + w / 2 - 1.5, ry, 3, 58); k.clearRect(rx, ry + 19, w, 3); }
      }
      // winkelpui met luifel
      const lu = ['#c23b36', '#2f7d6d', '#2f5aa0', '#e0a92f', '#7b3f78'][i % 5]; c.fillStyle = '#2f3440'; c.fillRect(x + 8, G - 84, b - 16, 84); c.fillStyle = '#5b6b80'; c.fillRect(x + 14, G - 76, b * 0.56, 62); c.fillStyle = lu; c.fillRect(x + b * 0.7, G - 76, b * 0.2, 76);
      k.fillStyle = '#e0a860'; k.fillRect(x + 14, G - 60, b * 0.56, 46);
      const s = 9; for (let j = 0; j < s; j++) { const a = x + 4 + j * (b - 8) / s, e = (b - 8) / s; vlak(c, j % 2 ? '#fbf5e9' : lu, [a, G - 96], [a + e, G - 96], [a + e, G - 66], [a, G - 66]); }
      x += b; i++;
    }
    // bomen op het plein
    for (const bx of [250, 905, 1330]) { c.fillStyle = '#4d382c'; c.fillRect(bx - 6, 430, 12, 150); k.clearRect(bx - 6, 430, 12, 150); k.globalCompositeOperation = 'destination-out'; for (let j = 0; j < 260; j++) { const a = tussen(0, TAU), r = Math.sqrt(kans()); const p = [bx + Math.cos(a) * r * 78, 372 + Math.sin(a) * r * 86, tussen(6, 14)]; rond(c, ['#3f7a3b', '#569246', '#2f6335', '#79ab50'][j % 4], ...p); rond(k, '#000', ...p); } k.globalCompositeOperation = 'source-over'; }
    return [d, l];
  }

  // straat: de onscherpte rekent de camera per beeldlijn uit, want elke lijn ligt op een andere afstand
  function grond() {
    const [d, c] = doek(), y0 = 574; c.fillStyle = loop(c, y0, H, '#a69d92', '#8f867e'); c.fillRect(0, y0, B, H - y0); zaad = 5;
    for (let m = 3.2; m < 34; m *= 1.022) { // rijen klinkers
      const y = 512 + 1.2 * 2133 / m, y2 = 512 + 1.2 * 2133 / (m * 1.022), p = 2133 / m, st = p * 0.21; if (y > H + 40) continue;
      for (let x = B / 2 - Math.ceil(B / 2 / st) * st + (Math.round(Math.log(m) / Math.log(1.022)) % 2) * st / 2 - st; x < B + st; x += st) { if (y2 < y0) continue; c.fillStyle = `hsl(${tussen(14, 34)} ${tussen(8, 18)}% ${tussen(50, 66)}%)`; c.fillRect(x + 0.6, y2 + 0.4, st - Math.max(0.8, st * 0.05), Math.max(0.8, (y - y2) * 0.93)); }
    }
    c.fillStyle = '#c9c0b2'; c.fillRect(0, y0, B, 7); return d;
  }

  // lampjes aan een draad op 8 meter
  function lampjes() {
    const [d, c] = doek(), [l, k] = doek(), P = [];
    for (const [a, b, z] of [[[-30, 60], [900, 34], 150], [[900, 34], [1580, 90], 120]]) for (let i = 0; i <= 40; i++) { const u = i / 40, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u + 4 * z * u * (1 - u) * 0.62; P.push([x, y]); }
    lijn(c, '#2a2a30', 3, ...P);
    P.forEach(([x, y], i) => { if (i % 4 !== 2) return; c.fillStyle = '#2a2a30'; c.fillRect(x - 4, y, 8, 11); rond(c, '#f6e3b2', x, y + 21, 10, 12); rond(k, '#ffd08a', x, y + 21, 10, 12); });
    return [d, l];
  }

  /* fietser op 5 meter, 427 punten per meter. Rijdt naar rechts, staat hier in het midden van het beeld */
  function fietser() {
    const [d, c] = doek(), [l, k] = doek(), gy = 1024, r = 148, y = gy - r, ax = 590, vx = 1010, INK = '#1d2230';
    // achterwiel en voorwiel
    for (const x of [ax, vx]) { c.strokeStyle = INK; c.lineWidth = 15; c.beginPath(); c.arc(x, y, r - 8, 0, TAU); c.stroke(); c.strokeStyle = '#c9ced4'; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r - 20, 0, TAU); c.stroke(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; lijn(c, '#aab1ba', 1.7, [x + Math.cos(a) * 12, y + Math.sin(a) * 12], [x + Math.cos(a + 0.12) * (r - 20), y + Math.sin(a + 0.12) * (r - 20)]); } rond(c, INK, x, y, 13); }
    const zad = [668, 590], trap = [770, y + 6], stuur = [944, 560], ROOD = '#d8402f';
    c.strokeStyle = '#2a3040'; c.lineWidth = 9; c.beginPath(); c.arc(ax, y, r + 9, Math.PI * 1.02, Math.PI * 1.72); c.stroke();
    // achterste been
    lijn(c, '#20304f', 58, [700, 565], [838, 690]); lijn(c, '#20304f', 44, [838, 690], [800, 868]); lijn(c, '#3a2a24', 34, [796, 886], [852, 892]);
    // frame
    lijn(c, ROOD, 17, [ax, y], trap, [690, 660]); lijn(c, ROOD, 14, [ax, y], [686, 668]); lijn(c, ROOD, 18, trap, [932, 690]); lijn(c, ROOD, 15, [712, 716], [928, 660]); lijn(c, '#b9bec6', 13, zad, [698, 690]); lijn(c, ROOD, 15, [920, 640], [958, 760], [vx, y]); lijn(c, '#b9bec6', 13, [922, 650], [902, 566], stuur, [888, 556]);
    rond(c, '#3b4150', trap[0], trap[1], 38); rond(c, '#c9ced4', trap[0], trap[1], 24); rond(c, '#3b4150', trap[0], trap[1], 9);
    // bagagedrager met krat
    lijn(c, INK, 8, [520, 712], [690, 700]); lijn(c, INK, 6, [560, 712], [ax, y]); c.fillStyle = '#2f8f7a'; c.fillRect(500, 618, 150, 90); c.fillStyle = '#1f6a5a'; for (let i = 0; i < 4; i++) c.fillRect(512 + i * 34, 634, 24, 22); c.fillRect(500, 674, 150, 6); rond(c, '#f0d36a', 540, 612, 24); rond(c, '#7fb04a', 585, 606, 28); rond(c, '#e58b3a', 622, 612, 22);
    // zadel en lichaam
    vlak(c, INK, [622, 566], [738, 578], [728, 598], [640, 604]);
    const jas = c.createLinearGradient(640, 300, 830, 560); jas.addColorStop(0, '#f2b52c'); jas.addColorStop(1, '#d98d16');
    c.fillStyle = jas; c.beginPath(); c.moveTo(632, 590); c.bezierCurveTo(618, 480, 660, 340, 740, 312); c.bezierCurveTo(800, 296, 846, 330, 836, 380); c.bezierCurveTo(828, 460, 800, 520, 790, 596); c.closePath(); c.fill(); lijn(c, '#b87410', 4, [742, 330], [752, 440], [742, 590]); lijn(c, '#b87410', 3, [660, 470], [700, 482], [734, 478]);
    // voorste been
    lijn(c, '#2f4877', 64, [702, 578], [866, 640]); lijn(c, '#2f4877', 48, [866, 640], [790, 800]); lijn(c, '#f4efe6', 40, [782, 814], [776, 832]); lijn(c, '#7a4a2e', 38, [772, 850], [832, 856]); lijn(c, INK, 12, [trap[0], trap[1]], [800, 874]); c.fillStyle = INK; c.fillRect(770, 868, 72, 12);
    // arm
    lijn(c, '#e6a220', 50, [776, 372], [820, 486]); lijn(c, '#e6a220', 42, [820, 486], [912, 542]); lijn(c, '#b87410', 3, [800, 420], [830, 478], [880, 512]); rond(c, '#e0a27c', 934, 552, 24, 18, 0.4);
    // sjaal, hoofd en haar
    lijn(c, '#7a2f63', 40, [746, 312], [814, 318]); lijn(c, '#7a2f63', 26, [742, 316], [668, 350], [612, 342]); lijn(c, '#c56aa6', 4, [742, 312], [670, 344], [614, 336]);
    rond(c, '#e8ad88', 800, 236, 52, 62, 0.08); vlak(c, '#e8ad88', [846, 226], [868, 252], [846, 258]); rond(c, '#2b2430', 828, 226, 5, 7); lijn(c, '#a8543f', 5, [824, 272], [842, 268]); lijn(c, '#5a3a26', 5, [816, 208], [838, 208]); rond(c, '#dd9973', 782, 244, 10, 15);
    c.fillStyle = '#5a3422'; c.beginPath(); c.moveTo(842, 186); c.bezierCurveTo(816, 152, 742, 156, 734, 216); c.bezierCurveTo(728, 256, 736, 284, 756, 296); c.bezierCurveTo(772, 288, 766, 250, 778, 232); c.bezierCurveTo(796, 226, 798, 206, 842, 200); c.closePath(); c.fill(); rond(c, '#5a3422', 722, 206, 26, 22); lijn(c, '#8a5636', 3, [750, 200], [790, 176], [830, 184]);
    // lampen
    c.fillStyle = '#d5d9de'; c.fillRect(948, 596, 36, 28); rond(c, '#fff6d8', 986, 610, 9, 15); rond(k, '#fff4d6', 986, 610, 11, 17); rond(c, '#b01f28', 492, 690, 10, 13); rond(k, '#8a1016', 490, 690, 11, 14);
    return [d, l];
  }

  // tulpen in een zinken emmer op een muurtje, op 1,5 meter: 1422 punten per meter
  function tulpen() {
    const [d, c] = doek(); zaad = 41;
    c.fillStyle = loop(c, 902, H, '#c4b8a6', '#9c8f7e'); c.fillRect(0, 902, B, 130); c.fillStyle = '#ded4c3'; c.fillRect(0, 886, B, 24);
    for (let i = 0; i < 900; i++) { c.globalAlpha = 0.35; rond(c, kans() < 0.5 ? '#7d7163' : '#efe7d9', tussen(0, B), tussen(888, H), tussen(0.8, 2.6)); } c.globalAlpha = 1;
    lijn(c, '#7f7364', 3, [470, 912], [476, 1024]); lijn(c, '#7f7364', 3, [1120, 912], [1112, 1024]); c.globalAlpha = 0.35; rond(c, '#3c352e', 330, 900, 170, 13); c.globalAlpha = 1;
    const BLOEM = [[210, 420, -0.30, '#e23b4e'], [330, 330, -0.05, '#f6c531'], [452, 388, 0.22, '#e8478f'], [270, 520, -0.14, '#f58a2c'], [398, 498, 0.12, '#e23b4e'], [130, 548, -0.5, '#e8478f'], [520, 520, 0.42, '#f6c531']];
    const stengel = (x, y) => { c.strokeStyle = '#5a9440'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(310 + (x - 320) * 0.35, 730); c.quadraticCurveTo(310 + (x - 320) * 0.5, y + 160, x, y + 40); c.stroke(); c.strokeStyle = '#8cc05f'; c.lineWidth = 4; c.stroke(); };
    const blad = (x0, x1, y1, w, kl) => { c.fillStyle = kl; c.beginPath(); c.moveTo(x0 - 10, 740); c.quadraticCurveTo((x0 + x1) / 2 - w, (740 + y1) / 2, x1, y1); c.quadraticCurveTo((x0 + x1) / 2 + w, (740 + y1) / 2 + 40, x0 + 22, 740); c.fill(); c.globalAlpha = 0.45; for (let j = -2; j <= 2; j++) { c.strokeStyle = '#2d5c2b'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0 + 6 + j * 4, 736); c.quadraticCurveTo((x0 + x1) / 2 + j * w * 0.26, (740 + y1) / 2 + 20, x1, y1 + 8); c.stroke(); } c.globalAlpha = 1; };
    BLOEM.forEach(([x, y]) => stengel(x, y)); blad(250, 92, 470, 40, '#4f8a3d'); blad(360, 588, 452, 42, '#4f8a3d'); blad(300, 214, 540, 36, '#69a550'); blad(330, 440, 590, 38, '#5f9c48'); blad(280, 160, 640, 30, '#76b05a'); blad(350, 540, 660, 30, '#76b05a');
    BLOEM.forEach(([x, y, a, kl]) => {
      c.save(); c.translate(x, y); c.rotate(a); const blaadje = (dx, b, h, dr, licht) => { c.save(); c.rotate(dr); const g = c.createLinearGradient(0, -h * 0.62, 0, h * 0.45); g.addColorStop(0, `color-mix(in srgb, ${kl} ${licht ? 72 : 88}%, ${licht ? '#fff' : '#5a0f22'})`); g.addColorStop(1, `color-mix(in srgb, ${kl} ${licht ? 94 : 72}%, #4a0d1c)`); c.fillStyle = g; c.beginPath(); c.moveTo(dx, h * 0.45); c.bezierCurveTo(dx - b, h * 0.3, dx - b * 0.95, -h * 0.35, dx, -h * 0.62); c.bezierCurveTo(dx + b * 0.95, -h * 0.35, dx + b, h * 0.3, dx, h * 0.45); c.fill(); c.clip(); c.globalAlpha = 0.28; c.strokeStyle = licht ? '#fff' : '#3d0a16'; c.lineWidth = 1.3; for (let j = -5; j <= 5; j++) { c.beginPath(); c.moveTo(dx + j * 2, h * 0.45); c.quadraticCurveTo(dx + j * b * 0.2, 0, dx + j * 2.6, -h * 0.6); c.stroke(); } c.restore(); };
      blaadje(-26, 30, 118, -0.1, false); blaadje(26, 30, 118, 0.1, false); blaadje(0, 34, 130, 0, false); blaadje(-15, 31, 112, -0.05, true); blaadje(17, 31, 110, 0.06, true);
      for (let j = 0; j < 6; j++) { const dx = tussen(-34, 34), dy = tussen(-30, 40), r = tussen(2.2, 5); rond(c, 'rgba(255,255,255,.35)', dx, dy, r); rond(c, '#fff', dx - r * 0.3, dy - r * 0.35, r * 0.34); } c.restore();
    });
    // emmer
    const g = c.createLinearGradient(196, 0, 436, 0); ['#8d979f', '#d9dfe3', '#aeb7bd', '#c9d0d5', '#7c868f'].forEach((q, i) => g.addColorStop(i / 4, q)); c.fillStyle = g; c.beginPath(); c.moveTo(190, 706); c.lineTo(442, 706); c.lineTo(414, 896); c.quadraticCurveTo(316, 910, 218, 896); c.closePath(); c.fill(); c.fillStyle = '#e8ecef'; c.beginPath(); c.roundRect(182, 698, 268, 17, 8); c.fill(); lijn(c, '#6f7a83', 3, [201, 766], [434, 766]); lijn(c, '#f2f5f6', 2, [201, 770], [434, 770]); lijn(c, '#6f7a83', 3, [212, 846], [422, 846]);
    c.fillStyle = '#f7f1e2'; c.beginPath(); c.roundRect(252, 782, 128, 52, 4); c.fill(); c.fillStyle = '#2a3140'; c.font = '700 26px Georgia, serif'; c.textAlign = 'center'; c.fillText('TULPEN', 316, 806); c.font = '18px Georgia, serif'; c.fillText('€ 4,50 per bos', 316, 826);
    return d;
  }
  window.Tafereel = { B, H, lucht, gevels, grond, lampjes, fietser, tulpen, AFSTAND: { tulpen: 1.5, fietser: 5, lampjes: 8, gevels: 40, lucht: 5000 } };
})();
