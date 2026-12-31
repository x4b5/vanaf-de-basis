/* Minder terugvegen op een telefoon. Hoe het werkt staat in README.md in deze map.
   1. Een vaste knop met de inhoud van de pagina, en na een sprong een knop terug naar waar je was.
   2. Een kijkraam: draai je aan een knop terwijl de tekening buiten beeld staat, dan zie je haar klein in beeld. */
(function () {
  'use strict';
  const smal = matchMedia('(max-width: 700px), (pointer: coarse) and (max-height: 500px)');
  const maak = (soort, klas, tekst) => { const e = document.createElement(soort); if (klas) e.className = klas; if (tekst) e.textContent = tekst; if (soort === 'button') e.type = 'button'; return e; };
  const zicht = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const boven = e => e.getBoundingClientRect().top + scrollY;

  /* ---------- 1. inhoud ---------- */
  // een klein rondje zonder woord, zodat de knop weinig van een tekening bedekt
  const vak = maak('div', 'tel-knoppen'), open = maak('button', 'tel-inhoud', '☰'), terug = maak('button', 'tel-terug', '↩ Terug');
  open.setAttribute('aria-label', 'Inhoud'); terug.hidden = true; terug.setAttribute('aria-label', 'Terug naar waar je was'); open.setAttribute('aria-haspopup', 'dialog'); vak.append(terug, open);
  const blad = maak('dialog', 'tel-blad'), kop = maak('div', 'tel-boven'), lijst = maak('ol'); blad.setAttribute('aria-label', 'Inhoud van deze pagina');
  const naarBoven = maak('button', '', '↑ Begin'), dicht = maak('button', 'tel-dicht', 'Sluit');
  const deur = document.querySelector('a.terug, a[href="../"]');
  if (deur) { const a = maak('a', '', 'Alle onderwerpen'); a.href = deur.getAttribute('href'); kop.append(a); }
  kop.append(naarBoven, dicht); blad.append(kop, lijst);

  let punten = [], vorige = null, sprong = 0;
  // de kopjes; is een onderdeel langer dan zes schermen, dan ook de tussenkopjes daarvan
  function kopjes() {
    const goed = h => zicht(h) && h.textContent.trim() && !h.closest('dialog, [hidden], .tel-blad') && !h.closest('details:not([open])');
    const alle = [...document.querySelectorAll('main h2, footer h2')].filter(goed), einde = document.documentElement.scrollHeight, uit = [];
    alle.forEach((h, i) => {
      uit.push({ h }); const van = boven(h), tot = i + 1 < alle.length ? boven(alle[i + 1]) : einde;
      if (tot - van > innerHeight * 6) document.querySelectorAll('main h3').forEach(k => { const y = boven(k); if (y > van && y < tot && goed(k) && !k.closest('figure, .proef, details, button, label')) uit.push({ h: k, sub: true }); });
    });
    return uit;
  }
  const tekstVan = h => { const k = h.cloneNode(true); [...h.children].forEach((e, i) => { if (getComputedStyle(e).display !== 'inline') k.children[i].after(' '); }); k.querySelectorAll('svg, button, [aria-hidden=true]').forEach(e => e.remove()); return k.textContent.replace(/\s+/g, ' ').trim(); };
  function spring(y) { vorige = scrollY; scrollTo({ top: y, behavior: 'instant' }); toonTerug(); }
  function toonTerug() { terug.hidden = false; sprong = Date.now(); }
  function toon() {
    punten = kopjes(); lijst.textContent = ''; let nu = -1;
    punten.forEach((p, i) => { if (boven(p.h) <= scrollY + innerHeight * 0.4) nu = i; });
    punten.forEach((p, i) => {
      const li = maak('li', p.sub ? 'sub' : ''), b = maak('button', '', tekstVan(p.h)); if (i === nu) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', () => {
        blad.close(); const deel = p.h.closest('section, article'), doel = deel && boven(p.h) - boven(deel) < 160 && boven(p.h) >= boven(deel) && deel.querySelector('h2, h3') === p.h ? deel : p.h;
        vorige = scrollY; doel.scrollIntoView({ block: 'start', behavior: 'instant' });
        // blijft er een balk bovenin plakken, dan hoort het kopje daaronder
        const t = p.h.getBoundingClientRect(), dek = document.elementsFromPoint(innerWidth / 2, Math.max(1, t.top + 4)).find(e => !e.contains(p.h) && !p.h.contains(e) && plakt(e));
        if (t.top < 4 || dek) scrollBy({ top: t.top - (dek ? dek.getBoundingClientRect().bottom : 0) - 14, behavior: 'instant' });
        toonTerug();
      });
      li.append(b); lijst.append(li);
    });
    blad.showModal(); lijst.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
  }
  const plakt = e => { for (; e && e !== document.body; e = e.parentElement) if (/sticky|fixed/.test(getComputedStyle(e).position)) return true; return false; };
  open.addEventListener('click', toon); dicht.addEventListener('click', () => blad.close());
  blad.addEventListener('click', e => { if (e.target === blad) blad.close(); });
  naarBoven.addEventListener('click', () => { blad.close(); spring(0); });
  terug.addEventListener('click', () => { const y = vorige; vorige = null; terug.hidden = true; if (y !== null) scrollTo({ top: y, behavior: 'instant' }); });
  // ook na een gewone link binnen de pagina kun je terug
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (a && smal.matches && a.hash.length > 1) { vorige = scrollY; toonTerug(); } }, true);

  // de knop staat boven een balk die de pagina zelf onderin heeft
  const aantal = () => [...document.querySelectorAll('main h2')].filter(zicht).length;
  function plaats() {
    if (!smal.matches) return;
    let op = 0; document.querySelectorAll('.balk, #balk, .stand').forEach(b => { const s = getComputedStyle(b), r = b.getBoundingClientRect(); if (/fixed|sticky/.test(s.position) && s.visibility !== 'hidden' && r.height && r.bottom > innerHeight - 30 && r.top > innerHeight / 2 && r.top < innerHeight) op = Math.max(op, innerHeight - r.top); });
    document.documentElement.style.setProperty('--tel-op', Math.round(op) + 'px');
    vak.hidden = document.documentElement.scrollHeight < innerHeight * 5 || aantal() < 3;
    if (!terug.hidden && Date.now() - sprong > 30000) terug.hidden = true;
  }

  /* ---------- 2. kijkraam ---------- */
  let raam = null, bron = null, knop = null, klok = 0, volg = null, wacht = null, beeld = 0;
  const hoog = e => e.getBoundingClientRect().height > 90 && zicht(e);
  const inBeeld = e => { const r = e.getBoundingClientRect(); return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.min(r.height, innerHeight); };
  function sluit() { clearTimeout(klok); volg?.disconnect(); volg = null; raam?.remove(); raam = null; bron = null; }
  function kopie() {
    beeld = 0; if (!bron || !bron.isConnected) return sluit();
    let k;
    if (bron.tagName === 'CANVAS') { k = document.createElement('canvas'); k.width = bron.width; k.height = bron.height; try { k.getContext('2d').drawImage(bron, 0, 0); } catch { return sluit(); } }
    else { k = bron.cloneNode(true); if (!k.getAttribute('viewBox')) k.setAttribute('viewBox', `0 0 ${bron.clientWidth} ${bron.clientHeight}`); k.setAttribute('preserveAspectRatio', 'xMidYMid meet'); k.removeAttribute('tabindex'); k.querySelectorAll('[tabindex]').forEach(e => e.removeAttribute('tabindex')); }
    raam.replaceChildren(k); if (!raam.isConnected) bron.after(raam);
  }
  function laatZien(teken) {
    if (bron !== teken) {
      sluit(); bron = teken; raam = maak('div', 'tel-raam open ' + (knop.getBoundingClientRect().top > innerHeight * 0.45 ? 'boven' : 'onder')); raam.setAttribute('aria-hidden', 'true');
      raam.style.background = [bron, bron.parentElement, bron.parentElement?.parentElement].map(e => e && getComputedStyle(e).backgroundColor).find(c => c && !/, 0\)|transparent/.test(c)) || '#fff';
      volg = new MutationObserver(() => { beeld ||= requestAnimationFrame(kopie); }); volg.observe(bron, { subtree: true, childList: true, attributes: true, characterData: true }); kopie();
    } else if (bron.tagName === 'CANVAS') beeld ||= requestAnimationFrame(kopie);
    clearTimeout(klok); klok = setTimeout(sluit, 2500);
  }
  // welke tekening verandert er als je draait? Alleen tekeningen in hetzelfde onderdeel tellen.
  function gedraaid(e) {
    const k = e.target; if (!smal.matches || !k.matches?.('input[type=range]')) return;
    if (knop === k && bron) { if (inBeeld(bron) > 0.6) sluit(); else laatZien(bron); return; }
    knop = k; const deel = k.closest('figure, .proef, section, article') || document.body, groot = k.closest('section, article') || deel, raak = new Set();
    wacht?.disconnect(); wacht = new MutationObserver(l => l.forEach(m => { const n = m.target.nodeType === 1 ? m.target : m.target.parentElement, s = n?.closest('svg, canvas'); if (s) raak.add(s.ownerSVGElement || s); })); const deze = wacht;
    wacht.observe(groot, { subtree: true, childList: true, attributes: true, characterData: true });
    setTimeout(() => {
      deze.disconnect(); if (knop !== k) return;
      deel.querySelectorAll('canvas').forEach(c => raak.add(c));
      const kan = [...raak].filter(s => s.isConnected && !s.closest('.tel-raam') && hoog(s)); if (!kan.length || kan.some(s => inBeeld(s) > 0.6)) { knop = null; return; }
      const y = boven(k), afstand = s => Math.min(Math.abs(boven(s) - y), Math.abs(boven(s) + s.getBoundingClientRect().height - y));
      kan.sort((a, b) => afstand(a) - afstand(b)); if (afstand(kan[0]) < innerHeight * 1.5) laatZien(kan[0]); else knop = null;
    }, 90);
  }

  document.body.append(vak, blad); plaats();
  // niet meteen bij het inladen een kijkraam tonen, alleen als je zelf draait
  document.addEventListener('input', gedraaid, true);
  let t = 0; addEventListener('scroll', () => { if (bron && inBeeld(bron) > 0.6) sluit(); if (!t) t = setTimeout(() => { t = 0; plaats(); }, 200); }, { passive: true });
  addEventListener('resize', plaats); document.addEventListener('click', () => setTimeout(plaats, 300)); addEventListener('load', plaats);
})();
