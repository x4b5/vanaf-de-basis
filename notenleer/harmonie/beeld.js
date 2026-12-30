/* De tekeningen die meer dan één onderdeel gebruikt: banen (hoe stemmen bewegen), rol (tonen in de tijd) en kring (twaalf tonen rond een klok). */
(function () {
  'use strict';
  const N = window.Noten, L = window.Leer, S = window.Schrift, K = window.Klank, { svg, f, zeg, INKT } = S;
  const kleur = n => N.KLEUR[N.letter(n.s)], pcKleur = pc => N.KLEUR[N.LETTERS.indexOf(L.PC[pc][0])];
  const lijn = (x1, y1, x2, y2, dik, kl, extra = '') => { const m = (x1 + x2) / 2; return `<path d="M${f(x1)} ${f(y1)}C${f(m)} ${f(y1)} ${f(m)} ${f(y2)} ${f(x2)} ${f(y2)}" stroke="${kl}" stroke-width="${dik}" fill="none" ${extra}/>`; };

  /* Elke kolom is een akkoord, elke lijn een stem. Dik grijs: de toon blijft liggen. Geel: een halve toon. Dun: verder.
     groepen: rijen van vier tonen. namen: tekst eronder. extra: tweede regel. bas: rij toetsen met een naam. */
  function banen(el, groepen, { namen = [], onder = [], bas, aan = -1 } = {}) {
    const alle = groepen.flat().map(n => n.m), hi = Math.max(...alle), lo = Math.min(...alle), b = svg(el, 10), px = 12, r = b < 480 ? 13 : 15, top = r + 6, vlak = (hi - lo) * px, h = top + vlak + r + (bas ? 48 : 8) + (onder.length ? 50 : 28); svg(el, h);
    const w = b / groepen.length, X = i => w * (i + 0.5), Y = m => top + (hi - m) * px, plek = groepen.map((g, i) => { let kant = 0; return g.map((n, k) => { const dicht = k && n.m - g[k - 1].m < 2 * r / px + 0.1; kant = dicht ? (kant > 0 ? -1 : 1) : 0; const straks = g[k + 1] && g[k + 1].m - n.m < 2 * r / px + 0.1; if (!dicht && straks) kant = -1; return [X(i) + kant * Math.min(r, w / 2 - r - 1), Y(n.m)]; }); });
    let s = ''; if (aan >= 0) s += `<rect x="${f(aan * w)}" y="0" width="${f(w)}" height="${f(h)}" fill="#fff3c4"/>`;
    s += groepen.map((_, i) => `<rect class="kolomvlak" data-i="${i}" x="${f(i * w)}" y="0" width="${f(w)}" height="${f(h)}" fill="transparent"/>`).join('');
    for (let i = 1; i < groepen.length; i++) groepen[i].forEach((n, k) => { const a = plek[i - 1][k], c = plek[i][k]; if (!a) return; const d = Math.abs(n.m - groepen[i - 1][k].m); s += d === 0 ? lijn(...a, ...c, 9, '#cbb3be') : d === 1 ? lijn(...a, ...c, 8, INKT) + lijn(...a, ...c, 4.5, '#ffd84a') : lijn(...a, ...c, 2.2, INKT); });
    groepen.forEach((g, i) => { s += '<g>'; g.forEach((n, k) => { const [x, y] = plek[i][k], t = L.toonnaam(n); s += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${kleur(n)}" stroke="#fff" stroke-width="2"/>` + zeg(t, x, y + 5, t.length > 2 ? 12 : 14, 'class="vet witt"'); });
      if (bas) { const y = top + vlak + r + 28, t = bas[i]; s += `<rect x="${f(X(i) - 19)}" y="${f(y - 14)}" width="38" height="28" rx="5" fill="#fff" stroke="${INKT}" stroke-width="2"/>` + zeg(t, X(i), y + 5, 14, 'class="vet"'); }
      const y = h - (onder.length ? 30 : 8), lang = String(namen[i] || '').length; s += zeg(namen[i] || '', X(i), y, w < 62 && lang > 5 ? 13 : w < 62 ? 15 : 18, 'class="vet"'); if (onder[i]) s += zeg(onder[i], X(i), h - 8, w < 62 ? 13 : 15); s += '</g>'; });
    el.innerHTML = s;
  }
  const licht = (el, i) => el.querySelectorAll('.kolomvlak').forEach(r => r.setAttribute('fill', +r.dataset.i === i ? '#ffeeb0' : 'transparent'));

  // tonen als blokjes in de tijd. noten: { t, d, m, s, alt, lied }; de melodie krijgt een donkere rand
  function rol(el, noten, duur, { onder = [], per = 2, h = 190, kies = -1 } = {}) {
    const b = svg(el, h), X = t => t / duur * b, ms = noten.map(n => n.m), lo = Math.min(...ms) - 1, hi = Math.max(...ms) + 1, vh = h - (onder.length ? 30 : 4), ph = vh / (hi - lo + 1); let s = '';
    if (kies >= 0) s += `<rect x="${f(X(kies * per))}" y="0" width="${f(X(per))}" height="${h}" fill="#fff3c4"/>`;
    for (let t = 0; t <= duur; t += per) s += `<path d="M${f(X(t))} 0V${f(vh)}" stroke="${INKT}" stroke-width="${t % 4 ? 0.5 : 1.4}" opacity=".35"/>`;
    [...noten].sort((a, c) => !!a.lied - !!c.lied).forEach(n => { s += `<rect x="${f(X(n.t) + 1)}" y="${f((hi - n.m) * ph)}" width="${f(X(n.d) - 2.5)}" height="${f(Math.max(5, ph))}" rx="3" fill="${kleur(n)}" ${n.lied ? `stroke="${INKT}" stroke-width="2.4"` : 'opacity=".5"'}/>`; });
    onder.forEach((t, i) => { if (t) s += zeg(t, X((i + 0.5) * per), h - 6, X(per) < 52 ? (t.length > 5 ? 10.5 : 13) : 16, 'class="vet"'); }); s += `<path class="nu" d="M0 0V${f(vh)}" stroke="${INKT}" stroke-width="2.5" visibility="hidden"/>`; el.innerHTML = s;
  }
  const wijzer = (el, tel, duur) => { const l = el.querySelector('.nu'); if (!l) return; l.setAttribute('visibility', tel < 0 ? 'hidden' : 'visible'); l.setAttribute('transform', `translate(${f(Math.max(0, tel) / duur * el.viewBox.baseVal.width)})`); };

  /* Twaalf tonen in een kring. orde: 'kwint' of 'chroma'. vormen: [{ punten: [plaats in graden of pc], kleur, stippel }]. as: plaats van de spiegellijn, in stappen vanaf C. */
  const plaats = (pc, orde) => orde === 'kwint' ? pc * 7 % 12 : pc;
  function kring(el, { orde = 'chroma', vormen = [], as, dik = [], pijlen = [], namen = L.PC } = {}) {
    const b = Math.min(430, svg(el, 10)), R = b / 2 - 24, c = b / 2; el.style.maxWidth = b + 'px'; el.style.height = b + 'px'; el.setAttribute('viewBox', `0 0 ${b} ${b}`);
    const P = (i, r = R) => { const a = (i * 30 - 90) * Math.PI / 180; return [c + r * Math.cos(a), c + r * Math.sin(a)]; }; let s = `<circle cx="${c}" cy="${c}" r="${f(R)}" fill="#fff" stroke="#dcc6d0" stroke-width="2"/>`;
    if (as !== undefined) { const [x1, y1] = P(as, R + 22), [x2, y2] = P(as + 6, R + 22); s += `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="#a01549" stroke-width="3" stroke-dasharray="9 7"/>`; }
    pijlen.forEach(([a, z]) => { const [x1, y1] = P(plaats(a, orde)), [x2, y2] = P(plaats(z, orde)); s += `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" stroke="#a01549" stroke-width="1.4" opacity=".45"/>`; });
    vormen.forEach(v => { const q = v.xy || v.punten.map(pc => plaats(pc, orde)).sort((a, z) => a - z).map(i => P(i)); s += `<path d="M${q.map(p => p.map(f).join(' ')).join('L')}Z" fill="${v.kleur}" fill-opacity=".28" stroke="${v.kleur}" stroke-width="3.5" stroke-linejoin="round" ${v.stippel ? 'stroke-dasharray="3 6" stroke-linecap="round"' : ''}/>`; });
    for (let pc = 0; pc < 12; pc++) { const [x, y] = P(plaats(pc, orde)), t = namen[pc], aan = dik.includes(pc); s += `<g class="punt" data-pc="${pc}"><circle cx="${f(x)}" cy="${f(y)}" r="${aan ? 21 : 18}" fill="${aan ? pcKleur(pc) : '#fff'}" stroke="${aan ? '#fff' : pcKleur(pc)}" stroke-width="2.5"/>${zeg(t, x, y + 5, 15, aan ? 'class="vet witt"' : '')}</g>`; }
    el.innerHTML = s; return P;
  }

  /* Een rij akkoorden klaarzetten om te spelen. groepen: rijen tonen, bas: rij toetsen. */
  const spel = (groepen, bas, { duur = 2, slot = 3, v = 0.62 } = {}) => groepen.flatMap((g, i) => { const d = i === groepen.length - 1 ? slot : duur * 0.98; return [...g.map((n, k) => ({ t: i * duur + k * 0.025, d, m: n.m, v })), ...(bas ? [{ t: i * duur, d, m: bas[i], v: 0.95 }] : [])]; });
  // luisterknop voor een rij: geef() levert { groepen, bas, el, bpm }
  function reeksKnop(knop, geef) { K.knop(knop, () => { const q = geef(), n = q.groepen.length; return { noten: spel(q.groepen, q.bas, q), bpm: q.bpm || 92, bij: (i, tel) => q.el && licht(q.el, tel < 0 ? -1 : Math.min(n - 1, Math.floor(tel / (q.duur || 2)))) }; }); }
  const naam = a => L.schrijf(a);
  const reeks = (namen, o = {}) => ({ groepen: L.voer(namen, o), bas: L.bas(namen), basnaam: namen.map(a => a.split(':')[0]), namen: namen.map(naam) });
  window.Beeld = { banen, licht, rol, wijzer, kring, spel, reeksKnop, reeks, naam, kleur, pcKleur, plaats };
})();
