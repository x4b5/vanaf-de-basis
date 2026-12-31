/* Drie deuren. Speel zelf, of laat de computer 1.000 keer spelen. Ook met een presentator die gokt: dan valt de winst van wisselen weg. */
(function () {
  'use strict';
  const { $, INKT, ROOD, GEEL, BLAUW, WIT, nl, tekst, vak, lijn, zet } = T;
  const leeg = () => ({ blijf: [0, 0], wissel: [0, 0] });
  let weet = true, auto, keus = null, open = null, klaar = false, mis = false, stand = leeg();
  const los = n => Math.floor(Math.random() * n);
  // welke deur gaat open? Weet hij het, dan altijd een geit. Gokt hij, dan een van de twee andere deuren.
  function opent(a, k, w) { const o = [0, 1, 2].filter(d => d !== k && (!w || d !== a)); return o[los(o.length)]; }
  const andere = () => 3 - keus - open;
  const nieuw = () => { auto = los(3); keus = open = null; klaar = mis = false; };
  const plaat = zet('montyplaat', b => {
    const w = Math.min(150, (b - 64) / 3), h = w * 1.45, x0 = (b - 3 * w - 40) / 2, y0 = 22; let s = '';
    for (let d = 0; d < 3; d++) {
      const x = x0 + d * (w + 20), m = x + w / 2, toon = klaar || mis || d === open;
      s += `<rect x="${x}" y="${y0}" width="${w}" height="${h}" rx="6" fill="${toon ? WIT : d === keus ? BLAUW : '#6b9a55'}" stroke="${INKT}" stroke-width="${d === keus ? 5 : 2}"/>`;
      if (!toon) s += tekst(m, y0 + h * .58, d + 1, { anker: 'middle', maat: w * .42, vet: 1, kleur: WIT }) + `<circle cx="${x + w * .86}" cy="${y0 + h * .52}" r="${w * .05}" fill="${GEEL}"/>`;
      else if (d === auto) s += `<g transform="translate(${m} ${y0 + h * .56}) scale(${w / 105})" stroke="${INKT}" stroke-width="2"><path d="M-40 14v-14q0-6 8-8l12-2 10-16h24l14 16 8 3q5 2 5 8v13Z" fill="${ROOD}"/><circle cx="-20" cy="14" r="8" fill="${INKT}"/><circle cx="22" cy="14" r="8" fill="${INKT}"/></g>` + tekst(m, y0 + h - 12, 'auto', { anker: 'middle', vet: 1 });
      else { const u = w / 100; s += `<g transform="translate(${m} ${y0 + h * .52}) scale(${u})" stroke="${INKT}" stroke-width="2.5" stroke-linejoin="round" fill="#f4efe0"><path d="M-14 -24Q-26 -36 -30 -26M14 -24Q26 -36 30 -26" fill="none" stroke-width="5" stroke-linecap="round"/><path d="M-16 -8L-32 -4L-18 2ZM16 -8L32 -4L18 2Z"/><path d="M-17 -22Q0 -32 17 -22L10 18Q0 28 -10 18Z"/><path d="M-6 24L0 38L6 24Z"/><circle cx="-7" cy="-8" r="2" fill="${INKT}"/><circle cx="7" cy="-8" r="2" fill="${INKT}"/></g>` + tekst(m, y0 + h - 12, 'geit', { anker: 'middle' }); }
      if (d === keus) s += tekst(m, y0 + h + 20, 'jouw deur', { anker: 'middle', vet: 1 });
    }
    // de stand: twee balken
    const y1 = y0 + h + 52, naam = { blijf: 'Blijven', wissel: 'Wisselen' }; let i = 0;
    for (const k of ['blijf', 'wissel']) {
      const [win, n] = stand[k], y = y1 + i++ * 54, p = n ? win / n : 0, B = b - 32;
      s += tekst(16, y, naam[k], { vet: 1 }) + tekst(b - 16, y, n ? `${nl(win)} van de ${nl(n)}: ${T.pct(p)}` : 'nog niet gespeeld', { anker: 'end' }) + vak(16, y + 9, B, 16, WIT, 4) + vak(16, y + 9, B * p, 16, ROOD, 4);
    }
    for (const q of [1 / 3, 1 / 2, 2 / 3]) for (const y of [y1 + 5, y1 + 59]) s += lijn(16 + (b - 32) * q, y, 16 + (b - 32) * q, y + 24, INKT, 1.5);
    s += [['⅓', 1 / 3], ['½', 1 / 2], ['⅔', 2 / 3]].map(([t, q]) => tekst(16 + (b - 32) * q, y1 + 100, t, { anker: 'middle', maat: 17 })).join('');
    return { h: y1 + 112, s };
  });
  const zeg = t => { $('monty-tekst').textContent = t; };
  function bij() {
    [0, 1, 2].forEach(d => { const k = document.querySelector(`[data-deur="${d}"]`); k.hidden = keus !== null; });
    $('monty-blijf').hidden = $('monty-wissel').hidden = keus === null || klaar || mis; $('monty-weer').hidden = !(klaar || mis);
    if (keus !== null && open !== null) $('monty-wissel').textContent = `Wissel naar deur ${andere() + 1}`, $('monty-blijf').textContent = `Blijf bij deur ${keus + 1}`;
    plaat();
  }
  document.querySelectorAll('[data-deur]').forEach(k => k.addEventListener('click', () => {
    keus = +k.dataset.deur; open = opent(auto, keus, weet); mis = open === auto;
    zeg(mis ? `De presentator gokte deur ${open + 1}, en daar stond de auto. Deze ronde telt niet mee.` : `Jij kiest deur ${keus + 1}. De presentator opent deur ${open + 1}: een geit. Blijf je, of wissel je?`); bij(); $(mis ? 'monty-weer' : 'monty-blijf').focus({ preventScroll: true });
  }));
  function kies(w) { const eind = w ? andere() : keus, win = eind === auto, s = stand[w ? 'wissel' : 'blijf']; s[0] += win; s[1]++; klaar = true; zeg(`${win ? 'De auto!' : 'Een geit.'} Je ${w ? 'wisselde' : 'bleef'}. Speel nog een paar keer, of laat de computer het overnemen.`); bij(); $('monty-weer').focus({ preventScroll: true }); }
  $('monty-blijf').addEventListener('click', () => kies(false)); $('monty-wissel').addEventListener('click', () => kies(true));
  $('monty-weer').addEventListener('click', () => { nieuw(); zeg('Kies een deur.'); bij(); document.querySelector('[data-deur="0"]').focus({ preventScroll: true }); });
  $('monty-duizend').addEventListener('click', () => {
    let weg = 0; for (const k of ['blijf', 'wissel']) for (let i = 0; i < 1000;) { const a = los(3), e = los(3), o = opent(a, e, weet); if (o === a) { weg++; continue; } stand[k][0] += (k === 'blijf' ? e : 3 - e - o) === a; stand[k][1]++; i++; }
    zeg(weet ? 'Wisselen wint twee keer zo vaak. Je eerste keus is in twee van de drie gevallen een geit, en dan brengt wisselen je altijd bij de auto.' : `Nu maakt het niets uit. ${nl(weg)} rondes vielen af, omdat hij zelf de auto opende. Dat gebeurt alleen als je eerste keus een geit was. Een presentator die weet waar de auto staat, had in die rondes de andere geit geopend, en dan had je met wisselen gewonnen.`); plaat();
  });
  document.querySelectorAll('[data-monty]').forEach(k => k.addEventListener('click', () => { weet = k.dataset.monty === 'weet'; stand = leeg(); document.querySelectorAll('[data-monty]').forEach(q => q.setAttribute('aria-pressed', q === k)); nieuw(); zeg(weet ? 'Hij weet waar de auto staat en opent altijd een geit. Kies een deur.' : 'Hij weet niets en gokt. Opent hij de auto, dan telt de ronde niet. Kies een deur.'); bij(); }));
  nieuw(); zeg('Kies een deur.'); bij();
})();
