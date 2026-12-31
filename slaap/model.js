/* Het rekenwerk van de slaappagina. Dit bestand gebruikt de browser niet, dus je kunt het ook in Node narekenen:
     node -e "const M=require('./model.js').Model;console.log(M.nacht({bed:23,op:31}).duur)"
   Alle tijden zijn uren na middernacht van dag 1; 23.5 is half twaalf 's avonds, 31 is zeven uur de volgende ochtend.

   Twee-procesmodel (Borbély 1982, parameters van Daan, Beersma en Borbély 1984):
     wakker:  S(t) = 1 − (1 − S0)·e^(−t/18,2)        slapend: S(t) = S0·e^(−t/4,2)
     drempels: H+ = 0,60 + 0,10·C(t)   H− = 0,17 + 0,10·C(t)   met C(t) = sin(2π(t − 11)/24)
   C staat hoog in de avond: daar zit de "verboden zone" waarin inslapen slecht lukt, en laag rond vijf uur 's nachts.

   Cafeïne: één compartiment met eerste-orde opname en afbraak. V = 0,6 l/kg, ka = 1,8/uur (piek na ongeveer 45 minuten).
   Bezetting van de A1-receptor: C/(C + 12,5) mg/l, de IC50 die Elmenhorst e.a. (2012) met PET maten.

   Licht: onderdrukking van melatonine volgt een logistische curve met ED50 24,6 lux (Phillips e.a. 2019).
   De faseverschuiving per uur licht komt uit de curve van St Hilaire e.a. (2012): maximaal 1,75 uur later, 0,45 uur vroeger. */
