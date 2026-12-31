/* De tekeningen als inlegwerk van hout: dunne stukjes fineer, elk met een eigen nerf, naast elkaar gelegd in een lijst van notenhout.
   De tekencode zelf blijft gelijk. Zodra een tekening klaar is, loopt fineer() er één keer langs. De kleuren zelf veranderen niet: de nerf ligt er doorzichtig overheen, zodat een vacht precies zo donker blijft als het model zegt. */
(function () {
  'use strict';
  const D = window.Teken, NS = 'http://www.w3.org/2000/svg', V = 2, B = 180, H = 120, AHORN = '#f9ecd2';
  let q = 31; const kans = () => (q = q * 16807 % 2147483647) / 2147483647;
  // nerf: lange, licht golvende jaarringen, met poriën ertussen; links en rechts, boven en onder sluiten op elkaar aan
  const nerf = (sterk, kleur) => {
    const z = document.createElement('canvas'); z.width = B * V; z.height = H * V; const c = z.getContext('2d'); c.scale(V, V); if (kleur) { c.fillStyle = kleur; c.fillRect(0, 0, B, H); }
    const f1 = kans() * 6, f2 = kans() * 6, golf = (x, y) => Math.sin(x / B * 6.283 + f1 + Math.sin(y / H * 6.283) * 1.2) * 5 + Math.sin(x / B * 12.566 + f2 + y / H * 6.283) * 2;
    let y = 0; while (y < H) { const licht = kans() > .55, w = .7 + kans() * 2.6, a = (.06 + kans() * .2) * sterk; c.strokeStyle = licht ? `rgb(255 243 214 / ${(a * 1.15).toFixed(3)})` : `rgb(62 28 6 / ${a.toFixed(3)})`; c.lineWidth = w; for (const dy of [-H, 0, H]) { c.beginPath(); for (let x = -6; x <= B + 6; x += 6) c[x < -5 ? 'moveTo' : 'lineTo'](x, y + dy + golf(x, y)); c.stroke(); } y += w * .7 + kans() * 2.6; }
    for (let i = 0; i < 150; i++) { const x = kans() * B, u = kans() * H, l = 3 + kans() * 8; c.strokeStyle = `rgb(50 22 4 / ${(.2 * sterk).toFixed(3)})`; c.lineWidth = .6; for (const dx of [-B, 0, B]) { c.beginPath(); c.moveTo(x + dx, u + golf(x, u)); c.lineTo(x + dx + l, u + golf(x + l, u)); c.stroke(); } }
    return z;
  };
  const HOEK = [0, 78, -34, 52, -72, 18], stof = [nerf(1), nerf(.85)], zacht = nerf(.42);
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${HOEK.map((h, i) => `<pattern id="nerf${i}" width="${B}" height="${H}" patternUnits="userSpaceOnUse" patternTransform="rotate(${h})"><image href="${stof[i % 2].toDataURL()}" width="${B}" height="${H}"/></pattern>`).join('')}<pattern id="nerf-zacht" width="${B}" height="${H}" patternUnits="userSpaceOnUse"><image href="${zacht.toDataURL()}" width="${B}" height="${H}"/></pattern>
    <linearGradient id="zand" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#3a1a04" stop-opacity="0"/><stop offset=".62" stop-color="#3a1a04" stop-opacity="0"/><stop offset="1" stop-color="#3a1a04" stop-opacity=".26"/></linearGradient></defs></svg>`);
  const maak = (naam, o) => { const e = document.createElementNS(NS, naam); e.setAttribute('class', 'nerf'); e.setAttribute('pointer-events', 'none'); for (const a in o) e.setAttribute(a, o[a]); return e; };
  const kopie = (e, o) => { const n = e.cloneNode(false); ['id', 'class'].forEach(a => n.removeAttribute(a)); n.setAttribute('class', 'nerf'); n.setAttribute('pointer-events', 'none'); for (const a in o) n.setAttribute(a, o[a]); return n; };
  const kleur = k => k && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(k), VOL = new Set(['wereld', 'dal-svg', 'oog-svg', 'stam', 'beeld-svg']);

  // loopt de tijd, dan wordt het landschap veertien keer per seconde opnieuw getekend. Zolang dat duurt ligt er één laag nerf over het geheel (in de css); staat het stil, dan krijgt elk stukje weer zijn eigen nerf.
  let vorig = -1e4, straks = 0;
  function druk(svg) {
    const nu = performance.now(), snel = nu - vorig < 260, om = svg.parentNode; vorig = nu; clearTimeout(straks); om.classList.toggle('loopt', snel); if (!snel) return false;
    straks = setTimeout(() => { vorig = -1e4; fineer(svg); }, 300); return true;
  }
  function fineer(svg) {
    if (svg.id === 'beeld-svg' || svg.querySelector('.nerf')) return; if (svg.id === 'wereld' && druk(svg)) return; const [, , b, h] = svg.getAttribute('viewBox').split(' ').map(Number); let n = 0;
    // de motten vallen weg tegen de stam of juist niet: daar ligt één zelfde nerf over alles
    if (svg.id === 'stam') { svg.append(maak('rect', { width: b, height: h, fill: 'url(#nerf4)', opacity: .7 })); return; }
    svg.querySelectorAll('path, rect, circle, ellipse').forEach(e => {
      const v = e.getAttribute('fill'), l = e.getAttribute('stroke'), dik = Number(e.getAttribute('stroke-width') || 0), soort = e.tagName; if (e.closest('[data-cijfer]')) return;
      const m = soort === 'circle' ? e.r.baseVal.value * 2 : soort === 'ellipse' ? Math.min(e.rx.baseVal.value, e.ry.baseVal.value) * 3 : soort === 'rect' ? Math.min(e.width.baseVal.value, e.height.baseVal.value) : 40;
      if (kleur(v) && m >= 12 && v !== '#2b1a12') {
        n++; const wit = /^#(fff|ffffff)$/i.test(v), g = wit ? 'url(#nerf-zacht)' : `url(#nerf${n % 6})`, los = !l; if (wit && m > 100) e.setAttribute('fill', AHORN); // de naad tussen twee stukjes: een dun donker lijntje
        if (los && !(soort === 'rect' && m > 200)) { e.setAttribute('stroke', '#3a1f10'); e.setAttribute('stroke-opacity', .6); e.setAttribute('stroke-width', .9); }
        const k = [kopie(e, { fill: g, stroke: 'none' })]; if (soort === 'path' && e.parentNode === svg) k.push(kopie(e, { fill: 'url(#zand)', stroke: 'none' })); e.after(...k); return;
      }
      if (v === 'none' && kleur(l) && dik >= 2.4 && !e.getAttribute('stroke-dasharray') && !e.getAttribute('opacity')) { // een lijn is een ingelegd strookje
        e.before(kopie(e, { stroke: '#3a1f10', 'stroke-opacity': .5, 'stroke-width': dik + 1.6 })); if (dik >= 5) e.after(kopie(e, { stroke: 'url(#nerf1)' }));
      }
    });
    if (!VOL.has(svg.id)) { svg.prepend(maak('rect', { width: b, height: h, fill: AHORN }), maak('rect', { width: b, height: h, fill: 'url(#nerf-zacht)' })); svg.querySelectorAll('text[stroke="#fff"]').forEach(t => t.setAttribute('stroke', AHORN)); }
  }
  // de grafiek vraagt haar maat binnen teken.js zelf, dus die pakken we apart in
  const maat = D.maat, graf = D.grafiek; D.maat = (svg, h) => { const b = maat(svg, h); if (b) queueMicrotask(() => fineer(svg)); return b; };
  D.grafiek = (svg, o) => { graf(svg, o); if (svg.innerHTML && svg.getAttribute('viewBox')) fineer(svg); };
  D.nerf = zacht; D.nerfMaat = V;
  document.documentElement.style.setProperty('--nerf', `url(${zacht.toDataURL()}) 0 0 / ${B}px ${H}px`);
  document.documentElement.style.setProperty('--noten', `url(${nerf(1.2, '#6d4022').toDataURL()}) 0 0 / ${B}px ${H}px`);
  document.querySelectorAll('.plaat > svg, .plaat > canvas, .wereld > svg').forEach(e => { const d = document.createElement('div'); d.className = 'lijst-hout'; e.before(d); d.append(e); });
  document.querySelectorAll('.sporen .plaat svg').forEach(e => { if (e.childElementCount) fineer(e); }); // de twee vaste tekeningen in de pagina
})();
