/* Zes dwarsdoorsneden van de Atlantische Oceaan, zoals Marie Tharp ze onder elkaar legde. De profielen zijn verzonnen, de spleet in het midden niet. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), svg = $('th-svg'); if (!svg) return;
  const schuif = $('th-plek'), knop = $('th-zet'), beving = $('th-beving'), uit = $('th-tekst'), MID = [.5, .44, .4, .46, .56, .6], DIEP = [30, 32, 28, 19, 17, 20], RIJ = 62;
  const ruis = i => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
  const N = 200;
  // hoogte in eenheden boven de rand van de rij: kust, vlakte, bergrug met bulten, en de spleet
  const lijnen = MID.map((m, r) => Array.from({ length: N + 1 }, (_, i) => {
    const x = i / N, kust = 46 * (Math.exp(-((x / .07) ** 2)) + Math.exp(-(((1 - x) / .07) ** 2))), rug = 34 * Math.exp(-(((x - m) / .17) ** 2)), dicht = Math.min(1, rug / 16);
    const bult = (ruis(Math.floor(i / 3) + r * 91) - .5) * 11 * dicht + (ruis(i + r * 317) - .5) * 4 * dicht, d = Math.abs(x - m);
    return Math.max(1, kust + rug + bult - (d < .02 ? DIEP[r] * (1 - d / .02) : 0));
  }));
  let gezet = [], aan = false;
  function teken() {
    const nu = gezet.length, x = v => 10 + v * 380; let h = '<rect width="400" height="392" fill="#fff"/>';
    lijnen.forEach((l, r) => { const y = 8 + (r + 1) * RIJ - 4; h += `<path d="M10 ${y}${l.map((v, i) => `L${x(i / N).toFixed(1)} ${(y - v).toFixed(1)}`).join('')}L390 ${y}Z" fill="${r === nu ? '#58a6e0' : '#c9d3dc'}" stroke="#0a1c38" stroke-width="1.2" stroke-linejoin="round"/>`; });
    if (aan) for (let i = 0; i < 90; i++) { const t = ruis(i + 500) * 5, a = Math.floor(t), m = MID[a] + (MID[a + 1] - MID[a]) * (t - a) + (ruis(i + 900) - .5) * .03; h += `<circle cx="${x(m).toFixed(1)}" cy="${(8 + (t + .55) * RIJ).toFixed(1)}" r="3" fill="#ee4b3a" stroke="#fff" stroke-width=".8"/>`; }
    if (nu === 6) h += `<path d="M${gezet.map((v, r) => `${x(v).toFixed(1)} ${8 + (r + .62) * RIJ}`).join('L')}" fill="none" stroke="#b0281f" stroke-width="3" stroke-dasharray="${aan ? '2 7' : ''}" stroke-linecap="round" stroke-linejoin="round"/>`;
    gezet.forEach((v, r) => { h += `<circle cx="${x(v)}" cy="${8 + (r + .62) * RIJ}" r="6" fill="#ffe27a" stroke="#0a1c38" stroke-width="2"/>`; });
    if (nu < 6) h += `<path d="M${x(schuif.value / 1000)} ${12 + nu * RIJ}V${8 + (nu + 1) * RIJ - 2}" stroke="#b0281f" stroke-width="2.5"/>`;
    svg.innerHTML = h; window.Teken.batik(svg); schuif.disabled = nu === 6; knop.textContent = nu < 6 ? 'Hier zit de spleet' : 'Begin opnieuw'; beving.hidden = nu < 6; beving.setAttribute('aria-pressed', aan);
  }
  function zeg(t) { uit.textContent = t; }
  const begin = 'Het blauwe profiel is aan de beurt. Schuif de rode lijn naar de smalle, diepe snee in de bergrug.';
  knop.addEventListener('click', () => {
    const nu = gezet.length; if (nu === 6) { gezet = []; aan = false; schuif.value = 250; zeg(begin); teken(); return; }
    if (Math.abs(schuif.value / 1000 - MID[nu]) > .022) { zeg('Daar is het niet diep genoeg. Zoek boven op de bergrug naar een snee die dieper gaat dan alle andere.'); return; }
    gezet.push(MID[nu]); if (gezet.length < 6) schuif.value = 250;
    zeg(gezet.length < 6 ? `Gevonden. Nog ${6 - gezet.length} te gaan.${gezet.length === 3 ? ' De volgende drie zijn lastiger, dat was bij Tharp ook zo.' : ''}` : 'Zes keer een snee, steeds op de kam. Verbind ze en je hebt één dal, van noord naar zuid door de hele oceaan. Leg er nu de aardbevingen overheen.'); teken();
  });
  beving.addEventListener('click', () => { aan = !aan; zeg(aan ? 'De aardbevingen liggen precies in het dal. Hier scheurt de zeebodem open en stolt er lava tot nieuwe bodem. Zo schuiven Amerika en Europa uit elkaar.' : 'De lijn is het dal dat jij vond.'); teken(); });
  schuif.addEventListener('input', teken);
  svg.addEventListener('click', e => { if (gezet.length === 6) return; const b = svg.getBoundingClientRect(); schuif.value = Math.round(((e.clientX - b.left) / b.width * 400 - 10) / 380 * 1000); teken(); });
  zeg(begin); teken();
})();
