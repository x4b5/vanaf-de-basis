/* Halte 3 en 4: een week op het stroomnet, en de rekening van een centrale. Beide zijn eenvoudige rekenmodellen. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { f1 } = window.Helder, getal = (x, n = 0) => x.toLocaleString('nl-NL', { minimumFractionDigits: n, maximumFractionDigits: n });

  /* ---- Een week. Nagemaakt, in gigawatt per uur. Zon 29 GW en wind 12 GW op vol vermogen, ongeveer wat er nu staat. ---- */
  const UREN = 168, KLEUR = { kern: '#ff7a1a', wind: '#5cc3c7', zon: '#ffd23f', gat: '#6d7f9c' };
  const WIND = { januari: [.62, .5, .2, .06, .05, .09, .4, .66], juni: [.22, .15, .1, .2, .3, .16, .12, .2] };
  let seizoen = 'januari';
  function uur(t) {
    const h = t % 24, dag = Math.floor(t / 24), winter = seizoen === 'januari', w = WIND[seizoen], f = t / 24, a = Math.min(6, Math.floor(f));
    const vraag = (winter ? 14.6 : 12.4) * (1 + 0.13 * Math.sin((h - 9) / 24 * 2 * Math.PI) + (h > 16 && h < 21 ? 0.1 : 0)) * (dag > 4 ? 0.9 : 1);
    const op = winter ? 8.7 : 5.3, onder = winter ? 16.7 : 22, s = h > op && h < onder ? Math.sin((h - op) / (onder - op) * Math.PI) : 0;
    const wolk = [.8, .6, .9, 1, .7, .95, .85][dag % 7];
    return { vraag, wind: 12 * (w[a] + (w[a + 1] - w[a]) * (f - a)), zon: 29 * s ** 1.4 * wolk * (winter ? 0.09 : 0.68) };
  }
  function week() {
    const svg = $('week'), b = svg.clientWidth || 800, h = 330, n = Number($('aantal').value), groei = Number($('groei').value), kern = 0.485 * (n === 0 ? 0 : 1) + (n > 1 ? (n - 1) * 1.5 : 0);
    const L = 34, top = 34, x = t => L + t / UREN * (b - L - 2), y = g => h - 28 - Math.max(0, g) / top * (h - 44);
    const u = Array.from({ length: UREN + 1 }, (_, t) => uur(t)), laag = [], nul = u.map(() => 0);
    let onder = nul, gat = 0, over = 0, vraag = 0;
    for (const [id, f] of [['kern', () => kern], ['wind', q => q.wind * groei], ['zon', q => q.zon * groei]]) { const boven = onder.map((v, t) => v + f(u[t])); laag.push([id, onder, boven]); onder = boven; }
    u.forEach((q, t) => { if (t < UREN) { vraag += q.vraag; gat += Math.max(0, q.vraag - onder[t]); over += Math.max(0, onder[t] - q.vraag); } });
    const vlak = (on, bo, vul) => `<path d="M${on.map((v, t) => f1(x(t)) + ' ' + f1(y(Math.min(top, v)))).join('L')}L${bo.map((v, t) => f1(x(t)) + ' ' + f1(y(Math.min(top, v)))).reverse().join('L')}Z" fill="${vul}"/>`;
    svg.setAttribute('viewBox', `0 0 ${b} ${h}`);
    svg.innerHTML = `<rect width="${b}" height="${h}" fill="#fff"/><pattern id="gatvul" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#c6cfdd"/><path d="M0 0V9" stroke="${KLEUR.gat}" stroke-width="6"/></pattern>` +
      vlak(onder.map((v, t) => Math.min(v, u[t].vraag)), u.map(q => q.vraag), 'url(#gatvul)') + laag.map(([id, o, bo]) => vlak(o, bo, KLEUR[id])).join('') +
      `<path d="M${u.map((q, t) => f1(x(t)) + ' ' + f1(y(q.vraag))).join('L')}" fill="none" stroke="#10213f" stroke-width="3.5"/>` +
      ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map((d, i) => `<text x="${f1(x(i * 24 + 12))}" y="${h - 8}" text-anchor="middle" style="font-size:15px">${d}</text>` + (i ? `<path d="M${f1(x(i * 24))} ${h - 28}v8" stroke="#10213f"/>` : '')).join('') +
      [0, 10, 20, 30].map(g => `<text x="${L - 7}" y="${f1(y(g) + 5)}" text-anchor="end" style="font-size:15px">${g}</text>`).join('');
    $('o-aantal').textContent = n === 0 ? 'geen' : n === 1 ? 'alleen Borssele' : `Borssele en ${n - 1} grote`;
    $('o-groei').textContent = groei === 1 ? 'zoveel als nu' : getal(groei, groei % 1 ? 1 : 0) + ' keer zoveel als nu';
    kromme(u, onder);
    const pg = Math.round(gat / vraag * 100), po = Math.round(over / vraag * 100);
    $('week-tekst').textContent = (gat === 0 ? 'Er is op elk uur genoeg stroom. ' : `Er ontbreekt ${pg < 1 ? 'minder dan 1' : pg}% van de stroom. Dat deel moet uit gas, kolen, het buitenland of opslag komen. `) + (po ? `${gat === 0 ? 'Er is' : 'Op andere uren is er'} te veel: samen ${po}% van wat we deze week gebruiken.` : 'Er is op geen enkel uur stroom over.');
  }
  /* ---- De restvraag van dezelfde week, op volgorde van hoog naar laag ---- */
  function kromme(u, onder) {
    const svg = $('duur-kromme'), b = svg.clientWidth || 700, h = 260, L = 38, rest = u.slice(0, UREN).map((q, t) => q.vraag - onder[t]).sort((a, c) => c - a);
    const hoog = 20, laag = Math.min(-10, Math.floor(rest[UREN - 1] / 10) * 10), x = i => L + i / UREN * (b - L - 4), y = g => 12 + (hoog - g) / (hoog - laag) * (h - 40);
    const vlak = (deel, vul) => `<path d="M${L} ${f1(y(0))}${rest.map((g, i) => `L${f1(x(i))} ${f1(y(deel(g)))}L${f1(x(i + 1))} ${f1(y(deel(g)))}`).join('')}V${f1(y(0))}Z" fill="${vul}"/>`;
    svg.setAttribute('viewBox', `0 0 ${b} ${h}`);
    svg.innerHTML = `<rect width="${b}" height="${h}" fill="#fff"/>` + vlak(g => Math.max(0, g), '#c6cfdd') + vlak(g => Math.min(0, g), '#ffe58a') +
      `<path d="M${rest.map((g, i) => f1(x(i)) + ' ' + f1(y(g))).join('L')}" fill="none" stroke="#10213f" stroke-width="3"/><path d="M${L} ${f1(y(0))}H${b - 4}" stroke="#10213f" stroke-width="1.5"/>` +
      [hoog, 0, laag].map(g => `<text x="${L - 6}" y="${f1(y(g) + 5)}" text-anchor="end" style="font-size:14px">${g}</text>`).join('') + `<text x="${L}" y="${h - 8}" style="font-size:14px">hoogste uur</text><text x="${b - 6}" y="${h - 8}" text-anchor="end" style="font-size:14px">laagste uur</text>` + `<text x="${L + 8}" y="${h - 32}" style="font-size:14px">restvraag in gigawatt</text>`;
    const nodig = Math.max(0, rest[0]), gwh = rest.reduce((a, g) => a + Math.max(0, g), 0), teveel = rest.filter(g => g < 0).length;
    $('kromme-tekst').textContent = `Er moet ${getal(nodig, 1)} gigawatt klaarstaan, die samen ${getal(gwh)} gigawattuur levert. Gemiddeld draait dat vermogen dus ${getal(nodig ? gwh / nodig / UREN * 100 : 0)}% van de week. In ${teveel} van de 168 uur is er een overschot.`;
  }
  $('seizoen').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; seizoen = k.dataset.s; for (const q of $('seizoen').children) q.setAttribute('aria-pressed', q === k); week(); });
  for (const id of ['aantal', 'groei']) $(id).addEventListener('input', week);

  /* ---- De rekening van één centrale van 1,5 GW die 60 jaar draait. Bouwkosten gelijk verdeeld over de bouwjaren. ---- */
  const JAREN = 60, GW = 1.5, DRAAIEN = 3; // cent per kWh voor splijtstof, personeel, onderhoud en afval: een aanname
  function rekening() {
    const bouw = Number($('kosten').value), T = Number($('duur').value), r = Number($('rente').value) / 100, uren = Number($('uren').value) / 100;
    const metBouwrente = r ? bouw * ((1 + r) ** T - 1) / (r * T) : bouw, perJaar = r ? metBouwrente * r / (1 - (1 + r) ** -JAREN) : bouw / JAREN;
    const twh = GW * 8.76 * uren, cent = mld => mld * 100 / twh; // mld euro per TWh is euro per kWh
    const pBouw = cent(bouw / JAREN), pRente = cent(perJaar) - pBouw, totaal = pBouw + pRente + DRAAIEN;
    $('o-kosten').textContent = getal(bouw, bouw % 1 ? 1 : 0) + ' miljard euro'; $('o-duur').textContent = T + ' jaar'; $('o-rente').textContent = getal(r * 100, 1) + '%'; $('o-uren').textContent = Math.round(uren * 100) + '% van de tijd';
    for (const [id, v] of [['i-bouw', pBouw], ['i-rente', pRente], ['i-draai', DRAAIEN]]) $(id).style.width = v / Math.max(30, totaal) * 100 + '%';
    $('prijs').textContent = getal(totaal, 1) + ' cent per kWh';
    $('t-bouw').textContent = getal(pBouw, 1) + ' ct'; $('t-rente').textContent = getal(pRente, 1) + ' ct'; $('t-draai').textContent = getal(DRAAIEN, 1) + ' ct';
    $('lcoe-tekst').textContent = `Schuld bij oplevering: ${getal(metBouwrente, 1)} miljard euro. Aflossing en rente: ${getal(perJaar * 1000)} miljoen per jaar, over ${getal(twh, 1)} TWh. LCOE: ${getal(totaal, 1)} cent per kWh.`;
    $('prijs-tekst').textContent = r === 0 ? 'Zonder rente is kernstroom goedkoop. Maar geen geldschieter leent 70 jaar lang miljarden uit zonder vergoeding.'
      : pRente > pBouw + DRAAIEN ? 'Je betaalt nu meer aan rente dan aan de bouw en het draaien samen.' : pRente > pBouw ? 'De rente kost je nu meer dan de bouw zelf.' : 'De rente blijft hier kleiner dan de bouwkosten.';
  }
  for (const id of ['kosten', 'duur', 'rente', 'uren']) $(id).addEventListener('input', rekening);
  let oud = ''; window.addEventListener('resize', () => { const nu = $('week').clientWidth + ' ' + $('duur-kromme').clientWidth; if (nu !== oud) { oud = nu; week(); } });
  week(); rekening();
})();
