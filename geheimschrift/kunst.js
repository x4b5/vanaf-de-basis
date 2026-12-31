/* De tekeningen als kopergravure: elke tint is een veld fijne lijnen, de schijf heeft stralen en ringen zoals op een oud bankbiljet, en elke prent ligt in een koperen plaat met een golvend lijnenspel.
   De tekencode zelf blijft gelijk. Zodra een tekening verandert, loopt graveer() er één keer langs. Alles waar je een waarde aan afleest, houdt zijn precieze rand. */
(function () {
  'use strict';
  const T = window.T, NS = 'http://www.w3.org/2000/svg', INKT = T.INKT;
  /* arcering: schuine lijnen die dikker en dunner worden, zoals een burijn ze trekt */
  const golf = (n, dik) => Array.from({ length: 2 }, (_, i) => `<path d="M-1 ${n * i + 2}Q${n} ${n * i + 2 - dik} ${2 * n + 1} ${n * i + 2}Q${n} ${n * i + 2 + dik} -1 ${n * i + 2}Z"/>`).join('');
  const pat = (id, n, dik, hoek, kleur, sterk) => `<pattern id="${id}" width="${2 * n}" height="${2 * n}" patternUnits="userSpaceOnUse" patternTransform="rotate(${hoek})"><g fill="${kleur}" fill-opacity="${sterk}" stroke="${kleur}" stroke-opacity="${sterk}" stroke-width=".35">${golf(n, dik)}</g></pattern>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${pat('k-schuin', 3.4, .9, -45, INKT, .5)}${pat('k-kruis', 3.4, .9, 45, INKT, .55)}${pat('k-licht', 4, .5, -45, INKT, .2)}${pat('k-wit', 3.4, .8, -45, '#fff', .55)}
    <pattern id="k-vel" width="64" height="5" patternUnits="userSpaceOnUse"><path d="M0 1.500H64" stroke="#8a7a44" stroke-opacity=".13" stroke-width=".7"/></pattern></defs></svg>`);
  const maak = (naam, o) => { const e = document.createElementNS(NS, naam); e.setAttribute('class', 'burijn'); e.setAttribute('pointer-events', 'none'); for (const a in o) e.setAttribute(a, o[a]); return e; };
  const kopie = (v, o) => { const z = v.cloneNode(false); z.removeAttribute('stroke'); z.removeAttribute('stroke-width'); z.setAttribute('class', 'burijn'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  const donker = k => { const m = /^#(..)(..)(..)$/.exec(k); return !!m && .3 * parseInt(m[1], 16) + .59 * parseInt(m[2], 16) + .11 * parseInt(m[3], 16) < 150; };

  /* stralen en ringen op de schijf, één keer getekend per maat, zodat draaien vlot blijft */
  let schijf = [0, '']; const stralen = m => {
    if (schijf[0] === m) return schijf[1]; const z = document.createElement('canvas'), S = 2.5; z.width = z.height = 2 * m * S; const c = z.getContext('2d'), buiten = m - 4; c.scale(S, S); c.translate(m, m); c.strokeStyle = INKT;
    const ring = (r, dik, sterk) => { c.globalAlpha = sterk; c.lineWidth = dik; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }, straal = (a, b, tel, dik, sterk) => { c.globalAlpha = sterk; c.lineWidth = dik; c.beginPath(); for (let i = 0; i < tel; i++) { const h = (i + .5) / tel * 2 * Math.PI; c.moveTo(Math.cos(h) * a, Math.sin(h) * a); c.lineTo(Math.cos(h) * b, Math.sin(h) * b); } c.stroke(); };
    [[buiten, buiten * .76], [buiten * .76, buiten * .52]].forEach(([a, b]) => { straal(b, a, a > buiten * .9 ? 208 : 156, .9, .15); straal(a * .945, a * .985, 312, .8, .55); ring(a * .94, .8, .5); ring(b * 1.03, .8, .5); }); const w = buiten * .52; ring(w * .93, 1.6, .5); ring(w * .9, .8, .5); ring(w * .8, .8, .5);
    return (schijf = [m, z.toDataURL()])[1];
  };

  function graveer(svg) {
    if (!svg.firstElementChild || svg.querySelector('.burijn')) return;
    [...svg.querySelectorAll('rect, circle')].forEach((v, i) => {
      const kl = v.getAttribute('fill') || '', n = a => +v.getAttribute(a) || 0; if (kl === 'none') return;
      if (v.tagName === 'circle') { // de witte kern van de schijf is de laatste cirkel: daar ligt het lijnenspel van alle ringen in één keer op
        const r = n('r'); if (r < 40 || kl !== T.WIT) return; const R = svg.viewBox.baseVal.width / 2; v.after(maak('image', { href: stralen(R), x: 0, y: 0, width: 2 * R, height: 2 * R })); return;
      }
      const b = n('width'), h = n('height'); if (i === 0) { v.after(kopie(v, { fill: 'url(#k-vel)' }), maak('rect', { x: 2.5, y: 2.5, width: Math.max(0, b - 5), height: Math.max(0, h - 5), rx: 3, fill: 'none', stroke: INKT, 'stroke-width': .8, 'stroke-opacity': .5 })); return; }
      if (b < 2 || h < 2) return; const rand = v.getAttribute('stroke');
      if (kl === T.WIT) { if (h > 60) v.after(maak('rect', { x: n('x') + 4, y: n('y') + 4, width: b - 8, height: h - 8, rx: 3, fill: 'none', stroke: INKT, 'stroke-width': .7, 'stroke-opacity': .6 })); return; }
      if (h > svg.viewBox.baseVal.height * .9) { v.after(kopie(v, { fill: 'url(#k-licht)' })); return; }
      const d = donker(kl), z = [kopie(v, { fill: `url(#${d ? 'k-wit' : 'k-licht'})` })];
      // de schaduwkant van een staaf: kruisarcering over de rechterhelft
      if (d) z.push(maak('rect', { x: n('x') + b * .5, y: n('y'), width: b * .5, height: h, rx: Math.min(2, b / 4), fill: 'url(#k-kruis)' }));
      if (!rand) z.push(kopie(v, { fill: 'none', stroke: INKT, 'stroke-width': .9 })); v.after(...z);
    });
  }
  const zet = T.zet; T.zet = (id, f, ...meer) => zet(id, b => { queueMicrotask(() => graveer(T.$(id))); return f(b); }, ...meer);
  const mav = T.$('mav-svg'), kijk = new MutationObserver(() => { graveer(mav); kijk.takeRecords(); }); kijk.observe(mav, { childList: true });

  /* de koperen plaat: golflijnen die elkaar kruisen, met een lichte kant waar de groef het licht vangt */
  const B = 96, bogen = (dy, k) => Array.from({ length: 8 }, (_, i) => { let d = ''; for (let x = 0; x <= B; x += 4) d += `${x ? 'L' : 'M'}${x} ${(B / 4 + Math.sin(x / B * 2 * Math.PI + i * Math.PI / 4) * 19 + dy).toFixed(1)}`; return `<path d="${d}" stroke="${k}"/>`; }).join('');
  const tegel = [0, 48].map(y => bogen(y + .8, '#ffe6cf') + bogen(y, '#7c3411')).join('');
  document.documentElement.style.setProperty('--koperplaat', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="96"><g fill="none" stroke-width=".7" stroke-opacity=".6">${tegel}</g></svg>`)}")`);
  document.documentElement.style.setProperty('--arcering', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="5" height="5"><path d="M-1 6L6 -1M-1 1L1 -1M4 6L6 4" stroke="${INKT}" stroke-opacity=".2" stroke-width=".7"/></svg>`)}")`);
  document.querySelectorAll('.plaat > svg').forEach(e => { const d = document.createElement('div'); d.className = 'koperplaat'; e.before(d); d.append(e); });
})();
