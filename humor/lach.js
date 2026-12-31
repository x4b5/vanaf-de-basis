/* Een lach bouwen: het lichaam in doorsnede en het geluid, met tempo en ademhaling als knoppen.
   Een mens lacht op één uitademing, in noten van ongeveer 75 ms die elke 210 ms beginnen (Provine). Een chimpansee hijgt: in en uit, zonder stem. */
(function () {
  'use strict';
  const { $, BLAUW, ROOD, GEEL, INKT, WIT, BLEEK, HUID, nl, f1, reeks, vak, rond, lijn, pad, tekst, zet, schuif, keuze } = T;
  const DEEL = { 1: ['Jukbeenspier', 'Trekt je mondhoeken omhoog. Die kun je ook met opzet aanspannen, op elke groepsfoto.'], 2: ['Kringspier van het oog', 'Knijpt je ogen klein en geeft de rimpels bij je slapen. Bij een lach uit beleefdheid blijft ze vaak stil.'], 3: ['Stembanden', 'Slaan bij elke ‘ha’ even aan en vallen dan weer stil. Een chimpansee gebruikt ze bij het lachen nauwelijks.'], 4: ['Tussenribspieren', 'Persen de borstkas in schokjes samen. Daarom kun je na een lachbui spierpijn hebben tussen je ribben.'], 5: ['Middenrif', 'De koepel onder je longen. Hij schuift bij elke schok omhoog en duwt lucht naar buiten.'], 6: ['Longen', 'Raken bij een lachbui verder leeg dan bij praten. Vandaar het happen naar lucht erna.'] };
  let deel = 5, stoot = 0, klok = null, ctx = null, bezig = 0;
  const tempo = schuif('tempo', n => nl(n / 1000, 2) + ' s', () => { teken(); zeg(); }), adem = keuze('adem', () => { teken(); zeg(); });

  const teken = zet('lachplaat', b => {
    const smal = b < 620, u = smal ? Math.min(1, (b - 20) / 330) : 1.12, ox = smal ? (b - 330 * u) / 2 : 40, oy = 12, p = (x, y) => [ox + x * u, oy + y * u]; let s = `<g transform="translate(${f1(ox)} ${oy}) scale(${u.toFixed(3)})" stroke-linecap="round" stroke-linejoin="round">`;
    const op = stoot * 13;
    // lijf en hoofd, van opzij, gezicht naar rechts
    s += pad('M62 430Q46 300 66 236Q80 196 122 188L126 148Q84 128 84 82Q84 20 148 18Q204 18 210 66L228 92Q230 100 216 102L214 112L196 118L212 138Q208 156 180 156L176 190Q232 200 246 262Q260 330 250 430Z', HUID);
    s += pad('M84 82Q84 18 148 16Q188 14 204 42Q170 40 158 56Q146 60 142 78Q130 66 122 84Q124 104 116 128Q86 116 84 82Z', '#7a4a23');
    s += pad('M212 111L188 116Q170 122 178 134Q192 142 211 139L196 124Z', '#7d1f33') + pad('M204 113L190 117L193 121L206 116Z', WIT);
    // luchtpijp
    s += pad('M180 128Q158 130 156 160L154 226', 'none', `stroke="${WIT}" stroke-width="17"`) + pad('M180 128Q158 130 156 160L154 226', 'none', 'stroke="#bcd6ff" stroke-width="11"');
    // longen, middenrif, ribben
    s += pad(`M150 224Q92 228 82 346Q114 ${330 - op} 154 ${326 - op}Q198 ${330 - op} 234 344Q226 230 158 224Z`, '#ffb3bd', `stroke="${INKT}" stroke-width="2"`);
    s += pad(`M74 356Q112 ${338 - op} 154 ${334 - op}Q200 ${338 - op} 242 354`, 'none', `stroke="${ROOD}" stroke-width="11"`);
    s += reeks(5, i => pad(`M${80 - i * 2 + stoot * 3} ${248 + i * 21}Q${98} ${238 + i * 21} 116 ${246 + i * 21}`, 'none', `stroke="${WIT}" stroke-width="8"`) + pad(`M${234 + i * 2 - stoot * 3} ${248 + i * 21}Q216 ${238 + i * 21} 200 ${246 + i * 21}`, 'none', `stroke="${WIT}" stroke-width="8"`)).join('');
    s += reeks(4, i => pad(`M${82 - i * 2 + stoot * 3} ${258 + i * 21}l30 -2`, 'none', 'stroke="#e08a3c" stroke-width="6"') + pad(`M${232 + i * 2 - stoot * 3} ${258 + i * 21}l-30 -2`, 'none', 'stroke="#e08a3c" stroke-width="6"')).join('');
    // spieren in het gezicht en de stembanden
    s += `<ellipse cx="186" cy="72" rx="19" ry="14" fill="none" stroke="#8c4fd1" stroke-width="7"/>` + pad('M178 72Q187 62 197 71', 'none', `stroke="${INKT}" stroke-width="4"`) + pad('M154 84L182 116', 'none', 'stroke="#1f9e78" stroke-width="10"') + pad('M147 178l7 5M165 178l-7 5', 'none', `stroke="${GEEL}" stroke-width="6"`) + pad('M147 178l7 5M165 178l-7 5', 'none', `stroke="${INKT}" stroke-width="1.500"`);
    // lucht
    const uit = adem.v === 'mens' || Math.round(bezig) % 2 === 0; if (stoot > 0.1) s += reeks(3, i => { const x = 226 + i * 18, y = 124; return uit ? pad(`M${x} ${y - 7}l8 7l-8 7`, 'none', `stroke="${BLAUW}" stroke-width="4.500"`) : pad(`M${x + 8} ${y - 7}l-8 7l8 7`, 'none', `stroke="${ROOD}" stroke-width="4.500"`); }).join('');
    s += '</g>';
    const PL = { 1: [168, 100], 2: [204, 66], 3: [156, 181], 4: [97, 279], 5: [186, 338 - op], 6: [176, 292] }, L = smal ? { 1: [128, 104], 2: [240, 50], 3: [226, 178], 4: [24, 279], 5: [292, 372], 6: [292, 290] } : { 1: [300, 126], 2: [300, 66], 3: [300, 186], 4: [300, 246], 5: [300, 366], 6: [300, 306] };
    Object.keys(DEEL).forEach(n => { const [x, y] = p(...L[n]); s += Helder.bordje({ x, y, n, naam: smal ? '' : DEEL[n][0], naar: p(...PL[n]), maat: 16, aan: +n === deel }); });
    // het geluid als rijtje noten
    const h = oy + 430 * u, gx = smal ? 16 : 40 + 330 * u + 190, gy = smal ? h + 40 : 90, gb = b - gx - 18, per = tempo.v / 1000, noten = Math.min(12, Math.floor(2 / per));
    s += tekst(gx, gy - 14, smal ? 'Twee seconden lach' : 'Twee seconden', { vet: true }) + vak(gx, gy, gb, 92, WIT, 8) + lijn(gx + 8, gy + 46, gx + gb - 8, gy + 46, BLEEK, 2);
    s += reeks(noten, i => { const x = gx + 8 + (gb - 16) * i * per / 2, w = Math.max(3, (gb - 16) * Math.min(0.075, per * 0.6) / 2), k = 36 * Math.pow(0.9, i); return vak(x, gy + 46 - k, w, 2 * k, adem.v === 'mens' ? GEEL : i % 2 ? '#f7a3ad' : '#a9c4ff', 3, `stroke="${INKT}" stroke-width="1.5"`); }).join('');
    s += tekst(gx, gy + 114, adem.v === 'mens' ? 'geel: een noot, met stem' : 'blauw: uit, roze: in', { maat: 14 });
    return { h: smal ? gy + 130 : h, s };
  });
  const zeg = () => { const t = tempo.v; $('lach-tekst').textContent = adem.v === 'aap' ? 'Hijgen, in en uit, zonder stem. Zo klinkt een gekietelde jonge chimpansee. Wie het niet weet, denkt eerder aan iemand die de trap op rent.' : t < 140 ? 'Te snel. Dit is een ratel of een geit.' : t <= 280 ? 'Rond 0,21 seconde klinkt het vanzelf als een lach. Zo snel volgen de noten elkaar bij de meeste mensen op.' : t <= 420 ? 'Dit begint op spot te lijken. Iemand meent het niet helemaal.' : 'Losse kreten. Zo lacht een schurk in een tekenfilm, of de Kerstman.'; };
  const wijs = n => { deel = +n; document.querySelectorAll('#lach-lijst button').forEach(k => k.setAttribute('aria-pressed', +k.dataset.cijfer === deel)); $('lach-deel').innerHTML = `<b>${DEEL[deel][0]}.</b> ${DEEL[deel][1]}`; teken(); };
  $('lach-lijst').innerHTML = Object.keys(DEEL).map(n => `<button type="button" data-cijfer="${n}" aria-pressed="false"><b>${n}</b>${DEEL[n][0]}</button>`).join('');
  $('lach-lijst').addEventListener('click', e => { const k = e.target.closest('[data-cijfer]'); if (k) wijs(k.dataset.cijfer); });
  $('lachplaat').addEventListener('click', e => { const k = e.target.closest('[data-cijfer]'); if (k) wijs(k.dataset.cijfer); });

  function speel() {
    const Klank = window.AudioContext || window.webkitAudioContext; if (!Klank) return;
    ctx = ctx || new Klank(); ctx.resume(); cancelAnimationFrame(klok);
    const per = tempo.v / 1000, n = Math.min(12, Math.max(3, Math.floor(2 / per))), t0 = ctx.currentTime + 0.06, mens = adem.v === 'mens', uit = ctx.createGain(); uit.gain.value = 0.5; uit.connect(ctx.destination);
    const ruis = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), r = ruis.getChannelData(0); for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
    for (let i = 0; i < n; i++) {
      const t = t0 + i * per, hard = Math.pow(0.9, i), duur = Math.min(mens ? 0.09 : 0.15, per * 0.7), env = ctx.createGain(); env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(hard * (mens ? 0.9 : 0.55), t + duur * 0.3); env.gain.exponentialRampToValueAtTime(0.001, t + duur * 1.5); env.connect(uit);
      const h = ctx.createBufferSource(), hf = ctx.createBiquadFilter(), hg = ctx.createGain(); h.buffer = ruis; hf.type = 'bandpass'; hf.frequency.value = mens ? 1500 : i % 2 ? 2300 : 1100; hf.Q.value = mens ? 0.8 : 1.6; hg.gain.value = mens ? 0.28 : 1; h.connect(hf); hf.connect(hg); hg.connect(env); h.start(t - 0.02 > 0 ? t - 0.02 : t, Math.random() * 0.5); h.stop(t + duur * 1.6);
      if (mens) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(265 * Math.pow(0.985, i), t); o.frequency.exponentialRampToValueAtTime(205 * Math.pow(0.985, i), t + duur * 1.5); [[780, 7, 1], [1250, 9, 0.7], [2700, 10, 0.25]].forEach(([f, q, g]) => { const bf = ctx.createBiquadFilter(), bg = ctx.createGain(); bf.type = 'bandpass'; bf.frequency.value = f; bf.Q.value = q; bg.gain.value = g * 1.6; o.connect(bf); bf.connect(bg); bg.connect(env); }); o.start(t); o.stop(t + duur * 1.6); }
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const loop = () => { const v = ctx.currentTime - t0, i = Math.floor(v / per); if (v > n * per) { stoot = 0; bezig = 0; teken(); return; } bezig = Math.max(0, i); stoot = v < 0 ? 0 : Math.max(0, 1 - (v - i * per) / Math.min(per, 0.2)); teken(); klok = requestAnimationFrame(loop); }; loop();
  }
  $('lach-speel').addEventListener('click', speel); zeg(); wijs(5);

  // na welke zinnen werd er gelachen?
  $('gezegd-na').hidden = true; const zk = [...document.querySelectorAll('[data-gezegd]')];
  zk.forEach(k => k.addEventListener('click', () => k.setAttribute('aria-pressed', k.getAttribute('aria-pressed') !== 'true')));
  $('gezegd-af').addEventListener('click', () => { const n = zk.filter(k => k.getAttribute('aria-pressed') === 'true').length; zk.forEach(k => k.setAttribute('aria-pressed', 'true')); $('gezegd-tekst').textContent = (n === 6 ? 'Alle zes, precies goed.' : `Je koos er ${n || 'geen'}. Het waren ze alle zes.`) + ' Gewone zinnen, uit het echte leven opgeschreven, en op elk ervan volgde gelach.'; $('gezegd-na').hidden = false; });
})();
