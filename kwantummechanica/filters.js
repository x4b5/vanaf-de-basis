/* Drie polarisatiefilters. Een foton dat door een filter komt, staat daarna in de richting van dat filter.
   De kans om door het volgende te komen is cos² van de hoek ertussen. Dat is de wet van Malus, per foton gelezen. */
(function () {
  'use strict';
  const { $, K, vak, tekst, streep, pad, rond, doek, getal, bijMaat, f1 } = window.Kw, R = Math.PI / 180; let midden = false, tel = null;
  const c2 = a => Math.cos(a * R) ** 2, hoek = () => +$('fil-h').value;
  const reeks = () => { const h = hoek(); return midden ? [1, .5, .5 * c2(h), .5 * c2(h) * c2(90 - h)] : [1, .5, null, 0]; };
  function filter(cx, cy, r, a, naam, bleek) { // ellips met spijlen in de doorlaatrichting
    const s = Array.from({ length: 7 }, (_, i) => { const d = (i - 3) / 3.6, l = Math.sqrt(1 - d * d), u = Math.sin(a * R), w = Math.cos(a * R); const p = [[d * w + l * u, -d * u + l * w], [d * w - l * u, -d * u - l * w]]; return streep(cx + p[0][0] * r * .5, cy - p[0][1] * r, cx + p[1][0] * r * .5, cy - p[1][1] * r, 3, bleek ? K.lijn : K.inkt); }).join('');
    return `<ellipse cx="${f1(cx)}" cy="${cy}" rx="${f1(r * .5)}" ry="${r}" fill="${bleek ? '#fff' : '#d9f7a8'}" fill-opacity=".85" stroke="${bleek ? K.lijn : K.inkt}" stroke-width="3" ${bleek ? 'stroke-dasharray="4 8"' : ''}/>${s}${tekst(cx, cy + r + 24, naam, 14, 'font-weight="600"')}`;
  }
  function teken() {
    const svg = $('p-fil'), [B, H] = doek(svg, 300), q = reeks(), cy = 130, r = Math.min(78, B * .16), X = [B * .2, B * .5, B * .8], h = hoek(); let t = '';
    const st = [[0, X[0], q[0]], [X[0], X[1], q[1]], [X[1], X[2], q[2] ?? q[1]], [X[2], B, q[3]]]; st.forEach(([a, b, v]) => { t += vak(a, cy - v * 34 - (v ? 1 : 0), b - a, v * 68 + (v ? 2 : 0), K.energie, 0); });
    t += filter(X[0], cy, r, 0, 'staand') + filter(X[1], cy, r, midden ? h : 45, midden ? `${h} graden` : 'geen filter', !midden) + filter(X[2], cy, r, 90, 'liggend');
    t += tekst(X[0] / 2 - r * .2, cy + 5, B < 560 ? '' : 'lamp', 15, 'font-weight="600"') + tekst(B - 10, 26, `${getal(q[3] * 100, 1)} procent komt aan`, 16, 'text-anchor="end" font-weight="600"');
    if (tel) t += tekst(B - 10, 292, `${tel} van de 1.000 fotonen`, 15, 'text-anchor="end" font-weight="600"');
    svg.innerHTML = t; $('o-fil-h').textContent = midden ? `${h} graden` : 'er zit niets tussen'; $('fil-h').disabled = !midden;
    $('fil-tekst').textContent = !midden ? 'Donker. Wat door een staand filter komt, komt niet door een liggend filter.' : q[3] < .002 ? 'Zo helpt het filter niet. Draai het schuin.' : Math.abs(h - 45) < 4 ? 'Er is een filter bíj gekomen, en nu komt er licht door. Schuin op 45 graden is het meeste: een achtste van wat de lamp geeft.' : 'Er is een filter bij gekomen, en nu komt er licht door.';
  }
  const wissel = $('fil-midden'); wissel.addEventListener('click', () => { midden = !midden; tel = null; wissel.setAttribute('aria-pressed', midden); wissel.textContent = midden ? 'Haal het middelste filter weg' : 'Zet er een filter tussen'; teken(); });
  $('fil-h').addEventListener('input', () => { tel = null; teken(); }); $('fil-tel').addEventListener('click', () => { const p = reeks()[3]; let n = 0; for (let i = 0; i < 1000; i++) if (Math.random() < p) n++; tel = String(n); teken(); }); bijMaat(teken);
})();
