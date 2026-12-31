/* Vijf theorieën naast elkaar, de test uit 2025, het netwerk van IIT, de dieren en de slotronde. */
(function () {
  'use strict';
  const { $, INK, VOL, GEEL, BLEEK, svg, zeg, lijn, vlak, stip, hol, balk, opnieuw, getal, keuze, klik } = window.Teken, M = window.Model;
  const BREIN = 'M70 178C40 120 78 44 170 34C262 14 372 40 402 112C424 160 404 196 368 204C346 230 300 232 276 212C246 232 210 236 188 214C140 224 88 214 70 178Z', KLEIN = 'M300 224c30 6 66-4 82-18c22 22 2 58-34 60c-32 2-54-18-48-42z', STAM = 'M252 222c14 10 34 8 46 2c0 24 6 44 14 64h-34c-4-24-14-46-26-66z';
  const GEVAL = ['Een beeld flitst voorbij en je merkt niets', 'De kleine hersenen, met de meeste zenuwcellen', 'Een hommel', 'Een taalmodel op gewone computers'];
  const T = [
    { n: 'Omroep', vol: 'Mondiale werkruimte', wie: 'Bernard Baars, Stanislas Dehaene', idee: 'Overal in je brein werken gebieden naast elkaar, elk met een eigen taak. Je wordt je van iets bewust als één zo’n gebied zijn informatie met het hele brein deelt, zoals een omroep. Gebieden voor en achter in de hersenen houden die informatie dan samen even vast.', a: ['Nee. Het bericht is niet omgeroepen.', 'Nee. Ze roepen niets om.', 'Mogelijk, als haar brein ook zo’n omroep heeft.', 'In beginsel mogelijk, als de bouw klopt. Het materiaal maakt niet uit.'],
      teken: stip(120, 120, 13, VOL) + stip(172, 82, 13, VOL) + stip(260, 90, 13, VOL) + stip(352, 130, 13, VOL) + lijn('M120 120C160 40 300 30 352 130M172 82L260 90L352 130M120 120C200 170 280 170 352 130', VOL, 5) },
    { n: 'Lus', vol: 'Terugkerende verwerking', wie: 'Victor Lamme (Amsterdam)', idee: 'Een beeld loopt eerst van achter naar voren door de zichtgebieden. Dat merk je niet. Pas als hogere gebieden terugpraten tegen lagere, ervaar je iets. Zo’n lus achterin is genoeg, ook als je er niets over kunt vertellen.', a: ['Misschien toch wel. Er kan ervaring zijn die je niet kunt melden.', 'Nee. Ze missen zulke lussen.', 'Mogelijk, als er lussen in haar zichtgebieden lopen.', 'Hangt af van echte terugkoppeling. De theorie zegt er weinig over.'],
      teken: stip(378, 140, 14, VOL) + stip(318, 100, 14, VOL) + stip(292, 172, 14, VOL) + lijn('M378 122C366 84 340 84 330 88M316 118C330 140 350 144 362 142M364 156C340 184 320 184 308 178M296 156C300 136 306 122 310 114', VOL, 5) },
    { n: 'Geheel', vol: 'Geïntegreerde informatie (IIT)', wie: 'Giulio Tononi', idee: 'Draai het om: begin bij hoe ervaring is, één geheel met heel veel verschil erin, en vraag welk ding dat kan dragen. Het antwoord is een netwerk dat je niet in losse stukken kunt knippen zonder iets te verliezen. Het zwaartepunt ligt achter in de hersenen.', a: ['Mogelijk. Het gaat om de bouw van het netwerk, niet om wat je kunt melden.', 'Nauwelijks. Ze bestaan uit losse stroken die niet met elkaar praten.', 'Ja, een beetje. Ook een klein geheel telt.', 'Nee, wat het ook zegt. De chips zijn niet als één geheel verbonden.'],
      teken: [[262, 78], [318, 66], [372, 108], [380, 160], [318, 182], [256, 150], [316, 122]].map((p, i, v) => v.slice(i + 1).map(q => lijn(`M${p.join(' ')}L${q.join(' ')}`, VOL, 2.5)).join('') + stip(p[0], p[1], 9, VOL)).join('') },
    { n: 'Opmerken', vol: 'Hogere orde', wie: 'David Rosenthal, Hakwan Lau', idee: 'Zien is nog geen ervaren. Je ervaart iets pas als een ander deel van je brein een beeld vormt van het feit dat je ziet. Dat tweede beeld zit vooral voorin.', a: ['Nee. Je zag het, maar je brein merkte dat niet op.', 'Nee.', 'Twijfelachtig. Dan moet haar brein kunnen bijhouden dát ze iets ziet, en of het dat kan, is onbekend.', 'In beginsel mogelijk, als het zijn eigen toestand volgt.'],
      teken: stip(372, 140, 14, INK) + lijn('M356 132C300 90 210 80 148 96', INK, 4, 'stroke-dasharray="7 7"') + stip(126, 108, 22, 'none', VOL, 6) + stip(126, 108, 9, VOL) },
    { n: 'Voorspelling', vol: 'Het voorspellende brein', wie: 'Anil Seth, Karl Friston, Andy Clark', idee: 'Je brein raadt de hele tijd wat er is, en verbetert zichzelf. Wat je ervaart is de beste gok van dat moment. De diepste gok gaat over je eigen lichaam: leef ik nog, gaat het goed? Dit is eerder een manier van denken over het brein dan een theorie die op één plek wijst.', a: ['Nee. De gok is nooit bijgesteld.', 'Waarschijnlijk niet. Ze voorspellen wel, maar vooral beweging.', 'Mogelijk. Ze heeft een lichaam om in leven te houden.', 'Volgens Seth onwaarschijnlijk: het heeft geen lichaam dat kan sterven.'],
      teken: lijn('M130 96C200 50 300 60 366 118', VOL, 6) + vlak('M372 126l-20-4l14-16z', VOL) + lijn('M360 160C290 190 200 180 140 132', INK, 4, 'stroke-dasharray="7 7"') + vlak('M132 124l20 4l-12 14z', INK) + lijn('M270 176C282 210 296 236 304 278', VOL, 6) }
  ];
  let kies = 0;
  function toon() {
    const t = T[kies]; $('p-theorie').innerHTML = vlak(KLEIN, '#fff', INK, 2.5, 'stroke-dasharray="5 5"') + vlak(STAM, '#fff', INK, 2.5) + vlak(BREIN, BLEEK, INK, 3) + t.teken + zeg('voor', 26, 120, { maat: 15 }) + zeg('achter', 420, 120, { maat: 15 });
    $('th-naam').textContent = t.vol; $('th-wie').textContent = t.wie; $('th-idee').textContent = t.idee; $('th-gevallen').innerHTML = GEVAL.map((g, i) => `<tr><th scope="row">${g}</th><td>${t.a[i]}</td></tr>`).join('');
  }
  keuze($('th-keus'), T.map(t => t.n), i => { kies = i; toon(); }, 0); toon();

  // de test van 2025: eerst voorspellen
  const U = { omroep: 'De omroep kreeg geen gelijk. Voorin was wel te zien óf iemand een gezicht of een ding zag, maar nauwelijks hoe het gedraaid stond, terwijl mensen dat gewoon zagen. En toen het beeld verdween, bleef de verwachte tweede uitbarsting uit.', geheel: 'Het geheel kreeg ook geen gelijk. Achterin bleef de activiteit bij een klein deel van de meetpunten zo lang als het beeld duurde, en dat was voorspeld. Maar de gebieden daar bleven niet de hele tijd in de maat met elkaar, en dat was juist de kern.', geen: 'Precies. Elke theorie had iets goed en iets wezenlijks mis.' };
  keuze($('cog-keus'), ['De omroep', 'Het geheel', 'Geen van beide'], i => { $('cog-uit').hidden = false; $('cog-tekst').textContent = [U.omroep, U.geheel, U.geen][i]; });

  // netwerk van vier cellen
  const n = 4, L = Array.from({ length: n }, () => Array(n).fill(0)), P = [[], [[0, 1], [1, 2], [2, 3]], [[0, 1], [1, 0], [2, 3], [3, 2]], [[0, 1], [1, 2], [2, 3], [3, 0]]], plek = [[110, 90], [350, 90], [350, 290], [110, 290]];
  function net() {
    const u = M.phi(L); let s = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { const [a, b] = plek[i], [c, d] = plek[j], q = Math.hypot(c - a, d - b), ux = (c - a) / q, uy = (d - b) / q, ox = -uy * 13, oy = ux * 13, x1 = a + ux * 40 + ox, y1 = b + uy * 40 + oy, x2 = c - ux * 40 + ox, y2 = d - uy * 40 + oy, aan = L[i][j]; s += `<g class="klik" data-lijn="${i}${j}" role="button" tabindex="0" aria-pressed="${!!aan}" aria-label="Lijn van cel ${i + 1} naar cel ${j + 1}">` + lijn(`M${x1} ${y1}L${x2} ${y2}`, 'transparent', 22) + lijn(`M${x1} ${y1}L${x2 - ux * 8} ${y2 - uy * 8}`, aan ? INK : '#d9d4c4', aan ? 5 : 2, aan ? '' : 'stroke-dasharray="4 8"') + vlak(`M${x2} ${y2}l${-ux * 15 - uy * 8} ${-uy * 15 + ux * 8}l${uy * 16} ${-ux * 16}z`, aan ? INK : '#d9d4c4') + '</g>'; }
    $('p-phi').innerHTML = s + plek.map(([x, y], i) => (u.phi > 0 ? stip(x, y, 30, VOL, INK, 3) : hol(x, y, 30)) + `<text x="${x}" y="${y + 6}" text-anchor="middle" style="font-size:18px;font-weight:600${u.phi > 0 ? ';fill:#20204a' : ''}">${i + 1}</text>`).join('');
    const ga = [0, 1, 2, 3].filter(i => (u.van >> i) & 1).map(i => i + 1), an = [1, 2, 3, 4].filter(i => !ga.includes(i)), en = v => v.length > 1 ? v.slice(0, -1).join(', ') + ' en ' + v[v.length - 1] : v[0];
    $('phi-tekst').textContent = `Het netwerk als geheel weet ${getal(u.heel, 0)} ${u.heel === 1 ? 'bit' : 'bits'} over zijn vorige moment. ` + (u.phi > 1e-9 ? `Elke knip kost iets. De goedkoopste loopt van cel ${en(ga)} naar cel ${en(an)} en kost ${getal(u.phi, 0)} bit. Dit is één geheel.` : `Knip alles door wat van cel ${en(ga)} naar cel ${en(an)} loopt, en er gaat niets verloren. Volgens deze som is er geen geheel, alleen losse delen.`);
  }
  klik($('p-phi'), 'data-lijn', k => { L[k[0]][k[1]] ^= 1; zetN(-1); net(); });
  const zetN = keuze($('phi-keus'), ['Los', 'Keten', 'Twee paren', 'Ring'], i => { L.forEach(r => r.fill(0)); P[i].forEach(([a, b]) => { L[a][b] = 1; }); net(); }, 1); P[1].forEach(([a, b]) => { L[a][b] = 1; }); net();

  // wie nog meer
  const W = [['Katten', 88.6], ['Pasgeboren baby’s', 84.3], ['Vissen', 65.3], ['Vliegen', 34.5], ['Wormen', 24.2], ['Planten', 7.2], ['AI van toen (2020)', 3.4], ['AI van de toekomst', 39.2]], keus = {};
  function dieren() { $('dieren').innerHTML = W.map(([w, p], i) => `<div class="dier"><b>${w}</b><div class="balk">${keus[i] === undefined ? '' : `<i style="width:${p}%"></i>`}</div><div class="rij"><button type="button" data-d="${i}" data-w="1" aria-pressed="${keus[i] === 1}" aria-label="${w}: wel">Wel</button><button type="button" data-d="${i}" data-w="0" aria-pressed="${keus[i] === 0}" aria-label="${w}: niet">Niet</button></div>${keus[i] === undefined ? '' : `<span class="pct">${getal(p, 1)} procent van de filosofen zei ja of neigde ernaar</span>`}</div>`).join(''); }
  $('dieren').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const { d, w } = b.dataset; keus[d] = +w; dieren(); $('dieren').querySelector(`[data-d="${d}"][data-w="${w}"]`).focus(); }); dieren();

  // slotronde: gemeten, omstreden of open
  const Q = [
    ['Je brein verwerkt dingen die jij niet merkt.', 0, 'Dit is in heel veel proeven gevonden, van patiënten als TN tot gemaskeerde cijfers. Hoe diep die verwerking gaat, is wel een punt van discussie.'],
    ['Bewustzijn zit voor in de hersenen.', 1, 'Hierover wordt stevig gevochten. De omroep en de hogere orde zeggen ongeveer ja, de lus en het geheel zeggen nee. De test van 2025 gaf geen winnaar.'],
    ['Sommige mensen die nergens op reageren, volgen toch opdrachten met hun gedachten.', 0, 'Aangetoond bij 60 van de 241 onderzochte patiënten zonder zichtbare reactie.'],
    ['Na het doorsnijden van de hersenbalk wonen er twee personen in één hoofd.', 1, 'Dat de waarneming gesplitst raakt, is gemeten. Of het bewustzijn dan ook splitst, is omstreden.'],
    ['Ooit kan de wetenschap verklaren waarom hersenactiviteit een ervaring oplevert.', 2, 'Onderzoekers vinden wel welke activiteit bij een ervaring hoort, maar niemand heeft laten zien waarom je bij die activiteit iets ervaart. Sommigen denken dat dat ooit lukt, anderen dat de vraag verkeerd gesteld is.'],
    ['Een hommel maakt iets mee.', 2, 'Niemand weet het: hommels gedragen zich soms alsof ze spelen, maar geen enkele meting laat zien of ze daar iets bij ervaren. De Verklaring van New York noemt het voor insecten een reële mogelijkheid, meer niet.']
  ], N = ['Gemeten', 'Omstreden', 'Open'], gegeven = [];
  $('stellingen').innerHTML = Q.map((q, i) => `<div class="stelling"><p><b>${q[0]}</b></p><div class="rij" role="group" aria-label="Hoe zeker is dit?" id="st-${i}"></div><p class="na" id="sn-${i}" aria-live="polite" hidden></p></div>`).join('');
  Q.forEach((q, i) => keuze($('st-' + i), N, k => { if (gegeven[i] === undefined) gegeven[i] = k; const p = $('sn-' + i); p.hidden = false; p.innerHTML = `<span class="soort ${N[q[1]].toLowerCase()}">${N[q[1]].toLowerCase()}</span> ${q[2]}`; if (Object.keys(gegeven).length === Q.length) window.Bewaar.zet('slot', Q.filter((x, j) => x[1] === gegeven[j]).length); }));
})();
