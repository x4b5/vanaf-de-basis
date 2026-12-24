/* De camera. De platen zitten in elkaar: in het dorp staat een mens, in de mens een arm, in de arm een cel, enzovoort.
   Van de ene plaat naar de andere vliegt de camera langs alle platen ertussen. Welke plaat bij een stuk tekst hoort staat in data-plaat. */
(function () {
  'use strict';
  const P = window.Platen, svg = document.getElementById('plaat'), K = 13;
  const OUDER = { land: null, mens: 'land', arm: 'mens', klier: 'mens', cel: 'arm', bolletje: 'cel', letters: 'cel' };
  const rustig = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  svg.innerHTML = '<defs><clipPath id="lens"><circle r="500" id="lens-rond"/></clipPath></defs>' + Object.keys(OUDER).map(n => `<g id="p-${n}" hidden><g class="vast">${P[n].vast()}</g><g class="los"></g></g>`).join('') + '<circle id="lensrand" fill="none" stroke="#3d1230" stroke-width="9" hidden/>';
  const el = n => document.getElementById('p-' + n), rand = document.getElementById('lensrand'), rondje = document.getElementById('lens-rond');
  let nu = null, vlucht = 0, stand = null;

  const teken = (n = nu) => { if (n) el(n).querySelector('.los').innerHTML = P[n].los(stand()); };
  const zet = (n, x, y, s) => { const e = el(n); e.removeAttribute('hidden'); e.setAttribute('transform', `translate(${x} ${y}) scale(${s})`); return e; };
  const alleen = (...n) => Object.keys(OUDER).forEach(k => { if (!n.includes(k)) { const e = el(k); e.setAttribute('hidden', ''); e.removeAttribute('clip-path'); e.removeAttribute('opacity'); } });
  const vrij = n => { const e = zet(n, 0, 0, 1); e.removeAttribute('clip-path'); e.removeAttribute('opacity'); };

  /* t loopt van 0 (hele ouder in beeld) naar 1 (hele kind in beeld) */
  function tussen(ouder, kind, t) {
    const [fx, fy] = P[ouder].kind[kind], sO = K ** t, sK = K ** (t - 1), q = 1 - (sO - 1) / (K - 1), x = fx * q, y = fy * q;
    alleen(ouder, kind);
    const o = zet(ouder, x - sO * fx, y - sO * fy, sO); o.removeAttribute('clip-path'); o.removeAttribute('opacity');
    const r = 500 + 1500 * Math.max(0, (t - 0.72) / 0.28) ** 2, k = zet(kind, x, y, sK);
    rondje.setAttribute('r', r); k.setAttribute('clip-path', 'url(#lens)'); k.setAttribute('opacity', Math.min(1, t * 5));
    rand.removeAttribute('hidden'); rand.setAttribute('cx', x); rand.setAttribute('cy', y); rand.setAttribute('r', r * sK); rand.setAttribute('opacity', Math.min(1, t * 5));
  }
  const keten = n => { const l = []; while (n) { l.push(n); n = OUDER[n]; } return l; };
  function stappen(van, naar) {
    const a = keten(van), b = keten(naar), top = a.find(n => b.includes(n)), s = [];
    for (const n of a) { if (n === top) break; s.push([OUDER[n], n, 1, 0]); }
    b.slice(0, b.indexOf(top)).reverse().forEach(n => s.push([OUDER[n], n, 0, 1]));
    return s;
  }
  function klaar(n) { nu = n; alleen(n); vrij(n); rand.setAttribute('hidden', ''); }

  function ga(naar) {
    cancelAnimationFrame(vlucht);
    if (nu === null || rustig() || nu === naar) { teken(naar); klaar(naar); return; }
    const s = stappen(nu, naar), duur = Math.min(2400, 1100 * s.length) / s.length;
    new Set(s.flatMap(p => [p[0], p[1]])).forEach(teken);
    // onthoud meteen waar we heen gaan: wie doorscrolt, vertrekt vanaf de laatst bereikte plaat
    let i = 0, begin = null;
    const stap = tijd => {
      begin ??= tijd;
      const [ouder, kind, a, b] = s[i], f = Math.min(1, (tijd - begin) / duur), e = s.length === 1 ? f * f * (3 - 2 * f) : f;
      tussen(ouder, kind, a + (b - a) * e); nu = (a + (b - a) * e) < 0.5 ? ouder : kind;
      if (f === 1) { i++; begin = tijd; if (i === s.length) return klaar(naar); }
      vlucht = requestAnimationFrame(stap);
    };
    vlucht = requestAnimationFrame(stap);
  }
  window.Zoom = { ga, teken: () => teken(), rustig, met: f => { stand = f; }, svg };
})();
