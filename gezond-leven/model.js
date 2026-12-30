/* Rekent alles uit voor de pagina over gezond leven. Geen browser nodig: werkt ook in Node (require('./model.js')).
   Bronnen van de getallen staan in index.html bij de verdieping en onder Verder lezen. */
(function (wereld) {
  'use strict';
  // Kans om binnen een jaar te overlijden, CBS-sterftetafel 2024, mannen en vrouwen, per vijf jaar leeftijd
  const LEEFTIJD = [40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95];
  const MAN = [0.00100, 0.00166, 0.00212, 0.00385, 0.00602, 0.01000, 0.01692, 0.02768, 0.05084, 0.08918, 0.17311, 0.28910];
  const VROUW = [0.00063, 0.00102, 0.00187, 0.00242, 0.00420, 0.00745, 0.01196, 0.01990, 0.03730, 0.06916, 0.14328, 0.25375];
  const TEMPO = LEEFTIJD.map((_, i) => -Math.log(1 - (MAN[i] + VROUW[i]) / 2));

  // sterftetempo op elke leeftijd: tussen de punten recht op een logaritmische schaal, na 95 in hetzelfde ritme door
  function tempo(a) {
    if (a <= 40) return TEMPO[0] * Math.exp((a - 40) * 0.08);
    const i = Math.min(LEEFTIJD.length - 2, Math.floor((a - 40) / 5));
    return Math.exp(Math.log(TEMPO[i]) + (a - LEEFTIJD[i]) / 5 * Math.log(TEMPO[i + 1] / TEMPO[i]));
  }
  // deel dat vanaf `van` nog leeft op leeftijd `tot`; hr(a) vermenigvuldigt het tempo
  const STAP = 0.1;
  function overleving(van, tot, hr) { let som = 0; for (let a = van; a < tot - 1e-9; a += STAP) som += Math.min(3, tempo(a) * hr(a)) * STAP; return Math.exp(-som); }
  // gemiddelde leeftijd bij overlijden voor wie op leeftijd `van` nog leeft
  function eindleeftijd(van, hr) {
    let s = 1, som = 0;
    for (let a = van; a < 115; a += STAP) { const n = s * Math.exp(-Math.min(3, tempo(a) * hr(a)) * STAP); som += (s + n) / 2 * STAP; s = n; }
    return van + som;
  }
  const gewoon = () => 1;
  const verloren = (hr, van = 40) => eindleeftijd(van, gewoon) - eindleeftijd(van, () => hr);

  /* Roken: het tempo ligt 2,8 keer zo hoog (Cho e.a. 2024: bijna drie keer). Na stoppen zakt het extra deel met een tijdconstante
     van 4 jaar weg, zodat ongeveer de helft binnen drie jaar verdwenen is; per jaar roken na je dertigste blijft 1 procent hangen. */
  const ROKER = 2.8;
  const naStoppen = stop => a => { if (a < stop) return ROKER; const rest = Math.min(0.9, 0.01 * Math.max(0, stop - 30)); return 1 + (ROKER - 1) * (rest + (1 - rest) * Math.exp(-(a - stop) / 4)); };
  const winstStoppen = stop => { const van = Math.max(35, stop); return eindleeftijd(van, naStoppen(stop)) - eindleeftijd(van, () => ROKER); };

  // Stappen per dag: sterfte tegenover 2.000 stappen (Ding e.a. 2025, tabel 2)
  const STAPPEN = { 2000: 1, 3000: 0.77, 4000: 0.64, 5000: 0.57, 6000: 0.54, 7000: 0.53, 8000: 0.52, 9000: 0.52, 10000: 0.52, 11000: 0.49, 12000: 0.45 };

  /* Alcohol: matige drinkers sterven in dit model even vaak als mensen die nooit dronken. Gestopte drinkers sterven 1,26 keer zo vaak
     (Zhao e.a. 2023). Hoe gezond lijkt drinken als een deel f van de 'niet-drinkers' eigenlijk gestopt is? */
  const GESTOPT = 1.26;
  const schijn = f => 1 / (1 + f * (GESTOPT - 1));

  // E-waarde (VanderWeele en Ding 2017): hoe sterk moet een verborgen oorzaak zijn om het hele verband te verklaren?
  const eWaarde = rr => { const r = rr < 1 ? 1 / rr : rr; return r + Math.sqrt(r * (r - 1)); };

  // aandeel van de ziektelast in Nederland, in procenten (VTV-2024, RIVM, cijfers over 2022)
  const LAST = { roken: 7.6, bloeddruk: 5.0, lucht: 3.4, alcohol: 3.0, voeding: 2.8, bewegen: 1.8 };

  const Model = { tempo, overleving, eindleeftijd, verloren, gewoon, ROKER, naStoppen, winstStoppen, STAPPEN, GESTOPT, schijn, eWaarde, LAST };
  if (typeof module !== 'undefined') module.exports = Model; else wereld.Model = Model;
})(this);
