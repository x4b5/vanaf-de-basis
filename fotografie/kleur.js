/* Kleur uit drie grijze platen. De kleurenfoto wordt gesplitst in de drie opnamen, en je legt ze zelf weer op elkaar.
   Raster: wat een sensor echt meet, één kleur per beeldpunt (twee keer groen, één keer rood, één keer blauw). */
(function () {
  'use strict';
  const { $, nl } = window.Foto, im = new Image(), c = $('p-emir'), k = c.getContext('2d', { willReadFrequently: true }), aan = [true, false, false]; let d = null, raster = false; const W = 720, H = 622; c.width = W; c.height = H;
  const NAAM = ['rood', 'groen', 'blauw'];
  function toon() {
    if (!d) return; const f = k.createImageData(W, H), p = f.data, q = d.data, n = aan.filter(Boolean).length, wb = (+$('wb').value - 50) / 50, m = [2 ** (wb * 0.8), 1, 2 ** (-wb * 0.8)], G = 6;
    if (raster) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const cx = x / G | 0, cy = y / G | 0, s = cy % 2 ? (cx % 2 ? 2 : 1) : (cx % 2 ? 1 : 0), a = (y * W + x) * 4, b = (Math.min(H - 1, cy * G + 3) * W + Math.min(W - 1, cx * G + 3)) * 4; p[a + s] = q[b + s]; p[a + 3] = 255; }
    else for (let a = 0; a < p.length; a += 4) { if (n === 1) { const s = aan.indexOf(true); p[a] = p[a + 1] = p[a + 2] = q[a + s]; } else for (let s = 0; s < 3; s++) p[a + s] = aan[s] ? Math.min(255, q[a + s] * m[s]) : 0; p[a + 3] = 255; }
    k.putImageData(f, 0, 0); document.querySelectorAll('[data-plaat]').forEach((b, i) => { b.setAttribute('aria-pressed', aan[i]); b.disabled = raster; }); $('raster').setAttribute('aria-pressed', raster);
    const l = aan.flatMap((a, i) => a ? [NAAM[i]] : []), ver = { rood: 'rode', groen: 'groene', blauw: 'blauwe' }; $('emir-tekst').textContent = raster ? 'Zo ligt het op een sensor. Elk putje heeft één filter en kent maar één kleur. De twee andere schat de camera uit de buren.' : n === 3 ? 'Drie grijze platen samen, elk met zijn eigen kleur licht. Aan de randen zie je soms een kleurzweem: daar bewoog iets tussen de opnamen.' : n === 2 ? `De platen achter het ${ver[l[0]]} en het ${ver[l[1]]} filter samen. De derde kleur mist nog.` : n === 1 ? `De plaat achter het ${ver[l[0]]} filter. Grijs, zonder kleur. ${l[0] === 'rood' ? 'De blauwe mantel is er bijna zwart.' : l[0] === 'blauw' ? 'De mantel is nu licht, en de houten deuren zijn donker.' : 'Deze lijkt het meest op een gewone zwart-witfoto.'}` : 'Zonder platen is er niets te zien.';
  }
  im.onload = () => { k.drawImage(im, 0, 0, W, H); d = k.getImageData(0, 0, W, H); toon(); }; im.src = 'foto/emir.jpg';
  document.querySelectorAll('[data-plaat]').forEach((b, i) => b.addEventListener('click', () => { aan[i] = !aan[i]; toon(); })); $('raster').addEventListener('click', () => { raster = !raster; toon(); });
  $('wb').addEventListener('input', () => { raster = false; aan.fill(true); toon(); $('o-wb').textContent = +$('wb').value < 45 ? 'koeler' : +$('wb').value > 55 ? 'warmer' : 'zoals bewaard'; });
})();
