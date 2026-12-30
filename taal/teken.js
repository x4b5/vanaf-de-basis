/* Tekengereedschap. Alles wat klinkt of geschreven is, staat op een kleitegel.
   Vaste kleuren: klei = een klank of teken, blauw = de betekenis of klank is bekend, groen = een kind leert het, rood = verdwenen, turkoois = gekozen.
   Elke tekening krijgt de breedte van haar plek op het scherm als maat, zodat tekst overal even groot blijft. */
(function () {
  'use strict';
  const KLEI = '#e9bd8a', KLEIDONKER = '#b97a3f', BLAUW = '#2f55c4', GROEN = '#2c8a4b', ROOD = '#c8321f', GEKOZEN = '#5fd3e6', INKT = '#1a1f4d', VLAK = '#fbf1e4', GRIJS = '#8b8795', WIT = '#ffffff';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1));
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const tekst = (x, y, t, o = {}) => `<text x="${f1(x)}" y="${f1(y)}"${o.wit ? ' class="wit"' : ''}${o.anker ? ` text-anchor="${o.anker}"` : ''} style="font-size:${o.maat || 15}px;font-weight:${o.vet ? 600 : 400}">${t}</text>`;
  const lijn = (x1, y1, x2, y2, kleur = INKT, dik = 2, streep = '') => `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${kleur}" stroke-width="${dik}" stroke-linecap="round"${streep ? ` stroke-dasharray="${streep}"` : ''}/>`;
  const pad = (d, vul = 'none', kleur = INKT, dik = 2, meer = '') => `<path d="${d}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${meer}/>`;
  const rond = (x, y, r, vul, kleur = INKT, dik = 2) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}"/>`;
  const vak = (x, y, b, h, vul, r = 0, kleur = 'none', dik = 2) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(0, b))}" height="${f1(Math.max(0, h))}" rx="${r}" fill="${vul}" stroke="${kleur}" stroke-width="${dik}"/>`;
  // een oud teken als los plaatje; soort is 'pers' of 'lineair', h is de hoogte in pixels
  const teken = (soort, k, h = 34) => { const [b, d] = TEKENS[soort][k]; return `<svg class="oud" viewBox="-6 -88 ${b + 12} 110" style="height:${h}px;width:${f1(h * (b + 12) / 110)}px" aria-hidden="true"><path d="${d}"/></svg>`; };

  // zet(id, f): f(breedte) geeft { h, s }; tekent nu en bij elke verandering van het scherm
  const alles = []; let toets = false; // alleen wie met het toetsenbord werkt, houdt de focus na opnieuw tekenen
  addEventListener('keydown', () => { toets = true; }, true); addEventListener('pointerdown', () => { toets = false; }, true);
  function zet(id, f) {
    const svg = $(id);
    const doe = () => { const b = Math.round(svg.getBoundingClientRect().width); if (!b) return; const had = toets && document.activeElement && svg.contains(document.activeElement) ? document.activeElement.getAttribute('data-sleutel') : null, uit = f(b); svg.setAttribute('viewBox', `0 0 ${b} ${f1(uit.h)}`); svg.setAttribute('height', f1(uit.h)); svg.innerHTML = vak(0, 0, b, uit.h, VLAK, 14) + uit.s; if (had) { const e = svg.querySelector(`[data-sleutel="${had}"]`); if (e) e.focus({ preventScroll: true }); } };
    alles.push(doe); doe(); return doe;
  }
  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => alles.forEach(t => t())); });
  const bijMaat = f => { alles.push(f); f(); return f; };
  // klik(id, kenmerk, f): vangt klik en Enter/spatie op een onderdeel van een tekening
  function klik(id, kenmerk, f) {
    const doe = e => { const g = e.target.closest(`[data-${kenmerk}]`); if (g) { f(g.getAttribute('data-' + kenmerk)); return true; } };
    $(id).addEventListener('click', doe); $(id).addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && doe(e)) e.preventDefault(); });
  }
  const raak = (kenmerk, waarde, naam, aan) => `data-${kenmerk}="${waarde}" data-sleutel="${kenmerk}${waarde}" tabindex="0" role="button"${aan === undefined ? '' : ` aria-pressed="${aan}"`} aria-label="${naam}"`;
  function schuif(id, toon, na) {
    const s = $(id), o = $('o-' + id), bij = () => { const t = toon(+s.value); o.textContent = t; s.setAttribute('aria-valuetext', t); };
    s.addEventListener('input', () => { bij(); na(); }); bij();
    return { get v() { return +s.value; } };
  }
  // een rij knoppen waarvan er één gekozen is
  function rij(id, namen, na, begin) {
    const el = $(id); el.innerHTML = namen.map(([k, n]) => `<button type="button" data-kies="${k}" aria-pressed="${k === begin}">${n}</button>`).join('');
    const kies = k => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kies === k));
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { kies(b.dataset.kies); na(b.dataset.kies); } }); return kies;
  }
  window.T = { KLEI, KLEIDONKER, BLAUW, GROEN, ROOD, GEKOZEN, INKT, VLAK, GRIJS, WIT, $, f1, nl, tekst, lijn, pad, rond, vak, teken, zet, bijMaat, klik, raak, schuif, rij };
})();
