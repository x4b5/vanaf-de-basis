/* De opengewerkte koelkast van een quantumcomputer: vijf platen, van kamertemperatuur tot vlak boven het absolute nulpunt. */
(function () {
  'use strict';
  const PLATEN = [
    { naam: 'Kamer', c: '20 °C', y: 40, b: 0, kleur: '#d9502c', tekst: 'Hier staan gewone computers. Die sturen signalen naar beneden en lezen het antwoord uit.' },
    { naam: 'Eerste plaat', c: '−223 °C', y: 92, b: 168, kleur: '#e58a3a', tekst: 'Een koelmachine doet het grove werk. Kouder dan de koudste plek op aarde is het hier al.' },
    { naam: 'Tweede plaat', c: '−269 °C', y: 172, b: 146, kleur: '#c9a64a', tekst: 'Zo koud dat helium bijna vloeibaar is. Hier worden de zwakke signalen van de chip versterkt.' },
    { naam: 'Derde plaat', c: '−272,4 °C', y: 252, b: 122, kleur: '#6fae9c', tekst: 'Kouder dan de lege ruimte tussen de sterren: daar is het ongeveer −270 °C.' },
    { naam: 'Vierde plaat', c: '−273,05 °C', y: 322, b: 98, kleur: '#3e8fae', tekst: 'Een mengsel van twee soorten helium haalt de laatste restjes warmte weg.' },
    { naam: 'De chip', c: '−273,13 °C', y: 392, b: 76, kleur: '#2b5fb8', tekst: 'Helemaal onderin zitten de rekendeeltjes. Nog twee honderdste graad kouder en je bent bij het absolute nulpunt: kouder bestaat niet.' },
  ];
  const svg = document.getElementById('koelkast'), schuif = document.getElementById('diepte');
  const M = 190;
  const plaat = (y, b, kleur, aan) => `<path class="zij" style="fill:${kleur}" d="M${M - b} ${y}v12a${b} ${b * .2} 0 0 0 ${2 * b} 0v-12z"/><ellipse class="plaat${aan ? ' aan' : ''}" style="fill:${kleur}" cx="${M}" cy="${y}" rx="${b}" ry="${b * .2}"/>`;
  function teken() {
    const n = Number(schuif.value);
    let s = '<path class="vat" d="M4 74V430Q4 506 190 506T376 430V74"/><path class="vat2" d="M4 74a186 34 0 0 1 372 0"/>';
    /* van onder naar boven tekenen, zodat elke plaat over de draden eronder valt */
    for (let i = PLATEN.length - 1; i >= 1; i--) {
      const p = PLATEN[i];
      s += `<g class="etage" data-i="${i}" style="opacity:${i <= n ? 1 : .22}">`;
      if (i === 5) s += `<path class="stang" d="M${M} 400v34"/><rect class="chip" x="${M - 32}" y="430" width="64" height="44" rx="4"/><path class="raster" d="M${M - 20} 440h40v24h-40zM${M - 7} 440v24M${M + 7} 440v24M${M - 20} 452h40"/>`;
      if (i < 5) {
        const q = PLATEN[i + 1];
        for (let k = -3; k <= 3; k++) { const x = M + k * q.b * .27; s += `<path class="draad" d="M${x} ${p.y + 10}c0 14 ${k % 2 ? 12 : -12} 16 ${k % 2 ? 12 : -12} ${(q.y - p.y) / 2 - 8}s${k % 2 ? -12 : 12} 14 ${k % 2 ? -12 : 12} ${(q.y - p.y) / 2 - 4}"/>`; }
        s += [-1, 1].map(k => `<path class="stang" d="M${M + k * q.b * .9} ${p.y + 6}V${q.y}"/>`).join('');
      }
      s += plaat(p.y, p.b, p.kleur, i === n) + '</g>';
    }
    /* thermometer rechts */
    const y = PLATEN[n].y;
    s += `<path class="buis" d="M398 34V474"/><path class="kwik" d="M398 34V${n === 5 ? 452 : y}" style="stroke:${PLATEN[n].kleur}"/>`;
    PLATEN.forEach((p, i) => { const py = i === 5 ? 452 : p.y; s += `<circle class="maat${i === n ? ' aan' : ''}" data-i="${i}" cx="398" cy="${py}" r="${i === n ? 12 : 6}" style="fill:${p.kleur}"/>`; });
    if (n > 0) s += `<path class="wijs" d="M${M + PLATEN[n].b * (n === 5 ? .44 : 1)} ${n === 5 ? 452 : y}H384"/>`;
    svg.innerHTML = s;
    document.getElementById('o-diepte').textContent = PLATEN[n].naam.toLowerCase();
    document.getElementById('graden').textContent = PLATEN[n].c;
    document.getElementById('koel-tekst').textContent = PLATEN[n].tekst;
  }
  schuif.addEventListener('input', teken);
  svg.addEventListener('click', e => { const g = e.target.closest('[data-i]'); if (g) { schuif.value = g.dataset.i; teken(); } });
  teken();
})();
