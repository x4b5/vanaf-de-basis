/* Tunnelen. Bovenaan: de tijdsafhankelijke vergelijking van Schrödinger voor een elektron, opgelost met Crank-Nicolson.
   Eenheden: nanometer, femtoseconde, elektronvolt. ħ²/2m = 0,0381 eV·nm², ħ = 0,6582 eV·fs. De wand is 4,5 eV hoog, ongeveer wat een metaal vraagt. */
(function () {
  'use strict';
  const { $, K, vlak, vak, tekst, streep, lijn, pad, rond, doek, getal, cijfers, lus, rustig, bijMaat, f1 } = window.Kw, HM = .0380998, HB = .6582120, V0 = 4.5, L = 26, N = 1300, dx = L / N, dt = .006, WAND = 14, el = $('p-tunnel');
  let re, im, V, cr, ci, tijd, loopt = false, klaar = false, stip = null, T = 0, tel = [0, 0];
  const breed = () => +$('tun-b').value / 100, E = () => +$('tun-e').value / 10;
  const exact = (e, a) => { if (Math.abs(e - V0) < 1e-6) e += 1e-6; const k = Math.sqrt(Math.abs(V0 - e) / HM) * a, s = e < V0 ? Math.sinh(k) : Math.sin(k); return 1 / (1 + V0 * V0 * s * s / (4 * e * Math.abs(V0 - e))); };
  function begin() {
    re = new Float64Array(N); im = new Float64Array(N); V = new Float64Array(N); cr = new Float64Array(N); ci = new Float64Array(N); tijd = 0; klaar = false; stip = null; T = 0; const k = Math.sqrt(E() / HM), s = 1.25, x0 = 8.2, a = breed(); let n = 0;
    for (let i = 0; i < N; i++) { const x = i * dx, g = Math.exp(-((x - x0) ** 2) / (4 * s * s)); re[i] = g * Math.cos(k * x); im[i] = g * Math.sin(k * x); n += g * g; V[i] = x >= WAND && x < WAND + a ? V0 : 0; } n = Math.sqrt(n * dx); for (let i = 0; i < N; i++) { re[i] /= n; im[i] /= n; }
  }
  // één tijdstap: (1 + iHdt/2ħ) ψ' = (1 − iHdt/2ħ) ψ, een stelsel met drie diagonalen
  function stap() {
    const q = dt / (2 * HB), a = HM / (dx * dx), oi = -q * a; let vr = 0, vi = 0, pr = 0, pi = 0;
    const dr = stap.r || (stap.r = new Float64Array(N)), di = stap.i || (stap.i = new Float64Array(N));
    for (let i = 0; i < N; i++) { const h = q * (2 * a + V[i]), lr = i ? re[i - 1] : 0, li = i ? im[i - 1] : 0, rr = i < N - 1 ? re[i + 1] : 0, ri = i < N - 1 ? im[i + 1] : 0;
      let br = re[i] + h * im[i] + oi * (li + ri), bi = im[i] - h * re[i] - oi * (lr + rr); // rechterkant
      // voorwaarts vegen: diagonaal 1 + ih, buren i·oi
      const nr = 1 + oi * pi * 1, ni = h - oi * pr; const m = nr * nr + ni * ni; pr = oi * ni / m; pi = oi * nr / m; cr[i] = pr; ci[i] = pi;
      br += oi * vi; bi -= oi * vr; vr = (br * nr + bi * ni) / m; vi = (bi * nr - br * ni) / m; dr[i] = vr; di[i] = vi; }
    for (let i = N - 1; i >= 0; i--) { const xr = i < N - 1 ? re[i + 1] : 0, xi = i < N - 1 ? im[i + 1] : 0; re[i] = dr[i] - (cr[i] * xr - ci[i] * xi); im[i] = di[i] - (cr[i] * xi + ci[i] * xr); } tijd += dt;
  }
  const door = () => { let s = 0; for (let i = Math.round((WAND + breed()) / dx); i < N; i++) s += re[i] ** 2 + im[i] ** 2; return s * dx; };
  function teken() {
    const [p, B, H] = vlak(el, b => b < 560 ? 300 : 340), x = v => v / L * B, bodem = H - 34, sch = 250, a = breed(), eh = 34; p.fillStyle = '#fff'; p.fillRect(0, 0, B, H);
    p.fillStyle = K.inkt; p.fillRect(x(WAND), 54, Math.max(2.5, x(a)), bodem - 54); const ye = bodem - (bodem - 54) * E() / V0; p.strokeStyle = K.energie; p.lineWidth = 2.5; p.setLineDash([2, 8]); p.lineCap = 'round'; p.beginPath(); p.moveTo(0, ye); p.lineTo(B, ye); p.stroke(); p.setLineDash([]);
    p.beginPath(); p.moveTo(0, bodem); for (let i = 0; i < N; i += 3) p.lineTo(x(i * dx), bodem - Math.min(bodem - 8, (re[i] ** 2 + im[i] ** 2) * sch * (H / 340))); p.lineTo(B, bodem); p.closePath(); p.fillStyle = 'rgba(47,98,240,.35)'; p.fill(); p.strokeStyle = K.golf; p.lineWidth = 3; p.stroke();
    p.fillStyle = K.inkt; p.fillRect(0, bodem, B, 3); p.font = '600 14px Inter, sans-serif'; p.textAlign = 'center'; p.fillText(`wand, ${getal(a, 2)} nm dik`, x(WAND + a / 2), 40); p.textAlign = 'left'; p.fillText(B < 560 ? 'energie' : 'energie van het elektron', 10, ye - 9 < 30 ? ye + 20 : ye - 9); p.textAlign = 'left'; p.fillText('5 nanometer', 10, H - 8); p.fillRect(110, H - 14, x(5), 4);
    if (stip) { p.fillStyle = K.stip; p.strokeStyle = '#fff'; p.lineWidth = 3; p.beginPath(); p.arc(x(stip), bodem - 26, 10, 0, 7); p.fill(); p.stroke(); }
  }
  const pct = q => q >= .1 ? `${getal(q * 100)} procent` : q >= .001 ? `${getal(q * 100, 1)} procent` : `1 op de ${getal(+(1 / q).toPrecision(1))}`;
  function zeg() {
    $('o-tun-b').textContent = `${getal(breed(), 2)} nm`; $('o-tun-e').textContent = `${getal(E() / V0 * 100)} procent van de wand`; const t = exact(E(), breed());
    $('tun-tekst').textContent = stip ? (stip > WAND ? `Gemeten: achter de wand. Je vindt altijd een heel elektron, nooit een stukje. Aantal metingen tot nu toe: ${tel[0] + tel[1]}, waarvan ${tel[1]} achter de wand. Schiet een nieuw elektron om nog eens te meten.` : `Gemeten: vóór de wand. Aantal metingen tot nu toe: ${tel[0] + tel[1]}, waarvan ${tel[1]} achter de wand. Schiet een nieuw elektron om nog eens te meten.`) : klaar ? `Van de golf zit nu ${pct(T)} achter de wand. Dat is de kans dat je het elektron daar vindt. Meet maar.` : `Bij deze wand is de kans op doorkomen ongeveer ${pct(t)}. Een knikker met te weinig vaart rolt altijd terug.`;
    $('tun-meet').disabled = !klaar || stip !== null;
  }
  const vraag = lus(el, () => { if (!loopt) return false; for (let i = 0; i < 26; i++) stap(); const einde = 12.5 / (2 * HM * Math.sqrt(E() / HM) / HB); if (tijd > einde) { loopt = false; klaar = true; T = door(); zeg(); } teken(); return loopt; });
  const weer = () => { loopt = false; tel = [0, 0]; begin(); teken(); zeg(); };
  $('tun-schiet').addEventListener('click', () => { begin(); zeg(); if (rustig()) { const e = 12.5 / (2 * HM * Math.sqrt(E() / HM) / HB); while (tijd < e) stap(); klaar = true; T = door(); zeg(); return teken(); } loopt = true; vraag(); });
  $('tun-meet').addEventListener('click', () => { let r = Math.random(), i = 0; for (; i < N - 1 && r > 0; i++) r -= (re[i] ** 2 + im[i] ** 2) * dx; stip = Math.max(.4, Math.min(L - .4, i * dx)); tel[stip > WAND ? 1 : 0]++; teken(); zeg(); });
  ['tun-b', 'tun-e'].forEach(i => $(i).addEventListener('input', weer)); begin(); bijMaat(teken); zeg();
  window.Tunnel = { exact, door: () => door(), test(b, e) { $('tun-b').value = b * 100; $('tun-e').value = e * 10; begin(); const s = 12.5 / (2 * HM * Math.sqrt(E() / HM) / HB); while (tijd < s) stap(); let n = 0; for (let i = 0; i < N; i++) n += re[i] ** 2 + im[i] ** 2; return [door(), exact(E(), breed()), n * dx]; } };

  /* ---- aftasten met een naald: stroom ∝ e^(−2κd), κ = √(φ / 0,0381), φ = 4,5 eV: per 0,1 nm bijna negen keer zo weinig ---- */
  const svg = $('p-stm'), KAP = 2 * Math.sqrt(4.5 / HM), A = .288, hoogte = u => .022 * Math.cos(2 * Math.PI * u / A) + (Math.abs(u - 5 * A) < A / 2 ? -.075 * Math.cos(Math.PI * (u - 5 * A) / A) ** 2 : 0) + (Math.abs(u - 9 * A) < A / 2 ? .07 * Math.cos(Math.PI * (u - 9 * A) / A) ** 2 : 0); let spoor = new Map();
  function naald() {
    const [B, H] = doek(svg, 340), n = 12, br = n * A, u = +$('stm-x').value / 1000 * (br - A), x = q => (q + A / 2) / br * B, s = B / n, bodem = 262, punt = q => 190 - hoogte(q) * 260; spoor.set(Math.round(u * 100), u);
    let t = [0, 1].map(j => Array.from({ length: n + 1 }, (_, i) => rond((i + (j ? 0 : .5)) * s, bodem + (j ? s * .78 : 0), s * .5, j ? '#d9dbea' : i === 5 ? 'none' : i === 9 ? K.energie : '#b4b9d6', i === 5 && !j ? 2.5 : 0, K.lijn, i === 5 && !j ? 'stroke-dasharray="4 7"' : '')).join('')).reverse().join('');
    if (t) t = t.replace(/cy="[\d.]+" r="[\d.]+" fill="#ff8a00"/, m => m.replace(/cy="[\d.]+"/, `cy="${bodem - 7}"`));
    const r = [...spoor.values()].sort((a, b) => a - b), delen = []; r.forEach((q, i) => { if (i && q - r[i - 1] < .12) delen.at(-1).push(q); else delen.push([q]); }); t += delen.map(d => lijn(d.map(q => [x(q), 58 - hoogte(q) * 420]), K.stip, 4)).join('');
    const nx = x(u), ny = punt(u) + 8; t += pad(`M${f1(nx - 34)} 92L${f1(nx + 34)} 92L${f1(nx + 9)} ${f1(ny - 14)}Q${f1(nx)} ${f1(ny + 2)} ${f1(nx - 9)} ${f1(ny - 14)}Z`, K.inkt) + streep(nx, ny + 2, nx, ny + 22, 4, K.golf, 'stroke-dasharray="1 7"');
    t += tekst(10, 22, 'getekend door de naald', 14, 'text-anchor="start" font-weight="600"'); svg.innerHTML = t; const rond_ = spoor.size;
    $('stm-tekst').textContent = Math.abs(u - 5 * A) < A * .45 ? 'Hier zakt de naald: er ontbreekt een atoom.' : Math.abs(u - 9 * A) < A * .45 ? 'Hier gaat de naald omhoog: een vreemd atoom steekt uit.' : rond_ < 40 ? 'De naald houdt de tunnelstroom gelijk en beweegt dus mee met de atomen eronder.' : 'Elke bobbel is één atoom. Zoek ook het gat en het vreemde atoom.';
  }
  $('stm-x').addEventListener('input', e => { const nu = +e.target.value, was = naald.was ?? nu; for (let i = 1; i < 12; i++) { const u = (was + (nu - was) * i / 12) / 1000 * (11 * A); spoor.set(Math.round(u * 100), u); } naald.was = nu; naald(); }); bijMaat(naald); naald.was = +$('stm-x').value;
})();
