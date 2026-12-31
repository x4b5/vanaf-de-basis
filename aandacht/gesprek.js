/* Een gesprek in vier beurten. Elk antwoord legt de aandacht ergens: bij haar, bij jou of bij de oplossing. */
(function () {
  'use strict';
  const { $, INK, GROEN, BLEEK, zeg, vlak, stip, stift, svg, opnieuw } = window.Teken;
  /* soort: 0 bij haar, 1 bij jou, 2 bij de oplossing */
  const G = [
    ['Ik slaap de laatste tijd zo slecht.', [['O, ik ook. Gisteren lag ik om vier uur nog wakker.', 1, 'Vier uur, jee. Vervelend voor je.'], ['Je moet na drie uur geen koffie meer drinken.', 2, 'Ja, dat zal wel.'], ['Waar lig je dan wakker van?', 0, 'Van mijn werk, denk ik. Ik lig steeds hetzelfde gesprek over te doen.', 'Ze ligt wakker van een gesprek op haar werk.']]],
    ['En overdag ben ik dan nergens met mijn hoofd bij.', [['Waar ben je dan met je gedachten?', 0, 'Bij een gesprek met mijn leidinggevende. Hij zei dat ik minder betrokken lijk.', 'Haar leidinggevende vindt haar minder betrokken.'], ['Er zijn apps die je helpen met concentreren.', 2, 'O. Stuur maar een keer door.'], ['Moet je mij horen, ik vergat gisteren mijn eigen fiets.', 1, 'Haha, echt?']]],
    ['Het is ook gewoon veel, de laatste maanden.', [['Bij ons op het werk is het ook een gekkenhuis.', 1, 'Ja, overal hè.'], ['Wat komt er allemaal op je af?', 0, 'Mijn vader gaat achteruit. Ik rijd drie keer per week naar hem toe. Op mijn werk weet niemand dat.', 'Haar vader is ziek, en op het werk weet niemand dat.'], ['Dan moet je eens leren nee te zeggen.', 2, 'Tja. Zo makkelijk is dat niet.']]],
    ['Nou ja. Het gaat wel weer over.', [['Vast wel. Na regen komt zonneschijn.', 2, 'Precies. Goed, ik moet weer eens.'], ['Ik ben er nog niet van overtuigd. Hoe is het voor je?', 0, 'Zwaar, eigenlijk. Fijn dat je het vraagt.', 'Ze vindt het zwaar, en had dat nog niet gezegd.'], ['Ja, bij mij ging het ook vanzelf over.', 1, 'Gelukkig maar. Goed, ik moet weer eens.']]]
  ];
  let beurt = 0, licht = 0, keuzes = [], weet = [];
  const beeld = () => { const el = $('p-gesprek'), b = svg(el, 170), xs = [b * .2, b * .8, b * .5], n = ['zij', 'jij', 'de oplossing']; const p = (x, k) => vlak(`M${x - 38} 132Q${x - 34} 84 ${x} 84Q${x + 34} 84 ${x + 38} 132Z`, k, INK, 3) + stip(x, 58, 24, '#f3cfae', INK, 3); el.innerHTML = stift(xs[licht] - 62, 18, 124, 122) + p(xs[0], '#8fb4ff') + p(xs[1], '#ffd2a6') + vlak(`M${xs[2] - 24} 84h48v48h-48z`, BLEEK, INK, 3) + zeg('?', xs[2], 118, { anker: 'middle', maat: 28, vet: 1 }) + xs.map((x, i) => zeg(n[i], x, 160, { anker: 'middle', vet: i === licht })).join(''); };
  function toon() {
    const v = $('gesprek-vak');
    if (beurt >= G.length) {
      const n = [0, 1, 2].map(s => keuzes.filter(k => k === s).length); window.Bewaar.zet('gesprek', n);
      v.innerHTML = `<p class="uitkomst">De aandacht lag ${n[0]} keer bij haar, ${n[1]} keer bij jou en ${n[2]} keer bij de oplossing.</p><p><b>Wat je nu weet:</b></p>${weet.length ? `<ul>${weet.map(w => `<li>${w}</li>`).join('')}</ul>` : '<p>Dat ze slecht slaapt. Dat wist je al na haar eerste zin.</p>'}<div class="rij"><button type="button" class="doe">Voer het gesprek opnieuw</button></div>`;
      v.querySelector('button').addEventListener('click', () => { beurt = licht = 0; keuzes = []; weet = []; toon(); beeld(); }); return;
    }
    const [zin, op] = G[beurt]; v.innerHTML = `<p class="zij">${zin}</p><div class="antw"></div>`;
    op.forEach(([t, s, r, w]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', () => { licht = s; keuzes.push(s); if (w) weet.push(w); beeld(); v.innerHTML = `<p class="zij">${zin}</p><p class="jij">${t}</p><p class="zij">${r}</p><div class="rij"><button type="button" class="doe">Verder</button></div>`; const k = v.querySelector('button'); k.focus({ preventScroll: true }); k.addEventListener('click', () => { beurt++; toon(); v.querySelector('button').focus({ preventScroll: true }); }); }); v.lastChild.append(b); });
  }
  toon(); opnieuw(beeld);
})();
