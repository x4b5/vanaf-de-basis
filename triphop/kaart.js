/* Bristol op schaal, uit lengte- en breedtegraden. De rivier is met de hand vereenvoudigd. */
(function () {
  'use strict';
  const { $, INKT, KLEUR } = window.Teken, el = $('kaart'), F = Math.cos(51.46 * Math.PI / 180);
  const P = [
    ['St Pauls', 51.4645, -2.5795, 'kick', 'Hier woonden veel mensen uit het Caribisch gebied. Hier stonden de sound systems, hier was de rel van 1980 en hier is het carnaval. Aan Ashley Road lag de studio van Smith &amp; Mighty.', 'vak-haven', 1],
    ['De Dug Out', 51.4556, -2.6005, 'hat', 'Een kelder op Park Row, tussen de rijke heuvel en de arme buurt. The Wild Bunch draaide er tot de club in 1986 dichtging.', 'vak-wild', 1],
    ['Knowle West', 51.4215, -2.5890, 'stem', 'Een buurt met sociale huurwoningen aan de zuidkant, vooral wit en arm. Tricky groeide er op, en ook de broers Flynn en Krust van Fresh 4.', 'vak-naam', 1],
    ['Bristol Beacon', 51.4549, -2.5985, 'snare', 'De grootste concertzaal. Hij heette tot 2020 Colston Hall, naar een slavenhandelaar. Massive Attack weigerde er onder die naam te spelen.', 'vak-erfenis', -1],
    ['Clifton Down', 51.4735, -2.6230, 'bas', 'Een groot grasveld boven de stad. Op 25 augustus 2024 gaf Massive Attack er een concert met zo min mogelijk uitstoot.', 'vak-nu', -1],
    ['Portishead', 51.4840, -2.7680, 'sample', 'Het kustplaatsje waar Geoff Barrow opgroeide. Er gebeurde volgens hem weinig. Zijn groep noemde zich naar het plaatsje, en daardoor kennen mensen in de hele wereld nu die naam.', 'vak-blauw', 1]
  ];
  let nu = 0;
  function teken() {
    const smal = el.clientWidth < 520, W = 720, H = smal ? 520 : 440, s = 4230, X = lo => 52 + (lo + 2.768) * s * F, Y = la => (smal ? 80 : 44) + (51.497 - la) * s, m = smal ? 27 : 18;
    const riv = [[51.506, -2.715], [51.497, -2.695], [51.489, -2.672], [51.480, -2.650], [51.4685, -2.6365], [51.455, -2.628], [51.4475, -2.619], [51.4465, -2.603], [51.4445, -2.590], [51.449, -2.577], [51.4515, -2.560], [51.446, -2.520]].map(([a, o], i) => `${i ? 'L' : 'M'}${X(o).toFixed(0)} ${Y(a).toFixed(0)}`).join('');
    el.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const km = (X(-2.6) - X(-2.6 - 1 / (111.32 * F))) * 2;
    el.innerHTML = `<rect width="${W}" height="${H}" fill="#e9e4da"/><path d="M0 0H${X(-2.73)}L${X(-2.755)} ${Y(51.496)}L${X(-2.79)} ${Y(51.486)}L0 ${Y(51.479)}Z" fill="#a9d3d6"/><text x="14" y="${m + 12}" style="font-size:${m}px;font-style:italic">Kanaal van Bristol</text><path d="${riv}" fill="none" stroke="#a9d3d6" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><text x="${X(-2.665)}" y="${Y(51.4895)}" text-anchor="start" style="font-size:${m}px;font-style:italic">Avon</text>` +
      P.map(([n, la, lo, k, , , r], i) => { const x = X(lo), y = Y(la), a = i === nu, kant = i === 5 ? 1 : r; return `<g data-p="${i}">${a ? `<circle cx="${x}" cy="${y}" r="26" fill="${KLEUR[k]}" opacity=".35"/>` : ''}<circle cx="${x}" cy="${y}" r="${a ? 15 : 10}" fill="${KLEUR[k]}" stroke="${INKT}" stroke-width="3"/><text x="${x + kant * 22}" y="${y + (n === 'De Dug Out' ? m * .7 : n === 'Bristol Beacon' ? m : m * .35)}" text-anchor="${kant > 0 ? 'start' : 'end'}" style="font-size:${m + (a ? 2 : 0)}px;font-weight:${a ? 700 : 400};paint-order:stroke;stroke:#e9e4da;stroke-width:5px">${n}</text></g>`; }).join('') +
      `<path d="M24 ${H - 26}h${km}" stroke="${INKT}" stroke-width="5"/><text x="${34 + km}" y="${H - 20}" style="font-size:${m}px">2 kilometer</text>`;
  }
  const kies = i => { nu = i; const [n, , , , t, v] = P[i]; $('kaart-naam').textContent = n; $('kaart-tekst').innerHTML = `${t} <a href="#${v}">Naar dit deel van het verhaal</a>`; [...$('kaart-knoppen').children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); teken(); };
  $('kaart-knoppen').innerHTML = P.map(([n], i) => `<button type="button" data-p="${i}">${n}</button>`).join('');
  [el, $('kaart-knoppen')].forEach(q => q.addEventListener('click', e => { const g = e.target.closest('[data-p]'); if (g) kies(+g.dataset.p); }));
  addEventListener('resize', teken); kies(0);
})();
