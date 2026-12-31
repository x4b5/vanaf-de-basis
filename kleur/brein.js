/* Wat het brein met de drie getallen doet: het licht wegdelen. Plus het nabeeld van de vlag. */
(function () {
  'use strict';
  const { vak, pad, rond, tekst, lijn, zet, schuif, $, reeks, nl, INKT, WIT, GRIJS } = T, { STOF, KANT } = Jurk;
  const SCHADUW = [0.27, 0.345, 0.56], ZON = [1.55, 1.3, 0.72]; let aan;
  const licht = t => SCHADUW.map((s, i) => Math.exp(Math.log(s) * (1 - t) + Math.log(ZON[i]) * t));
  const naam = t => t < 0.2 ? 'blauwe schaduw' : t < 0.35 ? 'een bewolkte dag' : t <= 0.65 ? 'gewoon lamplicht' : 'fel geel licht';
  const plaat = zet('aanname', b => {
    const t = aan ? aan.v / 100 : 0.5, l = licht(t), mx = Math.max(...l), lamp = Reken.hex(l.map(x => x / mx * (0.35 + 0.65 * t))), smal = b < 640, h = smal ? 250 : 330, s0 = (h - 50) / 384, vb = b / 3, c = i => vb * (i + 0.5); let s = '';
    s += T.groep(c(0) - 100 * s0, 8, s0, Jurk.teken(STOF, KANT, '#cfcfcf', '#a6a6a6'));
    s += rond(c(1), h * 0.45, Math.min(vb * 0.3, 74), lamp, `stroke="${INKT}" stroke-width="2.5"`);
    s += T.groep(c(2) - 100 * s0, 8, s0, Jurk.teken(Reken.deel(STOF, l), Reken.deel(KANT, l), '#cfcfce', '#a6a6a5'));
    s += tekst(c(0) + vb / 2, h * 0.48, '÷', { anker: 'middle', maat: 38, vet: 1 }) + tekst(c(1) + vb / 2, h * 0.48, '=', { anker: 'middle', maat: 38, vet: 1 });
    [['op je netvlies'], ['het licht'], ['de jurk zelf']].forEach(([n], i) => { s += tekst(c(i), h - 12, n, { anker: 'middle', vet: 1, maat: smal ? 14.5 : 16 }); });
    return { h, s };
  });
  const zeg = () => { plaat(); const t = aan.v / 100; $('aanname-tekst').textContent = t < 0.35 ? 'Denk je dat er blauwig licht op de jurk valt, dan komt het blauw van dat licht. Reken het weg, en de stof wordt bijna wit en het kant goud. Hoe blauwer het licht, hoe witter de jurk.' : t > 0.65 ? 'Staat de jurk in fel geel licht, dan is de stof zelf nog blauwer dan hij op de foto lijkt. Het kant wordt donkerder en grijzer, in de richting van zwart.' : 'Neem je gewoon lamplicht aan, dan blijft er lichtblauw met bruin over. Elf van de honderd mensen zagen precies dat.'; };
  aan = schuif('aangenomen', v => naam(v / 100), zeg); zeg();

  // twee tegelvloeren: hetzelfde grijs lijkt blauw of geel
  const PAL = [[0.75, 0.08, 0.06], [0.8, 0.8, 0.78], [0.1, 0.35, 0.12], [0.8, 0.3, 0.05], [0.72, 0.1, 0.35], [0.12, 0.12, 0.13]], GEEL = [1.05, 0.72, 0.17], BLAUW = [0.27, 0.62, 1.1], Q = 0.27, GR = Reken.hex([Q, Q, Q]);
  const ORDE = [1, 0, 6, 2, 4, 2, 6, 3, 1, 5, 6, 4, 1, 6, 0, 3, 5, 0, 2, 6, 1, 6, 4, 1, 3]; let dek = false;
  const vloer = zet('tegels', b => {
    const g = b < 620 ? 14 : 40, m = Math.min((b - 3 * g) / 2, 330), c = m / 5, x0 = (b - 2 * m - g) / 2; let s = '';
    [GEEL, BLAUW].forEach((l, k) => { const x = x0 + k * (m + g), y = 18; s += dek ? '' : vak(x - 6, y - 6, m + 12, m + 12, Reken.hex(l.map(q => q * 0.05)), 8);
      ORDE.forEach((o, i) => { const v = o === 6 ? GR : Reken.hex(PAL[o].map((q, j) => q * l[j])), rx = x + (i % 5) * c, ry = y + Math.floor(i / 5) * c; if (o === 6 || !dek) s += vak(rx + 2, ry + 2, c - 4, c - 4, v, 4); }); });
    s += tekst(x0 + m / 2, m + 50, dek ? 'grijs' : 'geel licht', { anker: 'middle', vet: 1 }) + tekst(x0 + m * 1.5 + g, m + 50, dek ? 'hetzelfde grijs' : 'blauw licht', { anker: 'middle', vet: 1 });
    return { h: m + 66, s, grond: '#ffffff' };
  });
  $('dek').addEventListener('click', e => { dek = !dek; e.currentTarget.setAttribute('aria-pressed', dek); e.currentTarget.textContent = dek ? 'Leg de tegels terug' : 'Haal de andere tegels weg'; vloer(); $('tegel-tekst').textContent = dek ? 'Zes tegels links en zes rechts, allemaal precies hetzelfde grijs.' : 'Zoek links de blauwe tegels en rechts de gele. Haal daarna de rest weg.'; });

  // nabeeld
  let fase = 'klaar', rest = 0, klok = 0;
  const vlag = zet('nabeeld', b => {
    const h = Math.min(320, b * 0.62), vb = Math.min(b - 40, h * 1.35), vh = vb / 1.5, x = (b - vb) / 2, y = (h - vh) / 2, K = ['#3ddbd0', '#1c1c1c', '#e8b33a']; let s = '';
    if (fase !== 'na') s += K.map((k, i) => vak(x, y + i * vh / 3, vb, vh / 3 + 0.5, k)).join(''); 
    s += rond(b / 2, h / 2, 5, fase === 'na' ? INKT : WIT, `stroke="${INKT}" stroke-width="1.5"`); return { h, s, grond: fase === 'na' ? '#f4f4f4' : '#d9d9d9' };
  });
  $('staar').addEventListener('click', () => {
    clearInterval(klok); fase = 'staar'; rest = 20; vlag(); $('nabeeld').scrollIntoView({ block: 'center' }); $('staar').disabled = true; $('vlag-tekst').textContent = 'Kijk strak naar de stip in het midden. Nog 20 seconden.';
    klok = setInterval(() => { rest--; if (rest > 0) { if (rest % 5 === 0) $('vlag-tekst').textContent = `Kijk strak naar de stip in het midden. Nog ${rest} seconden.`; return; }
      clearInterval(klok); fase = 'na'; vlag(); $('vlag-tekst').textContent = 'Blijf naar de stip kijken en knipper een paar keer. Zie je een rood-wit-blauwe vlag? Die staat niet op je scherm. Het zijn de tegenkleuren van turkoois, zwart en okergeel.'; $('staar').disabled = false; $('staar').textContent = 'Nog een keer';
    }, 1000);
  });
})();
