/* De lachepidemie van Tanganyika, 1962. Getallen: Rankin en Philip (1963), zoals weergegeven door Hempelmann (2007). Elk stipje is een echt geteld mens; waar in het vak het stipje staat, zegt niets. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), svg = $('epi-svg'), s = $('epi-dag'); if (!svg) return;
  const M = ['januari', 'februari', 'maart', 'april', 'mei', 'juni'], dag = d => { const t = new Date(Date.UTC(1962, 0, 30 + d)); return t.getUTCDate() + ' ' + M[t.getUTCMonth()]; };
  // dag 0 = 30 januari; 47 = 18 maart; 111 = 21 mei; 151 = 30 juni
  const loop = (d, a, b) => Math.max(0, Math.min(1, (d - a) / (b - a)));
  function rij(y, n, vol, titel, onder, perRij, stap, r, dicht) {
    let h = `<text x="12" y="${y}" style="font-size:16px;font-weight:600">${titel}</text><text x="388" y="${y}" text-anchor="end" style="font-size:14px">${onder}</text>`;
    for (let i = 0; i < n; i++) { const k = (i * 61) % n < vol; h += `<circle cx="${16 + (i % perRij) * stap}" cy="${y + 15 + Math.floor(i / perRij) * stap}" r="${r}" fill="${k ? '#c4123a' : dicht ? '#d5d2e6' : '#fff'}" stroke="#1b1464" stroke-width="${r > 2 ? 1 : 0}"/>`; }
    return h;
  }
  function teken() {
    const d = +s.value, eerste = d < 1 ? 3 : Math.round(3 + 92 * loop(d, 0, 47)), tweede = Math.round(57 * loop(d, 111, 148)), dicht = (d >= 47 && d < 111) || d >= 150;
    const nsh = Math.round(217 * loop(d, 55, 88)), ram = Math.round(48 * loop(d, 126, 144)), terug = d >= 111;
    $('o-epi-dag').textContent = dag(d);
    let h = '<rect width="400" height="386" rx="12" fill="#fffbe0"/>';
    h += rij(28, 159, terug ? tweede : eerste, 'School in Kashasha', dicht ? `dicht, ${terug ? tweede : eerste} van 159` : `${terug ? tweede : eerste} van 159`, 32, 12, 4.4, dicht);
    h += rij(124, 154, ram, 'Meisjesschool Ramashenye', `${ram} van 154`, 32, 12, 4.4);
    h += `<text x="12" y="220" style="font-size:16px;font-weight:600">Dorp Nshamba</text><text x="388" y="220" text-anchor="end" style="font-size:14px">${nsh} van ongeveer 10.000</text>`;
    // 10.000 mensen: 100 vakjes van 100, per 10 getekend
    let wit = '', rood = ''; for (let i = 0; i < 1000; i++) { const x = 13 + (i % 50) * 7.6, y = 232 + Math.floor(i / 50) * 7.2; if ((i * 377) % 1000 < nsh / 10) rood += `M${x} ${y}h5v5h-5z`; else wit += `M${x} ${y}h5v5h-5z`; }
    h += `<path d="${wit}" fill="#cfcbe4"/><path d="${rood}" fill="#c4123a"/>`;
    svg.innerHTML = h;
    $('epi-tekst').textContent = d < 1 ? 'Drie meisjes op een internaat krijgen een aanval. Ze lachen en huilen, en zijn bang.' : d < 47 ? 'Het gaat van leerling naar leerling. De leraren krijgen het niet. De klachten houden een paar uur tot zestien dagen aan, gemiddeld een week. In die tijd lachen de meisjes niet onafgebroken, maar bij vlagen.' : d < 55 ? 'De school gaat dicht. De meisjes gaan naar huis.' : d < 88 ? 'In Nshamba, waar enkele meisjes wonen, begint het ook. Een blokje staat hier voor tien mensen.' : d < 111 ? 'In Nshamba zijn 217 mensen geteld. Dat is ongeveer 2 op de 100, en dus niet het hele dorp.' : d < 126 ? 'De school gaat weer open, en het begint opnieuw.' : d < 150 ? 'Ook op een andere meisjesschool worden leerlingen ziek.' : 'De school sluit weer. In bloed en eten is niets gevonden: geen gif en geen bekend virus.';
  }
  s.addEventListener('input', teken); teken();
})();
