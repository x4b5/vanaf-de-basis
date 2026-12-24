/* De zoekmachine: acht golven, één per kluisje. Dit is het echte zoekrecept van Grover voor drie qubits, volledig doorgerekend. */
(function () {
  'use strict';
  const T = window.Teken, { reeks, f1 } = window.Helder, $ = id => document.getElementById(id), svg = $('machine'), N = 8, BEGIN = 1 / Math.sqrt(N);
  let goed = 0, golf = [], getoond = [], omgekeerd = false, ronde = 0, uitslag = -1, bezig = false, gezien, potjes = 0, raak = 0;
  const gem = a => a.reduce((s, v) => s + v, 0) / N, rond100 = p => Math.abs(p - .125) < 1e-6 ? '12,5' : Math.round(p * 100), pct = v => rond100(v * v);
  const KANS = r => Math.sin((2 * r + 1) * Math.asin(BEGIN)) ** 2;

  function teken(spiegel = 0) {
    const B = svg.clientWidth || 1000, smal = B < 640, b = B / N, midden = smal ? 158 : 200, schaal = smal ? 128 : 165, top = midden + schaal * .9 + 14, k = Math.min(b * .8, 104), kh = k * 1.15, H = top + kh + 40;
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.style.height = H + 'px';
    const m = midden - gem(getoond) * schaal;
    svg.innerHTML = reeks(N, i => {
      const x = b * i + b / 2, stand = uitslag < 0 ? 'dicht' : uitslag === i ? (i === goed ? 'sleutel' : 'leeg') : 'dicht';
      return (i === goed ? T.vak(b * i + 2, 0, b - 4, H, 'rgb(255 225 77 / .34)', 12) : '') + (uitslag >= 0 && uitslag !== i ? '' : T.bult(x, midden, b * .98, getoond[i] * schaal)) +
        T.kluis(x - k / 2, top, k, kh, i + 1, stand) + T.tekst(x, top + kh + 25, uitslag < 0 ? pct(getoond[i]) + '%' : uitslag === i ? 'open' : '', smal ? 13 : 17, 'font-weight="700"');
    }) + T.pad(`M0 ${midden}H${B}`, 'none', 2, T.INKT) +
      (uitslag < 0 ? T.pad(`M0 ${f1(m)}H${B}`, 'none', spiegel ? 5 : 3, T.INKT, 'stroke-dasharray="3 9"') + `<text x="8" y="${f1(m - 9)}" style="font-size:14px;font-weight:600;paint-order:stroke;stroke:#fff;stroke-width:5px">gemiddelde</text>` : '');
  }
  function grafiek() {
    $('rondes').innerHTML = reeks(7, r => `<li class="${gezien.has(r) ? 'gezien' : ''}${r === ronde && !omgekeerd ? ' nu' : ''}"><span class="kolomvak"><i style="height:${gezien.has(r) ? f1(KANS(r) * 100) : 0}%"></i></span><b>${gezien.has(r) ? rond100(KANS(r)) + '%' : '?'}</b><span>${r}</span></li>`);
    $('m-stand').textContent = potjes ? `${raak} van de ${potjes} keer raak` : '';
  }
  const zeg = (t, soort = '') => { $('m-tekst').textContent = t; $('m-tekst').className = 'uitkomst ' + soort; };
  function knoppen() {
    $('omkeren').disabled = $('spiegelen').disabled = $('meten').disabled = bezig || uitslag >= 0;
    $('omkeren').classList.toggle('groot', !omgekeerd && uitslag < 0); $('spiegelen').classList.toggle('groot', omgekeerd && uitslag < 0); $('m-nieuw').classList.toggle('groot', uitslag >= 0);
  }
  function naar(doel, klaar, spiegel) {
    const van = getoond.slice(); golf = doel; bezig = true; knoppen();
    T.loop(650, t => { getoond = van.map((v, i) => v + (doel[i] - v) * t); teken(spiegel); }, () => { getoond = doel.slice(); bezig = false; teken(); knoppen(); klaar(); grafiek(); });
  }
  function nieuw() {
    let g; do g = Math.floor(Math.random() * N); while (g === goed); goed = g;
    golf = Array(N).fill(BEGIN); getoond = golf.slice(); omgekeerd = false; ronde = 0; uitslag = -1; gezien = gezien || new Set([0]);
    teken(); knoppen(); grafiek(); zeg('Alle golven zijn even hoog. Kijk je nu, dan is het raden: 1 op 8.');
  }
  /* Alle standen liggen op één lijn van oneven getallen: plaats 1 is het begin, 3 is na één ronde, -3 is die stand met de
     sleutelgolf omgekeerd. Omkeren maakt van plaats p dus -p, en spiegelen maakt er 2 - p van. */
  const plaats = p => { omgekeerd = p < 0; ronde = (Math.abs(p) - 1) / 2; }, waar = () => (omgekeerd ? -1 : 1) * (2 * ronde + 1);
  $('omkeren').addEventListener('click', () => {
    plaats(-waar());
    naar(golf.map((v, i) => i === goed ? -v : v), () => zeg(!omgekeerd ? 'Weer omgekeerd. Zo ben je terug bij de stap hiervoor.' : golf[goed] < 0 ? 'De golf bij de sleutel staat ondersteboven. De kansen zijn nog precies gelijk, dus kijken helpt nog niet.' : 'De golf bij de sleutel stond omlaag en staat nu weer omhoog.'));
  });
  $('spiegelen').addEventListener('click', () => {
    const m = gem(golf), p = waar(); plaats(2 - p);
    naar(golf.map(v => 2 * m - v), () => {
      if (p === 1) return zeg('Er gebeurt niets. Alle golven staan al precies op het gemiddelde. Keer eerst de sleutelgolf om.', 'let');
      if (p > 1) return zeg('Je hebt je vorige stap ongedaan gemaakt. Zonder omkeren loopt de machine achteruit.', 'let');
      if (ronde < 7) gezien.add(ronde);
      const k = Math.round(KANS(ronde) * 100);
      zeg(ronde === 1 ? `Eén ronde klaar. De verkeerde golven krimpen, de goede groeit. De kans is nu ${k}%. Kijk je al, of doe je nog een ronde?`
        : ronde === 2 ? `Twee rondes klaar: ${k}%. De verkeerde golven zijn bijna uitgedoofd. Kijk nu, of ontdek wat een derde ronde doet.`
        : ronde === 3 ? `Oei, terug naar ${k}%. Je bent te lang doorgegaan. De golven zijn over hun beste punt heen.`
        : ronde === 4 ? `Nog maar ${k}%. Nu is het goede kluisje juist het onwaarschijnlijkst.` : `Ronde ${ronde}: ${k}%. De kans gaat op en neer, zoals een golf dat doet.`, ronde === 2 ? 'ok' : ronde > 2 ? 'let' : '');
    }, 1);
  });
  $('meten').addEventListener('click', () => {
    let r = Math.random(), i = 0; while (i < N - 1 && (r -= golf[i] ** 2) > 0) i++;
    uitslag = i; potjes++; if (i === goed) raak++;
    teken(); knoppen(); grafiek();
    zeg((i === goed ? `Kluisje ${i + 1} gaat open, met de sleutel erin.` : `Kluisje ${i + 1} gaat open. Leeg.`) + (omgekeerd ? ' Je was halverwege een ronde.' : ` Dat was na ${ronde} ${ronde === 1 ? 'ronde' : 'rondes'}.`) + (i === goed ? (ronde === 0 ? ' Puur geluk.' : '') : ronde === 2 && !omgekeerd ? ' Pech: dat gebeurt ongeveer 5 van de 100 keer.' : ' Speel nog eens en kijk op een ander moment.'), i === goed ? 'ok' : 'let');
    vergelijk();
  });
  $('m-nieuw').addEventListener('click', () => { if (!bezig) nieuw(); });
  $('m-honderd').addEventListener('click', () => {
    let r = 0; for (let i = 0; i < 100; i++) r += Math.random() < KANS(2);
    zeg(`De machine speelde honderd potjes en keek steeds na twee rondes. ${r} keer raak.`, 'ok');
  });

  /* ---- jouw potjes naast die van de machine, en hoe dat groeit ---- */
  const AANTAL = [8, 64, 1000, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];
  function vergelijk() {
    const P = window.Potjes, n = AANTAL[$('hoeveel').value], gewoon = (n + 1) / 2, q = Math.max(1, Math.floor(Math.PI / 4 * Math.sqrt(n)));
    $('jij').textContent = P.aantal ? `Jij had bovenaan gemiddeld ${T.getal(P.som / P.aantal, 1)} kluisjes nodig. De machine stelt de vraag “is dit de goede?” maar twee keer.` : 'Je hebt bovenaan nog geen potje uitgespeeld. Gemiddeld zijn daar 4,5 kluisjes voor nodig. De machine stelt de vraag “is dit de goede?” maar twee keer.';
    $('o-hoeveel').textContent = T.getal(n); $('v-gewoon').textContent = T.getal(gewoon, n < 100 ? 1 : 0); $('v-quantum').textContent = T.getal(q);
    $('v-keer').textContent = `${T.getal(gewoon / q, gewoon / q < 10 ? 1 : 0)} keer minder`;
  }
  $('hoeveel').addEventListener('input', vergelijk); addEventListener('potje', vergelijk);
  addEventListener('resize', () => teken());
  nieuw(); vergelijk();
})();
