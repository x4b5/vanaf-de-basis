/* Een foto opbouwen uit losse deeltjes. Per beeldpunt trekt het proefje een aantal elektronen uit de verdeling van Poisson,
   met 2,5 elektron uitleesruis erbij. Daarna wordt alles versterkt tot gewone helderheid: dat is wat ISO doet. */
(function () {
  'use strict';
  const F = window.Foto, { $, nl } = F, B = 330, H = 220; let bron = null; const im = new Image();
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random()), poisson = l => { if (l > 40) return Math.max(0, l + Math.sqrt(l) * gauss()); const g = Math.exp(-l); let k = 0, p = 1; do { k++; p *= Math.random(); } while (p > g); return k - 1; };
  const lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, uit = v => v <= 0 ? 0 : v >= 1 ? 255 : v <= 0.0031308 ? v * 3294.6 : 269.025 * v ** (1 / 2.4) - 14.025;
  im.onload = () => { const d = document.createElement('canvas'); d.width = B; d.height = H; const c = d.getContext('2d'); c.drawImage(im, 20, 130, 780, 520, 0, 0, B, H); bron = Float32Array.from(c.getImageData(0, 0, B, H).data, lin); licht(); stapel(); };
  im.src = 'foto/venster.jpg';
  const doek = id => { const c = $(id); c.width = B; c.height = H; return c.getContext('2d'); }, d1 = doek('p-licht'), d2 = doek('p-stapel'), LEES = 2.5;
  function licht() {
    if (!bron) return; const n = 10 ** (+$('licht').value / 10), s = n / 0.18, f = d1.createImageData(B, H), p = f.data; // n elektronen in een grijs beeldpunt
    for (let i = 0; i < p.length; i += 4) { for (let j = 0; j < 3; j++) p[i + j] = uit((poisson(bron[i + j] * s) + LEES * gauss()) / s); p[i + 3] = 255; } d1.putImageData(f, 0, 0);
    const r = Math.sqrt(n + LEES * LEES), iso = 100 * 9000 / n; $('o-licht').textContent = nl(+n.toPrecision(2)); $('licht-tekst').textContent = `Gemiddeld ${nl(+n.toPrecision(2))} deeltjes, met een toevallig verschil van ongeveer ${nl(r, r < 10 ? 1 : 0)}: ${nl(r / n * 100, r / n < 0.1 ? 1 : 0)} procent. ` + (n < 8 ? 'Je ziet vooral toeval. Vormen herken je pas van een afstandje.' : n < 80 ? 'Het onderwerp is er, met grove korrel.' : n < 900 ? 'De korrel zit nog in egale vlakken.' : 'Er zijn nu zo veel deeltjes dat je de toevallige verschillen niet meer ziet.');
    $('licht-iso').textContent = iso < 95 ? 'Zo veel licht past alleen in een sensor met grotere putjes.' : `Dat hoort in dit model bij ongeveer ISO ${nl(+iso.toPrecision(1))}.`;
  }
  // nachtstand: een rij korte foto's van elk 6 deeltjes per grijs beeldpunt, uitgelijnd of niet. Vast toeval, zodat meer foto's echt optellen
  const PAD = [[0, 0], [1, 0], [2, -1], [3, -1], [3, -3], [5, -3], [6, -4], [6, -6], [8, -6], [9, -5], [10, -7], [12, -7], [12, -9], [14, -10], [15, -9]]; let recht = true, vlug = 0;
  function stapel() {
    if (!bron) return; const n = +$('stapel').value, s = 6 / 0.18, som = new Float32Array(B * H * 3), een = new Float32Array(B * H * 3);
    for (let q = 0; q < n; q++) { const [dx, dy] = recht ? [0, 0] : PAD[q]; for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const a = (Math.min(H - 1, Math.max(0, y + dy)) * B + Math.min(B - 1, Math.max(0, x + dx))) * 4, b = (y * B + x) * 3; for (let j = 0; j < 3; j++) { const v = poisson(bron[a + j] * s) + LEES * gauss(); som[b + j] += v; if (!q) een[b + j] = v; } } }
    const f = d2.createImageData(B, H), p = f.data; for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const b = (y * B + x) * 3, a = (y * B + x) * 4, l = x < B / 2; for (let j = 0; j < 3; j++) p[a + j] = Math.abs(x - B / 2) < 1 ? 255 : uit(l ? een[b + j] / s : som[b + j] / s / n); p[a + 3] = 255; } d2.putImageData(f, 0, 0);
    $('o-stapel').textContent = n; $('stapel-tekst').textContent = n === 1 ? 'Links en rechts is hetzelfde: één korte foto.' : recht ? `Rechts is het gemiddelde van ${n} foto’s. De korrel is daardoor ${nl(Math.sqrt(n), 1)} keer zo zwak.` : `Net zo weinig ruis, maar je hand bewoog tussen de foto’s. Zonder uitlijnen wordt het gemiddelde onscherp.`;
  }
  $('licht').addEventListener('input', () => { cancelAnimationFrame(vlug); vlug = requestAnimationFrame(licht); }); let w2 = 0; $('stapel').addEventListener('input', () => { cancelAnimationFrame(w2); w2 = requestAnimationFrame(stapel); }); $('uitlijnen').addEventListener('click', e => { recht = !recht; e.currentTarget.setAttribute('aria-pressed', recht); stapel(); });
})();
