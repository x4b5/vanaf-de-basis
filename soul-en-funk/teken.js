/* Tekengereedschap en het weefsel. Elke speler is een draad met een vaste kleur, op de hele pagina dezelfde.
   Waar een speler klinkt ligt zijn draad boven, waar hij zwijgt loopt hij dun onder de schering door. */
(function () {
  'use strict';
  const INKT = '#241038', KLEUR = { slag: '#0fa37f', bas: '#6a35d6', gitaar: '#ff9a1f', toets: '#2b7bf3', blaas: '#e2352b', stem: '#f0559f' }, NAAM = { slag: 'Drums', bas: 'Bas', gitaar: 'Gitaar', toets: 'Toetsen', blaas: 'Blazers', stem: 'Stem' }, $ = id => document.getElementById(id);
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const stil = matchMedia('(prefers-reduced-motion: reduce)').matches, klem = (v, a, z) => Math.max(a, Math.min(z, v));
  function doek(el) { const b = el.clientWidth, h = el.clientHeight, s = Math.min(2, devicePixelRatio || 1); if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); return { c, b, h }; }
  const lijn = (c, p, k = INKT, w = 3) => { c.strokeStyle = k; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  const vlak = (c, x, y, b, h, k, r = 3) => { c.fillStyle = k; c.beginPath(); c.roundRect(x, y, Math.max(0, b), Math.max(0, h), Math.min(r, Math.abs(b) / 2, Math.abs(h) / 2)); c.fill(); };
  const tekst = (c, t, x, y, k = INKT, uit = 'left', vet = false, m = 15) => { c.fillStyle = k; c.textAlign = uit; c.font = `${vet ? 600 : 400} ${m}px Inter, "Segoe UI", sans-serif`; c.fillText(t, x, y); };
  const loop = (f, doorgaan) => { let bezig = false; const rond = () => { if (!doorgaan()) { bezig = false; f(); return; } f(); requestAnimationFrame(rond); }; return () => { if (!bezig) { bezig = true; requestAnimationFrame(rond); } }; };
  const mengsel = new Map(), licht = (k, p) => { const s = k + p; if (!mengsel.has(s)) { const v = [1, 3, 5].map(i => parseInt(k.slice(i, i + 2), 16)); mengsel.set(s, `rgb(${v.map(x => Math.round(255 - (255 - x) * p)).join(',')})`); } return mengsel.get(s); };
  /* L komt uit Klank.lees. uit: spelers die zwijgen. fase: van 0 tot 1, of -1 als er niets klinkt */
  function weefsel(c, x, y, b, h, L, { uit = new Set(), fase = -1, rijen = window.Klank.SPELERS } = {}) {
    const rh = h / rijen.length, sb = b / L.heel, kwart = L.spb / 4, nu = fase < 0 ? -1 : fase * L.heel; vlak(c, x, y, b, h, '#fff', 4);
    for (let s = 0; s < L.heel; s++) { const tel = s % kwart === 0; c.fillStyle = s % L.spb === 0 ? '#c9b8dc' : tel ? '#ded3ea' : '#f1ebf6'; c.fillRect(x + s * sb + (tel ? 0 : sb * .5 - .5), y, tel ? 2 : 1, h); }
    if (nu >= 0) { c.fillStyle = '#ffc83d66'; c.fillRect(x + Math.floor(nu) * sb, y, sb, h); }
    rijen.forEach((r, i) => {
      const my = y + rh * (i + .5), dood = uit.has(r), k = dood ? '#b9adc6' : KLEUR[r], leeg = !L.stem[r].length; lijn(c, [[x + 3, my], [x + b - 3, my]], leeg ? '#e6dfec' : licht(dood ? '#8d7fa0' : KLEUR[r], .34), leeg ? 1.5 : Math.max(2.5, rh * .1));
      L.stem[r].forEach(([s, d, g, w]) => { const raak = !dood && nu >= s && nu < s + Math.max(d, .9), g2 = klem(g, .3, 1.25), H = rh * (raak ? .92 : .74), X = x + s * sb + 1, B = Math.max(2.5, d * sb - 2); if (r !== 'slag') { vlak(c, X, my - H * g2 / 2, B, H * g2, k); if (d > 1.5 && !dood) { c.fillStyle = '#ffffff4d'; for (let q = 1; q < d; q++) c.fillRect(X + q * sb - 2, my - H * g2 / 2, 1.5, H * g2); } }
        else if (w === 'h' || w === 'o' || w === 't' || w === 'b') vlak(c, X + B * .2, my - rh * .43, B * .6, rh * (raak ? .2 : .14), k); else if (w === 'k' || w === 'm' || w === 'q') vlak(c, X, my + rh * .04, B, rh * .38 * Math.min(1, g2 + .2), k); else vlak(c, X, my - rh * .22, B, rh * .24 * Math.min(1, g2 + .1), licht(dood ? '#8d7fa0' : '#0a6b55', dood ? .7 : g2 < .5 ? .5 : 1)); });
    });
  }
  window.Teken = { INKT, KLEUR, NAAM, $, getal, stil, klem, doek, lijn, vlak, tekst, loop, licht, weefsel };
})();
