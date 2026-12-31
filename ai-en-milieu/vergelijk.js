/* De kop: eerst schatten, dan elk ding naast elke AI-taak. Een hokje is een vast aantal taken en het totaal klopt met het oppervlak. */
(function () {
  'use strict';
  const { $, vak, woord, maat, bij, keuzes, ICOON, f1 } = window.Teken, C = window.Cijfers, AI = C.KLEUR.ai;
  let ding = 'vlees', taak = 'kort', bekend = false;
  const echt = 2.6 / C.kgPerTaak('kort');

  const gok = () => 10 ** Number($('gok').value);
  $('o-gok').textContent = C.grof(gok());
  $('gok').addEventListener('input', () => { $('o-gok').textContent = C.grof(gok()); if (bekend) oordeel(); });
  function oordeel() {
    const v = gok() / echt, keer = C.grof(v < 1 ? 1 / v : v);
    $('gok-uit').textContent = `Het zijn er ongeveer ${C.grof(echt)}. ` + (v > 0.67 && v < 1.5 ? 'Je zat er dicht bij.' : v < 1 ? `Dat is ${keer} keer zoveel als jij dacht. Eén korte vraag stoot dus minder uit dan je schatte.` : `Jouw schatting was ${keer} keer zo hoog. Eén korte vraag stoot dus meer uit dan je schatte.`);
  }
  $('toon').addEventListener('click', () => { bekend = true; $('vergelijk').hidden = false; oordeel(); dispatchEvent(new Event('resize')); });
  $('vergelijk').hidden = true;

  $('dingen').innerHTML = C.DINGEN.map(d => `<button type="button" data-id="${d.id}" aria-pressed="${d.id === ding}"><svg viewBox="0 0 54 46" aria-hidden="true">${ICOON[d.id](C.KLEUR[d.kleur])}</svg>${d.naam}</button>`).join('');
  $('dingen').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; ding = k.dataset.id; [...$('dingen').children].forEach(b => b.setAttribute('aria-pressed', b === k)); teken(); });
  keuzes($('taken'), C.TAKEN.filter(t => ['kort', 'denk', 'beeld', 'video', 'agent'].includes(t.id)), taak, id => { taak = id; teken(); });

  function teken() {
    const d = C.DINGEN.find(x => x.id === ding), t = C.TAKEN.find(x => x.id === taak), kgT = C.kgPerTaak(taak), n = d.kg / kgT, svg = $('hokjes');
    const b = maat(svg, w => Math.min(w, 520) + 8); if (!b) return;
    const L = Math.min(b, 520) - 32, x0 = (b - L) / 2, y0 = 20, kleur = C.KLEUR[d.kleur];
    let s = '', bijschrift = '';
    if (n >= 1) {
      // hooguit 1.600 hokjes: per hokje 1, 10, 100, 1.000 of meer taken
      let per = 1; while (n / per > 1600) per *= 10;
      const m = n / per, rij = Math.max(1, Math.ceil(Math.sqrt(m))), z = L / Math.sqrt(m), vol = Math.floor(m);
      // De hokjes vullen een vierkant van L bij L; elk hokje heeft exact oppervlak L²/m
      const kol = Math.max(1, Math.round(L / z)), br = L / kol, ho = z * z / br, kier = Math.max(0.6, br * 0.2);
      s += vak(x0, y0, L, L, kleur, 0);
      for (let i = 0; i < vol; i++) s += vak(x0 + (i % kol) * br + kier / 2, y0 + Math.floor(i / kol) * ho + kier / 2, br - kier, ho - kier, AI, 0);
      if (m - vol > 0.02) s += vak(x0 + (vol % kol) * br + kier / 2, y0 + Math.floor(vol / kol) * ho + kier / 2, (br - kier) * (m - vol), ho - kier, AI, 0);
      s += vak(x0, y0, L, L, 'none', 3);
      bijschrift = `Het hele vierkant is ${d.de}: ${C.gewicht(d.kg)} CO₂. Elk blauw hokje is ${per === 1 ? 'één ' + t.los : C.nl(per, 0) + ' ' + t.veel}.`;
      s = `<clipPath id="hok"><rect x="${f1(x0)}" y="${y0}" width="${f1(L)}" height="${f1(L)}"/></clipPath><g clip-path="url(#hok)">${s}</g>` + vak(x0, y0, L, L, 'none', 3);
      $('aantal').textContent = C.grof(n) + ' keer';
      $('aantal-tekst').textContent = `Zoveel keer past de CO₂ van ${art(t)} in de CO₂ van ${d.de}. ${d.som}`;
    } else {
      const k = L * Math.sqrt(n);
      s += vak(x0, y0, L, L, AI, 3) + vak(x0, y0 + L - k, k, k, kleur, 3) + woord(x0 + 16, y0 + 32, t.naam, 16, 'class="vet wit"');
      bijschrift = `Hier is AI groter. Het blauwe vierkant is ${art(t)}: ${C.gewicht(kgT)} CO₂. Het kleine vierkant linksonder is ${d.de}: ${C.gewicht(d.kg)}.`;
      $('aantal').textContent = C.grof(1 / n) + ' keer zoveel';
      $('aantal-tekst').textContent = `Zoveel CO₂ geeft ${art(t)}, vergeleken met ${d.de}. ${d.som}`;
    }
    svg.innerHTML = s; $('hokjes-bij').textContent = bijschrift;
  }
  const art = t => ({ beeld: 'één afbeelding', video: 'één korte video', agent: 'één opdracht aan een agent' })[t.id] || 'één ' + t.los;
  bij(teken);
})();
