/* De speler. Eén ding tegelijk maakt geluid: het hele nummer in een van de vier standen, of een los fragment uit een proef.
   ruw: eerste take, zoals gespeeld. geedit: met de keuzes uit Editen. gemixt: ook met de mixer. gemasterd: ook met de laatste afwerking.
   Zolang de lezer aan een stap niets veranderd heeft, gebruikt de balk onderaan de voorbeeldversie (VOORBEELD). */
(function () {
  'use strict';
  const K = window.Klank, { $, getal } = window.Teken, { SR, LANG, lin } = K, DUUR = LANG / SR, NAMEN = ['drums', 'bas', 'gitaar', 'toetsen', 'zang'];
  const strook = o => ({ vol: 0, pan: 0, klank: 0, laag: false, galm: 0, comp: 0, uit: false, solo: false, ...o });
  const kaleMix = () => Object.fromEntries([...NAMEN, 'eigen'].map(n => [n, strook()]));
  const VOORBEELD = {
    edit: { keuze: [0, 1, 2, 2], toon: 0.7, strak: 0.8 },
    mix: { drums: strook({ vol: 0, klank: 1.5, comp: 0.3, galm: 0.08 }), bas: strook({ vol: -2, klank: 0.5, comp: 0.4 }), gitaar: strook({ vol: -7, pan: -0.55, klank: 2, laag: true, galm: 0.18 }), toetsen: strook({ vol: -6, pan: 0.5, klank: 0.5, laag: true, galm: 0.35 }), zang: strook({ vol: 1.5, klank: 3, laag: true, comp: 0.55, galm: 0.25 }), eigen: strook({ vol: 0, laag: true, comp: 0.4, galm: 0.2 }) },
    master: { hard: 8, toon: 1 },
  };
  const RUW = { keuze: [0, 0, 0, 0], toon: 0, strak: 0 };
  const jij = { edit: { ...RUW, keuze: [...RUW.keuze] }, mix: kaleMix(), master: { hard: 0, toon: 0 } }, geraakt = { edit: false, mix: false, master: false };
  const HOOG = { drums: 30, bas: 30, gitaar: 170, toetsen: 170, zang: 130, eigen: 110 }; // waar 'laag weg' begint, in hertz
  let ctx = null, uitgang = null, meter = null, groep = null, t0 = 0, stand = 'gemasterd', bezig = null, eigen = null, eigenNr = 0, apparaat = 'gewoon', gelijk = false, beurt = 0;
  const luister = []; const meld = (wat) => luister.forEach(f => f(wat));

  /* geluidskaart, pas na de eerste klik */
  async function start() {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SR }); uitgang = ctx.createGain(); meter = ctx.createAnalyser(); meter.fftSize = 2048; meter.connect(ctx.destination); luidspreker(); }
    if (ctx.state !== 'running') await ctx.resume(); return ctx;
  }
  /* de luidspreker waarop je luistert: een rij filters voor de uitgang */
  const APPARAAT = {
    gewoon: { naam: 'Jouw apparaat', rij: [] },
    telefoon: { naam: 'Telefoon', mono: true, rij: [['highpass', 480, 0.8], ['highpass', 380, 0.7], ['peaking', 2600, 1, 6], ['lowpass', 9000, 0.7]] },
    keuken: { naam: 'Keukenradio', mono: true, rij: [['highpass', 170, 0.9], ['peaking', 900, 0.8, 5], ['lowpass', 5200, 0.7]] },
    auto: { naam: 'Auto', rij: [['lowshelf', 110, 1, 8], ['peaking', 320, 0.9, 3], ['highshelf', 6000, 1, -4]] },
    club: { naam: 'Club', mono: true, rij: [['lowshelf', 85, 1, 9], ['peaking', 500, 0.8, -3], ['highshelf', 9000, 1, 2]] },
  };
  function knoop(c, [soort, f, q, g = 0]) { const n = c.createBiquadFilter(); n.type = soort; n.frequency.value = f; n.Q.value = soort.endsWith('pass') ? 20 * Math.log10(q) : q; n.gain.value = g; return n; }
  let keten = [];
  function luidspreker() { uitgang.disconnect(); keten.forEach(n => n.disconnect()); keten = []; const a = APPARAAT[apparaat]; let n = uitgang; const hang = m => { n.connect(m); keten.push(m); n = m; };
    if (a.mono) { const m = ctx.createGain(); m.channelCount = 1; m.channelCountMode = 'explicit'; m.gain.value = 1; hang(m); } a.rij.forEach(r => hang(knoop(ctx, r))); if (a.rij.length) { const g = ctx.createGain(); g.gain.value = 0.6; hang(g); } n.connect(meter); }

  /* sporen maken en bewaren */
  const kast = new Map(); const adem = () => new Promise(r => setTimeout(r));
  async function pak(sleutel, maak) { if (kast.has(sleutel)) return kast.get(sleutel); await adem(); if (kast.has(sleutel)) return kast.get(sleutel); const v = await maak(); kast.set(sleutel, v); if (kast.size > 70) kast.delete(kast.keys().next().value); return v; }
  const spoor = (naam, e) => { const strak = Math.round(e.strak * 20) / 20, toon = Math.round(e.toon * 20) / 20;
    if (naam === 'eigen') return Promise.resolve(eigen); if (naam === 'zang') return pak('zang' + e.keuze.join('') + toon, () => K.zangspoor(e.keuze, toon)); return pak(naam + (naam === 'toetsen' ? '' : strak), () => K.maak[naam](strak)); };
  const persKnop = a => ({ drempel: -18 - a * 14, ratio: 1 + a * 5, aan: 8, uit: 130, winst: a * 7 });
  async function gepers(naam, e, a) { a = Math.round(a * 20) / 20; const x = await spoor(naam, e); if (!a) return x; const sl = 'c' + naam + a + (naam === 'eigen' ? eigenNr : naam === 'zang' ? e.keuze.join('') + Math.round(e.toon * 20) : naam === 'toetsen' ? '' : Math.round(e.strak * 20)); return pak(sl, () => K.compressor(x, persKnop(a))); }
  const naarBuffer = (c, ...k) => { const b = c.createBuffer(k.length, k[0].length, SR); k.forEach((v, i) => b.copyToChannel(v, i)); return b; };
  const zaal = K.ruimte(1.5);

  /* de mengtafel: hetzelfde bouwwerk voor live luisteren en voor uitrekenen */
  function tafel(c, buffers) {
    const uit = c.createGain(), galm = c.createConvolver(), stroken = {}; uit.gain.value = 0.85; galm.normalize = false; galm.buffer = naarBuffer(c, ...zaal); galm.connect(uit);
    for (const n in buffers) { const bron = c.createBufferSource(), hp = knoop(c, ['highpass', 10, 0.7071]), lo = knoop(c, ['lowshelf', 250, 1]), hi = knoop(c, ['highshelf', 3000, 1]), vol = c.createGain(), oog = c.createAnalyser(), pan = c.createStereoPanner(), zend = c.createGain(); oog.fftSize = 1024;
      bron.buffer = buffers[n]; bron.loop = true; bron.connect(hp).connect(lo).connect(hi).connect(vol); vol.connect(oog); vol.connect(pan).connect(uit); pan.connect(zend).connect(galm); stroken[n] = { bron, hp, lo, hi, vol, oog, pan, zend }; }
    const regel = (mix, meteen) => { const solo = Object.keys(buffers).some(n => mix[n].solo); for (const n in stroken) { const m = mix[n], s = stroken[n], zet = (p, v) => meteen ? p.value = v : p.setTargetAtTime(v, c.currentTime, 0.02), aan = !m.uit && (!solo || m.solo);
      zet(s.hp.frequency, m.laag ? HOOG[n] : 10); zet(s.lo.gain, -m.klank); zet(s.hi.gain, m.klank); zet(s.vol.gain, aan ? lin(m.vol) : 0); zet(s.pan.pan, m.pan); zet(s.zend.gain, m.galm * 0.9); } };
    return { uit, stroken, regel };
  }
  async function buffers(c, e, mix) { const b = {}; for (const n of [...NAMEN, ...(eigen ? ['eigen'] : [])]) b[n] = naarBuffer(c, await gepers(n, e, mix ? mix[n].comp : 0)); return b; }

  const deel = (s, wat) => s === 'jij' ? jij[wat] : geraakt[wat] ? jij[wat] : VOORBEELD[wat];
  const wat = (st, wie) => ({ e: st === 'ruw' ? RUW : deel(wie, 'edit'), mix: st === 'gemixt' || st === 'gemasterd' ? deel(wie, 'mix') : null });
  /* het nummer uitrekenen zonder het af te spelen: nodig voor de meters en voor het masteren */
  async function reken(e, mix) {
    const sl = 'mix' + JSON.stringify([e, mix, eigenNr]); return pak(sl, async () => { const voor = 2 * SR, c = new OfflineAudioContext(2, LANG + voor, SR), t = tafel(c, await buffers(c, e, mix)); t.regel(mix || kaleMix(), true); t.uit.connect(c.destination); for (const n in t.stroken) t.stroken[n].bron.start(0); const b = await c.startRendering();
      return [0, 1].map(k => { const x = b.getChannelData(k), y = new Float32Array(LANG); for (let i = 0; i < LANG; i++) y[(i + voor) % LANG] = x[i + voor]; return y; }); });
  }
  const kleur = (k, toon) => toon ? k.map(x => K.zeef(K.zeef(x, K.filter('plank-laag', 180, { g: -toon })), K.filter('plank-hoog', 4500, { g: toon }))) : k;
  async function master(wie = 'balk', m = deel(wie, 'master')) { const { e, mix } = wat('gemasterd', wie), sl = 'master' + JSON.stringify([e, mix, m, eigenNr]); return pak(sl, async () => { const [L, R] = kleur(await reken(e, mix), m.toon); let r = K.limiter(L, R, m.hard, -1.2), tp = K.echtePiek([r.l, r.r]); if (tp > -1) { const g = lin(-1 - tp); r.l = r.l.map(v => v * g); r.r = r.r.map(v => v * g); tp = -1; } return { k: [r.l, r.r], voor: [L, R], meest: r.meest, tp, luid: K.luidheid([r.l, r.r]) }; }); }
  async function gemeten(st, wie = 'balk') { if (st === 'gemasterd') { const m = await master(wie); return { luid: m.luid, piek: m.tp }; } const { e, mix } = wat(st, wie), k = await reken(e, mix); return { luid: K.luidheid(k), piek: K.echtePiek(k) }; }

  /* afspelen: nieuwe groep erin, oude in 30 ms eruit, op dezelfde plek in het lied */
  function wissel(nieuw) { const nu = ctx.currentTime; if (groep) { const o = groep; o.g.gain.cancelScheduledValues(nu); o.g.gain.setTargetAtTime(0, nu, 0.012); o.bronnen.forEach(b => { try { b.stop(nu + 0.1); } catch { } }); setTimeout(() => o.g.disconnect(), 300); } groep = nieuw; }
  function stop() { beurt++; if (ctx && groep) wissel(null); bezig = null; meld('stop'); }
  async function speel(st = stand, wie = 'balk', knop = null) {
    const mijn = ++beurt, doorgaan = bezig && bezig.soort === 'lied'; stand = st; bezig = { soort: 'lied', st, wie, knop, laadt: true }; meld('speel'); await start(); let g = ctx.createGain(), bronnen, t = null, sterk = 1; g.gain.value = 0;
    if (st === 'gemasterd') { const m = await master(wie), b = ctx.createBufferSource(); b.buffer = naarBuffer(ctx, ...m.k); b.loop = true; b.connect(g); bronnen = [b]; }
    else { const { e, mix } = wat(st, wie); t = tafel(ctx, await buffers(ctx, e, mix)); t.regel(mix || kaleMix(), true); t.uit.connect(g); bronnen = Object.values(t.stroken).map(s => s.bron); }
    if (gelijk) { const m = await gemeten(st, wie); sterk = lin(Math.min(-16 - m.luid, -0.5 - m.piek)); }
    if (mijn !== beurt) return; const nu = ctx.currentTime + 0.03; if (!doorgaan || !groep) t0 = nu; const plek = (((nu - t0) % DUUR) + DUUR) % DUUR; bronnen.forEach(b => b.start(nu, plek)); g.connect(uitgang); wissel({ g, bronnen, t }); g.gain.setValueAtTime(0, ctx.currentTime); g.gain.linearRampToValueAtTime(sterk, nu + 0.03); bezig.laadt = false; meld('speel');
  }
  /* een los fragment; maak(ctx, uit) hangt zelf iets op en geeft de bronnen terug */
  async function los(knop, maak, duur = 0) { if (bezig && bezig.knop === knop && knop) { stop(); return; } const mijn = ++beurt; bezig = { soort: 'los', knop }; meld('los'); await start(); const g = ctx.createGain(), bronnen = await maak(ctx, g); if (mijn !== beurt) return; g.connect(uitgang); wissel({ g, bronnen }); const nu = ctx.currentTime + 0.03; bezig.begin = nu; bronnen.forEach(b => b.start(nu)); if (duur) setTimeout(() => { if (beurt === mijn) stop(); }, duur * 1000 + 60); }
  const bron = (c, k, lus) => { const b = c.createBufferSource(); b.buffer = naarBuffer(c, ...(Array.isArray(k) ? k : [k])); b.loop = !!lus; return b; };
  // knop die een fragment uit een rij getallen laat horen; maakRij wordt bij elke klik opnieuw gevraagd
  const fragment = (knop, maakRij, lus) => knop.addEventListener('click', () => { let n = 0; los(knop, (c, g) => { const x = maakRij(), b = bron(c, x, lus); n = (Array.isArray(x) ? x[0] : x).length; b.connect(g); if (!lus) b.onended = () => { if (bezig && bezig.knop === knop) stop(); }; return [b]; }); });
  // een lus die je tijdens het spelen kunt veranderen: roep na een verandering ververs() aan, dan loopt hij op dezelfde plek door
  function lus(knop, maakRij) {
    let g = null, b = null, begin = 0; const zet = () => { const n = bron(ctx, maakRij(), true), v = ctx.createGain(), nu = ctx.currentTime + 0.04, d = n.buffer.duration; v.gain.setValueAtTime(0, nu); v.gain.linearRampToValueAtTime(1, nu + 0.02); n.connect(v).connect(g); n.start(nu, (((nu - begin) % d) + d) % d); if (b) { b.v.gain.setTargetAtTime(0, nu, 0.008); b.n.stop(nu + 0.1); } b = { n, v, d }; };
    const speelt = () => !!b && !!bezig && bezig.knop === knop;
    luister.push(() => { if (b && !speelt()) { b.n.stop(ctx.currentTime + 0.2); b = null; } });
    knop.addEventListener('click', () => los(knop, (c, uit) => { g = uit; begin = c.currentTime + 0.04; zet(); return []; }));
    return { speelt, ververs: () => { if (speelt()) zet(); }, plek: () => speelt() ? Math.max(0, ctx.currentTime - begin) % b.d / b.d : -1 };
  }
  const plek = () => ctx && bezig && groep && bezig.soort === 'lied' && !bezig.laadt ? (((ctx.currentTime - t0) % DUUR) + DUUR) % DUUR / DUUR : -1;

  /* alles met data-stand is een knop die het nummer in die stand laat horen; data-wie=jij gebruikt altijd de eigen versie */
  document.addEventListener('click', e => { const b = e.target.closest('[data-stand]'); if (!b) return; const wie = b.dataset.wie || 'balk'; if (bezig && bezig.soort === 'lied' && bezig.knop === b) stop(); else { if (wie === 'jij') raak(b.dataset.raak || 'edit'); speel(b.dataset.stand, wie, b); } });
  const raak = w => { if (!geraakt[w]) { geraakt[w] = true; meld('raak'); } };
  // na een verandering: hoorbaar maken als het nummer loopt en de stand ervan afhangt
  let straks; function bijwerken(w, direct) { raak(w); if (!bezig || bezig.soort !== 'lied') return; const telt = { edit: ['geedit', 'gemixt', 'gemasterd'], mix: ['gemixt', 'gemasterd'], master: ['gemasterd'] }[w]; if (!telt.includes(bezig.st)) return; if (direct && bezig.st === 'gemixt' && groep && groep.t) { groep.t.regel(jij.mix); return; } clearTimeout(straks); straks = setTimeout(() => bezig && bezig.soort === 'lied' && speel(bezig.st, bezig.wie, bezig.knop), 180); }
  luister.push(() => {
    document.querySelectorAll('[data-stand], [data-hoor]').forEach(b => { const aan = !!bezig && bezig.knop === b; b.classList.toggle('klinkt', aan); if (!b.dataset.tekst) b.dataset.tekst = b.textContent; if (!b.closest('#balk')) b.textContent = aan ? 'Stop' : b.dataset.tekst; });
  });

  const stuur = {
    apparaat(a) { apparaat = a; if (ctx) luidspreker(); meld('apparaat'); }, gelijk(v) { gelijk = v; if (bezig && bezig.soort === 'lied') speel(bezig.st, bezig.wie, bezig.knop); },
    eigen(x) { eigen = x; eigenNr++; meld('eigen'); if (bezig && bezig.soort === 'lied') speel(bezig.st, bezig.wie, bezig.knop); },
  };
  window.Band = { NAMEN, VOORBEELD, RUW, HOOG, APPARAAT, DUUR, jij, geraakt, kaleMix, persKnop, zaal, start, stop, speel, los, bron, fragment, lus, plek, raak, bijwerken, reken, master, gemeten, spoor, gepers, naarBuffer, knoop, luister, stuur,
    get stand() { return stand; }, get bezig() { return bezig; }, get ctx() { return ctx; }, get uitgang() { return uitgang; }, get meter() { return meter; }, get groep() { return groep; }, get eigen() { return eigen; }, get t0() { return t0; }, get apparaat() { return apparaat; }, wat };
})();
