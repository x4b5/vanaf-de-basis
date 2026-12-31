/* Raad de richting van een film, en laat een gas los dat je precies kunt terugspoelen. Het gas zelf staat in model.js. */
(function () {
  'use strict';
  const { K, $, rustig, f1, streep, tekst, vak, doek, canvas, getal, veel, macht, duur, loop, grond, goud, druppel } = window.T, { Gas, B, H, JAAR } = window.Model;

  function teken(el, gas, { schot = false, merk = -1 } = {}) {
    const [c, b, h] = canvas(el), m = 8, s = Math.min((b - 2 * m) / B, (h - 2 * m) / H), x0 = (b - B * s) / 2, y0 = (h - H * s) / 2;
    c.fillStyle = '#fff'; c.fillRect(0, 0, b, h); c.fillStyle = '#eafaf2'; c.fillRect(x0, y0, B * s, H * s); grond(c, x0, y0, B * s, H * s);
    c.beginPath(); c.rect(x0, y0, B * s, H * s); goud(c);
    if (schot) { c.beginPath(); c.moveTo(b / 2, y0); c.lineTo(b / 2, y0 + H * s); goud(c); } else { c.strokeStyle = K.inkt; c.lineWidth = 2; c.setLineDash([3, 9]); c.beginPath(); c.moveTo(b / 2, y0 + 6); c.lineTo(b / 2, y0 + H * s - 6); c.stroke(); c.setLineDash([]); }
    const r = gas.r * s * 0.92;
    for (let i = 0; i < gas.n; i++) { c.beginPath(); c.arc(x0 + gas.x[i] * s, y0 + gas.y[i] * s, r, 0, 7); c.fillStyle = i === merk ? K.geel : K.groen; c.fill(); if (i === merk) { c.lineWidth = 3; c.strokeStyle = K.inkt; c.stroke(); } else druppel(c, x0 + gas.x[i] * s, y0 + gas.y[i] * s, r); }
  }

  /* ---- raad de richting ---- */
  const LANG = 420, ROND = [3, 3, 110, 3, 110, 110]; let ronde = 0, film, over, kant, gegokt = false; const goed = { weinig: [0, 0], veel: [0, 0] };
  function laad() {
    const n = ROND[ronde % ROND.length]; film = new Gas(n, 31 + ronde * 17, n > 10);
    if (kant < 0) { for (let i = 0; i < LANG; i++) film.vooruit(); film.keer(); }
    over = LANG - 1; if (rustig) over = 0; teken($('p-film'), film);
  }
  function nieuw() { kant = Math.random() < 0.5 ? 1 : -1; gegokt = false; document.querySelectorAll('[data-gok]').forEach(b => { b.disabled = false; }); $('film-volgende').hidden = true; $('film-tekst').textContent = `Film ${ronde + 1}, met ${ROND[ronde % ROND.length]} deeltjes. Welke kant loopt hij op?`; laad(); }
  document.querySelectorAll('[data-gok]').forEach(b => b.addEventListener('click', () => {
    if (gegokt) return; gegokt = true; const raak = +b.dataset.gok === kant, veelD = ROND[ronde % ROND.length] > 10, g = goed[veelD ? 'veel' : 'weinig']; g[1]++; if (raak) g[0]++;
    document.querySelectorAll('[data-gok]').forEach(k => { k.disabled = true; }); $('film-volgende').hidden = false;
    const st = [goed.weinig[1] ? `Met drie deeltjes had je er ${goed.weinig[0]} van de ${goed.weinig[1]} goed` : '', goed.veel[1] ? `${goed.weinig[1] ? 'm' : 'M'}et 110 deeltjes ${goed.veel[0]} van de ${goed.veel[1]}` : ''].filter(Boolean).join(', ');
    $('film-tekst').textContent = `${raak ? 'Goed' : 'Mis'}: deze liep ${kant > 0 ? 'vooruit' : 'achteruit'}. ${veelD ? 'Verspreiden is vooruit, verzamelen is achteruit. Dat zag je aan het geheel, niet aan één botsing.' : 'Er was niets aan te zien. Ook achteruit klopt elke botsing.'} ${st}.`;
  }));
  $('film-weer').addEventListener('click', laad); $('film-volgende').addEventListener('click', () => { ronde++; nieuw(); });
  nieuw(); addEventListener('resize', () => teken($('p-film'), film));
  let rest = 0; loop($('p-film'), dt => { if (over <= 0) return; rest += dt * 100; while (rest >= 1 && over > 0) { film.vooruit(); over--; rest--; } teken($('p-film'), film); });

  /* ---- loslaten en omkeren ---- */
  const TERUG = 700; let gas, stand, lijn, merk, rest2 = 0; // stand: vast, los, terug, duw, klaar
  const zet = (los, om) => { $('gas-los').disabled = !los; $('gas-terug').disabled = $('gas-duw').disabled = !om; };
  function begin() { gas = new Gas(+$('gas-n').value, 7); stand = 'vast'; merk = -1; lijn = []; $('o-gas-n').textContent = gas.n; $('gas-los').textContent = 'Haal het schot weg'; zet(true, false); $('gas-tekst').textContent = 'Alle deeltjes zitten links, achter een schot.'; beeld(); }
  function beeld() { teken($('p-gas'), gas, { schot: stand === 'vast', merk }); grafiek(); }
  function grafiek() {
    const el = $('p-gas-lijn'), h = 132, b = doek(el, h), x0 = 50, x1 = b - 12, X = i => x0 + i / (2 * TERUG) * (x1 - x0), Y = v => 14 + (1 - v) * 88;
    let s = [[1, 'alles'], [0.5, 'helft'], [0, 'niets']].map(([v, n]) => streep(x0, Y(v), x1, Y(v), v === 0.5 ? 2 : 1.5, K.grijs, v === 0.5 ? 'stroke-dasharray="4 6"' : '') + tekst(x0 - 8, Y(v) + 5, n, { aan: 'end', maat: 14.5 })).join('') + tekst(x1, h - 6, 'tijd', { aan: 'end', maat: 14.5 }) + tekst(x0, h - 6, 'deel van het gas dat links zit', { aan: 'start', maat: 14.5 });
    if (lijn.length > 1) { const pt = lijn.map(([i, v]) => `${f1(X(i))} ${f1(Y(v))}`); s += `<path d="M${pt.join('L')}" fill="none" stroke="${K.groen}" stroke-width="4" stroke-linejoin="round"/>`; const om = lijn.find(p => p[2]); if (om) s += streep(X(om[0]), 8, X(om[0]), Y(0), 4) + tekst(X(om[0]) + 8, 24, 'omgekeerd', { aan: 'start', maat: 14.5, vet: 600 }); }
    el.innerHTML = s;
  }
  let teller = 0; const noteer = om => lijn.push([teller, gas.links(), om]);
  $('gas-los').addEventListener('click', () => { if (stand === 'klaar') { begin(); return; } stand = 'los'; teller = 0; lijn = []; noteer(); zet(false, true); $('gas-tekst').textContent = 'Het gas verspreidt zich. Wacht even, en keer het dan om.'; if (rustig) spring(TERUG); });
  function om(duw) {
    if (stand !== 'los') return; if (rustig || teller < 60) while (teller < (rustig ? TERUG : 60)) stap(); noteer(true); gas.keer(); if (duw) { merk = Math.floor(gas.n / 2); gas.duw(merk, 1e-6); } stand = duw ? 'duw' : 'terug'; zet(false, false);
    $('gas-tekst').textContent = duw ? 'Het gele deeltje is een miljoenste van de breedte verschoven. Verder gaat alles de weg terug.' : 'Elk deeltje gaat precies terug langs de weg waarlangs het kwam.'; if (rustig) spring(1e6);
  }
  $('gas-terug').addEventListener('click', () => om(false)); $('gas-duw').addEventListener('click', () => om(true));
  function stap() {
    gas.vooruit(); teller++; if (teller % 5 === 0) noteer();
    if (stand === 'los' && teller >= TERUG) return false; // genoeg gemengd: wacht op de lezer
    if (gas.kant < 0 && gas.stap <= 0) {
      noteer(); const l = Math.round(gas.links() * 100), duw = stand === 'duw'; stand = 'klaar'; zet(true, false); $('gas-los').textContent = 'Begin opnieuw';
      $('gas-tekst').textContent = !duw ? 'Alles zit weer links, elk deeltje precies op de plek waar het begon. Geen enkele natuurwet is overtreden, en toch zie je dit in het echt nooit gebeuren.' : l > 95 ? `Het gas is weer voor ${l} procent links. Zo kort na het begin, of met zo weinig deeltjes, richt één verschoven deeltje nog weinig aan. Wacht langer of neem er meer.` : `Mislukt: ${l} procent zit links. Elke botsing maakte de afwijking groter, zodat steeds meer deeltjes hun oude weg kwijtraakten.`; return false;
    }
    return true;
  }
  const spring = n => { for (let i = 0; i < n && stap(); i++); beeld(); };
  $('gas-n').addEventListener('input', begin); begin(); addEventListener('resize', beeld);
  loop($('p-gas'), dt => { if (rustig || stand === 'vast' || stand === 'klaar' || (stand === 'los' && teller >= TERUG)) return; rest2 += dt * 90; while (rest2 >= 1) { rest2--; if (!stap()) { rest2 = 0; break; } } beeld(); });

  /* ---- op hoeveel manieren ---- het aantal manieren om k van de n links te hebben: n boven k */
  function manier() {
    const n = +$('manier-n').value, boven = [1]; for (let k = 1; k <= n; k++) boven.push(boven[k - 1] * (n - k + 1) / k);
    const el = $('p-manier'), h = 220, b = doek(el, h), st = (b - 20) / (n + 1), top = boven[n / 2]; let s = '', rondHelft = 0;
    boven.forEach((w, k) => { const mid = Math.abs(k / n - 0.5) <= 0.1001; if (mid) rondHelft += w; const y = Math.max(3, w / top * 142); s += vak(10 + k * st + Math.min(3, st * 0.12), 172 - y, st - Math.min(6, st * 0.24), y, mid ? K.groen : '#9fcdb8') + (n <= 8 ? tekst(10 + (k + 0.5) * st, 164 - y, String(Math.round(w)), { vet: 600 }) : ''); });
    s += streep(10, 173, b - 10, 173, 4) + tekst(10, 198, 'niets links', { aan: 'start', maat: 14.5 }) + tekst(b / 2, 198, 'half om half', { maat: 14.5 }) + tekst(b - 10, 198, 'alles links', { aan: 'end', maat: 14.5 }); el.innerHTML = s;
    $('o-manier-n').textContent = n;
    $('manier-tekst').textContent = `Alles links kan op 1 manier, half om half op ${veel(top)} manieren. ${n < 10 ? 'Met zo weinig deeltjes gebeurt alles links dus geregeld.' : `Van alle verdelingen ligt ${getal(rondHelft / 2 ** n * 100, rondHelft / 2 ** n > 0.995 ? 1 : 0)} procent tussen 40 en 60 procent links.`} ${n >= 60 ? 'Hoe meer deeltjes, hoe smaller de piek.' : ''}`;
  }
  $('manier-n').addEventListener('input', manier); manier(); addEventListener('resize', manier);

  /* ---- verdieping: hoe lang wachten ---- */
  function kans() { const n = +$('kans-n').value, t = 2 ** n / 1000; $('o-kans-n').textContent = n; $('kans-tekst').textContent = `De kans dat alle ${n} deeltjes op een willekeurig moment links zitten is 1 op ${veel(2 ** n)}. Gemiddeld wacht je daar ${duur(t)} op.${t > 13.8e9 * JAAR ? ` Dat is ${veel(t / JAAR / 13.8e9)} keer de leeftijd van het heelal.` : ''}`; }
  $('kans-n').addEventListener('input', kans); kans();
})();
