/* Newtons beslissende proef: laat één kleur door een gaatje en breek haar nog eens. De hoeken zijn uitvergroot. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), svg = $('nw-svg'); if (!svg) return;
  const K = [['rood', '#ff3b30'], ['oranje', '#ff9500'], ['geel', '#ffe23d'], ['groen', '#34c759'], ['blauw', '#2f8cff'], ['indigo', '#5a4fe0'], ['violet', '#a64dff']];
  const s = $('nw-draai'), P1 = [96, 78], GAT = [212, 118], P2 = [262, 0], MUUR = 388; let stand = 'een';
  const straal = (a, b, k, d = 3) => `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="${k}" stroke-width="${d}" stroke-linecap="round"/>`, prisma = (x, y) => `<path d="M${x} ${y - 24}L${x + 22} ${y + 16}H${x - 22}Z" fill="#cfe6ff" fill-opacity=".38" stroke="#e9f3ff" stroke-width="1.8" stroke-linejoin="round"/>`;
  function teken() {
    const n = +s.value; let h = '<rect width="400" height="250" rx="14" fill="#241432"/><rect width="12" height="250" fill="#7b6a8c"/><rect x="' + MUUR + '" width="12" height="250" fill="#f3edf7"/>';
    h += '<rect y="52" width="12" height="7" fill="#fff"/>' + straal([12, 55.5], P1, '#fff', 5);
    const y0 = GAT[1], af = 11;
    if (stand === 'een') {
      K.forEach((k, i) => { const y = y0 + (i - n) * af; h += straal(P1, [GAT[0], y], k[1]); });
      h += prisma(P1[0], P1[1]) + `<rect x="${GAT[0]}" y="26" width="8" height="${y0 - 30}" fill="#c9a26b"/><rect x="${GAT[0]}" y="${y0 + 4}" width="8" height="${216 - y0}" fill="#c9a26b"/>`;
      const helling = (y0 - P1[1]) / (GAT[0] - P1[0]), y2 = y0 + helling * (P2[0] - GAT[0]), eind = y2 + 30 + n * 9; h += straal([GAT[0], y0], [P2[0], y2], K[n][1], 4) + straal([P2[0], y2], [MUUR, eind], K[n][1], 4) + prisma(P2[0], y2) + `<circle cx="${MUUR + 1}" cy="${eind}" r="8" fill="${K[n][1]}" stroke="#241432" stroke-width="1.5"/>`;
      h += `<text x="${P1[0]}" y="26" text-anchor="middle" class="nw">prisma 1</text><text x="${GAT[0] + 4}" y="20" text-anchor="middle" class="nw">plank met gaatje</text><text x="${P2[0] + 34}" y="${y2 - 16}" class="nw">prisma 2</text>`;
      $('nw-tekst').textContent = `Je laat alleen ${K[n][0]} door. Het tweede prisma buigt het licht nog eens af, maar het blijft ${K[n][0]}. ${n === 0 ? 'Rood buigt het minst van allemaal.' : n === 6 ? 'Violet buigt het meest van allemaal, ook de tweede keer.' : 'Hoe verder je naar violet schuift, hoe sterker het buigt.'}`;
    } else {
      const L = 212; K.forEach((k, i) => { const y = 78 + i * 13; h += straal(P1, [L, y], k[1], 4) + straal([L, y], [MUUR, 117], k[1], 4); });
      h += prisma(P1[0], P1[1]) + `<ellipse cx="${L}" cy="117" rx="12" ry="58" fill="#cfe6ff" fill-opacity=".38" stroke="#e9f3ff" stroke-width="1.8"/><circle cx="${MUUR + 1}" cy="117" r="10" fill="#fff" stroke="#241432" stroke-width="2"/><text x="${P1[0]}" y="26" text-anchor="middle" class="nw">prisma</text><text x="${L}" y="46" text-anchor="middle" class="nw">lens</text><text x="${MUUR - 10}" y="92" text-anchor="end" class="nw">wit</text>`;
      $('nw-tekst').textContent = 'Een lens brengt alle kleuren weer op één plek. Daar is het wit terug. Wit licht is dus geen aparte kleur, maar alle kleuren bij elkaar.';
    }
    svg.innerHTML = h; $('o-nw-draai').textContent = K[n][0]; s.closest('.nw-schuif').style.visibility = stand === 'een' ? '' : 'hidden';
    document.querySelectorAll('#nw-kies button').forEach(b => b.setAttribute('aria-pressed', b.dataset.stand === stand));
  }
  s.addEventListener('input', teken); $('nw-kies').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stand = b.dataset.stand; teken(); } }); teken();
})();
