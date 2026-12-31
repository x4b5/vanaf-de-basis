/* De geschiedenis: per tijdvak een rij momenten en een paneel, en een knop die alles achter elkaar laat horen.
   Bovenaan de tijdreis: hetzelfde liedje in elf stijlen. Gegevens in tijdperken.js, foto's in fotos.js. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, INKT, LAAG, doek, lijn, vlak, rond, tekst, lagen, riddimbaan, loop, getal } = window.Teken, T = window.TIJDPERKEN, FOTO = window.FOTOS || {};
  const CC = 'https://creativecommons.org/', LIC = { pd: ['publiek domein', ''], by2: ['CC BY 2.0', 'licenses/by/2.0/'], bysa2: ['CC BY-SA 2.0', 'licenses/by-sa/2.0/'], by25: ['CC BY 2.5', 'licenses/by/2.5/'], bysa25: ['CC BY-SA 2.5', 'licenses/by-sa/2.5/'], by3: ['CC BY 3.0', 'licenses/by/3.0/'], bysa3: ['CC BY-SA 3.0', 'licenses/by-sa/3.0/'], by4: ['CC BY 4.0', 'licenses/by/4.0/'], bysa4: ['CC BY-SA 4.0', 'licenses/by-sa/4.0/'], cc0: ['CC0', 'publicdomain/zero/1.0/'], bysa3nl: ['CC BY-SA 3.0 NL', 'licenses/by-sa/3.0/nl/'], bysa3de: ['CC BY-SA 3.0 DE', 'licenses/by-sa/3.0/de/'] };
  const fotoHtml = (k, f) => { const [l, u] = LIC[f.lic]; return `<img src="foto/${k}.jpg" width="${f.b}" height="${f.h}" alt="${f.alt}" loading="lazy"><figcaption>${f.bij} Foto: <a href="${f.bron}" target="_blank" rel="noopener">${f.maker}</a>, ${u ? `<a href="${CC + u}" target="_blank" rel="noopener">${l}</a>` : l}, ${f.snede ? 'bijgesneden en ' : ''}verkleind.</figcaption>`; };
  document.querySelectorAll('[data-foto]').forEach(e => { const f = FOTO[e.dataset.foto]; if (f) e.innerHTML = fotoHtml(e.dataset.foto, f); else e.remove(); });
  const wanneer = s => s.label || String(s.jaar), smal = () => innerWidth < 700;

  /* ---- één liedje door de tijd ---- */
  const lied = { a: 'Am G F G', w: ['zang', 3, 1] }, REIS = [
    [1951, 'Mento', { s: 'mento', t: 112, b: 'twee' }, 'Een banjo, een gitaar en een kist die de bas speelt. De gitaar zit al tussen de tellen.'],
    [1956, 'Rhythm-and-blues', { s: 'rnb', t: 122, b: 'loop', plaat: 1.4 }, 'De Amerikaanse platen van het sound system. De bas loopt, de piano hupt.'],
    [1964, 'Ska', { s: 'ska', t: 130, b: 'loop', w: ['koper', 3, 1] }, 'Alles en iedereen slaat op ‘en’. Het tempo is op zijn hoogst.'],
    [1967, 'Rocksteady', { s: 'rocksteady', t: 82, b: 'praat' }, 'Ruim een derde langzamer. De bas loopt niet meer, maar maakt een zin.'],
    [1969, 'Vroege reggae', { s: 'vroeg', t: 90, b: 'wieg' }, 'Het orgel borrelt in alle gaten en de gitaar slaat dubbel.'],
    [1973, 'Roots, one drop', { s: 'onedrop', t: 74, b: 'drup' }, 'Langzamer en zwaarder. Op de eerste tel hoor je bijna niets: drum en bas beginnen pas later.'],
    [1974, 'Dub', { s: 'dub', t: 72, b: 'praat', w: ['melodica', 3, .8] }, 'Bijna alles is weg. De echo vult de ruimte die overblijft.'],
    [1976, 'Rockers', { s: 'rockers', t: 76, b: 'trap' }, 'De bastrom slaat nu op elke tel en duwt vooruit.'],
    [1985, 'Digitaal', { s: 'digitaal', t: 86, b: 'acht' }, 'Geen band meer. Een toetsenbord speelt alles.'],
    [1992, 'Dancehall', { s: 'ragga', t: 98, b: 'marcheer', w: ['praat', 1, 1.2] }, 'De slagen zijn ongelijk verdeeld: ze volgen elkaar na drie, drie en twee stapjes op. In plaats van een zanger hoor je iemand die ritmisch praat.'],
    [2022, 'Nu', { s: 'modern', t: 100, b: 'stip' }, 'Een lage toon, een dunne hihat en veel lucht.']];
  let r = 5; const beat = i => K.riddim({ ...lied, ...REIS[i][2] }), el = $('p-reis'), Xj = (j, b) => 30 + (j - 1949) / (2025 - 1949) * (b - 60);
  function reis() {
    let { c, b, h } = doek(el); if (!b) return; const Y = t => h - 44 - (t - 60) / 80 * (h - 110); vlak(c, 0, 0, b, h, '#fff', 6);
    [70, 100, 130].forEach(t => { lijn(c, [[0, Y(t)], [b, Y(t)]], '#e1ebe5', 1.5); tekst(c, getal(t), 8, Y(t) - 6, '#4c6357', 'left', false, 14); }); [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020].forEach(j => { if (b < 520 && j % 20 === 0 && j !== 1960) return; tekst(c, String(j), Xj(j, b), h - 12, '#4c6357', 'center', false, 14); });
    lijn(c, REIS.map(x => [Xj(x[0], b), Y(x[2].t)]), '#2f9e55', 5); REIS.forEach((x, i) => { const X = Xj(x[0], b), y = Y(x[2].t); rond(c, X, y, i === r ? 13 : 8, i === r ? '#ffd21f' : '#fff', i === r ? 4 : 3); if (i === r) { lijn(c, [[X, y - 15], [X, 36]], INKT, 2); tekst(c, `${x[1]}, ${x[2].t} per minuut`, Math.max(120, Math.min(b - 100, X)), 26, INKT, 'center', true, 16); } });
    ({ c, b, h } = doek($('p-reisbaan'))); riddimbaan(c, 0, 0, b, h, lagen(beat(r)), speeltReis() ? S.fase() : -1, { alles: true });
  }
  const speeltReis = S.hoor('reis-hoor', () => `${REIS[r][1]}, rond ${REIS[r][0]}`, () => { S.lus(K.lus(beat(r))); rolReis(); }), rolReis = loop(reis, () => speeltReis());
  const naar = i => { r = i; $('o-reis').textContent = `${REIS[i][0]}: ${REIS[i][1]}`; $('reis-tekst').textContent = REIS[i][3]; $('reis').value = i; if (speeltReis()) { S.nieuw(); S.lus(K.lus(beat(i))); S.meld(`${REIS[i][1]}, rond ${REIS[i][0]}`); } reis(); };
  $('reis').max = REIS.length - 1; $('reis').addEventListener('input', e => naar(+e.target.value));
  el.addEventListener('click', e => { const q = el.getBoundingClientRect(), x = e.clientX - q.left; let best = 0; REIS.forEach((s, i) => { if (Math.abs(Xj(s[0], q.width) - x) < Math.abs(Xj(REIS[best][0], q.width) - x)) best = i; }); naar(best); });
  addEventListener('resize', reis); naar(5);

  /* ---- tijdvakken ---- */
  const toon = T.map(t => {
    const vak = $('vak-' + t.id); vak.innerHTML = `<h2><span>${t.van}</span>${t.titel}</h2><p>${t.intro}</p>
      <div class="jaren" role="group" aria-label="Momenten in dit tijdvak">${t.stappen.map((s, i) => `<button type="button" data-i="${i}"><b>${wanneer(s)}</b>${s.naam}</button>`).join('')}</div>
      <p class="kijkwijzer">${vak.dataset.kijkwijzer}</p><div class="tijdvak vast"><div class="woord"><h3></h3><p class="maker"></p><p class="verhaal"></p></div><figure class="foto"></figure><div class="hoorvak"><canvas aria-hidden="true"></canvas><div class="rij"><button type="button" class="hoor">Luister</button><p class="bij"></p></div></div></div><p class="slot">${t.slot}</p>`;
    const p = vak.querySelector('.tijdvak'), q = s => p.querySelector(s), knoppen = [...vak.querySelectorAll('.jaren button')]; let nu = 0, R = null, B = null;
    const teken = () => { if (!R) return; const { c, b, h } = doek(q('canvas')); if (b) riddimbaan(c, 0, 0, b, h, R, speelt() ? S.fase() : -1); };
    const speelt = S.hoor(q('.hoor'), () => `${t.stappen[nu].naam}, ${wanneer(t.stappen[nu])}`, () => { S.lus(K.lus(B)); rol(); }), rol = loop(teken, () => speelt());
    const laat = i => {
      nu = i; const s = t.stappen[i], f = FOTO[s.id]; knoppen.forEach((b, n) => b.setAttribute('aria-pressed', n === i)); q('h3').textContent = s.naam; q('.maker').textContent = `${wanneer(s)}. ${s.door}`; q('.verhaal').innerHTML = s.tekst; q('.hoorvak').hidden = !s.k; q('.foto').hidden = !f; q('.foto').innerHTML = f ? fotoHtml(s.id, f) : ''; p.classList.toggle('zonder', !f);
      B = s.k ? K.riddim(s.k) : null; R = B ? lagen(B) : null; q('.bij').textContent = s.hoor || ''; if (speelt()) { if (B) { S.nieuw(); S.lus(K.lus(B)); S.meld(`${s.naam}, ${wanneer(s)}`); } else S.stop(); } teken();
    };
    vak.querySelector('.jaren').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; laat(+b.dataset.i); if (smal()) p.scrollIntoView({ block: 'start', behavior: window.Teken.stil ? 'auto' : 'smooth' }); }); addEventListener('resize', teken); laat(0); return laat;
  });
  $('vakken-lijst').innerHTML = T.map(t => `<a href="#vak-${t.id}"><b>${t.van}</b>${t.kort}</a>`).join('');

  /* ---- alles achter elkaar ---- */
  const alles = T.flatMap((t, v) => t.stappen.map((s, i) => ({ s, v, i }))).filter(x => x.s.k); let vol = 0, klok = 0;
  S.hoor('hoor-alles', 'De hele geschiedenis', () => { const stap = () => { if (vol >= alles.length) { vol = 0; S.stop(); return; } const { s, v, i } = alles[vol]; toon[v](i); $('alles-tekst').innerHTML = `<b>${wanneer(s)}. ${s.naam}.</b> ${s.hoor} <a href="#vak-${T[v].id}">Lees verder</a>`; S.nieuw(); S.lus(K.lus(K.riddim(s.k))); S.meld(`${s.naam}, ${wanneer(s)}`); vol++; klok = setTimeout(stap, 480000 / s.k.t); }; stap(); }, () => { clearTimeout(klok); $('hoor-alles').textContent = vol ? 'Ga verder' : 'Hoor de hele geschiedenis'; if (vol) vol--; });
})();
