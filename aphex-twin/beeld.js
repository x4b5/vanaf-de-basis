/* De klankfoto en de speler. Een klankfoto (spectrogram) wordt uit het geluid zelf berekend: tijd naar rechts, toonhoogte omhoog,
   en hoe donkerder hoe harder. Alles wat klinkt op deze pagina is dus ook te zien.
   Proef({ foto, knop, maak }) verbindt die drie: maak() geeft een lus, her() rekent opnieuw en wisselt al spelend. */
(function () {
  'use strict';
  const R = window.Reken, $ = id => document.getElementById(id), T = '#261038';
  const f1 = n => Number(n.toFixed(1)), getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  // de inktkleuren, van niets naar hard
  const INKT = [[255, 253, 248], [255, 236, 160], [255, 176, 46], [240, 84, 74], [179, 18, 91], [94, 20, 110], [38, 16, 56]];
  const LUT = Uint8ClampedArray.from({ length: 256 * 3 }, (_, i) => { const v = (i / 3 | 0) / 255 * (INKT.length - 1), a = Math.min(INKT.length - 2, v | 0), c = i % 3; return INKT[a][c] + (v - a) * (INKT[a + 1][c] - INKT[a][c]); }), inkt = v => { const k = Math.round(v * 255) * 3; return `rgb(${LUT[k]},${LUT[k + 1]},${LUT[k + 2]})`; };
  const N = 2048, venster = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
  // hoogte in de foto (0 onder, 1 boven) naar hertz
  const frequentie = (v, as, lo, hi) => as === 'lin' ? lo + v * (hi - lo) : lo * (hi / lo) ** v, plaatsVan = (f, as, lo, hi) => as === 'lin' ? (f - lo) / (hi - lo) : Math.log(f / lo) / Math.log(hi / lo);

  function schets(cv, data, { as = 'log', lo = 45, hi = 13000, hoog = 230, bereik = 58, zacht = 0 } = {}) {
    const breed = Math.max(260, Math.min(820, Math.round(cv.clientWidth || 600))); cv.width = breed; cv.height = hoog; cv.style.height = hoog + 'px';
    const sterk = new Float32Array(breed * hoog), re = new Float32Array(N), im = new Float32Array(N), L = data.length, binHz = R.SR / N; let top = 1e-9;
    const rij = Array.from({ length: hoog }, (_, y) => [frequentie(1 - (y + 1) / hoog, as, lo, hi) / binHz, frequentie(1 - y / hoog, as, lo, hi) / binHz]);
    for (let x = 0; x < breed; x++) { const s = Math.round((x + 0.5) / breed * L) - N / 2 + L; for (let i = 0; i < N; i++) { re[i] = data[(s + i) % L] * venster[i]; im[i] = 0; } R.fft(re, im);
      for (let y = 0; y < hoog; y++) { const [a, b] = rij[y]; let m = 0; if (b - a < 1.2) { const c = (a + b) / 2, j = c | 0, g = i => re[i] ** 2 + im[i] ** 2; m = g(j) + (c - j) * (g(j + 1) - g(j)); } else for (let j = Math.floor(a); j <= b; j++) m = Math.max(m, re[j] ** 2 + im[j] ** 2); m *= 1 + frequentie(1 - y / hoog, as, lo, hi) / 900; sterk[y * breed + x] = m; if (m > top) top = m; } }
    const g = cv.getContext('2d'), beeld = g.createImageData(breed, hoog); for (let i = 0; i < sterk.length; i++) { const v = Math.max(0, Math.min(1, 1 + (10 * Math.log10(sterk[i] / top + 1e-12) + zacht) / bereik)), k = Math.round(v * 255) * 3; beeld.data[i * 4] = LUT[k]; beeld.data[i * 4 + 1] = LUT[k + 1]; beeld.data[i * 4 + 2] = LUT[k + 2]; beeld.data[i * 4 + 3] = 255; } g.putImageData(beeld, 0, 0);
  }

  // ---- de speler: één lus tegelijk
  let ctx, uit, banden, nu = null;
  function wakker() { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); uit = ctx.createGain(); uit.gain.value = 0.8; const a = ctx.createBiquadFilter(), b = ctx.createBiquadFilter(), a2 = ctx.createBiquadFilter(), b2 = ctx.createBiquadFilter(); for (const f of [a, a2]) { f.type = 'highpass'; f.frequency.value = 10; } for (const f of [b, b2]) { f.type = 'lowpass'; f.frequency.value = 15000; } banden = { a: [a, a2], b: [b, b2] }; a.connect(a2).connect(b).connect(b2).connect(uit).connect(ctx.destination); Klank.meet = uit; } if (ctx.state !== 'running') ctx.resume(); return ctx; }
  function band(lo, hi) { if (!ctx) return; banden.a.forEach(f => f.frequency.setTargetAtTime(lo || 10, ctx.currentTime, 0.03)); banden.b.forEach(f => f.frequency.setTargetAtTime(hi || 15000, ctx.currentTime, 0.03)); }
  function bronnetje(data, vanaf) { const b = ctx.createBuffer(1, data.length, R.SR); b.copyToChannel(data, 0); const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.03); s.connect(g).connect(banden.a[0]); s.start(t, vanaf); return { s, g, duur: data.length / R.SR, t0: t - vanaf }; }
  const weg = b => { const t = ctx.currentTime; b.g.gain.cancelScheduledValues(t); b.g.gain.setTargetAtTime(0, t, 0.015); b.s.stop(t + 0.15); };
  function stop() { const n = nu; nu = null; if (n) { weg(n.b); cancelAnimationFrame(n.raf); n.klaar(); } }
  function speel(data, { bij = () => {}, klaar = () => {} } = {}) { stop(); wakker(); band(); const ik = nu = { b: bronnetje(data, 0), klaar, bij }; const kijk = () => { if (nu !== ik) return; bij(((ctx.currentTime - ik.b.t0) % ik.b.duur) / ik.b.duur); ik.raf = requestAnimationFrame(kijk); }; ik.raf = requestAnimationFrame(kijk); return ik; }
  // andere klank, zelfde plek in de lus als de lengte gelijk is
  function wissel(ik, data) { if (nu !== ik) return; const oud = ik.b, d = data.length / R.SR, p = (ctx.currentTime - oud.t0) % oud.duur; weg(oud); ik.b = bronnetje(data, Math.abs(d - oud.duur) < 0.01 ? p : 0); }
  function los(data, v = 0.8) { wakker(); band(); const b = ctx.createBuffer(1, data.length, R.SR), s = ctx.createBufferSource(), g = ctx.createGain(); b.copyToChannel(data, 0); s.buffer = b; g.gain.value = v; s.connect(g).connect(uit); s.start(); }
  const Klank = window.Klank = { speel, stop, wissel, los, band, wakker }; addEventListener('pagehide', stop);

  // ---- een klankfoto op de pagina: doek, schaal links en een leeskop
  function raam(el, opt = {}) {
    el.classList.add('klankfoto'); el.innerHTML = '<canvas></canvas><div class="as" aria-hidden="true"></div><div class="leeskop" hidden></div>'; const [cv, as, kop] = el.children; let laatst = null, o = { as: 'log', lo: 45, hi: 13000, hoog: 230, ...opt };
    const teken = () => { if (!laatst || !el.clientWidth) return; schets(cv, laatst, o); const stap = o.streep || (o.as === 'lin' ? [2000, 5000, 8000, 11000] : [100, 400, 1600, 6400]); as.innerHTML = stap.filter(f => f > o.lo * 1.1 && f < o.hi * 0.95).map(f => `<i style="bottom:${f1(plaatsVan(f, o.as, o.lo, o.hi) * 100)}%">${getal(f)} Hz</i>`).join(''); };
    let br = 0; new ResizeObserver(() => { if (el.clientWidth && el.clientWidth !== br) { br = el.clientWidth; teken(); } }).observe(el);
    return { el, cv, zet(data, meer) { laatst = data; Object.assign(o, meer); teken(); }, kop(p) { kop.hidden = p < 0; if (p >= 0) kop.style.left = p * 100 + '%'; } };
  }

  const zichtbaar = (el, f) => { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); f(); } }, { rootMargin: '500px' }); io.observe(el); };
  /* foto: een element of null. bij(p): plek in de lus van 0 tot 1, en -1 bij stoppen. na(uitkomst): tekst bijwerken. */
  function Proef({ foto, knop, maak, bij, na, beeld }) {
    const F = foto && raam(foto, beeld), naam = knop.textContent; let data = null, ik = null, wacht = 0;
    const reken = () => { clearTimeout(wacht); wacht = 0; const r = maak(); data = r.data || r; F?.zet(data, r.beeld); na?.(r); if (ik) Klank.wissel(ik, data); };
    const naar = p => { F?.kop(p); bij?.(p); }, begin = () => { if (!data || wacht) reken(); ik = Klank.speel(data, { bij: naar, klaar() { ik = null; naar(-1); knop.textContent = naam; knop.classList.remove('klinkt'); } }); knop.textContent = 'Stop'; knop.classList.add('klinkt'); };
    knop.addEventListener('click', () => ik ? Klank.stop() : begin()); zichtbaar(foto || knop, () => { if (!data) reken(); });
    return { her(direct) { clearTimeout(wacht); if (direct) reken(); else wacht = setTimeout(reken, 90); }, begin, foto: F, klinkt: () => !!ik };
  }

  function keuze(el, namen, kies, begin) { el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); const zet = (k, stil) => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k))); if (!stil) kies(k); }; el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); zet(begin, true); return zet; }
  function schakel(el, namen, stand, bij) { el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${!!stand[k]}">${n}</button>`).join(''); el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; stand[b.dataset.k] = !stand[b.dataset.k]; b.setAttribute('aria-pressed', stand[b.dataset.k]); bij(); }); }
  function schuif(id, toon, bij) { const s = $(id), o = $('o-' + id), zet = () => { o.textContent = toon(+s.value); }; s.addEventListener('input', () => { zet(); bij(+s.value); }); zet(); return { get v() { return +s.value; }, set v(x) { s.value = x; zet(); } }; }
  window.Beeld = { $, T, f1, getal, inkt, schets, raam, Proef, keuze, schakel, schuif, zichtbaar, frequentie, plaatsVan };
})();
