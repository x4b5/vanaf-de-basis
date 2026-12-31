/* Twee klokken op verschillende plekken, een rondje om de wereld, en de reis naar de toekomst. */
(function () {
  'use strict';
  const { K, $, rustig, f1, pad, streep, rond, vak, tekst, doek, wijzerplaat, getal, rondaf, veel, duur, afstand, loop, keuze, groep, opnieuw } = window.T, M = window.Model;

  /* ---- klokken neerzetten ---- snel: verschil per seconde met een klok op zeeniveau. x en y in delen van de tekening */
  const v900 = 250;
  const PLEK = [
    { id: 'dodezee', naam: 'Dode Zee', waar: 'aan de Dode Zee, 440 meter onder zeeniveau', maat: '−440 m', snel: M.grond(-440), x: 0.09, y: 0.9 },
    { id: 'strand', naam: 'Strand', waar: 'op het strand, op zeeniveau', maat: '0 m', snel: 0, x: 0.27, y: 0.8 },
    { id: 'vaals', naam: 'Vaalserberg', waar: 'op de Vaalserberg, 322 meter hoog', maat: '322 m', snel: M.grond(322), x: 0.47, y: 0.71 },
    { id: 'blanc', naam: 'Mont Blanc', waar: 'op de Mont Blanc, 4806 meter hoog', maat: '4806 m', snel: M.grond(4806), x: 0.66, y: 0.56 },
    { id: 'everest', naam: 'Everest', waar: 'op de Mount Everest, 8849 meter hoog', maat: '8849 m', snel: M.grond(8849), x: 0.88, y: 0.46 },
    { id: 'vliegtuig', naam: 'Vliegtuig', waar: 'in een vliegtuig op 10 kilometer hoogte dat naar het noorden vliegt', maat: '10 km', snel: M.vlucht(10000, v900).hoogte + M.vlucht(10000, v900).snelheid, x: 0.42, y: 0.42 },
    { id: 'iss', naam: 'Ruimtestation', waar: 'in het ruimtestation, op 420 kilometer', maat: '420 km', snel: M.baan(420e3), x: 0.17, y: 0.27 },
    { id: 'gps', naam: 'Gps-satelliet', waar: 'in een gps-satelliet, op 20.200 kilometer', maat: '20.200 km', snel: M.baan(20184e3), x: 0.55, y: 0.2 },
    { id: 'maan', naam: 'Maan', waar: 'op de maan', maat: '384.000 km', snel: M.MAAN, x: 0.87, y: 0.13 }
  ];
  let staat = ['strand', 'everest'], beurt = 0, sec = M.JAAR;
  const vind = id => PLEK.find(p => p.id === id);
  function landschap() {
    const el = $('p-plek'), b0 = el.clientWidth, smal = b0 < 640, h = smal ? 560 : 540, b = doek(el, h), X = f => f * b, Y = f => 20 + f * (h - 50), mt = smal ? 14.5 : 16;
    let s = vak(0, 0, b, h, '#eaf2ff') + vak(0, 0, b, h * 0.36, '#d3e2fb') + vak(0, 0, b, h * 0.24, '#b9cff5');
    s += pad(`M0 ${Y(0.96)}L${X(0.04)} ${Y(0.94)}L${X(0.16)} ${Y(0.94)}L${X(0.2)} ${Y(0.85)}L${X(0.34)} ${Y(0.84)}Q${X(0.45)} ${Y(0.68)} ${X(0.53)} ${Y(0.8)}L${X(0.66)} ${Y(0.6)}L${X(0.74)} ${Y(0.72)}L${X(0.88)} ${Y(0.5)}L${b} ${Y(0.68)}V${h}H0Z`, K.aarde);
    s += pad(`M${X(0.66)} ${Y(0.6)}l${X(0.035)} ${Y(0.06) - 20}l${-X(0.03)} 6l${-X(0.045)} -2ZM${X(0.88)} ${Y(0.5)}l${X(0.045)} ${Y(0.08) - 20}l${-X(0.045)} 8l${-X(0.045)} -6Z`, K.wit);
    s += pad(`M${X(0.04)} ${Y(0.94)}H${X(0.16)}L${X(0.14)} ${Y(0.985)}H${X(0.06)}Z`, '#8fc0ee') + rond(X(0.87), Y(0.13), smal ? 26 : 36, '#f3f0e4');
    const klokR = smal ? 21 : 25;
    PLEK.forEach(p => {
      const x = X(p.x), y = Y(p.y), r = staat[0] === p.id, bl = staat[1] === p.id, onder = y + (r || bl ? klokR : TEKEN[p.id] ? 20 : 11) + mt + 5, zij = 'middle', tx = Math.max(38, Math.min(b - 44, x));
      s += `<g class="plek" data-plek="${p.id}" role="button" tabindex="0" aria-label="${p.naam}, ${p.maat}${r ? ', hier staat de rode klok' : ''}${bl ? ', hier staat de blauwe klok' : ''}">` + rond(x, y + 8, 36, 'transparent');
      if (r && bl) s += klokje(x - klokR * 0.9, y, klokR, 0) + klokje(x + klokR * 0.9, y, klokR, 1); else if (r || bl) s += klokje(x, y, klokR, r ? 0 : 1); else s += TEKEN[p.id] ? TEKEN[p.id](x, y) : rond(x, y, 9, K.wit, 5);
      s += tekst(tx, onder, p.naam, { maat: mt, vet: 600, aan: zij }) + tekst(tx, onder + mt + 3, p.maat, { maat: mt, aan: zij }) + '</g>';
    });
    el.innerHTML = s;
  }
  /* wat er vliegt, is ook zonder naam te herkennen */
  const TEKEN = {
    vliegtuig: (x, y) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(80) scale(.72)">${pad('M0 -30Q7 -22 7 -8L30 8V15L7 9L5 22L12 28V33L0 30L-12 33V28L-5 22L-7 9L-30 15V8L-7 -8Q-7 -22 0 -30Z', K.wit, 5)}</g>`,
    iss: (x, y) => [-30, -18, 12, 24].map(d => vak(x + d - 1, y - 16, 8, 32, K.geel, 0, 2.5)).join('') + streep(x - 30, y, x + 32, y, 4) + vak(x - 6, y - 8, 14, 16, K.wit, 0, 3),
    gps: (x, y) => vak(x - 33, y - 7, 22, 14, K.geel, 0, 2.5) + vak(x + 11, y - 7, 22, 14, K.geel, 0, 2.5) + vak(x - 10, y - 11, 20, 22, K.wit, 0, 3) + streep(x, y + 11, x, y + 17, 4)
  };
  const klokje = (x, y, R, i) => wijzerplaat(x, y, R, { min: 0.15, uur: 0.85, kleur: i ? K.blauw : K.rood });
  function plekTekst() {
    const [a, c] = staat.map(vind), d = (c.snel - a.snel) * sec, t = sec === 86400 ? 'een dag' : sec > 2e9 ? '80 jaar' : 'een jaar';
    let z = staat[0] === staat[1] ? 'De klokken staan op dezelfde plek en blijven gelijk lopen. Zet er een ergens anders neer.'
      : `Rood staat ${a.waar}. Blauw staat ${c.waar}. Na ${t} loopt ${d > 0 ? 'blauw' : 'rood'} ${duur(Math.abs(d))} voor. Licht legt in die tijd ${afstand(Math.abs(d) * M.C)} af.`;
    if (staat.includes('iss') && staat[0] !== staat[1]) z += ' Het ruimtestation hangt hoog maar vliegt ook hard, en dat laatste wint.';
    $('plek-tekst').textContent = z; landschap();
  }
  const zetKnop = [...document.querySelectorAll('[data-zet]')], kiesBeurt = i => { beurt = i; zetKnop.forEach(b => b.setAttribute('aria-pressed', +b.dataset.zet === i)); };
  zetKnop.forEach(b => b.addEventListener('click', () => kiesBeurt(+b.dataset.zet)));
  const plaats = e => { const g = e.target.closest('[data-plek]'); if (!g) return; const id = g.dataset.plek; staat[beurt] = id; kiesBeurt(1 - beurt); plekTekst(); $('p-plek').querySelector(`[data-plek=${id}]`).focus({ preventScroll: true }); };
  $('p-plek').addEventListener('click', plaats); $('p-plek').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); plaats(e); } });
  groep([...document.querySelectorAll('[data-duur]')], b => { sec = +b.dataset.duur; plekTekst(); });
  plekTekst(); addEventListener('resize', landschap);

  /* ---- rond de wereld ---- op 34 graden, zoals de vluchten van 1971 ongeveer */
  let oost = 1, hoek = 0.6; const LAT = 34;
  function vliegtuig() {
    const el = $('p-vlucht'), h = 290, b = doek(el, h), x = b / 2, y = h / 2, R = b < 440 ? 62 : 84, r = R + 12 + +$('v-hoog').value * 1.6, a = hoek * oost;
    // van boven de noordpool gezien draait de aarde tegen de klok in, naar het oosten
    const px = x + Math.cos(-a) * r, py = y + Math.sin(-a) * r, dr = (-a * 180 / Math.PI) + (oost > 0 ? 0 : 180);
    let s = rond(x, y, R, K.zee, 5) + pad(`M${x - 50} ${y - 20}q14 -40 48 -34q30 8 22 30q-10 26 -30 20q-30 14 -40 -16ZM${x + 14} ${y + 26}q26 -14 38 4q-4 26 -26 28q-20 -10 -12 -32Z`, K.aarde) + rond(x, y, 5, K.inkt) + tekst(x, y - 12, 'noordpool', { maat: 14.5 });
    s += rond(x, y, r, 'none', 3, K.grijs, 'stroke-dasharray="4 9"');
    s += `<g transform="translate(${f1(px)} ${f1(py)}) rotate(${f1(dr)})">` + pad('M0 -30Q7 -22 7 -8L30 8V15L7 9L5 22L12 28V33L0 30L-12 33V28L-5 22L-7 9L-30 15V8L-7 -8Q-7 -22 0 -30Z', K.rood, 3) + '</g>';
    const kl = b < 520 ? 26 : 38; s += wijzerplaat(kl + 14, kl + 14, kl, { min: 0.15, uur: 0.85, kleur: K.rood }) + tekst(kl + 14, 2 * kl + 38, 'mee', { maat: 15, vet: 600 }) + wijzerplaat(b - kl - 14, kl + 14, kl, { min: 0.15, uur: 0.85, kleur: K.blauw }) + tekst(b - kl - 14, 2 * kl + 38, 'thuis', { maat: 15, vet: 600 });
    el.innerHTML = s;
  }
  function vluchtTekst() {
    const h = +$('v-hoog').value * 1000, kmu = +$('v-snel').value, v = kmu / 3.6, t = 2 * Math.PI * M.R * Math.cos(LAT * Math.PI / 180) / v, q = M.vlucht(h, v, oost, LAT), ho = q.hoogte * t * 1e9, sn = q.snelheid * t * 1e9, som = ho + sn;
    $('o-v-hoog').textContent = `${getal(h / 1000, 1)} km`; $('o-v-snel').textContent = `${getal(kmu)} km/u`;
    const vz = n => `${rondaf(Math.abs(n), 3)} nanoseconde ${n >= 0 ? 'voor' : 'achter'}`;
    $('vlucht-tekst').textContent = `Je bent ${duur(t)} onderweg. Door de hoogte loopt je klok ${vz(ho)}, door de beweging ${vz(sn)}. Bij thuiskomst: ${vz(som)}. ${som < 0 ? 'Voor jou is er dus iets minder tijd verstreken dan voor de thuisblijvers.' : 'Voor jou is er dus iets meer tijd verstreken dan voor de thuisblijvers.'}${kmu === 900 && h === 10000 ? (oost > 0 ? ' Hafele en Keating maten naar het oosten 59 nanoseconde achter.' : ' Hafele en Keating maten naar het westen 273 nanoseconde voor.') : ''}`; vliegtuig();
  }
  groep([...document.querySelectorAll('[data-oost]')], b => { oost = +b.dataset.oost; vluchtTekst(); });
  ['v-hoog', 'v-snel'].forEach(i => $(i).addEventListener('input', vluchtTekst)); vluchtTekst(); addEventListener('resize', vliegtuig);
  if (!rustig) loop($('p-vlucht'), dt => { hoek += dt * +$('v-snel').value / 1800; vliegtuig(); });

  /* ---- naar de toekomst ---- de schuif loopt van 10% van c tot 1 − 10⁻¹³ */
  const DOEL = { proxima: ['De dichtstbijzijnde ster', 4.25], midden: ['Midden van de Melkweg', 26700], andromeda: ['Andromedanevel', 2.5e6] };
  let doel = 'proxima';
  function reis() {
    const s = +$('reis-v').value / 1000, rest = 0.9 * 10 ** (-13 * s), b = 1 - rest, g = 1 / Math.sqrt(rest * (2 - rest)), thuis = 2 * DOEL[doel][1] / b, jij = thuis / g;
    const cijfers = Math.max(0, Math.ceil(-Math.log10(rest * 100)) + 1); $('o-reis-v').textContent = `${(Math.floor(b * 100 * 10 ** cijfers + 1e-6) / 10 ** cijfers).toLocaleString('nl-NL', { minimumFractionDigits: cijfers, maximumFractionDigits: cijfers })}% van de lichtsnelheid`;
    const el = $('p-reis'), w = doek(el, 176), l = 14, vol = w - 28;
    const strook = (y, deel, k, naam, t) => tekst(l, y - 10, naam, { aan: 'start', vet: 600 }) + tekst(w - l, y - 10, t, { aan: 'end', vet: 600, maat: 18 }) + vak(l, y, vol, 30, K.bleek) + vak(l, y, Math.max(3, vol * deel), 30, k);
    el.innerHTML = strook(38, jij / thuis, K.rood, 'Jij, onderweg', jaar(jij)) + strook(122, 1, K.blauw, 'Thuis', jaar(thuis));
    $('reis-tekst').textContent = `Je bent heen en terug ${jaar(jij)} ouder. Op aarde is het ${jaar(thuis)} later. ${jij > 80 ? 'Dat haal je in één mensenleven niet. Ga harder.' : thuis > 1e5 ? 'Van iedereen die je kende is niets meer over, en van de mensheid misschien ook niet.' : thuis > 200 ? 'Op aarde zijn dan ongeveer tweeduizend generaties voorbijgegaan. Niemand weet er nog wie je was.' : jij / thuis < 0.5 ? 'Je zus is nu veel ouder dan jij.' : 'Het verschil is er, maar je zus herkent je nog.'}`;
  }
  const jaar = j => j >= 1 ? `${veel(j)} jaar` : duur(j * M.JAAR);
  keuze($('reis-doel'), Object.fromEntries(Object.entries(DOEL).map(([k, v]) => [k, v[0]])), 'proxima', k => { doel = k; reis(); });
  $('reis-v').value = 60; $('reis-v').addEventListener('input', reis); opnieuw(reis);

  /* ---- verdieping: klok als hoogtemeter ---- */
  function hoogte() { const n = +$('hoogte-n').value, u = 10 ** -n, h = u * M.C ** 2 / M.G0; $('o-hoogte-n').textContent = `1 seconde op ${veel(1 / u / M.JAAR)} jaar`; $('hoogte-tekst').textContent = `Met deze klok merk je een hoogteverschil van ${afstand(h)}.`; }
  $('hoogte-n').addEventListener('input', hoogte); hoogte();
})();
