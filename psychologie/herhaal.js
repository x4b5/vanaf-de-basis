/* Tien beroemde vondsten: wat denkt de lezer, en wat bleef er bij herhaling over. En de la met mislukte onderzoeken. */
(function () {
  'use strict';
  const { $, nl, zet, tekst, lijn, vak, rond, schuif, JIJ, GROEN, GEEL, ROOD, INKT, LIJN, ANDER, WIT, noteer } = T;
  const KLEUR = { ja: GROEN, deels: GEEL, nee: ROOD }, WOORD = { ja: 'Overeind', deels: 'Deels', nee: 'Niet overeind' };
  // [stelling, uitslag, uitleg, eerst, herhaald]; de getallen zijn verschillen in standaardafwijkingen (d)
  const V = [
    ['Een willekeurig getal in de vraag trekt je schatting mee.', 'ja', 'Dit is het anker van de vraag over de baby’s. In 36 groepen met 6.344 mensen was het effect zelfs groter dan in het eerste onderzoek. Er waren vier van zulke vragen; de balk toont de kleinste uitkomst.', 0.93, 1.17],
    ['Wilskracht is een voorraad die opraakt als je haar gebruikt.', 'nee', 'Honderden artikelen steunden dit. Twee grote herhalingen, met 23 en 36 laboratoria, vonden bijna niets.', 0.62, 0.05],
    ['Hetzelfde plan klinkt beter als je zegt hoeveel mensen het redt dan hoeveel er sterven.', 'ja', 'Een plan waarmee 200 van de 600 mensen worden gered, kiest men veel vaker dan een plan waarbij er 400 van de 600 sterven, terwijl dat hetzelfde is. Het effect bleef overeind, wel ongeveer half zo sterk.', 1.13, 0.6],
    ['Twee minuten staan als een baas verandert je hormonen.', 'nee', 'Met 200 mensen in plaats van 42 bleef er van het effect op de hormonen niets over. Mensen zeiden wel dat ze zich iets machtiger voelden.', null, null],
    ['Wie als kleuter op een snoepje kan wachten, doet het later beter op school.', 'deels', 'Bij 918 kinderen was het verband half zo sterk, en het kromp verder toen gezin en omgeving werden meegerekend.', null, null],
    ['Mensen geven een zichtbaar fout antwoord als de groep dat ook doet.', 'ja', 'Asch vond het in de jaren vijftig in ruim een derde van de gevallen. In Zwitserland was het in 2023 nog 33%.', null, null],
    ['Woorden over ouderdom lezen laat je langzamer lopen.', 'nee', 'Toen sensoren de tijd opnamen in plaats van iemand met een stopwatch, verdween het effect. Het kwam terug als de proefleider verwachtte dat mensen langzamer zouden lopen.', null, null],
    ['Een glimp van geld maakt je voorstander van de vrije markt.', 'nee', 'Bij een herhaling met 6.333 mensen was er geen verschil.', 0.8, 0.02],
    ['Karakter hangt samen met hoe je leven loopt.', 'ja', 'Van 78 gepubliceerde verbanden hield 87% stand, met ongeveer driekwart van de sterkte.', null, null],
    ['Mensen kunnen voelen wat er straks gaat gebeuren.', 'nee', 'In 2011 verscheen er bewijs voor in een toptijdschrift, volgens de regels van toen. Zeven herhalingen met 3.289 mensen kwamen op nul uit.', null, 0.04]
  ];
  const kies = {}, wand = $('vondsten');
  wand.innerHTML = V.map((v, i) => `<li data-v="${i}"><p>${v[0]}</p><div class="kies"><button type="button" data-g="ja">Bleef overeind</button><button type="button" data-g="nee">Bleef niet overeind</button></div><div class="uit" hidden></div></li>`).join('');
  function toon(i, g) {
    const v = V[i], li = wand.children[i], uit = li.querySelector('.uit'); li.querySelector('.kies').hidden = true; li.style.setProperty('--rand', KLEUR[v[1]]); li.classList.add('open'); uit.hidden = false;
    const staaf = (n, d, k) => `<div class="meet"><span>${n}</span><i style="width:${Math.max(1.5, 52 * d).toFixed(1)}%;background:${k}"></i><b>${nl(d, 2)}</b></div>`;
    uit.innerHTML = `<p class="oordeel"><b>${WOORD[v[1]]}.</b>${g ? ` Jij zei: ${g === 'ja' ? 'wel' : 'niet'}.` : ''}</p><p>${v[2]}</p>` + (v[3] !== null ? staaf('Eerst', v[3], 'var(--inkt)') + staaf('Herhaald', v[4], KLEUR[v[1]]) : '');
    if (g) { kies[i] = g; stand(); }
  }
  function stand() {
    const n = Object.keys(kies).length, tel = Object.entries(kies).filter(([i]) => V[i][1] !== 'deels'), goed = tel.filter(([i, g]) => V[i][1] === g).length;
    $('vondst-tekst').textContent = n < 10 ? `${n} van de 10 beoordeeld.` : `Je had er ${goed} van de ${tel.length} goed; het snoepje telt niet mee, want die vondst bleef maar deels overeind.`;
    if (n === 10) $('vondst-open').hidden = true;
    if (n === 10) noteer('vondsten', { goed, van: tel.length });
  }
  wand.addEventListener('click', e => { const g = e.target.dataset && e.target.dataset.g; if (g) toon(+e.target.closest('li').dataset.v, g); });
  $('vondst-open').addEventListener('click', () => { V.forEach((_, i) => { if (!kies[i]) toon(i); }); $('vondst-open').hidden = true; });

  // de la
  let zaad = 4; const sd = schuif('la-d', v => nl(v / 100, 2), () => bij()), sn = schuif('la-n', v => v + ' per groep', () => bij()); let alleen = false;
  const plaat = zet('laplaat', b => {
    const o = M.la(60, sn.v, sd.v / 100, M.loterij(zaad)), x = d => 16 + (b - 32) * (d + 1) / 2.6, vol = o.filter(q => q.zichtbaar), bak = {};
    const y0 = 172; let s = tekst(16, 26, 'Uitkomst van 60 onderzoeken', { vet: true }) + lijn(x(-1), y0 + 8, x(1.6), y0 + 8, LIJN, 2);
    o.forEach(q => { const k = Math.round(x(q.d) / 13); bak[k] = (bak[k] || 0) + 1; if (alleen && !q.zichtbaar) return; s += rond(k * 13, y0 - (bak[k] - 1) * 13, 6, q.zichtbaar ? GROEN : WIT, q.zichtbaar ? '' : `stroke="${ANDER}" stroke-width="1.5"`); });
    const e = sd.v / 100, g = vol.length ? M.gem(vol.map(q => q.d)) : null;
    s += lijn(x(e), 40, x(e), y0 + 16, INKT, 3) + tekst(x(e), y0 + 36, 'echt', { vet: true, anker: 'middle' });
    if (g !== null) s += lijn(x(g), 40, x(g), y0 + 16, GROEN, 3, '6 6') + tekst(x(g), y0 + 56, 'wat je leest', { vet: true, anker: 'middle' });
    return { h: 242, s };
  });
  function bij() {
    plaat(); const e = sd.v / 100, z = M.zichtbaar(sn.v, e), o = M.la(60, sn.v, e, M.loterij(zaad)), n = o.filter(q => q.zichtbaar).length;
    $('la-tekst').textContent = `${n} van de 60 onderzoeken ${n === 1 ? 'haalt' : 'halen'} het tijdschrift.` + (n ? ` Wie alleen die leest, ziet een effect van ${nl(M.gem(o.filter(q => q.zichtbaar).map(q => q.d)), 2)}. Het echte effect is ${nl(e, 2)}.` : ' Ze liggen allemaal in een la, dus er valt niets te lezen.') + (e === 0 && n ? ' Er is dus geen effect, en toch staat er een in het tijdschrift.' : '');
    $('kracht-tekst').textContent = `Bij deze stand is de kans dat één onderzoek de grens haalt ${nl(100 * z.kracht)}%. Gemiddeld meldt zo’n geslaagd onderzoek ${nl(z.gemiddeld, 2)}` + (e > 0 ? `, dat is ${nl(z.gemiddeld / e, 1)} keer het echte effect.` : ', terwijl er niets is.');
  }
  $('la-weer').addEventListener('click', () => { zaad++; bij(); });
  $('la-alleen').addEventListener('click', ev => { alleen = !alleen; ev.target.setAttribute('aria-pressed', alleen); bij(); }); bij();
  window.V = V;
})();
