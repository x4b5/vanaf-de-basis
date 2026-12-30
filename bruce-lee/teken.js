/* Tekengereedschap. Geel met een zwarte streep is Bruce Lee, blauw is water of iets wat meegeeft, rood is raak, grijs is de ander.
   Mensen zijn dikke, ronde lijnen van gewricht naar gewricht, zonder gezicht. Elke tekening krijgt de breedte van haar plek op het scherm
   als maat, zodat tekst overal even groot blijft. */
(function () {
  'use strict';
  const GEEL = '#fcc41a', WATER = '#3d9fe0', ROOD = '#d6362a', INKT = '#1a1512', VLAK = '#fff8e3', BLEEK = '#e9dfc4', GRIJS = '#a39c8f', WIT = '#ffffff';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}"${o.wit ? ' class="wit"' : ''}${o.anker ? ` text-anchor="${o.anker}"` : ''} style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}">${t}</text>`;
  const lijn = (x1, y1, x2, y2, kleur = INKT, dik = 2, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"${streep ? ` stroke-dasharray="${streep}"` : ''}/>`;
  const pad = (d, vul = 'none', kleur = INKT, dik = 2, meer = '') => `<path d="${d}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${meer}/>`;
  const rond = (x, y, r, vul, kleur = INKT, dik = 2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}"/>`;
  const vak = (x, y, b, h, vul, r = 0, kleur = 'none', dik = 2) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}"/>`;
  /* mens: gewrichten in delen van de lengte h, gemeten vanaf de grond tussen de voeten. zij = 1 kijkt naar rechts, -1 naar links.
     draai kantelt het hele lichaam om de hak (in radialen, naar achteren). rood: namen van ledematen die meedoen. */
  const HOUDING = {
    klaar: { v1: [.17, 0], k1: [.17, .25], v2: [-.2, 0], k2: [-.07, .26], h: [-.02, .47], n: [.02, .8], e1: [.17, .66], p1: [.27, .8], e2: [.1, .62], p2: [.17, .78], kop: [.06, .9] },
    stoot: { v1: [.2, 0], k1: [.21, .25], v2: [-.27, 0], k2: [-.12, .24], h: [.03, .46], n: [.1, .78], e1: [.26, .74], p1: [.43, .75], e2: [.12, .6], p2: [.18, .74], kop: [.14, .89] },
    staat: { v1: [.04, 0], k1: [.04, .25], v2: [-.03, 0], k2: [-.03, .25], h: [0, .5], n: [0, .82], e1: [.05, .64], p1: [.04, .47], e2: [-.05, .64], p2: [-.04, .47], kop: [.02, .92] },
    breed: { v1: [.06, 0], k1: [.09, .25], v2: [-.24, 0], k2: [-.12, .25], h: [-.03, .48], n: [0, .8], e1: [.07, .63], p1: [.07, .47], e2: [-.07, .63], p2: [-.07, .47], kop: [.02, .9] }
  };
  function mens(x, y, h, pose, o = {}) {
    const p = typeof pose === 'string' ? HOUDING[pose] : pose, zij = o.zij || 1, vul = o.vul || GRIJS, w = h * .075, d = o.draai || 0, c = Math.cos(d), s = Math.sin(d), as = p.v2[0];
    const P = q => { const a = q[0] - as, b = q[1]; return [x + zij * h * (as + a * c - b * s), y - h * (a * s + b * c) - w / 2]; };
    const L = (...k) => 'M' + k.map(q => P(p[q]).map(f1).join(' ')).join('L');
    const deel = (naam, dd, dik) => pad(dd, 'none', INKT, dik + 5) + pad(dd, 'none', (o.rood || []).includes(naam) ? ROOD : vul, dik) + (o.streep ? pad(dd, 'none', INKT, 3) : '');
    const [kx, ky] = P(p.kop), [vx, vy] = P(p.p1);
    return deel('arm', L('n', 'e2', 'p2'), w * .8) + deel('benen', L('h', 'k2', 'v2'), w) + deel('benen', L('h', 'k1', 'v1'), w) + deel('heup', L('h', 'n'), w * 1.6) + rond(kx, ky, h * .072, o.kop || vul, INKT, 2.5) + deel(o.rood && o.rood.includes('schouder') ? 'schouder' : 'arm', L('n', 'e1'), w * .85) + deel('arm', L('e1', 'p1'), w * .8) + rond(vx, vy, w * .55, o.vuist || vul, INKT, 2.5);
  }
  // breekt een zin af op een breedte in pixels
  function regels(t, breed, maat) { const uit = []; let r = ''; t.split(' ').forEach(w => { if (r && Helder.wijd(r + ' ' + w, 400) * maat > breed) { uit.push(r); r = w; } else r = r ? r + ' ' + w : w; }); uit.push(r); return uit; }

  // zet(id, f): f(breedte) geeft { h, s }; tekent nu en bij elke verandering van het scherm
  const alles = []; let toets = false; // alleen wie met het toetsenbord werkt, houdt de focus na opnieuw tekenen
  addEventListener('keydown', () => { toets = true; }, true); addEventListener('pointerdown', () => { toets = false; }, true);
  function zet(id, f) {
    const svg = $(id);
    const teken = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const had = toets && document.activeElement && svg.contains(document.activeElement) ? document.activeElement.getAttribute('data-sleutel') : null, uit = f(b); svg.setAttribute('viewBox', `0 0 ${b} ${f1(uit.h)}`); svg.setAttribute('height', f1(uit.h)); svg.innerHTML = vak(0, 0, b, uit.h, VLAK, 14) + uit.s; if (had) { const e = svg.querySelector(`[data-sleutel="${had}"]`); if (e) e.focus({ preventScroll: true }); } };
    alles.push(teken); teken(); return teken;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });
  // klik(id, kenmerk, f): vangt klik en Enter/spatie op een onderdeel van een tekening
  function klik(id, kenmerk, f) {
    const doe = e => { const g = e.target.closest(`[data-${kenmerk}]`); if (g) { f(g.getAttribute('data-' + kenmerk)); return true; } };
    $(id).addEventListener('click', doe); $(id).addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && doe(e)) e.preventDefault(); });
  }
  const raak = (kenmerk, waarde, naam) => `data-${kenmerk}="${waarde}" data-sleutel="${kenmerk}${waarde}" tabindex="0" role="button" aria-label="${naam}"`;
  function schuif(id, toon, na) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(); }); bij();
    return { get v() { return +s.value; } };
  }
  // een rij knoppen waarvan er één gekozen is
  function rij(id, namen, na, begin) {
    const el = $(id); el.innerHTML = namen.map(([k, n]) => `<button type="button" data-kies="${k}" aria-pressed="${k === begin}">${n}</button>`).join('');
    const zet = k => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kies === k));
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { zet(b.dataset.kies); na(b.dataset.kies); } }); return zet;
  }
  window.T = { GEEL, WATER, ROOD, INKT, VLAK, BLEEK, GRIJS, WIT, HOUDING, $, f1, nl, tekst, lijn, pad, rond, vak, mens, regels, zet, klik, raak, schuif, rij };
})();
