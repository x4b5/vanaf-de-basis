/* Hoeveel mensen er op een slagveld staan, en van hoe ver ze elkaar raken. */
(function () {
  'use strict';
  const { $, K, T, nl, vak, pad, rond, woord, RAND, MIDDEN, maat, bij, keuzes, w, wijd } = window.Teken;
  const DICHT = { oud: ['Oudheid', 100000, 'In de rijen staan soldaten schouder aan schouder. Dit cijfer is lager, omdat de lege ruimte tussen de groepen meetelt. Speren en zwaarden raken alleen wie vlakbij staat, en bevelen worden geroepen.'], nap: ['Napoleon', 4970, 'Musketten en kanonnen. Soldaten staan nog in rijen, want één musket raakt weinig en honderd tegelijk wel.'], burger: ['Amerikaanse Burgeroorlog', 3883, 'Nieuwe geweren hebben spiraalvormige groeven in de loop. Daardoor draait de kogel en raakt hij veel verder doel. Aan het einde van deze oorlog graven de legers zich al in.'], een: ['Eerste Wereldoorlog', 404, 'Machinegeweer en snelvuurkanon. Wie rechtop staat, is een doelwit. Het leger verdwijnt onder de grond.'], twee: ['Tweede Wereldoorlog', 36, 'Tanks, vliegtuigen en radio. Eenheden kunnen ver uit elkaar en toch samenwerken.'], okt: ['Oktoberoorlog 1973', 25, 'Egypte en Syrië vallen Israël aan. Soldaten te voet hebben nu raketten waarmee ze van ver een tank kunnen uitschakelen. Daarom verspreiden de legers zich nog verder.'] };
  let nu = 'oud';
  const cv = $('veld');
  function veld() {
    const b = cv.clientWidth; if (!b) return; const breed = b < 560 ? 250 : 500, h = b / breed * 250, r = Math.min(2, devicePixelRatio || 1), s = b / breed, [naam, d, t] = DICHT[nu], n = d * breed * 250 / 1e6;
    cv.style.height = h + 'px'; cv.width = b * r; cv.height = h * r; const c = cv.getContext('2d'); c.scale(r, r);
    c.strokeStyle = '#e2d8b0'; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) for (let q = 1; q < 5; q++) { c.beginPath(); c.ellipse(b * (.08 + i * .12), h * (.2 + (i * 37 % 61) / 90), q * 26 * s, q * 13 * s, i, 0, 7); c.stroke(); }
    c.fillStyle = '#1f2b33'; let z = 7; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647;
    const m = Math.max(1.6, Math.min(5, s * (n > 3000 ? .8 : 1.6)));
    if (n > 3000) { const st = Math.sqrt(1e6 / d) * s; for (let y = st / 2; y < h; y += st) for (let x = st / 2; x < b; x += st) c.fillRect(x - m / 2, y - m / 2, m, m); }
    else for (let i = 0; i < Math.round(n); i++) { c.beginPath(); c.arc(rnd() * (b - 12) + 6, rnd() * (h - 12) + 6, m, 0, 7); c.fill(); }
    const st = 100 * s; c.fillStyle = '#fff'; c.fillRect(10, h - 40, st + 24, 30); c.fillStyle = '#1f2b33'; c.fillRect(22, h - 18, st, 3); c.font = '600 14px Inter, sans-serif'; c.fillText('100 meter', 22, h - 23);
    $('veld-tekst').textContent = `${naam}: ongeveer ${nl(d)} mensen per vierkante kilometer. Op dit stuk van ${breed} bij 250 meter zijn dat er ${n < 10 ? nl(n, 1) : nl(Math.round(n / (n > 1000 ? 100 : 1)) * (n > 1000 ? 100 : 1))}. ${t}`;
  }
  keuzes($('veld-soort'), Object.entries(DICHT).map(([id, d]) => ({ id, naam: d[0] })), nu, id => { nu = id; veld(); });
  bij(veld);

  const TIJD = [
    ['13.000 jaar geleden', 'Voor de landbouw', 50, 'speer en pijl', 'Op de begraafplaats Jebel Sahaba, aan de Nijl, hebben 41 van de 61 onderzochte skeletten verwondingen. Een deel was genezen, dus het geweld kwam telkens terug. Bij Nataruk in Kenia stierven zo\'n 10.000 jaar geleden minstens tien mensen in één aanval.', 'Of je dit oorlog noemt, hangt af van je definitie. Georganiseerd geweld is in elk geval ouder dan de staat.'],
    ['1274 v.Chr.', 'De eerste rijken', 200, 'boog en strijdwagen', 'Een staat kan belasting heffen, en dus een leger voeden. Bij Kadesh botsen Egypte en het Hettitische rijk. Beslist is er niets. Ongeveer vijftien jaar later sluiten ze een vredesverdrag waarvan de tekst bewaard is.', 'Nieuw: oorlog met schrijvers, voorraden en verdragen.'],
    ['500 v.Chr. – 400', 'Discipline', 300, 'speer, kruisboog, katapult', 'Griekse steden, Rome en de Chinese staten winnen met geoefende rijen soldaten en goede wegen. In China worden al in de vierde eeuw v.Chr. boeren massaal opgeroepen.', 'Nieuw: het grote staande leger. Dat moet eten, dus de oogst van de vijand wordt een doelwit.'],
    ['500 – 1400', 'Paard en muur', 250, 'boog te paard, kruisboog', 'In Europa zijn legers klein en draait oorlog om kastelen. Belegeren is meestal uithongeren. Op de steppe winnen ruiters met pijl en boog. De Mongolen veroveren in de dertiende eeuw gebied van China tot Oost-Europa.', 'Nieuw: legers te paard die grote afstanden snel afleggen, en stenen kastelen die een aanval maanden kunnen ophouden.'],
    ['1400 – 1650', 'Buskruit', 1000, 'kanon en musket', 'In 1453 schieten Ottomaanse kanonnen de muren van Constantinopel stuk. Steden bouwen lage, stervormige wallen, en een beleg duurt weer maanden. Huurlegers leven van het land waar ze doorheen trekken. In de Dertigjarige Oorlog (1618 – 1648) sterven naar schatting 4,5 tot 8 miljoen mensen.', 'Nieuw: oorlog wordt zo duur dat staten er belasting, schulden en ambtenaren voor nodig hebben.'],
    ['1500 – 1900', 'Overzee', 1000, 'scheepskanon', 'Europese landen veroveren met schepen, kruit en plaatselijke bondgenoten grote delen van de wereld. Ziekte, dwangarbeid en honger doden vaak meer mensen dan de wapens. In de Java-oorlog (1825 – 1830) tegen het Nederlandse gezag sterven ongeveer 200.000 Javanen.', 'Nieuw: oorlog en handel op wereldschaal, met heel ongelijke middelen.'],
    ['1793 – 1815', 'Het hele volk', 1000, 'kanon', 'Op 23 augustus 1793 verklaart Frankrijk alle Fransen in dienst van het leger. Honderdduizenden worden opgeroepen. Napoleon trekt ermee door heel Europa. Omdat hij verliezen met nieuwe dienstplichtigen kan aanvullen, durft hij vaker een grote veldslag aan.', 'Nieuw: dienstplicht en vaderlandsliefde. Oorlog wordt van iedereen.'],
    ['1850 – 1914', 'Spoor en fabriek', 3000, 'geweer en stalen kanon', 'Treinen brengen soldaten in dagen naar het front, de telegraaf brengt bevelen. Fabrieken maken wapens in series. In 1864 spreken twaalf landen in Genève af dat gewonden en hun verzorgers met rust worden gelaten.', 'Nieuw: de fabriek achter het leger, en de eerste internationale regels.'],
    ['1914 – 1918', 'Vast in de modder', 10000, 'artillerie', 'Verdedigen is makkelijker dan aanvallen. Op 1 juli 1916 verliest het Britse leger aan de Somme ruim 57.000 mensen, van wie 19.240 sterven. Na 141 dagen is het hooguit elf kilometer verder. Beide kanten samen tellen dan ruim een miljoen doden, gewonden en gevangenen.', 'Nieuw: gifgas, vliegtuigen, tanks, en een heel land dat voor het front werkt.'],
    ['1939 – 1945', 'Overal front', 1.5e6, 'bommenwerper', 'Naar schatting 15 miljoen soldaten en 45 miljoen burgers sterven, onder wie zes miljoen vermoorde Joden. Steden worden zelf doelwit. In Hiroshima en Nagasaki doden twee atoombommen 110.000 tot 210.000 mensen.', 'Nieuw: één vliegtuig met één bom kan een stad vernietigen.'],
    ['1945 – 1990', 'Koud en heet', 1e7, 'kernraket', 'De grote machten bedreigen elkaar met kernwapens en vechten niet rechtstreeks op grote schaal. Elders vechten ze wel mee of leveren ze wapens aan een van de partijen, zoals in Korea, Vietnam, Afghanistan en Angola. In Indonesië, Algerije en andere koloniën vechten mensen zich vrij. Kleine groepen houden daarbij met verrassingsaanvallen een sterker leger jaren bezig.', 'Nieuw: een wapen dat vooral moet afschrikken, en waarvan de bezitters hopen dat ze het nooit hoeven te gebruiken.'],
    ['Nu', 'Drones', 15000, 'kleine drone', 'In Oekraïne maakt een strook van zo\'n 15 kilometer aan elke kant van het front beweging levensgevaarlijk, doordat goedkope drones alles zien. De grootste aanvallen van 2026 kwamen 50 tot 90 meter per dag vooruit, ongeveer zo snel als aan de Somme.', 'Nieuw: ver kijken en precies raken kost nog maar een paar honderd euro.']];
  let j = 0; const ls = $('reik-svg');
  function reik() {
    const [d, k, r, wapen, t, n] = TIJD[j]; $('o-tijd').textContent = d; $('tijd-kop').textContent = k; $('tijd-tekst').textContent = t; $('tijd-nieuw').textContent = n;
    const b = maat(ls, 150); if (!b) return; const L = 24, x = m => L + (Math.log10(m) - 1) / 6 * (b - 2 * L), smal = b < 560;
    const zeg = m => m < 1000 ? nl(m) + ' m' : nl(m / 1000) + ' km', lab = `${wapen}: ongeveer ${zeg(r)}`, half = wijd(lab, 600) * 15 / 2 + 6;
    ls.innerHTML = vak(L, 72, x(r) - L, 14, K.rood, 0, 7) + pad(`M${L} 96H${b - L}`, 'none', 2) + Array.from({ length: 7 }, (_, i) => { const m = 10 ** (i + 1); return pad(`M${x(m)} 90v12`) + (smal && i % 2 ? '' : woord(x(m), 122, zeg(m), 14, i ? i === 6 ? 'text-anchor="end"' : MIDDEN : '')); }).join('')
      + TIJD.map((q, i) => i === j ? '' : rond(x(q[2]), 79, 4.5, K.zand, 1.5)).join('') + rond(x(r), 79, 10, K.geel, 3) + woord(Math.min(b - half, Math.max(half, x(r))), 52, lab, 15, MIDDEN + ' class="vet"') + woord(L, 20, 'Van hoe ver kun je iemand doden?', 14);
  }
  $('tijd').max = TIJD.length - 1; $('tijd').addEventListener('input', () => { j = w('tijd'); reik(); }); bij(reik);

  /* Lanchester */
  const lan = () => { const a = w('leger-a'), q = w('kwal') / 100, bb = 100, A2 = a * a * q, B2 = bb * bb, rest = A2 > B2 ? Math.sqrt((A2 - B2) / q) : Math.sqrt(B2 - A2); $('o-leger-a').textContent = a; $('o-kwal').textContent = nl(q, 1) + ' keer';
    $('lan-uit').textContent = Math.abs(A2 - B2) < 150 ? 'Precies in evenwicht: beide legers zijn op.' : A2 > B2 ? `Oranje is op. Blauw houdt ${nl(rest)} van de ${a} over.` : `Blauw is op. Oranje houdt ${nl(rest)} van de 100 over.`; };
  ['leger-a', 'kwal'].forEach(i => $(i).addEventListener('input', lan)); lan();
})();
