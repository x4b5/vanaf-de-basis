/* Hoe Ableton Live in elkaar zit: het venster met acht genummerde delen, en één spoor waarin je de apparaten zelf aan en uit zet. */
(function () {
  'use strict';
  const K = window.Klank, B = window.Band, { $, INKT, doek, svg, golf, keuze, teken, loop } = window.Teken, { bordje } = window.Helder;

  /* ---- het venster ---- */
  const DELEN = [
    ['Bedieningsbalk', 'Start, stop en opnemen, plus alles wat voor het hele nummer geldt: het tempo, de maatsoort en de metronoom.'],
    ['Browser', 'Het magazijn. Hier zoek je instrumenten, effecten en samples (korte stukjes opgenomen geluid), en sleep je ze naar een spoor.'],
    ['Sporen', 'Eén spoor per instrument. Een audiospoor bevat opgenomen geluid, een MIDI-spoor bevat noten. In het raster staan sporen naast elkaar, op de tijdlijn onder elkaar. Het zijn dezelfde sporen.'],
    ['Clips', 'Een clip is een stukje muziek: een opname, of een rijtje noten. Per spoor klinkt er altijd maar één clip tegelijk.'],
    ['Mixer', 'Elk spoor heeft een strook met volume, links en rechts, solo en uit. In het raster staat die onder het spoor, op de tijdlijn ernaast. Hij werkt als de mengtafel uit het onderdeel Mixen.'],
    ['Returns', 'Sporen zonder clips, met alleen een effect. Elk gewoon spoor kan er een beetje geluid heen sturen. Zo delen alle instrumenten één galm, en klinken ze alsof ze in dezelfde ruimte staan.'],
    ['Main', 'Hier komen alle sporen samen. Wat je op dit spoor zet, werkt op het hele nummer. Hier zet je dus de effecten voor het masteren.'],
    ['Apparaten', 'Wat er op het gekozen spoor gebeurt, van links naar rechts. Zie je hier niets bekends, dan heb je waarschijnlijk een ander spoor aangeklikt. Met Shift en Tab wissel je op deze plek tussen de apparaten en de inhoud van de clip.'],
  ];
  let deel = 4, zicht = 'raster';
  const KL = ['#ff8a3d', '#8bb0ff', '#ff9dbd'], NAAM = ['Drums', 'Bas', 'Zang'];
  function venster() {
    const el = $('p-live'), H = 520, b = svg(el, H), klein = b < 640, r = (x, y, w, h, vul, rx = 4, lijn = 'none', dik = 0) => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${h}" rx="${rx}" fill="${vul}" stroke="${lijn}" stroke-width="${dik}"/>`, t = (x, y, s, o = '') => `<text x="${x}" y="${y}" style="font-size:${klein ? 14 : 15}px" ${o}>${s}</text>`;
    const bx = klein ? 74 : 200, x0 = bx + 10, mw = klein ? 48 : 92, rw = klein ? 48 : 92, rx = b - 8 - mw - 6 - rw, tw = (rx - 6 - x0) / 3, y0 = 98, onder = 384;
    let s = r(0, 0, b, H, '#b9bdd9', 10) + r(8, 8, b - 16, 44, '#f6f6fc') + r(8, 58, bx - 8, onder - 64, '#f6f6fc') + r(8, onder, b - 16, H - onder - 8, '#f6f6fc');
    // bedieningsbalk
    s += r(18, 16, klein ? 58 : 74, 28, '#fff', 4, '#8f94b8', 1.5) + t(klein ? 47 : 55, 35, '100', 'text-anchor="middle"'); const px = klein ? 100 : 190;
    s += `<path d="M${px} 18v24l20-12z" fill="#35c759"/>` + r(px + 34, 20, 20, 20, INKT, 2) + `<circle cx="${px + 82}" cy="30" r="11" fill="#e5342b"/>`; if (!klein) s += t(px + 118, 35, '4 / 4') + [0, 1].map(i => `<circle cx="${px + 184 + i * 20}" cy="30" r="7" fill="${i ? '#d5d8ea' : INKT}"/>`).join('');
    // browser
    (klein ? ['Drum', 'Bas', 'Synth', 'Galm', 'Echo'] : ['Drums', 'Bas', 'Synthesizers', 'Galm', 'Echo', 'Samples']).forEach((n, i) => { s += (i === 1 ? r(12, 72 + i * 32, bx - 16, 28, '#dfe3f5') : '') + t(20, 91 + i * 32, n); });
    // sporen
    if (zicht === 'raster') {
      for (let i = 0; i < 3; i++) { const x = x0 + i * tw; s += r(x, y0, tw - 5, onder - y0 - 6, '#f6f6fc') + r(x, y0, tw - 5, 26, KL[i], 4) + t(x + 7, y0 + 18, NAAM[i], 'font-weight="600"');
        for (let k = 0; k < 4; k++) { const vol = [[0, 1, 2], [1, 2], [1, 3]][i].includes(k); s += r(x + 5, y0 + 34 + k * 29, tw - 15, 25, vol ? KL[i] : '#dfe1ef', 3) + (vol ? `<path d="M${x + 12} ${y0 + 40 + k * 29}v13l10-6.5z" fill="${INKT}"/>` : r(x + 13, y0 + 43 + k * 29, 7, 7, '#8f94b8', 0)); } }
      [[rx, rw, klein ? 'Galm' : 'A Galm', '#cfd3e6'], [rx + rw + 6, mw, 'Main', '#cfd3e6']].forEach(([x, w, n, k]) => { s += r(x, y0, w, onder - y0 - 6, '#f6f6fc') + r(x, y0, w, 26, k) + t(x + 6, y0 + 18, n, 'font-weight="600"'); });
      const fy = y0 + 160, fh = 108, schuif = (x, k, v) => r(x - 2.5, fy, 5, fh, INKT, 2) + r(x - 15, fy + fh * v, 30, 16, k, 3, INKT, 2), lamp = (x, v) => Array.from({ length: 8 }, (_, i) => r(x, fy + i * 13.5, 9, 10, 8 - i <= v ? (i < 1 ? '#ffcf33' : '#35c759') : '#d5d8ea', 1)).join('');
      for (let i = 0; i < 3; i++) { const x = x0 + i * tw + (tw - 5) / 2; s += schuif(x + 8, KL[i], [0.2, 0.3, 0.12][i]) + lamp(x - 22, [6, 5, 7][i]); } s += schuif(rx + rw / 2 + 8, '#fff', 0.4) + lamp(rx + rw / 2 - 22, 3) + schuif(rx + rw + 6 + mw / 2 + 8, '#fff', 0.2) + lamp(rx + rw + 6 + mw / 2 - 22, 7);
    } else {
      const kx = rx, rij = 47, n5 = [...NAAM, klein ? 'Galm' : 'A Galm', 'Main']; s += r(x0, y0, b - 8 - x0, onder - y0 - 6, '#fff');
      for (let i = 0; i <= 8; i++) s += r(x0 + (kx - 8 - x0) * i / 8, y0, 1.5, 5 * rij + 26, '#dfe1ef', 0) + (i % 2 || (klein && i % 4) || i === 8 ? '' : t(x0 + (kx - 8 - x0) * i / 8 + 4, y0 + 17, i * 4 + 1));
      n5.forEach((n, i) => { const y = y0 + 26 + i * rij; s += r(kx, y + 2, b - 14 - kx, rij - 4, KL[i] || '#cfd3e6') + t(kx + 7, y + 20, n, 'font-weight="600"') + r(kx + 7, y + 30, b - 30 - kx, 4, INKT, 2) + r(kx + (b - 30 - kx) * [0.7, 0.55, 0.75, 0.4, 0.7][i], y + 25, 8, 14, '#fff', 2, INKT, 1.5); const br = (kx - 8 - x0) / 8;
        [[[0, 2], [2, 4], [6, 2]], [[1, 3], [4, 4]], [[2, 2], [5, 3]], [], []][i].forEach(([a, d]) => { s += r(x0 + a * br + 1, y + 4, d * br - 3, rij - 8, KL[i], 4, INKT, 1.5); if (i < 2) for (let q = 0; q < d * 4 && 6 + (q + 1) * br / 4 < d * br; q++) s += r(x0 + a * br + 6 + q * br / 4, y + 14 + ((q * 7) % 4) * 5, Math.max(3, br / 6), 4, INKT, 1); else for (let q = 0; q < d * 6 && 9 + q * br / 6 < d * br - 3; q++) { const h = 5 + ((q * 11) % 7) * 3; s += r(x0 + a * br + 5 + q * br / 6, y + rij / 2 - h / 2, 2.5, h, INKT, 1); } }); });
      s += r(x0 + (kx - 8 - x0) * 0.44, y0, 3, 5 * rij + 26, '#e5342b', 0);
    }
    // apparaten
    const rijtje = klein ? ['Arp', 'Synth', 'Filter'] : ['Arpeggiator', 'Synthesizer', 'Filter', 'Echo'], aw = Math.min(180, (b - (klein ? 74 : 230)) / rijtje.length);
    rijtje.forEach((n, i) => { const x = 18 + i * aw; s += r(x, onder + 12, aw - 12, 96, '#fff', 5, '#8f94b8', 1.5) + r(x, onder + 12, aw - 12, 26, ['#c9f2cf', '#ffe9a6', '#d9e4ff', '#d9e4ff'][i], 5) + t(x + 8, onder + 30, n, 'font-weight="600"') + [0, 1, 2].slice(0, klein ? 2 : 3).map(k => `<circle cx="${x + 24 + k * 38}" cy="${onder + 72}" r="13" fill="#e4e6f6" stroke="${INKT}" stroke-width="2"/><path d="M${x + 24 + k * 38} ${onder + 72}l${[7, -8, 2][k]} -9" stroke="${INKT}" stroke-width="2.5"/>`).join('') + (i ? `<path d="M${x - 10} ${onder + 60}h7" stroke="${INKT}" stroke-width="3"/>` : ''); });
    // wat gekozen is krijgt een gele rand, met de rest van het venster erachter
    const ras = zicht === 'raster', clipKant = ras ? [x0, y0 + 30, rx - 9 - x0, 120] : [x0, y0 + 24, rx - 8 - x0, 143], VAK = [[8, 8, b - 16, 44], [8, 58, bx - 8, onder - 64], ras ? [x0, y0, rx - 9 - x0, onder - y0 - 6] : [x0, y0 + 26, b - 14 - x0, 141], clipKant, ras ? [x0, y0 + 152, b - 8 - x0, onder - y0 - 158] : [rx, y0 + 26, b - 14 - rx, 235], ras ? [rx, y0, rw, onder - y0 - 6] : [rx, y0 + 167, b - 14 - rx, 47], ras ? [rx + rw + 6, y0, mw, onder - y0 - 6] : [rx, y0 + 214, b - 14 - rx, 47], [8, onder, b - 16, H - onder - 8]][deel - 1];
    s += `<rect x="${VAK[0]}" y="${VAK[1]}" width="${VAK[2]}" height="${VAK[3]}" rx="6" fill="none" stroke="${INKT}" stroke-width="9"/><rect x="${VAK[0]}" y="${VAK[1]}" width="${VAK[2]}" height="${VAK[3]}" rx="6" fill="none" stroke="#ffcf33" stroke-width="5"/>`;
    const m = klein ? 15.5 : 16, P = [[klein ? b - 28 : b - 160, 30], [klein ? 41 : 60, onder - 28], [x0 + 18, 76], ras ? [x0 + tw * 1.5 + (klein ? 0 : -30), y0 + 47] : [x0 + (rx - x0) * (klein ? 0.5 : 0.62), 76], ras ? [klein ? x0 + 3 * tw - 4 : x0 + tw - 58, y0 + 246] : [klein ? b - 40 : rx + 18, 76], ras ? [rx + (klein ? 24 : 12), 76] : [klein ? rx - 14 : rx - 100, y0 + 190], ras ? [rx + rw + 6 + (klein ? 24 : 20), klein ? 76 : y0 + 60] : [klein ? rx - 14 : rx - 84, y0 + 238], [klein ? b - 28 : b - 150, onder + 60]];
    s += DELEN.map(([n], i) => bordje({ x: P[i][0], y: P[i][1], n: i + 1, naam: klein ? '' : n, maat: m, aan: i + 1 === deel })).join(''); el.innerHTML = s;
  }
  function kies(n) { deel = n; [...$('live-lijst').children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === n)); $('live-uitleg').textContent = DELEN[n - 1][1]; venster(); }
  $('live-lijst').innerHTML = DELEN.map(([n], i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${n}</button>`).join('');
  [$('live-lijst'), $('p-live')].forEach(el => el.addEventListener('click', e => { const c = e.target.closest('[data-cijfer]'); if (c) kies(+c.dataset.cijfer); }));
  keuze($('live-zicht'), { raster: 'Session View, het raster', tijdlijn: 'Arrangement View, de tijdlijn' }, k => { zicht = k; venster(); }, 'raster'); kies(4); teken(venster);

  /* ---- één spoor met apparaten ---- */
  const TWEE = 2 * K.MAAT, AKK = [[57, 60, 64], [57, 60, 65]], S = { arp: false, instrument: 'toetsen', vuil: false, filter: false, echo: false, eerst: 'vuil' };
  const noten = arp => arp ? Array.from({ length: 32 }, (_, i) => [i / 4, 0.25, AKK[i < 16 ? 0 : 1][i % 3] + (i % 6 > 2 ? 12 : 0)]) : AKK.flatMap((a, k) => a.map(m => [k * 4, 3.9, m]));
  const speel = { toetsen: n => K.toetsen(n.map(([t, d, m]) => [t, d * 1.4, [m]]), TWEE), gitaar: n => K.gitaar(n.map(([t, d, m]) => [t, Math.max(1.6, d), [m], 1.7]), TWEE), bas: n => K.bas(n.map(([t, d, m]) => [t, d, m, 0.7]), TWEE) };
  const FX = {
    vuil: x => x.map(v => Math.tanh(v * 14) * 0.25), filter: x => K.zeef(K.zeef(x, K.filter('laag', 620, { q: 1.6 })), K.filter('laag', 620, { q: 0.7 })),
    // de echo loopt over het einde van de lus door naar het begin
    echo: x => { const y = Float32Array.from(x), d = Math.round(0.75 * K.TEL); for (let r = 0; r < 2; r++) for (let i = 0; i < y.length; i++) y[i] = x[i] + 0.5 * y[(i - d + y.length) % y.length]; return y; },
  };
  const volgorde = () => [...(S.eerst === 'vuil' ? ['vuil', 'filter'] : ['filter', 'vuil']), 'echo'];
  function reken() { let x = speel[S.instrument](noten(S.arp)); for (const f of volgorde()) if (S[f]) x = FX[f](x); let e = 0; for (const v of x) e += v * v; const g = Math.min(0.1 / Math.sqrt(e / x.length + 1e-9), 0.8 / K.lin(K.piek([x]))); return x.map(v => v * g); }
  let uit = reken(), vorm = K.golf(uit, 500); const lus = B.lus($('hoor-keten'), () => uit), INST = { toetsen: 'Elektrische piano', gitaar: 'Gitaar', bas: 'Synthesizer' }, NM = { vuil: 'Vervorming', filter: 'Filter', echo: 'Echo' };
  const WAT = { arp: ['De arpeggiator zet het akkoord om in losse noten achter elkaar. Hij werkt op noten, dus hij staat vóór het instrument.', 'Arpeggiator uit: de drie noten klinken weer samen.'], vuil: ['Vervorming voegt boventonen toe die er niet waren. Daardoor klinkt het feller.', 'Vervorming uit.'], filter: ['Het filter haalt het hoog weg. Alles klinkt ronder en verder weg.', 'Filter uit: het hoog is terug.'], echo: ['De echo herhaalt het geluid, telkens zachter. Ook na een korte noot blijft er iets hangen.', 'Echo uit.'] };
  function kast() {
    const k = (id, soort, naam, aan) => `<button type="button" data-a="${id}" data-soort="${soort}" aria-pressed="${aan}"><small>${soort === 'midi' ? 'noten' : 'geluid'}</small>${naam}<span>${aan ? 'aan' : 'uit'}</span></button>`;
    $('keten').innerHTML = k('arp', 'midi', 'Arpeggiator', S.arp) + `<label class="instr"><small>noten worden geluid</small>Instrument<select id="instrument">${Object.entries(INST).map(([v, n]) => `<option value="${v}"${v === S.instrument ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` + volgorde().map(f => k(f, 'audio', NM[f], S[f])).join('');
  }
  function wijzig(tekst, focus) { uit = reken(); vorm = K.golf(uit, 500); kast(); if (focus) $('keten').querySelector(focus).focus(); $('keten-tekst').textContent = tekst; lus.ververs(); beeld(); }
  $('keten').addEventListener('click', e => { const k = e.target.closest('[data-a]'); if (!k) return; const a = k.dataset.a; S[a] = !S[a]; wijzig(WAT[a][S[a] ? 0 : 1], `[data-a=${a}]`); });
  $('keten').addEventListener('change', e => { if (e.target.id !== 'instrument') return; S.instrument = e.target.value; wijzig('De noten zijn precies hetzelfde gebleven. Alleen het instrument dat ze speelt is anders.', '#instrument'); });
  $('keten-ruil').addEventListener('click', () => { S.eerst = S.eerst === 'vuil' ? 'filter' : 'vuil'; const beide = S.vuil && S.filter; S.vuil = S.filter = true; wijzig((beide ? '' : 'Vervorming en filter staan nu allebei aan. ') + (S.eerst === 'vuil' ? 'Het filter staat achteraan en haalt ook de nieuwe boventonen weg: rond en zacht.' : 'De vervorming staat achteraan en maakt na het filter weer nieuwe boventonen: veel feller, met dezelfde twee apparaten.')); });
  function beeld() {
    const { c, b, h } = doek($('p-keten')); if (!b) return; const nn = noten(S.arp), L = b < 600 ? 66 : 92, W = b - L - 8, H1 = h * 0.5; c.fillStyle = '#f2f3fa'; c.fillRect(0, 0, b, H1 - 4); c.fillStyle = INKT; c.fillText('Noten', 10, H1 / 2 + 2); c.fillText('Geluid', 10, H1 + (h - H1) / 2 + 5);
    for (let i = 0; i <= 8; i++) { c.fillStyle = i % 4 ? '#e2e3ee' : '#a9abc6'; c.fillRect(L + W * i / 8, 0, 1.5, h); }
    nn.forEach(([t, d, m]) => { c.fillStyle = '#a06bf2'; c.beginPath(); c.roundRect(L + W * t / 8 + 1, 10 + (78 - m) / 22 * (H1 - 32), Math.max(4, W * d / 8 - 2), 9, 2); c.fill(); }); golf(c, vorm, L, H1 + (h - H1) / 2, W, h - H1 - 12, '#a06bf2', 0.6);
    const p = lus.plek(); if (p >= 0) { c.fillStyle = '#e5342b'; c.fillRect(L + W * p, 0, 3, h); }
  }
  kast(); teken(beeld); let liep = false; loop($('p-keten'), () => { const nu = lus.speelt(); if (nu || liep) beeld(); liep = nu; });
  window.KetenProef = { S, get uit() { return uit; } };
})();
