/* Muzieknoten in braille. De bovenste vier punten zijn de toon, de onderste twee de lengte. Bron: https://en.wikipedia.org/wiki/Braille_music */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), vak = $('br-cel'); if (!vak) return;
  const TOON = { c: [[1, 4, 5], 60], d: [[1, 5], 62], e: [[1, 2, 4], 64], f: [[1, 2, 4, 5], 65], g: [[1, 2, 5], 67], a: [[2, 4], 69], b: [[2, 4, 5], 71] };
  const DUUR = { achtste: [[], .5, 'geen van beide onderste punten'], kwart: [[6], 1, 'alleen het onderste punt rechts'], halve: [[3], 2, 'alleen het onderste punt links'], hele: [[3, 6], 4, 'allebei de onderste punten'] };
  const VADER = [['c', 'kwart'], ['d', 'kwart'], ['e', 'kwart'], ['c', 'kwart'], ['c', 'kwart'], ['d', 'kwart'], ['e', 'kwart'], ['c', 'kwart'], ['e', 'kwart'], ['f', 'kwart'], ['g', 'halve']];
  const LANG = { achtste: 'achtste noot', kwart: 'kwartnoot', halve: 'halve noot', hele: 'hele noot' };
  let toon = 'c', duur = 'kwart', regel = false;
  const plek = p => [p < 4 ? 0 : 1, (p - 1) % 3];
  const cel = (t, d, x, s) => [1, 4, 2, 5, 3, 6].map(p => { const [k, r] = plek(p), onder = r === 2, aan = (onder ? DUUR[d][0] : TOON[t][0]).includes(p); return `<circle cx="${x + k * s}" cy="${s * .7 + r * s}" r="${aan ? s * .34 : s * .13}" class="${aan ? (onder ? 'duur' : 'toon') : 'leeg'}"/>`; }).join('');
  function teken() {
    const rij = regel ? VADER : [[toon, duur]], s = regel ? 15 : 46, stap = regel ? 38 : 0, b = regel ? 4 * stap : 110;
    vak.setAttribute('viewBox', `0 0 ${b} ${regel ? 172 : s * 3.4}`); vak.style.maxWidth = regel ? '18rem' : '9rem';
    vak.innerHTML = rij.map(([t, d], i) => `<g data-n="${i}" transform="translate(0 ${regel ? Math.floor(i / 4) * 58 : 0})">${cel(t, d, regel ? 11 + (i % 4) * stap : 32, s)}</g>`).join('');
    vak.setAttribute('aria-label', regel ? 'Elf braillecellen in drie rijen: het begin van Vader Jacob.' : `Braillecel voor een ${duur} ${toon}.`);
    document.querySelectorAll('[data-br-toon]').forEach(k => k.setAttribute('aria-pressed', !regel && k.dataset.brToon === toon)); document.querySelectorAll('[data-br-duur]').forEach(k => k.setAttribute('aria-pressed', !regel && k.dataset.brDuur === duur));
    $('br-tekst').textContent = regel ? 'Elke rij is een stukje van het liedje: Vader Jacob, Vader Jacob, slaapt gij nog. Kijk naar de allerlaatste cel. Daar zit het blauwe punt links in plaats van rechts, dus die noot duurt twee keer zo lang.' : `Dit is een ${toon} met de lengte van een ${LANG[duur]}. De bovenste vier plekken zeggen: ${toon}. Onderin zie je ${DUUR[duur][2]}, en dat betekent: een ${LANG[duur]}.`;
  }
  const hoor = () => window.Klank.een(TOON[toon][1], DUUR[duur][1] * .6);
  document.querySelectorAll('[data-br-toon]').forEach(k => k.addEventListener('click', () => { toon = k.dataset.brToon; regel = false; teken(); hoor(); }));
  document.querySelectorAll('[data-br-duur]').forEach(k => k.addEventListener('click', () => { duur = k.dataset.brDuur; regel = false; teken(); hoor(); }));
  window.Klank.knop($('br-vader'), () => { regel = true; teken(); return { bpm: 104, noten: window.Klank.rij(VADER.map(([t, d]) => ({ m: TOON[t][1], d: DUUR[d][1] }))), bij: i => vak.querySelectorAll('g').forEach((g, n) => g.classList.toggle('nu', n === i)) }; });
  teken();
})();
