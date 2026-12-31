/* Het droomdagboek. Alles blijft in de browser van de lezer; je kunt het als tekst meenemen of wissen. */
(function () {
  'use strict';
  const { $, INK, ROZE, GEEL, svg, zeg, balk, stip, opnieuw, keuze } = window.Teken, B = window.Bewaar, S = ['Een droom met inhoud', 'Wel gedroomd, inhoud weg', 'Niets'], K = [ROZE, '#ffd9e8', '#efe6ee']; let k = -1;
  const lijst = () => B.get('dagboek') || [], vandaag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const zet = keuze($('dag-soort'), S, i => { k = i; });
  $('dag-bewaar').addEventListener('click', () => {
    if (k < 0) { $('dag-tekst').textContent = 'Kies eerst wat je vanochtend nog wist.'; return; }
    const l = lijst().filter(x => x.d !== vandaag()); l.push({ d: vandaag(), k, t: $('dag-in').value.trim() }); l.sort((a, b) => a.d < b.d ? -1 : 1); B.zet('dagboek', l); $('dag-in').value = ''; zet(-1); k = -1;
  });
  $('dag-mee').addEventListener('click', () => { const l = lijst(); if (!l.length) { $('dag-tekst').textContent = 'Je dagboek is nog leeg.'; return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([l.map(x => `${x.d}\n${S[x.k]}\n${x.t}\n`).join('\n')], { type: 'text/plain' })); a.download = 'droomdagboek.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  function teken() {
    const l = lijst().slice(-14), el = $('p-dag'), W = svg(el, 74), c = Math.min(46, W / 14); let s = ''; for (let i = 0; i < 14; i++) { const x = l[i]; s += balk(i * c + 2, 6, c - 4, c - 4, x ? K[x.k] : '#fff', 4, `stroke="${INK}" stroke-width="${x ? 2 : 1}" ${x ? '' : 'stroke-dasharray="3 4" opacity=".45"'}`); if (x && x.k === 1) s += zeg('?', i * c + c / 2, c / 2 + 9, { anker: 'middle', maat: 16, vet: true }); } el.innerHTML = s;
    const a = lijst(), n = a.length, m = a.filter(x => x.k === 0).length; $('dag-tekst').textContent = n ? `${n} ${n === 1 ? 'ochtend' : 'ochtenden'} genoteerd, waarvan ${m} met een droom die je kon navertellen (${Math.round(m / n * 100)} procent). In een onderzoek onder 204 Italianen was dat gemiddeld 58 procent.${n < 7 ? ' Na een week zegt jouw percentage pas iets.' : ''}` : 'Nog leeg. Vul het in voordat je opstaat, of in elk geval voordat je je telefoon bekijkt.';
    $('dag-lijst').innerHTML = ''; a.slice(-5).reverse().filter(x => x.t).forEach(x => { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = new Date(x.d + 'T12:00').toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' }) + ' '; p.append(b, x.t); $('dag-lijst').append(p); });
  }
  addEventListener('gemeten', teken); opnieuw(teken);
})();
