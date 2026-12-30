/* Voorspel vanaf 1980: jouw rechte lijn tegen de gemeten temperatuur, met de voorspelling van Exxon als vergelijking. */
(function () {
  'use strict';
  const { $, nl, bij } = window.Teken, K = window.Klimaat, G = K.GEMETEN, gem = (a, b) => K.gem(G.slice(a - 1850, b - 1850 + 1)), start = gem(1975, 1985), nu = gem(2016, 2025); let exxon = false;
  function teken() {
    const h = +$('vs').value, eind = start + h * 4.05; $('o-vs').textContent = nl(h, 2) + ' graad per tien jaar'; // het midden van 2016 tot 2025 is 2020,5
    const lijnen = [{ pt: G.map((t, i) => [1850 + i, t]).filter(p => p[0] >= 1950), kleur: '#8ba3b2', naam: 'gemeten', bij: [1951, .72] }, { pt: [[1980, start], [2025, start + h * 4.5]], kleur: '#d6322b', naam: 'jouw lijn', bij: [1983, 1.9] }];
    if (exxon) lijnen.push({ pt: [[1980, start], [2025, start + .9]], kleur: '#1f6fae', stippel: true, naam: 'Exxon, intern', bij: [1983, 1.65] });
    window.tekenGrafiek($('vs-svg'), { x: [1950, 2027], y: [-.3, 2.2], xas: [1960, 1980, 2000, 2020].map(v => [v, v]), yas: [0, .5, 1, 1.5, 2].map(v => [v, nl(v, 1)]), xnaam: '', ynaam: 'graden boven 1850–1900', lijnen });
    const v = eind - nu; $('vs-tekst').textContent = Math.abs(v) < .06 ? 'Raak. Jouw lijn komt uit waar de metingen van de laatste tien jaar liggen.' : `Jouw lijn komt voor de laatste tien jaar ${nl(Math.abs(v), 1) === '0,0' ? 'iets' : nl(Math.abs(v), 1) + ' graad'} te ${v > 0 ? 'hoog' : 'laag'} uit.`;
    if (exxon) $('vs-tekst').textContent += ' De blauwe streep is 0,20 graad per tien jaar, het gemiddelde van wat de onderzoekers van Exxon tussen 1977 en 2003 intern voorspelden.';
  }
  $('vs').addEventListener('input', teken); $('vs-exxon').addEventListener('click', () => { exxon = !exxon; $('vs-exxon').setAttribute('aria-pressed', exxon); teken(); }); bij(teken);
})();
