/* Eén beweging, twee manieren om haar te gebaren. Aandelen uit Senghas, Kita en Özyürek (2004). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), svg = $('rol-svg'); if (!svg) return;
  const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // samen en na elkaar tellen soms boven de honderd op: wie beide deed, telt twee keer mee
  const G = [['Horenden die Spaans spreken', 100, 0, 'Dit zijn geen gebarentaalgebruikers, maar mensen die met hun handen meepraten. Hun gebaar lijkt op een plaatje van wat ze zagen: rollen en dalen tegelijk.'], ['Eerste groep, op school vóór 1984', 73, 27, 'De eerste kinderen gebaarden meestal nog als een plaatje. Toch haalt ruim een kwart van de uitingen de beweging al uit elkaar.'], ['Tweede groep, 1984 tot 1993', 32, 78, 'Nu is ‘na elkaar’ de gewone manier. Deze kinderen leerden van de eersten en deden het anders: eerst rollen, dan dalen. In de film gebeurt dat tegelijk, maar in hun taal zijn het twee losse woorden geworden.'], ['Derde groep, na 1993', 38, 73, 'Ook de jongsten gebaren meestal eerst het rollen en dan het dalen, zonder dat iemand het hun heeft uitgelegd. Met losse stukken kun je iets nieuws maken: rollen en omhoog, of springen en dalen.']];
  let nu = 0, t = 1, klok = 0;
  const hand = (x, y, a) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><circle r="11" fill="#e9bd8a" stroke="#1a1f4d" stroke-width="2"/><path d="M0 -10V-19" stroke="#1a1f4d" stroke-width="7" stroke-linecap="round"/><path d="M0 -10V-19" stroke="#e9bd8a" stroke-width="3.6" stroke-linecap="round"/></g>`;
  function spoor(x0, na, q) { // het pad van de hand tot nu, en de hand zelf
    const p = []; for (let i = 0; i <= 90 * q; i++) { const u = i / 90; if (na) p.push(u < .5 ? [x0 + 14 * Math.sin(u * 25.13), 62 - 14 * Math.cos(u * 25.13) + 14] : [x0 + (u - .5) * 176, 62 + (u - .5) * 176]); else p.push([x0 + u * 88 + 14 * Math.sin(u * 25.13), 62 + u * 88 - 14 * Math.cos(u * 25.13) + 14]); }
    const e = p[p.length - 1]; return `<path d="M${p.map(v => v[0].toFixed(1) + ' ' + v[1].toFixed(1)).join('L')}" fill="none" stroke="#2f55c4" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` + hand(e[0], e[1], na && q > .5 ? 135 : q * 1440);
  }
  function teken() {
    const g = G[nu]; let h = '<rect width="400" height="280" rx="14" fill="#fbf1e4"/><path d="M200 14V262" stroke="#b97a3f" stroke-width="1.5" stroke-dasharray="3 6"/>';
    h += '<text x="18" y="32" style="font-size:16px;font-weight:600">Tegelijk</text><text x="218" y="32" style="font-size:16px;font-weight:600">Na elkaar</text>' + spoor(52, false, t) + spoor(252, true, t);
    [[18, g[1], '#b97a3f'], [218, g[2], '#2f55c4']].forEach(([x, v, k]) => { h += `<rect x="${x}" y="206" width="164" height="18" rx="5" fill="#fff"/><rect x="${x}" y="206" width="${1.64 * v}" height="18" rx="5" fill="${k}"/><text x="${x}" y="246" style="font-size:16px;font-weight:600">${v} van de 100</text>`; });
    svg.innerHTML = h; T.klei(svg); $('rol-tekst').textContent = g[3];
  }
  function speel() { cancelAnimationFrame(klok); if (stil) { t = 1; teken(); return; } const b = performance.now(); const stap = n => { t = Math.min(1, (n - b) / 2600); t = Math.max(.01, t); teken(); if (t < 1) klok = requestAnimationFrame(stap); }; klok = requestAnimationFrame(stap); }
  G.forEach((g, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = g[0]; b.setAttribute('aria-pressed', i === 0); b.addEventListener('click', () => { nu = i; [...$('rol-kies').children].forEach((k, j) => k.setAttribute('aria-pressed', j === i)); speel(); }); $('rol-kies').append(b); });
  $('rol-speel').addEventListener('click', speel); teken();
})();
