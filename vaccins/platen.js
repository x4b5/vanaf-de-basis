/* De zeven platen. Elke plaat is een vierkant van 1000 bij 1000 rond (0, 0) met een achtergrond die ruim doorloopt.
   vast() is wat nooit verandert, los(S) wat van de proefjes afhangt. S is de stand, die staat in proeven.js.
   kind: waar de volgende, kleinere plaat in deze plaat zit. zoom.js vliegt daar naartoe. */
(function () {
  'use strict';
  const T = window.Teken, { C, toeval, g, pad, rond, bobbel, kralen, cirkel, wand, streng, stekel, antistof, virus, vetbol, knipper, ribosoom, f1, reeks } = T, { bordje } = window.Helder;
  const vlak = k => `<rect x="-2400" y="-2400" width="4800" height="4800" fill="${k}"/>`;
  const mix = (a, b, t) => a + (b - a) * t, klem = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), glad = t => t * t * (3 - 2 * t);
  const deel = (t, a, b) => glad(klem((t - a) / (b - a)));
  const plekken = (zaad, n, f) => { const r = toeval(zaad); return Array.from({ length: n }, () => f(r)); };
  const label = (x, y, tekst, links) => `<text class="naam" x="${x}" y="${y}"${links ? ' text-anchor="end"' : ''}>${tekst}</text>`;
  const lijntje = (a, b, c, d) => `<path class="wijs" d="M${a} ${b}L${c} ${d}"/><circle cx="${c}" cy="${d}" r="6" fill="${C.inkt}"/>`;

  /* ---- het land: vierhonderd mensen ---- */
  const MENSEN = plekken(77, 400, r => [r(), r(), r()]).map(([a, b, c], i) => ({ x: (i % 20 - 9.5) * 49 + (a - 0.5) * 16, y: (Math.floor(i / 20) - 9.5) * 49 + (b - 0.5) * 16, s: 0.86 + c * 0.24 }));
  const land = {
    maat: 'een heel dorp', kind: { mens: [MENSEN[210].x, MENSEN[210].y - 4] },
    vast: () => vlak('#d5efb9') + pad('M-2400 -640C-900 -560 -700 -760 0 -640S1200 -700 2400 -560', 'none', '#a7dcf2', 90) + pad('M-2400 660C-900 720 -500 600 0 680S1500 620 2400 700', 'none', '#f7e3a6', 70),
    los: S => MENSEN.map((m, i) => {
      const s = S.dorp[i] || 'vrij', [lijf, lijn] = { vrij: ['#ffffff', '#8a6b7c'], prik: [C.anti, C.antiD], ziek: [C.stekel, C.stekelD], beter: ['#f8b3bd', C.stekelD] }[s];
      return `<g transform="translate(${f1(m.x)} ${f1(m.y)}) scale(${m.s.toFixed(2)})"><path d="M-13 21v-14q0 -10 13 -10t13 10v14Z" fill="${lijf}" stroke="${lijn}" stroke-width="3" stroke-linejoin="round"/><circle cy="-13" r="9" fill="${C.huid}" stroke="${lijn}" stroke-width="3"/>${s === 'ziek' ? `<path d="M-4 9l8 8m0 -8l-8 8" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>` : s === 'prik' ? '<path d="M-5 12l4 4l7 -8" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</g>`;
    }).join('')
  };

  /* ---- de mens ---- */
  const LONG = plekken(5, 64, r => { const h = r() * 2 * Math.PI, a = Math.sqrt(r()), k = r() < 0.5 ? -1 : 1; return [k * (88 + Math.cos(h) * a * 42), 40 + Math.sin(h) * a * 100]; });
  const BLOED = plekken(9, 46, r => { const k = r(); return k < 0.55 ? [(r() - 0.5) * 330, 210 + r() * 270] : k < 0.8 ? [(r() < 0.5 ? -1 : 1) * (262 + r() * 40), 20 + r() * 400] : [(r() - 0.5) * 340, -80 + r() * 60]; });
  const mens = {
    maat: '1 meter', kind: { arm: [272, 70], klier: [-176, 34] },
    vast: () => vlak('#ffe7d3') + pad('M-42 -210V-190C-60 -150 -200 -140 -250 -100C-300 -60 -310 60 -320 180L-350 900H350L320 180C310 60 300 -60 250 -100C200 -140 60 -150 42 -190V-210Z', C.huid, C.huidD, 7) + pad('M-195 70L-186 900M195 70L186 900', 'none', C.huidD, 6) +
      pad('M-104 -330C-150 -520 150 -520 104 -330L90 -260H-90Z', '#7a4a3a', '#4c2a20', 6) + pad('M-92 -352C-92 -440 92 -440 92 -352C92 -270 50 -222 0 -222S-92 -270 -92 -352Z', C.huid, C.huidD, 6) + pad('M-94 -350C-80 -430 -20 -420 20 -424C60 -426 88 -400 94 -350C110 -470 40 -484 0 -484S-108 -470 -94 -350Z', '#7a4a3a', '#4c2a20', 5) +
      pad('M0 -205V-70M0 -80L-60 -40M0 -80L60 -40', 'none', '#d9768a', 20) + [-1, 1].map(k => `<path d="M${k * 32} -52C${k * 60} -100 ${k * 150} -20 ${k * 150} 110C${k * 150} 170 ${k * 60} 150 ${k * 42} 120Z" fill="#ffb7c0" stroke="#c4566b" stroke-width="6" stroke-linejoin="round"/>`).join('') +
      pad('M-250 -20C-215 -10 -200 10 -176 34C-150 -60 -70 -120 -52 -170M250 -20C215 -10 200 10 176 34C150 -60 70 -120 52 -170', 'none', '#63b54a', 5).replace('/>', ' stroke-dasharray="2 13"/>') + [[-176, 34], [176, 34], [-196, 62], [196, 62], [-54, -176], [54, -176]].map(([x, y]) => bobbel(x, y, 13, 6, C.groen, C.groenD, 4)).join('') +
      pad('M8 60C-14 20 24 6 34 32C52 10 86 30 66 66C56 90 40 104 30 112C20 96 14 80 8 60Z', '#e2405a', '#8f1129', 6),
    los: S => {
      const v = S.ziek, koorts = S.station === 'koorts' ? (S.klacht === 'koorts' ? 1 : 0) : klem((v - 0.3) * 2.2);
      const mond = koorts > 0.25 || (S.station === 'koorts' && S.klacht) ? 'M-24 -268Q0 -286 24 -268' : 'M-26 -278Q0 -252 26 -278';
      let s = (koorts ? `<g opacity="${f1(koorts)}">${rond(-50, -300, 22, '#ff8a7a')}${rond(50, -300, 22, '#ff8a7a')}${pad('M112 -250L168 -196', 'none', C.inkt, 24)}${pad('M112 -250L168 -196', 'none', '#fff', 15)}${pad('M112 -250L150 -213', 'none', C.stekel, 7)}</g>` : '') + rond(-34, -338, 8, C.inkt) + rond(34, -338, 8, C.inkt) + pad(mond, 'none', C.inkt, 7);
      if (S.station === 'koorts') {
        const P = { moe: [0, -350, 150], koorts: [0, -350, 150], hart: [40, 58, 92], allergie: [0, -200, 80] }[S.klacht];
        return s + `<g>${pad('M262 74h22', 'none', C.stekelD, 26)}${pad('M262 74h22', 'none', '#ffe3c2', 18)}</g>` + (P ? `<circle cx="${P[0]}" cy="${P[1]}" r="${P[2]}" fill="none" stroke="${C.inkt}" stroke-width="8" stroke-dasharray="4 16" stroke-linecap="round"/>` : '');
      }
      if (S.station === 'te-laat') {
        const w = Math.round(v * LONG.length), a = Math.round(S.anti * BLOED.length);
        s += LONG.slice(0, Math.max(w, S.dag < 1 ? 2 : 0)).map(([x, y], i) => g(virus(0.24, 7), x, y, 1, i * 40)).join('') + BLOED.slice(0, a).map(([x, y], i) => g(antistof(0.5), x, y, 1, i * 67)).join('') + LONG.slice(0, Math.round(S.anti * 16)).map(([x, y], i) => g(antistof(0.42), x + 14, y - 10, 1, i * 51)).join('');
      }
      return s;
    }
  };

  /* ---- de arm, overlangs doorgesneden ---- */
  const DRUP = [[0, 0], ...[0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * 1.047 + 0.4) * 88, Math.sin(i * 1.047 + 0.4) * 88])].map(([x, y], i) => [-126 + x, y, i * 57]);
  const arm = {
    maat: '10 centimeter', kind: { cel: [-296, 150] },
    vast: () => vlak('#ffe7d3') + `<rect x="-2400" y="-2400" width="2700" height="4800" fill="#e8717f"/>` + reeks(15, i => pad(`M${-1080 + i * 90} -2400C${-1050 + i * 90} -400 ${-1110 + i * 90} 300 ${-1080 + i * 90} 2400`, 'none', i % 3 ? '#cf5266' : '#f491a0', i % 3 ? 7 : 16)) +
      `<rect x="-2400" y="-2400" width="1960" height="4800" fill="#fff4da" stroke="#c9ad78" stroke-width="10"/>` + plekken(3, 70, r => bobbel(-900 + r() * 420, -800 + r() * 1600, 12 + r() * 16, 6, '#f3dcab', '#d7bd84', 4)).join('') +
      `<rect x="120" y="-2400" width="150" height="4800" fill="#ffe08a"/>` + reeks(44, i => bobbel(160 + (i % 2) * 70, -1000 + i * 46, 38, 9, C.vet, '#c98e10', 4)) + `<rect x="270" y="-2400" width="62" height="4800" fill="#ffc6a0"/>` + kralen('M330 -2400V2400', C.huid, C.huidD, 34, 30) + kralen('M284 -2400V2400', '#ffb58a', C.huidD, 18, 22, 5) +
      label(-470, -400, 'bot', 1) + label(-180, -400, 'spier') + label(144, -400, 'vet') + label(352, -400, 'huid'),
    los: S => {
      const k = { zwak: '#cfe3f2', dood: '#dfe3e8', stuk: '#ffd4da', mrna: '#e0d5ff' }[S.soort], leeg = S.vol;
      const wat = { zwak: () => virus(0.42, 6), dood: () => virus(0.42, 8) + pad('M-17 -17L17 17M17 -17L-17 17', 'none', C.inkt, 9), stuk: () => stekel(0.9), mrna: () => vetbol(0.62) }[S.soort];
      return `<ellipse cx="-120" cy="0" rx="${f1(150 * leeg)}" ry="${f1(150 * leeg)}" fill="${k}" opacity=".93"/>` + pad('M-150 -7L420 -12V12L-128 9Z', '#dfe8ee', '#5f7486', 4) + `<rect x="420" y="-30" width="50" height="60" fill="#9fb3c0" stroke="#5f7486" stroke-width="5"/><rect x="470" y="-74" width="900" height="148" rx="12" fill="#fff" stroke="#5f7486" stroke-width="7"/><rect x="${f1(474)}" y="-70" width="${f1(300 - 270 * leeg)}" height="140" fill="${k}"/><rect x="${f1(772 - 270 * leeg)}" y="-70" width="34" height="140" fill="#5f7486"/>` + reeks(6, i => pad(`M${520 + i * 50} -74v28`, 'none', '#5f7486', 5)) +
        (leeg > 0.3 ? DRUP.map(([x, y, h]) => g(wat(), -120 + (x + 120) * leeg, y * leeg, leeg, S.soort === 'stuk' ? h : h / 9)).join('') : '');
    }
  };

  /* ---- de cel ---- */
  const CEL = [50, 60, 395], KERN = [190, -10, 150], op = (h, r = CEL[2]) => [CEL[0] + Math.cos(h) * r, CEL[1] + Math.sin(h) * r];
  const BINNEN = [[-150, 70], [-90, 210], [60, 270], [-190, 160], [40, 180], [180, 250], [-20, 330], [-60, 120], [-240, 40], [290, 210]];
  const cel = {
    maat: '0,03 millimeter', kind: { bolletje: [-392, -392], letters: [-40, 250] },
    vast: () => vlak('#ffd3c9') + plekken(41, 46, r => { const x = (r() - 0.5) * 2600, y = (r() - 0.5) * 2000; return Math.hypot(x - 50, y - 60) < 480 ? '' : bobbel(x, y, 12 + r() * 20, 7, r() < 0.5 ? '#ffc0b6' : '#ffb6bf', '#f29c99', 3); }).join('') +
      rond(50, 60, 395, C.cel) + plekken(12, 90, r => { const h = r() * 6.28, a = Math.sqrt(r()) * 355; return bobbel(50 + Math.cos(h) * a, 60 + Math.sin(h) * a, 5 + r() * 10, 6, r() < 0.5 ? '#ffd9c4' : '#ffcfd4', '#f3b9a6', 2.5); }).join('') +
      [[-210, -60, -30], [250, 300, 20], [-150, 290, 40]].map(([x, y, h]) => g(pad('M-58 0C-58 -40 58 -40 58 0S-58 40 -58 0Z', '#ffb06b', '#b5611c', 5) + pad('M-40 -6V8M-20 -18V10M0 -10V20M20 -20V10M40 -8V8', 'none', '#b5611c', 5), x, y, 1, h)).join('') +
      bobbel(...KERN.slice(0, 2), KERN[2], 26, '#c5d3fb', C.kernD, 7) + kralen('M110 -80C150 -10 190 -110 230 -50S290 40 220 60S120 20 130 80', C.kern, C.kernD, 13, 12) + kralen('M100 -10C140 40 160 -40 200 0S270 100 180 110', '#a4b9f7', C.kernD, 13, 12) +
      [[-60, 190], [20, 250], [-40, 250], [100, 210], [-200, 210], [150, 330]].map(([x, y]) => g(ribosoom(0.9), x, y)).join('') + wand(...CEL, 19, '#ffb59a', '#c56a4d'),
    los: S => {
      let s = '';
      const t = S.vlucht, naam = S.cel;
      if (S.station === 'de-cel') {
        if (naam === 'los') {
          const p = deel(t, 0, 0.35), k = deel(t, 0.4, 1);
          s += [[-400, -250], [-300, -340], [-330, -230]].map(([x, y], i) => g(streng(1.05, k ? 1 + k * 2.2 : 1), x - 60 * (1 - p), y - 80 * (1 - p), 1, i * 40)).join('') + [[-440, -330, 30], [-250, -390, 140], [-400, -160, -40]].map(([x, y, h]) => g(knipper(1.25, 38 * Math.abs(Math.cos(t * 22))), x, y, 1, h)).join('');
        } else {
          const p = deel(t, 0, 0.4), q = deel(t, 0.4, 0.62), u = deel(t, 0.62, 1), x = mix(mix(-430, -262, p), -170, q), y = mix(mix(-400, -252, p), -150, q);
          if (naam === 'vet') s += (q > 0 && u < 1 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="92" fill="#ffe1d3" stroke="#c56a4d" stroke-width="9" stroke-dasharray="0 14" stroke-linecap="round" opacity="${f1(q * (1 - u))}"/>` : '') + (u < 1 ? `<g opacity="${(1 - u).toFixed(2)}">${g(vetbol(1.25), x, y)}</g>` : '') + (u > 0 ? BINNEN.slice(0, 5).map(([a, b], i) => g(streng(0.8), mix(x, a, u), mix(y, b, u), 1, i * 50)).join('') : '');
          if (naam === 'kern') { const heen = Math.sin(Math.min(1, t) * Math.PI); s += BINNEN.slice(1, 5).map(([a, b], i) => g(streng(0.8), a, b, 1, (i + 1) * 50)).join('') + g(streng(0.9), mix(-150, -22, heen), mix(70, -10, heen), 1, 20) + (heen > 0.9 ? pad('M20 -60v100M36 -44v66', 'none', C.stekelD, 9) : ''); }
        }
      } else {
        const m = S.station === 'stekels' ? S.mrna : 1, n = { stekels: S.stekels, bolletje: 0, letters: 0 }[S.station] ?? 1;
        s += BINNEN.slice(0, Math.round(m * BINNEN.length)).map(([a, b], i) => g(streng(0.8), a, b, 1, i * 50)).join('') + reeks(Math.round(n * 30), i => { const h = (i * 11 % 30) / 30 * 2 * Math.PI, [x, y] = op(h, 412); return g(stekel(1.05), x, y, 1, h * 180 / Math.PI + 90); });
      }
      return s;
    }
  };

  /* ---- het vetbolletje, opengesneden ---- */
  const KOKER = plekken(31, 90, r => { const h = r() * 6.28, a = Math.sqrt(r()) * 300; return [Math.cos(h) * a, Math.sin(h) * a]; });
  const SLINGER = ['M-240 -60C-180 -190 -120 -20 -60 -120S60 -220 90 -110S200 -60 240 -130', 'M-230 70C-160 -20 -100 130 -30 40S90 -30 130 60S230 10 250 60', 'M-170 200C-120 110 -60 240 10 160S110 220 190 150'];
  const DELEN = [['recept', 'Het recept (mRNA)', [60, -160], [250, -470], 0], ['grijp', 'Vet dat het recept vastpakt', [-196, 20], [-440, 330], 0], ['wand', 'Vet voor de wand', [-279, -279], [-440, -430], 0], ['vul', 'Cholesterol', [350, 160], [440, 330], 1], ['haar', 'Vet met haartjes', [40, 455], [-60, 505], 0]];
  const bolletje = {
    maat: '0,0001 millimeter',
    vast: () => vlak('#ffeecb') + plekken(17, 60, r => { const x = (r() - 0.5) * 2600, y = (r() - 0.5) * 2000; return Math.hypot(x, y) < 520 ? '' : bobbel(x, y, 10 + r() * 16, 6, '#ffe3ad', '#efc977', 3); }).join('') +
      reeks(36, i => `<g transform="rotate(${i * 10})"><path d="M0 -424q14 -16 0 -30t4 -32" fill="none" stroke="#7fa7a0" stroke-width="7" stroke-linecap="round"/></g>`) + rond(0, 0, 400, '#fff7e0') + KOKER.map(([x, y], i) => bobbel(x, y, 17, 6, i % 4 ? '#ffb070' : '#ffc795', '#c46a1d', 4)).join(''),
    los: S => {
      const kl = S.station === 'straks' ? { griep: [['#2f8fd6', '#0f4470']], samen: [['#2f8fd6', '#0f4470'], [C.recept, C.receptD]], kanker: [['#e0529a', '#7a1a4d'], ['#8f6be8', '#43238f'], ['#38a86b', '#14552f']] }[S.recept] : [[C.recept, C.receptD]];
      let s = SLINGER.map((d, i) => kralen(d, ...kl[i % kl.length], 30, 25, 11)).join('') + wand(0, 0, 378, 34, C.vet, C.vetD) + reeks(18, i => { const h = (i + 0.4) / 18 * 2 * Math.PI; return g(pad('M-13 -9L0 -17L13 -9V8L0 16L-13 8Z', '#fff', '#8a6b3a', 5), Math.cos(h) * 378, Math.sin(h) * 378, 1, i * 20); });
      if (S.station === 'bolletje') s += `<g class="cijfers">` + DELEN.map(([id, naam, naar, bij, links], i) => bordje({ x: bij[0], y: bij[1], n: i + 1, naam: '', naar, maat: S.letter, aan: S.deel === i, links })).join('') + '</g>';
      return s;
    }
  };

  /* ---- het ribosoom leest letters ---- */
  const LETTER = { A: ['#ffd45c', '#8a5b00'], U: ['#b79bff', '#43238f'], G: ['#7fdcc8', '#075a51'], C: ['#ff9fb0', '#8f1129'] };
  const BOUW = ['#ee3f55', '#ff9a5c', '#ffc93c', '#8fd06a', '#12b3a0', '#7d9cf0', '#b07be8', '#f59bb8', '#d9b38c', '#9fb3c0'];
  const letters = {
    maat: '0,00003 millimeter',
    vast: () => vlak('#e9e3fb') + plekken(51, 60, r => bobbel((r() - 0.5) * 2600, (r() - 0.5) * 2000, 12 + r() * 24, 7, r() < 0.5 ? '#ddd4f7' : '#f3dff0', '#cbbdec', 3)).join('') + bobbel(0, -130, 285, 17, '#c3cef0', '#5b6aa3', 8, 0.82) + plekken(8, 26, r => bobbel((r() - 0.5) * 400, -140 + (r() - 0.5) * 300, 16 + r() * 18, 6, '#d3dbf6', '#93a2d3', 4)).join('') + pad('M-46 40C-40 -120 -30 -240 -12 -420H46C30 -240 40 -120 46 40Z', '#8493c9', 'none', 0) + bobbel(0, 300, 235, 15, '#d9e0f7', '#5b6aa3', 8, 0.5),
    los: S => {
      const n = S.rna.length, keten = S.keten, stap = 58;
      const plek = i => { const k = keten.length - 1 - i, y = 10 - k * stap; if (y > -400) return [Math.sin(k * 1.2) * 10, y]; const m = k - 7, rij = Math.floor(m / 5), kol = m % 5; return [(rij % 2 ? 4 - kol : kol) * 60 + 50, -425 + rij * 56]; };
      let s = '';
      if (keten.length) s += pad('M' + keten.map((_, i) => plek(i).map(f1).join(' ')).join('L'), 'none', C.inkt, 9);
      s += keten.map((b, i) => { const [x, y] = plek(i); return `${rond(x, y, 25, b.k, C.inkt, 5)}<text class="bouw" x="${f1(x)}" y="${f1(y)}" dy=".35em" text-anchor="middle">${b.kort}</text>`; }).join('');
      s += `<g class="strook" style="transform:translateX(${-(S.lees * 3 + 1) * 100}px)">` + pad(`M-60 196H${n * 100 - 40}`, 'none', C.receptD, 30) + S.rna.map((l, i) => {
        const [k, d] = LETTER[l], nu = Math.floor(i / 3) === S.lees && !S.klaar;
        return `<g class="letter" data-letter="${i}" role="button" tabindex="${Math.abs(Math.floor(i / 3) - S.lees) < 2 ? 0 : -1}" aria-label="Letter ${i + 1}: ${l}. Klik om te veranderen."><rect x="${i * 100 - 46}" y="${nu ? 98 : 112}" width="92" height="122" rx="16" fill="${k}" stroke="${nu ? C.inkt : d}" stroke-width="${nu ? 9 : 5}"/><text x="${i * 100}" y="${nu ? 160 : 174}" dy=".35em" text-anchor="middle">${l}</text>${l === 'U' && S.vermomd ? pad(`M${i * 100 - 30} ${nu ? 104 : 118}h60M${i * 100 - 20} ${nu ? 100 : 114}v-22h40v22`, C.receptD, C.receptD, 7) : ''}${S.rna[i] !== S.echt[i] ? rond(i * 100 + 36, nu ? 104 : 118, 13, C.stekel, '#fff', 4) : ''}</g>`;
      }).join('') + '</g>';
      const al = !S.vermomd;
      return s + g(bobbel(0, 0, 62, 9, al ? C.stekel : '#c9d2dc', al ? C.stekelD : '#6b7b8a', 7) + `<text class="bouw" text-anchor="middle" dy=".35em" style="font-size:64px;fill:${al ? '#fff' : '#42556b'}">${al ? '!' : 'z'}</text>` + (al ? reeks(8, i => `<g transform="rotate(${i * 45})">${pad('M0 -84v-26', 'none', C.stekelD, 9)}</g>`) : ''), -390, -330);
    }
  };

  /* ---- de lymfeklier: elke cel past op één vorm ---- */
  const VORM = { punt: 'M-20 -24L0 8L20 -24Z', blok: 'M-17 -24V4H17V-24Z', bol: 'M-20 -24A20 24 0 0 0 20 -24Z', trap: 'M-22 -24V-10H-2V6H20V-24Z', gaffel: 'M-23 -24L-13 6L0 -18L13 6L23 -24Z', schuin: 'M-20 -24L-14 8L20 -24Z' };
  const SOORT = ['blok', 'bol', 'trap', 'gaffel', 'schuin'];
  const VAKJES = [];
  for (let r = 0; r < 6; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) VAKJES.push([(k - (r % 2 ? 2 : 2.5)) * 148, -330 + r * 132]);
  const RAAK = 19, r7 = toeval(88), KLIERCEL = VAKJES.map((_, i) => i === RAAK ? 'punt' : SOORT[Math.floor(r7() * SOORT.length)]);
  const bcel = (soort, vul, lijn, ster) => bobbel(0, 14, 48, 12, vul, lijn, 5) + rond(0, 24, 20, '#cfe0f2', '#7d9cc0', 3) + `<path d="M-34 -54H34V-12Q34 2 20 2H-20Q-34 2 -34 -12Z" fill="${C.anti}" stroke="${C.antiD}" stroke-width="5" stroke-linejoin="round"/><path transform="translate(0 -30)" d="${VORM[soort]}" fill="#fff" stroke="${C.antiD}" stroke-width="4" stroke-linejoin="round"/>` + (ster ? `<path d="M0 8l5 10l11 1l-8 8l2 11l-10 -5l-10 5l2 -11l-8 -8l11 -1Z" fill="#ffd23f" stroke="${C.inkt}" stroke-width="3" stroke-linejoin="round"/>` : '');
  const klier = {
    maat: '1 centimeter',
    vast: () => vlak('#ffe7d3') + pad('M-2400 -60C-1200 -100 -800 40 -470 0M2400 100C1200 60 800 -60 470 20', 'none', '#63b54a', 74) + pad('M-2400 -60C-1200 -100 -800 40 -470 0M2400 100C1200 60 800 -60 470 20', 'none', '#cdeab8', 50) + bobbel(0, 0, 500, 24, '#dff3cf', C.groenD, 11, 0.93),
    los: S => {
      const f = S.klier;
      if (f === 'zoek') return VAKJES.map(([x, y], i) => `<g class="bcel${S.mis.includes(i) ? ' mis' : ''}" data-cel="${i}" role="button" tabindex="0" aria-label="Cel ${i + 1}, bakje met vorm ${KLIERCEL[i]}">${g(bcel(KLIERCEL[i], S.mis.includes(i) ? '#e4e4e0' : '#ffffff', S.mis.includes(i) ? '#a5a59c' : C.groenD), x, y)}</g>`).join('');
      const n = Math.min(VAKJES.length, S.aantal), volg = VAKJES.map((p, i) => [Math.hypot(p[0] - VAKJES[RAAK][0], p[1] - VAKJES[RAAK][1]), i]).sort((a, b) => a[0] - b[0]).slice(0, n).map(p => p[1]);
      let s = volg.map((i, j) => { const geheugen = j % 4 === 1; return g(bcel('punt', S.af && geheugen ? '#ffe9a3' : S.af ? '#a8e6dd' : '#ffffff', S.af && geheugen ? C.vetD : C.antiD, S.af && geheugen), VAKJES[i][0], VAKJES[i][1]); }).join('');
      if (S.af) s += plekken(66, 40, r => g(antistof(0.7), (r() - 0.5) * 820, (r() - 0.5) * 700, 1, r() * 360)).join('');
      return s;
    }
  };

  window.Platen = { land, mens, arm, cel, bolletje, letters, klier, DELEN, LETTER, BOUW, VORM, KLIERCEL, RAAK };
})();
