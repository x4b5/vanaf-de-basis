/* De proef van Donders: drie taken die elk één denkstap meer vragen, en dan aftrekken. */
(function () {
  'use strict';
  const { $, nl, zet, tekst, vak, rond, JIJ, PAARS, BLEEK, WIT, INKT, ANDER, noteer, naBeeld } = T;
  const TAAK = {
    a: { naam: 'Merken', uitleg: 'Druk op Links of Rechts zodra er een lamp aangaat. Welke lamp en welke knop maakt niet uit.' },
    c: { naam: 'Merken en herkennen', uitleg: 'Druk alleen als de linkerlamp aangaat. Bij de rechterlamp doe je niets.' },
    b: { naam: 'Merken, herkennen en kiezen', uitleg: 'Linkerlamp: druk op Links. Rechterlamp: druk op Rechts.' }
  };
  const N = 8, tijd = {}; let bezig = null, lamp = 0, sinds = 0, klok = 0, goed = [], rij = [], mis = 0;
  const kies = [...document.querySelectorAll('[data-taak]')], druk = [...document.querySelectorAll('[data-druk]')], zeg = $('reactie-tekst');
  const plaat = zet('lampen', b => {
    const h = 190, r = 48, xs = [b / 2 - Math.min(110, b * 0.24), b / 2 + Math.min(110, b * 0.24)];
    return { h, s: xs.map((x, i) => vak(x - 9, 118, 18, 40, ANDER) + rond(x, 84, r + 6, ANDER) + rond(x, 84, r, lamp === i + 1 ? '#ffd23f' : '#50666d')).join('') + vak(xs[0] - 60, 154, xs[1] - xs[0] + 120, 12, ANDER, 6) };
  });
  const uit = zet('stapels', b => {
    const smal = b < 560, max = Math.max(500, ...Object.values(tijd)) * 1.12, x0 = 16, x = t => x0 + (b - 32 - 70) * t / max, a = tijd.a, c = tijd.c, bb = tijd.b;
    let s = '';
    ['a', 'c', 'b'].forEach((k, i) => {
      const y = 34 + i * 72, t = tijd[k];
      s += tekst(x0, y - 8, TAAK[k].naam, { vet: true });
      if (!t) { s += vak(x0, y, x(max) - x0, 30, 'none', 6, `stroke="${BLEEK}" stroke-width="2" stroke-dasharray="6 6"`) + tekst(x0 + 12, y + 20, 'nog niet gemeten', { maat: 14 }); return; }
      const basis = a ? Math.min(a, t) : t, midden = k === 'b' && c ? Math.min(Math.max(c, basis), t) : t;
      s += vak(x0, y, x(basis) - x0, 30, JIJ, 4) + (midden > basis ? vak(x(basis), y, x(midden) - x(basis), 30, '#57b3a6') : '') + (t > midden ? vak(x(midden), y, x(t) - x(midden), 30, PAARS, 4) : '') + tekst(x(t) + 8, y + 20, nl(Math.round(t)) + ' ms', { vet: true });
    });
    return { h: 226, s };
  });
  const zegUit = () => {
    const { a, b, c } = tijd;
    if (!(a && b && c)) return `${TAAK[bezig || 'a'].naam}: gemeten. Doe nu ${!a ? 'taak 1' : !c ? 'taak 2' : 'taak 3'}.`;
    const h = Math.round(c - a), k = Math.round(b - c); noteer('donders', { h, k, a: Math.round(a) });
    return `Herkennen kostte je ${nl(h)} milliseconden, kiezen ${nl(k)}.` + (h < 0 || k < 0 ? ' Minstens een van de twee komt onder nul uit, en een gedachte kan geen negatieve tijd duren. Zo merk je dat acht metingen weinig zijn en dat je onderweg beter wordt.' : ' Je hebt de duur gemeten van iets wat niemand kan zien.');
  };
  function volgende() {
    if (goed.length >= N || !rij.length) return klaar();
    lamp = 0; sinds = 0; plaat();
    klok = setTimeout(() => {
      lamp = rij.pop(); plaat(); naBeeld(t => { sinds = t; });
      if (bezig === 'c' && lamp === 2) klok = setTimeout(volgende, 1100); // hier hoort niets te gebeuren
      else klok = setTimeout(() => { zeg.textContent = 'Te laat. We doen deze over.'; rij.unshift(1 + Math.round(Math.random())); volgende(); }, 3000);
    }, 900 + Math.random() * 1400);
  }
  function start(k) {
    clearTimeout(klok); bezig = k; goed = []; mis = 0; rij = T.reeks(k === 'c' ? 14 : N, i => 1 + (k === 'c' ? (i % 7 < 4 ? 0 : 1) : i % 2)); rij.sort(() => Math.random() - 0.5);
    druk.forEach(d => { d.disabled = false; }); kies.forEach(q => q.setAttribute('aria-pressed', q.dataset.taak === k)); zeg.textContent = TAAK[k].uitleg; volgende();
  }
  function klaar() {
    clearTimeout(klok); lamp = 0; plaat(); druk.forEach(d => { d.disabled = true; });
    if (goed.length < 4) { zeg.textContent = 'Te weinig goede metingen. Doe deze taak nog eens.'; bezig = null; return; }
    tijd[bezig] = M.mediaan(goed); zeg.textContent = zegUit(); uit(); bezig = null;
  }
  function reageer(kant) {
    if (!bezig) return;
    if (!sinds) { if (!lamp) { clearTimeout(klok); zeg.textContent = 'Te vroeg, er brandde nog niets. We beginnen deze opnieuw.'; volgende(); } return; }
    const t = performance.now() - sinds, juist = bezig === 'a' || (bezig === 'c' ? lamp === 1 : kant === lamp);
    clearTimeout(klok); sinds = 0;
    if (juist) { goed.push(t); zeg.textContent = `${nl(Math.round(t))} milliseconden.`; } else { mis++; if (mis < 8) rij.unshift(bezig === 'c' ? 1 : lamp); zeg.textContent = 'Fout, telt niet mee.'; }
    volgende();
  }
  kies.forEach(k => k.addEventListener('click', () => start(k.dataset.taak)));
  druk.forEach(k => { k.addEventListener('pointerdown', e => { e.preventDefault(); reageer(+k.dataset.druk); }); k.addEventListener('click', e => { if (e.detail === 0) reageer(+k.dataset.druk); }); });
  addEventListener('keydown', e => { if (!bezig || e.repeat) return; if (e.key === 'ArrowLeft') { e.preventDefault(); reageer(1); } if (e.key === 'ArrowRight') { e.preventDefault(); reageer(2); } });
})();
