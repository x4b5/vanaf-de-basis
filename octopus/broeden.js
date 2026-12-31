/* Een diepzeeoctopus op haar eieren, 53 maanden lang. Kleur en maat van het dier zijn getekend naar de beschrijving van Robison en anderen (2014). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), svg = $('br-svg'), s = $('br-maand'); if (!svg) return;
  const DUUR = [['Kip', .7], ['Gewone octopus', 3], ['Mens', 9], ['Olifant', 21], ['Alpensalamander', 48]], meng = (a, b, q) => a.map((v, i) => Math.round(v + (b[i] - v) * q));
  function teken() {
    const m = +s.value, q = m / 53, uit = m >= 53, klein = 1 - .22 * q, kleur = `rgb(${(m < 1.5 ? meng([176, 128, 182], [226, 212, 226], m / 1.5) : meng([226, 212, 226], [240, 238, 236], q)).join()})`;
    $('o-br-maand').textContent = m < 1 ? 'het begin' : m === 1 ? '1 maand' : m + ' maanden';
    let h = '<rect width="400" height="176" rx="10" fill="#0f2c4d"/><path d="M0 0H400V66Q330 84 250 70T90 74T0 62Z" fill="#6d6470"/>';
    const e = 6 + 9 * q; // de eieren groeien van 1,5 naar 3,3 centimeter
    for (let i = 0; i < 26; i++) { const x = 92 + i * 8.6, y = 70 + (i % 3) * 5; h += uit ? `<path d="M${x} ${y - 4}l2 ${e}M${x} ${y - 4}l-2 ${e}" stroke="#d8cfa8" stroke-width="1.2"/>` : `<ellipse cx="${x}" cy="${y + e / 2 - 4}" rx="${1.8 + 2 * q}" ry="${e / 2}" fill="#fff6cf"/>`; }
    const been = i => { const a = -1.25 + i * .357, x = Math.sin(a) * 118, y = -34 - Math.cos(a) * 16; return `<path d="M${Math.sin(a) * 26} 6Q${x * .7} 26 ${x} ${y}" fill="none" stroke="${kleur}" stroke-width="${11 - Math.abs(a) * 2}" stroke-linecap="round"/>`; };
    if (!uit) h += `<g transform="translate(200 112) scale(${klein})">${Array.from({ length: 8 }, (_, i) => been(i)).join('')}<ellipse cx="0" cy="26" rx="33" ry="30" fill="${kleur}"/><ellipse cx="0" cy="2" rx="25" ry="15" fill="${kleur}"/><ellipse cx="-14" cy="2" rx="6" ry="7" fill="${q > .7 ? '#9fb0bd' : '#1c2f4a'}"/><ellipse cx="14" cy="2" rx="6" ry="7" fill="${q > .7 ? '#9fb0bd' : '#1c2f4a'}"/></g>`;
    else h += Array.from({ length: 14 }, (_, i) => { const x = 60 + (i * 67) % 290, y = 108 + (i * 29) % 52; return `<g transform="translate(${x} ${y}) scale(.9)"><ellipse rx="5" ry="6" fill="#c99ad0"/><path d="M-4 5l-3 6M-1 6l-1 7M2 6l2 7M4 5l4 5" stroke="#c99ad0" stroke-width="1.8" stroke-linecap="round"/><circle cx="-2" cy="1" r="1.1" fill="#1c2f4a"/><circle cx="2" cy="1" r="1.1" fill="#1c2f4a"/></g>`; }).join('');
    const X = v => 148 + v * 4.4;
    [...DUUR, ['Deze octopus', 53]].forEach(([n, d], i) => { const y = 196 + i * 25, vol = Math.min(m, d); h += `<text x="12" y="${y + 13}" style="font-size:14.5px${i === 5 ? ';font-weight:600' : ''}">${n}</text><rect x="148" y="${y}" width="${d * 4.4}" height="16" rx="4" fill="#dbe3f0"/><rect x="148" y="${y}" width="${vol * 4.4}" height="16" rx="4" fill="${i === 5 ? '#e8743b' : '#2bc9b4'}"/>`; });
    h += `<path d="M${X(m)} 190V346" stroke="#34102b" stroke-width="2" stroke-dasharray="3 4"/>`;
    svg.innerHTML = h; window.Teken.leg(svg);
    $('br-tekst').textContent = m < 1 ? 'Mei 2007. Ze is net op haar plek. Een maand eerder zag de duikrobot haar in de buurt, nog zonder eieren. Toen was haar huid paars en ruw.' : m < 3 ? 'Haar huid wordt snel bleker. De eieren zijn nog klein, anderhalve centimeter lang.' : m < 9 ? 'Ze is bijna wit geworden. Een gewone octopus is nu al klaar en dood. De eieren zijn hier nog maar net begonnen te groeien.' : m < 21 ? 'Een mens is geboren. Hier hangt ze nog precies zo. Stukken krab die de duikrobot haar aanbiedt, laat ze liggen.' : m < 40 ? 'Ook een olifant is nu geboren. Krabben en garnalen die te dichtbij komen, duwt ze weg. Eten zag niemand haar doen.' : m < 53 ? 'Ze is kleiner geworden, haar huid hangt los en haar ogen zijn troebel. De eieren zijn ruim twee keer zo lang als in het begin.' : 'Oktober 2011. De moeder is weg, en waarschijnlijk dood. Aan de rots hangen zo’n 160 lege omhulsels. De jongen kwamen eruit als kleine uitgaven van een volwassen octopus.';
  }
  s.addEventListener('input', teken); teken();
})();
