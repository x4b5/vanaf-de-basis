/* Muziekschrift: tekent noten op een balk als SVG, en een klavier. De maten volgen de gewone regels voor notendruk: een stok is 3,5 afstanden lang,
   een balklijn 0,13 dik. De tekens zelf staan in tekens.js. */
(function () {
  'use strict';
  const N = window.Noten, G = window.TEKENS, f = x => +x.toFixed(1), $ = id => document.getElementById(id);
  const INKT = '#2c0b1e';
  const SLEUTEL = { g: { onder: 30, op: 32, schuif: 0, teken: 'g' }, f: { onder: 18, op: 24, schuif: -14, teken: 'f' }, c: { onder: 24, op: 28, schuif: -7, teken: 'c' } };
  const PLEK_KRUIS = [38, 35, 39, 36, 33, 37, 34], PLEK_MOL = [34, 37, 33, 36, 32, 35, 31];
  const teken = (t, x, y, sp, kleur = INKT, extra = '') => `<path transform="translate(${f(x)} ${f(y)}) scale(${sp})" d="${G[t][1]}" fill="${kleur}" ${extra}/>`;
  const streep = (x1, y1, x2, y2, dik, kleur = INKT) => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="${kleur}" stroke-width="${f(dik)}" fill="none"/>`;
  const zeg = (t, x, y, maat = 15, extra = '') => `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" style="font-size:${maat}px" ${extra}>${t}</text>`;
  const svg = (el, h, min = 280) => { const b = Math.max(min, Math.round(el.clientWidth)); el.setAttribute('viewBox', `0 0 ${b} ${Math.round(h)}`); el.style.height = Math.round(h) + 'px'; return b; };
  const lijnen = (x1, x2, y, sp) => [0, 1, 2, 3, 4].map(i => streep(x1, y + i * sp, x2, y + i * sp, Math.max(1, sp * 0.11), '#6d5564')).join('');
  const hoog = (s, sl, y, sp) => y + 4 * sp - (s - SLEUTEL[sl].onder) * sp / 2;
  const hulp = (x, s, sl, y, sp) => { let r = ''; const o = SLEUTEL[sl].onder; for (let k = o - 2; k >= s; k -= 2) r += streep(x - 0.95 * sp, hoog(k, sl, y, sp), x + 0.95 * sp, hoog(k, sl, y, sp), sp * 0.13); for (let k = o + 10; k <= s; k += 2) r += streep(x - 0.95 * sp, hoog(k, sl, y, sp), x + 0.95 * sp, hoog(k, sl, y, sp), sp * 0.13); return r; };
  // sleutel, voortekens en maatsoort aan het begin van een regel; geeft [svg, x erna]
  function begin(x, y, sp, { sleutel = 'g', kruisen = 0, maat, zwart }) {
    const sl = SLEUTEL[sleutel]; let s = teken(sl.teken, x + 0.5 * sp, hoog(sl.op, sleutel, y, sp), sp, INKT, 'data-deel="sleutel"'); x += 3.7 * sp;
    if (kruisen) { const p = kruisen > 0 ? PLEK_KRUIS : PLEK_MOL, st = p.slice(0, Math.abs(kruisen)); s += '<g data-deel="voortekens">' + st.map(q => { const r = teken(kruisen > 0 ? 'kruis' : 'mol', x, hoog(q + sl.schuif, sleutel, y, sp), sp, zwart ? INKT : N.KLEUR[N.letter(q)]); x += (kruisen > 0 ? 1.05 : 0.95) * sp; return r; }).join('') + '</g>'; x += 0.5 * sp; }
    if (maat) { s += '<g data-deel="maat">' + maat.map((c, i) => teken('t' + c, x + (1.88 - G['t' + c][0]) / 2 * sp, y + (1 + 2 * i) * sp, sp)).join('') + '</g>'; x += 2.5 * sp; }
    return [s, x];
  }
  const maatlijn = (x, y, sp, soort) => soort === 'eind' ? streep(x - 0.75 * sp, y, x - 0.75 * sp, y + 4 * sp, sp * 0.16) + streep(x - 0.25 * sp, y - sp * 0.06, x - 0.25 * sp, y + 4 * sp + sp * 0.06, sp * 0.5) : soort === 'herhaal' ? maatlijn(x, y, sp, 'eind') + [1.5, 2.5].map(k => `<circle cx="${f(x - 1.35 * sp)}" cy="${f(y + k * sp)}" r="${f(sp * 0.22)}" fill="${INKT}"/>`).join('') : streep(x, y, x, y + 4 * sp, sp * 0.16);
  const RUST = { 4: ['rustheel', 1], 2: ['rusthalf', 2], 1: ['rust', 2], 0.5: ['rust8', 2] };

  /* Tekent een stuk. stuk: { noten, sleutel, kruisen, maat, opmaat }. o: { sp, perRij, namen: 'noot' | 'tekst', eind, boven, extra(plekken, sp) }.
     Geeft de plek van elke noot terug: { x, y, rij, t, i }. */
  function schrijf(el, stuk, o = {}) {
    const { noten, sleutel = 'g', kruisen = 0, maat = [4, 4], opmaat = 0 } = stuk, breed = el.clientWidth || 320, sp = o.sp || (breed < 560 ? 10.5 : 13);
    const lang = maat[0] * 4 / maat[1], maten = []; let t = opmaat ? lang - opmaat : 0;
    noten.forEach((n, i) => { const k = Math.floor(t / lang + 1e-6); (maten[k] ||= []).push({ ...n, i, t }); t += n.d; });
    const per = o.perRij || (breed > 900 ? 8 : breed > 540 ? 4 : 2), rijen = []; for (let i = 0; i < maten.length; i += per) rijen.push(maten.slice(i, i + per));
    const st = noten.filter(n => !n.rust).map(n => n.s), on = SLEUTEL[sleutel].onder, laag = Math.min(on, ...st), top = Math.max(on + 8, ...st);
    const boven = ((top - on - 8) / 2 + 1.6 + (o.boven || 0)) * sp, onder = Math.max(3, (on - laag) / 2 + 1.2 + (st.some(s => s < on + 4) ? 0 : 1) + (o.onder || 0)) * sp, tekstH = o.namen ? 24 : 4, rijH = boven + 4 * sp + onder + tekstH, b = svg(el, rijH * rijen.length + 6);
    let s = '', plek = [];
    rijen.forEach((rij, r) => {
      const y = r * rijH + boven, [kop, x0] = begin(0, y, sp, { sleutel, kruisen, maat: r ? null : maat, zwart: o.zwart }), gewicht = n => 0.55 + n.d ** 0.75, vol = m => m.reduce((a, n) => a + gewicht(n), 0) + 0.7;
      // een halflege laatste regel wordt niet uitgerekt
      const som = rij.reduce((a, m) => a + vol(m), 0), ruimte = b - x0 - 1, deel = rijen.length > 1 && rij.length < per ? Math.min(1, som / rijen[0].reduce((a, m) => a + vol(m), 0) * 1.1) : 1, een = ruimte * deel / som;
      let x = x0; const eindX = x0 + ruimte * deel; s += lijnen(0, eindX, y, sp) + kop;
      rij.forEach((m, mi) => {
        const stand = {}; let px = x + 0.55 * een; const hier = [];
        for (const n of m) { const w = gewicht(n) * een; hier.push({ ...n, x: px + Math.min(w * 0.3, 1.1 * sp), rij: r }); px += w; }
        // achtsten die samen een tel vullen krijgen een balk
        for (let k = 0; k < hier.length; k++) { const a = hier[k], c = hier[k + 1]; if (a.d === 0.5 && c?.d === 0.5 && !a.rust && !c.rust && Number.isInteger(a.t)) { a.paar = c; c.vast = a; k++; } }
        for (const n of hier) {
          const midden = on + 4, cx = n.x; let g = '';
          if (n.rust) { const [tk, l] = RUST[n.d] || RUST[1]; g = teken(tk, cx - 0.5 * sp, y + l * sp, sp); n.y = y + 2 * sp; }
          else {
            const ny = n.y = hoog(n.s, sleutel, y, sp), kl = o.zwart ? INKT : N.KLEUR[N.letter(n.s)], bekend = stand[n.s] ?? N.voorteken(N.letter(n.s), kruisen); g += hulp(cx, n.s, sleutel, y, sp);
            if (n.alt !== bekend) { g += teken(n.alt > 0 ? 'kruis' : n.alt < 0 ? 'mol' : 'herstel', cx - 1.85 * sp, ny, sp, kl); stand[n.s] = n.alt; }
            const vorm = n.d >= 4 ? 'heel' : n.d >= 2 ? 'half' : 'vol'; g += teken(vorm, cx - G[vorm][0] / 2 * sp, ny, sp, kl);
            if (n.d === 1.5 || n.d === 3) g += `<circle cx="${f(cx + sp)}" cy="${f(ny - ((n.s - on) % 2 ? 0 : sp / 2))}" r="${f(sp * 0.2)}" fill="${kl}"/>`;
            if (n.d < 4) { const p = n.paar || n.vast, op = p ? (n.s + p.s) / 2 < midden : n.s < midden, sx = cx + (op ? 0.53 : -0.53) * sp, uiterst = p ? (op ? Math.min : Math.max)(ny, hoog(p.s, sleutel, y, sp)) : ny, ey = uiterst + (op ? -3.5 : 3.5) * sp; g += streep(sx, ny + (op ? -0.16 : 0.16) * sp, sx, ey, sp * 0.13, kl); n.stok = op ? 'op' : 'neer'; n.top = ey;
              if (n.paar) s += `<path d="M${f(sx - sp * 0.06)} ${f(ey)}H${f(p.x + (op ? 0.59 : -0.47) * sp)}v${f((op ? 0.5 : -0.5) * sp)}H${f(sx - sp * 0.06)}Z" fill="${INKT}"/>`; else if (!p && n.d === 0.5) g += teken(op ? 'vlagop' : 'vlagneer', sx, ey, sp, kl); }
          }
          const onderTekst = o.namen === 'tekst' ? n.w : o.namen === 'noot' && !n.rust ? N.naam(N.letter(n.s), n.alt) : ''; if (onderTekst) g += zeg(onderTekst, cx, y + 4 * sp + onder + 14, breed < 560 ? 14 : 15);
          s += `<g class="noot" data-i="${n.i}">${g}</g>`; plek[n.i] = { x: cx, y: n.y, t: n.t, rij: r, stok: n.stok, i: n.i, boven: y, onder: y + 4 * sp };
        }
        x += vol(m) * een; const laatste = r === rijen.length - 1 && mi === rij.length - 1; s += maatlijn(laatste ? eindX : x, y, sp, laatste ? o.eind || 'eind' : '');
      });
    });
    el.innerHTML = s + (o.extra ? o.extra(plek, sp, b) : ''); return plek;
  }
  // laat de noten met deze nummers oplichten
  const licht = (el, ...is) => el.querySelectorAll('[data-i]').forEach(g => g.classList.toggle('nu', is.includes(+g.dataset.i)));

  /* Klavier van toets van tot en met tot. aan: { 60: { kleur, tekst } }. kies(m) bij een klik. */
  function klavier(el, { van = 60, tot = 72, aan = {}, namen = true, h = 150, kies }) {
    const zwart = m => [1, 3, 6, 8, 10].includes(N.rest(m, 12)), wit = []; for (let m = van; m <= tot; m++) if (!zwart(m)) wit.push(m);
    el.style.maxWidth = wit.length * 92 + 'px'; const b = svg(el, h), w = (b - 2) / wit.length; let s = '', x = 1; const plek = {};
    const toets = (m, px, pb, ph, basis) => { const a = aan[m], l = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][N.rest(m, 12)]; plek[m] = px + pb / 2; return `<g class="toets" data-m="${m}"><rect x="${f(px)}" y="1" width="${f(pb)}" height="${f(ph)}" rx="4" fill="${a ? a.kleur : basis}" stroke="${INKT}" stroke-width="1.6"/>` + (a?.tekst ? zeg(a.tekst, px + pb / 2, ph - 12, 15, 'class="vet witt"') : namen && !zwart(m) ? zeg(N.LETTERS[l], px + pb / 2, ph - 12, 15) : '') + '</g>'; };
    for (const m of wit) { s += toets(m, x, w, h - 3, '#fff'); x += w; }
    x = 1; for (const m of wit) { if (m + 1 <= tot && zwart(m + 1)) s += toets(m + 1, x + w * 0.69, w * 0.62, h * 0.6, INKT); x += w; }
    el.innerHTML = s; if (kies) el.onclick = e => { const g = e.target.closest('[data-m]'); if (g) kies(+g.dataset.m); }; return plek;
  }
  // akkoorden als hele noten boven elkaar, met tekst eronder
  function stapel(el, groepen, { kruisen = 0, onder = [], sleutel = 'g', sp = 13 } = {}) { // hele noten boven elkaar
    const alle = groepen.flat(), b = svg(el, 10), on = SLEUTEL[sleutel].onder, top = Math.max(on + 8, ...alle.map(n => n.s)), laag = Math.min(on, ...alle.map(n => n.s)), y = (1.3 + (top - on - 8) / 2) * sp, h = y + 4 * sp + ((on - laag) / 2 + 1) * sp + 30; svg(el, h); const [k, x0] = begin(0, y, sp, { sleutel, kruisen }), w = (b - x0) / groepen.length; let s = lijnen(0, b, y, sp) + k;
    groepen.forEach((g, i) => { const x = x0 + w * (groepen.length > 1 ? i + 0.5 : 0.35); s += `<g class="noot" data-i="${i}">`; let vorig = -9, opzij = false, al = 0; [...g].sort((a, c) => a.s - c.s).forEach(n => { const kl = N.KLEUR[N.letter(n.s)], yy = hoog(n.s, sleutel, y, sp); opzij = n.s - vorig === 1 && !opzij; vorig = n.s; const nx = x + (opzij ? 1.6 * sp : 0); s += hulp(nx, n.s, sleutel, y, sp) + teken('heel', nx - 0.84 * sp, yy, sp, kl); if (n.alt) s += teken(n.alt > 0 ? 'kruis' : 'mol', x - (2.2 + (al++ % 2) * 1.1) * sp, yy, sp, kl); }); if (onder[i]) s += zeg(onder[i], x, h - 8, 16, 'class="vet"'); s += '</g>'; }); el.innerHTML = s; }
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  function keuze(el, namen, kies, begin) { el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); const zet = (k, stil) => { [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k))); if (!stil) kies(k); }; el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) zet(b.dataset.k); }); if (begin !== undefined) zet(begin, true); return zet; }
  const opnieuw = fn => { addEventListener('resize', fn); fn(); };
  window.Schrift = { $, INKT, SLEUTEL, svg, teken, streep, zeg, lijnen, hoog, hulp, begin, schrijf, stapel, licht, klavier, getal, keuze, opnieuw, f };
})();
