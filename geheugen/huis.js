/* Een geheugenpaleis in een opengewerkt huis: acht plekken, acht dingen, dezelfde wandeling terug. */
(function () {
  'use strict';
  const T = window.Teken, M = window.Model, B = window.Bewaar, { $ } = T, { bordje } = window.Helder;
  const PLEK = [
    { n: 'de deurmat', spot: [92, 372] }, { n: 'de kapstok', spot: [150, 270] }, { n: 'de bank', spot: [262, 350] }, { n: 'het fornuis', spot: [508, 336] },
    { n: 'de trap', spot: [396, 312] }, { n: 'het bad', spot: [500, 176] }, { n: 'het bed', spot: [250, 172] }, { n: 'de zolder', spot: [320, 72] }];
  const DING = ['tandpasta', 'paspoort', 'uien', 'postzegels', 'zaklamp', 'spijkers', 'kaarsen', 'melk', 'paraplu', 'batterijen', 'pindakaas', 'plakband'];
  const VOORBEELD = { tandpasta: 'de tandpasta spuit eronder vandaan', paspoort: 'je paspoort is zo groot als een deur', uien: 'de uien liggen te huilen', postzegels: 'er plakken van boven tot onder postzegels op', zaklamp: 'een zaklamp schijnt recht in je gezicht', spijkers: 'de spijkers steken er rechtop uit', kaarsen: 'er branden honderd kaarsen tegelijk', melk: 'de melk stroomt er in golven vanaf', paraplu: 'een paraplu klapt steeds open en dicht', batterijen: 'de batterijen rollen onder je voeten', pindakaas: 'er zit overal pindakaas en je blijft plakken', plakband: 'er zit tien meter plakband omheen' };
  const el = $('p-huis'), tekst = $('huis-tekst'), knop = $('huis-knop'), form = $('huis-form'), inp = $('huis-in'); let dingen = [], i = -1, fase = 'rust', goed = [];
  function teken() {
    const b = el.getBoundingClientRect().width || 640; el.setAttribute('viewBox', '20 0 600 420'); el.style.aspectRatio = '600 / 420'; el.style.maxHeight = '520px'; const v = T.vlak, L = '#8fa7ab', W = '#fff', p = '#dfeae8', r = T.balk;
    let t = v('M320 10L596 122H44Z', '#f2c3b2', T.INK, 3) + v('M320 38L514 118H126Z', '#fdf3e4') + r(64, 122, 512, 266, W, 0, `stroke="${T.INK}" stroke-width="3"`) + r(66, 124, 508, 116, '#eef7f4') + r(66, 246, 508, 140, '#f7f3ea') + T.lijn('M64 242H576M430 124V242M430 246V386M186 246V300M186 370V386', T.INK, 3) + T.lijn('M30 390H612', T.INK, 4);
    t += r(62, 300, 8, 86, '#c98f5a') + r(72, 378, 44, 8, '#7a9a5a', 2); // deur en mat
    t += T.lijn('M150 386V266M134 276l16 8l16 -8M138 300l12 6l12 -6', L, 5) + v('M130 280q-10 40 -4 60h22v-54Z', p, L, 1.5); // kapstok
    t += r(212, 336, 108, 36, p, 8, `stroke="${L}" stroke-width="2"`) + r(212, 314, 108, 28, p, 10, `stroke="${L}" stroke-width="2"`) + r(220, 372, 8, 12, L) + r(304, 372, 8, 12, L); // bank
    t += T.lijn('M352 386V366H370V346H388V326H406V306H424V286', L, 4) + T.lijn('M352 340L424 262', L, 2.5); // trap
    t += r(470, 328, 72, 58, p, 4, `stroke="${L}" stroke-width="2"`) + r(480, 346, 52, 30, W, 4, `stroke="${L}" stroke-width="2"`) + T.lijn('M478 326h22M512 326h22', L, 5) + r(480, 256, 54, 26, p, 3); // fornuis
    t += v('M452 184h104q0 46 -26 46h-52q-26 0 -26 -46Z', p, L, 2.5) + T.lijn('M546 184v-26h-14', L, 4); // bad
    t += r(182, 190, 140, 30, p, 6, `stroke="${L}" stroke-width="2"`) + r(174, 158, 10, 74, L, 3) + r(190, 178, 38, 16, W, 6, `stroke="${L}" stroke-width="2"`) + r(314, 218, 8, 16, L); // bed
    t += r(272, 84, 44, 32, '#e6cfa6', 2, `stroke="${L}" stroke-width="2"`) + r(330, 94, 34, 22, '#e6cfa6', 2, `stroke="${L}" stroke-width="2"`); // zolder
    const tot = fase === 'leer' ? i : fase === 'rust' ? -1 : 7, q = PLEK.map(x => x.spot);
    for (let k = 1; k <= Math.min(tot, 7); k++) t += T.lijn(`M${q[k - 1].join(' ')}L${q[k].join(' ')}`, T.ROOD, 4, 'opacity=".85" stroke-dasharray="7 5"');
    const maat = Math.max(16, 14.5 / (b / 600));
    PLEK.forEach((x, k) => { const nu = k === i, na = fase === 'na'; t += bordje({ x: x.spot[0], y: x.spot[1], n: k + 1, naam: na || (fase === 'leer' && nu) ? dingen[k] : '', maat: na && b < 480 ? maat * 0.85 : maat, aan: nu || (na && goed[k]), links: x.spot[0] > 390 }); }); el.innerHTML = t;
  }
  const leer = () => { teken(); tekst.innerHTML = `Plek ${i + 1}, <b>${PLEK[i].n}</b>: <b>${dingen[i]}</b>. Maak er een raar plaatje van. Bijvoorbeeld: ${VOORBEELD[dingen[i]]}.`; knop.textContent = i < 7 ? 'Ik zie het voor me, verder' : 'Ik zie het voor me, klaar'; };
  const vraag = () => { teken(); tekst.innerHTML = `Loop terug naar plek ${i + 1}, <b>${PLEK[i].n}</b>. Wat zie je daar?`; inp.value = ''; inp.focus({ preventScroll: true }); };
  knop.addEventListener('click', async () => {
    if (fase === 'rust' || fase === 'na') { dingen = T.schud(DING).slice(0, 8); goed = []; i = 0; fase = 'leer'; return leer(); }
    if (i < 7) { i++; return leer(); }
    knop.hidden = true; i = -1; fase = 'wacht'; let n = 200 + Math.floor(Math.random() * 90); for (let s = 12; s > 0; s--) { tekst.textContent = `Tel eerst in stappen van drie terug vanaf ${n}. Nog ${s} seconden.`; await T.pauze(1000); } void n;
    fase = 'vraag'; form.hidden = false; i = 0; vraag();
  });
  form.addEventListener('submit', e => { e.preventDefault(); goed[i] = M.klopt(inp.value, dingen[i]); if (i < 7) { i++; return vraag(); } i = -1; fase = 'na'; form.hidden = true; knop.hidden = false; knop.textContent = 'Opnieuw, met acht andere dingen'; const n = goed.filter(Boolean).length; B.zet('huis', n); teken(); tekst.textContent = `${n} van de acht, op volgorde. ${n >= 7 ? 'En je kunt ze nu ook achterstevoren opzeggen: loop van de zolder naar de deurmat.' : 'Wat je vergat, had misschien een te gewoon plaatje. Probeer het nog eens en maak de plaatjes vreemder, want die vallen meer op.'}`; });
  form.hidden = true; T.opnieuw(teken);
})();
