/* Een slijmzwam tussen sterrenstelsels. Vereenvoudigde versie in het platte vlak van het model van Jeff Jones (2010), dat Burchett en Elek in 2020 uitbreidden.
   Duizenden stippen ruiken links, midden en rechts, draaien naar het sterkste spoor, stappen en laten zelf spoor achter. De stelsels zijn verzonnen, geen metingen. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), el = $('kos-doek'); if (!el) return;
  const W = 240, H = 180, N = 5200, c = el.getContext('2d'), rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.width = W * 3; el.height = H * 3;
  const klad = document.createElement('canvas'); klad.width = W; klad.height = H; const kc = klad.getContext('2d'), beeld = kc.createImageData(W, H);
  let spoor, buf, st, x, y, a, t, loopt = false, zicht = false, bezig = false;
  const VAST = [[30, 34], [44, 26], [52, 44], [82, 60], [104, 74], [120, 92], [128, 84], [116, 100], [152, 70], [176, 48], [196, 36], [206, 50], [188, 30], [142, 124], [160, 146], [178, 156], [84, 118], [58, 136], [40, 152], [30, 140], [212, 118], [222, 96], [196, 134]];
  function begin(leeg) { if (!leeg) st = VAST.map(p => p.slice()); spoor = new Float32Array(W * H); buf = new Float32Array(W * H); x = new Float32Array(N); y = new Float32Array(N); a = new Float32Array(N); t = 0; for (let i = 0; i < N; i++) { x[i] = Math.random() * W; y[i] = Math.random() * H; a[i] = Math.random() * 6.283; } }
  const op = (px, py) => { const i = px | 0, j = py | 0; return i < 0 || j < 0 || i >= W || j >= H ? -1 : spoor[j * W + i]; };
  function stap() {
    t++; const V = 7, H2 = .5;
    for (let i = 0; i < N; i++) {
      const m = op(x[i] + Math.cos(a[i]) * V, y[i] + Math.sin(a[i]) * V), l = op(x[i] + Math.cos(a[i] - H2) * V, y[i] + Math.sin(a[i] - H2) * V), r = op(x[i] + Math.cos(a[i] + H2) * V, y[i] + Math.sin(a[i] + H2) * V);
      if (m < l || m < r) a[i] += l > r ? -.45 : r > l ? .45 : (Math.random() - .5); a[i] += (Math.random() - .5) * .16;
      const nx = x[i] + Math.cos(a[i]), ny = y[i] + Math.sin(a[i]);
      if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H - 1) a[i] = Math.random() * 6.283; else { x[i] = nx; y[i] = ny; spoor[(ny | 0) * W + (nx | 0)] += .5; }
    }
    st.forEach(([sx, sy]) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const k = (sy + j) * W + sx + i; if (k >= 0 && k < W * H) spoor[k] += 3.2; } });
    for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; buf[k] = (spoor[k] * 2 + spoor[k - 1] + spoor[k + 1] + spoor[k - W] + spoor[k + W]) / 6 * .93; }
    [spoor, buf] = [buf, spoor];
  }
  function teken() {
    const d = beeld.data; for (let k = 0; k < W * H; k++) { const v = Math.min(1, spoor[k] / 9), q = v * v * (3 - 2 * v); const h = Math.max(0, q - .72) * 3.4; /* donkere lak, goud, en licht op de dikste naden */ d[k * 4] = 24 + q * 222; d[k * 4 + 1] = 18 + q * 162 + h * 60; d[k * 4 + 2] = 46 - q * 26 + h * 130; d[k * 4 + 3] = 255; }
    kc.putImageData(beeld, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(klad, 0, 0, W * 3, H * 3);
    if ($('kos-stelsels').getAttribute('aria-pressed') === 'true') st.forEach(([sx, sy]) => { c.fillStyle = '#8fe3c4'; c.strokeStyle = '#241a3a'; c.lineWidth = 3; c.beginPath(); c.arc(sx * 3 + 1.5, sy * 3 + 1.5, 8, 0, 7); c.fill(); c.stroke(); });
    $('kos-tekst').textContent = !t ? `${st.length} sterrenstelsels, verder niets. Welke horen bij elkaar? Teken de draden eerst zelf in gedachten.` : t < 120 ? 'De slijmzwam bestaat in dit model uit duizenden losse deeltjes, die rondzwerven en het voer ruiken. Je ziet alleen het gele spoor dat ze achterlaten.' : t < 420 ? 'Waar veel deeltjes lopen, ligt meer spoor, en dat trekt weer nieuwe deeltjes aan. Dunne sporen vervagen.' : 'Er is een net. Tussen stelsels die dicht bij elkaar liggen loopt een draad, en ertussen blijven gaten leeg. Wie te ver weg ligt, blijft soms los. Tik erbij om te zien hoe het zich aanpast.';
  }
  function rond() { if (!loopt || !zicht) { bezig = false; return; } bezig = true; stap(); stap(); teken(); if (t > 1500) zet(false); requestAnimationFrame(rond); }
  function zet(v) { loopt = v; $('kos-start').textContent = v ? 'Pauze' : t ? 'Ga verder' : 'Laat de slijmzwam los'; if (v && !bezig) rond(); }
  $('kos-start').addEventListener('click', () => { if (rustig) { for (let i = 0; i < 500; i++) stap(); teken(); return; } if (!loopt && t > 1500) t = 421; zet(!loopt); });
  $('kos-opnieuw').addEventListener('click', () => { begin(); zet(false); teken(); });
  $('kos-stelsels').addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); teken(); });
  el.addEventListener('click', e => { const r = el.getBoundingClientRect(), sx = Math.round((e.clientX - r.left) / r.width * W), sy = Math.round((e.clientY - r.top) / r.height * H); if (sx < 4 || sy < 4 || sx > W - 5 || sy > H - 5) return; const k = st.findIndex(p => Math.hypot(p[0] - sx, p[1] - sy) < 6); if (k >= 0) st.splice(k, 1); else if (st.length < 60) st.push([sx, sy]); if (t > 1400) t = 421; teken(); if (t && !rustig && !loopt) zet(true); });
  new IntersectionObserver(r => { zicht = r[r.length - 1].isIntersecting; if (zicht && loopt && !bezig) rond(); }, { rootMargin: '40px' }).observe(el);
  begin(); teken();
})();
