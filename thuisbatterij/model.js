/* Rekenmodel van een huis met zonnepanelen en een thuisbatterij, uur voor uur.
   Alle hoeveelheden in kWh. Geen meting maar een nagemaakt jaar; de bronnen staan onderaan de pagina. */
(function (wereld) {
  'use strict';
  const DAGEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  // Aandeel van de jaaropwek per maand, in procenten. Sluit aan bij Milieu Centraal: 3.500 kWh per jaar geeft 15 kWh op een junidag en 2,5 op een decemberdag.
  const ZON_MAAND = [2.7, 4.7, 8.2, 11.5, 13.2, 13, 13, 11.5, 8.8, 5.8, 3, 2.2];
  const ZON_OP = [8.6, 7.8, 6.8, 6.6, 5.8, 5.4, 5.7, 6.4, 7.2, 8, 7.9, 8.6];
  const ZON_ONDER = [17, 17.9, 18.8, 20.7, 21.5, 22, 21.8, 21, 19.9, 18.7, 16.9, 16.5];
  // In de winter gebruik je meer stroom dan in de zomer.
  const GEBRUIK_MAAND = [1.18, 1.12, 1.04, 0.96, 0.91, 0.88, 0.86, 0.87, 0.93, 1.01, 1.1, 1.16];
  const GEBRUIK_UUR = [2.4, 2, 1.9, 1.8, 1.9, 2.2, 3, 4.3, 4.3, 3.8, 3.6, 3.7, 4, 3.8, 3.6, 3.8, 4.6, 6.6, 8, 7.8, 7.2, 6.6, 5.2, 3.6];
  const WEER = [1.7, 0.4, 1.25, 0.25, 1.4]; // vijf dagen op rij: zonnig, grijs, wisselend, regen, zonnig; samen gemiddeld 1
  const RENDEMENT = 0.85; // van elke 100 kWh die erin gaat, komt er 85 uit

  const som = a => a.reduce((x, y) => x + y, 0);

  function zonDag(opwek, maand, weer) {
    const dag = opwek * ZON_MAAND[maand] / som(ZON_MAAND) / DAGEN[maand] * weer;
    const op = ZON_OP[maand], onder = ZON_ONDER[maand];
    const vorm = Array.from({ length: 24 }, (_, u) => {
      const t = (u + 0.5 - op) / (onder - op);
      return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t) ** 1.6;
    });
    const totaal = som(vorm);
    return vorm.map(v => v / totaal * dag);
  }

  function gebruikDag(verbruik, maand) {
    const dag = verbruik / 365 * GEBRUIK_MAAND[maand] / (som(GEBRUIK_MAAND) / 12);
    return GEBRUIK_UUR.map(u => u / som(GEBRUIK_UUR) * dag);
  }

  /* Loopt één dag door. `vol` is wat er bij het begin in de batterij zit; per uur kan hij hooguit half vol of half leeg. */
  function loopDag(zon, gebruik, grootte, vol) {
    const uren = [];
    for (let u = 0; u < 24; u++) {
      const direct = Math.min(zon[u], gebruik[u]);
      const erin = Math.min(zon[u] - direct, grootte - vol, grootte / 2);
      const eruit = Math.min(gebruik[u] - direct, vol * RENDEMENT, grootte / 2);
      vol += erin - eruit / RENDEMENT;
      uren.push({ zon: zon[u], gebruik: gebruik[u], direct, erin, eruit, vol, naarNet: zon[u] - direct - erin, vanNet: gebruik[u] - direct - eruit });
    }
    return uren;
  }

  function loopJaar({ opwek, verbruik, grootte }) {
    const uit = { direct: 0, erin: 0, eruit: 0, naarNet: 0, vanNet: 0 };
    let vol = 0, nummer = 0;
    DAGEN.forEach((aantal, maand) => {
      const gebruik = gebruikDag(verbruik, maand);
      for (let d = 0; d < aantal; d++) {
        const uren = loopDag(zonDag(opwek, maand, WEER[nummer++ % WEER.length]), gebruik, grootte, vol);
        vol = uren[23].vol;
        for (const uur of uren) for (const k in uit) uit[k] += uur[k];
      }
    });
    return uit;
  }

  /* Wat de batterij per jaar scheelt: minder kopen, maar ook minder verkopen. */
  function bespaar({ opwek, verbruik, grootte, koop, verkoop }) {
    const zonder = loopJaar({ opwek, verbruik, grootte: 0 }), met = loopJaar({ opwek, verbruik, grootte });
    const deel = j => opwek ? (opwek - j.naarNet) / opwek : 0;
    return {
      minderKopen: zonder.vanNet - met.vanNet,
      minderVerkopen: zonder.naarNet - met.naarNet,
      euro: (zonder.vanNet - met.vanNet) * koop - (zonder.naarNet - met.naarNet) * verkoop,
      zelfZonder: deel(zonder), zelfMet: deel(met)
    };
  }

  /* Hetzelfde, maar dan per maand: twaalf bedragen. Elke maand begint met een lege batterij. */
  function bespaarMaanden({ opwek, verbruik, grootte, koop, verkoop }) {
    return DAGEN.map((aantal, maand) => {
      const gebruik = gebruikDag(verbruik, maand);
      let vol = 0, euro = 0;
      for (let d = 0; d < aantal; d++) {
        const uren = loopDag(zonDag(opwek, maand, WEER[d % WEER.length]), gebruik, grootte, vol);
        vol = uren[23].vol;
        for (const uur of uren) euro += uur.eruit * koop - uur.erin * verkoop;
      }
      return euro;
    });
  }

  wereld.Batterij = { bespaarMaanden, zonDag, gebruikDag, loopDag, loopJaar, bespaar, RENDEMENT, ZON_OP, ZON_ONDER };
})(typeof window === 'undefined' ? globalThis : window);
