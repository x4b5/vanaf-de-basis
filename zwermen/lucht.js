/* De zwerm bovenaan, de ene vogel met zijn drie wensen, en de twee luchten naast elkaar. */
(function () {
  'use strict';
  const { $, T, K, nl, f1, doek, bij, hemel, zwerm, een, valk, tekst, maat, woord, pijl, vogelsvg, w, zeg } = window.Teken, M = window.Zwermmodel;

  /* ---- de kop ---- */
  let z, k = 9, zaad = 4, hand = false, na = 0; const aan = { afstand: 1, richting: 1, bijeen: 1 };
  const maak = (b, h) => { k = b > 700 ? 9 : 6.6; z = M.zwerm(b > 700 ? 300 : 170, b / k, h / k, zaad, aan); z.rand = true; for (let i = 0; i < 160; i++) M.stap(z); };
  const lucht = doek('lucht', {
    hoog: b => b > 700 ? Math.min(b * .42, 500) : 380, maat: maak,
    stap() { if (z.valk && !hand) M.valkstap(z); M.stap(z); if (z.valk) na = 260; else if (na) na--; if (z.stap % 20 === 0) vertel(); },
    teken(c, b, h) { hemel(c, b, h); zwerm(c, z, k, 0, 0, b > 700 ? 6.4 : 5); if (z.valk) valk(c, z.valk.x * k, z.valk.y * k, z.valk.u, z.valk.v); }
  });
  function vertel() {
    const uit = Object.keys(aan).filter(q => !aan[q]), e = M.eens(z), g = M.groepen(z, 5).maten.filter(m => m > 4).length;
    $('lucht-maat').textContent = `Gelijke richting: ${nl(Math.round(e * 20) * 5)} procent. Bij 100 vliegen ze allemaal precies dezelfde kant op. Aantal groepen: ${g}.`;
    zeg('lucht-tekst', uit.length === 3 ? 'Zonder regels is het geen zwerm meer. Er hangen alleen nog losse vogels in dezelfde lucht.' :
      uit.length === 2 ? 'Er staat nog maar één regel aan. Zet er een bij en kijk welke het meeste verschil maakt.' :
      uit[0] === 'afstand' ? 'Zonder afstand houden klontert de zwerm samen tot een paar strakke knopen. Echte vogels zouden botsen.' :
      uit[0] === 'richting' ? 'Zonder meedraaien wordt het een wolk muggen. Iedereen blijft in de buurt, maar niemand gaat dezelfde kant op.' :
      uit[0] === 'bijeen' ? 'Zonder bijeenblijven vliegen ze nog gelijk op, maar verder uit elkaar. Ze blijven alleen in beeld doordat het model alle vogels zachtjes naar het midden trekt.' :
      z.valk ? 'De vogels bij de valk schieten opzij. De rest ziet de valk misschien niet eens, maar volgt zijn buren.' : na ? 'De valk is weg en de gaten groeien dicht. Ook daarvoor geeft niemand een teken.' :
      'Alle drie de regels staan aan. De zwerm draait, rekt uit en blijft bij elkaar, en geen enkele vogel heeft de leiding.');
  }
  [...document.querySelectorAll('[data-regel]')].forEach(kn => kn.addEventListener('click', () => { const r = kn.dataset.regel; aan[r] = aan[r] ? 0 : 1; kn.setAttribute('aria-pressed', !!aan[r]); z.st[r] = aan[r]; lucht.start(); vertel(); }));
  $('lucht-valk').addEventListener('click', () => { hand = false; M.valkstart(z, undefined, 60, .8); lucht.start(); vertel(); });
  $('lucht-weer').addEventListener('click', () => { zaad++; Object.keys(aan).forEach(r => { aan[r] = 1; document.querySelector(`[data-regel=${r}]`).setAttribute('aria-pressed', true); }); maak(lucht.b, lucht.h); lucht.teken(); vertel(); });
  const jaag = e => { const r = lucht.el.getBoundingClientRect(), x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k, o = hand && z.valk ? z.valk : null; hand = true; let u = o ? o.u * .7 + (x - o.x) * .3 : 1, v = o ? o.v * .7 + (y - o.y) * .3 : 0; if (Math.hypot(u, v) < .01) { u = 1; v = 0; } z.valk = { x, y, u, v }; };
  lucht.el.addEventListener('pointermove', jaag); lucht.el.addEventListener('pointerdown', jaag);
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(q => lucht.el.addEventListener(q, e => { if (hand && (q !== 'pointerup' || e.pointerType !== 'mouse')) { hand = false; z.valk = null; } }));
  vertel();

  /* ---- één vogel, versleep de buren ---- */
  const v = M.zwerm(4, 14, 9, 1, { n: 7 }), zetv = r => r.forEach(([x, y, a], i) => { v.x[i] = x; v.y[i] = y; v.u[i] = Math.cos(a) * .34; v.v[i] = Math.sin(a) * .34; });
  zetv([[5.4, 4.9, 0], [6.4, 3.9, -.5], [8.8, 6.2, -.7], [9.6, 3.4, -.3]]);
  let sch = 40;
  function vogel() {
    const svg = $('vogel-svg'), b = maat(svg, b => b * .62); if (!b) return; sch = b / 14; const X = x => x * sch, h = b * .62, l = M.buren(v, 0), q = M.wensen(v, 0, l), P = sch * 2.3, x = X(v.x[0]), y = X(v.y[0]), som = ['afstand', 'richting', 'bijeen'].reduce((a, r) => [a[0] + q[r][0], a[1] + q[r][1]], [0, 0]), ziet = new Set(l.map(a => a[1]));
    svg.innerHTML = `<rect width="${b}" height="${h}" fill="#dfe5f6"/><path d="M${f1(x)} ${f1(y)}L${f1(x - b)} ${f1(y - b * .48)}V${f1(y + b * .48)}Z" fill="#b9c1da" opacity=".55"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(sch * v.st.dichtbij)}" fill="${K.afstand}" fill-opacity=".14" stroke="${K.afstand}" stroke-width="2" stroke-dasharray="4 6"/>` +
      [1, 2, 3].map(j => `<g data-j="${j}" tabindex="0" role="button" aria-label="Buur ${j}, verplaats met slepen of de pijltjestoetsen"><circle cx="${f1(X(v.x[j]))}" cy="${f1(X(v.y[j]))}" r="${f1(Math.max(26, sch * .7))}" fill="#fff" fill-opacity=".65"/>${vogelsvg(X(v.x[j]), X(v.y[j]), Math.atan2(v.v[j], v.u[j]), sch * .5, ziet.has(j) ? T : '#8a90ab')}</g>`).join('') +
      vogelsvg(x, y, 0, sch * .56, K.geel, T, 2.5) + pijl(x, y, som[0] * P, som[1] * P, T, 13) + ['afstand', 'richting', 'bijeen'].map(r => pijl(x, y, q[r][0] * P, q[r][1] * P, K[r], 6)).join('') + woord(10, y + 5, 'blinde hoek', 14.5);
    const g = r => Math.hypot(...q[r]), top = ['afstand', 'richting', 'bijeen'].sort((a, c) => g(c) - g(a))[0], blind = 3 - ziet.size;
    zeg('vogel-tekst', (blind ? `${blind === 1 ? 'Eén buur vliegt' : nl(blind) + ' buren vliegen'} in de blinde hoek en ${blind === 1 ? 'telt' : 'tellen'} niet mee. ` : '') + (blind === 3 ? 'De gele vogel heeft niemand om op te letten en vliegt rechtdoor.' : Math.hypot(...som) < .15 ? 'De wensen heffen elkaar bijna op. De vogel vliegt rechtdoor.' : top === 'afstand' ? 'Er zit iemand binnen de oranje cirkel. Ruimte maken wint het nu van de rest.' : top === 'richting' ? 'De vliegrichting van de buren telt nu het zwaarst: de gele vogel draait met hen mee.' : 'De wens om bij de buren te blijven is nu het sterkst. Hoe verder zij weg zijn, hoe harder die trekt.'));
  }
  const vs = $('vogel-svg'); let pak = 0;
  const verzet = (j, x, y) => { v.x[j] = Math.max(.7, Math.min(13.3, x)); v.y[j] = Math.max(.7, Math.min(8, y)); vogel(); };
  vs.addEventListener('pointerdown', e => { const g = e.target.closest('[data-j]'); if (g) { pak = Number(g.dataset.j); vs.setPointerCapture(e.pointerId); e.preventDefault(); } });
  vs.addEventListener('pointermove', e => { if (pak) { const r = vs.getBoundingClientRect(); verzet(pak, (e.clientX - r.left) / sch, (e.clientY - r.top) / sch); } });
  ['pointerup', 'pointercancel'].forEach(q => vs.addEventListener(q, () => { pak = 0; }));
  vs.addEventListener('keydown', e => { const g = e.target.closest('[data-j]'), s = { ArrowLeft: [-.4, 0], ArrowRight: [.4, 0], ArrowUp: [0, -.4], ArrowDown: [0, .4] }[e.key]; if (g && s) { e.preventDefault(); const j = Number(g.dataset.j); verzet(j, v.x[j] + s[0], v.y[j] + s[1]); vs.querySelector(`[data-j="${j}"]`).focus(); } });
  bij(vogel);

  /* ---- vast aantal tegenover vaste afstand ---- */
  const S = [{ id: 'sky-aantal' }, { id: 'sky-afstand' }], N = 180; let ronde = 1, fase = 'rust', tel = 0;
  const stand = i => i ? { soort: 'afstand', straal: w('straal') } : { soort: 'aantal', n: w('buren') };
  function klaar() { S.forEach((s, i) => { s.z = M.zwerm(N, 120, 120, ronde, { soort: 'aantal', n: 7 }); s.z.rand = false; for (let q = 0; q < 150; q++) M.stap(s.z); Object.assign(s.z.st, stand(i)); s.kijk = Math.floor(N / 2); s.na = null; }); fase = 'rust'; tel = 0; }
  const mid = z => { const x = [...z.x].sort((a, b) => a - b), y = [...z.y].sort((a, b) => a - b); return [(x[0] + x[N - 1]) / 2, (y[0] + y[N - 1]) / 2]; };
  klaar();
  S.forEach((s, i) => {
    s.d = doek(s.id, { hoog: b => Math.min(b * .8, 420), tempo: 40, stap() { if (i === 0) beurt(); }, teken(c, b, h) {
      if (!s.z) return; const m = mid(s.z); let e = 30; for (let a = 0; a < N; a++) e = Math.max(e, Math.abs(s.z.x[a] - m[0]) + 3, (Math.abs(s.z.y[a] - m[1]) + 3) * b / h);
      s.e = s.e ? s.e + (e - s.e) * .12 : e; const q = b / 2 / s.e; /* uitzoomen, zodat ook losgeraakte groepen in beeld blijven */ s.m = s.m && Math.hypot(s.m[0] - m[0], s.m[1] - m[1]) < 12 ? [s.m[0] * .9 + m[0] * .1, s.m[1] * .9 + m[1] * .1] : m; const ox = b / 2 - s.m[0] * q, oy = h / 2 - s.m[1] * q; hemel(c, b, h);
      const j = s.kijk, x = ox + s.z.x[j] * q, y = oy + s.z.y[j] * q;
      if (fase === 'rust') { if (i) { c.beginPath(); c.arc(x, y, s.z.st.straal * q, 0, 7); c.fillStyle = 'rgba(31,111,214,.18)'; c.fill(); c.lineWidth = 2; c.strokeStyle = K.richting; c.stroke(); } }
      zwerm(c, s.z, q, ox, oy, Math.max(3.4, q * .78));
      if (fase === 'rust') { const l = M.buren(s.z, j); s.l = l.length; c.lineWidth = 2; c.strokeStyle = K.richting; for (const [, a] of l) { c.beginPath(); c.moveTo(x, y); c.lineTo(ox + s.z.x[a] * q, oy + s.z.y[a] * q); c.stroke(); } een(c, x, y, s.z.u[j] / .4, s.z.v[j] / .4, 9, K.geel); }
      if (s.z.valk) valk(c, ox + s.z.valk.x * q, oy + s.z.valk.y * q, s.z.valk.u, s.z.valk.v, 14);
    } });
  });
  function beurt() {
    for (const s of S) { if (s.z.valk) M.valkstap(s.z); M.stap(s.z); } tel++;
    if (fase === 'rust' && tel % 15 === 0) schrijf(); if (fase === 'aanval' && !S[0].z.valk) { fase = 'na'; tel = 0; }
    if (fase === 'na' && tel === 200) { S.forEach(s => { s.na = M.groepen(s.z, 5).maten; }); fase = 'uitslag'; schrijf(); S.forEach(s => { s.d.speelt = false; }); }
    S[1].d.teken();
  }
  const los = l => l.filter(m => m < 5).reduce((a, m) => a + m, 0), gr = l => l.filter(m => m >= 5).length;
  function schrijf() {
    const u = i => { const l = S[i].na, g = gr(l), a = los(l); return `<b>${g === 1 ? 'één groep' : g + ' groepen'}</b> en ${a === 0 ? 'geen enkele' : a} losse vogel${a === 1 || a === 0 ? '' : 's'}`; };
    if (S[0].na) { zeg('sky-tekst', `Na de aanval zie je links ${u(0)}, en rechts ${u(1)}. ` + (S[1].na.length > S[0].na.length ? 'Wie op een vast aantal buren let, raakt minder snel alleen, ook als die buren ver weg zijn gevlogen.' : 'Deze keer hield rechts het minstens zo goed vol. Dat gebeurt als je links weinig buren instelt, of rechts een grote afstand, want dan let een vogel daar op veel meer buren.')); return; }
    if (fase !== 'rust') { zeg('sky-tekst', 'De valk komt eraan. Let op wat er met de randen gebeurt.'); return; }
    zeg('sky-tekst', `De gele vogel let links op ${S[0].l || w('buren')} buren. Rechts zijn het er nu ${S[1].l === undefined ? 'een paar' : S[1].l}: iedereen in de blauwe cirkel. Voor de aanval zien de zwermen er bijna hetzelfde uit.`);
  }
  const zets = () => { $('o-buren').textContent = w('buren') === 1 ? '1 buur' : w('buren') + ' buren'; $('o-straal').textContent = nl(w('straal'), 1) + ' lichaamslengtes'; S.forEach((s, i) => Object.assign(s.z.st, stand(i))); };
  const opnieuw = () => { klaar(); zets(); S.forEach(s => { s.d.start(); s.d.teken(); }); schrijf(); };
  ['buren', 'straal'].forEach(id => $(id).addEventListener('input', () => { if (fase !== 'rust') opnieuw(); zets(); S.forEach(s => s.d.teken()); schrijf(); }));
  $('sky-valk').addEventListener('click', () => { ronde++; opnieuw(); const a = ronde * 2.4; S.forEach(s => M.valkstart(s.z, a)); fase = 'aanval'; schrijf(); });
  $('sky-weer').addEventListener('click', opnieuw); zets(); schrijf();
})();
