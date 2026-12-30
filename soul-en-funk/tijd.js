/* De hele geschiedenis: een lap stof waarin elk moment één streep breed is, en per tijdvak een rij momenten met een paneel.
   De gegevens staan in tijdperken.js, de foto's in fotos.js. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, INKT, KLEUR, NAAM, doek, lijn, vlak, tekst, licht, klem } = window.Teken, T = window.TIJDPERKEN, FOTO = window.FOTOS || {}, CC = 'https://creativecommons.org/';
  const LIC = { pd: ['publiek domein', ''], nkc: ['geen bekende rechten', ''], by2: ['CC BY 2.0', 'licenses/by/2.0'], bysa2: ['CC BY-SA 2.0', 'licenses/by-sa/2.0'], bysa2fr: ['CC BY-SA 2.0 FR', 'licenses/by-sa/2.0/fr'], by3: ['CC BY 3.0', 'licenses/by/3.0'], bysa3: ['CC BY-SA 3.0', 'licenses/by-sa/3.0'], bysa3nl: ['CC BY-SA 3.0 NL', 'licenses/by-sa/3.0/nl'], by4: ['CC BY 4.0', 'licenses/by/4.0'], bysa4: ['CC BY-SA 4.0', 'licenses/by-sa/4.0'], cc0: ['CC0', 'publicdomain/zero/1.0'] };
  const wanneer = s => s.label || String(s.jaar), alles = T.flatMap((t, v) => t.stappen.map((s, i) => ({ ...s, v, i })));
  const fotoHtml = (k, f) => { const [l, u] = LIC[f.lic]; return `<img src="foto/${k}.jpg" width="${f.b}" height="${f.h}" alt="${f.alt}" loading="lazy"><figcaption>${f.bij} Foto: <a href="${f.bron}" target="_blank" rel="noopener">${f.maker}</a>, ${u ? `<a href="${CC}${u}/deed.nl" target="_blank" rel="noopener">${l}</a>` : l}, ${f.snede ? 'bijgesneden en ' : ''}verkleind.</figcaption>`; };
  document.querySelectorAll('[data-foto]').forEach(e => { const f = FOTO[e.dataset.foto]; if (f) e.innerHTML = fotoHtml(e.dataset.foto, f); else { const p = e.parentNode; e.remove(); if (p.classList.contains('met-foto')) p.classList.add('zonder'); } });

  const toon = T.map(t => {
    const el = $('vak-' + t.id);
    el.innerHTML = `<h2><span>${t.van}</span>${t.titel}</h2><p>${t.intro}</p>
    <div class="jaren" role="group" aria-label="Momenten, ${t.van}">${t.stappen.map((s, i) => `<button type="button" data-i="${i}"><b class="${s.label ? 'lang' : ''}">${wanneer(s)}</b>${s.naam}</button>`).join('')}</div>
    <p class="kijkwijzer">${el.dataset.kijkwijzer}</p><div class="tijdvak vast"><div class="woord"><h3></h3><p class="maker"></p><p class="verhaal"></p></div><figure class="foto"></figure><div class="hoorvak"><div class="rij"><button type="button" class="hoor">Luister</button><p class="bij"></p></div><div class="w"></div></div></div>
    <p class="slot">${t.slot}</p>`;
    const p = el.querySelector('.tijdvak'), q = s => p.querySelector(s), knoppen = [...el.querySelectorAll('.jaren button')]; let nu = 0;
    const uit = new Set(), vak = S.vak(q('.w'), { groove: () => t.stappen[nu].g, naam: () => `${t.stappen[nu].naam}, ${t.stappen[nu].jaar}`, knop: q('.hoor'), uit });
    function laat(i) { nu = i; uit.clear(); const s = t.stappen[i], f = FOTO[s.id]; knoppen.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); q('h3').textContent = s.naam; q('.maker').textContent = `${wanneer(s)}. ${s.door}`; q('.verhaal').innerHTML = s.tekst; q('.foto').hidden = !f; q('.foto').innerHTML = f ? fotoHtml(s.id, f) : ''; p.classList.toggle('zonder', !f); q('.bij').textContent = s.hoor || ''; if (vak.aan()) S.nieuw(); vak.bij(vak.aan() ? 0 : undefined); }
    el.querySelector('.jaren').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) laat(+b.dataset.i); }); laat(0); return laat;
  });
  $('vakken-lijst').innerHTML = T.map(t => `<a href="#vak-${t.id}"><b>${(/\d{4}/.exec(t.van) || [''])[0]}</b>${t.kort}</a>`).join('');

  /* de lap: opzij alle momenten op volgorde, omlaag de zes spelers. Hoe voller de kleur, hoe meer aanslagen per maat. */
  const cv = $('p-lap'), R = K.SPELERS, dicht = alles.map(s => { const L = K.lees(s.g); return R.map(r => L.stem[r].length / L.m / L.spb * 16); }), top = R.map((_, i) => Math.max(...dicht.map(d => d[i]))); let wijs = -1;
  const maat = b => { const l = b < 620 ? 0 : 92; return { l, w: (b - l) / alles.length }; };
  function lap() {
    const { c, b, h } = doek(cv); if (!b) return; const { l, w } = maat(b), smal = !l, H = h - 58, rh = H / 6; vlak(c, 0, 0, b, h, '#fff', 4);
    R.forEach((r, i) => { const y = 24 + rh * i; if (!smal) tekst(c, NAAM[r], 12, y + rh / 2 + 5, INKT, 'left', true, 15); dicht.forEach((d, n) => { const p = d[i] / top[i], x = l + n * w; if (!d[i]) { c.fillStyle = '#ece5f2'; c.fillRect(x, y + rh / 2 - 1, w + .5, 2); return; } const q = .3 + .7 * Math.sqrt(p), k = rh * (.4 + .5 * Math.sqrt(p)); c.fillStyle = licht(KLEUR[r], q); c.fillRect(x + .4, y + (rh - k) / 2, Math.max(1.6, w - (smal ? .7 : 1.6)), k); }); });
    let n = 0; T.forEach((t, v) => { const x = l + n * w; if (v) lijn(c, [[x, 6], [x, h - 26]], INKT, 1.5); const j = (/\d{4}/.exec(t.van) || [''])[0]; if (!smal || v % 2 === 0) tekst(c, j, x + (v ? 0 : 1), h - 8, '#65557a', v ? 'center' : 'left', false, 14); n += t.stappen.length; });
    if (wijs >= 0) { const x = l + (wijs + .5) * w; c.strokeStyle = INKT; c.lineWidth = 3; c.strokeRect(x - Math.max(w, 6) / 2 - 1.5, 14, Math.max(w, 6) + 3, H + 14); c.fillStyle = '#ffc83d'; c.beginPath(); c.moveTo(x - 9, 0); c.lineTo(x + 9, 0); c.lineTo(x, 13); c.fill(); c.stroke(); }
  }
  const zeg = i => { wijs = i; const s = alles[i]; $('lap-tekst').innerHTML = `<b>${wanneer(s)}. ${s.naam}.</b> ${s.door}. <a href="#vak-${T[s.v].id}" data-naar="${i}">Lees verder</a>`; lap(); };
  let klok = 0, plek = 0; const zet = i => { plek = i; zeg(i); S.nieuw(); S.lus(K.lus(alles[i].g)); S.meld(`${alles[i].naam}, ${alles[i].jaar}`); };
  const aan = S.hoor('hoor-alles', 'De hele geschiedenis', () => { let i = plek; const stap = () => { if (i >= alles.length) { plek = 0; S.stop(); return; } zet(i); const g = alles[i].g; i++; klok = setTimeout(stap, Math.max(3600, Math.min(5200, 240000 / g.t * 2))); }; stap(); }, () => { clearTimeout(klok); $('hoor-alles').textContent = plek ? 'Ga verder' : 'Hoor de hele geschiedenis'; });
  const raak = e => { const r = cv.getBoundingClientRect(), { l, w } = maat(r.width), i = Math.floor((e.clientX - r.left - l) / w); return i >= 0 && i < alles.length ? i : -1; };
  cv.addEventListener('click', e => { const i = raak(e); if (i < 0) return; if (aan()) S.stop(); plek = i; zeg(i); $('hoor-alles').click(); });
  cv.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); if (aan()) S.stop(); plek = klem(plek + d, 0, alles.length - 1); zeg(plek); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('hoor-alles').click(); } });
  $('lap-tekst').addEventListener('click', e => { const a = e.target.closest('[data-naar]'); if (a) { const s = alles[+a.dataset.naar]; toon[s.v](s.i); } });
  $('lap-legenda').innerHTML = R.map(r => `<span><i style="background:${KLEUR[r]}"></i>${NAAM[r]}</span>`).join(''); addEventListener('resize', lap); lap();
})();
