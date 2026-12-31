/* Kop, didgeridoo zonder didgeridoo, cassettebandje en stemming */
(function () {
  'use strict';
  const { $, Proef, keuze, schakel, schuif, getal, plaatsVan } = Beeld, R = Reken;

  // ---- kop: vier stukken, en luisteren naar één strook van de foto
  const STUKKEN = { rust: ['Thuis na het feest', 'De hoge stipjes zijn een belletje, de vage vlekken akkoorden. Onderaan bonkt een bastrommel, vier keer per maat. Zo klonk hij rond 1992.'], leeg: ['Zonder ritme', 'Twee grote vlekken schuiven over elkaar heen. Je hoort geen ritme waarop je kunt meetellen. In 1994 bracht hij een plaat uit met ruim tweeënhalf uur van zulke muziek.'], hak: ['Te snel om te spelen', 'De verticale strepen zijn trommels. Waar ze tegen elkaar aan kruipen, hoor je een ratel. Eronder ligt gewoon een rustig akkoord. Dit is de aanpak van 1996.'], piano: ['Alleen een piano', 'Elke aanslag is een stapeltje streepjes: de toon zelf met zijn boventonen erboven. Ze doven van boven naar beneden uit. In 2001 zette hij zulke rustige pianostukken op een plaat die verder vol snelle drums staat.'] };
  const STROOK = { alles: [0, 0], laag: [0, 220], midden: [220, 1800], hoog: [1800, 0] };
  let welk = 'rust', strook = 'alles';
  const kop = Proef({ foto: $('f-kop'), knop: $('hoor-kop'), maak: () => R.stukje(welk), na: () => { $('t-kop').textContent = STUKKEN[welk][1]; bedek(); }, beeld: { hoog: 300, bereik: 42 } });
  function bedek() { $('f-kop').querySelectorAll('.buiten').forEach(b => b.remove()); const [a, b] = STROOK[strook], h = f => plaatsVan(f, 'log', 45, 13000) * 100; if (a) $('f-kop').insertAdjacentHTML('beforeend', `<div class="buiten" style="bottom:0;height:${h(a)}%"></div>`); if (b) $('f-kop').insertAdjacentHTML('beforeend', `<div class="buiten" style="top:0;height:${100 - h(b)}%"></div>`); }
  keuze($('k-stuk'), Object.fromEntries(Object.entries(STUKKEN).map(([k, v]) => [k, v[0]])), k => { welk = k; kop.her(true); filter(); }, welk);
  const filter = () => { bedek(); if (kop.klinkt()) Klank.band(...STROOK[strook]); };
  keuze($('k-strook'), { alles: 'Alles', hoog: 'Alleen hoog', midden: 'Alleen midden', laag: 'Alleen laag' }, k => { strook = k; filter(); }, strook); $('hoor-kop').addEventListener('click', filter);

  // ---- didgeridoo
  const did = { mond: false, stem: false, beat: false }, didT = () => { const n = did.mond + did.stem + did.beat; $('t-did').textContent = !n ? 'Eén lage toon van 67 hertz met al zijn boventonen: rechte lijnen, en er verandert niets. Het klinkt als een zoemende koelkast.' : did.mond && did.stem && did.beat ? 'Alles bij elkaar, op 146 tellen per minuut. Er komt geen houten buis en geen adem aan te pas, en toch klinkt het alsof iemand op een didgeridoo speelt.' : did.mond ? 'De lijnen staan nog op dezelfde plek, maar steeds andere worden donker. Dat hoor je als een mond die van oe naar aa gaat. Hieraan herken je het instrument.' : did.stem ? 'Een didgeridoospeler zingt door zijn eigen toon heen. Tussen de lijnen komen er nieuwe bij, en die schuren.' : 'Er zit een beat onder, maar de toon zelf blijft doods.'; };
  const pd = Proef({ foto: $('f-did'), knop: $('hoor-did'), maak: () => R.brom(did), na: didT, beeld: { hi: 3000, bereik: 34, streep: [100, 400, 1600] } });
  schakel($('k-did'), { mond: 'Beweeg de mond', stem: 'Zing erdoorheen', beat: 'Zet de beat eronder' }, did, () => pd.her(true));

  // ---- cassette
  const cs = {}; const pc = Proef({ foto: $('f-cas'), knop: $('hoor-cas'), maak: () => R.cassette(R.stukje('rust'), { dof: cs.dof.v / 100, jengel: cs.jengel.v / 100, sis: cs.sis.v / 100 }), na: () => { const d = cs.dof.v, j = cs.jengel.v, s = cs.sis.v; $('t-cas').textContent = d + j + s < 25 ? 'Schoon als van een computer. Alles staat scherp, en ook een beetje kaal.' : j > 65 ? 'De band loopt zo ongelijk dat de belletjes gaan golven. Mooi of kapot, dat is een kwestie van smaak.' : d > 65 ? 'De bovenkant van de foto is leeg. De bekkens zijn weg, en het klinkt alsof de muziek uit de kamer ernaast komt.' : s > 65 ? 'Over de hele foto ligt een waas: ruis van de band. Je oor went eraan en vergeet het.' : 'Wat doffer, wat ruis, een kleine golving. De losse geluiden mengen beter, alsof ze samen in één kamer zijn opgenomen.'; }, beeld: { bereik: 50 } });
  for (const k of ['dof', 'jengel', 'sis']) cs[k] = schuif(k, v => v === 0 ? 'uit' : v + '%', () => pc.her());
  $('cas-schoon').addEventListener('click', () => { cs.dof.v = cs.jengel.v = cs.sis.v = 0; pc.her(true); }); $('cas-oud').addEventListener('click', () => { cs.dof.v = 55; cs.jengel.v = 30; cs.sis.v = 45; pc.her(true); });

  // ---- stemming
  const REIN = [0, -13.69, 1.96], st = {}; let ander;
  const pt = Proef({ foto: $('f-stem'), knop: $('hoor-stem'), maak: () => { const r = R.akkoord([0, st.terts.v, st.kwint.v]); ander = r.F; return r; }, na: r => { const [a, b, c] = r.F, z = Math.abs(5 * a - 4 * b), k = Math.abs(3 * a - 2 * c), t = st.terts.v, q = st.kwint.v; $('zweef').textContent = `De boventonen botsen ${getal(z, 1)} keer per seconde bij de middelste toon, en ${getal(k, 1)} keer bij de bovenste.`;
    $('t-stem').textContent = z < 0.7 && k < 0.7 ? 'De boventonen vallen samen. Het akkoord staat doodstil, bijna als één toon. Op een piano kan dit niet.' : t === 0 && q === 0 ? 'Zo staat elke piano en elk keyboard. In de foto zie je twee lijnen vlak naast elkaar rimpelen. Je bent het gewend, dus het valt niet op.' : z > 14 || k > 9 ? 'Nu rimpelen de lijnen snel en wordt het korrelig en ongemakkelijk. Luister een halve minuut door, dan kun je eraan wennen en klinkt het minder vals.' : z > 3 || k > 3 ? 'Het akkoord trilt nu een paar keer per seconde. Je hoort beweging, terwijl de drie tonen zelf niet veranderen.' : 'Het akkoord golft langzaam, alsof het ademt. Je hoort beweging, terwijl de drie tonen zelf niet veranderen.'; }, beeld: { lo: 240, hi: 1500, as: 'log', streep: [300, 500, 800, 1200], hoog: 240, bereik: 34 } });
  st.terts = schuif('terts', v => (v > 0 ? '+' : '') + getal(v, 0) + ' cent', () => { zetSt('eigen', true); pt.her(); }); st.kwint = schuif('kwint', v => (v > 0 ? '+' : '') + getal(v, 0) + ' cent', () => { zetSt('eigen', true); pt.her(); });
  const zetSt = keuze($('k-stem'), { piano: 'Zoals een piano', rein: 'Zo zuiver mogelijk', eigen: 'Eigen stemming' }, k => { [st.terts.v, st.kwint.v] = k === 'piano' ? [0, 0] : k === 'rein' ? [-14, 2] : [-37, 21]; pt.her(true); }, 'piano');
})();
