/* De pagina geeft de lezer punten, en laat aan het eind zien waarvoor. Er wordt niets bewaard of verstuurd. */
(function () {
  'use strict';
  const { $, GOUD, BLAUW, INKT, BLEEK, RAND, WIT, nl, vak, tekst, zet } = G;
  let aan = true, scrol = 0, knop = 0; const gezien = new Set(), geteld = new Map();
  const doos = $('teller');
  const teken = zet('puntplaat', b => {
    const rij = [['Doorscrollen', scrol, GOUD], ['Op knoppen drukken', knop, GOUD], ['Iets begrijpen', null, BLAUW]], w = b - 32 - 70, top = Math.max(scrol, knop, 50); let t = '';
    rij.forEach(([naam, v, k], i) => { const y = 14 + i * 60; t += tekst(16, y + 14, naam, { vet: true }); t += v === null ? vak(16, y + 22, w, 24, WIT, 3, `stroke="${RAND}" stroke-width="2" stroke-dasharray="6 6"`) + tekst(28, y + 40, 'niet te meten', { maat: 15 }) : vak(16, y + 22, Math.max(2, w * v / top), 24, k, 3) + tekst(26 + w * v / top, y + 40, nl(v), { vet: true, maat: 16 }); });
    return { h: 200, s: t };
  });
  const bij = () => {
    $('punten').textContent = nl(scrol + knop); teken();
    $('punt-tekst').textContent = !aan ? 'Je hebt de punten uitgezet. Je kon dus zelf beslissen of je meedeed, en dat kan niet bij elk puntensysteem.' : `Je hebt ${nl(scrol + knop)} punten. ${scrol >= knop ? 'De meeste kreeg je voor doorscrollen, het makkelijkst te meten.' : 'De meeste kreeg je voor knoppen, ook als je de uitleg erbij oversloeg.'} Of je er iets aan had, weet alleen jij.`;
  };
  const oog = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting && aan && !gezien.has(e.target)) { gezien.add(e.target); scrol += 25; bij(); } }), { rootMargin: '0px 0px -40% 0px' });
  // de teller komt pas in beeld als de eerste proef voorbij is
  new IntersectionObserver(([e]) => { doos.hidden = !aan || e.isIntersecting; }).observe($('stempelplaat'));
  document.querySelectorAll('article').forEach(a => oog.observe(a));
  document.querySelector('main').addEventListener('click', e => { const k = e.target.closest('button'); if (!k || !aan) return; const n = geteld.get(k) || 0; if (n < 5) { geteld.set(k, n + 1); knop += 5; bij(); } });
  $('teller-uit').addEventListener('click', () => { aan = false; doos.hidden = true; bij(); });
  bij();
})();
