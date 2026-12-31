/* De hele geschiedenis: een overzicht waarin je alles achter elkaar kunt horen, en per tijdvak een tekening, een rij gebeurtenissen en een paneel.
   De gegevens staan in tijdperken.js, de tekeningen in tijdplaten.js, de foto's in fotos.js. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, INKT, KLEUR, doek, lijn, tekst, ringen, plaat, loop, stil } = window.Teken, T = window.TIJDPERKEN, FOTO = window.FOTOS || {};
  const VLAK = 'https://creativecommons.org/', LIC = { pd: ['publiek domein', ''], by2: ['CC BY 2.0', VLAK + 'licenses/by/2.0/deed.nl'], bysa2: ['CC BY-SA 2.0', VLAK + 'licenses/by-sa/2.0/deed.nl'], by3: ['CC BY 3.0', VLAK + 'licenses/by/3.0/deed.nl'], bysa3: ['CC BY-SA 3.0', VLAK + 'licenses/by-sa/3.0/deed.nl'], by4: ['CC BY 4.0', VLAK + 'licenses/by/4.0/deed.nl'], bysa4: ['CC BY-SA 4.0', VLAK + 'licenses/by-sa/4.0/deed.nl'], cc0: ['CC0', VLAK + 'publicdomain/zero/1.0/deed.nl'] };
  const TECH = { v: ['Wat eraan voorafging', KLEUR.grijs], d: ['Draaitafels', KLEUR.kras], l: ['Band speelt zelf', KLEUR.bas], m: ['Drumcomputer', KLEUR.snare], p: ['Sampler', KLEUR.sample], c: ['Computerprogramma', KLEUR.kick], a: ['Alleen stemmen', KLEUR.stem] };
  const wanneer = s => s.label || String(s.jaar), alles = T.flatMap((t, v) => t.stappen.map((s, i) => ({ ...s, v, i }))).filter(s => s.b).map(s => ({ ...s, op: s.bj || s.jaar })).sort((a, b) => a.op - b.op), BEELD = Object.fromEntries(Object.entries(FOTO).map(([k, f]) => [k, f]));
  const fotoHtml = (k, f) => { const [l, u] = LIC[f.lic]; return `<img src="${f.pad || `foto/${k}.jpg`}" width="${f.b}" height="${f.h}" alt="${f.alt}" loading="lazy"><figcaption>${f.bij} Foto: <a href="${f.bron}" target="_blank" rel="noopener">${f.maker}</a>, ${u ? `<a href="${u}" target="_blank" rel="noopener">${l}</a>` : l}, ${f.snede ? 'bijgesneden en ' : ''}verkleind.</figcaption>`; };
  document.querySelectorAll('[data-foto]').forEach(e => { const f = FOTO[e.dataset.foto]; if (f) e.innerHTML = fotoHtml(e.dataset.foto, f); else e.remove(); });

  /* een tijdvak */
  const toon = T.map(t => {
    const el = $('vak-' + t.id), [kop, svg, namen] = window.TIJDPLATEN[t.id];
    el.innerHTML = `<h2 id="kop-${t.id}"><span>${t.van}</span>${t.titel}</h2>
    <div class="vak-in"><p>${t.intro}</p><figure class="tijdplaat"><figcaption>${kop}</figcaption><div class="namen">${namen.map((n, i) => `<span><b>${i + 1}</b>${n}</span>`).join('')}</div><svg viewBox="0 0 640 230" role="img" aria-label="${kop}: ${namen.join(', ')}.">${svg}</svg></figure></div>
    <div class="jaren" role="group" aria-label="Gebeurtenissen, ${t.van}">${t.stappen.map((s, i) => `<button type="button" data-i="${i}" style="--k:${TECH[s.w][1]}"><b class="${s.label ? 'lang' : ''}">${wanneer(s)}</b>${s.naam}</button>`).join('')}</div>
    <div class="tijdvak vast"><div class="woord"><h3></h3><p class="maker"></p><p class="verhaal"></p><p class="opzoek"></p><div class="hoorvak"><canvas aria-hidden="true"></canvas><div><button type="button" class="hoor">Luister</button><p class="bij"></p></div></div></div><figure class="foto"></figure></div>
    <p class="slot">${t.slot}</p>`;
    const p = el.querySelector('.tijdvak'), q = s => p.querySelector(s), knoppen = [...el.querySelectorAll('.jaren button')], doekje = q('canvas'); let nu = 0, R = null;
    const teken = () => { if (!R) return; const { c, b, h } = doek(doekje); if (b) plaat(c, b / 2, h / 2 + 3, Math.min(b, h) / 2 - 7, R, speelt() && !stil ? S.fase() : 0); };
    const speelt = S.hoor(q('.hoor'), () => `${t.stappen[nu].naam}, ${t.stappen[nu].jaar}`, () => { S.lus(K.lus(t.stappen[nu].b)); rol(); }), rol = loop(teken, speelt);
    function laat(i) {
      nu = i; const s = t.stappen[i], f = BEELD[s.id]; knoppen.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); q('h3').textContent = s.naam; q('.maker').textContent = `${wanneer(s)}. ${s.door}`; q('.verhaal').innerHTML = s.tekst; q('.opzoek').innerHTML = window.hoorBij(s); q('.hoorvak').hidden = !s.b; q('.foto').hidden = !f; q('.foto').innerHTML = f ? fotoHtml(s.id, f) : ''; p.classList.toggle('zonder', !f); R = s.b ? ringen(s.b) : null; q('.bij').textContent = s.hoor || '';
      if (speelt()) { if (s.b) { S.nieuw(); S.lus(K.lus(s.b)); S.meld(`${s.naam}, ${s.jaar}`); } else S.stop(); } teken();
    }
    el.querySelector('.jaren').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) laat(+b.dataset.i); }); addEventListener('resize', teken); laat(0); return laat;
  });
  $('vakken-lijst').innerHTML = T.map(t => `<a href="#vak-${t.id}"><b>${t.van.startsWith('V') ? t.van : t.van.slice(0, 4)}</b>${t.kort}</a>`).join('');

  /* het overzicht: opzij het jaar, omhoog het tempo van de beat op deze pagina. Alles van voor 1968 staat in een smalle strook links. */
  const el = $('p-eeuw'), vroeg = alles.filter(s => s.op < 1968); let wijs = -1, plek = [];
  const maat = b => { const l = b < 620 ? 44 : 104; return { l, X: j => l + 14 + (j - 1968) / (2027.5 - 1968) * (b - l - 24) }; };
  function eeuw() {
    const { c, b, h } = doek(el); if (!b) return; const smal = b < 620, { l, X } = maat(b), Y = t => h - 40 - (Math.min(168, t) - 60) / 108 * (h - 66); c.fillStyle = '#fff'; c.fillRect(0, 0, b, h); c.fillStyle = '#f0f1f9'; c.fillRect(0, 0, l, h);
    [70, 100, 130, 160].forEach(t => { lijn(c, [[0, Y(t)], [b, Y(t)]], '#dfe2f4', 2); tekst(c, String(t), 6, Y(t) - 5, '#55587a', 'left', false, 14); }); for (let j = 1970; j <= 2020; j += smal ? 20 : 10) { lijn(c, [[X(j), 0], [X(j), h - 30]], '#eceef8', 2); tekst(c, String(j), X(j), h - 10, '#55587a', 'center'); } tekst(c, smal ? 'eerder' : 'vóór 1968', l / 2, h - 10, '#55587a', 'center', false, smal ? 13 : 15);
    const bezet = []; alles.forEach((s, i) => { let x = s.op < 1968 ? (vroeg.indexOf(s) + 1) / (vroeg.length + 1) * l : X(s.op + (s.i % 5) * .16), y = Y(s.b.t); const r = i === wijs ? 11 : smal ? 5 : 7.5; for (let n = 1; bezet.some(([a, d]) => Math.hypot(a - x, d - y) < r * 1.7) && n < 9; n++) y += (n % 2 ? 1 : -1) * n * r * .9; bezet.push([x, y]); plek[i] = [x, y]; });
    alles.forEach((s, i) => { const [x, y] = plek[i], aan = i === wijs; if (aan) lijn(c, [[x, y], [x, h - 30]], INKT, 2.5); c.fillStyle = TECH[s.w][1]; c.strokeStyle = INKT; c.lineWidth = aan ? 4 : 2; c.beginPath(); c.arc(x, y, aan ? 11 : smal ? 5 : 7.5, 0, 7); c.fill(); c.stroke(); });
  }
  $('eeuw-uitleg').innerHTML = Object.values(TECH).map(([n, k]) => `<span><i style="background:${k}"></i>${n}</span>`).join('');
  const zeg = i => { wijs = i; const s = alles[i]; $('eeuw-tekst').innerHTML = `<b>${s.bj || wanneer(s)}. ${s.naam}.</b> ${s.door ? s.door + '. ' : ''}${s.b.t} tellen per minuut. <a href="#vak-${T[s.v].id}" data-naar="${i}">Lees verder</a>`; eeuw(); };
  let klok = 0, vol = 0; const klink = i => { S.nieuw(); S.lus(K.lus(alles[i].b)); S.meld(`${alles[i].naam}, ${alles[i].op}`); };
  const speelt = S.hoor('hoor-eeuw', 'De hele geschiedenis', () => { let i = vol; const stap = () => { if (i >= alles.length) { vol = 0; S.stop(); return; } vol = i; zeg(i); klink(i); i++; klok = setTimeout(stap, Math.max(3600, 480000 / alles[i - 1].b.t)); }; stap(); }, () => { clearTimeout(klok); $('hoor-eeuw').textContent = vol ? 'Ga verder' : 'Hoor de hele geschiedenis'; });
  const raak = e => { const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let beste = -1, d = 24; plek.forEach(([a, b], i) => { const q = Math.hypot(a - x, b - y); if (q < d) { d = q; beste = i; } }); return beste; };
  el.addEventListener('click', e => { const i = raak(e); if (i < 0) return; vol = i; zeg(i); if (speelt()) S.stop(); $('hoor-eeuw').click(); });
  el.addEventListener('pointermove', e => { el.style.cursor = raak(e) < 0 ? '' : 'pointer'; });
  $('eeuw-tekst').addEventListener('click', e => { const a = e.target.closest('[data-naar]'); if (a) { const s = alles[+a.dataset.naar]; toon[s.v](s.i); } });
  addEventListener('resize', eeuw); eeuw();
})();
