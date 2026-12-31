/* De tekeningen als geblazen glas: elke bobbel krijgt een lichtstreep van het raam en een gloed aan de overkant, snoeren zijn glazen kralen, en vlakken hebben een lichte binnenrand.
   Geladen vóór teken.js: het gereedschap daar vraagt hier om de glans. Alleen losse streken licht, geen filters en bijna geen verlopen, want de camera vliegt er doorheen. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', f = n => Number(n.toFixed(1)), DONKER = new Set(['#3d1230', '#43238f', '#8f1129', '#a86f00', '#075a51', '#2f468f', '#42556b', '#3c7420', '#7a2c00']);
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="k-glas" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".42" stop-color="#fff" stop-opacity=".06"/><stop offset=".72" stop-color="#3d1230" stop-opacity="0"/><stop offset="1" stop-color="#3d1230" stop-opacity=".26"/></radialGradient>
    <linearGradient id="k-buis"><stop offset="0" stop-color="#3d1230" stop-opacity=".22"/><stop offset=".2" stop-color="#fff" stop-opacity=".1"/><stop offset=".34" stop-color="#fff" stop-opacity=".75"/><stop offset=".48" stop-color="#fff" stop-opacity=".08"/><stop offset=".8" stop-color="#3d1230" stop-opacity=".04"/><stop offset="1" stop-color="#3d1230" stop-opacity=".26"/></linearGradient></defs></svg>`);
  const boog = (x, y, r, plat, a, b, dik, sterk) => { const p = h => `${f(x + Math.cos(h) * r)} ${f(y + Math.sin(h) * r * plat)}`; return `<path d="M${p(a)}A${f(r)} ${f(r * plat)} 0 0 1 ${p(b)}" fill="none" stroke="#fff" stroke-opacity="${sterk}" stroke-width="${f(dik)}" stroke-linecap="round"/>`; };
  window.Glas = {
    bol(x, y, r, plat = 1, groot = false) { if (r < 9) return ''; const breed = r > 150 ? r * .035 : r * .15, q = r > 150 ? .9 : .68; return (groot ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * plat)}" fill="url(#k-glas)"/>` : '') + boog(x, y, r * q, plat, 3.35, 4.45, breed, r > 150 ? .75 : .8) + (r > 15 ? boog(x, y, r * (q + .06), plat, .35, 1.25, breed * .7, .42) : ''); },
    snoer: (d, maat, stap) => maat < 9 ? '' : `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".78" stroke-width="${f(maat * .3)}" stroke-dasharray="0 ${f(stap)}" stroke-linecap="round" transform="translate(${f(-maat * .17)} ${f(-maat * .2)})"/>`,
    vlak: (d, dik) => `<path d="${d}" fill="url(#k-glas)"/><path d="${d}" fill="none" stroke="#fff" stroke-opacity=".42" stroke-width="${f(dik * 3)}" stroke-linejoin="round"/>`,
    staaf: (d, kleur, dik) => dik < 6 || DONKER.has(kleur) || kleur === 'none' ? '' : `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="${f(dik * .22)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${f(-dik * .16)} ${f(-dik * .18)})"/>`
  };

  /* de kleine grafieken: staven als glazen buisjes, lijnen als getrokken glasdraad */
  const kopie = (v, o) => { const z = v.cloneNode(false); ['id', 'stroke', 'stroke-width', 'opacity'].forEach(a => z.removeAttribute(a)); z.setAttribute('class', 'glans'); z.setAttribute('pointer-events', 'none'); for (const a in o) z.setAttribute(a, o[a]); return z; };
  function blaas(svg) {
    if (svg.querySelector('.glans')) return;
    [...svg.querySelectorAll('path, rect, circle')].forEach(v => {
      const dik = +v.getAttribute('stroke-width') || 0, kl = v.getAttribute('stroke');
      if (v.tagName === 'rect') { if (+v.getAttribute('height') > 2 && v.getAttribute('stroke') && v.getAttribute('stroke') !== 'none') v.after(kopie(v, { fill: 'url(#k-buis)' })); return; }
      if (v.tagName === 'circle') { v.after(kopie(v, { fill: 'url(#k-glas)' })); return; }
      if (dik < 4 || v.hasAttribute('stroke-opacity') || DONKER.has(kl)) return; v.after(kopie(v, { fill: 'none', stroke: '#fff', 'stroke-opacity': .7, 'stroke-width': dik * .3, transform: `translate(${-dik * .12} ${-dik * .16})` }));
    });
  }
  document.querySelectorAll('.grafiek svg').forEach(e => { const k = new MutationObserver(() => { blaas(e); k.takeRecords(); }); k.observe(e, { childList: true }); });
})();
