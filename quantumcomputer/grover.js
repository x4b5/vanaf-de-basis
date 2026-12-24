/* Grover, volledig doorgerekend: links alle amplitudes, rechts dezelfde toestand als één pijl in een vlak. */
(function () {
  'use strict';
  const T = window.Teken, { f1, reeks } = window.Helder, $ = id => document.getElementById(id);
  let n = 3, N = 8, goed = 5, amp = [], toon = [], half = false, k = 0, uit = -1, bezig = false;
  const th = () => Math.asin(1 / Math.sqrt(N)), P = j => Math.sin((2 * j + 1) * th()) ** 2, best = () => Math.floor(Math.PI / 4 / th());
  const ket = i => '|' + i.toString(2).padStart(n, '0') + '⟩', gem = a => a.reduce((s, v) => s + v, 0) / N;
  function staven() {
    const svg = $('amplitudes'), [B, H] = T.doek(svg, 330), m = 170, s = 140, b = B / N, g = gem(toon);
    svg.innerHTML = (uit < 0 ? '' : T.vak(b * uit, 0, b, H, T.GEEL, 6)) + reeks(N, i => T.vak(b * i + b * .12, toon[i] >= 0 ? m - toon[i] * s : m, b * .76, Math.abs(toon[i]) * s, toon[i] >= 0 ? T.OP[i === goed ? 2 : 1] : T.NEER[2], Math.min(5, b * .2)) + (N <= 16 && b > 40 ? T.tekst(b * i + b / 2, H - 8, ket(i), N > 8 ? 13 : 16, i === goed ? 'font-weight="800"' : '') : i === goed ? T.tekst(Math.max(34, Math.min(B - 34, b * i + b / 2)), H - 8, ket(i), 15, 'font-weight="800"') : '')) +
      T.pad(`M0 ${m}H${B}`, 'none', 2, T.INKT) + T.pad(`M0 ${f1(m - g * s)}H${B}`, 'none', 2.5, T.INKT, 'stroke-dasharray="2 8"') + `<text x="6" y="${f1(m - g * s - 8)}" style="font-size:14px;font-weight:600;paint-order:stroke;stroke:#fff;stroke-width:5px">gemiddelde ${T.vast(g)}</text>`;
  }
  function vlak() {
    const svg = $('vlak'), [B, H] = T.doek(svg, 330), R = Math.min(B * .5, 215), x0 = Math.max(46, B / 2 - R * .62), y0 = 236, w = toon[goed], r = Math.sqrt(Math.max(0, 1 - w * w)) * Math.sign(toon[goed ? 0 : 1] || 1);
    const punt = (h, q = R) => [x0 + Math.cos(h) * q, y0 - Math.sin(h) * q];
    let s = T.pad(`M${x0 - 34} ${y0}H${x0 + R + 16}M${x0} ${y0 + 78}V${y0 - R - 6}`, 'none', 2, T.STIL) + T.pad(`M${punt(-.36).map(f1).join(' ')}A${R} ${R} 0 0 0 ${punt(Math.PI / 2 + .12).map(f1).join(' ')}`, 'none', 2, T.STIL) + T.tekst(x0 + 14, y0 - R + 2, 'gezocht |w⟩', 15, 'font-weight="700" text-anchor="start"') + T.tekst(x0 + R, y0 + 24, 'de rest |r⟩', 15, 'font-weight="700" text-anchor="end"');
    const [sx, sy] = punt(th()); s += T.pad(`M${x0} ${y0}L${f1(sx)} ${f1(sy)}`, 'none', 3, T.OP[1], 'stroke-dasharray="3 8"') + T.tekst(sx + 5, sy - 5, '|s⟩', 15, 'text-anchor="start"');
    const ex = x0 + r * R, ey = y0 - w * R; s += T.pijl(x0, y0, ex, ey, 7, w >= 0 ? T.OP[2] : T.NEER[2]) + T.pad(`M${f1(ex)} ${f1(ey)}H${x0}`, 'none', 2, T.INKT, 'stroke-dasharray="2 6"') + T.rond(x0, y0, 5, T.INKT);
    svg.innerHTML = s;
  }
  function kromme() {
    const svg = $('g-kans'), [B, H] = T.doek(svg, 190), top = Math.max(6, Math.ceil(best() * 3.3)), x = j => 40 + j / top * (B - 60), y = p => 150 - p * 125;
    svg.innerHTML = [0, .5, 1].map(p => T.pad(`M40 ${y(p)}H${B - 14}`, 'none', 1, T.STIL) + T.tekst(35, y(p) + 5, p * 100 + '%', 13, 'text-anchor="end"')).join('') + T.pad('M' + Array.from({ length: 121 }, (_, i) => { const j = i / 120 * top; return `${f1(x(j))} ${f1(y(P(j)))}`; }).join('L'), 'none', 2, T.OP[1]) + reeks(top + 1, j => T.rond(x(j), y(P(j)), j === k ? 9 : 4.5, j === k ? T.GEEL : T.OP[2], j === k ? 3 : 0, T.INKT)) + T.tekst(B / 2, 182, 'aantal rondes k', 14);
  }
  function lees() {
    const h = th() * 180 / Math.PI;
    $('g-formule').innerHTML = `θ = arcsin(1/√${N}) = ${T.vast(h, 1)}°<br>P(${k}) = sin²(${2 * k + 1} × ${T.vast(h, 1)}°) = <b>${T.vast(P(k) * 100, 1)}%</b>`;
    $('g-orakel').disabled = $('g-spiegel').disabled = $('g-meet').disabled = bezig || uit >= 0; $('g-orakel').classList.toggle('groot', !half); $('g-spiegel').classList.toggle('groot', half);
  }
  const alles = () => { staven(); vlak(); kromme(); lees(); }, zeg = t => { $('g-tekst').innerHTML = t; };
  function naar(doel, klaar) { const van = toon.slice(); amp = doel; bezig = true; lees(); T.loop(560, t => { toon = van.map((v, i) => v + (doel[i] - v) * t); staven(); if (t === 1) vlak(); }, () => { toon = doel.slice(); bezig = false; klaar(); alles(); }); }
  function nieuw() { N = 2 ** n; goed = Math.floor(Math.random() * N); amp = Array(N).fill(1 / Math.sqrt(N)); toon = amp.slice(); half = false; k = 0; uit = -1; alles(); zeg(`${n} qubits, elk door een H-poort. Alle ${N} amplitudes zijn 1/√${N} = ${T.vast(1 / Math.sqrt(N))}. Meet je nu, dan gok je.`); }
  $('g-orakel').addEventListener('click', () => { if (half) { zeg('Het orakel is deze ronde al toegepast. Nog een keer zou het minteken weer weghalen. Nu de spiegeling.'); return; } naar(amp.map((a, i) => i === goed ? -a : a), () => { half = true; zeg('De gezochte amplitude heeft een minteken gekregen. In het vlak is de pijl gespiegeld in de horizontale as. De kansen zijn nog precies hetzelfde, want (−a)² = a². Wel is het gemiddelde gezakt.'); }); });
  $('g-spiegel').addEventListener('click', () => { const g = gem(amp); if (!half) { zeg('Zonder orakel verandert spiegelen in |s⟩ hier niets nuttigs. Eerst het orakel.'); return; } naar(amp.map(a => 2 * g - a), () => { half = false; k++; zeg(k < best() ? `Ronde ${k} klaar. De pijl is 2θ verder gedraaid.` : k === best() ? `Ronde ${k}: ${T.vast(P(k) * 100, 1)}%. Dit is het beste moment om te meten. Nog een ronde draait de pijl voorbij |w⟩.` : `Ronde ${k}: ${T.vast(P(k) * 100, 1)}%. Je bent voorbij het optimum. Langer doorrekenen maakt het antwoord hier slechter.`); }); });
  $('g-meet').addEventListener('click', () => { let r = Math.random(), i = 0; while (i < N - 1 && (r -= amp[i] ** 2) > 0) i++; uit = i; staven(); lees(); zeg(`Gemeten: ${ket(i)}. ${i === goed ? 'Dat is het gezochte element.' : 'Dat is niet het gezochte element. Controleren kost één extra vraag, daarna begin je opnieuw.'}`); });
  $('g-nieuw').addEventListener('click', nieuw);
  document.querySelectorAll('[data-qubits]').forEach(b => b.addEventListener('click', () => { n = +b.dataset.qubits; document.querySelectorAll('[data-qubits]').forEach(q => q.setAttribute('aria-pressed', q === b)); nieuw(); }));
  addEventListener('resize', alles); nieuw();
})();
