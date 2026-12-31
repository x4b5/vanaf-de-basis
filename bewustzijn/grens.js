/* Op de grens: een cijfer dat één beeldje te zien is, met een masker erachteraan. Opzet naar Del Cul, Baillet en Dehaene (2007). */
(function () {
  'use strict';
  const { $, INK, VOL, GRIJS, svg, zeg, lijn, stip, balk, kromme, opnieuw, getal, schud } = window.Teken, M = window.Model;
  const scherm = $('grens-scherm'), knoppen = [...document.querySelectorAll('.grens-keus button')], tekst = $('grens-tekst'), start = $('grens-start');
  const SOA = [17, 33, 50, 67, 83, 100], PER = 5; let uit = window.Bewaar.get('grens') || null, beeld = 16.7, rij = [], nr = 0, wacht = null, bezig = false;
  const ruim = () => { scherm.innerHTML = ''; }, zet = (t, x = 0, y = 0) => { const i = document.createElement('i'); i.textContent = t; i.style.marginLeft = x + 'px'; i.style.marginTop = y + 'px'; scherm.append(i); };
  const frame = () => new Promise(r => requestAnimationFrame(r));
  async function meetBeeld() { const t = []; let v = await frame(); for (let i = 0; i < 30; i++) { const n = await frame(); t.push(n - v); v = n; } return t.sort((a, b) => a - b)[15]; }
  const beelden = ms => Math.max(1, Math.round(ms / beeld));
  async function ronde() {
    const { soa, cijfer } = rij[nr]; tekst.textContent = `Ronde ${nr + 1} van ${rij.length}. Kijk naar het midden.`; knoppen.forEach(k => { k.disabled = true; });
    ruim(); zet('+'); await new Promise(r => setTimeout(r, 700)); ruim(); await new Promise(r => setTimeout(r, 300)); await frame();
    const kant = Math.random() < 0.5 ? -52 : 52, n = beelden(17), m = soa ? beelden(soa) : beelden(50);
    if (cijfer) zet(cijfer, 0, kant); for (let i = 0; i < n; i++) await frame();
    ruim(); for (let i = n; i < m; i++) await frame();
    // het masker staat om de plek van het cijfer heen, er niet overheen
    zet('E', -27, kant); zet('E', 27, kant); zet('M', 0, kant - 34); zet('M', 0, kant + 34); await new Promise(r => setTimeout(r, 250)); ruim();
    tekst.textContent = 'Was het cijfer kleiner of groter dan 5, en heb je het gezien? Niet gezien is ook een antwoord: gok dan.'; knoppen.forEach(k => { k.disabled = false; });
    return new Promise(r => { wacht = r; });
  }
  knoppen.forEach(k => k.addEventListener('click', () => { if (wacht) { const w = wacht; wacht = null; w({ gezien: k.dataset.gezien === '1', groot: k.dataset.groot === '1' }); } }));
  start.addEventListener('click', async () => {
    if (bezig) return; bezig = true; start.disabled = true; beeld = await meetBeeld();
    rij = schud([...SOA.flatMap(soa => Array.from({ length: PER }, () => ({ soa, cijfer: '1469'[Math.floor(Math.random() * 4)] }))), { soa: 0, cijfer: '' }, { soa: 0, cijfer: '' }, { soa: 0, cijfer: '' }]);
    const ant = []; for (nr = 0; nr < rij.length; nr++) { const a = await ronde(); ant.push({ ...rij[nr], ...a, goed: rij[nr].cijfer ? (Number(rij[nr].cijfer) > 5) === a.groot : null }); }
    const deel = (v, f) => v.length ? v.filter(f).length / v.length : 0, on = ant.filter(a => a.cijfer && !a.gezien);
    uit = { gezien: SOA.map(s => deel(ant.filter(a => a.soa === s), a => a.gezien)), goed: SOA.map(s => deel(ant.filter(a => a.soa === s), a => a.goed)), leeg: ant.filter(a => !a.cijfer && a.gezien).length, on: on.length, onGoed: on.filter(a => a.goed).length, beeld };
    window.Bewaar.zet('grens', uit); bezig = false; start.disabled = false; start.textContent = 'Doe het nog eens'; knoppen.forEach(k => { k.disabled = true; }); ruim(); toon(); graf();
  });
  function toon() {
    if (!uit) return; const h = M.helft(SOA, uit.gezien);
    tekst.textContent = (h ? `Vanaf ongeveer ${Math.round(h)} milliseconden zag jij het cijfer in meer dan de helft van de rondes. ` : uit.gezien[0] >= 0.5 ? 'Jij zag zelfs de kortste rondes. Je scherm houdt het cijfer waarschijnlijk iets langer vast dan de bedoeling is. ' : 'Bij geen enkele tijd zag jij het cijfer in minstens de helft van de rondes. Probeer het met minder licht op je scherm of van dichterbij. ') +
      (uit.on > 3 ? `Van de ${uit.on} cijfers die je niet zag, raadde je er ${uit.onGoed} goed. Blind gokken geeft gemiddeld ${getal(uit.on / 2, uit.on % 2 ? 1 : 0)}.` : '') + (uit.leeg ? ` In ${uit.leeg} van de 3 lege rondes zag je een cijfer dat er niet was.` : '');
  }
  function graf() {
    const el = $('p-grens'), h = 260, B = svg(el, h), l = 44, r = B - 16, o = 210, X = i => l + 14 + (r - l - 28) * i / 5, Y = p => o - p * 170;
    const pad = (v, k, streep) => lijn(kromme(v.map((p, i) => [X(i), Y(p)])), k, 4, streep ? 'stroke-dasharray="7 7"' : '');
    el.innerHTML = [0, .5, 1].map(p => lijn(`M${l} ${Y(p)}H${r}`, '#d9d4c4', 1.5) + zeg(p * 100 + '%', l - 8, Y(p) + 5, { anker: 'end', maat: 14 })).join('') + SOA.map((s, i) => zeg(s, X(i), o + 22, { anker: 'middle', maat: 14 })).join('') + zeg('milliseconden tot het masker', (l + r) / 2, o + 44, { anker: 'middle', maat: 14 }) +
      (uit ? pad(uit.goed, INK, true) + uit.goed.map((p, i) => stip(X(i), Y(p), 6, '#fff', INK, 2.5)).join('') + pad(uit.gezien, VOL) + uit.gezien.map((p, i) => stip(X(i), Y(p), 7, VOL)).join('') : zeg('Hier komt jouw grens te staan', (l + r) / 2, Y(.62), { anker: 'middle', maat: 16 }));
  }
  opnieuw(graf); toon();

  // verdieping: de ontsteking als rekenmodel
  const duur = $('ont-duur'), terug = $('ont-terug');
  opnieuw(ontst); [duur, terug].forEach(s => s.addEventListener('input', ontst));
  function ontst() {
    const d = +duur.value, w = +terug.value / 10, u = M.ontsteking(d, w), el = $('p-ont'), h = 270, B = svg(el, h), l = 40, r = B - 10, o = 220, X = t => l + (r - l) * t / 400, Y = p => 14 + (o - 14) * (1 - p);
    $('o-ont-duur').textContent = d + ' ms'; $('o-ont-terug').textContent = getal(w, 1);
    el.innerHTML = balk(X(0), 10, X(d) - X(0), o - 10, '#ffefc2') + zeg('prikkel', X(0) + 6, 28, { maat: 14 }) + lijn(`M${l} ${o}H${r}M${l} 10V${o}`, INK, 1.5) + lijn(kromme(u.spoor.map((p, t) => [X(t), Y(p)])), u.eind > .5 ? VOL : INK, 5, u.eind > .5 ? '' : 'stroke-dasharray="8 8"') + [0, 100, 200, 300, 400].map(t => zeg(t, X(t), o + 20, { anker: t === 400 ? 'end' : 'middle', maat: 14 })).join('') + zeg('milliseconden na het cijfer', (l + r) / 2, o + 42, { anker: 'middle', maat: 14 });
    const g = M.drempel(w);
    $('ont-tekst').textContent = (u.eind > .5 ? 'Ontstoken: de prikkel is allang weg, maar de cellen houden elkaar aan de praat.' : `Niet ontstoken: de activiteit piekt op ${Math.round(u.piek * 100)} procent en zakt terug.`) + (g < 200 ? ` Bij deze terugkoppeling ligt de drempel op ${g} milliseconden.` : ' Bij deze terugkoppeling is er helemaal geen drempel: langer kijken geeft alleen geleidelijk meer.');
  }
})();
