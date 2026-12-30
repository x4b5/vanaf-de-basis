/* Rekent alle klank uit: één stijl is een set lagen, elke laag een lus. Werkt zonder browser, dus ook in Node na te rekenen.
   Slagwerklaag: lijst van [geluid, patroon], met x = slag, o = zachte slag, . = niets. Eén teken is een zestiende; een kort patroon herhaalt zich.
   Notenlaag: { w: golf, n: 'noten', ... }. Per zestiende (of per t zestienden) één woord: een midinoot, een akkoord met komma's, _ = doorklinken, . = stilte,
   36>48 = glijden, een ! erachter = accent. Een laag met eigen lengte (in seconden) loopt los van de rest. */
(function (wereld) {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, hz = m => 440 * 2 ** ((m - 69) / 12);
  const dobbel = z => () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const zacht = (x, k) => Math.tanh(x * k) / Math.tanh(k);

  /* ---- slagwerk ---- */
  const KICK = { // eindtoon, begintoon, daaltijd, uitsterven, vervorming, tik
    '808': [48, 140, 0.018, 0.34, 1.2, 0.1], '909': [51, 270, 0.022, 0.15, 2, 0.5], disco: [62, 150, 0.014, 0.075, 1.4, 0.45], dof: [47, 120, 0.02, 0.13, 1, 0.05], hard: [49, 380, 0.028, 0.17, 6, 0.7],
    gabber: [56, 620, 0.045, 0.2, 26, 0.8], hardstyle: [52, 700, 0.04, 0.3, 14, 0.9], echt: [68, 130, 0.012, 0.07, 1.6, 0.35], sub: [43, 95, 0.03, 0.55, 1.1, 0] };
  const STEM = { conga: [205, 0.12], congah: [310, 0.08], tom: [92, 0.2], tomh: [150, 0.16], blok: [840, 0.03], clave: [2450, 0.025], bongo: [420, 0.06], trom: [130, 0.13], bliep: [990, 0.05] };
  const kast = new Map();
  function eigenKick(sr, [f1, f0, t, d, k, tik], vast = 0) { const r = dobbel(5), x = new Float32Array(Math.ceil((d * 5 + vast) * sr)); let p = 0, q = 0; for (let i = 0; i < x.length; i++) { const s = i / sr, a = s < vast ? 1 : Math.exp(-(s - vast) / d); p += (f1 + (f0 - f1) * Math.exp(-s / t)) / sr; q += 0.5 * (r() * 2 - 1 - q); x[i] = zacht(Math.sin(TAU * p) * a + q * tik * 0.6 * Math.exp(-s / 0.004), k) * (k > 5 ? Math.min(1, a * 3) * 0.8 : 1); } for (let i = 0; i < 200; i++) x[x.length - 1 - i] *= i / 200; return x; }
  function slag(soort, sr) {
    const sl = soort + sr; if (kast.has(sl)) return kast.get(sl);
    const r = dobbel(soort.length * 977 + soort.charCodeAt(0)), ruis = () => r() * 2 - 1; let x;
    const maak = (d, f) => { x = new Float32Array(Math.ceil(d * sr)); for (let i = 0; i < x.length; i++) x[i] = f(i / sr, i); const s = Math.min(200, x.length); for (let i = 0; i < s; i++) x[x.length - 1 - i] *= i / s; };
    const hp = (f) => { const a = Math.exp(-TAU * f / sr); let p = 0, q = 0; return v => { q = a * (q + v - p); p = v; return q; }; }, lp = f => { const a = 1 - Math.exp(-TAU * f / sr); let q = 0; return v => q += a * (v - q); };
    if (KICK[soort]) { const [f1, f0, t, d, k, tik] = KICK[soort]; let p = 0; const l = lp(5000), vast = soort === 'gabber' ? 0.16 : soort === 'hardstyle' ? 0.2 : 0;
      maak(d * 4 + vast, s => { p += (f1 + (f0 - f1) * Math.exp(-s / t)) / sr; const a = s < vast ? 1 : Math.exp(-(s - vast) / d); return zacht(Math.sin(TAU * p) * a + l(ruis()) * tik * 0.6 * Math.exp(-s / 0.004), k) * (k > 5 ? Math.min(1, a * 3) * 0.8 : 1); }); }
    else if (STEM[soort]) { const [f, d] = STEM[soort]; let p = 0; const l = lp(3000); maak(d * 6, s => { p += f * (1 + 0.35 * Math.exp(-s / 0.012)) / sr; return Math.sin(TAU * p) * Math.exp(-s / d) + l(ruis()) * 0.35 * Math.exp(-s / 0.005); }); }
    else if (soort === 'koebel') { const h = hp(500), l = lp(3500); maak(0.4, s => l(h((Math.sign(Math.sin(TAU * 545 * s)) + Math.sign(Math.sin(TAU * 815 * s))) * 0.4)) * (0.7 * Math.exp(-s / 0.015) + 0.4 * Math.exp(-s / 0.1))); }
    else if (/^hat|^shaker|^ride|^crash/.test(soort)) { const d = { hatd: 0.022, hato: 0.13, hatk: 0.04, shaker: 0.04, ride: 0.22, crash: 0.7 }[soort], h = hp(soort === 'shaker' ? 5200 : 7200), h2 = hp(5500), F = [317, 465, 541, 807, 1105, 1373]; maak(d * 6, s => { const m = F.reduce((a, f) => a + Math.sign(Math.sin(TAU * f * 1.7 * s)), 0) / 6; return h2(h(soort === 'shaker' ? ruis() : m * 0.8 + ruis() * 0.6)) * 1.5 * Math.exp(-s / d) * (soort === 'shaker' ? Math.min(1, s / 0.012) : 1); }); }
    else if (soort === 'klap') { const h = hp(900), l = lp(3800); maak(0.35, s => { const a = s < 0.03 ? Math.exp(-(s % 0.01) / 0.004) : 0.8 * Math.exp(-(s - 0.03) / 0.055); return l(h(ruis())) * 2.4 * a; }); }
    else if (soort === 'rim') { maak(0.06, s => (Math.sin(TAU * 1720 * s) + 0.6 * Math.sin(TAU * 510 * s)) * Math.exp(-s / 0.009)); }
    else if (soort === 'knip') { const h = hp(1700), l = lp(6000); maak(0.15, s => l(h(ruis())) * 2 * Math.exp(-s / 0.018)); }
    else { const [f, dt, dn, m, hoog] = { snaar: [186, 0.05, 0.075, 0.75, 1500], '808s': [178, 0.07, 0.06, 0.6, 1800], '909s': [196, 0.055, 0.1, 0.85, 1200], poort: [170, 0.1, 0.3, 0.9, 600], strak: [235, 0.04, 0.05, 0.9, 1600] }[soort] || [186, 0.05, 0.075, 0.75, 1500], h = hp(hoog), l = lp(9000); let p = 0;
      maak(Math.max(dn * 5, 0.2), s => { p += f * (1 + 0.5 * Math.exp(-s / 0.008)) / sr; const n = soort === 'poort' ? (s < 0.19 ? 0.8 : 0.8 * Math.exp(-(s - 0.19) / 0.012)) : Math.exp(-s / dn); return Math.sin(TAU * p) * Math.exp(-s / dt) * 0.9 + l(h(ruis())) * m * 1.25 * n; }); }
    kast.set(sl, x); return x;
  }
  const HARD = { kick: 0.85, snare: 0.6, hat: 0.95, perc: 0.5 }, DOEL = { bas: 0.2, akk: 0.09, lijn: 0.1, sfeer: 0.06 };

  /* ---- noten ---- */
  function lees(n, t = 1) {
    const uit = [], w = n.trim().split(/\s+/); w.forEach((x, i) => { if (x === '.') return; if (x === '_') { const l = uit[uit.length - 1]; if (l) l.d += t; return; } const acc = x.endsWith('!'); uit.push({ s: i * t, d: t, acc, m: x.replace('!', '').split(',').map(q => q.split('>').map(Number)) }); }); return { noten: uit, lengte: w.length * t };
  }
  const blep = (p, d) => p < d ? (p /= d, p + p - p * p - 1) : p > 1 - d ? (p = (p - 1) / d, p * p + p + p + 1) : 0;
  const TAB = {}; const tabel = b => { const k = b.join(); if (TAB[k]) return TAB[k]; const x = new Float32Array(2049); let m = 0; for (let i = 0; i < 2049; i++) { b.forEach((v, h) => { if (v) x[i] += v * Math.sin(TAU * (h + 1) * i / 2048); }); m = Math.max(m, Math.abs(x[i])); } for (let i = 0; i < 2049; i++) x[i] /= m; return TAB[k] = x; };
  const BASIS = { w: 'zaag', uni: 1, det: 10, cut: 18000, env: 0, res: 0.1, a: 0.004, d: 0.3, s: 0.7, r: 0.08, v: 1, fd: 0, gate: 0.95, vib: 0, br: 0.5, sub: 0, oct: 0 };
  function stem(L, R, sr, p, m, sinds, start, dur, vel) {
    const N = L.length, n = Math.min(Math.ceil((dur + p.r * 4) * sr), Math.ceil(N * 1.5)), uni = p.uni, stereo = uni > 1, dt = 1 / sr, r = dobbel(start * 7 + m[0] * 131), van = m.length > 1 ? m[0] : p.glij && sinds !== null ? sinds : m[0], naar = m.length > 1 ? m[1] : m[0], tGlij = m.length > 1 ? dur : p.glij || 1;
    const ph = Array.from({ length: uni }, () => uni > 1 ? r() : 0), detu = ph.map((_, i) => uni > 1 ? 2 ** ((i / (uni - 1) * 2 - 1) * p.det / 1200) : 1), tab = p.w === 'tab' ? tabel(p.b) : null, vorm = p.w === 'stem' ? (p.klinker || [700, 1150, 2600]) : null;
    let fm = 0, sp = 0, g = 0, k = 0, a1 = 0, a2 = 0, a3 = 0; const z = new Float64Array(8), fz = new Float64Array(12), fd = p.fd || p.d, sterk = vel * p.v / Math.sqrt(uni) * 0.5, bp = p.w === 'ruis';
    for (let i = 0; i < n; i++) {
      const t = i * dt, x = Math.min(1, t / tGlij), noot = van + (naar - van) * (m.length > 1 ? x : 1 - (1 - x) ** 3) + (p.vib ? p.vib * Math.sin(TAU * (p.vibf || 5.5) * t) * Math.min(1, t * 3) : 0) + p.oct * 12, f = hz(noot), d = f * dt;
      const los = t > dur, env = Math.min(1, t / p.a) * (p.s + (1 - p.s) * Math.exp(-Math.max(0, t - p.a) / p.d)), amp = env * (los ? Math.exp(-(t - dur) / p.r) : 1);
      let l = 0, q = 0;
      if (p.w === 'fm') { fm += d * p.ratio; if (fm > 1e6) fm -= 1e6; ph[0] += d; l = Math.sin(TAU * ph[0] + p.index * (p.is ?? 0.1 + 0.9 * Math.exp(-t / (p.id || 0.2))) * Math.sin(TAU * fm)); }
      else for (let u = 0; u < uni; u++) { const du = d * detu[u]; let y = ph[u] += du; if (y >= 1) y = ph[u] -= Math.floor(y); let v;
        if (p.w === 'zaag' || vorm) v = 2 * y - 1 - blep(y, du); else if (p.w === 'blok') { let y2 = y + 1 - p.br; if (y2 >= 1) y2 -= 1; v = (y < p.br ? 1 : -1) + blep(y, du) - blep(y2, du); } else if (p.w === 'drie') v = 4 * Math.abs(y - 0.5) - 1; else if (bp) v = r() * 2 - 1; else if (tab) { const h = y * 2048, j = h | 0; v = tab[j] + (tab[j + 1] - tab[j]) * (h - j); } else v = Math.sin(TAU * y);
        if (stereo) { const pan = u / (uni - 1); l += v * (1 - pan * 0.8); q += v * (0.2 + pan * 0.8); } else l += v; }
      if (p.sub) { sp += d / 2; l += p.sub * Math.sin(TAU * sp); q += stereo ? p.sub * Math.sin(TAU * sp) : 0; }
      if (vorm) { let s = 0, s2 = 0; vorm.forEach((ff, j) => { const w = 2 * Math.sin(PI * Math.min(0.2, ff * dt)), o = j * 4, B = 0.12; const hh = l - fz[o] - B * fz[o + 1]; fz[o + 1] += w * hh; fz[o] += w * fz[o + 1]; s += fz[o + 1] * [1, 0.7, 0.35][j] * B * 4; if (stereo) { const h2 = q - fz[o + 2] - B * fz[o + 3]; fz[o + 3] += w * h2; fz[o + 2] += w * fz[o + 3]; s2 += fz[o + 3] * [1, 0.7, 0.35][j] * B * 4; } }); l = s; q = s2; }
      if (i % 16 === 0) { let fc = bp ? f : p.cut * 2 ** (p.env * (p.fa ? Math.min(1, t / p.fa) : Math.exp(-t / fd))); if (p.lfo) fc *= 2 ** ((p.lfod || 1) * Math.sin(TAU * p.lfo * (start / sr + t))); fc = Math.max(25, Math.min(sr * 0.45, fc)); g = Math.tan(PI * fc / sr); k = 2 - 1.92 * p.res; a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
      const filt = (v, o) => { const v3 = v - z[o + 1], v1 = a1 * z[o] + a2 * v3, v2 = z[o + 1] + a2 * z[o] + a3 * v3; z[o] = 2 * v1 - z[o]; z[o + 1] = 2 * v2 - z[o + 1]; return bp ? v1 * k * 1.6 : v2; };
      l = filt(l, 0); if (p.steil) l = filt(l, 2); if (p.vuil) l = zacht(l, p.vuil); if (stereo) { q = filt(q, 4); if (p.steil) q = filt(q, 6); if (p.vuil) q = zacht(q, p.vuil); } else q = l;
      const j = (start + i) % N; L[j] += l * amp * sterk; R[j] += q * amp * sterk;
    }
  }
  /* galm en echo lopen de lus twee keer door, zodat de uitloop aan het begin weer binnenkomt */
  function galm(L, R, sr, mix, lang = 0.82) {
    const N = L.length, K = [1557, 1617, 1491, 1422, 1277, 1356].map(k => Math.round(k * sr / 44100 * 1.7)), A = [225, 556].map(k => Math.round(k * sr / 44100)), uitL = new Float32Array(N), uitR = new Float32Array(N);
    [[L, uitL, 0], [R, uitR, 23]].forEach(([x, uit, extra]) => { const kam = K.map(k => ({ b: new Float32Array(k + extra), i: 0, l: 0 })), al = A.map(k => ({ b: new Float32Array(k + extra), i: 0 })), rond = Math.max(2, Math.ceil(3 * sr / N)); for (let ronde = 0; ronde < rond; ronde++) for (let i = 0; i < N; i++) { let s = 0; const v = x[i] * 0.2; for (const c of kam) { const y = c.b[c.i]; c.l += 0.6 * (y - c.l); c.b[c.i] = v + c.l * lang; if (++c.i >= c.b.length) c.i = 0; s += y; } for (const c of al) { const y = c.b[c.i]; c.b[c.i] = s + y * 0.5; s = y - s * 0.5; if (++c.i >= c.b.length) c.i = 0; } if (ronde === rond - 1) uit[i] = s; } });
    for (let i = 0; i < N; i++) { L[i] = L[i] * (1 - mix * 0.4) + uitL[i] * mix * 1.6; R[i] = R[i] * (1 - mix * 0.4) + uitR[i] * mix * 1.6; }
  }
  function echo(L, R, sr, tijd, terug, mix) { const N = L.length, d = Math.max(1, Math.round(tijd * sr)), eL = new Float32Array(N), eR = new Float32Array(N), rond = Math.max(2, Math.ceil(d * 6 / N) + 1); let l1 = 0, l2 = 0; for (let q = 0; q < rond; q++) for (let i = 0; i < N; i++) { const j = ((i - d) % N + N) % N; l1 += 0.45 * (L[j] + eR[j] * terug - l1); l2 += 0.45 * (R[j] + eL[j] * terug - l2); eL[i] = l1; eR[i] = l2; } for (let i = 0; i < N; i++) { L[i] += eL[i] * mix; R[i] += eR[i] * mix; } }
  function smal(x, sr, f, hoog) { const a = 1 - Math.exp(-TAU * f / sr); let q = 0, q2 = 0; for (let r = 0; r < 2; r++) for (let i = 0; i < x.length; i++) { q += a * (x[i] - q); q2 += a * (q - q2); if (r) x[i] = hoog ? x[i] - q2 : q2; } }

  const maten = st => { const m = [16]; Object.values(st.lagen).forEach(l => { if (Array.isArray(l)) l.forEach(([, p]) => m.push(p.length)); else if (l.n && !l.los) m.push(lees(l.n, l.t).lengte); }); return Math.max(...m); };
  const stapDuur = (st, tempo) => 60 / (tempo || st.tempo) / 4;
  const plek = (st, i, stap) => (i + (i % 2 ? (st.swing || 0) : 0)) * stap; // swing: 0 = recht, 0,33 = drieling

  /* één laag als stereolus */
  function laag(st, naam, tempo, sr = 44100) {
    const l = st.lagen[naam], stap = stapDuur(st, tempo) * (l.fase || 1), S = maten(st); let L, R; // fase: deze lus duurt net iets langer dan de rest
    if (l.maak) return l.maak(sr, stap, wereld.Klank);
    const N = Math.round((l.los ? lees(l.n, l.t).lengte * stap : S * stap) * sr); L = new Float32Array(N); R = new Float32Array(N);
    if (Array.isArray(l)) l.forEach(([g, p, v = 1, pan = 0, zaal = 0], nr) => { const x = slag(g, sr), h = (HARD[naam] || 0.4) * v * (g === 'gabber' ? 0.72 : 1), a = L, b = R; for (let i = 0; i < S; i++) { const c = p[i % p.length]; if (c === '.' || c === undefined) continue; const w = h * (c === 'o' ? 0.42 : 1), van = Math.round(plek(st, i, stap) * sr), sl = 1 - Math.max(0, pan), sr2 = 1 + Math.min(0, pan); for (let j = 0; j < x.length; j++) { const q = (van + j) % N; a[q] += x[j] * w * sl; b[q] += x[j] * w * sr2; } } if (zaal) galm(L, R, sr, zaal); });
    else { const p = { ...BASIS, ...l }, { noten } = lees(l.n, l.t); let vorig = null; const T = l.los ? lees(l.n, l.t).lengte : S, eigen = lees(l.n, l.t).lengte;
      for (let k = 0; k < T / eigen; k++) noten.forEach(o => { const s0 = plek(st, o.s + k * eigen, stap); o.m.forEach((m, i) => stem(L, R, sr, p, m, o.m.length > 1 ? null : vorig, Math.round((s0 + (l.rol || 0) * i) * sr) % N, Math.max(0.02, o.d * stap * p.gate), (o.acc ? 1.4 : 1) / Math.sqrt(o.m.length))); vorig = o.m[0][o.m[0].length - 1]; }); }
    if (l.pomp) { const kick = st.lagen.kick, p = kick ? kick[0][1] : 'x...'; const env = new Float32Array(N); let t = 1; const hits = new Set(); for (let i = 0; i < S; i++) if ((p[i % p.length] || '.') !== '.') hits.add(Math.round(plek(st, i, stap) * sr)); for (let q = 0; q < 2; q++) for (let i = 0; i < N; i++) { if (hits.has(i)) t = 0; env[i] = 1 - l.pomp * Math.exp(-((t / 0.13) ** 2)); t += 1 / sr; } for (let i = 0; i < N; i++) { L[i] *= env[i]; R[i] *= env[i]; } }
    if (l.poort) { for (let i = 0; i < N; i++) { const s = Math.floor(i / sr / stap), u = (i / sr / stap) % 1, a = l.poort[s % l.poort.length] === 'x' ? Math.min(1, Math.min(u, 1 - u) * 12) : 0.0; L[i] *= a; R[i] *= a; } }
    if (l.lp) { smal(L, sr, l.lp); smal(R, sr, l.lp); } if (l.hp) { smal(L, sr, l.hp, true); smal(R, sr, l.hp, true); }
    if (l.echo) echo(L, R, sr, l.echo[0] * stap, l.echo[1], l.echo[2]); if (l.zaal) galm(L, R, sr, l.zaal, l.lang);
    /* notenlagen krijgen een vaste sterkte, gemeten over de stukken waar ze klinken */
    if (!Array.isArray(l)) { const B = Math.round(sr * 0.05); let e = 0, n = 0, top = 0; const w = []; for (let i = 0; i < N; i += B) { let q = 0; for (let j = i; j < Math.min(N, i + B); j++) q += L[j] * L[j] + R[j] * R[j]; w.push(q / 2 / B); top = Math.max(top, q / 2 / B); } w.forEach(q => { if (q > top * 0.03) { e += q; n++; } }); const g = (DOEL[naam] || 0.08) * (l.m || 1) / Math.sqrt(e / n || 1); for (let i = 0; i < N; i++) { L[i] *= g; R[i] *= g; } }
    return [L, R];
  }
  /* zet de mix van een stijl op een vaste luidheid: gemiddeld 0,15 */
  function sterkte(lagen, niet) { const ks = Object.entries(lagen).filter(([k]) => !(niet && niet.has(k))).map(([, x]) => x); if (!ks.length) return 1; const N = Math.max(...ks.map(k => k[0].length)); let e = 0, top = 0; for (let i = 0; i < N; i += 3) { let s = 0; for (const k of ks) s += k[0][i % k[0].length]; e += s * s; top = Math.max(top, Math.abs(s)); } const g = Math.sqrt(e / (N / 3)); return g ? Math.min(0.15 / g, 1.15 / top) : 1; }
  wereld.Klank = { laag, slag, eigenKick, zacht, lees, maten, stapDuur, sterkte, galm, echo, smal, stem, dobbel, hz, BASIS, KICK };
})(globalThis);
