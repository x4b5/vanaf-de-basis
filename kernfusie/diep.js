/* Rekenproefjes in de verdieping: de Gamow-piek, de cirkelstraal, het Lawsondiagram, het verbrande deel en de stroom die overblijft. */
(function () {
  'use strict';
  const { pad, buis, rond, tekst, doek, getal, INKT, ROZE, BLAUW, GROEN, ORANJE, GEEL, GRIJS } = window.Neon, { kans } = window.Reactor, $ = id => document.getElementById(id);
  const opnieuw = []; addEventListener('resize', () => opnieuw.forEach(f => f()));
  const HOOG = '⁰¹²³⁴⁵⁶⁷⁸⁹', macht = n => '10' + (n < 0 ? '⁻' : '') + [...String(Math.abs(n))].map(c => HOOG[c]).join(''), weten = (v, d = 1) => { const e = Math.floor(Math.log10(v)); return `${getal(v / 10 ** e, d)}\u00a0·\u00a0${macht(e)}`; };

  /* Werkzame doorsnede van D-T in barn, energie in keV in het zwaartepuntstelsel (Bosch en Hale, 1992, tabel IV; geldig van 0,5 tot 550 keV) */
  const doorsnede = E => (6.927e4 + E * (7.454e8 + E * (2.050e6 + E * 5.2002e4))) / (1 + E * (63.8 + E * (-0.995 + E * (6.981e-5 + E * 1.728e-4)))) / (E * Math.exp(34.3827 / Math.sqrt(E))) / 1000;
  function gamow() {
    const T = +$('gam').value, b = doek($('p-gamow'), 300), MAX = 150, x = E => 20 + E / MAX * (b - 40), stap = 0.5;
    const lijnen = [E => E * Math.exp(-E / T), doorsnede, E => E * Math.exp(-E / T) * doorsnede(E)].map(f => { const p = []; for (let E = stap; E <= MAX; E += stap) p.push([E, f(E)]); const top = p.reduce((a, q) => q[1] > a[1] ? q : a); return { top: top[0], d: p.map(([E, v], i) => (i ? 'L' : 'M') + x(E).toFixed(1) + ' ' + (248 - v / top[1] * 176).toFixed(1)).join('') }; });
    let s = pad(lijnen[2].d + `L${x(MAX)} 248L${x(stap)} 248Z`, '#ffd0f1') + pad(lijnen[0].d, 'none', 4, BLAUW) + pad(lijnen[1].d, 'none', 4, ORANJE) + buis(lijnen[2].d, ROZE, 7) + pad(`M20 248H${b - 20}`, 'none', 3);
    s += [0, 50, 100, 150].map(E => tekst(x(E), 270, E, { maat: 15, aan: E ? E === 150 ? 'end' : 'middle' : 'start' })).join('') + tekst(b / 2, 291, 'energie van de botsing (keV)', { maat: 15 });
    const smal = b < 480; s += [['deeltjes', BLAUW], [smal ? 'kans' : 'kans op fusie', ORANJE], [smal ? 'product' : 'het product', ROZE]].map(([t, k], i) => { const q = 20 + (smal ? [0, 104, 178] : [0, 120, 270])[i]; return pad(`M${q} 24h16`, 'none', 6, k) + tekst(q + 24, 29, t, { aan: 'start', maat: 15, vet: 600 }); }).join('');
    $('p-gamow').innerHTML = s; $('o-gam').textContent = `${getal(T, 1)} keV`;
    $('gam-tekst').textContent = `Bij ${getal(T * 11.604)} miljoen graden gebeuren de meeste fusies bij ${getal(lijnen[2].top)} keV, ${getal(lijnen[2].top / T, 1)} keer de temperatuur. De reactiviteit ⟨σv⟩ is ${weten(kans(T))} m³/s.`;
  }
  $('gam').addEventListener('input', gamow); gamow(); opnieuw.push(gamow);

  /* de straal van de cirkels: snelheid dwars op het veld uit E = kT */
  function larmor() {
    const T = +$('lar-t').value, B = +$('lar-b').value, straal = m => Math.sqrt(2 * m * T * 1.602e-16) / (1.602e-19 * B) * 1000;
    $('o-lar-t').textContent = getal(T) + ' keV'; $('o-lar-b').textContent = getal(B, 1) + ' tesla';
    $('lar-tekst').textContent = `Een deuteriumkern draait rondjes met een straal van ${getal(straal(3.344e-27), 1)} millimeter, een elektron van ${getal(straal(9.109e-31), 3)} millimeter. Het plasma van ITER is 4 meter breed.`;
  }
  ['lar-t', 'lar-b'].forEach(i => $(i).addEventListener('input', larmor)); larmor();

  /* Het Lawsondiagram. Meetpunten: Wurzel en Hsu (2022), tabel VI: ionentemperatuur in het hart (keV) en drievoudig product (keV s per m³). */
  const MACHINE = [['T-3, 1969', 0.3, 2e16, 1, 14, 5], ['W7-X, 2017', 3.5, 6.2e19, 1, -14, 5], ['JT-60U, 1998', 16.8, 5.6e20, 1, -14, 8], ['JET, 1991', 22, 6e20, 1, 4, 24], ['TFTR, 1995', 43, 7.9e20, 1, -4, -16], ['ITER', 20, 7.4e21, 0, 14, -4], ['SPARC', 20, 6.2e21, 0, -14, 10]];
  const nodig = (T, Q) => { const w = kans(T) * 17.6 / 4 * 1000 * (0.2 + 1 / Q) - 9.1e-37 / 1.602e-16 * Math.sqrt(T); return w > 0 ? 3 * T * T / w : Infinity; };
  let eigen = null;
  function lawson() {
    const el = $('p-lawson'), b = doek(el, 440), x = T => 58 + (Math.log10(T) + 1) / 3 * (b - 76), y = v => 388 - (Math.log10(v) - 16) / 7 * 366; let s = '';
    for (let e = 16; e <= 23; e++) s += pad(`M58 ${y(10 ** e)}H${b - 18}`, 'none', 1.2, GRIJS) + tekst(50, y(10 ** e) + 5, macht(e), { aan: 'end', maat: 15 });
    s += [0.1, 1, 10, 100].map(T => pad(`M${x(T)} 22V388`, 'none', 1.2, GRIJS) + tekst(x(T), 410, T === 0.1 ? '0,1' : T, { maat: 15, aan: T === 100 ? 'end' : 'middle' })).join('') + tekst((58 + b) / 2, 432, 'temperatuur (keV)', { maat: 15 });
    [[1, BLAUW, 'Q = 1'], [10, ORANJE, 'Q = 10'], [Infinity, ROZE, b < 480 ? 'Q = ∞' : 'ontsteking']].forEach(([Q, k, naam], j) => {
      let d = ''; for (let i = 0; i <= 160; i++) { const T = 10 ** (0.2 + i / 160 * 1.8), v = nodig(T, Q); if (v < 1e23) d += (d ? 'L' : 'M') + x(T).toFixed(1) + ' ' + y(v).toFixed(1); }
      s += pad(d, 'none', 5, k) + pad(`M70 ${40 + j * 22}h18`, 'none', 6, k) + tekst(96, 45 + j * 22, naam, { aan: 'start', maat: 15, vet: 600 });
    });
    s += MACHINE.map(([n, T, v, gemeten, dx, dy]) => rond(x(T), y(v), 7, gemeten ? GROEN : '#fff', 2.6) + `<text x="${x(T) + dx}" y="${y(v) + dy}" text-anchor="${dx > 0 ? 'start' : dx < -5 ? 'end' : 'middle'}" style="font-size:15px;paint-order:stroke;stroke:#fff;stroke-width:4px">${b < 480 ? n.split(',')[0] : n}</text>`).join('');
    if (eigen && eigen.v >= 1e16) s += rond(x(eigen.T), y(Math.min(1e23, eigen.v)), 10, GEEL, 3.5);
    el.innerHTML = s;
  }
  window.Reactor.bij = (s, m) => {
    const T = s.t / 1.5 / 11.604, v = s.n * 1e20 * T * m.tau; eigen = { T, v };
    $('r-som').textContent = `Gemiddeld ${getal(T, 1)} keV. Opsluittijd ${getal(m.tau, m.tau < 1 ? 2 : 1)} seconde. Drievoudig product ${weten(v)} keV·s/m³. Druk ${getal(m.druk, 1)} bar, het veld verdraagt in dit model ${getal(m.houdt, 1)} bar.`;
    lawson();
  };
  window.Reactor.toon(); opnieuw.push(lawson);

  /* het verbrande deel bij een laserschot */
  function brand() {
    const r = +$('rho').value, f = r / (r + 6); $('o-rho').textContent = getal(r, 1) + ' g/cm²';
    $('rho-tekst').textContent = `Er verbrandt ${getal(f * 100)} procent. ${r < 1 ? 'De brandstof vliegt uit elkaar voor het meeste is gefuseerd.' : r < 2.8 ? 'Voor een centrale is dit nog weinig: elk bolletje moet zijn eigen lasers terugverdienen.' : 'Hier mikken ontwerpen voor een lasercentrale op. Vloeibare brandstof moet daarvoor tot honderden malen worden samengeperst.'}`;
  }
  $('rho').addEventListener('input', brand); brand();

  /* de kringloop: warmte = fusie + verwarming; 40 procent wordt stroom, 40 procent van de stroom komt als verwarming in het plasma */
  function netto() {
    const Q = +$('qe').value, eigen = 1 / (0.16 * (Q + 1)), net = 1 - eigen, pct = v => getal(v * 100) + '%';
    $('o-qe').textContent = Q; $('qe-e').style.width = Math.min(1, eigen) * 100 + '%'; $('qe-et').textContent = pct(eigen); $('qe-n').style.width = Math.max(0, net) * 100 + '%'; $('qe-nt').textContent = net > 0 ? pct(net) : 'niets';
    $('qe-tekst').textContent = net <= 0 ? 'De verwarming vraagt meer stroom dan de centrale maakt.' : net < 0.6 ? 'De centrale levert stroom, maar gebruikt er zelf een groot deel van.' : 'Het grootste deel van de stroom gaat naar het net.';
  }
  $('qe').addEventListener('input', netto); netto();
})();
