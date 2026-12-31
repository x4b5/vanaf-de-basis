/* Opnemen: de doorgesneden microfoon met de zanger op afstand, het opnameniveau, en je eigen spoor via de microfoon van je apparaat. */
(function () {
  'use strict';
  const K = window.Klank, B = window.Band, { $, INKT, ROOD, GROEN, getal, doek, svg, golf, teken, rust, stil, loop } = window.Teken, { bordje } = window.Helder;

  /* ---- afstand tot de microfoon ---- */
  // 0..100 op de schuif wordt 5 cm tot 3 m, elke stap evenveel keer verder
  const afstand = () => 0.05 * 60 ** ($('afstand').value / 100);
  // op deze afstand is de kamer even hard als de stem: kamer van 40 m3 met 0,5 s galm, en een microfoon die vooral naar voren luistert
  const GELIJK = 0.057 * Math.sqrt(40 / 0.5) * Math.sqrt(3), deel = d => 1 / (1 + (d / GELIJK) ** 2), buik = d => Math.min(12, 10 * Math.log10(1 + (343 / (2 * Math.PI * 200 * d)) ** 2));
  const kamer = K.ruimte(0.5, 11, 0.004);
  const DELEN = [
    ['Rooster', 'Het metalen rooster houdt vingers en adem weg bij het kwetsbare deel, en laat geluid door.'],
    ['Membraan', 'Een vliesje van een paar duizendste millimeter dik, met een laagje goud. De golven in de lucht duwen het heen en weer, net als het trommelvlies in je oor.'],
    ['Achterplaat', 'Een vaste plaat met gaatjes, vlak achter het membraan. Samen houden ze een elektrische lading vast. Beweegt het membraan, dan verandert de afstand, en daarmee de spanning.'],
    ['Versterker', 'Het signaal van het membraan is heel zwak. Een kleine versterker in de microfoon maakt het sterk genoeg voor een lange kabel.'],
    ['Kabel', 'Er komt een elektrische spanning uit die dezelfde vorm heeft als de geluidsgolf. De computer meet die spanning tienduizenden keren per seconde en schrijft de getallen op.'],
  ]; let gekozen = 2, tril = 0;
  const pad = (d, vul = 'none', dik = 3, lijn = INKT) => `<path d="${d}" fill="${vul}" stroke="${dik ? lijn : 'none'}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"/>`;
  function microfoon() {
    const el = $('p-mic'), b = svg(el, 400), klein = b < 620, d = afstand(), mx = klein ? b - 106 : Math.min(b * 0.66, b - 276), t = $('afstand').value / 100, my = 128, g = 1.15 - 0.72 * t, vrij = mx - 88, hx = vrij - 34 * g - 14 - t * (vrij - 74 * g - 20), hy = my;
    let s = `<rect width="${b}" height="400" fill="#eefbf0"/>`;
    // golven vanuit de mond
    const mond = hx + 34 * g; for (let i = 0; i < 7; i++) { const r = 14 + i * (18 + 26 * t); if (mond + r > mx - 66) break; s += `<path class="golfje" style="animation-delay:${i * 0.12}s" d="M${mond + r * 0.8} ${hy + 14 * g - r * 0.6}Q${mond + r * 1.14} ${hy + 14 * g} ${mond + r * 0.8} ${hy + 14 * g + r * 0.6}" fill="none" stroke="#f4518a" stroke-width="4" stroke-linecap="round" opacity="${1 - i * 0.11}"/>`; }
    // hoofd van opzij, open mond
    s += `<g transform="translate(${hx} ${hy}) scale(${g})">` + pad('M-34 78Q-30 52 -36 34Q-58 10 -46 -26Q-32 -60 6 -56Q34 -52 34 -24L44 -4Q45 2 35 3L36 10L16 15L34 21Q34 38 20 40L8 42Q8 60 14 78Z', '#ffc9a8') + pad('M-46 -26Q-32 -60 6 -56Q30 -53 34 -30Q10 -30 4 -8Q-4 -14 -10 -6Q-12 10 -26 16L-36 34Q-60 8 -46 -26Z', '#7a4a34') + `<circle cx="20" cy="-14" r="3.4" fill="${INKT}"/></g>`;
    // microfoon in doorsnede
    const u = tril * 7;
    s += pad(`M${mx - 58} 214V96Q${mx - 58} 34 ${mx} 34T${mx + 58} 96V214Z`, '#fff', 4);
    for (let i = 0; i < 6; i++) s += `<path d="M${mx - 58} ${100 + i * 21}l14 -11M${mx + 58} ${100 + i * 21}l-14 -11" stroke="#8f94b8" stroke-width="3"/>`;
    s += pad(`M${mx - 46} 200V98Q${mx - 46} 48 ${mx} 48T${mx + 46} 98V200Z`, 'none', 2, '#8f94b8');
    s += pad(`M${mx - 30} 74H${mx - 14}M${mx - 30} 182H${mx - 14}`, 'none', 7) + pad(`M${mx - 22} 74Q${mx - 22 + u} 128 ${mx - 22} 182`, 'none', 7, '#f4a51f');
    s += `<rect x="${mx}" y="72" width="15" height="112" rx="3" fill="#4a86ff" stroke="${INKT}" stroke-width="3"/>` + [90, 109, 128, 147, 166].map(y => `<circle cx="${mx + 7.5}" cy="${y}" r="3.4" fill="#fff"/>`).join('');
    s += pad(`M${mx - 62} 214H${mx + 62}V326Q${mx + 62} 346 ${mx + 40} 346H${mx - 40}Q${mx - 62} 346 ${mx - 62} 326Z`, '#c9cde6', 4) + `<rect x="${mx - 42}" y="236" width="84" height="78" rx="6" fill="#35c759" stroke="${INKT}" stroke-width="3"/>` + pad(`M${mx - 18} 254L${mx + 20} 275L${mx - 18} 296Z`, '#fff') + pad(`M${mx + 7} 184V222H${mx - 30}V275H${mx - 18}M${mx + 20} 275H${mx + 30}V346`, 'none', 4, '#e5342b');
    s += pad(`M${mx - 13} 346h26v18h-26Z`, '#6d7196') + pad(`M${mx} 364Q${mx} 386 ${mx + (klein ? 40 : 90)} 386H${b + 6}`, 'none', 8);
    const lx = klein ? mx + 84 : mx + 118, maat = klein ? 15.5 : 16, plek = [[lx, 60, mx + 50, 74], [klein ? mx - 74 : lx, klein ? 176 : 112, klein ? mx - 24 : mx - 20, klein ? 168 : 128], [lx, klein ? 112 : 162, mx + 15, klein ? 128 : 152], [lx, 262, mx + 42, 262], [klein ? mx - 40 : lx, klein ? 380 : 346, mx + (klein ? 2 : 50), klein ? 372 : 385]];
    s += DELEN.map(([naam], i) => bordje({ x: plek[i][0], y: plek[i][1], n: i + 1, naam: klein ? '' : naam, naar: [plek[i][2], plek[i][3]], maat, aan: i + 1 === gekozen })).join('');
    s += `<text x="16" y="386" style="font-size:16px;font-weight:600">${d < 1 ? getal(d * 100) + ' cm' : getal(d, 1) + ' m'}</text>`; el.innerHTML = s;
  }
  function kiesDeel(n) { gekozen = n; [...$('mic-lijst').children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === n)); $('mic-uitleg').textContent = DELEN[n - 1][1]; microfoon(); }
  $('mic-lijst').innerHTML = DELEN.map(([n], i) => `<button type="button"><b>${i + 1}</b>${n}</button>`).join(''); [...$('mic-lijst').children].forEach((k, i) => k.addEventListener('click', () => kiesDeel(i + 1)));
  $('p-mic').addEventListener('click', e => { const g = e.target.closest('[data-cijfer]'); if (g) kiesDeel(+g.dataset.cijfer); });
  let regelAfstand = null;
  function afstandTekst() { const d = afstand(), p = Math.round(deel(d) * 100); $('o-afstand').textContent = d < 1 ? getal(d * 100) + ' cm' : getal(d, 1) + ' m';
    $('afstand-tekst').textContent = `Van wat de microfoon opvangt, komt ${p} procent rechtstreeks uit de mond. De rest is weerkaatsing van de kamer. ` + (d < 0.12 ? 'Zo dichtbij zwellen de lage tonen op en ploft elke p.' : d < 0.4 ? 'Dit is de afstand waarop zang meestal wordt opgenomen.' : d < 1 ? 'Je begint de kamer te horen.' : 'De stem klinkt ver weg. Dat haal je er later bijna niet meer uit.');
    if (regelAfstand) regelAfstand(d); microfoon(); }
  $('afstand').addEventListener('input', afstandTekst); teken(() => microfoon());
  $('hoor-afstand').addEventListener('click', () => B.los($('hoor-afstand'), (c, g) => { const b = B.bron(c, K.zin(2, 2), true), plank = B.knoop(c, ['lowshelf', 200, 1, 0]), recht = c.createGain(), galm = c.createConvolver(), nat = c.createGain(); galm.normalize = false; galm.buffer = B.naarBuffer(c, ...kamer);
    b.connect(plank).connect(recht).connect(g); b.connect(galm).connect(nat).connect(g); regelAfstand = d => { const p = deel(d), t = c.currentTime; plank.gain.setTargetAtTime(buik(d) * 0.8, t, 0.03); recht.gain.setTargetAtTime(1.5 * Math.sqrt(p) * (d < 0.12 ? 0.75 : 1), t, 0.03); nat.gain.setTargetAtTime(1.5 * Math.sqrt(1 - p), t, 0.03); }; regelAfstand(afstand()); return [b]; }));
  const monster = new Float32Array(512); loop($('p-mic'), () => { const aan = B.bezig && B.bezig.knop === $('hoor-afstand') && B.meter; $('p-mic').classList.toggle('klinkt', !!aan); if (!aan) { if (tril) { tril = 0; microfoon(); } return; } if (stil) return; B.meter.getFloatTimeDomainData(monster); let p = 0; for (const v of monster) p = Math.max(p, Math.abs(v)); tril = Math.sin(performance.now() / 45) * Math.min(1, p * 4); microfoon(); });
  kiesDeel(2); afstandTekst();

  /* ---- opnameniveau ---- */
  // de versterker telt zijn eigen ruis erbij; boven de 0 dB is er geen ruimte meer en worden de toppen afgekapt
  function opname() { const x = K.zin(2, 2), g = K.lin(+$('niveau').value), r = K.dobbel(4), y = new Float32Array(x.length); let over = 0; for (let i = 0; i < x.length; i++) { let v = x[i] * g + r() * 0.0022; if (Math.abs(v) > 1) { v = Math.sign(v); over++; } y[i] = v; } let top = 0; for (const v of y) top = Math.max(top, Math.abs(v)); return { y, top, over: over / x.length, terug: Math.min(60, 0.42 / top) }; }
  function niveau() { const { y, top, over } = opname(), { c, b, h } = doek($('p-niveau')), g = K.golf(y, Math.round(b / 2)), m = h / 2, H = h - 26, dB = +$('niveau').value; c.fillStyle = '#ffe3e0'; c.fillRect(0, 0, b, 13); c.fillRect(0, h - 13, b, 13); golf(c, g, 0, m, b, H, '#f4518a');
    c.fillStyle = ROOD; g.forEach((v, i) => { if (v >= 0.999) { c.fillRect(i * 2, 9, 3, 8); c.fillRect(i * 2, h - 17, 3, 8); } }); $('o-niveau').textContent = window.Teken.plus(dB) + ' dB';
    const p = K.db(top); $('niveau-tekst').textContent = over > 0.0002 ? `De toppen passen niet meer en worden afgekapt. Dat hoor je als gekraak, en het is niet te herstellen.` : p < -26 ? `Veilig, maar te zacht. Zet je dit later harder, dan komt de ruis van de apparatuur mee omhoog.` : p > -6 ? `Dit is krap: de hoogste piek zit nog maar ${getal(-p, 1)} decibel onder het maximum. Zingt iemand de volgende keer iets harder, dan wordt de golf afgekapt.` : `Goed: de hoogste piek zit ${getal(-p)} decibel onder het maximum. Er is ruimte voor een uithaal, en de ruis blijft ver weg.`; }
  $('niveau').addEventListener('input', niveau); teken(niveau);
  B.fragment($('hoor-niveau'), () => { const { y, terug } = opname(); return y.map(v => v * terug); }, true); $('niveau').addEventListener('change', () => { if (B.bezig && B.bezig.knop === $('hoor-niveau')) { B.stop(); $('hoor-niveau').click(); } });

  /* ---- je eigen spoor ---- */
  let rauw = null, bezig = false;
  const zeg = t => { $('eigen-tekst').textContent = t; };
  function tekenEigen() { const { c, b, h } = doek($('p-eigen')); if (!b) return; for (let i = 0; i <= 8; i++) { c.fillStyle = '#d5d6e6'; c.fillRect(b * i / 8, 0, 1.5, h); } const x = B.eigen; if (x) golf(c, K.golf(x, Math.round(b / 2)), 0, h / 2, b, h - 10, '#17b8a6', 0.4); else { c.fillStyle = INKT; c.fillText('Nog geen opname', 14, h / 2 + 5); } }
  function plaats() { if (!rauw) return; const s = Math.round($('schuif').value * K.SR / 1000), y = new Float32Array(K.LANG); let p = 0.001; for (const v of rauw) p = Math.max(p, Math.abs(v)); const g = Math.min(30, 0.35 / p); for (let i = 0; i < y.length; i++) y[i] = (rauw[i - s] || 0) * g; B.stuur.eigen(y); $('o-schuif').textContent = window.Teken.plus(+$('schuif').value) + ' ms'; tekenEigen(); }
  async function neemOp() {
    if (bezig) return; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { zeg('Deze browser geeft geen toegang tot een microfoon.'); return; } let stroom;
    try { stroom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch { zeg('Geen toegang tot de microfoon. Je kunt dit overslaan: de rest van de pagina werkt ook zonder.'); return; }
    bezig = true; $('neem-op').disabled = true; B.stop(); const c = await B.start(), y = new Float32Array(K.LANG), e = B.wat('geedit', 'balk').e; zeg('Even klaarzetten.');
    try {
      const k = {}; for (const n of ['drums', 'bas', 'gitaar', 'toetsen']) k[n] = await B.spoor(n, e); const band = new Float32Array(K.LANG); for (const n in k) K.erbij(band, k[n], 0, n === 'gitaar' || n === 'toetsen' ? 0.3 : 0.5);
      const mic = c.createMediaStreamSource(stroom), pr = c.createScriptProcessor(2048, 1, 1), dicht = c.createGain(), t0 = c.currentTime + 0.2, start = t0 + 4 * 0.6, tik = K.slag('hat'); dicht.gain.value = 0;
      pr.onaudioprocess = ev => { const x = ev.inputBuffer.getChannelData(0), a = Math.round((ev.playbackTime - 2 * 2048 / K.SR - start) * K.SR); for (let i = 0; i < x.length; i++) if (a + i >= 0 && a + i < y.length) y[a + i] = x[i]; }; mic.connect(pr); pr.connect(dicht).connect(c.destination);
      for (let i = 0; i < 4; i++) { const b = B.bron(c, tik); b.connect(B.uitgang); b.start(t0 + i * 0.6); } const lied = B.bron(c, band); lied.connect(B.uitgang); lied.start(start);
      const klok = setInterval(() => { const t = c.currentTime - start; zeg(t < 0 ? `Tel mee: ${Math.min(4, Math.floor((t + 2.4) / 0.6) + 1)}` : `Opname loopt: nog ${Math.max(0, Math.ceil(B.DUUR - t))} seconden.`); }, 100);
      await new Promise(r => { lied.onended = () => setTimeout(r, 150); }); clearInterval(klok); mic.disconnect(); pr.disconnect(); rauw = y; const traag = Math.round(-1000 * ((c.outputLatency || c.baseLatency || 0) + 0.02)); $('schuif').value = Math.max(-400, traag); $('eigen-na').hidden = false; plaats();
      let p = 0; for (const v of y) p = Math.max(p, Math.abs(v)); zeg(p < 0.004 ? 'Er kwam bijna geen geluid binnen. Staat de goede microfoon aan?' : 'Je spoor staat erin, en krijgt verderop een eigen strook op de mengtafel. Luister of het gelijk loopt, en verschuif het zo nodig.');
    } finally { stroom.getTracks().forEach(t => t.stop()); bezig = false; $('neem-op').disabled = false; }
  }
  $('neem-op').addEventListener('click', neemOp); $('schuif').addEventListener('input', rust(plaats, 120)); $('eigen-weg').addEventListener('click', () => { rauw = null; B.stuur.eigen(null); $('eigen-na').hidden = true; tekenEigen(); zeg('Je opname is gewist.'); }); teken(tekenEigen);
})();
