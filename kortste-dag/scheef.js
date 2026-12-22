/* De aarde op de kortste dag van het noordelijk halfrond, met een zelf gekozen helling en breedtegraad. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const RAD = Math.PI / 180;
  /* lengte van de dag in uren; -0,833 graden is de zonsrand met de breking van de lucht, net als bij de tijden hierboven */
  function daglengte(breedte, decl) {
    const b = Math.min(breedte, 89.999) * RAD, d = decl * RAD;
    const c = (Math.sin(-.833 * RAD) - Math.sin(b) * Math.sin(d)) / (Math.cos(b) * Math.cos(d));
    return c >= 1 ? 0 : c <= -1 ? 24 : 2 * Math.acos(c) / RAD / 15;
  }
  const duur = u => { const m = Math.round(u * 60); return Math.floor(m / 60) + ' uur' + (m % 60 ? ' en ' + m % 60 + ' min' : ''); };
  const PLEK = { 0: 'evenaar', 40: '40° · Madrid', 52: '52° · Utrecht', 60: '60° · Oslo', 71: '71° · Noordkaap', 90: 'noordpool' };

  function teken() {
    const hoek = Number($('hoek').value), br = Number($('breedte').value);
    const kort = daglengte(br, -hoek), lang = daglengte(br, hoek);
    $('o-hoek').textContent = hoek.toLocaleString('nl-NL') + '°';
    $('o-breedte').textContent = PLEK[br] || br + '° noorderbreedte';
    $('b-kort').textContent = duur(kort);
    $('b-lang').textContent = duur(lang);
    $('bol-tekst').textContent = kort === 0 ? 'De hele cirkel ligt in het donker. De zon komt deze dag niet op.'
      : hoek < 1 ? 'De aarde staat rechtop. Elke cirkel ligt half in het licht, waar je ook woont en welke dag het ook is.'
        : lang - kort < 1 ? 'Zo dicht bij de evenaar merk je bijna niets van de scheve stand.'
          : `Tussen de kortste en de langste dag zit hier ${duur(lang - kort)}.`;

    /* bol met straal 1 om (0,0); het licht komt van links, de noordpool helt ervan weg, dus naar rechts */
    const svg = $('bol'), B = 640, H = 340, R = 128, cx = 350, cy = 172, a = hoek * RAD;
    const as = [Math.sin(a), -Math.cos(a)]; // richting van de noordpool op het scherm
    const dwars = [Math.cos(a), Math.sin(a)];
    const h = Math.sin(br * RAD) * R, r = Math.cos(br * RAD) * R;
    const mid = [cx + as[0] * h, cy + as[1] * h];
    /* de breedtecirkel staat precies op zijn kant; een klein beetje kantelen maakt hem zichtbaar als ellips */
    const punt = t => { const p = Math.cos(t) * r, q = Math.sin(t) * r * .2; return [mid[0] + dwars[0] * p - as[0] * q, mid[1] + dwars[1] * p - as[1] * q]; };
    const boog = (van, tot) => { let d = ''; for (let i = 0; i <= 40; i++) { const [x, y] = punt(van + (tot - van) * i / 40); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; };
    /* het deel met daglicht is de kant naar de zon: links, dus rond t = pi */
    const half = Math.PI * kort / 24;
    const dag = kort > 0 ? `<path class="b-dag" d="${boog(Math.PI - half, Math.PI + half)}"/>` : '';
    const nacht = kort < 24 ? `<path class="b-nacht" d="${boog(Math.PI + half, 3 * Math.PI - half)}"/>` : '';
    const ev = t => { const p = Math.cos(t) * R, q = Math.sin(t) * R * .2; return [cx + dwars[0] * p - as[0] * q, cy + dwars[1] * p - as[1] * q]; };
    let evd = ''; for (let i = 0; i <= 40; i++) { const [x, y] = ev(-Math.PI + Math.PI * i / 40); evd += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }
    const [px, py] = punt(Math.PI);
    let stralen = '';
    for (let i = 0; i < 6; i++) stralen += `<path class="b-straal" d="M96 ${62 + i * 44}H${190 + (i === 0 || i === 5 ? 34 : 0)}"/>`;
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    svg.innerHTML = `<defs><clipPath id="k-bol"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>
      <rect class="b-ruimte" width="${B}" height="${H}" rx="8"/>
      <circle class="b-zon" cx="0" cy="${cy}" r="78"/>${stralen}
      <path class="b-as" d="M${cx - as[0] * 162} ${cy - as[1] * 162}L${cx + as[0] * 162} ${cy + as[1] * 162}"/>
      <path class="b-recht" d="M${cx} ${cy - 162}V${cy + 162}"/>
      <circle class="b-zee" cx="${cx}" cy="${cy}" r="${R}"/>
      <g clip-path="url(#k-bol)"><rect class="b-donker" x="${cx}" y="0" width="${R + 4}" height="${H}"/></g>
      <path class="b-evenaar" d="${evd}"/>${nacht}${dag}
      <circle class="b-jij" cx="${px}" cy="${py}" r="8"/>
      <text x="${cx + as[0] * 162 + 12}" y="${cy + as[1] * 162 + 6}">noordpool</text>
      <text class="b-op-zon" x="12" y="${cy + 5}">zon</text>
      <text x="${B - 16}" y="${H - 18}" text-anchor="end">nachtkant</text>`;
  }
  ['hoek', 'breedte'].forEach(id => $(id).addEventListener('input', teken));
  $('echt').addEventListener('click', () => { $('hoek').value = 23.4; $('breedte').value = 52; teken(); });
  teken();
})();
