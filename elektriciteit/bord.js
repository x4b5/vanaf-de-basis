/* Het schakelbord: twintig knopen, eenendertig plekken voor een onderdeel. Net.js rekent de spanningen en stromen echt uit. */
(function () {
  'use strict';
  const { K, $, f1, nl, klem, tekst, lijn, pad, rond, vak, lamp, klik, raak, rij, zeg, zet, stil } = Teken;
  const KOL = 5, RIJ = 4, SOORT = { draad: 'draad', bat: 'batterij', lamp: 'lampje', weer: 'weerstand', schak: 'schakelaar', zek: 'zekering' };
  const VOL = 9 * 9 / 30, SMELT = 2; // watt van een lampje rechtstreeks op de batterij, ampère waarbij de zekering smelt
  const plekken = []; for (let y = 0; y < RIJ; y++) for (let x = 0; x < KOL; x++) { if (x < KOL - 1) plekken.push({ x, y, h: 1 }); if (y < RIJ - 1) plekken.push({ x, y, h: 0 }); }
  const naam = p => (p.h ? 'h' : 'v') + p.x + p.y, id = Object.fromEntries(plekken.map(p => [naam(p), p]));
  let doos = {}, werk = 'draad', kies = null, uit = { V: [], I: {} }, stop = [], klaar = new Set(), opdracht = 0;
  const leeg = () => ({ v01: { s: 'bat', o: 1 } });
  const knopen = p => [p.y * KOL + p.x, p.h ? p.y * KOL + p.x + 1 : (p.y + 1) * KOL + p.x];
  function reken(d) {
    const w = Object.keys(d).filter(k => !(d[k].s === 'schak' && !d[k].dicht) && !(d[k].s === 'zek' && d[k].stuk)), delen = w.map(k => { const [a, b] = knopen(id[k]), e = d[k]; return e.s === 'bat' ? { a: e.o ? b : a, b: e.o ? a : b, R: .6, U: 9 } : { a, b, R: e.s === 'lamp' || e.s === 'weer' ? 30 : e.s === 'zek' ? .05 : .01 }; });
    const r = window.Net(KOL * RIJ, delen), I = {}; w.forEach((k, i) => { I[k] = (d[k].s === 'bat' && d[k].o ? -1 : 1) * r.I[i]; });
    // per los stuk de laagste spanning op nul zetten
    const van = Array.from({ length: KOL * RIJ }, (_, i) => i), top = i => van[i] === i ? i : (van[i] = top(van[i])); delen.forEach(e => { van[top(e.a)] = top(e.b); });
    const laag = {}; r.V.forEach((v, i) => { const t = top(i); laag[t] = Math.min(laag[t] ?? 1e9, v); });
    return { V: r.V.map((v, i) => v - laag[top(i)]), I };
  }
  function bij() { // rekenen tot er geen zekering meer smelt
    for (let i = 0; i < 6; i++) { uit = reken(doos); const z = Object.keys(doos).filter(k => doos[k].s === 'zek' && !doos[k].stuk && Math.abs(uit.I[k] || 0) > SMELT); if (!z.length) break; z.forEach(k => { doos[k].stuk = true; }); }
    keur(); teken(); vertel();
  }
  const P = (k, u = uit) => { const i = u.I[k] || 0; return i * i * 30; }, lampen = (d = doos) => Object.keys(d).filter(k => d[k].s === 'lamp');
  const kopie = d => JSON.parse(JSON.stringify(d)), brandt = (d, u) => lampen(d).filter(k => P(k, u) > .15 * VOL);
  const omzet = f => Object.keys(doos).filter(k => doos[k].s === 'schak').some(k => { const a = kopie(doos), b = kopie(doos); a[k].dicht = true; b[k].dicht = false; return f(brandt(a, reken(a)), brandt(b, reken(b))); });
  const KORT = () => Object.keys(doos).some(k => doos[k].s === 'bat' && Math.abs(uit.I[k] || 0) > SMELT);
  const OPDR = [
    ['Laat één lampje branden.', () => lampen().some(k => P(k) > .8 * VOL), 'Een stroom loopt alleen rond in een gesloten kring. Eén draadje te weinig en alles staat stil.', { v01: ['bat'], h01: ['draad'], h11: ['draad'], v21: ['lamp'], h02: ['draad'], h12: ['draad'] }],
    ['Zet er een schakelaar bij die het lampje uit en aan doet.', () => omzet((a, b) => a.length > 0 && b.length === 0), 'Meer is een lichtknop niet: een gat in de kring dat je dicht kunt maken.', { v01: ['bat'], h01: ['schak'], h11: ['draad'], v21: ['lamp'], h02: ['draad'], h12: ['draad'] }],
    ['Zet twee lampjes achter elkaar in één kring. Wat doet het licht?', () => { const l = lampen().filter(k => P(k) > .1 * VOL && P(k) < .4 * VOL); return l.length > 1 && Math.abs(P(l[0]) - P(l[1])) < .01; }, 'Ze delen de spanning: elk krijgt de helft, en door de halve stroom blijft een kwart van het vermogen over. Dit heet een serieschakeling.', { v01: ['bat'], h01: ['draad'], h11: ['lamp'], v21: ['lamp'], h02: ['draad'], h12: ['draad'] }],
    ['Laat twee lampjes allebei vol branden.', () => lampen().filter(k => P(k) > .8 * VOL).length > 1, 'Elk lampje heeft zijn eigen weg langs de batterij, met de volle spanning. Dit heet parallel. Zo zijn de stopcontacten in je huis aangesloten.', { v01: ['bat'], h01: ['draad'], h11: ['draad'], h21: ['draad'], v21: ['lamp'], v31: ['lamp'], h02: ['draad'], h12: ['draad'], h22: ['draad'] }],
    ['Doe met één schakelaar maar één van de twee lampjes uit.', () => omzet((a, b) => a.length > 1 && b.length === a.length - 1), 'De schakelaar moet in de eigen tak van dat lampje zitten. Op de gedeelde weg zou hij alles uitdoen.', { v01: ['bat'], h01: ['draad'], h11: ['draad'], h21: ['schak'], v21: ['lamp'], v31: ['lamp'], h02: ['draad'], h12: ['draad'], h22: ['draad'] }],
    ['Maak kortsluiting, en laat een zekering de batterij redden.', () => Object.values(doos).some(e => e.s === 'zek' && e.stuk) && !KORT(), 'Zonder weerstand in de weg schiet de stroom omhoog. De zekering is met opzet de zwakste plek: die smelt voordat de draden heet worden.', { v01: ['bat'], h01: ['zek'], h11: ['draad'], v21: ['draad'], h02: ['draad'], h12: ['draad'] }]
  ];
  function keur() { if (!klaar.has(opdracht) && OPDR[opdracht][1]()) klaar.add(opdracht); lijst(); }
  function lijst() {
    zeg('bord-lijst', OPDR.map((o, i) => `<li><button type="button" data-op="${i}" aria-pressed="${i === opdracht}"><b>${klaar.has(i) ? '✓' : i + 1}</b><span>${o[0]}</span></button></li>`).join(''));
    zeg('bord-klaar', klaar.has(opdracht) ? '<b>Gelukt.</b> ' + OPDR[opdracht][2] : '');
    $('bord-volgende').hidden = !klaar.has(opdracht) || opdracht === OPDR.length - 1; $('bord-voor').hidden = klaar.has(opdracht);
  }
  function vertel() {
    if (KORT()) return zeg('bord-tekst', '<b>Kortsluiting.</b> Er loopt ' + nl(Math.max(...Object.keys(doos).filter(k => doos[k].s === 'bat').map(k => Math.abs(uit.I[k] || 0))), 0) + ' ampère door de batterij. Alle energie wordt warmte in de draden en de batterij zelf.');
    const k = kies && doos[kies] ? kies : null; if (!k) return zeg('bord-tekst', Object.keys(doos).length < 2 ? 'Kies een onderdeel en tik op een lijntje tussen twee punten.' : 'Kies Meten en tik op een onderdeel om spanning en stroom af te lezen.');
    const e = doos[k], [a, b] = knopen(id[k]), i = Math.abs(uit.I[k] || 0), U = Math.abs(uit.V[a] - uit.V[b]);
    zeg('bord-tekst', `<b>${SOORT[e.s][0].toUpperCase() + SOORT[e.s].slice(1)}:</b> ${e.stuk ? 'gesmolten. Haal de kortsluiting weg en tik daarna met Meten op de zekering om een nieuwe te plaatsen' : `${nl(U, 1)} volt eroverheen, ${nl(i, 2)} ampère erdoor`}${e.s === 'lamp' || e.s === 'weer' ? `, dus ${nl(i * i * 30, 1)} watt` : ''}.${e.s === 'schak' ? ' Hij staat ' + (e.dicht ? 'dicht (aan).' : 'open (uit).') : ''}`);
  }
  const maatV = v => { const p = klem(v / 9, 0, 1), m = (a, b) => Math.round(a + (b - a) * p); return `rgb(${m(43, 224)},${m(108, 69)},${m(212, 44)})`; };
  let bewegend = [], cel = 80;
  const punt = (x, y) => [stop.x0 + x * cel, stop.y0 + y * cel];
  const teken = zet('p-bord', b => {
    cel = Math.min(118, (b - 64) / (KOL - 1)); stop = { x0: (b - cel * (KOL - 1)) / 2, y0: 38 }; const h = cel * (RIJ - 1) + 76; let s = vak(0, 0, b, h, '#fff', 4), boven = ''; bewegend = [];
    plekken.forEach(p => {
      const k = naam(p), e = doos[k], [x, y] = punt(p.x, p.y), [a, c] = knopen(p), i = uit.I[k] || 0, L = cel; let g = '';
      const ka = e ? maatV(uit.V[a]) : 0, kc = e ? maatV(uit.V[c]) : 0, m = L / 2, u = Math.min(1, L / 90), bl = 19 * u, wissel = e && Object.keys(doos).length > 1;
      if (!e) g = lijn(12, 0, L - 12, 0, '#c4ccd9', 2.5, '1 8');
      else {
        const D = 6.5, kA = wissel ? ka : K.grijs, kC = wissel ? kc : K.grijs, half = (l, r2) => lijn(0, 0, m - l, 0, kA, D) + lijn(m + r2, 0, L, 0, kC, D);
        if (e.s === 'draad') g = lijn(0, 0, m, 0, kA, D) + lijn(m, 0, L, 0, kC, D);
        if (e.s === 'lamp') g = half(bl, bl) + `<g transform="translate(${m} 0) rotate(${p.h ? 0 : -90})">` + (x => { const gl = klem(Math.pow(x, .7), 0, 1.3), z = lamp(0, 0, bl, x > .02 ? gl : 0); return z.replace(/<rect.*?\/>/, ''); })(P(k) / VOL) + '</g>';
        if (e.s === 'weer') g = half(24 * u, 24 * u) + pad(`M${m - 24 * u} 0l${4 * u} ${-9 * u}l${8 * u} ${18 * u}l${8 * u} ${-18 * u}l${8 * u} ${18 * u}l${8 * u} ${-18 * u}l${8 * u} ${18 * u}l${4 * u} ${-9 * u}`, 'none', K.bruin, 4.5);
        if (e.s === 'bat') { const f = e.o ? 1 : -1; g = half(26 * u, 26 * u) + vak(m - 26 * u, -14 * u, 52 * u, 28 * u, '#2b3654', 4, K.inkt, 2) + vak(e.o ? m - 26 * u : m + 9 * u, -14 * u, 17 * u, 28 * u, K.koper, 4, K.inkt, 2) + `<g transform="translate(${m - f * 17 * u} 0)">` + lijn(-5 * u, 0, 5 * u, 0, '#fff', 3) + lijn(0, -5 * u, 0, 5 * u, '#fff', 3) + `</g><g transform="translate(${m + f * 15 * u} 0) rotate(${p.h ? 0 : 90})">` + lijn(-5 * u, 0, 5 * u, 0, '#fff', 3) + '</g>'; }
        if (e.s === 'schak') g = half(20 * u, 20 * u) + (e.dicht ? lijn(m - 20 * u, 0, m + 20 * u, 0, K.inkt, 7) : lijn(m - 20 * u, 0, m + 12 * u, -24 * u, K.inkt, 7)) + rond(m - 20 * u, 0, 6, '#fff', K.inkt, 2.5) + rond(m + 20 * u, 0, 6, '#fff', K.inkt, 2.5);
        if (e.s === 'zek') g = half(24 * u, 24 * u) + vak(m - 24 * u, -10 * u, 48 * u, 20 * u, K.glas, 6, K.inkt, 2) + (e.stuk ? lijn(m - 22 * u, 0, m - 8 * u, 2, '#555', 2.5) + lijn(m + 9 * u, -2, m + 22 * u, 0, '#555', 2.5) + rond(m, 0, 5 * u, '#4b4b55', 'none', 0, 'opacity=".5"') : lijn(m - 22 * u, 0, m + 22 * u, 0, '#8a8f9c', 2.5));
        if (Math.abs(i) > .004 && e.s !== 'bat' && e.s !== 'lamp' && e.s !== 'zek') bewegend.push({ x, y, h: p.h, v: -Math.sign(i) * klem(Math.abs(i) * 75, 7, 190), s: e.s });
        if (KORT() && Math.abs(i) > SMELT) g += lijn(0, 0, L, 0, K.oranje, 14).replace('/>', ' opacity=".4"/>');
      }
      const plek = `rij ${p.y + 1}, ${p.h ? `tussen punt ${p.x + 1} en ${p.x + 2}` : `omlaag vanaf punt ${p.x + 1}`}`;
      s += `<g class="plek${kies === k && e ? ' gekozen' : ''}" transform="translate(${f1(x)} ${f1(y)})${p.h ? '' : ' rotate(90)'}" ${raak('plek', k, `${e ? SOORT[e.s] : 'leeg'}, ${plek}`)}><rect class="tik" x="9" y="${f1(-Math.min(30, cel * .32))}" width="${f1(L - 18)}" height="${f1(Math.min(60, cel * .64))}" rx="8"/>${g}</g>`;
    });
    for (let y = 0; y < RIJ; y++) for (let x = 0; x < KOL; x++) { const [u, v] = punt(x, y); boven += rond(u, v, 6.5, '#fff', K.inkt, 2.5); }
    return { h, s: s + boven + '<g id="bord-e" pointer-events="none"></g>' };
  });
  let fase = 0, vorig = 0, zichtbaar = false;
  function loop(t) {
    if (!zichtbaar) return; const dt = Math.min(.05, (t - vorig) / 1000); vorig = t; fase += dt; const g = $('bord-e');
    if (g) g.innerHTML = bewegend.map(e => { const st = cel / 3, o = (((stil.matches ? 0 : fase * e.v) % st) + st) % st; let r = ''; for (let s = o; s < cel; s += st) { if (e.s !== 'draad' && Math.abs(s - cel / 2) < 25) continue; r += Teken.elektron(e.x + (e.h ? s : 0), e.y + (e.h ? 0 : s), 5); } return r; }).join('');
    requestAnimationFrame(loop);
  }
  new IntersectionObserver(r => { const z = r[r.length - 1].isIntersecting; if (z && !zichtbaar) { zichtbaar = true; vorig = performance.now(); requestAnimationFrame(loop); } zichtbaar = z; }).observe($('p-bord'));
  klik('p-bord', 'plek', k => {
    const e = doos[k]; kies = k;
    if (werk === 'gum') delete doos[k];
    else if (werk === 'meet' || (e && e.s === werk && e.s !== 'bat')) { if (e && e.s === 'schak') e.dicht = !e.dicht; else if (e && e.s === 'zek' && e.stuk) e.stuk = false; }
    else if (e && e.s === 'bat' && werk === 'bat') e.o = e.o ? 0 : 1;
    else doos[k] = { s: werk, o: 1 };
    bij();
  });
  rij('bord-werk', [['draad', 'Draad'], ['lamp', 'Lampje'], ['schak', 'Schakelaar'], ['weer', 'Weerstand'], ['zek', 'Zekering'], ['bat', 'Batterij'], ['meet', 'Meten'], ['gum', 'Weghalen']], werk, v => { werk = v; });
  const naarOp = i => { opdracht = i; bij(); };
  $('bord-lijst').addEventListener('click', e => { const b = e.target.closest('button'); if (b) naarOp(+b.dataset.op); });
  $('bord-volgende').addEventListener('click', () => { naarOp(opdracht + 1); });
  $('bord-voor').addEventListener('click', () => { doos = {}; Object.entries(OPDR[opdracht][3]).forEach(([k, [s]]) => { doos[k] = { s, o: 1, dicht: true }; }); kies = null; bij(); });
  $('bord-leeg').addEventListener('click', () => { doos = leeg(); kies = null; bij(); });
  doos = leeg(); bij(); window.Bord = { reken, zet: d => { doos = d; bij(); }, get uit() { return uit; } };
})();
