/* Noten in de tekst. De bronnen staan als lijst onder aan de pagina (ol.noten), een noot in de zin is een lege link daarheen:
   <a class="noot" href="#n-naam"></a>. Dit script zet het nummer erin en laat bij een klik de bron naast de zin zien. Uitleg in README.md. */
(function () {
  'use strict';
  const lijst = document.querySelector('ol.noten'); if (!lijst) return;
  const SOORT = { vak: 'Door vakgenoten beoordeeld onderzoek', hand: 'Uit de eerste hand: iemand die erbij was', naslag: 'Naslagwerk, boek, museum of journalist', eigen: 'Eigen schatting of keuze van deze pagina' };
  const bron = {}; [...lijst.children].forEach((li, i) => {
    bron[li.id] = { li, nr: i + 1, soort: li.dataset.soort, html: li.innerHTML };
    li.innerHTML = `<span class="nootlabel">${SOORT[li.dataset.soort]}</span><span>${li.innerHTML}</span>`;
  });
  const bronVan = a => bron[a.getAttribute('href').slice(1)];
  function nummer(waar) {
    waar.querySelectorAll('a.noot:empty').forEach(a => { const b = bronVan(a); if (!b) { console.warn('Noot zonder bron:', a.getAttribute('href')); return; } a.textContent = b.nr; a.dataset.soort = b.soort; a.setAttribute('aria-label', `Noot ${b.nr}: ${SOORT[b.soort].toLowerCase()}`); a.setAttribute('aria-expanded', 'false'); a.setAttribute('role', 'button'); });
  }
  nummer(document); new MutationObserver(l => { if (l.some(m => m.addedNodes.length)) nummer(document.body); }).observe(document.body, { childList: true, subtree: true });

  const telling = document.querySelector('.notentelling');
  if (telling) Object.keys(SOORT).forEach(s => { const n = Object.values(bron).filter(b => b.soort === s).length; if (!n) return; const li = document.createElement('li'); li.dataset.soort = s; li.innerHTML = `<b>${n}</b><span>${SOORT[s]}</span>`; telling.append(li); });

  let kaart = null, van = null;
  function sluit(terug) { if (!kaart) return; kaart.remove(); kaart = null; van.setAttribute('aria-expanded', 'false'); if (terug) van.focus({ preventScroll: true }); van = null; }
  function open(a) {
    const b = bronVan(a); if (!b) return; const zelfde = van === a; sluit(); if (zelfde) return;
    van = a; a.setAttribute('aria-expanded', 'true'); kaart = document.createElement('div'); kaart.className = 'nootkaart'; kaart.tabIndex = -1; kaart.setAttribute('role', 'dialog'); kaart.setAttribute('aria-label', 'Noot ' + b.nr);
    kaart.innerHTML = `<p class="nootsoort">${b.nr}. ${SOORT[b.soort]}</p><p>${b.html}</p><p><a href="#${b.li.id}" class="nootlijst">Alle noten</a></p><button type="button" aria-label="Sluit">×</button>`;
    document.body.append(kaart);
    const r = a.getBoundingClientRect(), k = kaart.getBoundingClientRect(), breed = document.documentElement.clientWidth, onder = r.bottom + 10 + k.height < innerHeight || r.top < k.height + 10;
    kaart.style.left = Math.max(12, Math.min(r.left + scrollX - 20, breed - k.width - 12)) + 'px'; kaart.style.top = (onder ? r.bottom + 10 : r.top - k.height - 10) + scrollY + 'px';
    kaart.querySelector('button').addEventListener('click', () => sluit(true)); kaart.querySelector('.nootlijst').addEventListener('click', () => sluit()); kaart.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => { const a = e.target.closest('a.noot'); if (a) { e.preventDefault(); open(a); } else if (kaart && !kaart.contains(e.target)) sluit(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') sluit(true); else if (e.key === ' ' && e.target.matches?.('a.noot')) { e.preventDefault(); open(e.target); } });
  addEventListener('resize', () => { if (kaart && !kaart.contains(document.activeElement)) sluit(); });
})();
