/* Eén verbinding tussen twee hersencellen, sterk vergroot en doorgesneden. Je geeft signalen en ziet de verbinding sterker of zwakker worden. */
(function () {
  'use strict';
  const T = window.Teken, M = window.Model, { $ } = T, { bordje } = window.Helder, el = $('p-cel'), uit = $('cel-tekst'), grafiek = $('p-antwoord');
  const BEGIN = 3, MAX = 10; let am = BEGIN, open = false, dop = true, druppels = [], reeks = [], bezig = false;
  const knoppen = ['cel-een', 'cel-samen', 'cel-weinig', 'cel-weer'].map($);
  function teken() {
    const b = el.getBoundingClientRect().width || 640, smal = b < 560; el.setAttribute('viewBox', '0 0 640 420'); el.style.aspectRatio = '640 / 420'; el.style.maxHeight = '480px'; const v = T.vlak;
    let t = T.balk(0, 0, 640, 420, '#edf6f3', 12);
    // zender
    t += v('M284 0V54C276 92 176 88 164 146C158 184 196 196 320 196S482 184 476 146C464 88 364 92 356 54V0Z', '#bfe3f0', T.INK, 3);
    for (let i = 0; i < 9; i++) { const x = 226 + (i % 5) * 46 + (i > 4 ? 22 : 0), y = i > 4 ? 122 : 158; t += T.stip(x, y, 15, '#fff', T.INK, 2) + [[-5, -3], [5, -3], [0, 5]].map(([p, q]) => T.stip(x + p, y + q, 3, T.GEEL, T.INK, 0.8)).join(''); }
    // ontvanger: een doorn die dikker wordt naarmate er meer ontvangers in passen
    const g = (am - BEGIN) * 7, l = 214 - g, r = 426 + g; t += v(`M${l} 262Q${l - 4} 250 ${l + 12} 250H${r - 12}Q${r + 4} 250 ${r} 262C${r + 6} 330 366 322 362 368V420H278V368C274 322 ${l - 6} 330 ${l} 262Z`, '#ffe0b8', T.INK, 3);
    const n = am + 1, stap = (r - l - 44) / (n - 1), midden = Math.floor(n / 2);
    for (let i = 0; i < n; i++) { const x = l + 22 + i * stap;
      if (i === midden) t += T.balk(x - 13, 238, 9, 32, '#3568d4', 3) + T.balk(x + 4, 238, 9, 32, '#3568d4', 3) + (dop ? T.stip(x, 246, 6.5, '#8d98a5', T.INK, 1.5) : T.lijn(`M${x} 240v52m-6 -8l6 9l6 -9`, T.INK, 3));
      else t += T.balk(x - 9, 240, 7, 28, T.ROOD, 3) + T.balk(x + 2, 240, 7, 28, T.ROOD, 3) + (open ? T.lijn(`M${x} 244v36m-4 -6l4 7l4 -7`, T.ROOD, 2.2) : ''); }
    t += druppels.map(([x, y]) => T.stip(x, y, 4.5, T.GEEL, T.INK, 1.2)).join('');
    const maat = Math.max(16, 14.5 / (b / 640)), nm = x => smal ? '' : x, mx = l + 22 + midden * stap;
    t += bordje({ x: 34, y: 60, n: 1, naam: nm('Zender'), naar: [190, 118], maat }) + bordje({ x: 606, y: 60, n: 2, naam: nm('Boodschapperstof'), naar: [434, 158], maat, links: true }) + bordje({ x: 34, y: 216, n: 3, naam: nm('Spleet'), naar: [190, 222], maat }) + bordje({ x: 34, y: 330, n: 4, naam: nm('Ontvangers'), naar: [l + 22, 262], maat }) + bordje({ x: 606, y: 330, n: 5, naam: nm('Slot met dop'), naar: [mx + 8, 264], maat, links: true }) + bordje({ x: 606, y: 388, n: 6, naam: nm('Doorn van de volgende cel'), naar: [350, 384], maat, links: true });
    el.innerHTML = t; tekenG();
  }
  function tekenG() {
    const b = T.svg(grafiek, 130), s = Math.min(46, (b - 40) / 14); let t = T.zeg('Antwoord van de volgende cel, per signaal', 0, 14, { vet: 1 }) + T.lijn(`M0 112H${b}`, T.INK, 1.5);
    reeks.slice(-14).forEach((r, i) => { t += T.balk(i * s + 4, 112 - r.h * 8, s - 10, r.h * 8, r.samen ? T.GEEL : T.ROOD, 3) + T.zeg(r.h, i * s + 4 + (s - 10) / 2, 128, { anker: 'middle', maat: 13 }); });
    grafiek.innerHTML = t;
  }
  async function vuur(samen) {
    const k = T.stil() ? 2 : 14; druppels = []; for (let i = 0; i <= k; i++) { druppels = Array.from({ length: 16 }, (_, j) => [216 + j * 13.6 + Math.sin(j * 5 + i) * 3, 198 + (i / k) * 38 + Math.cos(j * 3) * 5]); if (i === k) { open = true; dop = !samen; } teken(); await T.pauze(28); }
    reeks.push({ h: am, samen }); teken(); await T.pauze(samen ? 420 : 500); open = false; dop = true; druppels = []; teken();
  }
  const doe = async f => { if (bezig) return; bezig = true; knoppen.forEach(k => { k.disabled = true; }); await f(); knoppen.forEach(k => { k.disabled = false; }); bezig = false; };
  $('cel-een').addEventListener('click', () => doe(async () => { await vuur(false); uit.textContent = `Eén signaal. De boodschapperstof opent de rode ontvangers, het blauwe slot blijft dicht. De volgende cel antwoordt met sterkte ${am}, één voor elke rode ontvanger. ${am > BEGIN ? 'In het begin was het antwoord op hetzelfde signaal 3. De verbinding is dus sterker geworden, en uit zulke versterkte verbindingen bestaat een herinnering.' : am < BEGIN ? `In het begin was het antwoord op hetzelfde signaal ${BEGIN}. De verbinding is dus zwakker geworden.` : 'Eén los signaal verandert de verbinding niet. Ze blijft zoals ze was.'}`; }));
  $('cel-samen').addEventListener('click', () => doe(async () => { for (let i = 0; i < 3; i++) await vuur(true); am = Math.min(MAX, am + 3); teken(); uit.textContent = am >= MAX ? 'De doorn is vol. Meer ontvangers passen er in deze tekening niet bij.' : 'Zender en ontvanger vuurden samen. Daardoor schoot de dop uit het slot en stroomde er calcium naar binnen. Voor de ontvangende cel is dat het teken om ontvangers bij te zetten. Geef nu weer één gewoon signaal en vergelijk het staafje met het eerste.'; }));
  $('cel-weinig').addEventListener('click', () => doe(async () => { for (let i = 0; i < 3; i++) await vuur(false); const was = am; am = Math.max(1, am - 2); teken(); uit.textContent = was > am ? 'Lang en traag prikkelen, zonder dat de volgende cel meedoet, haalt ontvangers weg. Ook dat hoort bij leren: verbindingen tussen dingen die niet samen gebeuren, worden zwakker.' : 'Minder ontvangers dan dit tekent de pagina niet.'; }));
  $('cel-weer').addEventListener('click', () => { am = BEGIN; reeks = []; teken(); uit.textContent = 'De verbinding is weer zoals in het begin. Geef één signaal.'; });
  T.opnieuw(teken);

  /* verdieping: wie vuurt eerst? */
  const dt = $('dt'), vs = $('p-volgorde');
  function volg() {
    const b = T.svg(vs, 240), x = d => b / 2 + d / 100 * (b / 2 - 16), y = w => 130 - w * 120, ms = +dt.value, w = M.volgorde(ms), tak = (a, z) => { const p = []; for (let i = a; i <= z; i += 1) p.push([x(i), y(M.volgorde(i))]); return T.kromme(p); };
    vs.innerHTML = T.lijn(`M8 130H${b - 8}M${x(0)} 20V200`, '#9aa8b5', 1.5) + T.lijn(tak(-100, -1), T.GRIJS, 5) + T.lijn(tak(1, 100), T.ROOD, 5) + T.stip(x(ms), y(w), 9, T.GEEL, T.INK, 2.5) + T.zeg('ontvanger eerst', 8, 224) + T.zeg('zender eerst', b - 8, 224, { anker: 'end' }) + T.zeg('sterker', x(0) + 8, 26) + T.zeg('zwakker', x(0) + 8, 196);
    $('o-dt').textContent = `${T.getal(ms)} ms`; $('volgorde-tekst').textContent = ms === 0 ? 'Precies tegelijk: hier geeft de formule geen antwoord en waren de metingen wisselend.' : `${ms > 0 ? 'De zender vuurde eerst, dus hij kan de oorzaak zijn' : 'De ontvanger vuurde al, dus de zender kwam te laat'}. De verbinding verandert met ${w > 0 ? '+' : '−'}${T.getal(Math.abs(w) * 100)} procent na zestig herhalingen.`;
  }
  dt.addEventListener('input', volg); T.opnieuw(volg);
})();
