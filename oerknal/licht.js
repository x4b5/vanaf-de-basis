/* De mist trekt op: licht botst op losse elektronen. Hoeveel er los zijn, volgt uit de vergelijking van Saha. De botsingen zelf zijn een schema. */
(function () {
  'use strict';
  const K = window.Korrel, H = window.Heelal, { $, bol } = K, r = K.dobbel(12), N = 46, EL = Array.from({ length: N }, (_, i) => ({ x: r(), y: r(), a: r() * 6.28, px: (i % 10 + 0.3 + r() * 0.4) / 10, py: (Math.floor(i / 10) + 0.3 + r() * 0.4) / 5, rang: (i + 0.5) / N, f: r() * 6.28, b: 0 })), PH = Array.from({ length: 26 }, () => ({ x: r(), y: r(), a: r() * 6.28, s: [] }));
  let T = 5000, vrij = 1, klok = 0;
  function teken(dt) {
    const { c, b, h } = K.canvas($('p-mist')), m = b < 520 ? 0.8 : 1; klok += dt; c.fillStyle = K.achtergrond(T); c.fillRect(0, 0, b, h);
    PH.forEach(p => { if (!p.klaar) { p.x *= b; p.y *= h; p.klaar = true; } const v = 210 * dt; p.x += Math.cos(p.a) * v; p.y += Math.sin(p.a) * v; if (p.x < 0 || p.x > b || p.y < 0 || p.y > h) { p.x = (p.x + b) % b; p.y = (p.y + h) % h; p.s = []; }
      if (Math.random() < dt * 9 * vrij) { p.a = Math.random() * 6.28; p.botst = 0.14; } p.botst = Math.max(0, (p.botst || 0) - dt); p.s.push([p.x, p.y]); if (p.s.length > 34) p.s.shift();
      c.strokeStyle = K.LICHT; c.lineWidth = 3 * m; c.beginPath(); p.s.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); if (p.botst) bol(c, p.x, p.y, 9 * m, '#fff'); bol(c, p.x, p.y, 5 * m, K.LICHT); });
    EL.forEach(e => { const vast = e.rang > vrij ? 1 : 0; e.b += (vast - e.b) * (dt ? Math.min(1, dt * 5) : 1); const px = e.px * b, py = e.py * h, ho = klok * 4 + e.f; e.x = K.klem(e.x + Math.cos(e.a) * dt * 0.12); e.y = K.klem(e.y + Math.sin(e.a) * dt * 0.2); if (Math.random() < dt * 1.5 || e.x <= 0 || e.x >= 1 || e.y <= 0 || e.y >= 1) e.a = Math.random() * 6.28;
      const ex = e.x * b + (px + Math.cos(ho) * 15 * m - e.x * b) * e.b, ey = e.y * h + (py + Math.sin(ho) * 15 * m - e.y * h) * e.b; if (e.b > 0.5) { c.lineWidth = 1.5; bol(c, px, py, 15 * m, null, K.ELEKTRON); } bol(c, px, py, 7 * m, K.PROTON); bol(c, ex, ey, 4 * m, K.ELEKTRON); });
  }
  function zet() {
    T = +$('mist').value; vrij = H.vrij(T); const t = H.bijWarmte(T).t / H.JAAR; $('o-mist').textContent = `${K.vast(T)} graden`; $('mist-tijd').textContent = `${K.vast(Math.round(t / 1000) * 1000)} jaar`; $('mist-vrij').textContent = vrij > 0.995 ? 'alle' : vrij < 0.01 ? 'minder dan 1 procent' : `${Math.round(vrij * 100)} procent`;
    $('mist-tekst').textContent = vrij > 0.95 ? 'Het licht botst steeds op losse elektronen en komt nergens. Het heelal is een gloeiende mist.' : vrij > 0.03 ? 'Protonen vangen elektronen. Er ontstaan atomen, en het licht komt steeds verder.' : 'Bijna alle elektronen zitten vast in atomen. Het licht vliegt rechtdoor, en een deel daarvan komt nu bij ons aan. In het echt ging het iets trager dan in dit proefje: het licht kwam vrij na ongeveer 372.000 jaar.'; if (K.rustig) teken(0.016);
  }
  K.schuif('mist', zet); if (K.rustig) teken(0); else K.loop($('p-mist'), teken);
})();
