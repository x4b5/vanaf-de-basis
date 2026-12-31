/* Het heelal in één jaar: 13,79 miljard jaar samengeperst tot twaalf maanden, met steeds verder inzoomen op het eind. */
(function () {
  'use strict';
  const { doek, tekst, stip, lijn } = window.Korrel, $ = id => document.getElementById(id), OUD = 13.79e9, JAAR = 365 * 86400;
  // jaren geleden, wat er gebeurde, kleur
  const GEBEURD = [[OUD, 'de oerknal', '#ff9a00'], [OUD - 372e3, 'het licht komt vrij uit de mist', '#ff9a00'], [OUD - 1.5e8, 'de eerste sterren', '#ff9a00'], [4.57e9, 'de zon en de aarde', '#2b5fd9'], [5.4e8, 'dieren met ogen en schelpen', '#0b8f6a'], [6.6e7, 'de grote dinosauriërs sterven uit', '#0b8f6a'],
    [3e7, 'de eerste mensapen', '#0b8f6a'], [6e6, 'onze lijn splitst van die van de chimpansee', '#0b8f6a'], [3e5, 'de eerste mensen zoals wij', '#e0245e'], [1.17e4, 'de eerste akkers', '#e0245e'], [4600, 'de piramide van Cheops', '#e0245e'], [1550, 'het einde van het West-Romeinse rijk', '#e0245e'], [384, 'De Nachtwacht', '#e0245e'], [178, 'de Grondwet van Thorbecke', '#e0245e'], [57, 'mensen op de maan', '#e0245e']];
  const STUK = { jaar: ['Het hele jaar', 1, [0, 1, 2, 3, 4, 5]], dag: ['De laatste dag', 1 / 365, [6, 7, 8]], minuut: ['De laatste minuut', 60 / JAAR, [9, 10, 11]], tel: ['De laatste seconde', 1 / JAAR, [12, 13, 14]] };
  const nl = (n, d = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: d }), M = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  let stuk = 'jaar';
  const wanneer = (g, s) => {
    const nog = g / OUD * JAAR, d = new Date(Date.UTC(2027, 0, 1) + (JAAR - nog) * 1000), k = d.getUTCHours() + ':' + String(d.getUTCMinutes()).padStart(2, '0');
    return s === 'jaar' ? (g > OUD * .9999 ? `1 januari, ${k}` : `${d.getUTCDate()} ${M[d.getUTCMonth()]}`) : s === 'dag' ? `${k} uur` : `nog ${nl(nog, s === 'tel' ? 1 : 0)} ${s === 'tel' ? 'tel' : 'tellen'}`;
  };
  function teken() {
    const svg = $('p-kal'); if (!svg.clientWidth) return; const H = 400, b = doek(svg, H), [, deel, wie] = STUK[stuk], smal = b < 520, x = smal ? 20 : 170, t = 26, o = H - 26, Y = g => o - g / OUD / deel * (o - t);
    let s = `<rect x="${x - 9}" y="${t}" width="18" height="${o - t}" rx="9" fill="#d9dcf5"/>`;
    // het einde van de balk, waar het volgende stuk in zit
    const pl = wie.map(i => ({ g: GEBEURD[i][0], y: Y(GEBEURD[i][0]), i })); const ruim = smal ? 50 : 34; pl.forEach((p, n) => { p.v = n ? Math.max(p.y, pl[n - 1].v + ruim) : p.y; }); for (let n = pl.length - 1; n >= 0; n--) pl[n].v = Math.min(pl[n].v, n === pl.length - 1 ? o - 34 : pl[n + 1].v - ruim);
    pl.forEach(p => { const [g, naam, kl] = GEBEURD[p.i], xt = x + 46; s += lijn([[x, p.y], [x + 22, p.v], [xt - 6, p.v]], kl, 2.5) + stip(x, p.y, 7, kl, 'stroke="#fff" stroke-width="2"'); s += smal ? tekst(xt, p.v - 3, wanneer(g, stuk), { aan: 'start', maat: 15 }) + tekst(xt, p.v + 16, naam, { aan: 'start', vet: 700, maat: 15 }) : tekst(x - 20, p.v + 5, wanneer(g, stuk), { aan: 'end' }) + tekst(xt, p.v + 5, naam, { aan: 'start', vet: 700 }); });
    s += tekst(x + 46, o + 6, 'nu, 31 december om middernacht', { aan: 'start', maat: 15 }); svg.innerHTML = s;
    const L = OUD * deel; $('kal-tekst').textContent = { jaar: 'Een maand is hier ruim een miljard jaar. Alles wat je van mensen weet, zit in het laatste randje onderaan. Zoom in.', dag: `Deze ene dag duurt ${nl(L / 1e6)} miljoen jaar. Mensen zoals wij komen pas om ${wanneer(3e5, 'dag')} binnen.`, minuut: `Deze minuut duurt ${nl(Math.round(L / 100) * 100)} jaar. Alle steden, talen op schrift en oorlogen passen erin.`, tel: `Deze ene seconde duurt ${nl(L)} jaar.` }[stuk];
  }
  $('kal-stuk').innerHTML = Object.entries(STUK).map(([k, [n]]) => `<button type="button" data-k="${k}" aria-pressed="${k === stuk}">${n}</button>`).join('');
  $('kal-stuk').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; stuk = k.dataset.k; [...$('kal-stuk').children].forEach(q => q.setAttribute('aria-pressed', q === k)); teken(); });
  const leeftijd = () => { const j = +$('kal-jij').value; $('o-kal-jij').textContent = j + ' jaar'; $('kal-jij-tekst').textContent = `Jouw leven tot nu toe duurt ${nl(j / OUD * JAAR, 2)} seconde. Eén keer knipperen met je ogen duurt ongeveer 0,2 seconde.`; };
  $('kal-jij').addEventListener('input', leeftijd); leeftijd(); teken(); addEventListener('resize', teken);
})();
