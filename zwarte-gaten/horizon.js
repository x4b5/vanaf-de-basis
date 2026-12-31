/* Een lichtflits bij de horizon. Beeld van een stromende ruimte (Gullstrand-Painlevé): de ruimte valt naar binnen met √(1/r) keer de
   lichtsnelheid, en licht beweegt daarin met lichtsnelheid. Dat is een exacte beschrijving van een stilstaand zwart gat, geen benadering. */
(function () {
  'use strict';
  const { $, nu, bij, C, INKT, LICHT, GEEL, ROZE, BLAUW, rondaf, getal, lengte, duur, canvas, loop, rustig, PAPIER, stipDoek, korrelDoek } = window.Gat, el = $('p-flits');
  let S = [], t = 0, loopt = false, weg = 0, binnen = 0; const RIVIER = Array.from({ length: 150 }, (_, i) => ({ h: 2 * Math.PI * ((i * 0.569840) % 1), r: 0.3 + 5.5 * ((i * 0.754878) % 1) }));
  const plek = () => +$('flits-r').value, stroom = (x, y) => { const r = Math.max(0.03, Math.hypot(x, y)), v = -(r ** -1.5); return [v * x, v * y]; };
  /* H = |p| + v·p; geeft dx/dt en dp/dt. v = -x r^(-3/2) */
  function stap(q, dt) {
    const f = ([x, y, px, py]) => { const r = Math.max(0.05, Math.hypot(x, y)), m = Math.hypot(px, py), w = r ** -1.5, xp = x * px + y * py; return [px / m - w * x, py / m - w * y, w * px - 1.5 * w / r / r * xp * x, w * py - 1.5 * w / r / r * xp * y]; };
    const a = f(q), b = f(q.map((v, i) => v + a[i] * dt / 2)); return q.map((v, i) => v + b[i] * dt);
  }
  function flits() { const r = plek(); S = Array.from({ length: 96 }, (_, i) => { const a = i / 96 * 2 * Math.PI; return { q: [r, 0, Math.cos(a), Math.sin(a)], op: false, spoor: [[r, 0]] }; }); t = 0; loopt = true; zeg(); }
  function zeg() {
    const r = plek(), g = nu(); $('o-flits-r').textContent = `${rondaf(r, 3)} horizonstralen`; const v = Math.sqrt(1 / r), n = loopt || t ? S.filter(s => s.op).length / 96 * 100 : -1;
    $('flits-tekst').textContent = (r > 1 ? `De ruimte stroomt hier naar binnen met ${getal(v * 100)} procent van de lichtsnelheid. ` : r === 1 ? 'De ruimte stroomt hier precies met de lichtsnelheid naar binnen. ' : `De ruimte stroomt hier sneller dan het licht naar binnen. `) + (n < 0 ? 'Laat de lamp flitsen en kijk waar het licht heen gaat.' : loopt ? 'De flits verspreidt zich.' : n > 99 ? 'Al het licht is in het gat verdwenen, ook het licht dat recht naar buiten scheen.' : `${getal(n)} procent van het licht is in het gat verdwenen. De rest ontsnapt.`);
  }
  loop(el, dt => {
    const { c, b, h } = canvas(el), s = Math.min(b / 9.4, h / 5.6), mx = b * 0.4, my = h / 2, X = x => mx + x * s, Y = y => my - y * s; c.fillStyle = PAPIER; c.fillRect(0, 0, b, h); stipDoek(c, mx, my, s, s * 2.6, '#a9bcff');
    c.fillStyle = '#a9bcff'; c.beginPath(); c.arc(mx, my, s, 0, 7); c.fill(); c.strokeStyle = INKT; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#5f7bf0'; c.lineWidth = 2; for (const p of RIVIER) { const v = Math.min(3, p.r ** -0.5); if (!rustig) p.r -= v * dt * 0.7; if (p.r < 0.12) p.r = 5.8; const l = 0.09 + 0.2 * v; c.beginPath(); c.moveTo(X(Math.cos(p.h) * p.r), Y(Math.sin(p.h) * p.r)); c.lineTo(X(Math.cos(p.h) * (p.r + l)), Y(Math.sin(p.h) * (p.r + l))); c.stroke(); }
    c.fillStyle = INKT; c.beginPath(); c.arc(mx, my, 6, 0, 7); c.fill();
    if (loopt) { let n = Math.max(1, Math.round(dt * 0.8 / 0.004)); while (n--) { t += 0.004; for (const p of S) if (!p.op) { p.q = stap(p.q, 0.004); const r = Math.hypot(p.q[0], p.q[1]); if (r < 0.08) p.op = true; } } S.forEach(p => { if (!p.op) p.spoor.push([p.q[0], p.q[1]]); }); if (t > 9 || S.every(p => p.op || Math.hypot(p.q[0], p.q[1]) > 7)) { S.forEach(p => { if (Math.hypot(p.q[0], p.q[1]) <= 1) p.op = true; }); loopt = false; zeg(); } }
    if (S.length && t) { c.lineWidth = 1.4; c.strokeStyle = 'rgb(255 138 0 / .35)'; S.forEach((p, i) => { if (i % 4) return; c.beginPath(); p.spoor.forEach(([x, y], j) => j ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); c.stroke(); }); korrelDoek(c, b, h); c.strokeStyle = LICHT; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 96; i++) { const a = S[i % 96], o = S[(i + 95) % 96]; if (a.op || !i || o.op) c.moveTo(X(a.q[0]), Y(a.q[1])); else c.lineTo(X(a.q[0]), Y(a.q[1])); } c.stroke(); }
    c.fillStyle = ROZE; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(X(plek()), my, 9, 0, 7); c.fill(); c.stroke(); c.fillStyle = INKT; c.font = '600 15px Inter, sans-serif'; c.textAlign = 'center'; c.fillText('horizon', mx, my + s + 20); c.fillText('lamp', X(plek()), my - 18);
  });
  $('flits-r').addEventListener('input', () => { S = []; t = 0; loopt = false; zeg(); }); $('flits').addEventListener('click', flits); bij(zeg);

  /* verdieping: lichtkegels op vaste afstanden, in dezelfde coördinaten */
  function kegels() {
    const { doek, pad, rond, tekst } = window.Gat, e = $('p-kegel'), b = doek(e, 260), x = r => 34 + r / 4.2 * (b - 60), y = 170, l = Math.min(66, b / 9); let s = pad(`M34 ${y + 40}H${b - 14}`, 'none', 2.5) + pad(`M${x(1)} 20V${y + 40}`, 'none', 4) + pad(`M34 20V${y + 40}`, 'none', 5, ROZE, 'stroke-dasharray="6 9"') + tekst(x(1) + 8, 34, 'horizon', { aan: 'start', vet: 600 }) + [0, 1, 2, 3, 4].map(r => tekst(x(r), y + 64, r, { maat: 15 })).join('') + tekst(b / 2, y + 84, 'afstand in horizonstralen', { maat: 15 });
    [4, 3, 2, 1, 0.45].forEach(r => { const v = Math.sqrt(1 / r), punt = k => { const d = -v + k, n = Math.hypot(d, 1); return [x(r) + d / n * l * 1.25, y - l * 1.25 / n]; }, A = punt(-1), B = punt(1); s += pad(`M${x(r)} ${y}L${A} L${B}Z`, '#ffe0a8', 3, LICHT) + rond(x(r), y, 5, ROZE); });
    e.innerHTML = s;
  }
  kegels(); window.Gat.opnieuw(kegels); window.Flits = { stap };
})();