(function (uit) {
  'use strict';
  const TAU_W = 18.2, TAU_S = 4.2, HOOG = 0.60, LAAG = 0.17, AMP = 0.10, FASE = 11;
  const IC50 = 12.5, KA = 1.8, VD = 0.6, KG = 70, KAPPA = 0.55;
  const ED50 = 24.6, HELLING = 1.4;
  const klem = (v, a, b) => Math.min(b, Math.max(a, v));
  const C = (t, fase = 0) => Math.sin(2 * Math.PI * (t - FASE - fase) / 24);
  const bovendrempel = (t, amp = AMP, fase = 0) => HOOG + amp * C(t, fase);
  const onderdrempel = (t, amp = AMP, fase = 0) => LAAG + amp * C(t, fase);

  /* ---- cafeïne ---- */
  // Eén kop: mg op tijdstip t0. Geeft de concentratie in mg/l op tijdstip t.
  function kopje(mg, t0, t, halfwaarde = 5) {
    if (t <= t0) return 0;
    const ke = Math.LN2 / halfwaarde, v = VD * KG;
    return mg / v * KA / (KA - ke) * (Math.exp(-ke * (t - t0)) - Math.exp(-KA * (t - t0)));
  }
  const cafeine = (kopjes, t, halfwaarde = 5) => kopjes.reduce((s, k) => s + kopje(k.mg, k.t, t, halfwaarde), 0);
  const bezetting = c => c / (c + IC50);

  /* ---- licht ---- */
  const onderdrukking = lux => lux <= 0 ? 0 : 1 / (1 + Math.pow(ED50 / lux, HELLING));
  /* Faseverschuiving in uren per uur licht, afhankelijk van hoeveel uur na het begin van de melatonine (dlmo) het licht valt.
     Positief is later, negatief is vroeger. De sterkte schaalt met de onderdrukking: 8.000 lux telt voor 1. */
  function verschuiving(uurNaDlmo, lux) {
    const u = ((uurNaDlmo % 24) + 24) % 24;
    // tussen 3 uur vóór dlmo (u = 21) en 9 uur erna schuift licht de klok later, daarbuiten vroeger
    const vorm = u <= 9 ? Math.sin(Math.PI * (u + 3) / 12) : -Math.sin(Math.PI * (u - 9) / 12);
    const kracht = onderdrukking(lux) / onderdrukking(8000);
    return (vorm > 0 ? 1.75 : 0.45) * vorm * kracht;
  }

  /* ---- de nacht ----
     bed: hoe laat je in bed gaat, op: hoe laat de wekker gaat (uren, de volgende ochtend telt door: 7 wordt 31),
     kopjes: [{mg, t}], licht: lux in het uur voor bed, S0: slaapdruk bij het opstaan die ochtend. */
  function nacht({ bed = 23, op = 7, kopjes = [], licht = 100, wakkerOm = 7, S0 = 0.25, halfwaarde = 5, gevoelig = 1, tauw = TAU_W, taus = TAU_S, amp = AMP, fase = 0, dut = null } = {}) {
    const eind = op > bed ? op : op + 24, stap = 1 / 60;
    const rij = [];
    let S = S0, slaapt = false, inslaap = null, S_bed = 0, druk_bed = 0, marge_in = 0, wakkers = 0, sinds = 0;
    for (let t = wakkerOm; t <= eind + 0.001; t += stap) {
      const c = cafeine(kopjes, t, halfwaarde), blok = bezetting(c) * gevoelig;
      /* Cafeïne blokkeert de melder, niet de druk zelf: het sein dat de hersenen krijgen is lager dan S. Niet alle slaapdruk
         loopt via adenosine, dus telt de bezetting voor iets meer dan de helft mee (KAPPA, geijkt op de proeven met 400 mg). */
      const sein = S * (1 - KAPPA * blok);
      const dutje = dut && t >= dut.t && t < dut.t + dut.duur; // een dutje slaap je ook als de druk nog onder de drempel ligt
      if (dut && t < bed + stap) slaapt = t < bed && !!dutje;
      if (!slaapt && t >= bed) {
        // in bed: je valt in slaap zodra het sein boven de bovendrempel komt
        if (sein >= bovendrempel(t, amp, fase)) {
          slaapt = true; sinds = t;
          if (inslaap === null) { inslaap = t; S_bed = S; marge_in = sein - bovendrempel(t, amp, fase); } else wakkers++;
        }
      } else if (slaapt && sein <= onderdrempel(t, amp, fase) && t > sinds + 0.4) {
        slaapt = false; // wakker: midden in de nacht, of vanzelf voor de wekker
      }
      if (t >= bed && t < bed + stap) druk_bed = sein - bovendrempel(t, amp, fase);
      rij.push({ t, S, sein, c, blok, slaapt, boven: bovendrempel(t, amp, fase), onder: onderdrempel(t, amp, fase) });
      S = slaapt ? S * Math.exp(-stap / taus) : 1 - (1 - S) * Math.exp(-stap / tauw);
    }
    const inbed = rij.filter(p => p.slaapt && p.t >= bed), slaapuren = inbed.length * stap, laatste = inbed[inbed.length - 1];
    /* Inslapen gaat niet op slag: hoe krapper het sein boven de drempel ligt, hoe langer het duurt. Vijf tot twintig minuten,
       geijkt op wat gezonde slapers in een slaaplaboratorium halen. */
    const basis = 5 + 15 * Math.exp(-6 * Math.max(0, marge_in));
    const netto = Math.max(0, slaapuren - (inslaap === null ? 0 : basis / 60)), cycli = stadia(netto); // de minuten inslapen gaan van de slaap af
    return {
      rij, inslaap, duur: netto, wakkers, waso: inslaap === null ? 0 : Math.max(0, ((laatste ? laatste.t : inslaap) - inslaap - slaapuren) * 60),
      latentie: inslaap === null ? null : (inslaap - bed) * 60 + basis,
      wakker: laatste ? laatste.t : null, S_bed, S_eind: rij[rij.length - 1].S, marge: druk_bed,
      diep: cycli.reduce((s, c) => s + c.n3, 0), rem: cycli.reduce((s, c) => s + c.rem, 0), cycli
    };
  }

  /* ---- de stadia in één nacht ----
     Cycli van ongeveer 90 minuten. In de eerste cycli zit veel diepe slaap (N3), in de laatste veel REM. De verhouding
     volgt de slaapdruk: N3 krijgt het grootste deel van het begin. Uren in, uren uit. */
  function stadia(duur) {
    const cycli = [];
    let over = duur, i = 0;
    while (over > 0.05 && i < 7) {
      const vol = i === 0 ? 1.3 : 1.55, lang = Math.min(over, vol), deelN3 = Math.max(0, 0.45 - i * 0.12), deelRem = Math.min(0.32, 0.05 + i * 0.075);
      // een afgebroken cyclus houdt zijn begin en mist zijn eind: eerst diep, dan licht, dan REM
      const n3 = Math.min(lang, vol * deelN3), licht = Math.min(lang - n3, vol * (1 - deelN3 - deelRem));
      cycli.push({ n: i + 1, lang, n3, licht, rem: lang - n3 - licht });
      over -= lang; i++;
    }
    return cycli;
  }
  // In welk stadium zit je op tijdstip u uur na het inslapen?
  function stadiumOp(duur, u) {
    let t = 0;
    for (const c of stadia(duur)) {
      if (u < t + c.n3) return 'diepe slaap';
      if (u < t + c.n3 + c.licht) return 'lichte slaap';
      if (u < t + c.lang) return 'REM-slaap';
      t += c.lang;
    }
    // een restje van een paar minuten hoort nog bij de laatste cyclus
    const e = stadia(duur).pop();
    return !e ? 'wakker' : e.rem > 0 ? 'REM-slaap' : e.licht > 0 ? 'lichte slaap' : 'diepe slaap';
  }

  /* ---- twee weken korter slapen ----
     Van Dongen e.a. (2003): wie ten minste ongeveer 15,8 uur wakker is per etmaal, bouwt geen tekort op. Alles daarboven telt op.
     Het aantal uitvallers in de reactietest (lapses) loopt ongeveer recht evenredig met dat opgetelde tekort.
     De ijking: 14 dagen 6 uur in bed geeft ongeveer evenveel uitvallers als één nacht helemaal niet slapen. */
  const WAAK = 15.84, PER_UUR = 0.30, BASIS = 2.4, NACHT_OP = 11.7;
  function tekort(uren, dagen) {
    const per = Math.max(0, 24 - WAAK - uren), op = per * dagen;
    return { per, op, lapses: BASIS + PER_UUR * op, nachten: PER_UUR * op / (NACHT_OP - BASIS), slaapt: uren };
  }
  // Wat je er zelf van merkt, loopt achter: de ervaren slaperigheid springt eerst omhoog en vlakt dan af, bij 4 en 6 uur bijna gelijk
  // (Van Dongen e.a. 2003). De hoogte van de lijn is een schets op de schaal van 1 tot 7.
  const gevoel = op => 1.5 + 2.3 * (1 - Math.exp(-op / 6));

  uit.Model = { C, bovendrempel, onderdrempel, kopje, cafeine, bezetting, onderdrukking, verschuiving, nacht, stadia, stadiumOp, tekort, gevoel, klem, IC50, ED50, WAAK };
})(typeof module === 'object' ? module.exports : window);
