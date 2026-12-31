/* De wereld bovenaan: stel een omgeving in en laat de generaties lopen. */
(function () {
  'use strict';
  const { $, KLEUR, NAAM, nl, mix, pad, rond, ei, vak, maat, bij, keuzes, vast, beest, grafiek, f1, T } = window.Teken, M = window.Model;
  const doel = { warmte: .5, grond: .5, jagers: .5 }, nu = { ...doel }, SCHUIF = ['warmte', 'grond', 'jagers'];
  let pop, gen, verloop, start, tempo = 'ineens', loop = 0, dood = 0, uit = 0, mensen = false;
  const woorden = { warmte: ['ijskoud', 'koud', 'gematigd', 'warm', 'gloeiend heet'], grond: ['heel licht', 'licht', 'middenbruin', 'donker', 'bijna zwart'], jagers: ['geen', 'weinig', 'een paar', 'veel', 'overal'] };
  const naam = (e, v) => woorden[e][Math.min(4, Math.floor(v * 5))];

  function opnieuw() { pop = M.begin(); gen = 0; uit = 0; dood = 0; start = M.gemiddeld(pop); Object.assign(nu, doel); verloop = [{ g: 0, z: start, n: pop.length, i: M.ideaal(nu) }]; }
  const r = vast(7), slots = Array.from({ length: 40 }, (_, i) => ({ u: ((i * .618 + r() * .05) % 1), v: (i + r()) / 40 }));

  function landschap() {
    const svg = $('wereld'), smal = svg.clientWidth < 700, h = smal ? 330 : 430, b = maat(svg, h); if (!b) return;
    const w = nu.warmte, g = nu.grond, H = h * .34, lucht = mix('#cfe4f2', '#ffd9a0', w), kleur = mix(mix('#f6fafc', '#f6dfa6', w), mix('#55586a', '#5c392b', w), g), verder = mix(kleur, lucht, .45), rv = vast(3);
    let s = vak(0, 0, b, h, lucht) + rond(b * .86, h * .15, 20 + w * 26, mix('#fff7d8', '#ff9d3d', w)) + pad(`M0 ${f1(H + 6)}Q${f1(b * .2)} ${f1(H - 60)} ${f1(b * .42)} ${f1(H)}T${f1(b * .8)} ${f1(H - 18)}T${b} ${f1(H)}V${h}H0Z`, verder) + pad(`M0 ${f1(H + 12)}Q${f1(b * .5)} ${f1(H - 12)} ${b} ${f1(H + 16)}V${h}H0Z`, kleur);
    for (let i = 0; i < 46; i++) { const y = H + 26 + rv() * (h - H - 26); s += ei(rv() * b, y, 6 + rv() * 16, 2 + rv() * 2.5, mix(kleur, rv() < .5 ? '#ffffff' : '#2b1a12', .13)); }
    for (let i = 0; i < 7; i++) { // begroeiing hoort bij de temperatuur
      const x = b * ((i + .3 + rv() * .4) / 7), y = H + 6 + rv() * 14, k = 20 + rv() * 14, gr = mix('#2f6b5a', '#5d9a45', w);
      s += w > .62 ? pad(`M${f1(x)} ${f1(y)}V${f1(y - k * 1.5)}M${f1(x)} ${f1(y - k * .5)}h-9v-11M${f1(x)} ${f1(y - k * .7)}h9v-10`, 'none', 7, gr) : pad(`M${f1(x)} ${f1(y - k * 2)}l${f1(k * .55)} ${f1(k * 1.7)}h${f1(-k * 1.1)}Z`, w < .3 ? mix(gr, '#ffffff', .45) : gr) + vak(x - 2, y - k * .35, 4, k * .4, '#6b4a34');
    }
    const vogels = Math.round(nu.jagers * 6); for (let i = 0; i < vogels; i++) { const x = b * (.08 + i * .125 + (i % 2) * .02), y = h * (.09 + (i * 37 % 10) / 90); s += pad(`M${f1(x - 26)} ${f1(y - 7)}Q${f1(x - 11)} ${f1(y - 12)} ${f1(x)} ${f1(y)}Q${f1(x + 11)} ${f1(y - 12)} ${f1(x + 26)} ${f1(y - 7)}Q${f1(x + 10)} ${f1(y - 3)} ${f1(x + 3)} ${f1(y + 9)}L${f1(x)} ${f1(y + 6)}L${f1(x - 3)} ${f1(y + 9)}Q${f1(x - 10)} ${f1(y - 3)} ${f1(x - 26)} ${f1(y - 7)}Z`, '#2b1a12'); }
    const veel = Math.round(Math.min(smal ? 18 : 40, pop.length / M.N * (smal ? 18 : 40) + (pop.length ? 1 : 0))), lijst = slots.slice(0, smal ? 18 : 40).filter((_, i) => (i * 7) % (smal ? 18 : 40) < veel || veel >= (smal ? 18 : 40));
    lijst.forEach((p, i) => { const d = pop[i]; if (!d) return; const t = smal ? i / 17 : p.v, sch = (smal ? .5 : .52) + t * .42; s += beest(34 + p.u * (b - 92), H + 62 + t * (h - H - 74), sch, d.z, d.leeft ? '' : 'class="weg"'); });
    svg.innerHTML = s;
  }

  function portretten() {
    const svg = $('portret'), b = maat(svg, 190); if (!b) return; const m = Math.min(1.25, b / 300), z = verloop[verloop.length - 1].z, t = (x, a) => `<text x="${f1(x)}" y="182" text-anchor="middle" class="vet" style="font-size:15px">${a}</text>`;
    svg.innerHTML = beest(b * .25 - 4, 156, m, start) + t(b * .25, 'Generatie 0') + (uit ? '' : beest(b * .75 - 4, 156, m, z)) + t(b * .75, uit ? 'Uitgestorven' : 'Generatie ' + nl(gen));
  }

  function lijnen() {
    const svg = $('verloop'), smal = svg.clientWidth < 560, eind = Math.max(100, gen), stap = [20, 50, 100, 200, 500, 1000, 2000, 5000].find(s => eind / s <= (smal ? 4 : 7)) || 10000, tx = []; for (let v = 0; v <= eind; v += stap) tx.push([v, nl(v)]);
    const lijst = verloop.filter(v => v.n);
    grafiek(svg, { h: smal ? 270 : 300, x: [0, eind], y: [0, 1], links: 62, rechts: 112, tx, ty: [[0, 'weinig'], [1, 'veel']], onder: 'generatie',
      reeksen: [...M.EIG.map(e => ({ punten: lijst.map(v => [v.g, v.i[e]]), kleur: KLEUR[e], dik: 2, streep: true, vaag: e === 'kleur' && nu.jagers < .08 ? .12 : .55 })), ...M.EIG.map(e => ({ punten: lijst.map(v => [v.g, v.z[e]]), kleur: KLEUR[e], naam: NAAM[e] }))] });
  }

  function tekst() {
    const v = verloop[verloop.length - 1]; let t;
    if (uit) t = `<b>Uitgestorven in generatie ${nl(uit)}.</b> De omgeving veranderde sneller dan de groep kon volgen. Te weinig dieren haalden het om de volgende generatie te vullen. Druk op ‘Begin opnieuw’ en laat de omgeving eens langzaam veranderen.`;
    else if (!gen) t = 'De groep telt 240 dieren en leeft in een gematigd landschap. Je ziet er een deel van. Hun oren, vacht, poten en kleur verschillen een beetje. Kies een omgeving of laat ze eerst één generatie leven.';
    else {
      const ver = M.EIG.map(e => [e, v.i[e] - v.z[e]]).filter(([e]) => e !== 'kleur' || nu.jagers > .15).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0], meer = { oren: ['langere', 'kortere'], vacht: ['een dikkere', 'een dunnere'], poten: ['langere', 'kortere'], kleur: ['een donkerdere', 'een lichtere'] }, wat = { oren: 'oren', vacht: 'vacht', poten: 'poten', kleur: 'vacht' };
      t = `Van de vorige generatie haalde ${nl(100 * (1 - dood))} procent het tot de voortplanting. ` + (Math.abs(ver[1]) > .15 ? `Dieren met ${ver[1] > 0 ? meer[ver[0]][0] : meer[ver[0]][1]} ${wat[ver[0]]} zijn nu het meest in het voordeel.` : 'De groep past nu vrij goed bij de omgeving. Ze verandert nauwelijks nog, al gaat de selectie gewoon door.') + (nu.jagers < .08 ? ' Zonder roofvogels maakt de kleur niets uit. Die lijn gaat door toeval op en neer.' : '');
      if (v.n < 200) t = `<b>Nog ${nl(v.n)} dieren over.</b> ` + t;
    }
    $('w-tekst').innerHTML = t; $('w-gen').textContent = 'Generatie ' + nl(gen);
  }
  function teken() { landschap(); portretten(); lijnen(); tekst(); }

  function volgende() { // de dieren leven, een deel haalt het niet, de rest krijgt jongen
    if (!pop.length) return;
    for (const e of SCHUIF) { const d = doel[e] - nu[e], m = tempo === 'ineens' ? 1 : 1 / 300; nu[e] += Math.max(-m, Math.min(m, d)); }
    M.overleef(pop, nu); dood = pop.filter(d => !d.leeft).length / pop.length;
  }
  function jongen() {
    pop = M.voortplant(pop); gen++;
    if (!pop.length) { uit = gen; stop(); }
    verloop.push({ g: gen, z: pop.length ? M.gemiddeld(pop) : verloop[verloop.length - 1].z, n: pop.length, i: M.ideaal(nu) });
    if (verloop.length > 6000) verloop = verloop.filter((_, i) => i % 2 === 0);
  }
  let bezig = 0;
  const afmaken = () => { if (bezig) { clearTimeout(bezig); bezig = 0; jongen(); } };
  function stop() { clearInterval(loop); loop = 0; $('w-loop').textContent = 'Laat lopen'; $('w-loop').setAttribute('aria-pressed', false); }
  function loopt() { afmaken(); if (!pop.length) opnieuw(); if (loop) return; $('w-loop').textContent = 'Stop'; $('w-loop').setAttribute('aria-pressed', true); loop = setInterval(() => { volgende(); jongen(); teken(); }, 70); }
  $('w-een').addEventListener('click', () => { stop(); afmaken(); if (!pop.length) return; volgende(); landschap(); $('w-tekst').innerHTML = `Generatie ${nl(gen)} leeft. De vage dieren halen het niet tot de voortplanting: <b>${nl(100 * dood)} procent</b>.`; bezig = setTimeout(() => { bezig = 0; jongen(); teken(); }, 1300); });
  $('w-loop').addEventListener('click', () => { if (loop) { stop(); teken(); } else loopt(); });
  $('w-ver').addEventListener('click', () => { afmaken(); for (let i = 0; i < 100 && pop.length; i++) { volgende(); if (pop.length) jongen(); } teken(); });
  $('w-terug').addEventListener('click', () => { stop(); clearTimeout(bezig); bezig = 0; SCHUIF.forEach(e => { doel[e] = .5; }); schuiven(); opnieuw(); teken(); zetPlek(''); });
  const schuiven = () => SCHUIF.forEach(e => { $('w-' + e).value = doel[e] * 100; $('o-' + e).textContent = naam(e, doel[e]); });
  SCHUIF.forEach(e => $('w-' + e).addEventListener('input', () => { doel[e] = $('w-' + e).value / 100; $('o-' + e).textContent = naam(e, doel[e]); if (tempo === 'ineens') nu[e] = doel[e]; zetPlek(''); landschap(); }));
  const PLEK = { pool: [.04, .04, .4], woestijn: [.95, .15, .5], lava: [.7, .95, .9], eiland: [.6, .5, 0] };
  const zetPlek = keuzes($('w-plek'), [{ id: 'pool', naam: 'Poolvlakte' }, { id: 'woestijn', naam: 'Woestijn' }, { id: 'lava', naam: 'Lavaveld' }, { id: 'eiland', naam: 'Eiland zonder roofvogels' }], '', id => { SCHUIF.forEach((e, i) => { doel[e] = PLEK[id][i]; }); schuiven(); loopt(); });
  keuzes($('w-tempo'), [{ id: 'ineens', naam: 'Ineens' }, { id: 'traag', naam: 'Langzaam' }], 'ineens', id => { tempo = id; });
  opnieuw(); schuiven(); bij(teken);
})();
