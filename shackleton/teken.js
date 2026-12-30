/* Tekengereedschap. Oranje is de ploeg van Shackleton, paars de ploeg in de Rosszee, bruin is hout, geel de zon, rood gevaar.
   Elke tekening krijgt de breedte van haar plek op het scherm als maat, zodat tekst overal even groot blijft. */
(function () {
  'use strict';
  const ORANJE = '#f07a1a', PAARS = '#7d4bb5', HOUT = '#7a4a28', LICHTHOUT = '#c99663', GEEL = '#ffc933', ROOD = '#d12f3c', INKT = '#16242e', ZEE = '#9fd0e0', DIEP = '#4f93ae', IJS = '#f4fbfa', LAND = '#dfe3d6', VLAK = '#e6f3f1', BLEEK = '#a9c4c4', GRIJS = '#7b8b92', WIT = '#ffffff';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}"${o.wit ? ' class="wit"' : ''}${o.anker ? ` text-anchor="${o.anker}"` : ''} style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}">${t}</text>`;
  const lijn = (x1, y1, x2, y2, kleur = INKT, dik = 2, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"${streep ? ` stroke-dasharray="${streep}"` : ''}/>`;
  const pad = (d, vul = 'none', kleur = INKT, dik = 2, meer = '') => `<path d="${d}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${meer}/>`;
  const rond = (x, y, r, vul, kleur = INKT, dik = 2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}"/>`;
  const vak = (x, y, b, h, vul, r = 0, kleur = 'none', dik = 2) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}"/>`;
  // (x, y) is de grond onder de voeten, h de hoogte
  const figuur = (x, y, h, vul = WIT, kleur = INKT) => pad(`M${f1(x - h * 0.2)} ${f1(y)}L${f1(x - h * 0.15)} ${f1(y - h * 0.58)}Q${f1(x)} ${f1(y - h * 0.74)} ${f1(x + h * 0.15)} ${f1(y - h * 0.58)}L${f1(x + h * 0.2)} ${f1(y)}Z`, vul, kleur) + rond(x, y - h * 0.84, h * 0.13, vul, kleur);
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
  // kaarten: pool() kijkt recht op de zuidpool, vlak() is een gewone kaart van een klein gebied
  const pool = (cx, cy, s, draai = 0) => (l, b) => { const r = Math.tan((90 + b) * Math.PI / 360) * s, a = (l - draai) * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
  const plat = (l0, b0, s, mid) => { const c = Math.cos(mid * Math.PI / 180); return (l, b) => [(l - l0) * c * s, (b0 - b) * s]; };
  const kust = (lijst, p, vul = LAND, kleur = GRIJS, dik = 1.2) => lijst.map(k => pad('M' + k.map(q => p(q[0], q[1]).map(f1).join(' ')).join('L') + 'Z', vul, kleur, dik)).join('');
  // een route: lijst van [lengte, breedte]
  const route = (r, p, kleur = ORANJE, dik = 4, streep = '') => pad('M' + r.map(q => p(q[0], q[1]).map(f1).join(' ')).join('L'), 'none', kleur, dik, streep ? `stroke-dasharray="${streep}"` : '');
  // een naam met een licht randje, zodat hij op elke ondergrond leest
  const naam = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}"${o.anker ? ` text-anchor="${o.anker}"` : ''} style="font-size:${o.maat || 15}px;font-weight:${o.vet === 0 ? 400 : 600};paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round">${t}</text>`;
  const bol = (x, y, kleur = ORANJE, r = 8) => rond(x, y, r, kleur, WIT, 2.5);
  // afstand in zeemijl
  const mijl = (a, b) => { const g = Math.PI / 180, h = Math.sin((b[1] - a[1]) * g / 2) ** 2 + Math.cos(a[1] * g) * Math.cos(b[1] * g) * Math.sin((b[0] - a[0]) * g / 2) ** 2; return 2 * Math.asin(Math.sqrt(h)) / g * 60; };
  const raam = (b, h, s, vul = ZEE) => `<clipPath id="r${++nr}"><rect width="${b}" height="${f1(h)}" rx="6"/></clipPath><g clip-path="url(#r${nr})">${vak(0, 0, b, h, vul)}${s}</g>`; let nr = 0;
  window.T = { ORANJE, PAARS, HOUT, LICHTHOUT, GEEL, ROOD, INKT, ZEE, DIEP, IJS, LAND, VLAK, BLEEK, GRIJS, WIT, pool, plat, kust, route, naam, bol, mijl, raam, $, f1, nl, tekst, lijn, pad, rond, vak, figuur, regels, zet, klik, raak, schuif, rij };
})();
