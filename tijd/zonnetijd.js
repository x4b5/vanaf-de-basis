/* De klok aan de muur naast de tijd die de zon aangeeft op een plek in Nederland, en de Amsterdamse Tijd van 1909 tot 1940. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), PLEK = [['Vlissingen', 3.57], ['Amsterdam', 4.884], ['Maastricht', 5.69], ['Groningen', 6.57], ['Enschede', 6.9]]; let kies = 1;
  const deel = d => [d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()], cijfers = a => a.map((n, i) => i ? String(n).padStart(2, '0') : n).join(':');
  const muur = nu => { const p = Object.fromEntries(new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false }).formatToParts(nu).map(x => [x.type, +x.value])); return [p.hour % 24, p.minute, p.second]; };
  const wijzer = (x, y, hoek, l, dik, kl) => `<line x1="${x}" y1="${y}" x2="${(x + Math.sin(hoek) * l).toFixed(1)}" y2="${(y - Math.cos(hoek) * l).toFixed(1)}" stroke="${kl}" stroke-width="${dik}" stroke-linecap="round"/>`;
  const klok = (x, [u, m, s], naam) => { const y = 112, r = 88, w = 2 * Math.PI; let t = `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="var(--ti)" stroke-width="7"/>`; for (let i = 0; i < 12; i++) { const a = i / 12 * w; t += `<line x1="${(x + Math.sin(a) * 66).toFixed(1)}" y1="${(y - Math.cos(a) * 66).toFixed(1)}" x2="${(x + Math.sin(a) * 76).toFixed(1)}" y2="${(y - Math.cos(a) * 76).toFixed(1)}" stroke="var(--ti)" stroke-width="${i % 3 ? 3 : 7}"/>`; }
    return t + wijzer(x, y, (u % 12 + m / 60) / 12 * w, 42, 9, 'var(--ti)') + wijzer(x, y, (m + s / 60) / 60 * w, 62, 6, 'var(--ti)') + wijzer(x, y, s / 60 * w, 66, 3, '#d81f26') + `<circle cx="${x}" cy="${y}" r="6" fill="#d81f26"/><text x="${x}" y="230" text-anchor="middle" style="font-size:16px">${naam}</text><text x="${x}" y="258" text-anchor="middle" style="font-size:22px;font-weight:700;font-variant-numeric:tabular-nums">${cijfers([u, m, s])}</text>`; };
  function teken() { const nu = new Date(), [naam, l] = PLEK[kies]; $('p-zon').innerHTML = klok(110, muur(nu), 'aan de muur') + klok(330, deel(new Date(+nu + l * 240e3)), 'volgens de zon'); }
  function vertel() { const [naam, l] = PLEK[kies], s = Math.round((l - 4.884) * 240), m = Math.abs(s); $('zon-tekst').textContent = kies === 1 ? 'Dit is de oude Amsterdamse Tijd: 19 minuten en 32 seconden voor op Greenwich. Van 1909 tot 1937 gold precies die tijd in het hele land.' : `In ${naam} staat de zon ${Math.floor(m / 60)} minuten en ${m % 60} seconden ${s > 0 ? 'eerder' : 'later'} op haar hoogste punt dan in Amsterdam.`; }
  $('zon-plek').innerHTML = PLEK.map(([n], i) => `<button type="button" aria-pressed="${i === kies}">${n}</button>`).join('');
  $('zon-plek').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; kies = [...$('zon-plek').children].indexOf(k); [...$('zon-plek').children].forEach(q => q.setAttribute('aria-pressed', q === k)); teken(); vertel(); });
  teken(); vertel(); setInterval(teken, 1000);
})();
