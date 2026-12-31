/* Een ruimteschip rond het gat: de baan volgens Einstein naast die van Newton. Horizonstraal = 1, lichtsnelheid = 1, dus GM = 1/2.
   In eigen tijd is de baan van een vallend ding: x'' = -(1/2) x/r³ · (1 + 3h²/r²). Zonder de laatste term is het Newton. */
(function () {
  'use strict';
  const { $, nu, bij, C, INKT, RASTER, ROZE, BLAUW, GROEN, rondaf, veel, getal, duur, canvas, loop, doek, pad, tekst, punten, rond, PAPIER, LIJN, stipDoek, korrelDoek } = window.Gat, el = $('p-baan');
  /* start dwars op de straal, met lokale snelheid v */
  function reken(r0, v, gr) {
    const g = 1 / Math.sqrt(1 - v * v), h = r0 * g * v, E = gr ? Math.sqrt(1 - 1 / r0) * g : 0; let x = r0, y = 0, vx = 0, vy = h / r0, t = 0, hoek = 0; const p = [[x, y]]; let einde = 'blijft', ver = r0, dicht = r0;
    const acc = (x, y) => { const r = Math.hypot(x, y), a = -0.5 / r ** 3 * (gr ? 1 + 3 * h * h / (r * r) : 1); return [a * x, a * y]; };
    for (let i = 0; i < 24000; i++) {
      const r = Math.hypot(x, y), dt = 0.012 * r ** 1.5 * (r < 4 ? 0.6 : 1), [ax, ay] = acc(x, y), hx = vx + ax * dt / 2, hy = vy + ay * dt / 2, nx = x + hx * dt, ny = y + hy * dt, [bx, by] = acc(nx, ny);
      hoek += Math.atan2(x * ny - y * nx, x * nx + y * ny); x = nx; y = ny; vx = hx + bx * dt / 2; vy = hy + by * dt / 2; t += dt; const q = Math.hypot(x, y); ver = Math.max(ver, q); dicht = Math.min(dicht, q);
      if (i % 4 === 0) p.push([x, y]);
      if (q < 1) { einde = 'valt'; break; } if (q > 260) { einde = 'weg'; break; } if (hoek > Math.PI * (gr ? 10 : 2.02)) break;
    }
    return { p, einde, ver, dicht, t, rondes: hoek / 2 / Math.PI, E };
  }
  let E = null, N = null, i = 0, schaal = 10, doel = 10;
  function zet() {
    const r = +$('baan-r').value, v = Math.sqrt(0.5 / (r - 1)) * +$('baan-v').value / 100, g = nu(); $('o-baan-r').textContent = `${rondaf(r, 3)} horizonstralen`; $('o-baan-v').textContent = `${getal(+$('baan-v').value)} procent`;
    E = reken(r, Math.min(0.97, v), true); N = reken(r, Math.min(0.97, v), false); i = 0; doel = Math.min(150, Math.max(6, E.einde === 'weg' ? r * 3 : E.ver * 1.18));
    const kms = veel(v * C / 1000, 2), per = duur(E.t / Math.max(1, E.rondes) * g.rs / C);
    $('baan-tekst').textContent = E.einde === 'valt' ? `Bij ${kms} kilometer per seconde gaat het schip te langzaam om rond te blijven draaien. Het verdwijnt in het gat.${N.dicht > 1 ? ' Volgens Newton zou het langs het gat zijn gekomen.' : ''}` : E.einde === 'weg' ? `Met ${kms} kilometer per seconde ontsnapt het schip gewoon. De zwaartekracht houdt het niet vast.` : `Met ${kms} kilometer per seconde blijft het schip eindeloos rondgaan. ${E.ver / E.dicht > 1.15 ? 'De baan sluit niet: elke ronde ligt gedraaid ten opzichte van de vorige.' : 'De baan is bijna een cirkel.'} Eén ronde bij ${g.naam} duurt aan boord ${per}.`;
  }
  loop(el, dt => {
    const { c, b, h } = canvas(el), mx = b / 2, my = h / 2; schaal += (doel - schaal) * Math.min(1, dt * 5); const s = Math.min(b, h) / 2 / schaal, X = p => mx + p[0] * s, Y = p => my - p[1] * s;
    c.fillStyle = PAPIER; c.fillRect(0, 0, b, h); c.lineWidth = 1; c.strokeStyle = LIJN; c.beginPath(); const vak = schaal > 60 ? 20 : schaal > 24 ? 10 : schaal > 12 ? 5 : 2, stap = vak * s; for (let x = mx % stap; x < b; x += stap) { c.moveTo(x, 0); c.lineTo(x, h); } for (let y = my % stap; y < h; y += stap) { c.moveTo(0, y); c.lineTo(b, y); } c.stroke();
    if (Math.abs(doel - schaal) < 0.4) stipDoek(c, mx, my, Math.max(3, s), Math.min(b, h) * 0.62, '#a9bcff'); c.fillStyle = 'rgb(11 143 106 / .2)'; c.beginPath(); c.arc(mx, my, 3 * s, 0, 7); c.fill(); c.strokeStyle = GROEN; c.lineWidth = 2; c.setLineDash([3, 6]); c.stroke();
    c.strokeStyle = BLAUW; c.setLineDash([9, 8]); c.lineWidth = 2.5; c.beginPath(); N.p.forEach((p, j) => j ? c.lineTo(X(p), Y(p)) : c.moveTo(X(p), Y(p))); c.stroke(); c.setLineDash([]);
    i = Math.min(E.p.length - 1, i + dt * 330); const n = Math.floor(i); const spoor = new Path2D(); for (let j = 0; j <= n; j++) j ? spoor.lineTo(X(E.p[j]), Y(E.p[j])) : spoor.moveTo(X(E.p[0]), Y(E.p[0])); c.save(); c.translate(2.5, 3); c.strokeStyle = '#ffc53d'; c.lineWidth = 5; c.stroke(spoor); c.restore(); c.strokeStyle = ROZE; c.lineWidth = 4; c.stroke(spoor);
    const gr = Math.max(2.5, s); c.fillStyle = window.Gat.LICHT; c.beginPath(); c.arc(mx - gr * 0.06, my - gr * 0.05, gr * 1.14 + 1, 0, 7); c.fill(); c.fillStyle = INKT; c.beginPath(); c.arc(mx, my, gr, 0, 7); c.fill(); if (Math.hypot(...E.p[n]) <= 1) korrelDoek(c, b, h); const p = E.p[n]; if (Math.hypot(...p) > 1) { c.fillStyle = ROZE; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(X(p), Y(p), 9, 0, 7); c.fill(); c.stroke(); korrelDoek(c, b, h); }
  });
  ['baan-r', 'baan-v'].forEach(k => $(k).addEventListener('input', zet)); $('baan-weer').addEventListener('click', () => { i = 0; }); bij(zet);

  /* verdieping: de berg in de effectieve potentiaal. V² = (1 - 1/r)(1 + h²/r²) */
  function berg() {
    const h = +$('berg-h').value, b = doek($('p-berg'), 280), V = r => Math.sqrt((1 - 1 / r) * (1 + h * h / r / r)), N = r => 1 - 0.5 / r + h * h / 2 / r / r, x = r => 44 + Math.log(r) / Math.log(40) * (b - 62), y = v => 232 - (v - 0.86) / 0.24 * 210, lijn = f => { const p = []; for (let i = 0; i <= 200; i++) { const r = 40 ** (i / 200), v = f(r); if (v > 0.86 && v < 1.1) p.push([x(r), y(v)]); } return punten(p); };
    const D = h ** 4 - 3 * h * h, uit = D >= 0 ? h * h + Math.sqrt(D) : 0, top = D >= 0 ? h * h - Math.sqrt(D) : 0;
    $('p-berg').innerHTML = pad(`M44 ${y(1)}H${b - 18}`, 'none', 1.5, RASTER) + [1, 2, 3, 5, 10, 20, 40].map(r => tekst(x(r), 256, r, { maat: 15, aan: r === 40 ? 'end' : 'middle' })).join('') + tekst((b + 44) / 2, 275, 'afstand in horizonstralen', { maat: 15 }) + `<text transform="translate(18 ${y(0.98)}) rotate(-90)" text-anchor="middle" style="font-size:15px">energie</text>` + pad(`M44 14V232H${b - 18}`, 'none', 2.5) + pad(lijn(N), 'none', 2.5, BLAUW, 'stroke-dasharray="8 8"') + pad(lijn(V), 'none', 4.5, ROZE) + (uit ? rond(x(uit), y(V(uit)), 8, GROEN, 3, '#fff') : '') + (top && V(top) < 1.1 ? rond(x(top), y(V(top)), 8, '#fff', 3, ROZE) : '');
    $('o-berg-h').textContent = rondaf(h, 3); $('berg-tekst').textContent = uit ? `Er is een stabiele cirkelbaan op ${rondaf(uit, 3)} horizonstralen (groene stip) en een instabiele op ${rondaf(top, 3)}, boven op de berg.` : 'Er is geen dal meer. Met zo weinig impulsmoment valt alles naar binnen.';
  }
  $('berg-h').addEventListener('input', berg); berg(); window.Gat.opnieuw(berg);
  window.Banen = { reken };
})();
