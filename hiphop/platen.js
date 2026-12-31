/* Twee dezelfde platen. De plaat heeft vier maten couplet, twee maten break en weer couplet. Wie op tijd wisselt, houdt de break eindeloos aan.
   In de stand 'oog' legt de dj de naald ongeveer goed neer, in de stand 'streep' precies. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, INKT, KLEUR, doek, vlak, tekst, lijn, getal, klem, loop } = window.Teken, BPM = 108, MAAT = 240 / BPM, BEGIN = 4 * MAAT, EIND = 6 * MAAT, HEEL = 10 * MAAT, OMW = 1.8;
  let u = null, buf = null, stand = 'oog', deck, zij = 0, sterk = 0, teller = 0, spoor = [], t0 = 0, zelf = false, klok = 0, bericht = '';
  function maak() {
    if (u) return; const d = { k: 'x..x..x...x..x..', s: '....x..o.o..x..o', h: 'x.x.x.x.x.x.x.x.' }, basis = { t: BPM, sw: .53, kit: 'echt' };
    const c = K.lus({ ...basis, d: { k: 'x.......x.x.....', s: '....x.......x...', h: '..x...x...x...x.' }, l: [['bas', '0:33/2 3:33/1 6:36/2 8:38/2 11:40/1 12:38/2 14:36/2 16:31/2 19:31/1 22:33/2 24:35/3 28:31/3', 1], ['strijk', '0:57,60,64/8 8:57,62,66/8 16:55,59,62/8 24:55,59,64/8', 1], ['koper', '7:69,72/1 14:69,74/1.5 23:67,71/1 30:67,74/1', 1], ['stem', '0:57/3 4:60/2 8:62/5 16:59/3 20:57/2 24:55/6', .7, { o: { kl: 'oo' } }]] });
    const br = K.lus({ ...basis, d: { ...d, p: '................|x.xx..x.x.xx.xx.', q: '................|..x..x.x.x..x..x' } });
    u = new Float32Array(c.length * 4 + br.length); let i = 0; [c, c, br, c, c].forEach(x => { u.set(x, i); i += x.length; });
  }
  const plek = d => d.s ? d.van + S.ctx.currentTime - d.t : d.van;
  const zet = (d, van, wanneer) => { const s = S.ctx.createBufferSource(), v = S.ctx.createGain(); s.buffer = buf; s.connect(v); v.connect(S.uit); s.start(wanneer, van); Object.assign(d, { s, v, van, t: wanneer }); };
  const uit = d => { if (!d.s) return; const t = S.ctx.currentTime; d.v.gain.setValueAtTime(1, t); d.v.gain.linearRampToValueAtTime(0, t + 0.006); d.s.stop(t + 0.02); d.s = null; };
  /* leg een plaat klaar aan het begin van de break */
  const klaar = d => { d.fout = stand === 'oog' ? (Math.random() * 2 - 1) * 0.2 : 0; d.van = BEGIN + d.fout; d.terug = performance.now(); };
  const zeg = t => { if (t !== bericht) { bericht = t; $('platen-tekst').innerHTML = t; } };
  function begin() { maak(); if (!buf) buf = S.buffer(u); deck = [{}, {}]; zij = 0; teller = 0; spoor = []; klaar(deck[1]); zet(deck[0], BEGIN - MAAT, S.ctx.currentTime + 0.03); t0 = S.ctx.currentTime; zeg('Eerst nog een maat van het liedje. Druk op <b>Wissel</b> zodra de break op zijn eind is.'); $('wissel').disabled = false; rol(); if (zelf) plan(); }
  const plan = () => { clearTimeout(klok); klok = setTimeout(() => { if (aan() && zelf) { wissel(true); plan(); } }, Math.max(0, (EIND - plek(deck[zij])) * 1000 - 18)); };
  function wissel(precies) {
    if (!aan()) return; const a = deck[zij], b = deck[1 - zij], p = plek(a); if (p < BEGIN) { zeg('Te vroeg: de break moet nog beginnen. Wacht tot de oranje strook.'); return; }
    if (precies) { zet(b, b.van, S.ctx.currentTime + Math.max(0, EIND - p)); setTimeout(() => uit(a), Math.max(0, (EIND - p) * 1000)); } else { uit(a); zet(b, b.van, S.ctx.currentTime); }
    const hand = precies ? 0 : p - EIND, sprong = hand + b.fout * -1, ms = Math.abs(sprong) * 1000; spoor.push([p - (a.begin0 ?? p), hand]); zij = 1 - zij; teller = ms < 110 ? teller + 1 : 0; sterk = Math.max(sterk, teller); setTimeout(() => klaar(a), 60);
    const h = Math.round(Math.abs(hand) * 1000), n = Math.round(Math.abs(b.fout) * 1000);
    zeg(precies ? `Ronde ${teller}. De machine wisselt precies op de tel, en de naald ligt ${stand === 'oog' ? `${n} milliseconden mis. Dat hoor je${n < 30 ? ' niet' : ''}` : 'precies goed'}.` : `Je wisselde ${h} ms te ${hand > 0 ? 'laat' : 'vroeg'}${stand === 'oog' ? `, en de naald lag ${n} ms mis` : ''}. ${ms < 30 ? 'De naad is niet te horen.' : ms < 110 ? 'Je hoort een kleine hapering, maar de dansers kunnen doorgaan.' : 'De maat struikelt.'} <b>${teller} op rij</b>, beste ${sterk}.`);
  }
  const aan = S.hoor('platen-hoor', 'Twee platen, één break', begin, () => { clearTimeout(klok); if (deck) deck.forEach(uit); zelf = false; $('platen-zelf').setAttribute('aria-pressed', 'false'); $('wissel').disabled = true; });
  const el = $('p-platen');
  function schijf(c, x, y, r, d, actief, naam) {
    const p = d ? plek(d) : BEGIN; let h = p / OMW * 2 * Math.PI; if (d && !d.s && d.terug) h += 14 * Math.max(0, 1 - (performance.now() - d.terug) / 500) ** 2;
    c.fillStyle = '#c9cce0'; c.beginPath(); c.arc(x, y, r + 9, 0, 7); c.fill(); c.fillStyle = INKT; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    for (let i = 0; i < 7; i++) { c.strokeStyle = '#ffffff22'; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r * (0.42 + i * 0.085), 0, 7); c.stroke(); }
    c.strokeStyle = KLEUR.kick; c.lineWidth = r * 0.13; c.beginPath(); c.arc(x, y, r * 0.66, 0, 7); c.stroke(); const w = r * (0.94 - 0.56 * p / HEEL);
    c.fillStyle = actief ? KLEUR.hat : '#fff'; c.beginPath(); c.arc(x, y, r * 0.32, 0, 7); c.fill(); if (stand === 'streep') lijn(c, [[x + Math.cos(h) * r * 0.08, y + Math.sin(h) * r * 0.08], [x + Math.cos(h) * r * 0.31, y + Math.sin(h) * r * 0.31]], KLEUR.snare, 7); else lijn(c, [[x + Math.cos(h) * r * 0.2, y + Math.sin(h) * r * 0.2], [x + Math.cos(h) * r * 0.27, y + Math.sin(h) * r * 0.27]], '#8b8ea6', 3);
    tekst(c, naam, x, y + 6, INKT, 'center', true, 17); const nx = x + w * 0.707, ny = y - w * 0.707; lijn(c, [[x + r * 1.12, y - r * 1.12], [x + r * 1.02, y - r * 0.8], [nx, ny]], '#fff', 9); lijn(c, [[x + r * 1.12, y - r * 1.12], [x + r * 1.02, y - r * 0.8], [nx, ny]], INKT, 4.5);
  }
  function teken() {
    const { c, b, h } = doek(el); if (!b) return; const r = Math.min(b * 0.2, (h - 112) / 2 - 10), y = r + 18, x = [b * 0.25, b * 0.75], a = aan(); schijf(c, x[0], y, r, deck && deck[0], a && zij === 0, 'A'); schijf(c, x[1], y, r, deck && deck[1], a && zij === 1, 'B');
    const m = b / 2, fb = b < 620 ? 90 : 76, fy = b < 620 ? y + r + 26 : y + r * 0.35; vlak(c, m - fb / 2, fy, fb, 10, INKT, 5); const fx = m + (zij ? 1 : -1) * fb * 0.42; vlak(c, fx - 8, fy - 12, 16, 34, KLEUR.hat, 4, 2.5);
    const y2 = h - 74, X = t => 8 + t / HEEL * (b - 16); vlak(c, X(0), y2, X(BEGIN) - X(0), 34, '#c9cce0', 3); vlak(c, X(BEGIN), y2, X(EIND) - X(BEGIN), 34, KLEUR.kick, 3); vlak(c, X(EIND), y2, X(HEEL) - X(EIND), 34, '#c9cce0', 3);
    tekst(c, 'couplet', X(0) + 10, y2 + 23); tekst(c, 'break', (X(BEGIN) + X(EIND)) / 2, y2 + 23, INKT, 'center', true); tekst(c, 'couplet', X(EIND) + 10, y2 + 23);
    if (deck) { const p = klem(plek(deck[zij]), 0, HEEL); lijn(c, [[X(p), y2 - 9], [X(p), y2 + 43]], INKT, 5); tekst(c, 'AB'[zij], X(p), y2 + 63, INKT, 'center', true); if (a && !deck[1 - zij].s) { const q = X(deck[1 - zij].van); c.fillStyle = KLEUR.snare; c.beginPath(); c.moveTo(q, y2 - 2); c.lineTo(q - 8, y2 - 15); c.lineTo(q + 8, y2 - 15); c.fill(); }
      if (a && p > EIND + 0.35 && !zelf) { teller = 0; zeg('De break is voorbij en het couplet is terug. Je kunt alsnog wisselen.'); } if (a && p >= HEEL - 0.05) S.stop(); }
  }
  const rol = loop(teken, aan);
  $('wissel').addEventListener('pointerdown', e => { e.preventDefault(); zelf = false; $('platen-zelf').setAttribute('aria-pressed', 'false'); wissel(false); }); $('wissel').addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); zelf = false; wissel(false); } });
  document.querySelectorAll('[data-stand]').forEach(k => k.addEventListener('click', () => { stand = k.dataset.stand; document.querySelectorAll('[data-stand]').forEach(q => q.setAttribute('aria-pressed', q === k)); if (deck && aan()) klaar(deck[1 - zij]); teken(); }));
  $('platen-zelf').addEventListener('click', () => { zelf = !zelf; $('platen-zelf').setAttribute('aria-pressed', zelf); if (zelf) { if (aan()) { if (deck) plan(); } else { $('platen-hoor').click(); } } else clearTimeout(klok); });
  $('wissel').disabled = true; addEventListener('resize', teken); teken();
})();
