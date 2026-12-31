/* Het antwoord op de vraag bovenaan. Driftsnelheid v = I / (n A e) met n = 8,5·10²⁸ vrije elektronen per m³ koper. */
(function () {
  'use strict';
  const { K, $, nl, rond2, maat, doek, schrijf, bol, bolmin, rij, zeg, stil } = Teken;
  const D = { led: { naam: 'Ledlamp', P: 7, A: 1.5 }, peer: { naam: 'Oude gloeilamp', P: 60, A: 1.5 }, ketel: { naam: 'Waterkoker', P: 2200, A: 2.5 } }, NE = 8.5e28, E = 1.602e-19, METER = 5;
  let wie = 'led', soort = 'gelijk', x0 = 0, trein = null;
  const snel = () => { const d = D[wie]; return d.P / 230 / (NE * d.A * 1e-6 * E); }, tijd = s => s >= 172800 ? Teken.rond2(s / 86400) + ' dagen' : maat(s, [[3600, 'uur'], [60, 'minuten'], [1, 'seconden']]);
  const lengte = m => maat(m, [[.01, 'cm'], [1e-3, 'mm'], [1e-6, 'duizendste mm'], [1e-9, 'miljoenste mm']]).replace(/ cm$/, '\u00a0cm').replace(/([\d,.]+)\u00a0(duizendste|miljoenste)/, '$1\u00a0$2');
  const SEED = Array.from({ length: 150 }, (_, i) => [(i * .61803) % 1, (i * .75488 + .13) % 1]);
  doek('p-drift', 210, (c, b, h, dt) => {
    const v = snel(), breed = 4e-4, S = b / breed, wissel = soort === 'wissel', amp = v * Math.SQRT2 / (2 * Math.PI * 50); if (!wissel && !stil.matches) x0 += v * dt * S; const t = performance.now() / 1000, off = wissel ? Math.sin(t * 5) * Math.max(1.2, amp * S) : x0;
    c.fillStyle = '#f6d9c3'; c.fillRect(0, 34, b, h - 74); c.strokeStyle = '#8b4a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 34); c.lineTo(b, 34); c.moveTo(0, h - 40); c.lineTo(b, h - 40); c.stroke();
    SEED.forEach(([p, q], i) => { const x = ((p * (b + 30) + off) % (b + 30) + b + 30) % (b + 30) - 15, y = 50 + q * (h - 106); if (i % (b < 500 ? 3 : 2) === 0) { c.globalAlpha = i === 8 ? 1 : .55; bolmin(c, x, y, i === 8 ? 9 : 5); c.globalAlpha = 1; } });
    schrijf(c, 8, 22, 'binnenin de draad', { maat: 15, vet: 1 }); c.strokeStyle = K.inkt; c.lineWidth = 2.5; const l = 1e-4 * S; c.beginPath(); c.moveTo(10, h - 14); c.lineTo(10 + l, h - 14); c.moveTo(10, h - 20); c.lineTo(10, h - 8); c.moveTo(10 + l, h - 20); c.lineTo(10 + l, h - 8); c.stroke(); schrijf(c, 20 + l, h - 9, 'een tiende millimeter', { maat: 14 });
    return !stil.matches;
  });
  const start = doek('p-duw', 120, (c, b, h, dt) => {
    const a = 46, e = b - 46, y = 64; if (trein !== null) trein += dt; const f = trein === null ? 0 : Math.min(1, trein / 2.5), x = a + (e - a) * f, aan = f >= 1;
    c.lineCap = 'butt'; c.lineWidth = 14; c.strokeStyle = '#c9cfda'; c.beginPath(); c.moveTo(a, y); c.lineTo(e, y); c.stroke(); if (f) { c.strokeStyle = K.rood; c.beginPath(); c.moveTo(a, y); c.lineTo(x, y); c.stroke(); }
    c.fillStyle = f ? K.geel : '#fff'; c.fillRect(a - 38, y - 20, 34, 40); c.strokeStyle = K.inkt; c.lineWidth = 2.5; c.strokeRect(a - 38, y - 20, 34, 40);
    if (aan) { c.globalAlpha = .25; bol(c, e + 18, y, 28, K.oranje, K.inkt, 0); c.globalAlpha = 1; } bol(c, e + 18, y, 16, aan ? '#ffd27a' : '#fff'); bolmin(c, a + 14, y, 8);
    schrijf(c, a, 26, 'de duw', { maat: 15, vet: 1, kleur: '#b3341d' }); schrijf(c, a, h - 12, 'het elektron', { maat: 15 }); schrijf(c, e, 26, f && !aan ? nl(f * 25) + ' miljardste seconde' : aan ? 'aangekomen na 25 miljardste seconde' : '', { maat: 14, anker: 'right' });
    return trein !== null && !aan;
  });
  $('duw-knop').addEventListener('click', () => { trein = 0; start(); });
  function toon() {
    const v = snel(), wissel = soort === 'wissel', amp = v * Math.SQRT2 / (2 * Math.PI * 50), t = METER / v;
    zeg('drift-v', wissel ? lengte(2 * amp) : lengte(v * 60)); zeg('drift-vl', wissel ? 'zo ver gaat het elektron heen en weer' : 'zo ver komt het elektron in een minuut'); zeg('drift-t', wissel ? 'nooit' : tijd(t));
    zeg('drift-tekst', wissel ? 'Uit het stopcontact komt wisselstroom: vijftig keer per seconde heen en weer. Het elektron uit je schakelaar trilt over een onmeetbaar klein stukje en komt <b>nooit</b> bij de lamp. In de tekening is die trilling vergroot en vertraagd, anders zag je haar niet.' : `Op gelijkstroom doet het elektron ${tijd(t)} over de vijf meter.` + (wie === 'led' ? ' Een zuinige lamp vraagt weinig stroom, en weinig stroom is langzaam schuiven.' : wie === 'ketel' ? ' En dit is al een van de grootste stroomvreters in huis.' : ''));
  }
  rij('drift-wie', Object.entries(D).map(([k, d]) => [k, d.naam]), wie, v => { wie = v; toon(); }); rij('drift-soort', [['gelijk', 'Gelijkstroom'], ['wissel', 'Wisselstroom']], soort, v => { soort = v; toon(); });
  // sinds de lezer bovenaan drukte
  function klok() { const s = window.Stroom.sinds; if (!s) return zeg('sinds', 'Je hebt bovenaan nog niet op de schakelaar gedrukt. <a href="#kamer">Doe dat alsnog</a>, dan loopt hier de teller.'); const t = (Date.now() - s) / 1000, m = t * D.led.P / 230 / (NE * D.led.A * 1e-6 * E), G = { flits: 'minder dan een seconde', tel: 'een paar minuten', dagen: 'dagen of langer' }[window.Stroom.gok]; zeg('sinds', `Je drukte ${t < 90 ? nl(t) + ' seconden' : nl(t / 60) + ' minuten'} geleden op de schakelaar. Bij een ledlamp op gelijkstroom zou het elektron nu <b>${nl(m * 1000, m < 1e-3 ? 2 : 1)} millimeter</b> ver zijn.` + (G ? ` Je schatte bovenaan ${G}. Bij een ledlamp op gelijkstroom duurt het 39 dagen, en op wisselstroom komt het elektron nooit aan.` : '')); }
  setInterval(klok, 1000); klok(); toon();
})();
