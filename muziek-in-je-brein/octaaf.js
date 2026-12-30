/* De octaafillusie van Diana Deutsch (1973): 400 en 800 hertz, elke kwart seconde wisselen ze van oor. Alleen te horen met een koptelefoon. */
(function () {
  'use strict';
  const T = window.Teken, K = window.Klank, { $ } = T, D = 0.25; let antwoord = null, nu = -1;
  const ZEG = {
    vast: 'Zo hoort de grootste groep mensen het. Toch gebeurde dit niet: kijk naar de tekening. Draai nu je koptelefoon om en luister nog eens. Bij de meesten blijft de hoge toon in hetzelfde oor.',
    een: 'Ook dat komt voor: één toon die van oor wisselt en nauwelijks van hoogte. In de tekening zie je wat er werkelijk klonk.',
    anders: 'Dat hoort er ook bij. Bij sommige mensen wisselt het beeld vanzelf, en linkshandigen verschillen onderling meer dan rechtshandigen. In de tekening zie je wat er werkelijk klonk.',
    echt: 'Dan hoor je wat er echt klonk. Dat is zeldzaam. Controleer of je koptelefoon links en rechts apart weergeeft, en niet als één geluid.'
  };
  function plaat() {
    const el = $('p-octaaf'), b = T.svg(el, 178), x0 = 96, n = 8, w = (b - x0) / n; let s = '';
    [['linkeroor', 0], ['rechteroor', 1]].forEach(([naam, oor]) => {
      const y = 14 + oor * 82; s += T.zeg(naam, 0, y + 36, { vet: 1 }) + T.balk(x0, y, b - x0, 62, '#f6eef7', 6);
      for (let i = 0; i < n; i++) {
        const hoog = (i + oor) % 2 === 0, aan = nu >= 0 && i === nu % n;
        if (antwoord) s += T.balk(x0 + i * w + 3, y + (hoog ? 7 : 36), w - 6, 19, T.kleur(hoog ? 800 : 400), 5, aan ? `stroke="${T.INK}" stroke-width="3"` : '');
        else if (i === (nu < 0 ? 3 : nu % n)) s += T.zeg('?', x0 + (i + .5) * w, y + 40, { anker: 'middle', maat: 26, vet: 1 });
      }
    });
    el.innerHTML = s;
  }
  K.knop($('hoor-octaaf'), () => { let volg, i = 0, L, R; return {
    zet(nul, bus, ctx) { volg = nul; const m = ctx.createChannelMerger(2); m.connect(bus); L = ctx.createGain(); R = ctx.createGain(); L.connect(m, 0, 0); R.connect(m, 0, 1); },
    bij(s) { const t = K.nu(); while (volg < t + 0.15) { const h = i % 2 === 0; K.toon({ f: h ? 800 : 400, t: volg, d: D - 0.02, boven: [1], staat: true, naar: L }); K.toon({ f: h ? 400 : 800, t: volg, d: D - 0.02, boven: [1], staat: true, naar: R }); volg += D; i++; } const k = Math.max(0, Math.floor(s / D)); if (k !== nu) { nu = k; plaat(); } },
    weg() { nu = -1; plaat(); } }; });
  document.querySelectorAll('[data-octaaf]').forEach(k => k.addEventListener('click', () => { antwoord = k.dataset.octaaf; document.querySelectorAll('[data-octaaf]').forEach(q => q.setAttribute('aria-pressed', q === k)); $('octaaf-tekst').textContent = ZEG[antwoord]; plaat(); }));
  T.opnieuw(plaat);
})();
