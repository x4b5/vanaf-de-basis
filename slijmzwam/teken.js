/* Gereedschap. Vaste kleuren op de hele pagina: geel is slijmzwam, bruin is voedsel, lila is het slijmspoor,
   rood is wat hij vies vindt, blauw ben jij. */
(function () {
  'use strict';
  const { f1, wijd } = window.Helder, $ = id => document.getElementById(id), T = '#241a3a';
  const K = { slijm: '#f9cf00', rand: '#b98500', film: '#fdeb9a', voer: '#c08a55', voerL: '#e6c59a', spoor: '#cdbfe6', spoorD: '#9a83c8', vies: '#d8433b', koffie: '#7a4a2a', jij: '#2b66d9', agar: '#f6f3ec', agarD: '#e8e1d2', muur: '#4a3f63', licht: '#ffffff', zee: '#cfe6f2' };
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const pad = (d, vul = 'none', dik = 2, lijn = T, o = '') => `<path d="${d}" fill="${vul}" stroke="${lijn}" stroke-width="${f1(dik)}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
  const vlek = (d, vul, o = '') => `<path d="${d}" fill="${vul}" ${o}/>`;
  const vak = (x, y, b, h, vul, r = 0, o = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(Math.max(b, 0))}" height="${f1(Math.max(h, 0))}" rx="${r}" fill="${vul}" ${o}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = T, o = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}"` : ''} ${o}/>`;
  const woord = (x, y, t, m = 15, o = '') => `<text x="${f1(x)}" y="${f1(y)}" style="font-size:${f1(m)}px" ${o}>${t}</text>`;
  const omrand = 'paint-order="stroke" stroke="#fff" stroke-width="4" stroke-linejoin="round"';
  const maat = (svg, h) => { const b = svg.clientWidth; if (!b) return 0; svg.setAttribute('viewBox', `0 0 ${b} ${typeof h === 'function' ? h(b) : h}`); return b; };
  const opnieuw = [], bij = f => { opnieuw.push(f); f(); };
  let wacht = 0;
  addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => opnieuw.forEach(f => f())); });
  const w = id => Number($(id).value);
  function keuzes(plek, rij, begin, doe) {
    plek.innerHTML = rij.map(r => `<button type="button" data-id="${r[0]}" aria-pressed="${r[0] === begin}">${r[1]}</button>`).join('');
    const zet = id => [...plek.children].forEach(k => k.setAttribute('aria-pressed', k.dataset.id === id));
    plek.addEventListener('click', e => { const k = e.target.closest('button'); if (k) { zet(k.dataset.id); doe(k.dataset.id); } });
    return zet;
  }
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // roept f elk beeldje aan zolang het onderdeel in zicht is; f geeft false terug als er niets meer te doen is
  function loop(el, f) {
    let zicht = false, bezig = false; const tik = t => { if (!zicht) { bezig = false; return; } if (f(t) === false) { bezig = false; return; } requestAnimationFrame(tik); };
    const start = () => { if (!bezig && zicht) { bezig = true; requestAnimationFrame(tik); } };
    new IntersectionObserver(r => { zicht = r[r.length - 1].isIntersecting; start(); }, { rootMargin: '80px' }).observe(el); return start;
  }
  // doek op ware pixels; geeft de tekenpen terug, geschaald naar een tekening van B breed
  function doek(c, B, H) { const b = c.clientWidth, d = Math.min(devicePixelRatio || 1, 2); if (!b) return null; const pw = Math.round(b * d), ph = Math.round(b * H / B * d); if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; } const p = c.getContext('2d'); p.setTransform(pw / B, 0, 0, pw / B, 0, 0); p.clearRect(0, 0, B, H); return p; }
  function vlok(p, x, y, r) { p.save(); p.translate(x, y); p.rotate(x * 1.7 + y); p.beginPath(); p.ellipse(0, 0, r, r * .74, 0, 0, 7); p.fillStyle = K.voerL; p.fill(); p.lineWidth = r * .2; p.strokeStyle = K.voer; p.stroke(); p.beginPath(); p.moveTo(-r * .6, 0); p.lineTo(r * .6, 0); p.stroke(); p.restore(); }
  /* het slijmnet: eerst het spoor waar hij geweest is, dan de dunne film, dan de buizen. Straal gaat met de vierde wortel van D. */
  function slijmnet(p, net, { dik = 13, t = 0, spoor = true, film = 1.6 } = {}) {
    const { x, y, a, b, D, leeft, was } = net; p.lineCap = 'round'; p.lineJoin = 'round';
    if (spoor) { p.strokeStyle = '#e6def2'; p.lineWidth = net.gem * 1.05; p.beginPath(); for (let e = 0; e < net.m; e++) if (was[a[e]] && was[b[e]] && !net.dicht[a[e]] && !net.dicht[b[e]]) { p.moveTo(x[a[e]], y[a[e]]); p.lineTo(x[b[e]], y[b[e]]); } p.stroke(); }
    const lijn = (e, br) => { p.lineWidth = br; p.beginPath(); p.moveTo(x[a[e]], y[a[e]]); p.lineTo(x[b[e]], y[b[e]]); p.stroke(); };
    const br = e => dik * Math.pow(D[e], .4) * (1 + .1 * Math.sin(t / 260 + x[a[e]] / 34 + y[a[e]] / 41));
    p.strokeStyle = K.film; for (let e = 0; e < net.m; e++) if (leeft[e]) lijn(e, br(e) * film + 3);
    p.strokeStyle = K.rand; for (let e = 0; e < net.m; e++) if (leeft[e] && D[e] > .03) lijn(e, br(e) + 2.4);
    p.strokeStyle = K.slijm; for (let e = 0; e < net.m; e++) if (leeft[e]) lijn(e, br(e));
  }
  window.Teken = { $, T, K, nl, pad, vlek, vak, rond, woord, omrand, maat, bij, w, keuzes, rustig, loop, doek, vlok, slijmnet, f1, wijd };
})();
