/* De hele geschiedenis: een overzicht waarin je alles achter elkaar kunt horen, en daaronder negen tijdvakken met elk hun instrumenten.
   De gegevens staan in tijdperken.js, de tekeningen in tijdplaten.js, de foto's in fotos.js. */
(function () {
  'use strict';
  const S = window.Speler, { $, INKT, KLEUR, stil, doek, lijn, tekst, hertz } = window.Teken, T = window.TIJDPERKEN, FOTO = window.FOTOS || {};
  const VLAK = 'https://creativecommons.org/', LIC = { pd: ['publiek domein', ''], by2: ['CC BY 2.0', VLAK + 'licenses/by/2.0/deed.nl'], bysa2: ['CC BY-SA 2.0', VLAK + 'licenses/by-sa/2.0/deed.nl'], by25: ['CC BY 2.5', VLAK + 'licenses/by/2.5/deed.nl'], bysa25: ['CC BY-SA 2.5', VLAK + 'licenses/by-sa/2.5/deed.nl'], by3: ['CC BY 3.0', VLAK + 'licenses/by/3.0/deed.nl'], bysa3: ['CC BY-SA 3.0', VLAK + 'licenses/by-sa/3.0/deed.nl'], by4: ['CC BY 4.0', VLAK + 'licenses/by/4.0/deed.nl'], bysa4: ['CC BY-SA 4.0', VLAK + 'licenses/by-sa/4.0/deed.nl'], cc0: ['CC0', VLAK + 'publicdomain/zero/1.0/deed.nl'] };
  const TECH = { w: ['Draaiende wielen en vonken', '#8d949f', 1874, 1975], b: ['Elektronenbuizen (tubes)', KLEUR.osc, 1915, 1963], t: ['Band (tape)', '#a8672f', 1948, 1986], a: ['Analoge schakelingen (analog)', KLEUR.verloop, 1960, 2026], d: ['Digitale chips (digital)', KLEUR.filter, 1977, 2026], s: ['Computerprogramma’s (software)', KLEUR.versterker, 1957, 2026] };
  const LEEG = Array.from({ length: 16 }, () => ({ n: 33, aan: false, acc: false, glij: false })), alles = T.flatMap(t => t.stappen.map(s => ({ ...s, vak: t }))), wis = x => x.replace(/<[^>]+>/g, '');

  /* laat een instrument klinken zolang de proef loopt */
  const klink = s => { const naam = `${s.naam}, ${s.jaar}`; if (s.trom) { S.stuur('riff', null); S.even({}, naam); S.acidAan({ stappen: LEEG, echo: 0, ...s.trom }); } else { S.stuur('acid', { aan: false }); S.even(s.k, naam); S.riff(s.r); } };

  /* negen tijdvakken */
  $('tijdvakken').innerHTML = T.map((t, v) => { const [kop, svg, namen] = window.TIJDPLATEN[t.id]; return `<section class="vak" id="tijd-${t.id}" aria-labelledby="kop-${t.id}">
    <h3 id="kop-${t.id}"><span>${t.van} tot ${t.tot}</span>${t.titel}</h3>
    <div class="vak-in"><p>${t.intro}</p><figure class="tijdplaat"><figcaption>${kop}</figcaption><div class="namen">${namen.map((n, i) => `<span><b>${i + 1}</b>${n}</span>`).join('')}</div><svg viewBox="0 0 640 230" role="img" aria-label="${kop}: ${namen.join(', ')}.">${svg}</svg></figure></div>
    <div class="jaren" role="group" aria-label="Instrumenten van ${t.van} tot ${t.tot}">${t.stappen.map((s, i) => `<button type="button" data-i="${i}" style="--k:${TECH[s.t][1]}"><b>${s.jaar}</b>${s.naam.replace('harm', '&shy;harm')}</button>`).join('')}</div>
    <div class="tijdvak vast"><div><h4></h4><p class="maker"></p><p class="probleem"><b>Het probleem</b><span></span></p><p class="verhaal"></p><div class="rij"><button type="button" class="hoor">Luister</button><a class="knop" href="#acid" hidden>Naar het hoofdstuk over acid</a><button type="button" class="zet">Speel deze klank zelf op het klavier</button></div><p class="bij"></p></div><figure class="foto"></figure></div>
    ${t.id === 'buizen' ? $('theremin-sjabloon').innerHTML : ''}
    <p class="slot">${t.slot}</p></section>`; }).join('');
  const toon = T.map((t, v) => {
    const el = $('tijd-' + t.id), p = el.querySelector('.tijdvak'), q = s => p.querySelector(s), knoppen = [...el.querySelectorAll('.jaren button')], hoor = q('.hoor'); let nu = 0;
    function laat(i) {
      nu = i; const s = t.stappen[i], f = FOTO[s.id]; knoppen.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); q('h4').textContent = `${s.naam}, ${s.jaar}`; q('.maker').textContent = s.door; q('.probleem span').textContent = s.probleem; q('.verhaal').innerHTML = s.tekst; q('.bij').textContent = s.noot || (s.trom ? 'Je hoort de nagemaakte drums van deze pagina. Ze lijken maar een beetje op het origineel.' : ''); q('.knop').hidden = !s.acid; q('.zet').hidden = !s.k; q('.foto').hidden = !f; p.classList.toggle('zonder', !f);
      if (f) { const [l, u] = LIC[f.lic]; q('.foto').innerHTML = `<img src="foto/${s.id}.jpg" width="${f.b}" height="${f.h}" alt="${f.alt}" loading="lazy"><figcaption>${f.bij} Foto: <a href="${f.bron}" target="_blank" rel="noopener">${f.maker}</a>, ${u ? `<a href="${u}" target="_blank" rel="noopener">${l}</a>` : l}, ${f.snede ? 'bijgesneden en ' : ''}verkleind.</figcaption>`; }
    }
    const speelt = S.hoor(hoor, () => klink(t.stappen[nu])); el.querySelector('.jaren').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; laat(+b.dataset.i); if (speelt()) klink(t.stappen[nu]); });
    q('.zet').addEventListener('click', () => { if (S.bezig) S.stop(); const s = t.stappen[nu]; S.klank(s.k, `${s.naam}, ${s.jaar}`); q('.bij').textContent = 'Klaar. Speel verder op het klavier onderaan, en kijk bij de vijf onderdelen hoe de klank is ingesteld.'; }); laat(0); return laat;
  });

  /* het overzicht: elke techniek een balk, elk instrument een stip */
  const el = $('p-eeuw'), J0 = 1870, J1 = 2030; let wijs = -1, plek = [];
  function eeuw() {
    const { c, b, h } = doek(el); if (!b) return; const smal = b < 620, X = j => 10 + (j - J0) / (J1 - J0) * (b - 20), rijen = Object.keys(TECH), H = (h - 34) / rijen.length; c.fillStyle = '#fff'; c.fillRect(0, 0, b, h); plek = [];
    for (let j = 1880; j <= 2020; j += smal ? 40 : 20) { lijn(c, [[X(j), 0], [X(j), h - 28]], '#e4e6ea', 2); tekst(c, String(j), X(j), h - 9, '#55555f', 'center'); }
    rijen.forEach((k, r) => { const [naam, kleur, a, z] = TECH[k], y = r * H + 8; tekst(c, naam, 10, y + 13, INKT, 'left', true); c.fillStyle = kleur; c.globalAlpha = 0.28; c.fillRect(X(a), y + 21, X(z) - X(a), H - 30); c.globalAlpha = 1; const per = {}; alles.forEach((s, i) => { if (s.t !== k) return; const vak = Math.floor(s.jaar / (smal ? 4 : 2)), n = per[vak] = (per[vak] ?? -1) + 1, x = X(s.jaar), yy = y + 21 + (H - 30) * [0.5, 0.18, 0.82][n % 3]; plek[i] = [x, yy]; c.fillStyle = i === wijs ? KLEUR.stap : kleur; c.strokeStyle = INKT; c.lineWidth = i === wijs ? 3 : 1.5; c.beginPath(); c.arc(x, yy, i === wijs ? 9 : smal ? 4 : 5.5, 0, 7); c.fill(); c.stroke(); }); });
    if (wijs >= 0) { const [x, y] = plek[wijs]; lijn(c, [[x, y + 10], [x, h - 28]], INKT, 2); }
  }
  const zeg = i => { wijs = i; const s = alles[i]; $('eeuw-tekst').innerHTML = `<b>${s.jaar}. ${s.naam}.</b> Het probleem: ${s.probleem} <a href="#tijd-${s.vak.id}" data-naar="${i}">Lees verder</a>`; eeuw(); };
  let klok = 0, vol = 0; const TEL = 3400;
  S.hoor('hoor-eeuw', () => { let i = vol; const stap = () => { if (i >= alles.length) { vol = 0; S.stop(); return; } vol = i; zeg(i); klink(alles[i]); i++; klok = setTimeout(stap, TEL); }; stap(); }, () => { clearTimeout(klok); $('hoor-eeuw').textContent = vol ? 'Ga verder' : 'Hoor de hele geschiedenis'; });
  const raak = e => { const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let beste = -1, d = 26; plek.forEach(([a, b], i) => { const q = Math.hypot(a - x, b - y); if (q < d) { d = q; beste = i; } }); return beste; };
  el.addEventListener('click', e => { const i = raak(e); if (i < 0) return; vol = i; zeg(i); if (S.bezig && S.bezig.knop.id === 'hoor-eeuw') $('hoor-eeuw').click(); $('hoor-eeuw').click(); });
  el.addEventListener('pointermove', e => { el.style.cursor = raak(e) < 0 ? '' : 'pointer'; });
  $('eeuw-tekst').addEventListener('click', e => { const a = e.target.closest('[data-naar]'); if (!a) return; const s = alles[+a.dataset.naar], v = T.indexOf(s.vak); toon[v](s.vak.stappen.findIndex(x => x.id === s.id)); });
  $('vakken-lijst').innerHTML = T.map(t => `<a href="#tijd-${t.id}"><b>${t.van}</b>${t.kort}</a>`).join('');
  addEventListener('resize', eeuw); eeuw();

  /* zelf theremin spelen: opzij is de toonhoogte, omhoog het volume */
  const th = $('p-theremin'), F0 = 130, F1 = 1050, hand = { x: 0.45, y: 0.6 }; let aan = false;
  const tekenTh = () => { const { c, b, h } = doek(th); if (!b) return; c.fillStyle = '#fff3c4'; c.fillRect(0, 0, b, h); [48, 60, 72, 84].forEach((n, i) => { const x = Math.log(440 * 2 ** ((n - 69) / 12) / F0) / Math.log(F1 / F0) * b; if (x < 4 || x > b - 30) return; lijn(c, [[x, 0], [x, h - 26]], '#e0cf8a', 2); tekst(c, 'C' + (n / 12 - 1), x, h - 9, '#55555f', 'center'); }); const x = hand.x * b, y = (1 - hand.y) * (h - 30) + 4; for (let i = 0; i < 5; i++) { c.strokeStyle = KLEUR.osc; c.globalAlpha = aan ? (0.9 - i * 0.16) * hand.y : 0.12; c.lineWidth = 4; c.beginPath(); c.arc(b - 14, h - 30, (b - 14 - x) * (i + 1) / 5, Math.PI, Math.PI * 1.5); c.stroke(); } c.globalAlpha = 1; lijn(c, [[b - 14, h - 28], [b - 14, 16]], INKT, 6); c.fillStyle = aan ? KLEUR.stap : '#fff'; c.strokeStyle = INKT; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.stroke(); tekst(c, 'hard', 8, 20); tekst(c, 'zacht', 8, h - 38); $('theremin-tekst').textContent = aan ? `${hertz(F0 * (F1 / F0) ** hand.x)}. ${hand.y < 0.15 ? 'Bijna stil.' : 'Beweeg een klein beetje heen en weer. De toon gaat dan licht trillen, en dat heet vibrato.'}` : 'Druk in het vak en beweeg. Rechts staat de antenne.'; };
  const stem = () => { S.stuur('toon', F0 * (F1 / F0) ** hand.x); S.stuur('zet', { sterk: 0.02 + hand.y * 1.5 }); tekenTh(); };
  const begin = async () => { if (aan) return; aan = true; if (S.bezig) S.stop(); await S.start(); if (!aan) return; S.even({ golf: 'tabel', tab: { b: [1, 0.22, 0.08], a: [] }, mono: true, glij: 0.07, a: 0.05, d: 0.1, s: 1, r: 0.15, echo: 0.12, sterk: 0.02 + hand.y * 1.5 }, 'Theremin'); S.stuur('aan', 60, 0.8); stem(); }, eind = () => { if (!aan) return; aan = false; S.stop(); tekenTh(); };
  const lees = e => { const r = th.getBoundingClientRect(), k = v => Math.max(0, Math.min(1, v)); hand.x = k((e.clientX - r.left) / r.width); hand.y = k(1 - (e.clientY - r.top - 4) / (r.height - 34)); };
  th.addEventListener('pointerdown', e => { e.preventDefault(); th.focus({ preventScroll: true }); th.setPointerCapture(e.pointerId); lees(e); begin(); }); th.addEventListener('pointermove', e => { if (aan) { lees(e); stem(); } }); ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(s => th.addEventListener(s, eind));
  th.addEventListener('keydown', e => { const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] }[e.key]; if (d) { e.preventDefault(); hand.x = Math.max(0, Math.min(1, hand.x + d[0])); hand.y = Math.max(0, Math.min(1, hand.y + d[1])); if (aan) stem(); else begin(); } else if (e.key === ' ' && !e.repeat) { e.preventDefault(); aan ? eind() : begin(); } });
  addEventListener('resize', tekenTh); tekenTh();
})();
