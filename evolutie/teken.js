/* Gereedschap voor de tekeningen. Elke eigenschap heeft overal dezelfde kleur: roze oren, blauw vachtdikte, groen poten, bruin vachtkleur. */
(function () {
  'use strict';
  const { f1, wijd } = window.Helder, $ = id => document.getElementById(id), T = 'var(--ti)';
  const KLEUR = { oren: '#d93d7c', vacht: '#2470c8', poten: '#1d8a4c', kleur: '#8a5426' }, NAAM = { oren: 'Oren', vacht: 'Dikte vacht', poten: 'Poten', kleur: 'Kleur vacht' };
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, p) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * Math.min(1, Math.max(0, p))).toString(16).padStart(2, '0')).join(''); };
  const pad = (d, vul = 'none', dik = 0, lijn = T, o = '') => `<path d="${d}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"` : ''} ${o}/>`;
  const rond = (x, y, r, vul, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" ${o}/>`;
  const ei = (x, y, a, b, vul, draai = 0, o = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(a)}" ry="${f1(b)}" fill="${vul}"${draai ? ` transform="rotate(${f1(draai)} ${f1(x)} ${f1(y)})"` : ''} ${o}/>`;
  const vak = (x, y, b, h, vul, r = 0, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" ${o}/>`;
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
  const omrand = 'paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"';
  const maat = (svg, h) => { const b = svg.clientWidth; if (!b) return 0; svg.setAttribute('viewBox', `0 0 ${b} ${h}`); svg.style.height = h + 'px'; return b; };
  const opnieuw = [], bij = f => { opnieuw.push(f); f(); };
  let wacht = 0;
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => opnieuw.forEach(f => f())); });
  function keuzes(plek, rij, begin, doe) {
    plek.innerHTML = rij.map(r => `<button type="button" data-id="${r.id}" aria-pressed="${r.id === begin}">${r.naam}</button>`).join('');
    const zet = id => [...plek.children].forEach(k => k.setAttribute('aria-pressed', k.dataset.id === id));
    plek.addEventListener('click', e => { const k = e.target.closest('button'); if (k) { zet(k.dataset.id); doe(k.dataset.id); } });
    return zet;
  }
  // vast toeval, zodat een tekening bij elke keer tekenen gelijk blijft
  const vast = zaad => () => { zaad = (zaad * 1664525 + 1013904223) % 4294967296; return zaad / 4294967296; };

  const vel = z => mix('#fbebc9', '#4a3028', z.kleur);
  /* Het bedachte dier, van opzij. (x, y) is de plek van de voeten, z zijn de vier eigenschappen van 0 tot 1. */
  function beest(x, y, s, z, o = '') {
    const l = 7 + z.poten * 30, c = -l - 15, f = z.vacht * 11, v = vel(z), diep = mix(v, '#2a1713', .28), licht = mix(v, '#ffffff', .3), oor = 9 + z.oren * 50, br = 4 + z.oren * 8;
    let wol = ''; const n = 18; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, p = [Math.cos(a) * (29 + f), c + Math.sin(a) * (17 + f)], h = (i - .5) / n * 2 * Math.PI, q = 1 + z.vacht * .2; wol += i ? `Q${f1(Math.cos(h) * (29 + f) * q)} ${f1(c + Math.sin(h) * (17 + f) * q)} ${f1(p[0])} ${f1(p[1])}` : `M${f1(p[0])} ${f1(p[1])}`; }
    const poot = (a, b, kl) => pad(`M${a} ${f1(c + 8)}L${f1(a - 3 - z.poten * 5)} ${f1(c + 12 + l * .45)}L${b} -2L${b + 8} -2`, 'none', 6, kl), kx = 29, ky = c - 13;
    const oren = [[-20, diep], [6, v]].map(([d, kl]) => `<g transform="translate(${kx - 5 + (d > 0 ? 5 : 0)} ${f1(ky - 8)}) rotate(${d})">${ei(0, -oor / 2, br, oor / 2 + 3, kl)}${ei(0, -oor / 2, br * .52, oor / 2 - 1, '#ef86a9')}</g>`).join('');
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s * 10) / 10})" ${o}>` + ei(2, 0, 34, 4, '#2b1a1230') + pad(`M-26 ${f1(c)}Q-50 ${f1(c + 6)} -54 ${f1(c - 18)}`, 'none', 5 + f * .5, diep) +
      poot(-12, -10, diep) + poot(18, 18, diep) + pad(wol + 'Z', v) + ei(-2, c + 7, 20, 8 + f * .4, licht) + poot(-19, -19, v) + poot(12, 11, v) + oren +
      rond(kx, ky, 13 + f * .35, v) + ei(kx + 11, ky + 4, 8, 6, licht) + rond(kx + 18, ky + 2, 2.6, '#2b1a12') + rond(kx + 5, ky - 3, 3.4, '#2b1a12') + rond(kx + 6.2, ky - 4.2, 1.1, '#fff') + '</g>';
  }

  /* Lijngrafiek. reeksen: [{ punten: [[x, y]], kleur, naam, dik, streep }], x en y als [laag, hoog]. */
  function grafiek(svg, { h, x, y, reeksen, tx = [], ty = [], onder = '', boven = '', rechts = 90, links = 48, extra = () => '' }) {
    const b = maat(svg, h); if (!b) return;
    const L = links, R = b - rechts, O = h - 40, B = 34, X = v => L + (v - x[0]) / (x[1] - x[0] || 1) * (R - L), Y = v => O - (v - y[0]) / (y[1] - y[0]) * (O - B);
    let s = ty.map(([v, t]) => `<path d="M${L} ${f1(Y(v))}H${f1(R)}" class="rooster"/>` + woord(L - 8, Y(v) + 5, t, 14, 'text-anchor="end"')).join('') + tx.map(([v, t]) => woord(X(v), O + 20, t, 14, 'text-anchor="middle"')).join('');
    s += `<path d="M${L} ${O}H${f1(R)}" stroke="${T}" stroke-width="1.5"/>` + woord(R, h - 4, onder, 14, 'text-anchor="end"') + woord(4, 18, boven, 14);
    const eind = [];
    for (const r of reeksen) {
      if (!r.punten.length) continue; const stap = Math.max(1, Math.floor(r.punten.length / 700)); let d = '';
      r.punten.forEach((p, i) => { if (i % stap === 0 || i === r.punten.length - 1) d += `${d ? 'L' : 'M'}${f1(X(p[0]))} ${f1(Y(p[1]))}`; });
      s += pad(d, 'none', r.dik || 3.5, r.kleur, (r.streep ? 'stroke-dasharray="3 7"' : '') + (r.vaag ? ` opacity="${r.vaag}"` : ''));
      const l = r.punten[r.punten.length - 1]; if (r.naam) eind.push({ x: X(l[0]), y: Y(l[1]), r });
    }
    eind.sort((p, q) => p.y - q.y); eind.forEach((e, i) => { e.t = i ? Math.max(e.y, eind[i - 1].t + 18) : e.y; });
    const over = eind.length ? Math.max(0, eind[eind.length - 1].t - O) : 0;
    s += eind.map(e => rond(e.x, e.y, 4.5, e.r.kleur) + `<text x="${f1(e.x + 9)}" y="${f1(e.t - over + 5)}" class="vet" style="font-size:14.5px;fill:${e.r.kleur}" ${omrand}>${e.r.naam}</text>`).join('');
    svg.innerHTML = s + extra(X, Y);
  }
  window.Teken = { $, T, KLEUR, NAAM, nl, mix, pad, rond, ei, vak, woord, omrand, maat, bij, keuzes, vast, vel, beest, grafiek, f1, wijd };
})();
