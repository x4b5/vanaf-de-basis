/* Bovenaan: een stroom klanken zonder pauzes, zoals in de proef van Saffran, Aslin en Newport (1996).
   De tellingen (welke lettergreep volgt op welke) komen uit de stroom die de lezer echt te horen kreeg. */
(function () {
  'use strict';
  const { KLEI, KLEIDONKER, BLAUW, GEKOZEN, INKT, $, nl, tekst, vak, lijn, zet } = T;
  const WOORD = [['bi', 'da', 'koe'], ['pa', 'do', 'ti'], ['go', 'la', 'boe'], ['toe', 'pi', 'ro']], STAP = 0.29;
  let stroom = [], nu = -1, klok = 0, ctx = null, klaar = false, beurt = 0, goed = 0, open = false;
// elk van de 12 mogelijke opvolgingen komt precies twee keer voor, in willekeurige volgorde (een Eulerpad), zodat een grens echt een derde kans heeft
  function maak() { const over = [0, 1, 2, 3].map(i => [0, 1, 2, 3, 0, 1, 2, 3].filter(j => j !== i).sort(() => Math.random() - 0.5)), stapel = [Math.floor(Math.random() * 4)], pad = []; while (stapel.length) { const v = stapel[stapel.length - 1]; if (over[v].length) stapel.push(over[v].pop()); else pad.push(stapel.pop()); } stroom = pad.flatMap(i => WOORD[i]); }
  // kans dat b volgt op a, geteld in de stroom
  const kans = (a, b) => { let n = 0, k = 0; for (let i = 0; i < stroom.length - 1; i++) if (stroom[i] === a) { n++; if (stroom[i + 1] === b) k++; } return n ? k / n : 0; };

  // --- een kunstmatige stem: een zaagtand door drie filters, met een plofje of een dipje voor de medeklinker
  const KLINKER = { i: [290, 2200, 2900], a: [780, 1300, 2600], o: [470, 850, 2500], oe: [320, 750, 2400] }, PLOF = { p: 900, t: 3800, k: 1900 };
  function spreek(c, uit, let_, t) {
    const m = let_.match(/^([^aeiou]+)(.*)$/), kl = m[1], f = KLINKER[m[2]], d = STAP, stil = 'ptk'.includes(kl) ? 0.075 : 'bdg'.includes(kl) ? 0.045 : 0;
    const bron = c.createOscillator(), g = c.createGain(); bron.type = 'sawtooth'; bron.frequency.setValueAtTime(205, t);
    g.gain.setValueAtTime(0, t); g.gain.setValueAtTime(0, t + stil); g.gain.linearRampToValueAtTime('lr'.includes(kl) ? 0.35 : 1, t + stil + 0.015); g.gain.linearRampToValueAtTime(1, t + stil + 0.06); g.gain.setValueAtTime(1, t + d - 0.02); g.gain.linearRampToValueAtTime('lr'.includes(kl) ? 0.6 : 0.25, t + d);
    f.forEach((hz, i) => { const b = c.createBiquadFilter(), v = c.createGain(); b.type = 'bandpass'; b.Q.value = 7 + i * 2; b.frequency.setValueAtTime(hz * ({ b: 0.7, d: 1.15, g: 1.05, l: 0.85, r: 0.75 }[kl] || 0.95), t + stil); b.frequency.linearRampToValueAtTime(hz, t + stil + 0.05); v.gain.value = [1, 0.55, 0.22][i]; bron.connect(b); b.connect(v); v.connect(g); });
    g.connect(uit); bron.start(t); bron.stop(t + d);
    if (PLOF[kl]) { const n = Math.round(c.sampleRate * 0.03), bf = c.createBuffer(1, n, c.sampleRate), ch = bf.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n); const r = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); r.buffer = bf; b.type = 'bandpass'; b.frequency.value = PLOF[kl]; b.Q.value = 1.2; v.gain.value = 0.9; r.connect(b); b.connect(v); v.connect(uit); r.start(t + stil - 0.03); }
  }
  window.TaalStem = { spreek, STAP, WOORD };

  const band = zet('band', b => {
    $('band-tel').textContent = open ? 'Verberg de telling' : 'Laat zien wat er te tellen valt';
    const h = open ? 232 : 150, tb = b < 560 ? 62 : 84, mid = b / 2, y = 38, s0 = nu < 0 ? 4 : nu; let s = '';
    for (let i = Math.max(0, Math.floor(s0 - mid / tb - 1)); i <= Math.min(stroom.length - 1, Math.ceil(s0 + mid / tb + 1)); i++) {
      const x = mid + (i - s0) * tb, aan = i === nu, w = Math.floor(i / 3) % 2;
      s += vak(x - tb / 2, y, tb + 0.5, 74, open ? (w ? '#bcd0ff' : KLEI) : KLEI, 0) + (aan ? vak(x - tb / 2 + 2, y + 2, tb - 4, 70, GEKOZEN, 8, INKT, 2.5) : '') + tekst(x, y + 46, stroom[i], { anker: 'middle', vet: 1, maat: b < 560 ? 21 : 27 });
      if (open && i < stroom.length - 1) { const k = kans(stroom[i], stroom[i + 1]), x2 = x + tb / 2; s += lijn(x2, 196, x2, 196 - k * 62, k > 0.9 ? BLAUW : KLEIDONKER, 12) + tekst(x2, 218, nl(k * 100) + '%', { anker: 'middle', maat: b < 560 ? 13 : 14, vet: k > 0.9 }); }
    }
    s += lijn(0, y, b, y, KLEIDONKER, 3) + lijn(0, y + 74, b, y + 74, KLEIDONKER, 3);
    return { h, s };
  });

  function vraag() {
    const el = $('band-vraag');
    if (beurt >= 4) { open = true; band(); el.innerHTML = ''; $('band-tekst').textContent = `Je koos ${goed} van de 4 keer het echte woord. Met gokken haal je er gemiddeld 2. Onder de band staat wat er te tellen viel: hoe vaak de ene lettergreep op de andere volgde. Binnen een woord is dat altijd 100%, op een grens een derde. De tegels wisselen nu per woord van kleur.`; return; }
    const echt = WOORD[beurt], i = [1, 3, 0, 2][beurt], a = WOORD[i], b = WOORD[(i + 1 + beurt % 2) % 4] === a ? WOORD[(i + 2) % 4] : WOORD[(i + 1 + beurt % 2) % 4];
    const mis = [a[1], a[2], b[0]].join(''), par = Math.random() < 0.5 ? [echt.join(''), mis] : [mis, echt.join('')];
    $('band-tekst').textContent = `Vraag ${beurt + 1} van 4. Welk van deze twee is een woord in deze taal? Vertrouw op je gevoel.`;
    el.innerHTML = par.map(p => `<button type="button" data-p="${p}">${p}</button>`).join('');
  }
  $('band-vraag').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p === WOORD[beurt].join('')) goed++; beurt++; vraag(); });
  function stop() { clearInterval(klok); klok = 0; if (ctx) { ctx.close(); ctx = null; } $('band-speel').textContent = 'Luister opnieuw'; }
  function einde() { stop(); nu = -1; klaar = true; beurt = goed = 0; open = false; band(); vraag(); }
  $('band-speel').addEventListener('click', () => {
    if (klok) { stop(); nu = -1; band(); $('band-tekst').textContent = 'Gestopt. Druk op de knop om opnieuw te beginnen.'; return; }
    maak(); open = false; nu = 0; $('band-vraag').innerHTML = ''; $('band-tekst').textContent = 'Luister, of kijk mee als je geluid uit staat. Je hoeft niets te onthouden.'; $('band-speel').textContent = 'Stop';
    let t0 = performance.now(), geluid = false;
    try { const AC = window.AudioContext || window.webkitAudioContext; ctx = new AC(); ctx.resume(); const uit = ctx.createGain(); uit.gain.value = 0.7; uit.connect(ctx.destination); const t = ctx.currentTime + 0.15; stroom.forEach((l, i) => spreek(ctx, uit, l, t + i * STAP)); geluid = t; } catch (e) { ctx = null; }
    klok = setInterval(() => { const s = ctx && ctx.state === 'running' ? ctx.currentTime - geluid : (performance.now() - t0) / 1000, i = Math.floor(s / STAP); if (i >= stroom.length) einde(); else if (i !== nu && i >= 0) { nu = i; band(); } }, 40);
  });
  $('band-tel').addEventListener('click', () => { if (klok) stop(); nu = -1; $('band-vraag').innerHTML = ''; open = !open; band(); $('band-tekst').textContent = open ? 'Onder de band staat hoe vaak de ene lettergreep op de andere volgt. Binnen een woord is dat altijd 100%. Op een grens zijn er drie mogelijkheden, dus ongeveer 33%. De tegels wisselen per woord van kleur.' : 'Luister eerst eens zonder te tellen.'; });
  maak(); band();
})();
