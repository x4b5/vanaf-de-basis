/* De opdracht bovenaan: tel de witte letters. Halverwege schuift er iets anders door het beeld. Naar Most e.a. (2001), proef 1. */
(function () {
  'use strict';
  const { $, INK, GROEN, zeg, stift, lijn, balk, stip, svg, opnieuw, keuze } = window.Teken, M = window.Model;
  const doek = $('tel-doek'), pen = doek.getContext('2d'), tekst = $('tel-tekst'), start = $('tel-start'), antw = $('tel-antwoord');
  let ronde, bezig = false, gegokt = null;
  const nieuw = () => { ronde = M.letters(Math.floor(Math.random() * 1e6)); };
  function maat() { const b = doek.clientWidth || 500, d = Math.min(2, devicePixelRatio || 1); if (doek.width !== Math.round(b * d)) { doek.width = Math.round(b * d); doek.height = Math.round(b * .74 * d); } }
  function teken(i, wijs) {
    maat(); const B = doek.width, H = doek.height, g = B / 100 * 3.1; pen.fillStyle = '#8f8c9e'; pen.fillRect(0, 0, B, H);
    pen.fillStyle = '#2f62d9'; pen.beginPath(); pen.arc(B / 2, H / 2, B / 160, 0, 7); pen.fill();
    pen.lineCap = 'butt'; pen.lineWidth = g * .62;
    const t = i / 60;
    if (t > 5 && t < 10.5) { const x = B * (1.06 - (t - 5) / 5.5 * 1.12), y = H * .5; if (wijs) { pen.fillStyle = GROEN; pen.fillRect(x - g * 2.2, y - g * 1.8, g * 4.4, g * 3.6); } pen.strokeStyle = '#000'; pen.beginPath(); pen.moveTo(x - g, y); pen.lineTo(x + g, y); pen.moveTo(x, y - g); pen.lineTo(x, y + g); pen.stroke(); }
    ronde.film[i].forEach(([px, py], k) => { const l = ronde.letters[k], x = px / 100 * B, y = py / 100 * H; pen.strokeStyle = l.wit ? '#fff' : '#000'; pen.beginPath(); if (l.soort === 'L') { pen.moveTo(x - g * .7, y - g); pen.lineTo(x - g * .7, y + g * .7); pen.lineTo(x + g, y + g * .7); } else { pen.moveTo(x - g, y - g * .7); pen.lineTo(x + g, y - g * .7); pen.moveTo(x, y - g * .7); pen.lineTo(x, y + g); } pen.stroke(); });
  }
  function speel(wijs, klaar) { bezig = true; start.disabled = true; const t0 = performance.now(); let vorige = -1; (function stap(nu) { const i = Math.max(0, Math.floor((nu - t0) / 1000 * 60)); if (i >= ronde.film.length) { bezig = false; start.disabled = false; klaar(); return; } if (i !== vorige) teken(vorige = i, wijs); requestAnimationFrame(stap); })(t0); }
  function vraag2() {
    antw.innerHTML = '<p><b>Was er in het beeld nog iets anders dan de acht letters?</b></p><div class="rij"></div>';
    keuze(antw.lastChild, ['Nee, alleen letters', 'Ja, een cirkel', 'Ja, een kruis', 'Ja, een driehoek'], i => {
      const gezien = i === 2, scheelt = Math.abs(gegokt - ronde.tel); window.Bewaar.zet('tel', [gezien, scheelt]);
      antw.innerHTML = ''; $('tel-na').hidden = false; start.textContent = 'Kijk nog eens, zonder tellen';
      tekst.textContent = `Het waren er ${ronde.tel}, jij kwam op ${gegokt}. ${gezien ? 'En je zag het kruis. In het laboratorium lukte dat bij deze opdracht 6 procent van de mensen.' : 'Er schoof ook ruim vijf seconden lang een zwart kruis dwars door het beeld.'}`;
      klaarMet = true;
    });
  }
  let klaarMet = false;
  start.addEventListener('click', () => {
    if (bezig) return;
    if (klaarMet) { tekst.textContent = 'Dezelfde vijftien seconden. Het kruis komt na vijf seconden van rechts.'; speel(true, () => { start.textContent = 'Kijk nog eens'; tekst.textContent = 'Er is aan het filmpje niets veranderd, behalve de groene markering. Nu je niet meer telt en weet dat het kruis komt, zie je het veel makkelijker.'; }); return; }
    nieuw(); antw.innerHTML = ''; tekst.textContent = 'Tel alleen de witte letters. Elke keer dat er een de rand raakt, telt mee.';
    speel(false, () => { const o = Math.max(0, ronde.tel - 3 - Math.floor(Math.random() * 3)); tekst.textContent = 'Klaar. Hoeveel keer raakte een witte letter de rand?'; antw.innerHTML = '<div class="rij"></div>'; keuze(antw.firstChild, Array.from({ length: 7 }, (_, i) => String(o + i)), i => { gegokt = o + i; vraag2(); }); });
  });
  nieuw(); ronde.film.length && opnieuw(() => { if (!bezig) teken(0, false); });

  /* De echte uitslagen: welk kruis zagen mensen, en wat waren ze aan het volgen? */
  const NAMEN = ['wit', 'lichtgrijs', 'donkergrijs', 'zwart'], KL = ['#fff', '#c6c4cf', '#5c5a68', '#000'], D = [[94, 75, 56, 6], [0, 12, 44, 94]]; let volg = 0;
  const kaart = () => { const el = $('p-kruis'), b = svg(el, 270), r = 62, l = 160, w = b - l - 56; el.innerHTML = NAMEN.map((n, i) => { const y = 12 + i * r, p = D[volg][i]; return balk(0, y, 46, 46, '#8f8c9e', 4) + lijn(`M12 ${y + 23}H34M23 ${y + 12}V34`.replace(/V\d+/, `V${y + 34}`), KL[i], 7, 'style="stroke-linecap:butt"') + zeg(n, 58, y + 29) + balk(l, y + 8, w, 30, '#e9e7f1') + stift(l, y + 8, w * p / 100, 30) + zeg(`${p}%`, l + w + 10, y + 29, { vet: 1 }); }).join(''); $('kruis-tekst').textContent = volg ? 'Wie de zwarte letters volgde, zag een zwart kruis bijna altijd en een wit kruis nooit.' : 'Wie de witte letters volgde, zag een wit kruis bijna altijd en een zwart kruis bijna nooit.'; };
  keuze($('volg-keus'), ['de witte letters', 'de zwarte letters'], i => { volg = i; kaart(); }, 0); opnieuw(kaart);
})();
