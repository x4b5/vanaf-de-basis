/* Het papier van Jocelyn Bell, 1967. Twee nagebootste signalen met de echte tussentijden: 1,337 seconde (nu PSR B1919+21) en 1,188 seconde (PSR B1133+16).
   Hoogte en ruis van de pieken zijn toeval. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), svg = $('puls-svg'), s = $('puls-tijd'); if (!svg) return;
  const PLEK = [{ P: 1.337, f: .62, uit: 'november 1967' }, { P: 1.188, f: .41, uit: 'december 1967' }], S = 19.2, X0 = 12, DUUR = 19.6;
  let zaad = 7; const r = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
  const lijn = PLEK.map(p => { const h = []; for (let n = 0; n < 20; n++) h.push(r() < .14 ? .12 : .45 + .55 * r()); let d = 'M12 0'; for (let x = 0; x <= DUUR * S; x += 1) { const t = x / S; let y = (r() - .5) * 7; h.forEach((a, n) => { const q = (t - p.f - n * p.P) / .035; y -= a * 62 * Math.exp(-q * q / 2); }); d += `L${(X0 + x).toFixed(1)} ${y.toFixed(1)}`; } return d; });
  let plek = 0, gevonden = [false, false];
  function teken() {
    const v = +s.value / 1000, p = PLEK[plek], goed = Math.abs(v - p.P) < .006; if (goed) gevonden[plek] = true;
    $('o-puls-tijd').textContent = v.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' seconde';
    let h = '<rect width="400" height="190" rx="12" fill="#fffdf2"/>'; for (let x = 12; x < 392; x += S) h += `<path d="M${x} 14V146" stroke="#d9e6d2" stroke-width="1"/>`; for (let y = 26; y < 146; y += 20) h += `<path d="M12 ${y}H388" stroke="#d9e6d2"/>`;
    for (let n = 0; p.f + n * v < DUUR; n++) { const x = X0 + (p.f + n * v) * S; h += `<path d="M${x.toFixed(1)} 34V150" stroke="${goed ? '#1c8a4c' : '#ff9d2e'}" stroke-width="2.5" opacity=".75"/>`; }
    h += `<path d="${lijn[plek]}" transform="translate(0 122)" fill="none" stroke="#24124f" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 166h${S * 5}M12 161v10M${12 + S * 5} 161v10" stroke="#24124f" stroke-width="2"/><text x="${20 + S * 5}" y="171" style="font-size:14px">5 seconden</text><text x="388" y="171" text-anchor="end" style="font-size:14px">${plek ? 'andere plek, ' : ''}${p.uit}</text>`;
    svg.innerHTML = h; $('puls-ander').hidden = !gevonden[0]; $('puls-ander').textContent = plek ? 'Terug naar de eerste plek' : 'Kijk op een heel andere plek aan de hemel';
    $('puls-tekst').textContent = goed ? (plek ? 'Weer raak, met een eigen ritme. Dat twee beschavingen, ver uit elkaar, tegelijk op dezelfde manier naar ons seinen, is heel onwaarschijnlijk. Dit moet iets zijn wat de natuur zelf maakt.' : 'Raak. Elke 1,34 seconde komt er een piek, en de volgende dag nog precies zo. Geen ster die men toen kende, kon zo snel knipperen. Daarom dacht de groep even aan een zender. Kijk nu op een andere plek aan de hemel.') : plek ? 'Hier zit ook een ritme in, maar niet hetzelfde. Zoek het.' : 'De oranje strepen lopen uit de pas met de pieken. Schuif tot ze over de hele breedte samenvallen. Een enkele piek mag ontbreken.';
  }
  s.addEventListener('input', teken); $('puls-ander').addEventListener('click', () => { plek = 1 - plek; s.value = 1000; teken(); s.focus({ preventScroll: true }); }); teken();
})();
