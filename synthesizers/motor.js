/* De klankmotor: een synthesizer die elke meting zelf uitrekent. Dit bestand draait op twee plekken. In de audiothread van de browser (AudioWorklet)
   maakt het het geluid; op de pagina zelf en in Node rekent het dezelfde klank uit voor de tekeningen en de controles.
   Motor heeft twee instrumenten: het klavier (acht stemmen, instelbaar met zet) en een baslijnmachine naar de TB-303 (instelbaar met acid). */
(function (wereld) {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, N = 2048;
  const hz = n => 440 * 2 ** ((n - 69) / 12);

  /* Golven uit een lijst boventonen: b is de sinus, a de cosinus. Per hoogte een tabel met minder boventonen, zodat er niets boven de grens uitkomt. */
  function tabellen(b, a = []) {
    const uit = []; for (let max = Math.max(b.length, a.length); max >= 1; max = max >> 1) { const t = new Float32Array(N + 1); for (let k = 1; k <= max; k++) { const s = b[k - 1] || 0, c = a[k - 1] || 0; if (s || c) for (let i = 0; i <= N; i++) t[i] += s * Math.sin(TAU * k * i / N) + c * Math.cos(TAU * k * i / N); } uit.push([max, t]); }
    let top = 0; uit[0][1].forEach(v => { top = Math.max(top, Math.abs(v)); }); if (top) uit.forEach(([, t]) => { for (let i = 0; i <= N; i++) t[i] /= top; }); return uit;
  }
  /* boventonen van een zelf getekende golf (n punten tussen -1 en 1) */
  function boventonen(p, max = 64) { const n = p.length, b = [], a = []; for (let k = 1; k <= max; k++) { let s = 0, c = 0; for (let i = 0; i < n; i++) { s += p[i] * Math.sin(TAU * k * i / n); c += p[i] * Math.cos(TAU * k * i / n); } b.push(2 * s / n); a.push(2 * c / n); } return { b, a }; }
  const DRIEHOEK = tabellen(Array.from({ length: 64 }, (_, i) => i % 2 ? 0 : ((i / 2) % 2 ? -1 : 1) / (i + 1) ** 2));
  const lees = (tab, ph, dt) => { let t = tab[tab.length - 1][1]; for (const [m, x] of tab) if (m * dt < 0.48) { t = x; break; } const q = ph * N, i = q | 0; return t[i] + (t[i + 1] - t[i]) * (q - i); };
  /* rondt de sprong in zaagtand en blok af (polyBLEP), anders hoor je spiegeltonen */
  const blep = (t, dt) => { if (t < dt) { t /= dt; return t + t - t * t - 1; } if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; } return 0; };
  const zaag = (ph, dt) => 2 * ph - 1 - blep(ph, dt);
  const blok = (ph, dt, br) => (ph < br ? 1 : -1) + blep(ph, dt) - blep((ph + 1 - br) % 1, dt);

  /* Ladderfilter van Moog: vier gelijke trappen, met een deel k van de uitgang terug naar de ingang. Bij k = 4 gaat hij zelf fluiten. */
  class Moog {
    constructor() { this.s = [0, 0, 0, 0]; }
    stel(fc, sr) { const g = Math.tan(PI * Math.min(fc, sr * 0.45) / sr); this.G = g / (1 + g); this.d = 1 / (1 + g); }
    stap(x, k) { const s = this.s, G = this.G, d = this.d, som = d * (G * G * G * s[0] + G * G * s[1] + G * s[2] + s[3]); let y = Math.tanh((x * (1 + 0.45 * k) - k * som) / (1 + k * G ** 4)); for (let i = 0; i < 4; i++) { const v = (y - s[i]) * G; y = v + s[i]; s[i] = y + v; } return y; }
  }
  /* Diodeladder zoals in de TB-303: de trappen belasten elkaar, en de eerste condensator is half zo groot. Fluit pas bij k = 17.
     De vier vergelijkingen hangen aan elkaar en worden per meting samen opgelost. */
  class Diode {
    constructor() { this.s = [0, 0, 0, 0]; this.c = []; this.q = [0, 0, 0, 0]; }
    stel(fc, sr) {
      const g = Math.tan(PI * Math.min(fc / Math.SQRT2, sr * 0.42) / sr), onder = [0, -g, -g, -g], m = [1 + 2 * g, 1 + 2 * g, 1 + 2 * g, 1 + 2 * g], boven = [-2 * g, -g, -g, 0];
      for (let i = 1; i < 4; i++) { this.c[i] = onder[i] / m[i - 1]; m[i] -= this.c[i] * boven[i - 1]; } this.m = m; this.b = boven; this.g = g; this.los([2 * g, 0, 0, 0], this.q);
    }
    los(r, y) { const { c, m, b } = this; for (let i = 1; i < 4; i++) r[i] -= c[i] * r[i - 1]; y[3] = r[3] / m[3]; for (let i = 2; i >= 0; i--) y[i] = (r[i] - b[i] * y[i + 1]) / m[i]; }
    stap(x, k) { const s = this.s, p = this.p || (this.p = [0, 0, 0, 0]), r = this.r || (this.r = [0, 0, 0, 0]); r[0] = s[0]; r[1] = s[1]; r[2] = s[2]; r[3] = s[3]; this.los(r, p); const u = Math.tanh((x * (1 + 0.09 * k) - k * p[3]) / (1 + k * this.q[3])); let y = 0; for (let i = 0; i < 4; i++) { y = p[i] + this.q[i] * u; s[i] = 2 * y - s[i]; } return y; }
  }

  const BASIS = { golf: 'zaag', breedte: 0.5, aantal: 1, ontstem: 0, sub: 0, ruis: 0, fm: 0, fmv: 1, fmd: 0.6, tab: null, filter: 'moog', cutoff: 18000, res: 0, env: 0, a: 0.005, d: 0.2, s: 1, r: 0.08, lfo: 0, diepte: 0, doel: 'toon', mono: false, glij: 0, echo: 0, sterk: 1 };
  const ACID = { golf: 'zaag', cutoff: 0.3, res: 0.75, env: 0.5, decay: 0.4, accent: 0.6, scheur: 0.25, tempo: 126, stem: 0, accentAan: 1, glijAan: 1, stappenAan: 1, vormAan: 1, filterAan: 1, echo: 0.25, sterk: 1 };

  class Stem {
    constructor(m) { this.m = m; this.ph = new Float64Array(7); for (let i = 1; i < 7; i++) this.ph[i] = (i * 0.37) % 1; this.sub = 0; this.fp = 0; this.fl = new Moog(); this.di = new Diode(); this.e = 0; this.fase = 0; this.f = 220; this.doel = 220; this.fe = 0; this.noot = -1; }
    aan(noot, kracht, legato) { this.noot = noot; this.doel = hz(noot); if (!legato || !this.m.p.glij) this.f = this.m.p.glij && this.m.vorig ? this.m.vorig : this.doel; this.m.vorig = this.doel; this.kracht = kracht; if (!legato || this.fase === 3) { this.fase = 1; this.fe = 1; } this.t = 0; }
    uit() { if (this.fase) this.fase = 3; }
  }

  class Motor {
    constructor(sr = 44100) {
      this.sr = sr; this.p = { ...BASIS }; this.A = { ...ACID }; this.stemmen = Array.from({ length: 8 }, () => new Stem(this)); this.lijst = []; this.teller = 0; this.lt = 0; this.zaad = 1;
      this.riffje = null; this.rp = 0; this.rs = -1; this.vorig = 0; this.tabel = DRIEHOEK; this.echoB = new Float32Array(sr | 0); this.ei = 0; this.dc = 0; this.dx = 0;
      this.ac = { aan: false, stappen: [], pos: 0, stap: -1, ph: 0, f: 110, doel: 110, env: 0, venv: 0, poort: 0, acc: 0, isacc: 0, fl: new Diode(), hp: 0, hx: 0, k: 1e9, h: 1e9, c: 1e9, hs: 0, bs: 0, bt: 0, drums: { kick: false, hat: false, klap: false } };
    }
    toeval() { this.zaad = (this.zaad * 1664525 + 1013904223) >>> 0; return this.zaad / 2147483648 - 1; }
    zet(p) { Object.assign(this.p, p); if (p.tab) this.tabel = tabellen(p.tab.b, p.tab.a); }
    acid(p) { const { stappen, aan, drums, ...rest } = p; Object.assign(this.A, rest); const c = this.ac; if (stappen) c.stappen = stappen; if (drums) Object.assign(c.drums, drums); if (aan !== undefined && aan !== c.aan) { c.aan = aan; c.pos = 0; c.stap = -1; if (!aan) { c.poort = 0; c.k = c.h = c.c = 1e9; } } }
    aan(noot, kracht = 0.8) {
      const p = this.p; if (p.mono) { const s = this.stemmen[0], leg = this.lijst.length > 0; this.lijst.push(noot); s.aan(noot, kracht, leg); return; }
      let s = this.stemmen.find(x => x.noot === noot && x.fase) || this.stemmen.find(x => !x.fase); if (!s) s = this.stemmen.reduce((a, b) => (a.oud < b.oud ? a : b)); s.oud = this.teller++; s.aan(noot, kracht, false);
    }
    uit(noot) {
      if (this.p.mono) { this.lijst = this.lijst.filter(n => n !== noot); const s = this.stemmen[0]; if (!this.lijst.length) s.uit(); else if (s.noot === noot) s.aan(this.lijst[this.lijst.length - 1], s.kracht, true); return; }
      this.stemmen.forEach(s => { if (s.noot === noot && s.fase !== 3) s.uit(); });
    }
    alles() { this.lijst = []; this.stemmen.forEach(s => s.uit()); }
    toon(f) { this.stemmen.forEach(s => { if (s.fase) s.doel = f; }); }
    /* riff: { tempo, lengte (in zestienden), noten: [[tijd, noot, duur], ...] } */
    riff(r) { this.alles(); this.riffje = r; this.rp = 0; this.rs = -1; this.los = []; }

    klavier() {
      const p = this.p, sr = this.sr; let uit = 0;
      if (this.riffje) { const r = this.riffje; this.rp += r.tempo / 15 / sr; const s = Math.floor(this.rp * 4); if (s !== this.rs) { this.rs = s; const q = s / 4; this.los = this.los.filter(([t, n]) => { if (q >= t) { this.uit(n); return false; } return true; }); const m = q % r.lengte; for (const [t, n, d] of r.noten) if (t === m) { this.aan(n, 0.8); this.los.push([q + d, n]); } } }
      this.lt += p.lfo / sr; if (this.lt > 1) this.lt -= 1; const l = p.diepte ? Math.sin(TAU * this.lt) * p.diepte : 0;
      const kort = 1 / sr, da = 1 / Math.max(0.002, p.a) * kort, dd = 1 - Math.exp(-kort * 3.5 / Math.max(0.005, p.d)), dr = 1 - Math.exp(-kort * 3.5 / Math.max(0.008, p.r));
      for (const s of this.stemmen) {
        if (!s.fase) continue;
        if (s.fase === 1) { s.e += da; if (s.e >= 1) { s.e = 1; s.fase = 2; } } else if (s.fase === 2) s.e += (p.s - s.e) * dd; else { s.e -= s.e * dr; if (s.e < 0.0004) { s.fase = 0; s.e = 0; s.fl.s.fill(0); s.di.s.fill(0); continue; } }
        if (s.fase !== 1 && p.s === 0 && s.e < 0.0002) { s.fase = 0; continue; }
        s.f += (s.doel - s.f) * (p.glij ? 1 - Math.exp(-kort * 3 / p.glij) : 0.02); s.t++;
        const f = p.doel === 'toon' && l ? s.f * 2 ** (l / 6) : s.f, br = p.doel === 'breedte' ? Math.min(0.95, Math.max(0.05, 0.5 + l * 0.45)) : p.breedte; let x = 0;
        if (p.fm) { s.fe *= Math.exp(-kort * 3 / p.fmd); s.fp = (s.fp + f * p.fmv * kort) % 1; const dt = f * kort; s.ph[0] = (s.ph[0] + dt) % 1; x = Math.sin(TAU * s.ph[0] + p.fm * (p.fmd > 9 ? 1 : s.fe) * Math.sin(TAU * s.fp)); }
        else { const n = p.aantal; for (let i = 0; i < n; i++) { const plek = n > 1 ? (2 * i / (n - 1) - 1) / 2 : 0, dt = Math.min(0.45, f * (p.ontstem ? 2 ** (plek * p.ontstem / 1200) : 1) * kort); let ph = s.ph[i] + dt; if (ph >= 1) ph -= 1; s.ph[i] = ph; x += p.golf === 'zaag' ? zaag(ph, dt) : p.golf === 'blok' ? blok(ph, dt, br) : p.golf === 'sinus' ? Math.sin(TAU * ph) : p.golf === 'ruw' ? 2 * ph - 1 : lees(p.golf === 'driehoek' ? DRIEHOEK : this.tabel, ph, dt); } x /= Math.sqrt(n); }
        if (p.sub) { const dt = f * 0.5 * kort; s.sub = (s.sub + dt) % 1; x += p.sub * blok(s.sub, dt, 0.5); } if (p.ruis) x += p.ruis * this.toeval();
        if (p.cutoff < 17500 || p.res > 0.02 || p.env) { if (s.t % 8 === 1 || !s.F) { const c = Math.min(17000, Math.max(25, p.cutoff * 2 ** (p.env * s.e + (p.doel === 'filter' ? l * 3 : 0)))); s.F = p.filter === 'diode' ? s.di : s.fl; s.F.stel(c, sr); } x = s.F.stap(x * 0.5, p.res * (p.filter === 'diode' ? 16 : 4.05)) * 2; }
        uit += x * s.e * s.kracht * (p.doel === 'volume' ? 1 - p.diepte * 0.5 + l * 0.5 : 1);
      }
      return uit * 0.3 * p.sterk;
    }

    /* De baslijn: één oscillator, diodeladder, een omhullende voor het filter en een voor het volume. Tijden zoals gemeten aan het origineel: uitsterven 0,2 tot 2 s, met accent altijd 0,2 s, glijden 60 ms. */
    baslijn() {
      const A = this.A, c = this.ac, sr = this.sr, k = 1 / sr; let uit = 0;
      if (c.aan) {
        c.pos += A.tempo / 15 / sr; const s = Math.floor(c.pos), q = c.pos - s, L = c.stappen.length || 16;
        if (s !== c.stap) {
          c.stap = s; const st = c.stappen[s % L], vor = c.stappen[(s + L - 1) % L], gebonden = A.glijAan && vor && vor.aan && vor.glij && s > 0; c.nu = st;
          if (st && st.aan) { c.doel = hz(st.n + A.stem); if (!gebonden || !c.poort) { c.f = gebonden ? c.f : c.doel; c.isacc = st.acc && A.accentAan ? 1 : 0; c.env = 1; c.venv = c.isacc ? 1 : 0.8; c.aanzet = 0; } c.poort = 1; } else c.poort = 0;
          const d = c.drums, m = s % 16; if (d.kick && m % 4 === 0) { c.k = 0; c.kp = 0; } if (d.hat && m % 4 === 2) c.h = 0; if (d.klap && m % 8 === 4) c.c = 0;
        }
        if (c.poort && q > 0.5 && !(c.nu && c.nu.glij && A.glijAan) && A.stappenAan) c.poort = 0;
      }
      c.f += (c.doel - c.f) * (1 - Math.exp(-k / 0.022)); c.aanzet = Math.min(1, (c.aanzet || 0) + k / 0.003);
      const dec = c.isacc ? 0.2 : 0.2 * 10 ** A.decay; c.env *= Math.exp(-k * 3 / dec); c.venv *= A.vormAan ? Math.exp(-k * 3 / 3.5) : 1; c.vol = c.vol || 0; c.vol += ((c.poort ? c.venv : 0) - c.vol) * (1 - Math.exp(-k / (c.poort ? 0.002 : 0.005)));
      const druk = c.isacc * c.env * A.accent * (0.35 + A.res); c.acc += (druk - c.acc) * (1 - Math.exp(-k / (druk > c.acc ? 0.02 : 0.12)));
      const dt = c.f * k; c.ph = (c.ph + dt) % 1; let x = A.golf === 'zaag' ? zaag(c.ph, dt) : blok(c.ph, dt, 0.5) * 0.8;
      if (A.filterAan) { c.n = (c.n || 0) + 1; if (c.n % 8 === 1) { const f0 = 180 * 14 ** A.cutoff; c.fc = Math.min(9000, f0 * 2 ** ((A.vormAan ? A.env * 3.6 * c.env + 1.9 * c.acc : 0))); c.fl.stel(c.fc, sr); } x = c.fl.stap(x * 0.6, A.res * 15.5) * 4; } else x *= 0.5;
      const y = x - c.hx + 0.996 * c.hp; c.hx = x; c.hp = y; x = y * c.vol * (1 + 0.7 * c.isacc * A.accent); if (A.scheur) { const g = 1 + A.scheur * 6; x = Math.tanh(x * g) / (0.35 + 0.65 * Math.tanh(g * 0.6)) * 0.72; } uit += x * 0.36 * A.sterk;
      let dr = 0; if (c.k < 0.45) { c.kp += (46 + 190 * Math.exp(-c.k * 34)) * k; dr += Math.tanh(Math.sin(TAU * c.kp) * 1.6) * Math.exp(-c.k * 9) * 0.55 * Math.min(1, c.k * 900); c.k += k; }
      if (c.h < 0.2) { const r = this.toeval(); c.hs += (r - c.hs) * 0.55; dr += (r - c.hs) * Math.exp(-c.h * 26) * 0.13; c.h += k; }
      if (c.c < 0.3) { const r = this.toeval(); c.bs += (r - c.bs) * 0.28; c.bt += (c.bs - c.bt) * 0.08; const t = c.c; dr += (c.bs - c.bt) * (t < 0.03 ? Math.exp(-(t % 0.01) * 260) : Math.exp(-(t - 0.03) * 17)) * 0.38; c.c += k; }
      return [uit, dr];
    }
    blok(L, R) {
      const n = L.length, B = this.echoB, len = B.length, p = this.p, A = this.A, d = Math.min(len - 1, Math.round(this.sr * 45 / (this.ac.aan ? A.tempo : 126))); 
      for (let i = 0; i < n; i++) {
        const k = this.klavier(), [b, dr] = this.baslijn(), e = B[(this.ei - d + len) % len]; B[this.ei] = k * p.echo + b * A.echo + e * 0.42; this.ei = (this.ei + 1) % len; const m = Math.tanh((k + b + dr) * 1.1), v = Math.tanh(e * 0.8);
        L[i] = 0.86 * m + 0.35 * v; if (R) R[i] = 0.86 * m + 0.55 * v;
      }
    }
    /* reken een stuk uit zonder te spelen */
    static vooraf(patch, noot, sec, los = sec, sr = 44100) { const m = new Motor(sr); m.zet({ ...patch, echo: 0 }); m.aan(noot, 0.8); const uit = new Float32Array(Math.round(sec * sr)), l = Math.round(los * sr); for (let i = 0; i < uit.length; i++) { if (i === l) m.uit(noot); uit[i] = m.klavier(); } return uit; }
  }
  const kM = (w, k) => { const a = [1 - 6 * w * w + w ** 4 + k, 4 * w - 4 * w ** 3]; return (1 + 0) / Math.hypot(...a); };
  const kD = (w, k) => { const a = [w ** 4 / 2 - 10 * w * w + 1 + k, 8 * w - 4 * w ** 3]; return 1 / Math.hypot(...a); };
  /* sterkte van een toon van f hertz na het filter. Volgt uit de overdrachtsfuncties op de pagina. */
  const doorlaat = { moog: (f, fc, k) => kM(f / fc, k), diode: (f, fc, k) => kD(f / fc * Math.SQRT2, k) };
  wereld.Klankmotor = { Motor, BASIS, ACID, hz, tabellen, boventonen, doorlaat, Moog, Diode };

  if (typeof registerProcessor === 'function') registerProcessor('synth', class extends AudioWorkletProcessor {
    constructor() { super(); this.m = new Motor(sampleRate); this.stap = -1; this.port.onmessage = ({ data: [wat, ...a] }) => this.m[wat](...a); }
    process(_, [u]) { this.m.blok(u[0], u[1]); const c = this.m.ac, s = c.aan ? c.stap % 16 : -1; if (s !== this.stap) { this.stap = s; this.port.postMessage(s); } return true; }
  });
})(globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.Klankmotor;
