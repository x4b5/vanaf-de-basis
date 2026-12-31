/* Drie proeven over gevaar dat geen geluid maakt of een onbekende naam heeft: het zwembad, koolmonoxide in huis en de schatting van sepsis. */
(function () {
  'use strict';
  const { K, $, f1, klem, nl, tekst, lijn, pad, rond, vak, zet, raak, klik, schuif, zeg, stil } = Teken;

  // vier zwemmers, waarvan nummer 3 verdrinkt
  const WIE = [
    ['Deze zwemmer roept en zwaait.', 'Dat is nood, dus ook hier moet hulp komen. Maar wie nog kan roepen, krijgt lucht en kan meestal nog een touw vastpakken. Een van de andere zwemmers heeft nog sneller hulp nodig. Klik op wie jij denkt dat het is.'],
    ['Deze zwemmer drijft op de rug.', 'Het gezicht blijft boven water en de ademhaling gaat gewoon door. Dit is uitrusten.'],
    ['Dit is degene die verdrinkt.', 'De mond komt net boven water en zakt weer weg, te kort om te roepen. De armen duwen zijwaarts op het water. Het lichaam hangt rechtop en komt niet vooruit.'],
    ['Deze zwemmer spettert met een bal.', 'Veel beweging en veel lawaai. Wie genoeg lucht heeft om te gillen van plezier, verdrinkt op dat moment niet.']
  ];
  let kies = -1, t = 0, loopt = false, vorig = 0, begin = false;
  const golf = (b, y, f, a) => { let d = `M0 ${f1(y)}`; for (let x = 0; x <= b; x += 12) d += `L${x} ${f1(y + Math.sin(x / 26 + f) * a)}`; return d; };
  const arm = (x1, y1, x2, y2, x3, y3) => pad(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}L${f1(x3)} ${f1(y3)}`, 'none', K.huid, 9);
  const hoofd = (x, y, r, kleur, dop) => rond(x, y, r, K.huid, K.inkt, 1.8) + pad(`M${f1(x - r)} ${f1(y - 1)}A${r} ${r} 0 0 1 ${f1(x + r)} ${f1(y - 1)}Z`, dop, K.inkt, 1.8);
  // de tekening beweegt, de klikvlakken erboven blijven staan zodat een klik of de focus niet verdwijnt
  let maatB = 0; const plekken = b => { const smal = b < 560; return { smal, h: smal ? 400 : 330, P: smal ? [[.25, 120], [.74, 118], [.27, 285], [.74, 285]] : [[.13, 165], [.38, 165], [.63, 165], [.88, 165]] }; };
  function kunst(b) {
    const { smal, h, P } = plekken(b); let s = vak(0, 0, b, h, '#dff0fd') + vak(0, smal ? 60 : 90, b, h, K.water);
    for (let i = 0; i < 5; i++) s += pad(golf(b, (smal ? 78 : 112) + i * (smal ? 72 : 46), t * 1.4 + i * 1.9, 3), 'none', '#7fbdec', 2);
    P.forEach(([u, y], i) => {
      const x = u * b; let z = '';
      if (i === 0) { const w = Math.sin(t * 7) * 12, o = Math.sin(t * 2) * 2; z = arm(x - 10, y + 12 + o, x - 26, y - 14, x - 28 + w, y - 42) + arm(x + 10, y + 12 + o, x + 26, y - 14, x + 28 + w, y - 42) + hoofd(x, y - 6 + o, 14, 0, K.rood) + rond(x, y + 1 + o, 3.6, '#7a1f1f') + tekst(x, y - 58, 'Help!', { anker: 'middle', maat: 15, vet: 1 }); }
      if (i === 1) { const o = Math.sin(t * 1.3) * 2; z = pad(`M${f1(x - 6)} ${f1(y + 6 + o)}L${f1(x + 44)} ${f1(y + 8 + o)}`, 'none', K.blauw, 15) + pad(`M${f1(x + 44)} ${f1(y + 8 + o)}L${f1(x + 66)} ${f1(y + 7 + o)}`, 'none', K.huid, 9) + arm(x, y + 6 + o, x - 4, y + 18 + o, x - 32, y + 16 + o) + rond(x - 20, y + 2 + o, 14, K.huid, K.inkt, 1.8) + pad(`M${f1(x - 32)} ${f1(y - 6 + o)}A14 14 0 0 0 ${f1(x - 32)} ${f1(y + 10 + o)}Z`, K.haar, K.inkt, 1.5); }
      if (i === 2) { const o = 5 + Math.sin(t * 2.6) * 8, q = Math.sin(t * 2.6 + .8) * 6; z = arm(x - 9, y + 20 + o, x - 24, y + 11 + q, x - 42, y + 10 + q) + arm(x + 9, y + 20 + o, x + 24, y + 11 + q, x + 42, y + 10 + q) + rond(x, y + 2 + o, 14, K.huid, K.inkt, 1.8) + pad(`M${f1(x - 14)} ${f1(y + 4 + o)}A14 14 0 0 1 ${f1(x + 10)} ${f1(y - 8 + o)}L${f1(x + 6)} ${f1(y - 3 + o)}L${f1(x - 6)} ${f1(y + 2 + o)}Z`, K.haar, K.inkt, 1.5) + `<ellipse cx="${f1(x + 5)}" cy="${f1(y + 7 + o)}" rx="3" ry="2.6" fill="#7a1f1f"/>`; }
      if (i === 3) { const w = Math.sin(t * 9), o = Math.sin(t * 3) * 3; z = rond(x + 26, y - 34 - Math.abs(Math.sin(t * 2.2)) * 24, 11, K.geel, K.inkt, 1.8) + arm(x + 9, y + 10, x + 24, y - 6, x + 26 + w * 3, y - 18) + arm(x - 9, y + 10, x - 26, y + 2, x - 36, y + 8 + w * 9) + hoofd(x, y - 4 + o, 14, 0, K.groen) + pad(`M${f1(x - 5)} ${f1(y + 2 + o)}q5 5 10 0`, 'none', '#7a1f1f', 2) + [[-46, -2], [-38, -16], [-54, -13]].map(([p, r], k) => rond(x + p, y + r - Math.abs(Math.sin(t * 6 + k * 2)) * 10, 3.5, '#fff', K.blauw, 1.5)).join(''); }
      // het water dekt alles onder de waterlijn half af
      const lucht = i === 1 ? 14 : 17; z += `<path d="${golf(120, 0, t * 1.4 + i, 2)}L120 34L0 34Z" transform="translate(${f1(x - 60)} ${y + lucht})" fill="${K.water}"/>`;
      s += z;
    });
    return s;
  }
  const water = zet('p-water', b => {
    const { smal, h, P } = plekken(b); maatB = b;
    return { h, s: `<g class="kunst">${kunst(b)}</g>` + P.map(([u, y], i) => { const x = u * b, k = kies === i, q = y + (smal ? 56 : 76); return `<g class="plek${k ? ' gekozen' : ''}" ${raak('zwemmer', i, 'Zwemmer ' + (i + 1))}><rect class="rand" x="${f1(x - (smal ? .23 : .115) * b)}" y="${y - (smal ? 80 : 85)}" width="${f1((smal ? .46 : .23) * b)}" height="${smal ? 156 : 185}" rx="12" fill="#fff" fill-opacity="0" stroke="${K.inkt}" stroke-width="${k ? 4 : 0}"/>${rond(x, q, 15, k ? K.geel : K.inkt, K.inkt)}<text x="${f1(x)}" y="${q}" dy=".36em" text-anchor="middle" style="font-size:15px;font-weight:600;fill:${k ? K.inkt : '#fff'}">${i + 1}</text></g>`; }).join('') };
  });
  function tik(nu) { if (!loopt) return; if (vorig) t += Math.min(.05, (nu - vorig) / 1000); vorig = nu; const g = $('p-water').querySelector('.kunst'); if (g) g.innerHTML = kunst(maatB); if (begin && kies < 0) klok(); requestAnimationFrame(tik); }
  let inBeeld = false; const lopen = () => { const moet = inBeeld && !stil.matches && kies !== 2; if (moet && !loopt) { loopt = true; vorig = 0; requestAnimationFrame(tik); } else if (!moet) loopt = false; };
  new IntersectionObserver(r => { inBeeld = r[r.length - 1].isIntersecting; if (inBeeld && !begin) { begin = true; t0 = performance.now(); } lopen(); }, { threshold: .6 }).observe($('p-water'));
  let t0 = 0; const klok = () => { const n = Math.floor((performance.now() - t0) / 1000); zeg('water-klok', n < 60 ? `${n} ${n === 1 ? 'seconde' : 'seconden'} gekeken` : 'Meer dan een minuut gekeken'); };
  function kiesZwemmer(i) { kies = i; lopen(); water(); const n = t0 ? Math.max(1, Math.round((performance.now() - t0) / 1000)) : 0; if (n) zeg('water-klok', n < 60 ? `${n} ${n === 1 ? 'seconde' : 'seconden'} gekeken` : 'Meer dan een minuut gekeken'); zeg('water-tekst', `<b>${WIE[i][0]}</b> ${WIE[i][1]}${i === 2 && n && !stil.matches ? ` Je keek ${n} ${n === 1 ? 'seconde' : 'seconden'}. Meestal duurt het <b>20 tot 60 seconden</b> voordat iemand onder water zakt.` : ''}`); $('water-weer').hidden = false; }
  klik('p-water', 'zwemmer', i => kiesZwemmer(+i));
  $('water-weer').addEventListener('click', () => { kies = -1; begin = true; t0 = performance.now(); $('water-weer').hidden = true; zeg('water-tekst', 'Wie heeft nu hulp nodig? Klik op een zwemmer.'); water(); lopen(); });

  // koolmonoxide: de tijden komen uit de norm NEN-EN 50291 zoals het RIVM die weergeeft
  const ppm = schuif('co-ppm', v => v + ' ppm', () => { huis(); coTekst(); });
  const af = v => v >= 50;
  const melder = (x, y, naam, aan, links) => vak(x - 19, y, 38, 11, '#fff', 4, K.inkt, 2) + rond(x, y + 11, 4, aan ? K.rood : K.grijs, K.inkt, 1.5) + (aan ? [12, 19].map(r => pad(`M${f1(x - r)} ${y + 19}A${r + 4} ${r + 4} 0 0 0 ${f1(x + r)} ${y + 19}`, 'none', K.rood, 3)).join('') : '');
  const huis = zet('p-co', b => {
    const h = 300, w = Math.min(b - 24, 720), x = (b - w) / 2, v = ppm.v, m = b < 560 ? 13.5 : 15, k = x + w * .42;
    let s = vak(0, 0, b, h, '#e9f1f8') + pad(`M${f1(x - 6)} 66L${f1(b / 2)} 14L${f1(x + w + 6)} 66Z`, '#d98a6a', K.inkt, 2.5) + vak(x, 66, w, 200, '#fff', 0, K.inkt, 3) + lijn(k, 66, k, 186, K.inkt, 3) + vak(0, 266, b, 34, '#cfe0c0') + lijn(x, 266, x + w, 266, K.inkt, 3);
    s += vak(x + 18, 160, 54, 84, '#e6e9f0', 5, K.inkt, 2) + rond(x + 45, 186, 11, K.oranje, K.inkt, 2) + lijn(x + 45, 160, x + 45, 67, K.grijs, 9) + tekst(x + 80, 236, 'cv-ketel', { maat: m });
    const bx = x + w - Math.min(170, w * .42); s += vak(bx, 216, Math.min(150, w * .37), 30, '#b9cdf0', 6, K.inkt, 2) + rond(bx + 20, 209, 12, K.huid, K.inkt, 1.8) + vak(bx + 34, 204, Math.min(114, w * .28), 26, K.blauw, 8, K.inkt, 2) + lijn(bx + 4, 246, bx + 4, 264, K.inkt, 4) + lijn(bx + Math.min(146, w * .36), 246, bx + Math.min(146, w * .36), 264, K.inkt, 4);
    let z = 7; const kans = () => (z = z * 16807 % 2147483647) / 2147483647; kans(); kans();
    const n = Math.round(v * .55); for (let i = 0; i < n; i++) { const p = x + 14 + kans() * (w - 28), q = 78 + kans() * 176; if (Math.abs(p - k) > 8) s += rond(p, q, 3.6, K.oranje, '#a3541a', 1); }
    const co = Math.min(x + w * .3, k - 34), ro = x + w * .72; s += melder(co, 68, '', af(v)) + melder(ro, 68, '', false);
    s += tekst(co, 128, 'CO-melder', { anker: 'middle', maat: m, vet: 1, rand: 1 }) + tekst(ro, 100, 'rookmelder', { anker: 'middle', maat: m, vet: 1, rand: 1 });
    return { h, s };
  });
  function coTekst() {
    const v = ppm.v, op = '<b>De rookmelder blijft stil,</b> want er is geen rook. ';
    zeg('co-tekst', v === 0 ? '<b>Schone lucht.</b> Beide melders zwijgen, en dat klopt.' : v < 30 ? op + '<b>De CO-melder ook.</b> Onder 30 ppm mág hij volgens de norm niet afgaan, zodat hij niet om kleinigheden loeit. Gezond is het niet: volgens de Wereldgezondheidsorganisatie moet het gemiddelde over een etmaal onder ongeveer 3,5 ppm blijven.' : v < 50 ? op + '<b>De CO-melder kan afgaan,</b> maar het hoeft pas vanaf 50 ppm.' : op + `<b>De CO-melder gaat af,</b> ${v >= 300 ? 'binnen 3 minuten.' : v >= 100 ? 'na 10 tot 40 minuten. Bij 300 ppm moet het binnen 3 minuten.' : 'na 60 tot 90 minuten. Hoe meer koolmonoxide, hoe sneller het gevaarlijk wordt, en hoe sneller de melder moet waarschuwen.'}`);
  }
  coTekst();

  // sepsis: elk blokje is tien mensen
  const uitS = v => { const e = 10 ** v, d = 10 ** Math.floor(Math.log10(e)); return Math.round(e / d * 2) / 2 * d; }, gok = schuif('sepsis-gok', v => nl(uitS(v)) + ' per jaar', () => { sterfte(); if (open) sepsisTekst(); }); let open = false;
  const sterfte = zet('p-sepsis', b => {
    const m = b < 560 ? 14 : 15.5, R = [['Verdronken door een ongeluk, 2025', 100, K.blauw], ['Omgekomen in het verkeer, 2025', 759, K.oranje], ['Sepsis, jouw schatting', uitS(gok.v), K.geel]]; if (open) R.push(['Sepsis volgens onderzoek', 10000, K.rood]);
    const c = b < 560 ? 7 : 9, per = Math.floor((b - 24) / c); let y = 28, s = '';
    R.forEach(([naam, n, kleur]) => { const q = Math.round(n / 10), rijen = Math.ceil(q / per); s += tekst(12, y, `${naam}: <tspan style="font-weight:600">${n === 10000 ? 'ongeveer ' : ''}${nl(n)}</tspan>`, { maat: m }); let d = ''; for (let i = 0; i < q; i++) d += `M${12 + i % per * c} ${y + 10 + Math.floor(i / per) * c}h${c - 1.6}v${c - 1.6}h${-(c - 1.6)}z`; s += `<path d="${d}" fill="${kleur}" stroke="${K.inkt}" stroke-width=".5"/>`; y += 10 + rijen * c + 30; });
    return { h: y - 8, s };
  });
  $('sepsis-toon').addEventListener('click', () => { open = !open; $('sepsis-toon').textContent = open ? 'Verberg de uitkomst' : 'Laat de uitkomst zien'; sterfte(); sepsisTekst(); });
  function sepsisTekst() { const g = uitS(gok.v), f = 10000 / g; zeg('sepsis-tekst', open ? `Onderzoekers komen uit op <b>ongeveer 10.000 mensen per jaar</b>. ${f > 1.2 ? `Dat is ${nl(f, f < 5 ? 1 : 0)} keer zoveel als jij schatte.` : f < .85 ? `Jij schatte het ${nl(1 / f, 1)} keer zo hoog.` : 'Jij zat er dichtbij.'} Het zijn ruim dertien keer zoveel mensen als er in het verkeer omkomen. Een deel van hen was al ernstig ziek.` : 'Zet de schuif op jouw schatting.'); }
})();
