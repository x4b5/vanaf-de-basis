/* Editen: takes kiezen per zin, de toonhoogte bijstellen en de maat rechttrekken. Alles wat je hier kiest, zit daarna in het nummer (Band.jij.edit). */
(function () {
  'use strict';
  const K = window.Klank, B = window.Band, { $, INKT, GROEN, BLEEK, getal, doek, svg, golf, lijn, teken, rust } = window.Teken, E = B.jij.edit;

  /* ---- comping ---- */
  const rooster = $('takes'); rooster.innerHTML = '<span></span>' + [1, 2, 3, 4].map(z => `<span class="kopje">Zin ${z}</span>`).join('') + [0, 1, 2].map(t => `<span class="kopje">Take ${t + 1}</span>` + [0, 1, 2, 3].map(z => `<button type="button" data-t="${t}" data-z="${z}" aria-label="Take ${t + 1}, zin ${z + 1}"><canvas></canvas></button>`).join('')).join('');
  const cellen = [...rooster.querySelectorAll('button')];
  function tekenTakes() { cellen.forEach(k => { const t = +k.dataset.t, z = +k.dataset.z, aan = E.keuze[z] === t, { c, b, h } = doek(k.firstChild); k.setAttribute('aria-pressed', aan); if (b) golf(c, K.golf(K.zin(t, z), Math.max(20, Math.round(b / 2.5))), 0, h / 2, b, h - 6, aan ? '#f4518a' : '#b9bbd3', 0.3); }); }
  function oordeel() { const o = E.keuze.map((t, z) => K.TAKES[t][z].oordeel), uit = new Set(E.keuze).size; return o.includes(0) ? 'Er zit nog een zin in die niet te gebruiken is.' : o.every(v => v === 2) ? 'Vier sterke zinnen, uit ' + (uit === 1 ? 'één take' : uit + ' verschillende takes') + '. Niemand hoort straks dat dit nooit achter elkaar gezongen is.' : 'Alles is te gebruiken. ' + (o.filter(v => v === 1).length === 1 ? 'Eén zin kan' : 'Een paar zinnen kunnen') + ' nog beter.'; }
  let zin = 0;
  rooster.addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; const t = +k.dataset.t, z = +k.dataset.z; E.keuze[z] = t; zin = z; tekenTakes(); kiesZin(z); $('take-tekst').textContent = `Take ${t + 1}, zin ${z + 1}: ${K.TAKES[t][z].zin} ` + oordeel(); B.raak('edit'); B.los(k, (c, g) => { const b = B.bron(c, K.zin(t, z).map(v => v * 2)); b.connect(g); b.onended = () => { if (B.bezig && B.bezig.knop === k) B.stop(); }; return [b]; }); });
  B.luister.push(() => cellen.forEach(k => k.classList.toggle('klinkt', !!B.bezig && B.bezig.knop === k)));
  B.fragment($('hoor-comp'), () => { const y = new Float32Array(K.LANG); E.keuze.forEach((t, z) => K.erbij(y, K.zin(t, z), z * 2 * K.MAAT, 2)); return y; });

  /* ---- toonhoogte ---- */
  // echte meting op het geluid: elke 30 ms autocorrelatie, op een vierde van de meetpunten
  const meting = {};
  function toonlijn(t, z, toon) { const sl = [t, z, toon].join(); if (meting[sl]) return meting[sl]; const x = K.zin(t, z, toon), n = x.length >> 2, y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = (x[4 * i] + x[4 * i + 1] + x[4 * i + 2] + x[4 * i + 3]) / 4; const uit = [], W = 420, sr = K.SR / 4;
    for (let a = 0; a + W + 80 < n; a += 360) { let e0 = 0; for (let i = 0; i < W; i++) e0 += y[a + i] ** 2; if (e0 / W < 2e-5) { uit.push(null); continue; } const c = []; for (let l = 15; l <= 58; l++) { let s = 0, e = 0; for (let i = 0; i < W; i++) { s += y[a + i] * y[a + i + l]; e += y[a + i + l] ** 2; } c.push(s / Math.sqrt(e0 * e + 1e-12)); }
      const top = Math.max(...c); let k = c.findIndex((v, i) => i > 0 && i < c.length - 1 && v > top * 0.93 && v >= c[i - 1] && v >= c[i + 1]); if (k < 1 || top < 0.8) { uit.push(null); continue; } const d = (c[k - 1] - c[k + 1]) / (2 * (c[k - 1] - 2 * c[k] + c[k + 1])); uit.push(69 + 12 * Math.log2(sr / (15 + k + d) / 440)); }
    return meting[sl] = uit; }
  const NOOT = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  function tekenToon() {
    const { c, b, h } = doek($('p-toon')); if (!b) return; const toon = Math.round($('toon').value / 5) / 20, t = E.keuze[zin], noten = K.ZIN[zin], ms = noten.map(n => n[2]), laag = Math.min(...ms) - 2, hoog = Math.max(...ms) + 2, L = 34, X = v => L + (b - L) * v / 8, Y = m => h - (m - laag + 0.5) * h / (hoog - laag + 1), rij = h / (hoog - laag + 1);
    for (let m = laag; m <= hoog; m++) { const zwart = NOOT[m % 12].length > 1; c.fillStyle = zwart ? '#f0f0f6' : '#fff'; c.fillRect(L, Y(m) - rij / 2, b - L, rij); if (!zwart) { c.fillStyle = INKT; c.fillText(NOOT[m % 12], 9, Y(m) + 5); } } for (let i = 0; i < 8; i++) { c.fillStyle = i % 4 ? '#e2e3ee' : '#a9abc6'; c.fillRect(X(i), 0, 1.5, h); }
    for (const [s, d, m] of noten) { c.fillStyle = '#ffd3e1'; c.beginPath(); c.roundRect(X(s) + 1, Y(m) - rij * 0.42, X(d) - L - 3, rij * 0.84, 6); c.fill(); }
    const punten = toonlijn(t, zin, toon); c.strokeStyle = '#d3175c'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); let open = false; punten.forEach((m, i) => { if (m === null || m < laag - 1 || m > hoog + 1) { open = false; return; } const x = X((i * 360 + 210) * 4 / K.TEL), y = Y(m); if (open) c.lineTo(x, y); else c.moveTo(x, y); open = true; }); c.stroke();
    const af = K.TAKES[t][zin].cents.reduce((s, v) => s + Math.abs(v), 0) / noten.length * (1 - Math.min(1, toon / 0.7)); $('o-toon').textContent = Math.round(toon * 100) + '%';
    $('toon-tekst').textContent = toon > 0.85 ? 'Elke noot springt recht naar de volgende, zonder glijden of trillen. Zo klinkt het effect dat bekend werd door ‘Believe’ van de zangeres Cher. Wie dat wil, zet de correctie expres zo hoog.' : af < 3 ? 'De noten hebben nu de juiste hoogte, en de zanger mag nog glijden en trillen. Zo valt de correctie niet op.' : `Gemiddeld zit deze zin nog ${getal(af)} honderdste van een halve toon naast de noot. ${af > 25 ? 'Dat hoor je.' : 'Dat hoort bij een menselijke stem.'}`;
  }
  const kiesZin = window.Teken.keuze($('zinnen'), { 0: 'Zin 1', 1: 'Zin 2', 2: 'Zin 3', 3: 'Zin 4' }, z => { zin = +z; tekenToon(); }, 0);
  $('toon').addEventListener('input', () => { E.toon = $('toon').value / 100; tekenToon(); B.bijwerken('edit'); });
  B.fragment($('hoor-toon'), () => K.zin(E.keuze[zin], zin, E.toon).map(v => v * 2), true); $('toon').addEventListener('change', () => { if (B.bezig && B.bezig.knop === $('hoor-toon')) { B.stop(); $('hoor-toon').click(); } });

  /* ---- timing ---- */
  const RIJEN = [['hat', 'Hihat', '#ff8a3d'], ['snare', 'Snare', '#ff8a3d'], ['kick', 'Kick', '#ff8a3d'], ['bas', 'Bas', '#4a86ff'], ['gitaar', 'Gitaar', '#e0a800']];
  function tekenMaat() {
    const el = $('p-maat'), b = svg(el, 246), s = 1 - $('strak').value / 100, L = 74, X = t => L + 16 + (b - L - 26) * t / 4, m0 = 4, px = (b - L - 26) / 4; let u = '', som = 0, n = 0;
    for (let i = 0; i <= 8; i++) u += `<path d="M${X(i / 2)} 8V214" stroke="${i % 2 ? '#d5d6e6' : INKT}" stroke-width="${i % 2 ? 1.5 : 2}"/>` + (i % 2 || i === 8 ? '' : `<text x="${X(i / 2)}" y="238" text-anchor="middle" style="font-weight:600">${i / 2 + 1}</text>`);
    RIJEN.forEach(([k, naam, kl], r) => { const y = 30 + r * 42, rij = k === 'bas' ? K.BAS.map(a => [a[0], a[4]]) : k === 'gitaar' ? K.GIT.map(a => [a[0], a[4]]) : K.SLAGEN.filter(a => a[1] === k).map(a => [a[0], a[3]]); u += `<text x="4" y="${y + 5}">${naam}</text>`; for (const [t, ms] of rij) if (t >= m0 && t < m0 + 4) { const x = X(t - m0), dx = ms * s / 600 * px; som += Math.abs(ms * s); n++; u += `<circle cx="${x}" cy="${y}" r="8" fill="none" stroke="#a9abc6" stroke-width="2"/><circle cx="${x + dx}" cy="${y}" r="8" fill="${kl}" stroke="${INKT}" stroke-width="2.5"/>`; } }); el.innerHTML = u;
    const g = som / n, v = +$('strak').value; $('o-strak').textContent = v + '%'; $('strak-tekst').textContent = v === 0 ? `Zo is het gespeeld. Gemiddeld zit een aanslag ${getal(g)} duizendste seconde naast de tel, en iedereen zit er op een andere manier naast.` : v < 60 ? `Nog ${getal(g)} duizendste seconde ernaast. De band begint samen te spelen.` : v < 95 ? `Nog ${getal(g)} duizendste seconde ernaast. Strak, en er blijft iets menselijks over.` : 'Alles precies op de tel. Bij dansmuziek is dat de bedoeling. Bij een band klinkt het al snel als een machine.';
  }
  $('strak').addEventListener('input', () => { E.strak = $('strak').value / 100; tekenMaat(); });
  const ritme = async () => { const y = new Float32Array(K.LANG); for (const n of ['drums', 'bas', 'gitaar']) K.erbij(y, await B.spoor(n, E), 0, n === 'gitaar' ? 0.5 : 0.8); return y; };
  const speelRitme = () => B.los($('hoor-maat'), async (c, g) => { const b = B.bron(c, await ritme(), true); b.connect(g); return [b]; }); $('hoor-maat').addEventListener('click', speelRitme);
  $('strak').addEventListener('change', () => { B.bijwerken('edit'); if (B.bezig && B.bezig.knop === $('hoor-maat')) { B.stop(); speelRitme(); } });
  const alles = () => { tekenTakes(); tekenToon(); tekenMaat(); }; teken(alles);
  // de voorbeeldversie overnemen
  $('edit-voorbeeld').addEventListener('click', () => { const v = B.VOORBEELD.edit; E.keuze.splice(0, 4, ...v.keuze); E.toon = v.toon; E.strak = v.strak; $('toon').value = v.toon * 100; $('strak').value = v.strak * 100; alles(); $('take-tekst').textContent = oordeel(); B.bijwerken('edit'); });
})();
