/* Gesplitst brein: wat links in beeld staat, gaat naar rechts in het hoofd, en andersom. */
(function () {
  'use strict';
  const { $, INK, VOL, GEEL, BLEEK, svg, zeg, lijn, vlak, stip, balk, opnieuw, keuze } = window.Teken;
  const D = { sleutel: 'een sleutel', appel: 'een appel', hamer: 'een hamer', zon: 'een zon' };
  const ding = (n, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + { sleutel: stip(-14, 0, 10, 'none', INK, 5) + lijn('M-4 0H24M16 0V9M24 0V9', INK, 5), appel: vlak('M0-8c-22-12-26 26-6 30q6-3 12 0c20-4 16-42-6-30z', '#d1495b', INK, 2.5) + lijn('M0-8q0-10 7-13', INK, 3.5), hamer: balk(-3.5, -8, 7, 34, '#c08a52', 2, `stroke="${INK}" stroke-width="2.5"`) + balk(-20, -20, 38, 14, '#8e8f98', 2, `stroke="${INK}" stroke-width="2.5"`), zon: stip(0, 0, 11, GEEL, INK, 2.5) + lijn('M0-17V-24M0 17V24M-17 0H-24M17 0H24M-12-12L-17-17M12 12L17 17M-12 12L-17 17M12-12L17-17', INK, 3) }[n] + '</g>';
  let li = 'sleutel', re = 'appel', brug = 0, vraag = -1; // brug: 0 heel, 1 doorgesneden, 2 een centimeter over
  function plaat() {
    const el = $('p-helften'), h = 490, B = svg(el, h), c = B / 2, s = Math.min(1, B / 520), X = x => c + x * s, open = brug !== 1;
    const praat = vraag === 0, hand = vraag === 1, lk = VOL, stil = 'stroke-dasharray="5 6"';
    let t = balk(X(-200), 12, 400 * s, 92, '#fff', 4, `stroke="${INK}" stroke-width="2.5"`) + lijn(`M${c} 50v16M${c - 8} 58h16`, INK, 3) + ding(li, X(-110), 58, 1.3) + ding(re, X(110), 58, 1.3) + zeg('links in beeld', X(-110), 126, { anker: 'middle', maat: 14 }) + zeg('rechts in beeld', X(110), 126, { anker: 'middle', maat: 14 });
    // banen kruisen naar de overkant
    t += lijn(`M${X(-110)} 134C${X(-110)} 180 ${X(80)} 170 ${X(80)} 232`, INK, 3) + lijn(`M${X(110)} 134C${X(110)} 180 ${X(-80)} 170 ${X(-80)} 232`, INK, 3);
    const half = k => `M${X(k * 7)} 196C${X(k * 60)} 180 ${X(k * 150)} 210 ${X(k * 152)} 290C${X(k * 154)} 360 ${X(k * 70)} 392 ${X(k * 7)} 380Z`;
    t += vlak(half(-1), praat ? '#ffc9ba' : BLEEK, INK, 3) + vlak(half(1), hand ? '#ffc9ba' : BLEEK, INK, 3);
    t += brug === 1 ? lijn(`M${c} 188V388`, INK, 3, 'stroke-dasharray="7 7"') : balk(X(-16), brug === 2 ? 338 : 246, 32 * s, brug === 2 ? 18 : 110, VOL, 3, `stroke="${INK}" stroke-width="2.5"`);
    t += zeg('praat', X(-80), 408, { anker: 'middle', maat: 15, vet: 1 }) + zeg('stuurt de linkerhand', X(80), 408, { anker: 'middle', maat: B < 420 ? 12.5 : 15, vet: 1 });
    // wat er in elke helft aankomt
    t += ding(re, X(open ? -104 : -80), 282, .95) + ding(li, X(open ? 104 : 80), 282, .95); if (open) t += ding(li, X(-58), 324, .7) + ding(re, X(58), 324, .7);
    if (praat) t += lijn(`M${X(-80)} 418V432`, INK, 3) + zeg('“Ik zag ' + D[re] + (open ? ' en ' + D[li] : '') + '.”', B < 460 ? 4 : X(-80), 456, { anker: B < 460 ? 'start' : 'middle', maat: B < 460 ? 15 : 18, vet: 1 });
    if (hand) t += lijn(`M${X(80)} 418V430`, INK, 3) + zeg('wijst aan:', X(80) - 34, 460, { anker: 'end', maat: 15 }) + ding(li, X(80), 456, .9) + (open ? ding(re, X(80) + 62, 456, .9) : '');
    el.innerHTML = t;
    $('helften-tekst').textContent = vraag < 0 ? 'Kies de plaatjes en stel een vraag.' : open ? (brug === 2 ? 'Met ongeveer een centimeter verbinding achterin gaat alles goed. ' : '') + 'Beide helften krijgen het nieuws van de ander, dus praten en aanwijzen kloppen met elkaar.'
      : praat ? `Alleen ${D[re]}. De pratende linkerhelft kreeg het plaatje links in beeld niet te zien. De patiënt zegt vaak dat er links niets stond.` : `De hand wijst ${D[li]} aan, terwijl de patiënt desgevraagd zegt dat er links niets was. De rechterhelft praat niet, maar wist het wel.`;
    if (vraag >= 0 && !open) window.Bewaar.zet('helften', 1);
  }
  const namen = Object.keys(D), mooi = namen.map(n => D[n].replace('een ', ''));
  keuze($('h-links'), mooi, i => { li = namen[i]; plaat(); }, 0); keuze($('h-rechts'), mooi, i => { re = namen[i]; plaat(); }, 1);
  keuze($('h-brug'), ['Heel', 'Doorgesneden', 'Nog een centimeter over'], i => { brug = i; plaat(); }, 0); keuze($('h-vraag'), ['Wat heb je gezien?', 'Wijs aan met je linkerhand'], i => { vraag = i; plaat(); });
  opnieuw(plaat);
})();
