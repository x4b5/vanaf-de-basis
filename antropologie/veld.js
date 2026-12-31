/* Veldwerk: hoe lang blijf je, wat zegt men en wat doet men, en wanneer is een oog dicht een knipoog. */
(function () {
  'use strict';
  const { ROOD, GIFT, GEEL, INKT, BLEEK, WIT, $, nl, tekst, lijn, pad, rond, vak, zet } = T;

  // --- hoe lang blijf je? Dorp van 280 mensen, landelijke cijfers van 2025
  const INW = 280, DOOD = 173300 / 18.13e6 * INW, GEB = 165900 / 18.13e6 * INW;
  const DUUR = [[1 / 365, 'een dag'], [7 / 365, 'een week'], [1 / 12, 'een maand'], [0.25, 'drie maanden'], [0.5, 'een half jaar'], [1, 'een jaar'], [1.5, 'anderhalf jaar'], [2, 'twee jaar']];
  const ooit = (perJaar, t) => 1 - Math.exp(-perJaar * t), klem = x => Math.max(0, Math.min(1, x));
  const KANS = [['Een avondmaaltijd', () => 1], ['Een begrafenis', t => ooit(DOOD, t)], ['Een geboorte', t => ooit(GEB, t)], ['Sinterklaas', t => klem(t)], ['Sinterklaas, twee keer', t => klem(t - 1)]];
  const s1 = T.schuif('blijf', v => DUUR[v][1], () => tijd());
  const tTijd = zet('blijfplaat', b => {
    const t = DUUR[s1.v][0], smal = b < 560, x0 = smal ? 16 : 230, rij = smal ? 56 : 46, br = b - x0 - (smal ? 70 : 86); let s = '';
    KANS.forEach(([naam, f], i) => {
      const y = 20 + i * rij, p = f(t), by = smal ? y + 22 : y;
      s += tekst(16, smal ? y + 14 : y + 20, naam, { vet: 1 }) + vak(x0, by, br, 26, WIT, 6, BLEEK, 1.5) + vak(x0, by, br * p, 26, p === 1 ? GIFT : '#5fb9b6', 6) + tekst(x0 + br + 10, by + 19, p === 1 ? 'zeker' : p > 0.99 ? '>99%' : p < 0.005 ? '0%' : nl(p * 100, p < 0.1 ? 1 : 0) + '%', { vet: 1 });
    });
    return { h: 20 + KANS.length * rij + 8, s };
  });
  function tijd() {
    tTijd(); const t = DUUR[s1.v][0];
    $('blijf-tekst').textContent = t < 0.05 ? 'Je ziet hoe mensen eten, en vooral hoe ze zich gedragen als er bezoek is.' : t < 0.4 ? 'De kans dat je een begrafenis meemaakt is ' + nl(ooit(DOOD, t) * 100) + '%. Wat mensen met hun doden doen, moet je nu nog navragen.' : t < 1 ? 'Waarschijnlijk heb je nu een begrafenis en een geboorte meegemaakt. De feesten van de andere helft van het jaar ken je alleen uit verhalen.' : t === 1 ? 'Een heel jaar rond: elk feest en elk seizoen één keer. Alleen weet je niet of het dit jaar gewoon ging, of juist vreemd.' : 'Nu kun je vergelijken. Wat vorig jaar vaste regel leek, was misschien een ruzie of een slechte oogst.';
  }

  // --- zeggen en doen: richting van het verschil in het afvalonderzoek
  const WAAR = [['Bier en andere alcohol', 'meer', 'Er lag meer in de bak dan men had opgegeven. De buurten die het minst bier opgaven, gooiden de meeste blikjes weg.'], ['Chips en snoep', 'meer', 'Van ongezond eten gaven mensen minder op dan er in het afval lag.'], ['Fruit', 'minder', 'Fruit werd juist vaker genoemd dan weggegooid. Mensen noemen wat ze zouden willen eten.'], ['Light-frisdrank', 'minder', 'Ook hier minder in de bak dan aan de deur gezegd. Het team noemde dit het Lean Cuisine-syndroom, naar een merk dieetmaaltijden.']];
  const gedaan = {};
  $('zegdoe').innerHTML = WAAR.map((w, i) => `<div class="keuze" data-i="${i}"><span>${w[0]}</span><div class="kies"><button type="button" data-a="meer">Meer in de bak</button><button type="button" data-a="minder">Minder in de bak</button></div><p hidden></p></div>`).join('');
  $('zegdoe').addEventListener('click', e => {
    const k = e.target.closest('[data-a]'); if (!k) return; const vakje = k.closest('.keuze'), i = +vakje.dataset.i, goed = k.dataset.a === WAAR[i][1];
    vakje.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === k)); vakje.classList.toggle('goed', goed); vakje.classList.toggle('mis', !goed);
    const p = vakje.querySelector('p'); p.hidden = false; p.textContent = (goed ? 'Klopt. ' : 'Andersom. ') + WAAR[i][2]; gedaan[i] = goed;
    const n = Object.keys(gedaan).length; $('zegdoe-tekst').textContent = n < 4 ? `${n} van de 4 bekeken.` : 'Niemand hoeft gelogen te hebben. Mensen beschrijven graag de persoon die ze willen zijn. Daarom vraagt een antropoloog niet alleen, maar kijkt en doet ook mee.';
  });

  // --- de knipoog van Ryle en Geertz
  const OOG = { tic: ['een zenuwtrek', 'Een spiertje trekt samen. Er is geen bedoeling, en dus geen boodschap.'], knip: ['een knipoog', 'Iemand geeft je in het geheim een teken: wij weten samen iets. Het werkt alleen omdat jullie allebei die afspraak kennen.'], na: ['iemand die een ander nadoet', 'Iemand anders knipoogde onhandig, en deze persoon doet dat na om hem voor de groep belachelijk te maken. De beweging is nu geen geheim teken meer, maar spot.'], oefen: ['iemand die voor de spiegel oefent', 'Er is niemand om iets te vertellen. Toch heeft de beweging alleen zin omdat er straks iemand zal zijn.'] };
  let oog = null, dicht = 0;
  const tOog = zet('oogplaat', b => {
    const h = 190, cx = b / 2, d = Math.min(120, b * 0.2), y = 92; let s = '';
    const open = x => pad(`M${x - 52} ${y}Q${x} ${y - 46} ${x + 52} ${y}Q${x} ${y + 40} ${x - 52} ${y}Z`, WIT, INKT, 4) + rond(x, y - 2, 18, GIFT, INKT, 3) + rond(x, y - 2, 7, INKT, 'none', 0);
    const toe = x => pad(`M${x - 52} ${y}Q${x} ${y + 34} ${x + 52} ${y}`, 'none', INKT, 5) + [-30, 0, 30].map(q => lijn(x + q, y + 17 - Math.abs(q) * 0.14, x + q * 1.15, y + 30 - Math.abs(q) * 0.14, INKT, 3.5)).join('');
    s += open(cx - d) + (dicht ? toe(cx + d) : open(cx + d));
    s += tekst(cx, 172, b < 420 ? 'Rechteroog dicht, 0,3 seconde.' : 'Rechteroog dicht, 0,3 seconde. Verder beweegt er niets.', { anker: 'middle', maat: b < 420 ? 13 : 15 });
    return { h, s };
  });
  T.rij('oog-kies', [['tic', 'Een tic'], ['knip', 'Een teken'], ['na', 'Een imitatie'], ['oefen', 'Een oefening']], k => {
    oog = k; dicht = 1; tOog(); setTimeout(() => { dicht = 0; tOog(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : 300);
    $('oog-tekst').textContent = `Je ziet ${OOG[k][0]}. ${OOG[k][1]}`;
  });
  tijd();
})();
