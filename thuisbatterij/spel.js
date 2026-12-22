/* Het spel: stuur de batterij in acht blokken van drie uur. Alle 6.561 mogelijke dagen worden doorgerekend, zodat je ziet hoe dicht je bij de beste zit. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), B = window.Batterij;
  const GROOTTE = 5, PER_BLOK = 2.5, BELASTING = 0.106, OPSLAG = 0.02; // euro per kWh, met btw
  // Kale uurprijzen, door ons bedacht: 's zomers rond de middag bijna niets, 's avonds duur.
  const DAGEN = {
    zomer: { maand: 5, weer: 1.2, kaal: [0.09, 0.085, 0.1, 0.02, -0.02, 0.04, 0.17, 0.12] },
    winter: { maand: 11, weer: 0.8, kaal: [0.07, 0.065, 0.14, 0.12, 0.1, 0.17, 0.24, 0.11] }
  };
  const STANDEN = ['Wacht', 'Laad', 'Geef'];
  let dag = 'zomer', plan = Array(8).fill(0), pogingen = 0, best;
  const euro = x => (x < -0.004 ? '−' : '') + '€\u00a0' + Math.abs(x).toFixed(2).replace('.', ',');
  const cent = x => Math.round(x * 100);

  function blokken() {
    const d = DAGEN[dag], zon = B.zonDag(3500, d.maand, d.weer), huis = B.gebruikDag(3000, d.maand);
    return d.kaal.map((k, i) => ({
      zon: zon.slice(i * 3, i * 3 + 3).reduce((a, b) => a + b), huis: huis.slice(i * 3, i * 3 + 3).reduce((a, b) => a + b),
      koop: k * 1.21 + BELASTING + OPSLAG, verkoop: k
    }));
  }
  function reken(bl, p) {
    let vol = 0, kosten = 0;
    const loop = bl.map((b, i) => {
      let saldo = b.huis - b.zon; // boven nul: kopen
      if (p[i] === 1) { const x = Math.min(PER_BLOK, GROOTTE - vol); vol += x; saldo += x; }
      if (p[i] === 2) { const x = Math.min(PER_BLOK, vol); vol -= x; saldo -= x * B.RENDEMENT; }
      kosten += saldo > 0 ? saldo * b.koop : saldo * b.verkoop;
      return vol;
    });
    return { kosten, loop };
  }
  function zoekBest(bl) {
    let k = Infinity;
    for (let n = 0; n < 6561; n++) { const p = []; for (let i = 0, r = n; i < 8; i++, r = Math.floor(r / 3)) p.push(r % 3); k = Math.min(k, reken(bl, p).kosten); }
    return k;
  }

  function toon() {
    const bl = blokken(), uit = reken(bl, plan), zonder = reken(bl, Array(8).fill(0)).kosten;
    if (best === undefined) best = zoekBest(bl);
    const winst = zonder - uit.kosten, top = zonder - best;
    const zonTop = Math.max(...bl.map(b => b.zon), 1);
    $('spelbord').innerHTML = bl.map((b, i) => `<button type="button" class="blok s${plan[i]}" data-i="${i}" aria-label="${i * 3} tot ${i * 3 + 3} uur, stroom kost ${cent(b.koop)} cent, nu: ${STANDEN[plan[i]]}. Klik om te wisselen.">
      <span class="tijd">${i * 3}–${i * 3 + 3}</span>
      <span class="zonvak"><i style="transform:scale(${Math.sqrt(b.zon / zonTop).toFixed(2)})"></i></span>
      <span class="prijs"><i style="height:${Math.max(4, b.koop / 0.45 * 100).toFixed(0)}%"></i></span>
      <span class="cent">${cent(b.koop)} ct</span>
      <span class="accu"><i style="height:${uit.loop[i] / GROOTTE * 100}%"></i></span>
      <b>${STANDEN[plan[i]]}</b></button>`).join('');
    const score = Math.round(Math.max(0, winst) / top * 100);
    $('spel-winst').textContent = euro(winst);
    $('spel-best').textContent = euro(top);
    $('spel-balk').style.width = score + '%';
    $('spel-pogingen').textContent = pogingen;
    $('spel-tekst').textContent = !pogingen ? 'Klik op een blok: eerst Laad, dan Geef, dan weer Wacht.'
      : score >= 100 ? 'Beter kan niet. Dit is de beste dag van alle 6.561 mogelijkheden.'
      : winst < -0.004 ? 'Je maakt de dag duurder. Laad je op een duur moment, of laad je zonder daarna iets te geven?'
      : score < 50 ? 'Het begin is er. Kijk waar de prijs het laagst is, en waar het hoogst.'
      : score < 85 ? 'Goed bezig. Raakt de batterij helemaal vol, en ook weer leeg?'
      : 'Bijna. Nog één of twee blokken kunnen beter.';
  }
  $('spelbord').addEventListener('click', e => {
    const k = e.target.closest('.blok'); if (!k) return;
    const i = Number(k.dataset.i); plan[i] = (plan[i] + 1) % 3; pogingen++; toon();
    $('spelbord').children[i].focus();
  });
  document.querySelectorAll('[data-spel]').forEach(k => k.addEventListener('click', () => {
    dag = k.dataset.spel; plan = Array(8).fill(0); pogingen = 0; best = undefined;
    document.querySelectorAll('[data-spel]').forEach(x => x.setAttribute('aria-pressed', x === k)); toon();
  }));
  $('spel-wis').addEventListener('click', () => { plan = Array(8).fill(0); pogingen = 0; toon(); });
  toon();
})();
