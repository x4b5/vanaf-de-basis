/* Samen een sleutel afspreken terwijl iedereen meekijkt: eerst met verf, in de verdieping met getallen. */
(function () {
  'use strict';
  const { $, nl, zet, tekst, vak, lijn, rond, schuif, INKT, WIT, ROOD, GROEN } = T;
  // verf mengen: elke pot filtert het licht en telt even zwaar (meetkundig gemiddelde), dus geel met blauw wordt groen
  const hsl = h => { const f = n => { const k = (n + h / 30) % 12; return 0.5 - 0.42 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)].map(v => v ** 2.2); };
  const css = c => `rgb(${c.map(v => Math.round(255 * v ** (1 / 2.2))).join(',')})`, meng = (...k) => k[0].map((_, i) => k.reduce((s, c) => s * Math.max(c[i], 0.05), 1) ** (1 / k.length));
  const GEEL = hsl(52); let stap = 0;
  const pot = (x, y, r, kleur, naam) => vak(x - r, y - r * 0.8, 2 * r, r * 1.7, '#e3e6ea', 5, 2) + vak(x - r + 5, y - r * 0.55, 2 * r - 10, r * 1.4, kleur, 3) + tekst(x, y + r * 0.9 + 19, naam, { anker: 'middle', maat: 14, vet: true });
  const vraag = (x, y, r, naam) => vak(x - r, y - r * 0.8, 2 * r, r * 1.7, '#e3e6ea', 5, 2) + tekst(x, y + 12, '?', { anker: 'middle', maat: 28, vet: true, mono: true }) + tekst(x, y + r * 0.9 + 19, naam, { anker: 'middle', maat: 14, vet: true });
  const NAAM = [[15, 'rood'], [45, 'oranje'], [70, 'geel'], [160, 'groen'], [195, 'turkoois'], [255, 'blauw'], [290, 'paars'], [340, 'roze'], [360, 'rood']], noem = v => NAAM.find(n => v < n[0])[1];
  const sa = schuif('verf-a', noem, () => teken()), sb = schuif('verf-b', noem, () => teken());
  const teken = zet('verfplaat', b => {
    const smal = b < 560, r = smal ? 24 : 34, x = [b * 0.17, b * 0.5, b * 0.83], y = smal ? [78, 188, 298, 408] : [88, 224, 360, 496], h = y[3] + r + 34;
    const A = hsl(sa.v), B = hsl(sb.v), ma = meng(GEEL, A), mb = meng(GEEL, B), eind = meng(GEEL, A, B);
    let s = vak(b * 0.34, 0, b * 0.32, h, '#dfe0bd');
    ['Anna', 'Iedereen ziet', 'Bram'].forEach((t, i) => { s += tekst(x[i], 26, t, { anker: 'middle', maat: smal ? 14 : 17, vet: true }); });
    const pijl = (x1, y1, x2, y2) => lijn(x1, y1, x2, y2, INKT, 2.5) + rond(x2, y2, 4, INKT, 0);
    s += pot(x[1], y[0], r, css(GEEL), 'afgesproken') + pot(x[0], y[0], r, css(A), smal ? 'eigen' : 'eigen kleur') + pot(x[2], y[0], r, css(B), smal ? 'eigen' : 'eigen kleur');
    if (stap >= 1) s += pot(x[0], y[1], r, css(ma), 'geel + eigen') + pot(x[2], y[1], r, css(mb), 'geel + eigen');
    if (stap >= 2) { const d = smal ? 26 : 44; s += pijl(x[0] + r + 4, y[1], x[1] - d - (smal ? 22 : 30), y[2] - 20) + pijl(x[2] - r - 4, y[1], x[1] + d + (smal ? 22 : 30), y[2] - 20) + pot(x[1] - d, y[2], smal ? 21 : 32, css(ma), 'van Anna') + pot(x[1] + d, y[2], smal ? 21 : 32, css(mb), 'van Bram').replace('van Bram', smal ? '' : 'van Bram') + (smal ? tekst(x[1] + d, y[2] + 21 * 0.9 + 35, 'van Bram', { anker: 'middle', maat: 14, vet: true }) : ''); }
    if (stap >= 3) s += pot(x[0], y[3], r, css(eind), 'Bram + eigen') + pot(x[2], y[3], r, css(eind), 'Anna + eigen') + vraag(x[1], y[3], r, 'lukt niet');
    $('verf-tekst').textContent = ['Anna en Bram kiezen elk een eigen kleur en houden die voor zich. Geel is openbaar.', 'Elk mengt het openbare geel met de eigen kleur.', 'Die mengsels gaan over straat. Wie meekijkt, ziet ze allebei.', 'Ieder doet de eigen kleur bij het mengsel van de ander. In beide potten zit nu hetzelfde: geel, de kleur van Anna en de kleur van Bram. De meekijker kan alleen de twee mengsels bij elkaar doen. Omdat in allebei al geel zit, heeft hij dan te veel geel en dus een andere kleur.'][stap];
    $('verf-stap').textContent = stap === 3 ? 'Opnieuw' : ['Meng met geel', 'Ruil de mengsels', 'Meng de eigen kleur erbij'][stap];
    return { h, s };
  });
  $('verf-stap').addEventListener('click', () => { stap = (stap + 1) % 4; teken(); });

  // verdieping: het klokje van 23 en de weg terug
  const macht = (g, e, p) => { let r = 1n, x = BigInt(g), q = BigInt(p), n = BigInt(e); while (n) { if (n & 1n) r = r * x % q; x = x * x % q; n >>= 1n; } return Number(r); };
  const da = schuif('dh-a', String, () => dh()), db = schuif('dh-b', String, () => dh());
  function dh() { const A = macht(5, da.v, 23), B = macht(5, db.v, 23), k = macht(B, da.v, 23); $('dh-tekst').innerHTML = `Neem p = 23 en g = 5. Anna stuurt 5<sup>${da.v}</sup> mod 23 = ${A}. Bram stuurt 5<sup>${db.v}</sup> mod 23 = ${B}. Anna rekent ${B}<sup>${da.v}</sup> mod 23 = ${k}, Bram rekent ${A}<sup>${db.v}</sup> mod 23 = ${macht(A, db.v, 23)}.`; }
  dh();
  const P = { 4: [1019, 2], 6: [100043, 2], 8: [10000223, 5], 9: [60000047, 5] };
  document.querySelectorAll('[data-dl]').forEach(k => k.addEventListener('click', () => {
    const [p, g] = P[k.dataset.dl], x = Math.floor(p * 0.5) + C.loot(Math.floor(p * 0.49)), y = macht(g, x, p), t0 = performance.now(); let v = 1, e = 0;
    document.querySelectorAll('[data-dl]').forEach(q => { q.disabled = true; });
    (function verder() {
      const eind = performance.now() + 40; while (performance.now() < eind) { let klaar = false; for (let i = 0; i < 20000; i++) { if (v === y) { klaar = true; break; } v = v * g % p; e++; } if (klaar) { document.querySelectorAll('[data-dl]').forEach(q => { q.disabled = false; }); $('dl-tekst').textContent = `Met p = ${nl(p)}: heen ongeveer ${Math.round(1.5 * Math.log2(x))} vermenigvuldigingen, terug ${nl(e)} pogingen in ${nl((performance.now() - t0) / 1000, 2)} seconden. Het geheime getal was ${nl(e)}.`; return; } }
      $('dl-tekst').textContent = `Bezig: ${nl(e)} pogingen.`; setTimeout(verder);
    })();
  }));
})();
