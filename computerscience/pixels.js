/* Tekenen in pixels. Een vel is een raster van gekleurde vierkantjes; elke tekening op deze site is zo'n vel.
   Kleuren hebben een vaste betekenis: roze is aan, of waar het nu om gaat. */
(function () {
  'use strict';
  const K = {
    ti: '#3a0a21', wit: '#ffffff', creme: '#fff4dc', roze: '#ff4f98', rozediep: '#c92a72', rozelicht: '#ffd3e4', munt: '#8df0cf', muntmid: '#43c79f', muntdiep: '#1f8f70', muntlicht: '#dcfaf0',
    geel: '#ffd84a', oranje: '#ff9a3d', oranjediep: '#dd6f1c', lucht: '#cdeeff', blauw: '#62b6f2', blauwdiep: '#3277c4', groen: '#8bd65c', groendiep: '#55a336',
    g1: '#f3ebf0', g2: '#d6c8d0', g3: '#a48f9b', g4: '#6b5563', hout: '#e2a765', houtdiep: '#b27538', steen: '#f39a7c', steendiep: '#d87355', huid: '#ffd0a4', huiddiep: '#eba877', bruin: '#7a4a2c', paars: '#b79bf2', paarsdiep: '#8463cf'
  };
  const LETTER = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '1000111011101011000110001', N: '10011101101110011001', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '1000110001101011101110001', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110', '?': '110001010000010', '-': '000000111000000', '.': '000000000000010', '+': '000010111010000', _: '000000000000111' };
  const cache = {};
  const rgb = c => cache[c] || (cache[c] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));

  class Vel {
    constructor(b, h, grond) { this.b = b; this.h = h; this.p = new Array(b * h).fill(grond || null); }
    zet(x, y, c) { if (x >= 0 && y >= 0 && x < this.b && y < this.h) this.p[y * this.b + x] = c; return this; }
    pak(x, y) { return x >= 0 && y >= 0 && x < this.b && y < this.h ? this.p[y * this.b + x] : null; }
    r(x, y, b, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) this.zet(x + i, y + j, c); return this; }
    // rechthoek met een rand van één pixel
    k(x, y, b, h, c, rand = K.ti) { return this.r(x, y, b, h, rand).r(x + 1, y + 1, b - 2, h - 2, c); }
    l(x0, y0, x1, y1, c, dik = 1) { const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), dik, dik, c); return this; }
    o(cx, cy, rx, ry, c) { for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) if ((x / (rx + 0.35)) ** 2 + (y / (ry + 0.35)) ** 2 <= 1) this.zet(cx + x, cy + y, c); return this; }
    v(pts, c) { // gevulde veelhoek
      const ys = pts.map(q => q[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
        const s = [];
        pts.forEach(([x0, y0], i) => { const [x1, y1] = pts[(i + 1) % pts.length], m = y + 0.5; if ((y0 <= m) !== (y1 <= m)) s.push(x0 + (m - y0) / (y1 - y0) * (x1 - x0)); });
        s.sort((a, b) => a - b); for (let i = 0; i + 1 < s.length; i += 2) for (let x = Math.round(s[i]); x < Math.round(s[i + 1]); x++) this.zet(x, y, c);
      }
      return this;
    }
    // tekst in pixelletters van vijf hoog; m is de vergroting
    t(x, y, s, c = K.ti, m = 1) { for (const q of String(s)) { const f = LETTER[q], b = f ? f.length / 5 : 2; if (f) [...f].forEach((v, j) => { if (v === '1') this.r(x + j % b * m, y + Math.floor(j / b) * m, m, m, c); }); x += (b + 1) * m; } return this; }
    plak(v, x = 0, y = 0) { v.p.forEach((c, i) => { if (c) this.zet(x + i % v.b, y + Math.floor(i / v.b), c); }); return this; }
    // donkere lijn rondom alles wat op dit vel staat
    rand(c = K.ti) { const uit = this.p.slice(); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.b; x++) if (!this.pak(x, y) && (this.pak(x - 1, y) || this.pak(x + 1, y) || this.pak(x, y - 1) || this.pak(x, y + 1))) uit[y * this.b + x] = c; this.p = uit; return this; }
    // teken iets op een los vel, geef het een rand en leg het hierop
    los(f, c) { const v = new Vel(this.b, this.h); f(v); return this.plak(v.rand(c)); }
    op(canvas, k) {
      const klein = document.createElement('canvas'); klein.width = this.b; klein.height = this.h;
      const g = klein.getContext('2d'), d = g.createImageData(this.b, this.h);
      this.p.forEach((c, i) => { if (c) { const q = rgb(c); d.data.set([q[0], q[1], q[2], 255], i * 4); } });
      g.putImageData(d, 0, 0);
      canvas.width = this.b * k; canvas.height = this.h * k;
      const w = canvas.getContext('2d'); w.imageSmoothingEnabled = false; w.drawImage(klein, 0, 0, canvas.width, canvas.height);
      return canvas;
    }
  }

  /* Genummerd label met vierkante hoeken. Zelfde klassen en werking als Helder.bordje. */
  function bordje({ x, y, n, naam = '', naar, maat, aan, links }) {
    const r = maat * 0.9, b = naam ? window.Helder.wijd(naam, 600) * maat + maat * 1 : 0, l = links ? x - r - b : x - r;
    return `<g class="bordje${aan ? ' aan' : ''}" data-cijfer="${n}">` + (naar ? `<path class="lijntje" d="M${x} ${y}L${naar[0]} ${naar[1]}"/><rect class="stip" x="${naar[0] - 4}" y="${naar[1] - 4}" width="8" height="8"/>` : '') +
      `<rect class="strook" x="${l}" y="${y - r}" width="${2 * r + b}" height="${2 * r}"/>` + (naam ? `<text x="${links ? x - r - maat * 0.45 : x + r + maat * 0.45}" y="${y}" dy=".35em" ${links ? 'text-anchor="end"' : ''} style="font-size:${maat}px;font-weight:600">${naam}</text>` : '') +
      `<rect class="knop" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}"/><text class="nr" x="${x}" y="${y}" dy=".35em" text-anchor="middle" style="font-size:${maat}px">${n}</text></g>`;
  }
  window.Pixel = { Vel, K, bordje };
})();
