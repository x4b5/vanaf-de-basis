/* De octopus die je zelf camoufleert. De ondergrond en de huid zijn beide op canvas geschilderd, en het cijfer
   komt uit de beeldpunten zelf: de huid naast de grond, op lichtheid, kleur, en vlekken in twee maten. */
(function () {
  'use strict';
  const { $, ruis, bij, w, keuzes, langs, stil, speel, steentjes } = window.Teken;
  const rgb = (c, a = 1) => `rgba(${c.map(v => Math.round(Math.max(0, Math.min(255, v)))).join(',')},${a})`;
  const keer = (c, f) => c.map(v => v * f);

  // huidkleur uit twee schuiven: licht 0 tot 100, kleur 0 (grijs) via 50 (zandgeel) naar 100 (roodbruin)
  function kleur(licht, tint) {
    const L = .1 + .85 * licht / 100, q = tint / 100, h = 40 - 32 * Math.max(0, (q - .5) * 2), s = Math.min(1, q * 2) * (.55 - .22 * Math.max(0, (q - .5) * 2)), a = s * Math.min(L, 1 - L);
    return [0, 8, 4].map(n => { const k = (n + h / 30) % 12; return 255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); });
  }
  // vormloze vlek
  function klodder(c, x, y, r, i, plat = .75) {
    c.beginPath();
    for (let k = 0; k <= 12; k++) { const h = k / 12 * 6.283, q = r * (.78 + .4 * ruis(i * 13 + k % 12)); c[k ? 'lineTo' : 'moveTo'](x + Math.cos(h) * q, y + Math.sin(h) * q * plat); }
    c.closePath(); c.fill();
  }
  function korrel(c, W, H, basis, n, i0, uit = .16) {
    for (let i = 0; i < n; i++) { c.fillStyle = rgb(keer(basis, 1 + (ruis(i0 + i * 3) - .5) * uit * 4), .5); const r = .6 + ruis(i0 + i * 7) * 1.5; c.fillRect(ruis(i0 + i) * W, ruis(i0 + i * 5) * H, r, r); }
  }

  // de drie ondergronden; goed is de stand die er het best bij past, met een proefje over alle standen gevonden
  const GROND = {
    zand: { naam: 'Zand', ruw: 8, goed: { patroon: 'egaal', licht: 75, tint: 41, ruw: 8 }, basis: [219, 197, 156],
      verf(c, W, H) { for (let i = 0; i < 26; i++) { c.fillStyle = rgb(keer(this.basis, i % 2 ? 1.035 : .965), .5); klodder(c, ruis(i) * W, ruis(i + 90) * H, 60 + 70 * ruis(i + 40), i, .28); } korrel(c, W, H, this.basis, W * H / 34, 7); } },
    grind: { naam: 'Grind', ruw: 45, goed: { patroon: 'gespikkeld', licht: 39, tint: 12, ruw: 45 }, basis: [122, 110, 94],
      verf(c, W, H) { const n = W * H / 230; for (let i = 0; i < n; i++) { const x = ruis(i * 2) * W, y = ruis(i * 2 + 1) * H, r = 5 + 10 * ruis(i + 500) ** 2, f = [.55, .8, 1, 1.25, 1.6][Math.floor(ruis(i + 900) * 5)]; c.fillStyle = 'rgba(30,20,28,.35)'; klodder(c, x + 1, y + 3, r, i); c.fillStyle = rgb(keer(this.basis, f)); klodder(c, x, y, r, i); } korrel(c, W, H, this.basis, W * H / 80, 31); } },
    rif: { naam: 'Rif', ruw: 85, goed: { patroon: 'gebroken', licht: 35, tint: 81, ruw: 85 }, basis: [130, 82, 54],
      verf(c, W, H) { const n = W * H / 3300; for (let i = 0; i < n; i++) { const x = ruis(i * 4) * W, y = ruis(i * 4 + 1) * H, r = 22 + 40 * ruis(i + 77), f = [.5, .62, 1.05, 1.9][Math.floor(ruis(i + 300) * 4)]; c.fillStyle = 'rgba(30,14,24,.4)'; klodder(c, x + 2, y + 6, r, i, .8); c.fillStyle = rgb(keer(this.basis, f)); klodder(c, x, y, r, i, .8); } for (let i = 0; i < W * H / 420; i++) { c.fillStyle = rgb(keer(this.basis, ruis(i + 20) > .5 ? 1.7 : .5), .55); klodder(c, ruis(i * 3 + 1) * W, ruis(i * 3 + 2) * H, 2 + 4 * ruis(i), i); } korrel(c, W, H, this.basis, W * H / 60, 55, .22); } }
  };
  // het huidpatroon, zonder vorm
  function patroon(c, W, H, st) {
    const b = kleur(st.licht, st.tint); c.fillStyle = rgb(b); c.fillRect(0, 0, W, H);
    if (st.patroon === 'gespikkeld') for (let i = 0; i < W * H / 260; i++) { c.fillStyle = rgb(keer(b, [.52, .72, 1.3, 1.62][i % 4]), .85); klodder(c, ruis(i * 2 + 7) * W, ruis(i * 2 + 8) * H, 4 + 7 * ruis(i + 60), i); }
    if (st.patroon === 'gebroken') { for (let i = 0; i < W * H / 3600; i++) { c.fillStyle = rgb(keer(b, [.5, .62, 1.9][i % 3]), .95); klodder(c, ruis(i * 5 + 3) * W, ruis(i * 5 + 4) * H, 20 + 36 * ruis(i + 15), i, .85); } for (let i = 0; i < W * H / 700; i++) { c.fillStyle = rgb(keer(b, i % 2 ? 1.6 : .5), .5); klodder(c, ruis(i * 7 + 3) * W, ruis(i * 7 + 4) * H, 2 + 4 * ruis(i + 3), i); } }
    korrel(c, W, H, b, W * H / 60, 71, .1 + st.ruw / 700);
  }

  // de vorm, in een vak van 420 bij 260: eerst de achterste armen, dan mantel en kop, dan de voorste armen
  const ARMEN = [
    [[250, 150], [310, 128], [352, 96], [388, 92], [398, 114], [382, 122]], [[190, 150], [130, 118], [84, 112], [46, 86], [30, 104], [44, 116]],
    [[262, 164], [330, 160], [372, 172], [402, 160], [410, 180], [394, 186]], [[176, 166], [116, 156], [70, 168], [26, 152], [12, 172], [28, 182]],
    [[250, 172], [296, 200], [350, 206], [378, 228], [360, 244], [346, 230]], [[186, 174], [140, 202], [90, 200], [58, 222], [72, 242], [90, 230]],
    [[232, 178], [252, 214], [296, 226], [300, 250], [276, 252], [276, 240]], [[204, 178], [186, 216], [142, 226], [130, 248], [156, 254], [160, 240]]];
  const MANTEL = [[222, 150], [214, 118], [196, 86], [170, 52], [146, 32]];
  function vormen(s, dx, dy, ruw) {
    const uit = [], P = pts => pts.map(p => [dx + p[0] * s, dy + p[1] * s]);
    const maak = (lijn, kant = 1, noppen = 1) => {
      const p = new Path2D(), N = lijn.length;
      lijn.forEach((q, i) => { const x = q.x - Math.sin(q.h) * q.r * -1, y = q.y + Math.cos(q.h) * q.r * -1; p[i ? 'lineTo' : 'moveTo'](x, y); });
      const e = lijn[N - 1]; p.arc(e.x, e.y, e.r, e.h - 1.57, e.h + 1.57);
      for (let i = N - 1; i >= 0; i--) { const q = lijn[i]; p.lineTo(q.x - Math.sin(q.h) * q.r, q.y + Math.cos(q.h) * q.r); } p.closePath();
      const b = new Path2D(), hoog = ruw / 100 * 8 * s;
      // papillen: puntjes langs de rand
      if (hoog > .6) lijn.forEach((q, i) => { if (i % 2 || i < 3 || q.r < 1.5 * s) return; [-1, 1].forEach(k => { const h = hoog * (.4 + ruis(i * 3 + k + lijn[5].x)) * Math.min(1, q.r / (9 * s)) * noppen, nx = -Math.sin(q.h) * k, ny = Math.cos(q.h) * k, tx = Math.cos(q.h), ty = Math.sin(q.h), v = 3.2 * s, x = q.x + nx * q.r * .94, y = q.y + ny * q.r * .94; b.moveTo(x - tx * v, y - ty * v); b.quadraticCurveTo(x + nx * h * 1.5, y + ny * h * 1.5, x + tx * v, y + ty * v); b.closePath(); }); });
      return { p, b, lijn };
    };
    ARMEN.slice(0, 4).forEach(a => uit.push(maak(langs(P(a), 30 * s, 50, .12))));
    // mantel: een zak, breder in het midden
    const m = langs(P(MANTEL), 1, 40); m.forEach(q => { q.r = s * (q.u < .56 ? 26 + 38 * Math.sin(q.u / .56 * 1.571) : 64 * Math.sqrt(Math.max(.002, 1 - ((q.u - .56) / .44) ** 2))); });
    uit.push(maak(m));
    const k = langs(P([[218, 118], [220, 140], [220, 164], [218, 186]]), 1, 24); k.forEach(q => { q.r = s * (30 + 14 * Math.sin(q.u * 3)); }); uit.push(maak(k));
    ARMEN.slice(4).forEach(a => uit.push(maak(langs(P(a), 32 * s, 50, .12))));
    return uit;
  }
  function oog(c, x, y, r, dicht, b) {
    c.fillStyle = rgb(keer(b, .8)); c.beginPath(); c.arc(x, y, r * 1.5, 0, 7); c.fill();
    if (dicht) { c.strokeStyle = 'rgba(40,14,34,.8)'; c.lineWidth = r * .3; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - r * .3, r * .95, .5, 2.6); c.stroke(); return; }
    c.fillStyle = '#efc65a'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#24101f'; c.beginPath(); c.roundRect(x - r * .8, y - r * .24, r * 1.6, r * .48, r * .24); c.fill();
  }
  /* teken de octopus in context c; laag is een hulpcanvas even groot als het doel */
  function octopus(c, laag, W, H, dpr, s, dx, dy, st, dicht) {
    const V = vormen(s, dx, dy, st.ruw), l = laag.getContext('2d'); laag.width = W * dpr; laag.height = H * dpr; l.setTransform(dpr, 0, 0, dpr, 0, 0);
    // schaduw op de bodem
    c.save(); c.filter = `blur(${5 * s}px)`; c.fillStyle = 'rgba(30,14,26,.34)'; c.translate(0, 5 * s); V.forEach(v => c.fill(v.p)); c.restore();
    l.fillStyle = '#000'; V.forEach(v => { l.fill(v.p); l.fill(v.b); }); l.globalCompositeOperation = 'source-in';
    const t = document.createElement('canvas'); t.width = laag.width; t.height = laag.height; const tc = t.getContext('2d'); tc.setTransform(dpr, 0, 0, dpr, 0, 0); patroon(tc, W, H, st);
    l.setTransform(1, 0, 0, 1, 0, 0); l.drawImage(t, 0, 0); l.setTransform(dpr, 0, 0, dpr, 0, 0); l.globalCompositeOperation = 'source-atop';
    // elk deel krijgt een donkere onderkant, zodat de armen los van elkaar te zien blijven
    V.forEach((v, i) => {
      l.save(); l.filter = `blur(${2.2 * s}px)`; l.strokeStyle = 'rgba(30,12,26,.5)'; l.lineWidth = 3 * s; l.stroke(v.p); l.restore();
      l.save(); l.clip(v.p); l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = 'source-over'; l.drawImage(t, 0, 0); l.setTransform(dpr, 0, 0, dpr, 0, 0); l.filter = `blur(${3 * s}px)`; l.lineWidth = 8 * s; l.strokeStyle = 'rgba(30,12,26,.36)'; l.translate(0, 3 * s); l.stroke(v.p); l.lineWidth = 4 * s; l.strokeStyle = 'rgba(255,250,235,.2)'; l.translate(0, -1 * s); l.restore();
      if (st.ruw > 15) for (let k = 4; k < v.lijn.length - 6; k += 3) { const q = v.lijn[k], o = (ruis(k * 7 + i) - .5) * 1.3, r = Math.min(q.r * .16, 2.4 * s) * st.ruw / 70 + .6, x = q.x - Math.sin(q.h) * q.r * o, y = q.y + Math.cos(q.h) * q.r * o; l.fillStyle = 'rgba(30,12,26,.34)'; l.beginPath(); l.arc(x, y + r * .7, r, 0, 7); l.fill(); l.fillStyle = 'rgba(255,248,230,.24)'; l.beginPath(); l.arc(x, y - r * .2, r * .8, 0, 7); l.fill(); }
    });
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(laag, 0, 0); c.restore(); steentjes(c, c.canvas.width, c.canvas.height, 5.4 * W * dpr / (c.canvas.clientWidth || W));
    const b = kleur(st.licht, st.tint); oog(c, dx + 192 * s, dy + 132 * s, 8.5 * s, dicht, b); oog(c, dx + 247 * s, dy + 130 * s, 8.5 * s, dicht, b);
    return t;
  }

  /* Meten: verdeel een plaatje in vakjes van 3 punten. Fijn is het verschil tussen een vakje en zijn buurt (24 punten),
     grof het verschil tussen buurten. masker: alleen vakjes die helemaal op de octopus liggen. */
  function meet(data, W, H, masker) {
    const n = 3, gw = Math.floor(W / n), gh = Math.floor(H / n), L = new Float32Array(gw * gh), in_ = new Uint8Array(gw * gh); let tel = 0, som = [0, 0, 0];
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = (y * n * W + x * n) * 4, g = y * gw + x; if (masker && masker[i + 3] < 250) continue; let r = 0, gr = 0, b = 0; for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { const j = i + (v * W + u) * 4; r += data[j]; gr += data[j + 1]; b += data[j + 2]; } r /= 9; gr /= 9; b /= 9; in_[g] = 1; L[g] = .3 * r + .59 * gr + .11 * b; som[0] += r; som[1] += gr; som[2] += b; tel++; }
    const blok = 8, bm = []; let fijn = 0, nf = 0;
    for (let y = 0; y + blok <= gh; y += blok) for (let x = 0; x + blok <= gw; x += blok) { let s = 0, k = 0; for (let v = 0; v < blok; v++) for (let u = 0; u < blok; u++) { const g = (y + v) * gw + x + u; if (in_[g]) { s += L[g]; k++; } } if (k < 26) continue; s /= k; bm.push(s); for (let v = 0; v < blok; v++) for (let u = 0; u < blok; u++) { const g = (y + v) * gw + x + u; if (in_[g]) { fijn += (L[g] - s) ** 2; nf++; } } }
    const g = bm.reduce((a, b) => a + b, 0) / bm.length; return { rgb: som.map(v => v / tel), fijn: Math.sqrt(fijn / nf), grof: Math.sqrt(bm.reduce((a, b) => a + (b - g) ** 2, 0) / bm.length) };
  }
  const tint = c => { const m = (c[0] + c[1] + c[2]) / 3; return [c[0] / m, c[2] / m]; };
  // vier verschillen, elk van 0 (gelijk) tot ongeveer 1 (valt meteen op)
  function verschil(h, g, ruwH, ruwG) {
    const lum = c => .3 * c[0] + .59 * c[1] + .11 * c[2], a = tint(h.rgb), b = tint(g.rgb);
    return { licht: Math.abs(lum(h.rgb) - lum(g.rgb)) / 70, kleur: Math.hypot(a[0] - b[0], a[1] - b[1]) / .5, vlek: (Math.abs(h.fijn - g.fijn) + Math.abs(h.grof - g.grof)) / 34, ruw: Math.abs(ruwH - ruwG) / 110 };
  }
  // zintuig: zonder kleur telt dat deel niet mee
  const opval = (v, grijs) => Math.round(100 * Math.min(1, Math.hypot(v.licht, grijs ? 0 : v.kleur, v.vlek, v.ruw * .7)));

  const cv = $('camo'), laag = document.createElement('canvas'), grondCv = document.createElement('canvas'), oct = document.createElement('canvas'); let grond = 'zand', pat = 'gebroken', grijs = false, meting = null, W = 0, H = 0, stop = () => {}, rij = 0;
  const stand = () => ({ patroon: pat, licht: w('c-licht'), tint: w('c-tint'), ruw: w('c-ruw') });
  function verfGrond() { grondCv.width = W; grondCv.height = H; const c = grondCv.getContext('2d', { willReadFrequently: true }), g = GROND[grond]; c.fillStyle = rgb(g.basis); c.fillRect(0, 0, W, H); g.verf(c, W, H); meting = meet(c.getImageData(0, 0, W, H).data, W, H); }
  function schets(st) {
    const c = cv.getContext('2d', { willReadFrequently: true }), s = Math.min(W / 430, H / 268), dx = (W - 420 * s) / 2, dy = (H - 262 * s) / 2; cv.width = W; cv.height = H; c.drawImage(grondCv, 0, 0);
    const vel = octopus(c, laag, W, H, 1, s, dx, dy, st), m = laag.getContext('2d').getImageData(0, 0, W, H).data;
    // alleen de huid zelf: zonder oog en zonder de schaduw die de armen uit elkaar houdt
    return verschil(meet(vel.getContext('2d').getImageData(0, 0, W, H).data, W, H, m), meting, st.ruw, GROND[grond].ruw);
  }
  const RAAD = { licht: st => st.licht > GROND[grond].goed.licht ? 'De huid is te licht.' : 'De huid is te donker.', kleur: () => 'De kleur van de huid past niet bij deze bodem. Verschuif ‘Kleur’.', vlek: () => ({ zand: 'Zand heeft geen vlekken, de huid wel.', grind: 'Grind bestaat uit kleine vlekjes. Op de huid zie je die nu niet goed terug.', rif: 'Het rif heeft grote lichte en donkere vlakken. Op de huid zie je die nu niet goed terug.' }[grond]), ruw: st => st.ruw > GROND[grond].ruw ? 'De huid is te ruw voor deze bodem.' : 'De huid is te glad voor deze bodem.' };
  function toon(vast) {
    const st = stand(), v = schets(st), o = opval(v, grijs), z = opval(v, true);
    cv.style.filter = grijs ? 'grayscale(1)' : ''; $('c-meter').style.setProperty('--v', o + '%'); $('c-getal').textContent = o;
    const erg = Object.entries({ licht: v.licht, kleur: grijs ? 0 : v.kleur, vlek: v.vlek, ruw: v.ruw * .7 }).sort((a, b) => b[1] - a[1])[0];
    $('c-kop').textContent = o < 20 ? 'Bijna weg' : o < 38 ? 'Je moet er even naar zoeken' : o < 65 ? 'Een vis die goed kijkt, ziet dit' : 'Dit valt meteen op';
    $('c-tekst').textContent = grijs && v.kleur > .3 && z < 30 ? 'Zonder kleur lijkt dit te kloppen. Zet de kleur weer aan, want veel vissen die op octopussen jagen, zien wel kleur.' : o < 20 ? (vast || 'Alleen de ogen verraden hem nog. Kies een andere bodem en begin opnieuw.') : RAAD[erg[0]](st);
    for (const [id, eh] of [['c-licht', ''], ['c-tint', ''], ['c-ruw', '']]) $('o-' + id).textContent = w(id) + eh;
  }
  function nieuw() { const b = cv.clientWidth; if (!b) return; const k = Math.min(1.5, 1000 / b); W = Math.round(b * Math.max(1, 780 / b, Math.min(k, devicePixelRatio || 1))); H = Math.round(W * (b < 700 ? .86 : .47)); verfGrond(); toon(); }
  const kiesPat = keuzes('c-patroon', [['egaal', 'Egaal'], ['gespikkeld', 'Gespikkeld'], ['gebroken', 'Grote vlakken']], pat, k => { stop(); pat = k; toon(); });
  keuzes('c-grond', Object.entries(GROND).map(([k, g]) => [k, g.naam]), grond, k => { stop(); grond = k; verfGrond(); toon(); });
  ['c-licht', 'c-tint', 'c-ruw'].forEach(id => $(id).addEventListener('input', () => { stop(); cancelAnimationFrame(rij); rij = requestAnimationFrame(() => toon()); }));
  $('c-grijs').addEventListener('click', () => { grijs = !grijs; $('c-grijs').setAttribute('aria-pressed', grijs); $('c-grijs').textContent = grijs ? 'Kleur aan' : 'Kijk zonder kleur'; toon(); });
  $('c-zelf').addEventListener('click', () => {
    stop(); const van = stand(), naar = GROND[grond].goed; let om = false;
    stop = speel(200, q => { for (const [k, id] of [['licht', 'c-licht'], ['tint', 'c-tint'], ['ruw', 'c-ruw']]) $(id).value = Math.round(van[k] + (naar[k] - van[k]) * q); if (q >= .5 && !om) { om = true; pat = naar.patroon; kiesPat(pat); } toon('Dit duurde 200 milliseconden. Zo snel kan een octopus het echt.'); });
  });
  bij(nieuw);

  window.Huid = { octopus, kleur, patroon, GROND, meet, verschil, opval, schets, zet: g => { grond = g; verfGrond(); } };
})();
