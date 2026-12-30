/* Al het rekenwerk van deze pagina, zonder browser: draait ook in Node (node -e "require('./model.js')").
   Bronnen staan in index.html onder Literatuur. */
(function (wereld) {
  'use strict';
  const DAG = 86400;

  /* Ebbinghaus: hoeveel leertijd spaarde hij uit bij het opnieuw leren? Uren na het leren, zijn waarde, en die van Joeri Dros (Murre en Dros 2015, tabel 3). */
  const BESPARING = [[1 / 3, 0.582, 0.472], [1, 0.442, 0.373], [9, 0.358, 0.276], [24, 0.337, 0.317], [48, 0.278, 0.230], [144, 0.254, 0.168], [744, 0.211, 0.041]];
  // zijn eigen formule uit 1885, met t in minuten
  const ebbinghaus = uren => { const m = Math.max(1.0001, uren * 60); return 1.84 / (Math.log10(m) ** 1.25 + 1.84); };

  /* Pavlik en Anderson 2005: elke herhaling laat een spoor na dat vervaagt met een macht van de tijd. Hoe sterker de herinnering
     op dat moment al is, hoe sneller het nieuwe spoor vervaagt. Tijd in seconden; na het eerste uur telt de tijd maar voor h mee, want buiten de les is er minder dat stoort. */
  const P = { a: 0.167, c: 0.232, s: 0.252, tau: -0.669, h: 0.031 };
  const psych = (van, tot) => { const d = tot - van; return Math.max(1, d < 3600 ? d : 3600 + (d - 3600) * P.h); };
  function sporen(momenten) {
    const s = [];
    momenten.forEach(t => { const m = sterkte(s, t); s.push({ t, d: P.a + (m === -Infinity ? 0 : P.c * Math.exp(m)) }); });
    return s;
  }
  function sterkte(s, t) { let som = 0; s.forEach(x => { if (x.t < t) som += psych(x.t, t) ** -x.d; }); return Math.log(som); }
  const kans = m => m === -Infinity ? 0 : 1 / (1 + Math.exp((P.tau - m) / P.s));
  // dagen: leerdagen als hele getallen. Eén leermoment is drie keer langs hetzelfde woord, met een minuut ertussen
  function momenten(dagen) { const n = {}; return [...dagen].sort((x, y) => x - y).flatMap(d => [0, 1, 2].map(() => { n[d] = (n[d] || 0) + 1; return d * DAG + 60 * n[d]; })); }
  const onthouden = (dagen, toets) => kans(sterkte(sporen(momenten(dagen)), toets * DAG + 3600));

  /* Hoeveel losse dingen zitten er in je werkgeheugen? N getoond, H terecht "veranderd", F onterecht "veranderd" (Cowan 2001). */
  const cowanK = (N, H, F) => Math.max(0, N * (H - F));

  /* Vuurvolgorde: verandering van de verbinding bij dt milliseconden tussen zender en ontvanger. Tijdconstanten uit Bi en Wang (2002). */
  const volgorde = dt => dt > 0 ? 0.777 * Math.exp(-dt / 16.8) : dt < 0 ? -0.273 * Math.exp(dt / 33.7) : 0;

  /* Antwoorden nakijken: hoofdletters, accenten en één tikfout maken niet uit. */
  const kaal = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  function afstand(a, b) { let r = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n; } return r[b.length]; }
  const klopt = (antwoord, goed) => { const a = kaal(antwoord), b = kaal(goed); return a.length > 0 && afstand(a, b) <= (b.length > 3 ? 1 : 0); };
  // langste rij letters die in de goede volgorde terugkomt
  function rij(a, b) { a = kaal(a); b = kaal(b); let r = new Array(b.length + 1).fill(0); for (const x of a) { const n = [0]; for (let j = 1; j <= b.length; j++) n[j] = x === b[j - 1] ? r[j - 1] + 1 : Math.max(r[j], n[j - 1]); r = n; } return r[b.length]; }

  const Model = { BESPARING, ebbinghaus, P, sporen, sterkte, kans, momenten, onthouden, cowanK, volgorde, klopt, rij, DAG };
  if (typeof module !== 'undefined' && module.exports) module.exports = Model; else wereld.Model = Model;
})(typeof window === 'undefined' ? globalThis : window);
