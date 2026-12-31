/* Hoe oorlogen eindigen, en hoe vaak de vrede tien jaar houdt. */
(function () {
  'use strict';
  const { $, K, nl, hokjes, woord, maat, bij, keuzes, legenda } = window.Teken;
  // [naam, aandeel, deel dat na tien jaar nog vrede heeft]
  const BIN = [['Een kant wint', 35, .61], ['Vredesakkoord', 12, .48], ['Wapenstilstand', 12, .47], ['Dooft uit', 41, .31]], TUS = [['Een kant wint', 21], ['Vredesakkoord', 16], ['Wapenstilstand', 30], ['Dooft uit', 33]];
  let nu = 'binnen', macht = false; const svg = $('einde-svg'), WINST = .45;
  function teken() {
    const bin = nu === 'binnen', rij = (bin ? BIN : TUS).map(([n, a, v]) => [n, a, bin ? Math.round(a * (macht ? v ** WINST : v)) : a]), houdt = rij.reduce((s, r) => s + r[2], 0);
    $('macht').hidden = !bin; $('macht').setAttribute('aria-pressed', macht); $('macht').textContent = macht ? 'Haal de vredesmacht weg' : 'Stuur overal een vredesmacht';
    legenda($('einde-legenda'), bin ? [[K.groen, 'na tien jaar nog vrede'], [K.rood, 'binnen tien jaar weer oorlog', 1]] : [[K.grijs, 'geëindigde oorlog; of de vrede standhield, is hier niet geteld']]);
    $('einde-tekst').textContent = !bin ? 'Van de 63 oorlogen tussen landen van 1946 tot 2005 eindigde ongeveer een op de vijf met een duidelijke winnaar. Een echt vredesakkoord was nog zeldzamer. Meestal stopte het schieten zonder dat de ruzie voorbij was. Noord- en Zuid-Korea hebben sinds 1953 een wapenstilstand en nog steeds geen vredesverdrag.'
      : macht ? `Met deze som houden er ongeveer ${houdt} van de 100 stand. Dat is eigen rekenwerk: een studie van 115 burgeroorlogen vond dat vredestroepen de kans op een nieuwe oorlog met ruim de helft verkleinen. In het echt gaan ze niet overal heen, en niet elk land laat ze toe.`
        : `Ongeveer ${houdt} van de 100 burgeroorlogen bleven tien jaar weg. Een overwinning houdt het vaakst stand, maar zegt niets over hoe het de verliezers vergaat. Na vijf jaar vechten wint bijna niemand meer.`;
    const b = maat(svg, b => b < 640 ? 4 * 124 + 8 : 250); if (!b) return; const smal = b < 640, m = smal ? Math.min(25, (b - 32) / 14) : Math.min(24, (b / 4 - 24) / 8), per = smal ? 14 : 7;
    svg.innerHTML = rij.map(([n, a, v], i) => { const x = smal ? 16 : 16 + i * (b - 16) / 4, y = smal ? 8 + i * 124 : 14; return woord(x, y + 18, n, 16, 'class="vet"') + woord(x, y + 38, bin ? `${a} van de 100, ${v} houden stand` : `${a} van de 100`, 14) + hokjes(a, x, y + 48, per, m, 3.5, bin ? K.groen : K.grijs, 0).replace(/<rect[^>]*>/g, (r, p) => r) .split('/>').slice(0, a).map((r, j) => j < v ? r + '/>' : r.replace(/fill="[^"]+"/, `fill="#fff" stroke="${K.rood}" stroke-width="2.5"`) + '/>').join(''); }).join('');
  }
  keuzes($('einde-soort'), [{ id: 'binnen', naam: 'Oorlogen binnen een land' }, { id: 'tussen', naam: 'Oorlogen tussen landen' }], nu, id => { nu = id; teken(); });
  $('macht').addEventListener('click', () => { macht = !macht; teken(); }); bij(teken);
})();
