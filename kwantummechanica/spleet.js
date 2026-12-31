/* Twee openingen, één deeltje tegelijk. De maten zijn die van Bach e.a. (2013): elektronen met golflengte 50 pm, openingen van 62 nm breed, 272 nm uit elkaar.
   Kans op het scherm: sinc²(πwx/λL) · (1 + V cos(2πdx/λL)) / 2. V is de zichtbaarheid van de strepen: 1 als niets het pad verraadt, 0 als iets dat wel doet.
   Plaatsen op het scherm staan in streepbreedtes (λL/d). Het blauwe vlak is dezelfde golf, met de fresnelbenadering uitgerekend. */
(function () {
  'use strict';
  const { $, K, vlak, getal, rustig, lus, keuze, bijMaat } = window.Kw;
  const W = 62 / 272, RAND = 4.9, sinc2 = u => { const a = Math.PI * u; return Math.abs(a) < 1e-6 ? 1 : (Math.sin(a) / a) ** 2; };
  const kans = (x, V) => sinc2(W * x) * (1 + V * Math.cos(2 * Math.PI * x)) / 2;
  const trek = V => { for (;;) { const x = (Math.random() * 2 - 1) * RAND; if (Math.random() < kans(x, V)) return x; } };

  function maak(el, { hoog, bak = 49, wissel = () => {} }) {
    let V = 1, open = 'beide', meter = false, raak = [], flits = null, gok = null, curve = false, gokjes = [], beeld = null;
    const naarX = (x, B) => B / 2 + x / RAND * B / 2;
    function golfbeeld(B, h, mond) {
      const nb = 220, nh = 70, c = document.createElement('canvas'); c.width = nb; c.height = nh; const p = c.getContext('2d'), d = p.createImageData(nb, nh), f = B / (2 * RAND), lam = f * mond / h, w = mond * W, N = 9;
      for (let j = 0; j < nh; j++) {
        const z = h * (nh - j - .5) / nh + 1, rij = []; let top = 0;
        for (let i = 0; i < nb; i++) {
          const x = (i + .5) / nb * B - B / 2, s = [[0, 0], [0, 0]];
          for (let k = 0; k < 2; k++) for (let n = 0; n < N; n++) { const y = (k ? 1 : -1) * mond / 2 + ((n + .5) / N - .5) * w, a = Math.PI * (x - y) ** 2 / (lam * z); s[k][0] += Math.cos(a); s[k][1] += Math.sin(a); }
          const A = open === 'rechts' ? 0 : s[0][0] ** 2 + s[0][1] ** 2, C = open === 'links' ? 0 : s[1][0] ** 2 + s[1][1] ** 2, m = open === 'beide' ? 2 * V * (s[0][0] * s[1][0] + s[0][1] * s[1][1]) : 0;
          let v = A + C + m; const ver = Math.abs(x) - z / h * B * .47 - mond; if (ver > 0) v *= Math.exp(-ver / 14); rij.push(v); top = Math.max(top, v);
        }
        rij.forEach((v, i) => { const q = (v / top) ** .7, o = (j * nb + i) * 4; d.data[o] = 243 + (47 - 243) * q; d.data[o + 1] = 246 + (98 - 246) * q; d.data[o + 2] = 255 + (240 - 255) * q; d.data[o + 3] = 255; });
      }
      p.putImageData(d, 0, 0); return c;
    }
    function teken() {
      const [p, B, H] = vlak(el, hoog), smal = B < 560, y1 = H * .17, y2 = H * .47, y3 = H * .82, mond = Math.max(46, B * .1), gat = Math.max(11, mond * W);
      p.font = `600 ${smal ? 14 : 15}px Inter, sans-serif`; p.textBaseline = 'middle';
      // telling
      const bak1 = new Array(bak).fill(0); raak.forEach(r => bak1[Math.min(bak - 1, Math.floor((r[0] + RAND) / (2 * RAND) * bak))]++);
      const top = Math.max(6, ...bak1), b = B / bak; p.fillStyle = K.stip; bak1.forEach((n, i) => { const h = n / top * (y1 - 14); p.fillRect(i * b + .5, y1 - 4 - h, b - 1, h); });
      if (curve) { const hoogte = raak.length > 60 ? raak.length / (() => { let s = 0; for (let i = 0; i < bak; i++) s += kans((i + .5) / bak * 2 * RAND - RAND, V); return s; })() / top : .9; p.beginPath(); for (let i = 0; i <= 400; i++) { const x = i / 400 * 2 * RAND - RAND, y = y1 - 4 - kans(x, V) * hoogte * (y1 - 14); i ? p.lineTo(i / 400 * B, y) : p.moveTo(0, y); } p.strokeStyle = K.golf; p.lineWidth = 3; p.stroke(); }
      // scherm met stippen
      p.fillStyle = K.scherm; p.fillRect(0, y1, B, y2 - y1); p.fillStyle = K.inkt; p.fillRect(0, y1 - 3, B, 3); p.fillRect(0, y2, B, 6);
      const r = raak.length > 4000 ? 1.1 : raak.length > 800 ? 1.5 : raak.length > 150 ? 2 : 3.2; p.fillStyle = K.stip; p.globalAlpha = raak.length > 4000 ? .75 : 1;
      raak.forEach(([x, y]) => { p.beginPath(); p.arc(naarX(x, B), y1 + 8 + y * (y2 - y1 - 16), r, 0, 7); p.fill(); }); p.globalAlpha = 1;
      if (gok != null) { p.strokeStyle = K.inkt; p.lineWidth = 2; p.setLineDash([5, 5]); p.beginPath(); p.moveTo(naarX(gok, B), y1); p.lineTo(naarX(gok, B), y2); p.stroke(); p.setLineDash([]); }
      if (flits) { const a = flits.a; p.strokeStyle = K.stip; p.lineWidth = 3; p.globalAlpha = 1 - a; p.beginPath(); p.arc(naarX(flits.x, B), y1 + 8 + flits.y * (y2 - y1 - 16), 5 + 22 * a, 0, 7); p.stroke(); p.globalAlpha = 1; }
      if (!raak.length) { p.fillStyle = K.grijs; p.textAlign = 'center'; p.fillText(smal ? 'Het scherm is nog leeg' : 'Het scherm is nog leeg. Stuur er een elektron op af.', B / 2, (y1 + y2) / 2); }
      // golf, wand en bron
      const sleutel = [B, H, V, open].join(); if (!beeld || beeld.s !== sleutel) beeld = { s: sleutel, c: golfbeeld(B, y3 - y2 - 6, mond) };
      p.drawImage(beeld.c, 0, y2 + 6, B, y3 - y2 - 6);
      const g = p.createLinearGradient(0, H, 0, y3); g.addColorStop(0, '#fff'); g.addColorStop(1, K.golfBleek); p.fillStyle = g; p.beginPath(); p.moveTo(B / 2 - 5, H - 30); p.lineTo(B / 2 - mond, y3 + 12); p.lineTo(B / 2 + mond, y3 + 12); p.lineTo(B / 2 + 5, H - 30); p.fill();
      p.fillStyle = K.inkt; p.fillRect(0, y3, B, 13); p.fillStyle = K.golfBleek; if (open !== 'rechts') p.fillRect(B / 2 - mond / 2 - gat / 2, y3, gat, 13); if (open !== 'links') p.fillRect(B / 2 + mond / 2 - gat / 2, y3, gat, 13);
      if (meter) { [-1, 1].forEach(k => { const x = B / 2 + k * (mond / 2 + gat / 2 + 24); p.fillStyle = K.energie; p.beginPath(); p.roundRect(x - 13, y3 - 13, 26, 20, 5); p.fill(); p.fillStyle = '#fff'; p.beginPath(); p.arc(x, y3 - 3, 5.5, 0, 7); p.fill(); p.fillStyle = K.inkt; p.beginPath(); p.arc(x, y3 - 3, 2.6, 0, 7); p.fill(); }); }
      p.fillStyle = K.inkt; p.beginPath(); p.roundRect(B / 2 - 21, H - 36, 42, 30, 6); p.fill(); p.fillStyle = flits && flits.a < .3 ? K.stip : K.energie; p.beginPath(); p.arc(B / 2, H - 28, 6, 0, 7); p.fill();
      // namen
      const naam = (t, x, y, lijn = 'left') => { const w = p.measureText(t).width; p.fillStyle = 'rgba(255,255,255,.9)'; p.beginPath(); p.roundRect(lijn === 'left' ? x - 6 : x - w - 6, y - 12, w + 12, 24, 5); p.fill(); p.fillStyle = K.inkt; p.textAlign = lijn; p.fillText(t, x, y); };
      naam('bron', B / 2 + 34, H - 20); naam('wand', 12, y3 + 6); naam(smal ? 'kansgolf' : 'kansgolf (berekend)', 12, y2 + 26); naam(smal ? 'scherm' : 'scherm (gemeten)', 12, y2 - 18); if (meter) naam('meter', B / 2 + mond / 2 + gat / 2 + 46, y3 - 4);
    }
    const klok = lus(el, t => { if (!flits) return false; if (!flits.t) flits.t = t; flits.a = Math.min(1, (t - flits.t) / 480); if (flits.a >= 1) { flits = null; teken(); return false; } teken(); });
    function vuur(n = 1) { let x; for (let i = 0; i < n; i++) { x = trek(V); raak.push([x, Math.random()]); } if (raak.length > 12000) raak.splice(0, raak.length - 12000); if (n === 1 && !rustig()) { flits = { x, y: raak.at(-1)[1], a: 0 }; klok(); } wissel(raak.length); teken(); return x; }
    bijMaat(teken);
    return { vuur, wis() { raak = []; gok = null; flits = null; wissel(0); teken(); }, stel(o) { if ('V' in o) V = o.V; if ('open' in o) open = o.open; if ('meter' in o) meter = o.meter; if ('curve' in o) curve = o.curve; if ('gok' in o) gok = o.gok; teken(); }, get n() { return raak.length; }, plek: e => { const r = el.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width * 2 - 1) * RAND, y: (e.clientY - r.top) / r.height }; } };
  }
  window.Spleet = { maak, kans, RAND };

  /* ---- de proef bovenaan ---- */
  const el = $('p-spleet'); let stand = 'beide', loopt = 0, gokken = [];
  const TEKST = {
    beide: n => n === 0 ? 'Beide openingen staan open.' : n < 12 ? 'Losse stippen, zonder zichtbare orde. Ga door.' : n < 150 ? 'Nog steeds een rommeltje. Of zie je al lege plekken?' : n < 900 ? 'Er komen strepen in. Elk elektron kwam alleen, en toch mijden ze samen bepaalde plekken.' : 'Strepen. Waar het leeg blijft, komt bijna nooit een elektron. Doe nu eens een opening dicht en kijk wat daar gebeurt.',
    links: n => n < 150 ? 'Alleen de linkeropening is open.' : 'Eén brede vlek, zonder strepen. Ook op de plekken die net leeg bleven komen nu elektronen, terwijl er een opening mínder is.',
    rechts: n => n < 150 ? 'Alleen de rechteropening is open.' : 'Dezelfde brede vlek. De twee openingen liggen zo dicht bij elkaar dat je het verschil op dit scherm niet ziet.',
    meter: n => n < 150 ? 'Bij elke opening staat een meter die onthoudt of er een elektron langskwam.' : 'De strepen zijn weg. Je ziet nu gewoon de vlek van de linkeropening en die van de rechteropening over elkaar heen. De meter vindt elk elektron bij één opening, nooit half bij allebei.' };
  const zeg = n => { $('spleet-n').textContent = n >= 12000 ? '12.000 en meer' : getal(n); $('spleet-tekst').textContent = TEKST[stand](n); };
  const proef = maak(el, { hoog: B => B < 560 ? 560 : 620, bak: innerWidth < 560 ? 59 : 98, wissel: zeg });
  const zet = keuze($('spleet-stand'), 'stand', w => { stand = w; proef.stel({ open: w === 'links' || w === 'rechts' ? w : 'beide', V: w === 'beide' ? 1 : 0, meter: w === 'meter', gok: null }); proef.wis(); });
  document.querySelectorAll('[data-vuur]').forEach(b => b.addEventListener('click', () => proef.vuur(+b.dataset.vuur)));
  const knop = $('spleet-loop'), stop = () => { cancelAnimationFrame(loopt); loopt = 0; knop.textContent = 'Laat lopen'; knop.setAttribute('aria-pressed', false); };
  knop.addEventListener('click', () => { if (loopt) return stop(); knop.textContent = 'Stop'; knop.setAttribute('aria-pressed', true); const tik = () => { proef.vuur(proef.n < 60 ? 1 : proef.n < 600 ? 4 : 14); if (proef.n >= 6235) return stop(); loopt = requestAnimationFrame(tik); }; loopt = requestAnimationFrame(tik); });
  $('spleet-wis').addEventListener('click', () => { stop(); proef.wis(); });
  $('spleet-curve').addEventListener('click', e => { const aan = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', aan); proef.stel({ curve: aan }); });
  el.addEventListener('click', e => { const q = proef.plek(e); if (q.y > .47) return; proef.stel({ gok: q.x }); const x = proef.vuur(1), raak = Math.abs(x - q.x) < .25; gokken.push(raak); const g = gokken.filter(Boolean).length; $('spleet-tekst').textContent = `${raak ? 'Raak.' : 'Mis.'} Je voorspelde ${gokken.length} keer, waarvan ${g} raak. ${gokken.length < 4 ? 'Probeer het nog een paar keer.' : 'Niemand kan dit beter, want waar één elektron neerkomt, ligt vooraf niet vast. Je kunt wel een plek kiezen waar het bijna zeker níet komt.'}`; });
  zet('beide');
})();
