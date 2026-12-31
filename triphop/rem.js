/* Proef: een snelle break op de rem. Met de hand op de plaat zakt de toon mee, opnieuw geprogrammeerd verandert alleen het tempo. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, INKT, KLEUR, doek, lijn, vlak, tekst, toppen, getal, loop, stil } = window.Teken, el = $('p-rem'), V = $('rem-snel'), BRON = 125;
  const D = { k: 'x.x.......xx....', s: '....x..o.o..x..o', h: 'x.x.x.x.x.x.x.x.' }; let mee = true, bas = false, u = null, sleutel = '';
  const v = () => V.value / 100, halve = () => 12 * Math.log2(v()), basis = t => K.lus({ t, sw: .53, kit: 'echt', d: D });
  let break0 = null; const drums = () => mee ? K.tempo(break0 || (break0 = basis(BRON)), v()) : basis(BRON * v());
  function maak() { const s = [V.value, mee, bas].join(); if (s === sleutel) return u; sleutel = s; u = drums(); if (bas) { const b = K.lus({ t: BRON * v(), sw: .53, d: {}, l: [['sub', '0:33/5 6:33/1 8:36/4 13:35/2 16:31/5 22:31/1 24:29/4 29:31/2', 1.5]] }), n = u.length, uit = new Float32Array(n); for (let i = 0; i < n; i++) uit[i] = Math.tanh(u[i] * .8 + (b[i] || 0) * .75); u = uit; } return u; }
  const aan = S.hoor('rem-hoor', 'Een break op de rem', () => { S.lus(maak()); teken(); rol(); }), straks = S.straks(() => { maak(); teken(); if (aan()) S.lus(u); });
  /* altijd vier seconden in beeld, zodat je ziet dat er minder in past */
  let vorm = null, voor = '';
  function teken() {
    const { c, b, h } = doek(el); if (!b) return; maak(); const sec = 4, n = Math.floor(b / 4), k = sleutel + n; if (voor !== k) { voor = k; const w = new Float32Array(sec * K.SR); for (let i = 0; i < w.length; i++) w[i] = u[i % u.length]; vorm = toppen(w, n); } c.fillStyle = '#fff'; c.fillRect(0, 0, b, h);
    const tel = 60 / (BRON * v()) / sec * b; for (let i = 0, x = 0; x < b; i++, x += tel) { vlak(c, x, 0, tel - 3, h - 34, i % 2 ? '#f6f3ec' : '#ece7dc', 0); tekst(c, String(i % 4 + 1), x + 8, 20, INKT, 'left', true, 15); }
    const m = (h - 34) / 2 + 8; vorm.forEach((q, i) => vlak(c, i * 4, m - q * (m - 26), 3, Math.max(2, 2 * q * (m - 26)), bas ? KLEUR.bas : KLEUR.kick, 0)); tekst(c, 'vier seconden', b - 8, h - 11, '#4b6066', 'right'); tekst(c, `${Math.floor(b / tel)} hele tellen passen erin`, 8, h - 11, INKT, 'left', true);
    if (aan() && !stil) { const x = (S.fase() * u.length / K.SR % sec) / sec * b; lijn(c, [[x, 0], [x, h - 34]], INKT, 3); }
  }
  const rol = loop(teken, aan);
  const zeg = () => { const t = Math.round(BRON * v()); $('o-rem').textContent = `${t} tellen per minuut`; $('rem-tekst').textContent = V.value >= 97 ? 'Dit is het tempo van een housefeest, waarop je kunt dansen. Schuif naar links om de drums te vertragen.' : `${t > 100 ? 'Nog steeds dansbaar.' : t > 84 ? 'Hier zat hiphop in deze jaren.' : t > 70 ? 'Hier zit de meeste triphop. Je knikt, je springt niet.' : 'Nu wordt het bijna zwaar om naar te luisteren.'} ${mee ? `De toon zakt ${getal(-halve(), 1)} halve tonen mee: de trommel klinkt groter dan hij was.` : 'De trommels houden hun eigen toon. Alleen de stilte ertussen groeit.'}`; };
  const stand = () => { $('rem-plaat').setAttribute('aria-pressed', mee); $('rem-los').setAttribute('aria-pressed', !mee); $('rem-bas').checked = bas; };
  $('rem-plaat').addEventListener('click', () => { mee = true; stand(); zeg(); straks(); }); $('rem-los').addEventListener('click', () => { mee = false; stand(); zeg(); straks(); }); $('rem-bas').addEventListener('change', e => { bas = e.target.checked; straks(); }); V.addEventListener('input', () => { zeg(); straks(); }); addEventListener('resize', teken); stand(); zeg(); teken();
})();
