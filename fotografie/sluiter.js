/* Van dagen naar een duizendste: de belichtingstijd op een logaritmische schuif, met de foto uit de tijd waarin dat kon.
   Daaronder het paard van Muybridge (twaalf camera's, 1/25 seconde na elkaar) en de spleet van een gordijnsluiter. */
(function () {
  'use strict';
  const { $, nl } = window.Foto, IN = 1 / 25;
  const duur = s => s >= 86400 * 1.5 ? `${nl(s / 86400, 1)} dagen` : s >= 5400 ? `${nl(s / 3600)} uur` : s >= 90 ? `${nl(s / 60)} minuten` : s >= .3 ? `${nl(s, s < 1.5 ? 1 : 0)} s` : `1/${nl(+(1 / s).toPrecision(2))} s`, weg = m => m >= 1500 ? `${nl(m / 1000)} kilometer` : m >= 10 ? `${nl(m)} meter` : m >= 1 ? `${nl(m, 1)} meter` : m >= 0.01 ? `${nl(m * 100)} centimeter` : `${nl(m * 1000, m < 0.001 ? 1 : 0)} millimeter`;
  function tijd() {
    const s = 2 ** (18 - +$('eeuw').value), k = s >= 3600 ? 'niepce' : s >= 0.5 ? 'daguerre' : 'horse'; $('o-eeuw').textContent = duur(s); document.querySelectorAll('[data-eeuw]').forEach(f => { f.hidden = f.dataset.eeuw !== k; });
    $('eeuw-tekst').textContent = `In die tijd loopt een wandelaar ${weg(1.4 * s)} en galoppeert een paard ${weg(17 * s)}. ` + (k === 'niepce' ? 'Zelfs de zon verschuift in die tijd. Op de oudste bewaarde foto lijkt het licht daardoor van twee kanten tegelijk te komen.' : k === 'daguerre' ? (s > 20 ? 'Alles wat loopt of rijdt, is weg voor het een spoor kan nalaten. Alleen wie stilstaat, komt op de plaat.' : 'Een portret kan nu, als je je hoofd stil weet te houden.') : s > 1 / 60 ? 'Een wandelaar wordt nog een veeg, en een galopperend paard helemaal.' : s > 1 / 400 ? 'Een wandelaar staat vrijwel stil op de foto, een galopperend paard nog niet.' : 'Nu staat ook een galop stil, en zie je wat geen oog had kunnen volgen.');
  }
  $('eeuw').addEventListener('input', tijd); tijd();

  // het paard: vakjes uit de kaart van 1878, in punten van de foto van 1440 breed
  const im = new Image(), X = [36, 379, 724, 1069], Y = [37, 261, 486], c = $('p-paard'), k = c.getContext('2d'), rust = matchMedia('(prefers-reduced-motion: reduce)').matches; let i = 0, loop = false, straks = 0; c.width = 640; c.height = 410;
  const vak = () => { if (!im.complete || !im.naturalWidth) return; k.drawImage(im, X[i % 4], Y[i / 4 | 0], 330, 211, 0, 0, 640, 410); $('o-paard').textContent = `foto ${i + 1} van 11`; $('paard-tekst').textContent = i === 1 || i === 2 ? 'Hier zijn alle vier de hoeven los van de grond, met de benen onder de buik.' : 'Hier raakt minstens één hoef de grond.'; };
  const stap = () => { i = (i + 1) % 11; $('paard').value = i; vak(); if (loop) straks = setTimeout(stap, IN * 1000 * +$('paard-traag').value); };
  im.onload = vak; im.src = 'foto/horse.jpg'; $('paard').addEventListener('input', () => { stop(); i = +$('paard').value; vak(); }); const stop = () => { loop = false; clearTimeout(straks); $('paard-speel').textContent = 'Laat het paard lopen'; };
  $('paard-speel').addEventListener('click', () => { if (loop) return stop(); loop = true; $('paard-speel').textContent = 'Zet stil'; stap(); }); const tr = () => { const v = +$('paard-traag').value; $('o-paard-traag').textContent = v === 1 ? 'echte snelheid' : `${v} keer zo traag`; }; $('paard-traag').addEventListener('input', tr); if (rust) $('paard-traag').value = 12; tr();

  // de spleet: het gordijn doet 1/250 seconde over de hoogte van 24 mm
  const T = 1 / 250; function spleet() {
    const t = 2 ** -(+$('spl-t').value), m = +$('spl-m').value / 100 * (T + t), a = Math.min(1, m / T), b = Math.max(0, Math.min(1, (m - t) / T)), H = 200, h = Math.min(24, 24 * t / T);
    $('p-spleet').innerHTML = `<rect width="320" height="220" fill="#e4eaec"/><rect x="10" y="10" width="300" height="${H}" fill="#0a8f5a"/><rect x="10" y="${10 + a * H}" width="300" height="${(1 - a) * H}" fill="#e2491d"/><rect x="10" y="10" width="300" height="${b * H}" fill="#a92f0c"/>` + (a > b ? `<text x="160" y="${10 + (a + b) / 2 * H + 5}" text-anchor="middle" style="font-size:16px;fill:#fff;font-weight:600">${(a - b) * H > 24 ? 'hier valt licht' : ''}</text>` : '');
    $('o-spl-t').textContent = `1/${{ 5: 30, 6: 60, 7: 125, 8: 250, 9: 500, 10: 1000, 11: 2000, 12: 4000 }[$('spl-t').value]} s`; $('spl-tekst').textContent = t >= T * 0.97 ? 'De sensor ligt een moment helemaal bloot. Alleen dan kan een flits het hele beeld belichten.' : `De sensor ligt nooit helemaal bloot. Er loopt een spleet van ${nl(h, 1)} millimeter over het beeld: boven en onder zijn niet op hetzelfde moment gefotografeerd.`;
  }
  ['spl-t', 'spl-m'].forEach(q => $(q).addEventListener('input', spleet)); spleet();
})();
