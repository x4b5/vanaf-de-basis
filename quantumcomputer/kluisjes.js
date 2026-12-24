/* Het spel bovenaan: zoek de sleutel zoals een gewone computer dat doet, kluisje voor kluisje.
   De stand komt terug bij de machine (window.Potjes). */
(function () {
  'use strict';
  const T = window.Teken, { reeks } = window.Helder, $ = id => document.getElementById(id), svg = $('kluisjes');
  const P = window.Potjes = { aantal: 0, som: 0, zelf: 0, zelfSom: 0 };
  let goed = 0, open = [], klaar = false, laatste = -1;
  const lot = n => Math.floor(Math.random() * n);

  function teken() {
    const B = svg.clientWidth || 1000, rij = B < 640 ? 4 : 8, g = B < 640 ? 10 : 16, b = (B - g * (rij - 1)) / rij, h = b * 1.2, H = (8 / rij) * h + (8 / rij - 1) * g;
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.style.height = H + 'px';
    svg.innerHTML = reeks(8, i => {
      const uit = open.includes(i), stand = uit ? (i === goed ? 'sleutel' : 'leeg') : 'dicht';
      return `<g data-k="${i}" role="button" tabindex="0" aria-label="Kluisje ${i + 1}, ${uit ? (i === goed ? 'de sleutel' : 'leeg') : 'dicht'}">` + T.kluis((i % rij) * (b + g), Math.floor(i / rij) * (h + g), b, h, i + 1, stand) + '</g>';
    });
    if (laatste >= 0 && svg.contains(svg.children[laatste]) && document.activeElement === document.body) svg.children[laatste].focus({ preventScroll: true });
    $('stand').innerHTML = P.aantal ? `Gemiddeld <b>${T.getal(P.som / P.aantal, 1)}</b> kluisjes per potje, na ${T.getal(P.aantal)} ${P.aantal === 1 ? 'potje' : 'potjes'}.` : '';
  }
  function nieuw() { goed = lot(8); open = []; klaar = false; laatste = -1; $('kluis-tekst').textContent = 'Tik op een kluisje. De sleutel ligt elke keer ergens anders.'; teken(); }
  function kies(i) {
    if (klaar || open.includes(i)) return;
    open.push(i); laatste = i;
    if (i === goed) {
      klaar = true; P.aantal++; P.som += open.length; P.zelf++; P.zelfSom += open.length;
      $('kluis-tekst').textContent = open.length === 1 ? 'In één keer raak. Dat was geluk: de kans was 1 op 8.' : `Gevonden, na ${open.length} kluisjes.${open.length > 6 ? ' Dat zat tegen.' : ''}`;
      window.dispatchEvent(new Event('potje'));
    } else $('kluis-tekst').textContent = open.length === 7 ? 'Leeg. Er is er nog maar één over.' : ['Leeg.', 'Weer leeg.', 'Ook niets.', 'Leeg. Aan de buitenkant zie je niets.', 'Nog steeds niet.', 'Leeg.'][open.length - 1];
    teken();
  }
  svg.addEventListener('click', e => { const g = e.target.closest('[data-k]'); if (g) { document.activeElement?.blur?.(); kies(+g.dataset.k); } });
  svg.addEventListener('keydown', e => { const g = e.target.closest('[data-k]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const k = +g.dataset.k; laatste = k; kies(k); } });
  $('kluis-nieuw').addEventListener('click', nieuw);
  $('kluis-honderd').addEventListener('click', () => {
    for (let i = 0; i < 100; i++) P.som += 1 + lot(8);
    P.aantal += 100; teken();
    $('kluis-tekst').textContent = 'Honderd potjes gespeeld. Het gemiddelde kruipt naar 4,5. Beter lukt niet als je kluisje voor kluisje kijkt.';
    window.dispatchEvent(new Event('potje'));
  });
  addEventListener('resize', teken);
  nieuw();
})();
