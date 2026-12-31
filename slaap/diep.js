/* De rekenmodellen van de verdieping: dezelfde formules, maar met de knoppen eraan. Ze lezen de stand van de hoofdlijn
   (window.Stand) zodat het altijd over jouw nacht gaat. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), M = window.Model;
  const getal = (n, d = 1) => n.toLocaleString('nl-NL', { maximumFractionDigits: d, minimumFractionDigits: d });
  const duur = u => { const n = Math.round(u * 60), h = Math.floor(n / 60), m = n % 60; return m ? `${h} uur en ${m} ${m === 1 ? 'minuut' : 'minuten'}` : `${h} uur`; };
  const uurtje = u => { const h = Math.floor(((u % 24) + 24) % 24), m = Math.round((u % 1) * 60); return `${h}:${String(m).padStart(2, '0')}`; };

  function bij() {
    const bed = Number($('bed').value), op = Number($('op').value), S = window.Stand?.S;
    if (!S) return;

    /* 1. het twee-procesmodel met eigen tijdconstante en klokamplitude */
    const tauw = Number($('tauw').value), amp = Number($('amp').value);
    $('tauw-uit').textContent = getal(tauw) + ' uur'; $('amp-uit').textContent = getal(amp, 2);
    const n = M.nacht({ bed, op, kopjes: window.Stand.kopjes.slice(), tauw, amp, halfwaarde: S.half });
    const gewoon = M.nacht({ bed, op, kopjes: window.Stand.kopjes.slice(), halfwaarde: S.half });
    $('twee-diep').innerHTML = n.inslaap === null
      ? 'Met deze instellingen kom je de bovendrempel niet meer over en val je niet in slaap.'
      : `Met τ<sub>w</sub> = ${getal(tauw)} uur en amplitude ${getal(amp, 2)} val je na ${Math.round(n.latentie)} minuten in slaap (normaal ${Math.round(gewoon.latentie)}) en slaap je ${duur(n.duur)} (normaal ${duur(gewoon.duur)}). ` +
      (amp < 0.02 ? 'Zonder klok eindigt de slaap zodra de druk de vaste ondergrens raakt.' + (n.wakker < n.rij[n.rij.length - 1].t - 0.1 ? ' Hier is dat vroeger dan je wekker.' : '') : tauw < 14 ? 'Als de druk snel oploopt, val je eerder in slaap.' : '');

    /* 2. chronotype: dezelfde golf, verschoven */
    const fase = Number($('fase').value);
    S.fase = fase;
    $('fase-uit').textContent = fase === 0 ? 'gelijk met de klok aan de muur' : `${getal(Math.abs(fase))} uur ${fase > 0 ? 'later' : 'vroeger'}`;
    const v = M.nacht({ bed, op, kopjes: window.Stand.kopjes.slice(), fase, halfwaarde: S.half });
    $('fase-tekst').innerHTML = v.inslaap === null
      ? `Met een klok die ${getal(Math.abs(fase))} uur ${fase > 0 ? 'later' : 'vroeger'} loopt, val je om ${uurtje(bed)} niet in slaap.`
      : `Je valt na ${Math.round(v.latentie)} minuten in slaap (bij een gelijklopende klok ${Math.round(gewoon.latentie)}) en slaapt ${duur(v.duur)}. ` +
      (fase >= 1.5 ? `Je lichaam wil ook ${getal(fase)} uur later opstaan, dus de wekker komt voor je gevoel te vroeg.` : fase <= -1.5 ? 'Met een vroege klok is vroeg opstaan makkelijker, maar krijg je ’s avonds ook eerder slaap.' : '');

    /* 3. cafeïne met je eigen halfwaardetijd */
    const half = Number($('half').value);
    S.half = half;
    $('half-uit').textContent = getal(half) + ' uur';
    const kop = M.cafeine([{ mg: 90, t: 12 }], bed, half);
    const rest = Math.pow(0.5, (bed - 12) / half);
    $('half-tekst').innerHTML = `Van een kop koffie om twaalf uur 's middags zit om ${uurtje(bed)} nog ${Math.round(rest * 100)}% in je bloed: ${getal(kop, 2)} mg per liter, genoeg om ${Math.round(M.bezetting(kop) * 100)}% van de ontvangers voor adenosine bezet te houden. ` +
      (half <= 3 ? 'Zo snel breken rokers cafeïne af.' : half >= 7 ? 'Zo traag gaat het bij wie de pil gebruikt of zwanger is; in de zwangerschap loopt het op tot vijftien uur.' : 'Vijf uur is de gemiddelde waarde bij volwassenen die niet roken.');

    /* 4. licht, een aantal dagen achter elkaar */
    const dagen = Number($('dagen').value), welk = window.Proeven?.wanneer || 'ochtend';
    const punt = { ochtend: 12, avond: 1, nacht: 9 }[welk];
    $('dagen-uit').textContent = dagen + (dagen === 1 ? ' dag' : ' dagen');
    let schuif = 0;
    for (let d = 0; d < dagen; d++) schuif += M.verschuiving(((punt - schuif) % 24 + 24) % 24, 8000);
    const totaal = Math.abs(schuif) < 0.02 ? 'bijna niets' : `${getal(Math.abs(schuif))} uur ${schuif > 0 ? 'later' : 'vroeger'}`;
    $('prc-diep').innerHTML = `Een uur licht van 8.000 lux op ditzelfde moment, ${dagen} ${dagen === 1 ? 'dag' : 'dagen'} achter elkaar, verschuift je klok in totaal <b>${totaal}</b>. ` +
      `Schuift je klok, dan valt hetzelfde uur licht de volgende dag op een ander punt van de curve. Het effect is dan niet elke dag even groot.`;
  }

  ['tauw', 'amp', 'fase', 'half', 'dagen'].forEach(i => $(i).addEventListener('input', () => { bij(); window.Stand?.reken(); window.Stand?.koffie?.(); }));
  window.Diep = { bij };
  bij();
})();
