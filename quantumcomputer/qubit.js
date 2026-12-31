/* Eén qubit: de Blochbol bovenaan en de interferometer daaronder. */
(function () {
  'use strict';
  const T = window.Teken, { f1, reeks } = window.Helder, $ = id => document.getElementById(id), W = Math.SQRT1_2;

  /* ---- de Blochbol: een poort is een draaiing van de vector r om een as ---- */
  const POORT = {
    H: { as: [W, 0, W], hoek: Math.PI, m: ['1/√2', '1/√2', '1/√2', '−1/√2'], t: 'H kantelt de pijl. Stond hij recht omhoog of omlaag, dan ligt hij nu opzij en is de kans op 0 en op 1 elk 50%. Lag hij door een eerdere H al opzij, dan staat hij nu weer recht. Zonder Z ertussen komt hij terug waar hij begon, met één keer Z ertussen komt hij precies aan de andere kant uit.' },
    X: { as: [1, 0, 0], hoek: Math.PI, m: ['0', '1', '1', '0'], t: 'X verwisselt 0 en 1. Een kans van 100% op 0 wordt dus een kans van 100% op 1.' },
    Z: { as: [0, 0, 1], hoek: Math.PI, m: ['1', '0', '0', '−1'], t: 'Z draait de pijl een halve slag om de verticale as. De kansen op 0 en 1 veranderen daardoor niet, alleen de richting. Staat de pijl recht omhoog of omlaag, dan zie je niets veranderen.' },
    S: { as: [0, 0, 1], hoek: Math.PI / 2, m: ['1', '0', '0', 'i'], t: 'S draait een kwartslag om de verticale as.' },
    T: { as: [0, 0, 1], hoek: Math.PI / 4, m: ['1', '0', '0', 'e<sup>iπ/4</sup>'], t: 'T draait een achtste slag om de verticale as. Met H, T en een poort tussen twee qubits (CNOT) kun je elke quantumberekening zo dicht benaderen als je wilt.' }
  };
  const open = () => $('bol-diep').open;
  let r = [0, 0, 1], keten = [], bezig = false, blik = -.62, spoor = [];
  const draai = (v, [a, b, c], h) => { const C = Math.cos(h), S = Math.sin(h), d = (a * v[0] + b * v[1] + c * v[2]) * (1 - C); return [v[0] * C + (b * v[2] - c * v[1]) * S + a * d, v[1] * C + (c * v[0] - a * v[2]) * S + b * d, v[2] * C + (a * v[1] - b * v[0]) * S + c * d]; };
  function tekenBol() {
    const svg = $('bol'), [B, H] = T.doek(svg, b => Math.min(430, b * .86)), R = Math.min(B * .33, H * .38), cx = B / 2, cy = H / 2, kantel = .34;
    const p = ([x, y, z]) => { const u = x * Math.sin(-blik) + y * Math.cos(-blik), d = x * Math.cos(blik) + y * Math.sin(blik); return [cx + u * R, cy - (z * Math.cos(kantel) - d * Math.sin(kantel)) * R, d]; };
    const lijn = f => 'M' + Array.from({ length: 61 }, (_, i) => p(f(i / 60 * 2 * Math.PI)).slice(0, 2).map(f1).join(' ')).join('L');
    const as = (v, naam, dx = 0, dy = 0) => { const [x, y] = p(v), [a, b] = p(v.map(k => -k)), [tx, ty] = p(v.map(k => k * 1.2)); return T.pad(`M${f1(a)} ${f1(b)}L${f1(x)} ${f1(y)}`, 'none', 1.5, T.STIL) + T.tekst(tx + dx, ty + 6 + dy, naam, 17, 'font-weight="600"'); };
    const min = (v, naam) => { const [tx, ty] = p(v.map(k => k * 1.2)); return T.tekst(tx, ty + 6, naam, 17, 'font-weight="600"'); };
    let s = T.rond(cx, cy, R, '#fff4ea', 2, T.STIL) + T.pad(lijn(h => [Math.cos(h), Math.sin(h), 0]), '#ffe3cb', 2, T.OP[1], 'fill-opacity=".6"') + T.pad(lijn(h => [Math.cos(h), 0, Math.sin(h)]), 'none', 1.2, T.STIL);
    // de namen van de andere vier punten horen bij de verdieping
    s += as([0, 0, 1], open() ? '|0⟩' : '0') + min([0, 0, -1], open() ? '|1⟩' : '1') + as([1, 0, 0], open() ? '|+⟩' : '') + as([0, 1, 0], open() ? '|+i⟩' : '') + (open() ? min([-1, 0, 0], '|−⟩') + min([0, -1, 0], '|−i⟩') : '');
    if (spoor.length > 1) s += T.pad('M' + spoor.map(v => p(v).slice(0, 2).map(f1).join(' ')).join('L'), 'none', 4, T.NEER[1], 'stroke-dasharray="1 8"');
    const [x, y] = p(r), [vx, vy] = p([r[0], r[1], 0]);
    s += T.pad(`M${f1(x)} ${f1(y)}L${f1(vx)} ${f1(vy)}L${f1(cx)} ${f1(cy)}`, 'none', 2, T.INKT, 'stroke-dasharray="2 6"') + T.pijl(cx, cy, x, y, 7, T.OP[2]) + T.rond(cx, cy, 5, T.INKT);
    svg.innerHTML = s;
  }
  function toestand() {
    const th = Math.acos(Math.max(-1, Math.min(1, r[2]))), pool = Math.hypot(r[0], r[1]) < 1e-6; let ph = pool ? 0 : Math.atan2(r[1], r[0]); if (ph < -1e-6) ph += 2 * Math.PI;
    const a = Math.cos(th / 2), b = Math.sin(th / 2), g = Math.round(ph / Math.PI * 180), p1 = Math.round(b * b * 100);
    const fase = g === 0 || b < 1e-6 ? '' : g === 180 ? '−' : g === 90 ? 'i · ' : g === 270 ? '−i · ' : `e<sup>i·${g}°</sup> · `;
    $('psi').innerHTML = `|ψ⟩ = <b class="op">${T.vast(a)}</b> |0⟩ ${fase === '−' ? '−' : '+'} ${fase === '−' ? '' : fase}<b class="neer">${T.vast(b)}</b> |1⟩`;
    $('psi-hoek').innerHTML = `θ = ${Math.round(th / Math.PI * 180)}°, φ = ${b < 1e-6 || a < 1e-6 ? 'onbepaald' : g + '°'}`;
    $('psi-kans').innerHTML = `<span style="width:${100 - p1}%"></span>`; $('psi-kans-t').textContent = `Kans op 0: ${100 - p1}%   Kans op 1: ${p1}%`;
  }
  const zeg = t => { $('bol-tekst').innerHTML = t; };
  function rij() { $('bol-keten').innerHTML = (keten.length ? 'Gedaan: ' : '') + keten.map(k => `<span>${k}</span>`).join(''); }
  function pas(k) {
    if (bezig) return; if (keten.length > 9) keten = keten.slice(-9);
    const P = POORT[k], van = r; bezig = true; keten.push(k); rij(); spoor = [];
    T.loop(520, t => { r = draai(van, P.as, P.hoek * t); spoor.push(r); tekenBol(); toestand(); }, () => { bezig = false; });
    $('matrix').innerHTML = `<span class="mnaam">${k} =</span><span class="m">${P.m.map(c => `<i>${c}</i>`).join('')}</span>`;
    zeg(P.t);
  }
  document.querySelectorAll('[data-poort]').forEach(b => b.addEventListener('click', () => pas(b.dataset.poort)));
  $('bol-meet').addEventListener('click', () => {
    if (bezig) return; const p1 = (1 - r[2]) / 2, u = Math.random() < p1 ? 1 : 0; r = [0, 0, u ? -1 : 1]; spoor = []; keten.push(`meting: ${u}`); rij(); tekenBol(); toestand();
    zeg(`Uitkomst ${u}. De kans daarop was ${Math.round((u ? p1 : 1 - p1) * 100)}%. De pijl staat nu op ${u}, en waar hij eerst stond is niet meer te achterhalen. Meet nog een keer en je krijgt zeker weer ${u}.`);
  });
  $('bol-nul').addEventListener('click', () => { if (bezig) return; r = [0, 0, 1]; keten = []; spoor = []; rij(); tekenBol(); toestand(); zeg('Begin met H en kijk wat er met de pijl gebeurt. Doe daarna Z en nog een keer H.'); });
  let sleep = null;
  $('bol').addEventListener('pointerdown', e => { sleep = [e.clientX, blik]; $('bol').setPointerCapture(e.pointerId); });
  $('bol').addEventListener('pointermove', e => { if (sleep) { blik = sleep[1] - (e.clientX - sleep[0]) / 160; tekenBol(); } });
  ['pointerup', 'pointercancel'].forEach(s => $('bol').addEventListener(s, () => { sleep = null; }));

  /* ---- de interferometer: H, fase φ, H. Per uitkomst tellen we twee paden op. ---- */
  let kijk = false;
  function interferentie() {
    const g = Number($('fi').value), f = g * Math.PI / 180, svg = $('paden'), smal = (svg.clientWidth || 600) < 480, [B, H] = T.doek(svg, smal ? 620 : 330);
    $('o-fi').textContent = `${g}°`;
    const k0 = kijk ? .5 : Math.cos(f / 2) ** 2, vakB = smal ? B : B / 2, maat = Math.min(vakB * .3, 96);
    // schema
    const y = 44, stap = B / 6, doos = (x, t) => T.vak(x - 21, y - 21, 42, 42, T.NEER[0], 8) + T.tekst(x, y + 7, t, 19, 'font-weight="700"');
    let s = T.pad(`M${stap * .8} ${y}H${B - stap * .7}`, 'none', 3, T.INKT) + T.tekst(stap * .45, y + 6, '0', 18, 'font-weight="600"') + doos(stap * 1.5, 'H') + doos(stap * 3, 'φ') + doos(stap * 4.5, 'H') + (kijk ? T.vak(stap * 2.25 - 20, y - 17, 40, 34, T.GEEL, 6) + T.pad(`M${stap * 2.25 - 12} ${y + 9}a12 12 0 0 1 24 0M${stap * 2.25} ${y + 9}l8 -14`, 'none', 2.5, T.INKT) : '') + T.vak(B - stap * .75, y - 17, 40, 34, '#fff', 6, `stroke="${T.INKT}" stroke-width="2.5"`) + T.pad(`M${B - stap * .75 + 8} ${y + 9}a12 12 0 0 1 24 0M${B - stap * .75 + 20} ${y + 9}l8 -14`, 'none', 2.5, T.INKT);
    [0, 1].forEach(u => {
      const x0 = smal ? B / 2 : vakB * (u + .5), y0 = smal ? 200 + u * 270 : 205, p = u ? 1 - k0 : k0, teken = u ? -1 : 1, a = [.5, 0], b = [teken * .5 * Math.cos(f), teken * .5 * Math.sin(f)], S = maat, bx = x0, o = Math.abs(Math.sin(f)) < .2 && !kijk ? 5 : 0;
      s += T.tekst(x0, y0 - S * .72 - 24, `uitkomst ${u}`, 17, 'font-weight="700"') + T.rond(bx, y0, S, 'none', 1.2, T.STIL);
      const e1 = [bx + a[0] * S * 1, y0], e2 = [e1[0] + b[0] * S, y0 - b[1] * S];
      if (kijk) s += T.pijl(bx, y0, bx + S * .5, y0, 6, T.PAD0) + T.pijl(bx, y0, bx + b[0] * S, y0 - b[1] * S, 6, T.PAD1);
      else s += T.pijl(bx, y0 - o, e1[0], e1[1] - o, 6, T.PAD0) + T.pijl(e1[0], e1[1] + o, e2[0], e2[1] + o, 6, T.PAD1) + (o ? '' : T.pijl(bx, y0, ...e2, 3, T.INKT));
      s += T.tekst(x0, y0 + S + 28, `kans ${Math.round(p * 100)}%`, 20, 'font-weight="700"');
    });
    svg.innerHTML = s;
    $('paden-tekst').innerHTML = kijk ? 'Door de meting ligt vast welk pad is genomen. Je telt nu geen pijlen meer op, maar kansen. Elke uitkomst krijgt 50%, waar de schuif ook staat. Hetzelfde gebeurt als iets uit de omgeving, zoals warmte of licht, de qubit tijdens de berekening verstoort.'
      : g % 360 === 0 ? 'Voor uitkomst 0 wijzen de pijlen dezelfde kant op. Voor uitkomst 1 heffen ze elkaar op. Na twee keer H is de qubit dus zeker weer 0. Verschuif de fase om te zien hoe de kansen veranderen.'
      : g === 180 ? 'De fase is een halve slag gedraaid. Nu heffen de pijlen elkaar op bij uitkomst 0, en is de uitkomst zeker 1. Vóór de tweede H was dat nog niet te meten: daar waren beide kansen 50%, bij elke stand van de schuif.'
      : `De dunne donkere pijl is de groene en de roze pijl bij elkaar opgeteld. Hoe langer hij is, hoe groter de kans op die uitkomst. Uitkomst 0 krijgt nu ${Math.round(k0 * 100)}%.`;
  }
  $('fi').addEventListener('input', () => { interferentie(); dispatchEvent(new CustomEvent('golffase', { detail: $('fi').value * Math.PI / 180 })); });
  document.querySelectorAll('[data-kijk]').forEach(b => b.addEventListener('click', () => { kijk = b.dataset.kijk === '1'; document.querySelectorAll('[data-kijk]').forEach(k => k.setAttribute('aria-pressed', k === b)); interferentie(); }));

  /* ---- elke qubit erbij verdubbelt de vector ---- */
  const NUL = n => n < 1e6 ? T.getal(n) : [[1e18, 'triljoen'], [1e15, 'biljard'], [1e12, 'biljoen'], [1e9, 'miljard'], [1e6, 'miljoen']].filter(([g]) => n >= g).slice(0, 1).map(([g, w]) => `${T.getal(n / g, n / g < 10 ? 1 : 0)} ${w}`)[0];
  function aantal() {
    const n = +$('aantal').value, byte = 2 ** n * 16, [g, w] = [[1e18, 'exabyte'], [1e15, 'petabyte'], [1e12, 'terabyte'], [1e9, 'gigabyte'], [1e6, 'megabyte'], [1e3, 'kilobyte'], [1, 'byte']].find(([g]) => byte >= g);
    $('o-aantal').textContent = n; $('golven').textContent = NUL(2 ** n);
    $('geheugen').innerHTML = `Dat allemaal opslaan kost <b>${T.getal(byte / g, byte / g < 10 ? 1 : 0)} ${w}</b>. Een meting geeft <b>${n} ${n === 1 ? 'bit' : 'bits'}</b>.`;
    const [B, H] = T.doek($('blokjes'), 92), lg = Math.log10(2 ** n * 16), x = v => 12 + v / 20 * (B - 24), merk = [[10.2, 'laptop'], [16, 'supercomputer']];
    $('blokjes').innerHTML = T.vak(12, 34, B - 24, 20, T.BLEEK, 10) + T.vak(12, 34, x(lg) - 12, 20, T.OP[1], 10) + merk.map(([v, t]) => T.pad(`M${f1(x(v))} 26V62`, 'none', 2.5, T.INKT) + T.tekst(x(v), 19, t, 14)).join('') + T.tekst(12, 80, '1 byte', 14, 'text-anchor="start"') + T.tekst(B - 12, 80, '10²⁰ byte', 14, 'text-anchor="end"');
  }
  $('aantal').addEventListener('input', aantal);

  const alles = () => { tekenBol(); toestand(); interferentie(); aantal(); };
  $('bol-nul').click(); alles(); addEventListener('resize', alles);
})();
