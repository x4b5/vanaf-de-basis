/* Het bord eten met de glazen diesel, en de kunstmestkraan. */
(function () {
  'use strict';
  const { K, $, getal, pad, vak, rond, tekst, doek, keuze, opnieuw } = T, S = Smil;
  const bord = { brood: 1, kip: 1, kas: 1, veld: 0, sardine: 0, garnaal: 0 };
  let hoog = false, laatst = 'kas';

  function glas(x, y, b, h, vol) {   // y is de bodem
    const s = b * 0.1, rand = f => [x + s * (1 - f), x + b - s * (1 - f)], [l, r] = rand(vol), top = y - h * vol;
    return (vol > 0.004 ? pad(`M${l} ${top}L${r} ${top}L${x + b - s} ${y}L${x + s} ${y}Z`, K.diesel) : '') + pad(`M${x} ${y - h}L${x + s} ${y}L${x + b - s} ${y}L${x + b} ${y - h}`, 'none', 3);
  }
  function teken() {
    const svg = $('glazen'), ml = S.telDiesel(bord, hoog), n = Math.max(1, Math.ceil(ml / 250 - 1e-9));
    const breed = Math.max(120, svg.clientWidth), per = breed < 420 ? 4 : 6, gb = Math.min(82, (breed - 12) / per - 12), gh = gb * 1.25, rijen = Math.ceil(Math.max(n, per) / per), b = doek(svg, rijen * (gh + 16) + 8);
    let uit = ''; for (let i = 0; i < n; i++) uit += glas(4 + (i % per) * ((b - 8 - gb) / (per - 1)), (Math.floor(i / per) + 1) * (gh + 16) - 6, gb, gh, Math.max(0, Math.min(1, ml / 250 - i)));
    svg.innerHTML = uit;
    $('diesel-getal').textContent = ml >= 1000 ? `${getal(ml / 1000, 1)} liter diesel` : `${getal(ml)} milliliter diesel`;
    const km = ml / 1000 / 5 * 100, delen = Object.keys(bord).filter(k => bord[k]).map(k => [k, S.diesel(k, bord[k], hoog)]).sort((a, c) => c[1] - a[1]);
    $('diesel-tekst').textContent = ml ? `Het meeste komt van: ${S.ETEN[delen[0][0]].naam.replace(/^./, c => c.toLowerCase())} (${getal(delen[0][1])} ml). Een dieselauto die 1 op 20 rijdt, komt hier ${getal(km, 1)} kilometer ver op.` : 'Een leeg bord kost niets. Zet er iets op.';
    $('eten-tekst').textContent = S.ETEN[laatst].naam + ': ' + S.ETEN[laatst].waarom;
    $('bord').querySelectorAll('.gang').forEach(g => { const k = g.dataset.e; g.querySelector('b').textContent = bord[k]; g.querySelector('[data-d="-1"]').disabled = !bord[k]; g.querySelector('[data-d="1"]').disabled = bord[k] >= 4; });
  }
  $('bord').innerHTML = Object.entries(S.ETEN).map(([k, e]) => `<div class="gang" data-e="${k}"><span>${e.naam}<small>${e.stuk}, ${e.gram} gram</small></span><div class="teller"><button type="button" data-d="-1" aria-label="Minder: ${e.naam}">−</button><b aria-live="polite"></b><button type="button" data-d="1" aria-label="Meer: ${e.naam}">+</button></div></div>`).join('');
  $('bord').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const k = b.closest('.gang').dataset.e; bord[k] = Math.max(0, Math.min(4, bord[k] + Number(b.dataset.d))); laatst = k; teken(); });
  keuze($('laag-hoog'), { laag: 'Minste energie', hoog: 'Meeste energie' }, 'laag', k => { hoog = k === 'hoog'; teken(); });
  opnieuw(teken);

  function mensen() {
    const deel = Number($('kraan').value) / 100, n = S.gevoed(deel), svg = $('p-mensen'), breed = svg.clientWidth, per = breed < 480 ? 14 : 21, v = breed / per, rijen = Math.ceil(82 / per); doek(svg, rijen * v * 1.45 + 4);
    let uit = ''; for (let i = 0; i < 82; i++) { const x = (i % per + .5) * v, y = Math.floor(i / per) * v * 1.45 + 2, aan = i < Math.round(n / 1e8), kl = aan ? K.ammoniak : K.wit, d = aan ? 0 : 1.6; uit += rond(x, y + v * .28, v * .19, kl, d, K.grijs) + pad(`M${x - v * .3} ${y + v * 1.25}V${y + v * .82}A${v * .3} ${v * .3} 0 0 1 ${x + v * .3} ${y + v * .82}V${y + v * 1.25}Z`, kl, d, K.grijs); }
    svg.innerHTML = uit; $('o-kraan').textContent = getal(deel * 100) + '%';
    $('kraan-tekst').textContent = deel === 1 ? 'Alle kunstmest van nu: genoeg stikstof voor 8,2 miljard mensen. Zet de schuif lager om te zien wat er met minder kunstmest gebeurt.' : `Er is dan stikstof voor ongeveer ${getal(n / 1e9, 1)} miljard mensen. Voor ${getal((S.MENSEN - n) / 1e9, 1)} miljard is er geen eten, als iedereen eet zoals nu en er geen land bij komt.`;
  }
  $('kraan').addEventListener('input', mensen); opnieuw(mensen);
})();
