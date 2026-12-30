/* Eén instrument voor de hele pagina. De schuiven met data-p veranderen de klank, het klavier onderaan speelt hem.
   Er klinkt telkens één proef tegelijk; wie een andere start, stopt de vorige. */
(function () {
  'use strict';
  const K = window.Klankmotor, { $, KLEUR, INKT, doek, lijn, loop, getal, hertz, sec } = window.Teken;
  const START = { ...K.BASIS, lfo: 3, a: 0.005, d: 0.4, s: 0.8, r: 0.15 };
  const S = { patch: { ...START }, naam: '', luister: [], bezig: null, ctx: null, node: null, kijk: null, ACID: { ...K.ACID }, stap: -1, opStap: [] };
  let klaar = null;
  const stuur = (...a) => { if (S.node) S.node.port.postMessage(a); };
  S.stuur = stuur;
  S.start = () => {
    if (S.ctx) S.ctx.resume();
    return klaar = klaar || (async () => {
      const ctx = S.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); ctx.resume();
      if (!ctx.audioWorklet) throw new Error('geen AudioWorklet');
      await ctx.audioWorklet.addModule('motor.js?v=2'); const node = new AudioWorkletNode(ctx, 'synth', { numberOfInputs: 0, outputChannelCount: [2] }), uit = ctx.createGain(); uit.gain.value = 0.75;
      S.kijk = ctx.createAnalyser(); S.kijk.fftSize = 4096; node.connect(uit); uit.connect(S.kijk); uit.connect(ctx.destination); node.port.onmessage = ({ data }) => { S.stap = data; S.opStap.forEach(f => f(data)); }; S.node = node; stuur('zet', S.patch);
    })().catch(e => { klaar = null; $('klank-naam').textContent = 'Deze browser kan het geluid niet maken.'; throw e; });
  };
  const meld = wat => S.luister.forEach(f => f(wat));
  /* verander een deel van de klank */
  S.zet = p => { Object.assign(S.patch, p); if ('golf' in p && p.golf !== 'tabel') S.patch.tab = null; if (!S.leen) stuur('zet', p); else if (!S.bezig) terug(); if (!('naam' in p)) S.naam = ''; meld('klank'); };
  const terug = () => { if (S.leen) { S.leen = false; stuur('zet', S.patch); } };
  /* zet een hele klank klaar */
  S.klank = (p, naam) => { S.leen = false; S.patch = { ...START, ...p }; stuur('alles'); stuur('zet', S.patch); S.naam = naam || ''; meld('klank'); };
  /* andere klank, alleen zolang deze proef loopt */
  S.even = (p, naam) => { S.leen = true; S.leenNaam = naam || ''; stuur('alles'); stuur('zet', { ...K.BASIS, ...p }); meld('leen'); };
  S.stop = () => { const b = S.bezig; S.bezig = null; if (b) { b.knop.classList.remove('klinkt'); b.knop.textContent = b.naam; } stuur('riff', null); stuur('acid', { aan: false }); terug(); if (b && b.einde) b.einde(); meld('stop'); };
  /* een knop die iets laat klinken tot je weer klikt */
  S.hoor = (knop, begin, einde) => { if (typeof knop === 'string') knop = $(knop); knop.addEventListener('click', async () => { if (S.bezig && S.bezig.knop === knop) { S.stop(); return; } S.stop(); await S.start(); S.bezig = { knop, naam: knop.textContent, einde }; knop.style.minWidth = knop.offsetWidth + 'px'; knop.classList.add('klinkt'); knop.textContent = 'Stop'; begin(); meld('speel'); }); return () => S.bezig && S.bezig.knop === knop; };
  S.RIFF = {
    bas: { tempo: 104, lengte: 16, noten: [[0, 45, 2], [3, 45, 1], [4, 57, 2], [7, 55, 1], [8, 43, 2], [10, 48, 2], [12, 52, 3]] },
    langzaam: { tempo: 84, lengte: 16, noten: [[0, 57, 6], [0, 64, 6], [8, 55, 6], [8, 62, 6]] },
    toon: { tempo: 60, lengte: 16, noten: [[0, 57, 15.5]] }
  };
  S.riff = r => stuur('riff', typeof r === 'string' ? S.RIFF[r] : r);
  S.acidAan = p => stuur('acid', { ...S.ACID, ...p, aan: true });
  S.houd = f => stuur('riff', { tempo: 60, lengte: 1e9, noten: [[0, 69 + 12 * Math.log2(f / 440), 1e8]] });
  window.addEventListener('blur', () => los()); document.addEventListener('visibilitychange', () => { if (document.hidden) { los(); if (S.bezig) S.stop(); } });

  /* schuiven en knoppen met data-p */
  const log = (a, b) => [v => a * (b / a) ** v, x => Math.log(x / a) / Math.log(b / a)], recht = (a, b) => [v => a + (b - a) * v, x => (x - a) / (b - a)], proc = v => getal(v * 100) + '%';
  const PAR = S.PAR = { cutoff: [log(40, 18000), hertz], res: [recht(0, 1), proc], env: [recht(0, 6), v => getal(v, 1) + ' oct'], a: [log(0.002, 3), sec], d: [log(0.03, 4), sec], s: [recht(0, 1), proc], r: [log(0.02, 4), sec], lfo: [log(0.1, 20), hertz], diepte: [recht(0, 1), proc], ontstem: [recht(0, 60), v => getal(v) + ' cent'], breedte: [recht(0.05, 0.5), proc] };
  const schuiven = [...document.querySelectorAll('input[data-p]')];
  schuiven.forEach(s => { const [[naar]] = PAR[s.dataset.p]; s.min = 0; s.max = 1; s.step = 0.005; s.addEventListener('input', () => S.zet({ [s.dataset.p]: naar(+s.value) })); });
  const golfknoppen = [...document.querySelectorAll('[data-golf]')]; golfknoppen.forEach(b => b.addEventListener('click', () => S.zet({ golf: b.dataset.golf, fm: 0, ...(b.dataset.golf === 'tabel' ? { tab: S.tab } : {}) })));
  S.sync = () => { schuiven.forEach(s => { const [[, terug], toon] = PAR[s.dataset.p], v = S.patch[s.dataset.p]; if (document.activeElement !== s || Math.abs(+s.value - terug(v)) > 0.006) s.value = terug(v); const o = document.querySelector(`output[for="${s.id}"]`); if (o) o.textContent = toon(v); s.setAttribute('aria-valuetext', toon(v)); }); golfknoppen.forEach(b => b.setAttribute('aria-pressed', !S.patch.fm && S.patch.golf === b.dataset.golf)); };

  /* het klavier onderaan */
  const LETTER = ['a', 'w', 's', 'e', 'd', 'f', 't', 'g', 'y', 'h', 'u', 'j', 'k', 'o', 'l', 'p', ';'], ZWART = [1, 3, 6, 8, 10], vast = new Map(); let oct = 4, breed = 0;
  const bord = $('klavier'), noot = i => 12 * (oct + 1) + i;
  function bouw() {
    const n = bord.clientWidth < 560 ? 13 : bord.clientWidth < 820 ? 20 : 25; if (n === breed) return; breed = n; const wit = Array.from({ length: n }, (_, i) => i).filter(i => !ZWART.includes(i % 12)); let w = 0;
    bord.innerHTML = Array.from({ length: n }, (_, i) => { const z = ZWART.includes(i % 12), l = z ? (w - 0.31) / wit.length : w++ / wit.length; return `<i data-i="${i}" class="${z ? 'zwart' : 'wit'}" style="left:${l * 100}%;width:${(z ? 0.62 : 1) / wit.length * 100}%"><span>${n > 13 && LETTER[i] ? LETTER[i] : ''}</span></i>`; }).join('');
  }
  const licht = (n, aan) => { const t = bord.querySelector(`[data-i="${n - noot(0)}"]`); if (t) t.classList.toggle('in', aan); };
  S.aan = async (n, k = 0.8) => { await S.start(); stuur('aan', n, k); licht(n, true); meld('noot'); }; S.uit = n => { stuur('uit', n); licht(n, false); };
  function los() { vast.forEach(n => S.uit(n)); vast.clear(); }
  async function druk(sleutel, n, k) { const oud = vast.get(sleutel); if (oud === n) return; vast.set(sleutel, n); await S.aan(n, k); if (oud !== undefined) S.uit(oud); if (vast.get(sleutel) !== n) S.uit(n); }
  const laat = sleutel => { const n = vast.get(sleutel); if (n === undefined) return; vast.delete(sleutel); S.uit(n); };
  const onder = e => { const r = bord.getBoundingClientRect(); if (e.clientY < r.top - 20 || e.clientY > r.bottom + 20) return null; const t = [...bord.querySelectorAll(e.clientY < r.top + r.height * 0.6 ? '.zwart' : '.niets'), ...bord.querySelectorAll('.wit')].find(t => { const q = t.getBoundingClientRect(); return e.clientX >= q.left && e.clientX < q.right; }); return t ? noot(+t.dataset.i) : null; };
  bord.addEventListener('pointerdown', e => { const n = onder(e); if (n === null) return; e.preventDefault(); bord.setPointerCapture(e.pointerId); druk('p' + e.pointerId, n); });
  bord.addEventListener('pointermove', e => { if (vast.has('p' + e.pointerId)) { const n = onder(e); if (n !== null) druk('p' + e.pointerId, n); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(s => bord.addEventListener(s, e => laat('p' + e.pointerId)));
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.type === 'search') return; const k = e.key.toLowerCase(), i = LETTER.indexOf(k); if (i >= 0) druk('t' + k, noot(i)); else if (k === 'z' || k === 'x') octaaf(k === 'x' ? 1 : -1); else if (k === 'escape') S.stop(); });
  addEventListener('keyup', e => laat('t' + e.key.toLowerCase()));
  function octaaf(d) { los(); oct = Math.max(1, Math.min(6, oct + d)); $('octaaf').textContent = 'C' + (oct); }
  $('lager').addEventListener('click', () => octaaf(-1)); $('hoger').addEventListener('click', () => octaaf(1)); octaaf(0);
  $('stil').addEventListener('click', () => { los(); S.stop(); stuur('alles'); }); $('kaal').addEventListener('click', () => S.klank({}, ''));
  const NAAM = { zaag: 'zaagtand', blok: 'blok', driehoek: 'driehoek', sinus: 'sinus', tabel: 'eigen golf' };
  S.zeg = () => { const p = S.patch; return S.naam || `${p.fm ? 'FM' : NAAM[p.golf]}, filter ${p.cutoff > 17000 ? 'open' : 'op ' + hertz(p.cutoff)}${p.s < 0.05 ? ', tokkel' : p.a > 0.15 ? ', zwelt aan' : ''}`; };
  S.luister.push(() => { S.sync(); const z = S.leen ? S.leenNaam || S.zeg() : S.zeg(); $('klank-naam').textContent = z[0].toUpperCase() + z.slice(1); });
  /* de golf die nu echt naar je luidspreker gaat */
  const buf = new Float32Array(4096); let was = true;
  S.beeld = (el, kleur, n = 1400, dik = 3) => { const { c, b, h } = doek(el); if (!b) return 0; let top = 0, i0 = 0; if (S.kijk) { S.kijk.getFloatTimeDomainData(buf); for (const v of buf) top = Math.max(top, Math.abs(v)); for (let i = 1; i < 4096 - n; i++) if (buf[i - 1] < 0 && buf[i] >= 0) { i0 = i; break; } } const m = Math.max(0.12, top) * 1.1; lijn(c, Array.from({ length: 300 }, (_, i) => [i * b / 299, h / 2 - (S.kijk ? buf[i0 + Math.round(i * n / 300)] : 0) / m * (h / 2 - dik)]), kleur, dik); return top; };
  loop($('kijker'), () => { const t = S.kijk || was ? S.beeld($('kijker'), KLEUR.stap, 1400, 2.5) : 0; was = t > 0.001; });

  /* een echt MIDI-klavier */
  $('midi').addEventListener('click', async () => {
    const uit = $('midi-tekst'); if (!navigator.requestMIDIAccess) { uit.textContent = 'Deze browser kan geen MIDI lezen. In Chrome, Edge en Firefox op een computer werkt het wel.'; return; }
    try {
      await S.start(); const m = await navigator.requestMIDIAccess(); const zet = () => { const in_ = [...m.inputs.values()]; in_.forEach(x => { x.onmidimessage = ({ data: [s, n, v] }) => { const w = s & 0xf0; if (w === 0x90 && v) { S.aan(n, v / 127); uit.textContent = `Ontvangen: ${s} ${n} ${v}. Dat is noot ${n} met aanslag ${v}.`; } else if (w === 0x80 || w === 0x90) S.uit(n); }; }); uit.textContent = in_.length ? `Verbonden met ${in_.map(x => x.name).join(', ')}. Speel een toets.` : 'Nog geen klavier gevonden. Steek de kabel erin, dan verschijnt het hier vanzelf.'; }; m.onstatechange = zet; zet();
    } catch (e) { uit.textContent = 'De browser gaf geen toestemming voor MIDI.'; }
  });
  addEventListener('resize', bouw); bouw(); window.Speler = S; S.meld = meld;
})();
