/* Alle rekenmodellen van de pagina over tijd. Dit bestand gebruikt geen browser en is dus ook in Node na te rekenen.
   Snelheden van klokken staan overal als verschil met een klok op zeeniveau: +1e-13 betekent dat hij per seconde 1e-13 seconde voorloopt. */
(function (wereld) {
  'use strict';
  const C = 299792458, GM = 3.986004418e14, G0 = 9.80665, R = 6.371e6, OMEGA = 7.292115e-5, LG = 6.969290134e-10, DAG = 86400, JAAR = 365.25 * DAG;

  /* Op de grond telt alleen de hoogte boven zeeniveau. De draaiing van de aarde zit al in de vorm van het zeeniveau verwerkt. */
  const grond = h => G0 * h / (1 + h / R) / C ** 2;
  /* Vliegen: h in meter, v over de grond in m/s, oost van -1 (west) tot 1 (oost), op breedtegraad lat */
  const vlucht = (h, v, oost = 0, lat = 0) => { const draai = OMEGA * R * Math.cos(lat * Math.PI / 180); return { hoogte: grond(h), snelheid: -(v * v + 2 * draai * v * oost) / 2 / C ** 2 }; };
  /* Een cirkelbaan om de aarde op hoogte h: zwaartekracht en snelheid samen */
  const baan = h => LG - 3 * GM / (2 * (R + h) * C ** 2);
  const MAAN = 56.02e-6 / DAG; // Ashby en Patla, 2024

  const gamma = b => 1 / Math.sqrt(1 - b * b);
  /* Heen en weer naar een doel op zoveel lichtjaar, met vaste snelheid b (deel van de lichtsnelheid) */
  const reis = (lichtjaar, b) => { const thuis = 2 * lichtjaar / b; return { thuis, jij: thuis / gamma(b) }; };
  /* Hoeveel het 'nu' op afstand verschuift als je met v m/s loopt; antwoord in dagen */
  const nuSchuif = (v, lichtjaar) => v / C * lichtjaar * 365.25;

  const slinger = (lengte, g) => Math.PI * Math.sqrt(lengte / g); // duur van één zwaai, heen óf terug

  /* Een gas dat je precies kunt terugspoelen. Plaatsen zijn gehele getallen, en elke stap is
     nieuw = 2 × nu − vorige + afgeronde versnelling. Verwissel nu en vorige, en dezelfde regel loopt exact terug (Levesque en Verlet, 1993). */
  const B = 1 << 24, H = B * 0.5; // breedte en hoogte van de doos
  class Gas {
    constructor(n, zaad = 7, links = true) {
      let z = zaad; const toeval = () => { z = (z * 16807) % 2147483647; return z / 2147483647; };
      this.n = n; this.r = B * 0.026; this.x = new Float64Array(n); this.y = new Float64Array(n); this.vx = new Float64Array(n); this.vy = new Float64Array(n);
      const b = links ? B / 2 : B, kol = Math.ceil(Math.sqrt(n * b / H)), rij = Math.ceil(n / kol), v = B * 0.0011;
      for (let i = 0; i < n; i++) {
        const k = i % kol, j = Math.floor(i / kol), a = toeval() * 2 * Math.PI, s = v * (0.6 + 0.8 * toeval());
        this.x[i] = Math.round((k + 0.5 + 0.3 * (toeval() - 0.5)) / kol * b * 0.94 + b * 0.02); this.y[i] = Math.round((j + 0.5 + 0.3 * (toeval() - 0.5)) / rij * H * 0.94 + H * 0.03);
        this.vx[i] = this.x[i] - Math.round(Math.cos(a) * s); this.vy[i] = this.y[i] - Math.round(Math.sin(a) * s); // de vorige plaats
      }
      this.ax = new Float64Array(n); this.ay = new Float64Array(n); this.stap = 0; this.kant = 1;
    }
    krachten() {
      const { n, x, y, ax, ay, r } = this, d2 = 4 * r * r, k = 0.035;
      ax.fill(0); ay.fill(0);
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const dx = x[i] - x[j], dy = y[i] - y[j], q = dx * dx + dy * dy;
          if (q >= d2 || q === 0) continue;
          const d = Math.sqrt(q), f = k * (2 * r - d) / d; ax[i] += f * dx; ay[i] += f * dy; ax[j] -= f * dx; ay[j] -= f * dy;
        }
        if (x[i] < r) ax[i] += k * 2 * (r - x[i]); else if (x[i] > B - r) ax[i] -= k * 2 * (x[i] - B + r);
        if (y[i] < r) ay[i] += k * 2 * (r - y[i]); else if (y[i] > H - r) ay[i] -= k * 2 * (y[i] - H + r);
      }
    }
    vooruit() {
      this.krachten();
      const { n, x, y, vx, vy, ax, ay } = this;
      for (let i = 0; i < n; i++) {
        const nx = 2 * x[i] - vx[i] + Math.round(ax[i]), ny = 2 * y[i] - vy[i] + Math.round(ay[i]);
        vx[i] = x[i]; vy[i] = y[i]; x[i] = nx; y[i] = ny;
      }
      this.stap += this.kant;
    }
    keer() { [this.x, this.vx] = [this.vx, this.x]; [this.y, this.vy] = [this.vy, this.y]; this.stap -= this.kant; this.kant = -this.kant; }
    duw(i, afstand) { const a = Math.round(afstand * B); this.x[i] += a; this.vx[i] += a; }
    links() { let t = 0; for (let i = 0; i < this.n; i++) if (this.x[i] < B / 2) t++; return t / this.n; }
  }

  wereld.Model = { C, GM, G0, R, LG, DAG, JAAR, MAAN, grond, vlucht, baan, gamma, reis, nuSchuif, slinger, Gas, B, H };
})(typeof window === 'undefined' ? globalThis : window);
