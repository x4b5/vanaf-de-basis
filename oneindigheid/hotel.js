/* Het hotel: de gang bovenaan, zelf gasten verplaatsen, en een opdracht voor iedereen tegelijk. */
(function () {
  'use strict';
  const { K, $, rustig, f1, getal, pad, streep, vak, tekst, doek, boog, kamer, gast, keuze, tik, opnieuw, korrel, knip, vel, waaier } = window.T, M = window.Model;

  /* ---- de gang: elke deur is een vast deel smaller dan de vorige, dus het hele hotel past in beeld ---- */
  let erbij = 0, bezig = 0;
  function gang(t = 0) {
    const el = $('gang'), smal = el.clientWidth < 600, h = smal ? 230 : 330, w = doek(el, h), q = smal ? 0.8 : 0.86, L = w - 12, y0 = h - 46;
    const X = n => 6 + L * (1 - Math.pow(q, n)), B = n => L * Math.pow(q, n) * (1 - q), hoog = b => Math.min(h - 100, b * 1.75);
    const m = smal ? 15 : 17, lob = (y, r) => `M0 0H${w}V${y}` + Array.from({ length: Math.ceil(w / (2 * r)) }, () => `a${r} ${r} 0 0 1 ${-2 * r} 0`).join('') + 'V0Z';
    /* achterwand als waaier naar het verdwijnpunt, bovenin een rand van schulpen, onderin een loper in drie lagen */
    let s = waaier(w, y0, w * 1.3, Math.PI, Math.PI * 1.5, smal ? 22 : 34, '#e4f6f3', '#cbebe6') + knip(lob(m, m * 0.62), K.goud) + knip(lob(m * 0.62, m * 0.62), '#5fbab4') + knip(lob(m * 0.22, m * 0.62), K.deur);
    s += vel(0, y0, w, h - y0 + 8, '#8e1436') + vel(0, y0 + 9, w, h, K.goud, 0.6) + vel(0, y0 + 13, w, h, K.rood, 0.6);
    for (let i = 0; i < 46; i++) { const b = B(i), x = X(i) + b * 0.1, d = b * 0.8, dh = hoog(b); s += kamer(x, y0, d, dh); if (b > 26) s += tekst(x + d / 2, y0 - dh - b * 0.1, i + 1, { maat: Math.min(26, b * 0.2), vet: 600 }); }
    for (let i = 0; i < 45; i++) { const p = i + t, a = Math.floor(p), r = p - a, m = n => X(n) + B(n) / 2, x = m(a) * (1 - r) + m(a + 1) * r, b = B(a) * (1 - r) + B(a + 1) * r; const nr = i + 1 - erbij; s += gast(x, y0, hoog(b) * 0.72, nr > 0 ? K.rood : K.goud, nr > 0 ? nr : 'nieuw'); }
    if (t > 0) { const b = B(0); s += gast(-b * 0.4 + (X(0) + b / 2 + b * 0.4) * t, y0, hoog(b) * 0.72, K.goud, 'nieuw'); }
    el.innerHTML = s + korrel(w, h);
  }
  opnieuw(() => gang());
  const zin = () => { $('gang-tekst').textContent = erbij ? `Vol is het nog steeds. ${erbij === 1 ? 'Er is één gast bijgekomen' : `Er zijn ${erbij} gasten bijgekomen`} en niemand is weggestuurd. Elke gast schoof een kamer op, en zo kwam kamer 1 vrij.` : 'Elke kamer is bezet. Bij de balie staat iemand die een kamer zoekt.'; };
  $('gang-knop').addEventListener('click', () => {
    if (bezig) return; if (rustig) { erbij++; gang(); zin(); return; }
    const t0 = performance.now(); const stap = t => { const u = Math.min(1, Math.max(0, (t - t0) / 900)), e = u * u * (3 - 2 * u); if (u < 1) { gang(e); bezig = requestAnimationFrame(stap); } else { erbij++; bezig = 0; gang(); zin(); } }; bezig = requestAnimationFrame(stap);
  });
  zin();

  /* ---- zelf verplaatsen: wie je ergens neerzet, jaagt een ander de gang op ---- */
  const N = 8; let kamers, hand, stappen, klaar;
  const opzet = () => { kamers = Array.from({ length: N }, (_, i) => i + 1); hand = 'nieuw'; stappen = 0; klaar = false; };
  function zelf() {
    const el = $('p-zelf'), smal = el.clientWidth < 620, per = smal ? 4 : 8, w0 = el.clientWidth, b = (w0 - 10) / (per + (smal ? 0 : 0.7)), dh = Math.min(150, b * 1.55), rh = dh + 44, rijen = N / per, h = rijen * rh + 132, w = doek(el, h);
    let s = '';
    kamers.forEach((g, i) => { const x = 5 + (i % per) * b, y = 28 + dh + Math.floor(i / per) * rh; s += `<g class="tik" data-kamer="${i}" tabindex="0" role="button" aria-label="Kamer ${i + 1}, ${g ? `gast ${g}` : 'leeg'}">` + vak(x, y - dh - 26, b, dh + 28, 'transparent') + kamer(x + b * 0.08, y, b * 0.84, dh, !g) + tekst(x + b / 2, y - dh - 8, i + 1, { vet: 600, maat: 17 }) + (g ? gast(x + b / 2, y - 2, dh * 0.72, g === 'nieuw' ? K.goud : K.rood, g) : '') + '</g>'; });
    if (!smal) s += tekst(5 + per * b + b * 0.32, 28 + dh * 0.6, '…', { maat: 40, vet: 600 });
    const y = h - 6; s += vel(0, y - 92, w, 98, '#ffc4cc', 0.8) + vel(0, y - 2, w, 8, K.rood, 0.4) + (klaar ? tekst(w / 2, y - 38, 'De gang is leeg.', { vet: 600, maat: 18 }) : gast(48, y - 4, 82, hand === 'nieuw' ? K.goud : K.rood, hand) + tekst(92, y - 46, hand === 'nieuw' ? 'De nieuwe gast staat op de gang.' : `Gast ${hand} staat op de gang.`, { aan: 'start', vet: 600, maat: smal ? 16 : 18 }) + tekst(92, y - 22, 'Kies een kamer.', { aan: 'start' }));
    el.innerHTML = s + korrel(w, h);
    $('zelf-tekst').textContent = klaar ? 'Iedereen deed één stap, op hetzelfde moment. Gast 1 zit in 2, gast 8 zit in 9, gast een miljoen zit in een miljoen en één. Er is geen laatste gast die buiten de boot valt, want er is geen laatste kamer.'
      : stappen === 0 ? 'Zet de nieuwe gast in een kamer. Wie daar zat, komt op de gang te staan en moet ook weer ergens heen.'
      : stappen < 4 ? `${stappen} ${stappen === 1 ? 'verhuizing' : 'verhuizingen'}, en nog altijd staat er iemand op de gang.`
      : `${stappen} verhuizingen, en er staat nog steeds iemand op de gang. Eén voor één komt het nooit af. Maar je mag ook iets omroepen dat iedereen tegelijk doet.`;
  }
  tik($('p-zelf'), 'kamer', i => { if (klaar) return; const g = kamers[i]; kamers[i] = hand; hand = g; stappen++; zelf(); });
  $('zelf-omroep').addEventListener('click', () => { opzet(); kamers = ['nieuw', 1, 2, 3, 4, 5, 6, 7]; klaar = true; zelf(); });
  $('zelf-weer').addEventListener('click', () => { opzet(); zelf(); });
  opzet(); opnieuw(zelf);

  /* ---- de omroep: kamernummer keer iets, plus iets ---- */
  const WIE = { een: { n: 1, naam: 'Eén gast' }, zeven: { n: 7, naam: 'Zeven gasten' }, bus: { n: Infinity, naam: 'Een bus zonder einde' }, drie: { n: Infinity, naam: 'Drie bussen zonder einde' } };
  let wie = 'een', stand = null;   // stand: null is voor de verhuizing, anders { keer, plus }
  const KM = 24;
  const naamNieuw = i => wie === 'drie' ? 'abc'[i % 3] + (Math.floor(i / 3) + 1) : wie === 'een' ? 'n' : 'n' + (i + 1);
  function omroep() {
    const el = $('p-omroep'), smal = el.clientWidth < 620, per = smal ? 6 : 12, w0 = el.clientWidth, b = (w0 - 4) / per, dh = Math.min(104, b * 1.5), rh = dh + 34, h = KM / per * rh + 6; const br = doek(el, h);
    const X = k => 2 + ((k - 1) % per) * b + b / 2, Y = k => 24 + dh + Math.floor((k - 1) / per) * rh; let s = '';
    const leeg = stand ? M.vrijeKamers(KM, stand.keer, stand.plus) : [], zit = {};
    if (stand) { for (let g = 1; g <= KM; g++) zit[M.verhuis(g, stand.keer, stand.plus)] = [g, K.rood]; leeg.forEach((k, i) => { if (i < WIE[wie].n) zit[k] = [naamNieuw(i), K.goud]; }); } else for (let g = 1; g <= KM; g++) zit[g] = [g, K.rood];
    for (let k = 1; k <= KM; k++) { const van = zit[k], oud = stand && van && van[1] === K.rood ? van[0] : 0; s += kamer(X(k) - b * 0.42, Y(k), b * 0.84, dh, !van) + tekst(X(k), Y(k) - dh - 6, k, { maat: 14.5, vet: 600 }); if (van) { const dx = oud ? X(oud) - X(k) : 0, dy = oud ? Y(oud) - Y(k) : stand ? 30 : 0; s += `<g class="${stand ? 'komt' : ''}" style="--dx:${f1(dx)}px;--dy:${f1(dy)}px${stand && !oud ? ';--wacht:.5s;--van:0' : ''}">${gast(X(k), Y(k) - 2, dh * 0.72, van[1], van[0])}</g>`; } }
    el.innerHTML = s + korrel(br, h);
  }
  function zeg() {
    const keer = +$('keer').value, plus = +$('plus').value, n = WIE[wie].n, v = M.hoeveelVrij(keer, plus);
    $('o-keer').textContent = keer === 1 ? 'keer 1, blijft gelijk' : `keer ${keer}`; $('o-plus').textContent = `plus ${plus}`;
    $('omroep-zin').textContent = keer === 1 && plus === 0 ? '‘Blijf zitten waar u zit.’' : keer === 1 ? `‘Tel ${plus} op bij uw kamernummer en ga daarheen.’` : `‘Neem uw kamernummer ${keer} keer${plus ? `, tel er ${plus} bij op` : ''} en ga daarheen.’`;
    const vb = `Gast 10 zit nu in kamer ${M.verhuis(10, keer, plus)}.`; let t;
    if (!stand) t = `Buiten: ${WIE[wie].naam.toLowerCase()}. Bedenk een opdracht waardoor er genoeg kamers vrijkomen, en roep hem om.`;
    else if (v === 0) t = 'Niemand verhuist, dus er komt niets vrij. De nieuwkomers staan nog buiten.';
    else if (v < n) t = n === Infinity ? `${vb} Er ${plus === 1 ? 'kwam één kamer' : `kwamen ${plus} kamers`} vrij. Buiten staan er nog steeds oneindig veel. Hoeveel je ook optelt, zo krijg je ${wie === 'drie' ? 'de bussen' : 'de bus'} nooit leeg.` : `${vb} Er ${v === 1 ? 'kwam één kamer' : `kwamen ${v} kamers`} vrij, en dat is te weinig: nog ${n - v} te gaan.`;
    else if (n === Infinity) t = `${vb} Er kwamen oneindig veel kamers vrij. ${wie === 'drie' ? 'De drie bussen lopen om en om binnen' : 'De hele bus is binnen'}, en het hotel is weer precies vol.`;
    else if (v === n) t = `${vb} Iedereen is binnen, en het hotel is weer precies vol.`;
    else t = v === Infinity ? `${vb} Iedereen is binnen. Wel staan er nu oneindig veel kamers leeg, terwijl er niemand vertrok.` : `${vb} Iedereen is binnen. Er ${v - n === 1 ? 'blijft één kamer' : `blijven ${v - n} kamers`} leeg, terwijl het hotel net nog vol was.`;
    $('omroep-tekst').textContent = t;
  }
  ['keer', 'plus'].forEach(i => $(i).addEventListener('input', () => { if (stand) { stand = null; omroep(); } zeg(); }));
  $('roep').addEventListener('click', () => { stand = { keer: +$('keer').value, plus: +$('plus').value }; omroep(); zeg(); });
  keuze($('wie'), Object.fromEntries(Object.entries(WIE).map(([k, v]) => [k, v.naam])), 'een', k => { wie = k; stand = null; omroep(); zeg(); });
  addEventListener('resize', omroep);
})();
