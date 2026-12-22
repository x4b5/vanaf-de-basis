/* Alles wat uit lampjes bestaat: de plaatjes bij de vergelijkingen en de lampenwand boven elk blad. */
(function () {
  'use strict';
  /* ---------- plaatjes: # is aan, + is half aan, . is uit ---------- */
  const P = {
    bits: ['+.............+', '.+...........+.', '..++.......++..', '....+++++++....', '...............', '.#....+....#...', '###..+++..###..', '###..+++..###..', '.#....+....#...', '...............', '...+....#....+.', '..+++..###..+++', '..+++..###..+++', '...+....#....+.'],
    poorten: ['...............', '....#######....', '...#..#....#...', '..#...#.....#..', '.#....#......#.', '.#############.', '###############', '###############', '###############', '.###.......###.', '.+#+.......+#+.', '..+.........+..'],
    processor: ['....#######....', '..###########..', '.#############.', '.#############.', '..###########..', '...#########...', '...#..#..#.#...', '...#########...', '...............', '.+++++++++++++.', '.+##.######.++.', '.+++++++++++++.', '.+#####.###.++.', '.+++++++++++++.'],
    planner: ['..#####........', '.#######.......', '....+..........', '....+....#####.', '....+...#######', '....+......+...', '#####+.....+...', '#######....+...', '..+.+......+...', '..+.+......+...', '..+.+......+...', '..+.+......+...'],
    programma: ['##...........##', '.##.........##.', '..##.......##..', '...##.....##...', '....##...##....', '.....##.##.....', '..+++++#+++++..', '..#+#+#+#+#+#..', '..+#+#+#+#+#+..', '..#+#+#+#+#+#..', '..+#+#+#+#+#+..', '..#+#+#+#+#+#..', '..+++++++++++..'],
    zoeken: ['...............', '.######.######.', '#++++++#++++++#', '#+###++#++++++#', '#++++++#+####+#', '#+####+#++++++#', '#++++++#+###++#', '#+###++#++++++#', '#++++++#+####+#', '#+####+#++++++#', '#++++++#++++++#', '#######.#######', '.......#.......'],
    sorteren: ['....#######....', '....#+++++#....', '....#+###+#....', '..#######+#....', '..#+++++#+#....', '..#+###+#+#....', '#######+#+#....', '#+++++#+###....', '#+###+#+#......', '#+++++###......', '#+###+#........', '#+++++#........', '#######........'],
    kluisjes: ['###############', '...#.......#...', '...##......##..', '....#.......#..', '...#.......#...', '..###.....+++..', '.#####...+++++.', '#######.+++++++', '#.###.#.+.+++.+', '..###.....+++..', '..###.....+++..', '..###.....+++..', '..#.#.....+.+..'],
    route: ['...............', '##.............', '####...........', '.#####.........', '..#++##........', '..#++++##......', '...#++++##.....', '...#+++#..+....', '....###...++...', '.........+++...', '......+++++++..', '...+++++++++++.', '.++++++++++++++', '+++++++++++++++'],
    internet: ['###############', '#......#......#', '#.####.#..+++.#', '#......#..+#+.#', '#.###..#..+++.#', '#......#......#', '#.####.#.####.#', '#......#......#', '#.##...#.###..#', '#......#......#', '###############'],
    database: ['.....#####.....', '....#.....#....', '....#.....#....', '....#.....#....', '..###########..', '..###########..', '..#####+#####..', '..####+++####..', '..#####+#####..', '..#####+#####..', '..#####+#####..', '..###########..', '..###########..'],
    grenzen: ['.....#####.....', '...##+++++##...', '..#+++++++++#..', '.#++##+++++++#.', '.#+##++++++++#.', '.#+#+++++++++#.', '.#+++++++++++#.', '.#+++++++++++#.', '..#+++++++++#..', '...##+++++##...', '.....#####.....', '....#######....', '...#########...', '..###########..']
  };
  const NS = 'http://www.w3.org/2000/svg';
  window.PLAATJE = function (id) {
    const rijen = P[id], b = 15, h = 14, dy = (h - rijen.length) / 2;
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 ' + b + ' ' + h);
    s.setAttribute('class', 'plaatje');
    s.setAttribute('aria-hidden', 'true');
    rijen.forEach((rij, y) => [...rij].forEach((c, x) => {
      if (c === '.') return;
      const o = document.createElementNS(NS, 'circle');
      o.setAttribute('cx', x + 0.5); o.setAttribute('cy', y + dy + 0.5);
      o.setAttribute('r', c === '#' ? 0.44 : 0.2);
      s.append(o);
    }));
    return s;
  };

  /* ---------- de lampenwand ----------
     Elke scène vult per tik een raster: zet(x, y, sterkte). De wand laat lampjes daarna zacht aan- en uitgaan. */
  const HOOG = 14;
  const kans = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const lijn = (x0, y0, x1, y1, f) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) f(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i / n); };

  function woordPunten(woord, B) {
    const c = document.createElement('canvas'); c.width = 200; c.height = HOOG;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = '600 15px Handjet, monospace'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
    g.fillText(woord, 0, 11);
    const w = Math.min(200, Math.ceil(g.measureText(woord).width)), d = g.getImageData(0, 0, 200, HOOG).data, uit = [];
    for (let y = 0; y < HOOG; y++) for (let x = 0; x < w; x++) if (d[(y * 200 + x) * 4 + 3] > 110) uit.push([x, y]);
    return { w, uit, B };
  }

  const SCENES = {
    start(z, t, B) {
      const w = woordPunten(window.WOORD || 'hallo', B), x0 = Math.floor((B - w.w) / 2);
      w.uit.forEach(([x, y]) => z(x0 + x, y, 1));
      for (let x = 0; x < B; x++) if (x < x0 - 2 || x > x0 + w.w + 1) for (let y = 0; y < HOOG; y++) if (kans(x * 31 + y * 7 + Math.floor(t / 14 + kans(x + y * 99) * 9)) > 0.86) z(x, y, 0.5);
    },
    bits(z, t, B) { // een teller: elke kolom knippert twee keer zo traag als zijn rechterbuur
      const k = Math.floor(B / 3);
      for (let i = 0; i < k; i++) { const aan = Math.floor(t / 3 / Math.pow(2, i)) % 2; for (let y = 2; y < 12; y++) for (let d = 0; d < 2; d++) z(B - 2 - i * 3 - d, y, aan ? 1 : (y === 11 ? 0.4 : 0)); }
    },
    poorten(z, t, B) { // twee draden komen samen in een poort
      const m = Math.floor(B / 2), a = Math.floor(t / 26) % 2, b = Math.floor(t / 52) % 2, p = t % 26 / 13;
      const draad = (y0, y1, x0, x1, aan) => lijn(x0, y0, x1, y1, (x, y, f) => z(x, y, aan && f < p ? 1 : 0.4));
      draad(3, 3, 0, m - 3, a); draad(10, 10, 0, m - 3, b);
      for (let y = 1; y < 13; y++) for (let x = -2; x < 4; x++) if (Math.abs(y - 6.5) + x < 7.5) z(m + x, y, a && b ? 1 : 0.55);
      lijn(m + 5, 6, B, 6, (x, y, f) => { const s = a && b && f < p - 1 ? 1 : 0.4; z(x, y, s); z(x, y + 1, s); });
    },
    processor(z, t, B) { // een rondje dat nooit ophoudt, met een chip in het midden
      const m = Math.floor(B / 2), r = [];
      for (let x = -10; x <= 10; x++) r.push([m + x, 1]); for (let y = 2; y <= 12; y++) r.push([m + 10, y]);
      for (let x = 9; x >= -10; x--) r.push([m + x, 12]); for (let y = 11; y >= 2; y--) r.push([m - 10, y]);
      r.forEach(([x, y], i) => { const d = (t - i % r.length + r.length * 99) % r.length; z(x, y, d < 9 ? 1 - d / 12 : 0.35); });
      for (let y = 4; y < 10; y++) for (let x = -5; x < 6; x++) z(m + x, y, (x + y + Math.floor(t / 6)) % 3 ? 0.75 : 1);
      for (let x = 0; x < B; x++) if (Math.abs(x - m) > 12) for (const y of [3, 6, 9]) z(x, y, (x * (x > m ? -1 : 1) + t + y * 5) % 11 + 11 & 7 ? 0.25 : 1);
    },
    planner(z, t, B) { // vijf programma's krijgen om de beurt een beurt
      for (let x = 0; x < B; x++) { const wie = Math.floor((x + t / 2) / 4) % 5; for (let r = 0; r < 5; r++) { const s = r === wie ? 1 : 0.22; z(x, r * 3, s); if (r === wie) z(x, r * 3 + 1, s); } }
    },
    programma(z, t, B) { // een ster, streep voor streep
      const m = B / 2, n = 5, punten = [];
      for (let i = 0; i <= n; i++) { const h = -Math.PI / 2 + i * 2 * Math.PI * 2 / 5; punten.push([m + Math.cos(h) * 7.5, 7.2 + Math.sin(h) * 7]); }
      const p = t % 110 / 14;
      for (let i = 0; i < n; i++) lijn(...punten[i], ...punten[i + 1], (x, y, f) => { if (i + f < p) z(x, y, 1); });
      for (let x = 0; x < B; x++) if (Math.abs(x - m) > 10) { const y = Math.floor(kans(Math.floor(x / 9)) * 3); for (const r of [2, 5, 8, 11]) if ((x + r * 5) % 13 > y + 2) z(x, r, 0.35); }
    },
    zoeken(z, t, B) { // steeds de helft weg
      const stappen = Math.ceil(Math.log2(B)), s = Math.min(stappen, Math.floor(t % (stappen * 12 + 30) / 12)), doel = Math.floor(B * (0.2 + 0.6 * kans(Math.floor(t / (stappen * 12 + 30)))));
      let l = 0, r = B - 1;
      for (let i = 0; i < s; i++) { const m = (l + r) >> 1; if (doel > m) l = m + 1; else r = m; }
      for (let x = 0; x < B; x++) for (let y = 1; y < 13; y++) z(x, y, x >= l && x <= r ? 1 : (y === 12 ? 0.35 : 0));
    },
    sorteren(z, t, B) { // staven die op volgorde schuiven
      const fase = t % 170, n = Math.floor(B / 2);
      const h = Array.from({ length: n }, (_, i) => i).sort((a, b) => kans(a + 1) - kans(b + 1));
      const op = Math.min(n, Math.max(0, fase - 15) / 110 * n);
      for (let i = 0; i < op; i++) { let k = i; for (let j = i + 1; j < n; j++) if (h[j] < h[k]) k = j; [h[i], h[k]] = [h[k], h[i]]; }
      h.forEach((v, i) => { const top = 1 + Math.round(v / (n - 1) * 12); for (let y = 0; y < top; y++) z(i * 2, 13 - y, i < op ? 1 : 0.5); });
    },
    kluisjes(z, t, B) { // vallende namen landen in hun eigen vak
      const v = 5, n = Math.floor(B / v), f = t % 200;
      for (let i = 0; i <= n; i++) for (let y = 7; y < 14; y++) z(i * v, y, 0.45);
      for (let k = 0; k < 60; k++) { const vak = Math.floor(kans(k * 3.7) * n), start = k * 3, y = f - start; if (y < 0) continue; let onder = 13; for (let j = 0; j < k; j++) if (Math.floor(kans(j * 3.7) * n) === vak) onder -= 2; if (onder < 6) continue; const yy = Math.min(onder, Math.floor(y / 1.2)); for (let d = 1; d < 4; d++) z(vak * v + d, yy, 1); }
    },
    route(z, t, B) { // een vlek die om een muur heen loopt
      const x0 = Math.floor(B * 0.2), y0 = 7, m = Math.floor(B * 0.5), straal = t % Math.floor(B * 1.1);
      const muur = (x, y) => x === m && y !== 2;
      for (let x = 0; x < B; x++) for (let y = 0; y < HOOG; y++) {
        if (muur(x, y)) { z(x, y, 1); continue; }
        const d = x <= m ? Math.abs(x - x0) + Math.abs(y - y0) : m - x0 + 5 + (x - m) + Math.abs(y - 2);
        if (d <= straal) z(x, y, straal - d < 2 ? 0.95 : 0.35);
      }
      z(x0, y0, 1);
    },
    internet(z, t, B) { // pakketjes over drie lijnen, af en toe valt er een weg
      [2, 6, 10].forEach((r, i) => {
        for (let x = 0; x < B; x++) z(x, r + 1, 0.22);
        for (let k = -1; k < B / 11 + 1; k++) { const nr = k - Math.floor(t * (1 + i * 0.4) / 2 / 11), x = k * 11 + Math.floor(t * (1 + i * 0.4) / 2) % 11, weg = kans(nr * 9 + i) > 0.72 && x > B * (0.3 + 0.4 * kans(nr + i)); if (!weg) for (let d = 0; d < 5; d++) for (let y = 0; y < 3; y++) z(x + d, r + y, 1); }
      });
    },
    database(z, t, B) { // een tabel waarin steeds één regel op slot gaat
      const op = Math.floor(t / 16) % 4;
      for (let r = 0; r < 4; r++) for (let x = 0; x < B; x++) { const kol = x % 10; if (kol === 9) continue; const vol = kol < 3 + Math.floor(kans(r * 17 + Math.floor(x / 10)) * 6); for (let y = 0; y < 2; y++) z(x, 1 + r * 3 + y, r === op ? 1 : vol ? 0.5 : 0.15); }
    },
    grenzen(z, t, B) { // een liggende acht: het rondje dat nooit eindigt
      const m = (B - 1) / 2, br = Math.min(B * 0.42, 22), n = 150;
      for (let i = 0; i < n; i++) { const h = i / n * Math.PI * 2, d = 1 + Math.sin(h) ** 2, x = Math.round(m + br * Math.cos(h) / d), y = Math.round(6.5 + 17 * Math.sin(h) * Math.cos(h) / d), v = (t * 1.3 - i + n * 999) % n; z(x, y, Math.max(0.35, v < 45 ? 1 - v / 60 : 0)); }
    }
  };

  const stil = matchMedia('(prefers-reduced-motion: reduce)');
  let gestopt = stil.matches, actief = null, tik = 40, vorige = 0, lamp = null;

  document.querySelectorAll('.blad').forEach(b => {
    const vak = document.createElement('div'); vak.className = 'wand';
    const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true');
    const k = document.createElement('button'); k.type = 'button'; k.className = 'stil';
    k.addEventListener('click', () => { gestopt = !gestopt; knoppen(); });
    vak.append(c, k); b.querySelector('.kop').append(vak);
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); lamp = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; if (gestopt) requestAnimationFrame(teken); });
    c.addEventListener('pointerleave', () => { lamp = null; });
  });
  const knoppen = () => document.querySelectorAll('.stil').forEach(k => { k.textContent = gestopt ? 'Laat bewegen' : 'Zet stil'; });
  knoppen();

  function maat() {
    if (!actief) return;
    const b = actief.c.parentElement.clientWidth, cel = Math.max(12, Math.min(26, b / 64));
    actief.B = Math.max(26, Math.floor(b / cel)); actief.cel = b / actief.B;
    const dpr = Math.min(2, devicePixelRatio || 1);
    actief.c.style.height = actief.cel * HOOG + 'px';
    actief.c.width = Math.round(b * dpr); actief.c.height = Math.round(actief.cel * HOOG * dpr); actief.dpr = dpr;
    actief.nu = new Float32Array(actief.B * HOOG); actief.doel = new Float32Array(actief.B * HOOG);
    vul(); actief.nu.set(actief.doel); teken();
  }
  function vul() {
    const { B, doel, id } = actief;
    doel.fill(0);
    SCENES[id]((x, y, s) => { if (x >= 0 && x < B && y >= 0 && y < HOOG) { const i = y * B + x; if (s > doel[i]) doel[i] = s; } }, tik, B);
  }
  function teken() {
    if (!actief) return;
    const { c, B, cel, dpr, nu } = actief, g = c.getContext('2d');
    const kleur = getComputedStyle(c).color;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, c.width, c.height); g.fillStyle = kleur;
    for (let y = 0; y < HOOG; y++) for (let x = 0; x < B; x++) {
      let s = nu[y * B + x];
      if (lamp) { const d = Math.hypot(lamp[0] * B - x - 0.5, lamp[1] * HOOG - y - 0.5); if (d < 2.6) s = Math.max(s, 1 - d / 5); }
      g.globalAlpha = 0.2 + 0.8 * s;
      g.beginPath(); g.arc((x + 0.5) * cel, (y + 0.5) * cel, cel * (0.1 + 0.33 * s), 0, 7); g.fill();
    }
  }
  let zichtbaar = true;
  const kijker = new IntersectionObserver(l => { zichtbaar = l[l.length - 1].isIntersecting; });
  function lus(nu) {
    if (actief && !gestopt && zichtbaar && nu - vorige > 33) {
      if (nu - (actief.laatst || 0) > 80) { tik++; vul(); actief.laatst = nu; }
      vorige = nu;
      for (let i = 0; i < actief.nu.length; i++) actief.nu[i] += (actief.doel[i] - actief.nu[i]) * 0.35;
      teken();
    }
    requestAnimationFrame(lus);
  }
  requestAnimationFrame(lus);
  window.addEventListener('blad', e => {
    kijker.disconnect();
    const c = document.querySelector('#' + e.detail + ' .wand canvas');
    actief = { c, id: e.detail }; tik = 40; zichtbaar = true; maat(); kijker.observe(c);
  });
  window.addEventListener('woord', () => { if (actief && actief.id === 'start') { vul(); if (gestopt) { actief.nu.set(actief.doel); teken(); } } });
  let breed = innerWidth;
  window.addEventListener('resize', () => { if (innerWidth !== breed) { breed = innerWidth; maat(); } });
  if (document.fonts) document.fonts.load('600 15px Handjet').then(() => { if (actief) maat(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => teken());
})();
