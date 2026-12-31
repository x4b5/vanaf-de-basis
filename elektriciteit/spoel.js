/* Inductie: een staafmagneet door een spoel (flux van een dipool op de as), en daarna een draaiende spoel die wisselspanning maakt. */
(function () {
  'use strict';
  const { K, $, nl, klem, doek, schrijf, bol, schuif, rij, zeg, stil } = Teken;
  let N = 500, z = -.09, doel = -.09, emk = 0, naald = 0, spoor = [], piek = 0, sleept = false, gloed = 0, t0 = 0, auto = null;
  const R = .025, flux = z => 2 * Math.PI * 1e-7 * 1 * R * R / Math.pow(R * R + z * z, 1.5); // Wb per winding, magneet van 1 A·m²
  const el = $('p-spoel');
  const start = doek('p-spoel', b => b < 520 ? 330 : 350, (c, b, h, dt) => {
    const mx = b / 2, my = 104, S = (b / 2 - 40) / .12;
    if (dt) { const oud = z; if (auto !== null) { auto += dt; doel = .09 * -Math.cos(auto * Math.PI * 2 / 1.6); if (auto > 4.8) auto = null; } z += (doel - z) * Math.min(1, dt * 22); emk = -N * (flux(z) - flux(oud)) / dt; naald += (klem(emk * 1000, -260, 260) - naald) * Math.min(1, dt * 18); piek = Math.max(piek * (1 - dt * .3), Math.abs(emk)); t0 += dt; spoor.push([t0, emk]); while (spoor.length && t0 - spoor[0][0] > 4) spoor.shift(); }
    c.fillStyle = '#fff'; c.fillRect(0, 0, b, h);
    const n = N === 500 ? 7 : 13, br = N === 500 ? 92 : 128, kr = 46;
    c.lineWidth = 5; c.strokeStyle = '#8b4a22'; for (let i = 0; i < n; i++) { const x = mx - br / 2 + br * i / (n - 1); c.beginPath(); c.ellipse(x, my, 13, kr, 0, Math.PI / 2, Math.PI * 1.5); c.stroke(); }
    const x = mx + z * S, ml = 112; c.fillStyle = K.rood; c.fillRect(x - ml / 2, my - 17, ml / 2, 34); c.fillStyle = K.blauw; c.fillRect(x, my - 17, ml / 2, 34); c.strokeStyle = K.inkt; c.lineWidth = 2.5; c.strokeRect(x - ml / 2, my - 17, ml, 34); schrijf(c, x - ml / 4, my + 6, 'N', { vet: 1, maat: 17, anker: 'center', kleur: '#fff' }); schrijf(c, x + ml / 4, my + 6, 'Z', { vet: 1, maat: 17, anker: 'center', kleur: '#fff' });
    c.lineWidth = 5; c.strokeStyle = K.koper; for (let i = 0; i < n; i++) { const x = mx - br / 2 + br * i / (n - 1); c.beginPath(); c.ellipse(x, my, 13, kr, 0, -Math.PI / 2, Math.PI / 2); c.stroke(); }
    // meter
    const px = b < 520 ? 74 : 110, py = h - 34; c.strokeStyle = K.koper; c.lineWidth = 4; c.beginPath(); c.moveTo(mx - br / 2, my + kr); c.lineTo(mx - br / 2, py - 96); c.lineTo(px - 20, py - 96); c.lineTo(px - 20, py - 58); c.moveTo(mx + br / 2, my + kr); c.lineTo(mx + br / 2, py - 80); c.lineTo(px + 20, py - 80); c.lineTo(px + 20, py - 58); c.stroke();
    c.beginPath(); c.arc(px, py, 66, Math.PI, 0); c.closePath(); c.fillStyle = '#fdf6e8'; c.fill(); c.strokeStyle = K.inkt; c.lineWidth = 2.5; c.stroke(); for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * .55; c.beginPath(); c.moveTo(px + Math.cos(a) * 52, py + Math.sin(a) * 52); c.lineTo(px + Math.cos(a) * 60, py + Math.sin(a) * 60); c.stroke(); } const a = -Math.PI / 2 + naald / 260 * 1.15; c.strokeStyle = K.rood; c.lineWidth = 3.5; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * 54, py + Math.sin(a) * 54); c.stroke(); bol(c, px, py, 5, K.inkt);
    schrijf(c, px, py + 22, 'spanningsmeter', { maat: 14, anker: 'center' });
    // spoor
    const gx = px + 92, gb = b - gx - 12, gy = py - 34; c.strokeStyle = K.licht; c.lineWidth = 2; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + gb, gy); c.stroke(); c.strokeStyle = K.rood; c.lineWidth = 2.5; c.beginPath(); spoor.forEach(([t, e], i) => { const X = gx + gb * (1 - (t0 - t) / 4), Y = gy - klem(e * 1000, -260, 260) / 260 * 44; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); schrijf(c, gx, py + 22, 'laatste 4 seconden', { maat: 14 });
    if (dt) vertel();
  });
  let laatst = 0, stand = '';
  function vertel() {
    const mV = Math.abs(emk) * 1000, nu = performance.now(), nieuw = mV > 8 ? 'loop' : 'stil'; if (nieuw === stand && nu - laatst < 350) return; if (nieuw === 'stil' && nu - laatst < 700) return; laatst = nu; stand = nieuw;
    zeg('spoel-tekst', mV > 8 ? `Er staat <b>${nl(mV)} millivolt</b>. Hoe sneller het magneetveld in de spoel verandert, hoe meer spanning.` : Math.abs(z) < .02 ? 'De magneet zit erin en ligt stil: <b>nul</b>. Een sterk magneetveld alleen doet niets.' : 'De magneet ligt stil: <b>nul</b>.');
  }
  const bron = $('spoel-z'); bron.addEventListener('input', () => { auto = null; doel = bron.value / 1000; start(); });
  el.addEventListener('pointerdown', e => { sleept = true; auto = null; el.setPointerCapture(e.pointerId); mik(e); }); el.addEventListener('pointermove', e => { if (sleept) mik(e); }); ['pointerup', 'pointercancel'].forEach(k => el.addEventListener(k, () => { sleept = false; }));
  function mik(e) { const r = el.getBoundingClientRect(), S = (r.width / 2 - 40) / .12; doel = klem((e.clientX - r.left - r.width / 2) / S, -.1, .1); bron.value = doel * 1000; start(); }
  $('spoel-auto').addEventListener('click', () => { auto = 0; start(); });
  rij('spoel-n', [['500', '500 windingen'], ['1500', '1500 windingen']], '500', v => { N = +v; start(); });

  /* de draaiende spoel */
  let hoek = 0, soort = 'wissel';
  const tm = schuif('draai-n', v => nl(v) + ' toeren per minuut', () => { toon(); gaD(); });
  const top = () => tm.v / 3000 * 325;
  const gaD = doek('p-draai', b => b < 520 ? 424 : 270, (c, b, h, dt) => {
    const smal = b < 520, f = tm.v / 60, langzaam = 60; if (!stil.matches) hoek += dt * f * Math.PI * 2 / langzaam;
    c.fillStyle = '#fff'; c.fillRect(0, 0, b, h); const cx = smal ? b / 2 : 140, cy = 112, r = 56;
    // twee poolschoenen en een spoel, van opzij in de as gekeken
    [[-1, K.rood, 'N'], [1, K.blauw, 'Z']].forEach(([s, kl, t]) => { c.fillStyle = kl; c.beginPath(); c.arc(cx, cy, r + 14, s < 0 ? Math.PI * .72 : -Math.PI * .28, s < 0 ? Math.PI * 1.28 : Math.PI * .28); c.lineTo(cx + s * (r + 52), cy + s * 54); c.lineTo(cx + s * (r + 52), cy - s * 54); c.closePath(); c.fill(); c.strokeStyle = K.inkt; c.lineWidth = 2.5; c.stroke(); schrijf(c, cx + s * (r + 34), cy + 7, t, { vet: 1, maat: 19, anker: 'center', kleur: '#fff' }); });
    c.strokeStyle = K.paars; c.globalAlpha = .45; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(cx - r - 8, cy + i * 17); c.lineTo(cx + r + 8, cy + i * 17); c.stroke(); } c.globalAlpha = 1;
    const dx = Math.sin(hoek) * r, dy = -Math.cos(hoek) * r; c.strokeStyle = K.koper; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - dx, cy - dy); c.lineTo(cx + dx, cy + dy); c.stroke(); bol(c, cx + dx, cy + dy, 10, '#ffd3b0'); bol(c, cx - dx, cy - dy, 10, K.koper); bol(c, cx, cy, 6, K.inkt);
    schrijf(c, cx, cy + r + 44, '60 keer vertraagd', { maat: 14, anker: 'center' });
    // spanning over 0,1 seconde
    const gx = smal ? 44 : 312, gy = smal ? 312 : 118, gb = b - gx - 12, A = 66; c.strokeStyle = K.licht; c.lineWidth = 2; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + gb, gy); c.moveTo(gx, gy - A - 8); c.lineTo(gx, gy + A + 8); c.stroke();
    const V = t => { const v = Math.sin(2 * Math.PI * f * t); return soort === 'wissel' ? v : Math.abs(v); }; c.strokeStyle = soort === 'wissel' ? K.rood : '#b3341d'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= gb; i += 1.5) { const y = gy - V(i / gb * .1) * top() / 390 * A; i ? c.lineTo(gx + i, y) : c.moveTo(gx + i, y); } c.stroke();
    if (tm.v && soort === 'wissel') { const p = ((hoek / (2 * Math.PI)) % Math.max(1, Math.floor(f * .1))) / (f * .1); if (p <= 1) bol(c, gx + p * gb, gy - V(p * .1) * top() / 390 * A, 6, K.geel); }
    schrijf(c, gx - 6, gy - 325 / 390 * A + 5, '+325', { maat: 13, anker: 'right' }); schrijf(c, gx - 6, gy + 5, '0', { maat: 13, anker: 'right' }); if (soort === 'wissel') schrijf(c, gx - 6, gy + 325 / 390 * A + 5, '−325', { maat: 13, anker: 'right' }); schrijf(c, gx + gb, gy + A + 28, 'een tiende seconde', { maat: 14, anker: 'right' });
    return !stil.matches && tm.v > 0;
  });
  function toon() { const f = tm.v / 60; zeg('draai-tekst', !tm.v ? 'De spoel staat stil: geen spanning.' : `${nl(f, f < 10 ? 1 : 0)} keer per seconde heen en terug, dus <b>${nl(f, f < 10 ? 1 : 0)} hertz</b>. De hoogste spanning is ${nl(top())} volt.` + (soort === 'gelijk' ? ' Een ringetje op de as wisselt elke halve slag de draden om. Zo blijft de stroom dezelfde kant op gaan: gelijkstroom, met hobbels.' : tm.v === 3000 ? ' Zo komt de spanning ook uit je stopcontact. De bekende 230 volt is een soort gemiddelde van deze golf.' : '')); }
  rij('draai-soort', [['wissel', 'Zoals het eruit komt'], ['gelijk', 'Met omschakelaar op de as']], soort, v => { soort = v; toon(); gaD(); });
  toon();
})();
