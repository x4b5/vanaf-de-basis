/* Tekent de drie grafieken. Eén gekozen dag en één gekozen plaats sturen de hele pagina aan. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const PLAATSEN = {
    maastricht: { naam: 'Maastricht', breedte: 50.851, lengte: 5.691 },
    utrecht: { naam: 'Utrecht', breedte: 52.091, lengte: 5.122 },
    groningen: { naam: 'Groningen', breedte: 53.219, lengte: 6.567 }
  };
  const KORTST = 20; // 21 december, geteld vanaf 1 december = 0
  let plaats = 'utrecht', dagen = [], i = 16, timer = 0;

  const { pad, dobbel, ster, zon, verloop, dorp } = window.Teken, { bordje } = window.Helder;

  const twee = n => String(n).padStart(2, '0');
  const klok = m => { const t = Math.round(m); return Math.floor(t / 60) + ':' + twee(t % 60); };
  const duur = m => { const t = Math.round(m); return Math.floor(t / 60) + ' u ' + twee(t % 60) + ' m'; };
  const datum = (d, maand = 'long') => d.datum.toLocaleDateString('nl-NL', { day: 'numeric', month: maand, timeZone: 'UTC' });
  const tel = s => { const t = Math.abs(Math.round(s)); return t === 1 ? '1 seconde' : t + ' seconden'; };
  const minuten = m => { const t = Math.abs(Math.round(m)); return t === 1 ? '1 minuut' : t + ' minuten'; };
  const uiterste = (sleutel, kant) => dagen.reduce((a, d) => kant * d[sleutel] < kant * a[sleutel] ? d : a);
  const lijn = punten => 'M' + punten.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const klem = (x, laag, hoog) => Math.max(laag, Math.min(hoog, x));

  const RAND = { links: 52, rechts: 12 };
  const xVan = (n, w) => RAND.links + n / (dagen.length - 1) * (w - RAND.links - RAND.rechts);
  const AS = [0, 10, 20, 30, 40];
  const datumAs = (w, y) => AS.map((n, k) => w < 560 && k % 2 ? '' : `<text x="${xVan(n, w)}" y="${y}" text-anchor="${k === 4 ? 'end' : 'middle'}">${datum(dagen[n], 'short')}</text>`).join('');

  function tekenLicht() {
    const svg = $('licht'), w = svg.clientWidth, smal = w < 560;
    // twee uitsneden met dezelfde schaal; het stuk dag ertussen is weggeknipt
    const px = 5.2, vroeg = uiterste('onder', 1), laat = uiterste('op', -1), kort = dagen[KORTST];
    const avond0 = Math.floor(vroeg.onder) - 5, ochtend1 = Math.ceil(laat.op) + 5;
    const yA = m => 222 - (m - avond0) * px, yO = m => 266 + (ochtend1 - m) * px;
    const boven = dagen.map((d, n) => [xVan(n, w), yA(d.onder)]), onder = dagen.map((d, n) => [xVan(n, w), yO(d.op)]);
    const rooster = (y, van, tot) => { let s = ''; for (let m = Math.ceil(van / 10) * 10; m <= tot; m += 10) s += `<path class="rooster" d="M${RAND.links} ${y(m)}H${w - RAND.rechts}"/><text x="${RAND.links - 8}" y="${y(m) + 5}" text-anchor="end">${klok(m)}</text>`; return s; };
    const x0 = RAND.links, x1 = w - RAND.rechts;
    let knip = ''; for (let x = x0, k = 0; x < x1; x += 10, k++) knip += (k ? 'L' : 'M') + x + ' ' + (k % 2 ? 248 : 240);
    const nr = d => dagen.indexOf(d), xi = xVan(i, w), d = dagen[i], xk = xVan(KORTST, w);
    // sterren staan alleen in de nacht: boven de zonsondergang en onder de zonsopkomst
    const rnd = dobbel(11), ONDER = 474; let sterren = '';
    for (let k = 0; k < w / 24; k++) {
      const n = rnd() * 40, x = xVan(n, w), a = yA(dagen[Math.round(n)].onder), o = yO(dagen[Math.round(n)].op), y = k % 2 ? rnd() * (a - 50) : o + 40 + rnd() * (420 - o), g = .6 + rnd() * .5;
      if (x > x0 + 8 && x < x1 - 8 && y > 8 && y < 436) sterren += ster(x, y, g);
    }
    // hoe dichter bij de zon, hoe oranjer de lucht
    const gloed = r => [[58, '#8f7fd6', .5], [36, '#ff9a7a', .6], [17, '#ffb45c', .9]].map(([b, k, d]) => pad(lijn(r), 'none', b, k, `stroke-opacity="${d}"`)).join('');
    const N = smal ? ['', '', ''] : ['Vroegste zonsondergang', 'Kortste dag', 'Laatste zonsopkomst'];
    const merk = [[vroeg, yA(vroeg.onder), -62], [kort, 244, 0], [laat, yO(laat.op), 62]];
    svg.innerHTML = `<defs>${verloop('v-avond', [['#3d55a8', 0], ['#6d7fd2', 1]])}${verloop('v-ochtend', [['#6d7fd2', 0], ['#3d55a8', 1]])}${verloop('v-dag', [['#ffdf7e', 0], ['#fff4cf', .5], ['#ffdf7e', 1]])}<clipPath id="k-licht"><rect x="${x0}" width="${x1 - x0}" height="${ONDER}" rx="12"/></clipPath></defs>` +
      `<g clip-path="url(#k-licht)"><rect x="${x0}" width="${x1 - x0}" height="246" fill="url(#v-avond)"/><rect x="${x0}" y="244" width="${x1 - x0}" height="${ONDER - 244}" fill="url(#v-ochtend)"/>${sterren}${gloed(boven)}${gloed(onder)}` +
      `<path fill="url(#v-dag)" d="${lijn(boven.concat(onder.slice().reverse()))}Z"/>${dorp(x0, x1, ONDER)}</g>` +
      rooster(yA, avond0, avond0 + 38) + rooster(yO, ochtend1 - 31, ochtend1) +
      `<path class="rand" d="${lijn(boven)}M${lijn(onder).slice(1)}"/>` +
      `<path class="knip" d="${knip}"/>` +
      `<path class="kortst" d="M${xk} ${yA(kort.onder)}V${yO(kort.op)}"/>` +
      `<path class="haar" d="M${xi} 0V${ONDER}"/>` + zon(xi, yA(d.onder), 12) + zon(xi, yO(d.op), 12) +
      merk.map(([p, y, op], k) => bordje({ x: xVan(nr(p), w), y: y + op, n: k + 1, naam: N[k], naar: op ? [xVan(nr(p), w), y] : null, maat: 16, aan: p === d })).join('') +
      datumAs(w, 494);
  }

  function tekenBand() {
    const svg = $('band'), w = svg.clientWidth, a = dagen[0], d = dagen[i];
    const krimp = $('krimp').checked, schuif = $('schuiven').checked;
    const half = krimp ? (d.licht - a.licht) / 2 : 0, op = schuif ? d.midden - a.midden : 0;
    const px = w * 0.0095, l0 = w * 0.13, r0 = w * 0.72, l = l0 + (op - half) * px, r = r0 + (op + half) * px, m = (l + r) / 2;
    svg.innerHTML =
      `<text class="stil" x="${l0}" y="16" text-anchor="middle">1 dec</text><text class="stil" x="${r0}" y="16" text-anchor="middle">1 dec</text>` +
      `<rect class="elastiek" x="${l + 5}" y="55" width="${r - l - 10}" height="58" rx="29"/>` + zon(l + 34, 84, 11) + zon(r - 34, 84, 11) +
      `<path class="midden" d="M${m} 42V126"/>` +
      (r - l > 270 ? `<text class="vet" x="${l + 62}" y="89">zon op</text><text class="vet" x="${r - 62}" y="89" text-anchor="end">zon onder</text>`
        : `<text class="vet" x="${l - 8}" y="89" text-anchor="end">op</text><text class="vet" x="${r + 8}" y="89">onder</text>`) +
      `<path class="start" d="M${l0} 24V140M${r0} 24V140"/>` +
      `<path class="as" d="M0 148H${w}"/><text class="stil" x="12" y="172">← vroeger</text><text class="stil" x="${w - 12}" y="172" text-anchor="end">later →</text>` +
      `<text class="vet" x="${w / 2}" y="172" text-anchor="middle">${datum(d)}</text>`;
    const zin = (naam, x) => Math.round(x) === 0 ? `${naam} even laat als op 1 december` : `${naam} ${minuten(x)} ${x > 0 ? 'later' : 'eerder'}`;
    $('band-tekst').textContent = !krimp && !schuif
      ? 'Zonder krimpen en zonder schuiven verandert er niets.'
      : `Op ${datum(d)}, vergeleken met 1 december: ${zin('zon op', op - half)}, ${zin('zon onder', op + half)}.` +
        (krimp && schuif ? '' : krimp ? ' Zonder schuiven is alles netjes gelijk verdeeld rond 21 december.' : ' Zonder krimpen schuiven beide kanten evenveel op.');
  }

  function tekenStrijd() {
    const svg = $('strijd'), w = svg.clientWidth, smal = w < 560, top = 65, y = s => 280 - s / top * 250;
    const kort = [], later = [];
    for (let n = 1; n < dagen.length; n++) { // verandering ten opzichte van de dag ervoor, dus halverwege twee dagen
      kort.push([n, Math.abs(dagen[n].licht - dagen[n - 1].licht) * 30]);
      later.push([n, (dagen[n].midden - dagen[n - 1].midden) * 60]);
    }
    const p = r => r.map(([n, s]) => [xVan(n, w), y(s)]);
    const van = dagen.indexOf(uiterste('onder', 1)) + 0.5, tot = dagen.indexOf(uiterste('op', -1)) + 0.5;
    const xi = xVan(i, w), k = kort[i - 1][1], s = later[i - 1][1];
    const links = i > 30, kant = links ? -10 : 10, anker = links ? 'end' : 'start';
    svg.innerHTML =
      `<rect class="wint" x="${xVan(van, w)}" y="30" width="${xVan(tot, w) - xVan(van, w)}" height="250" rx="10"/>` +
      `<text class="vet" x="${(xVan(van, w) + xVan(tot, w)) / 2}" y="45" text-anchor="middle">schuiven wint</text>` +
      [0, 20, 40, 60].map(v => `<path class="rooster" d="M${RAND.links} ${y(v)}H${w - RAND.rechts}"/><text class="stil" x="${RAND.links - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join('') +
      `<text class="stil" x="12" y="20">seconden per dag, aan elke kant van de dag</text>` +
      `<path class="lijn-later" d="${lijn(p(later))}"/><path class="lijn-kort" d="${lijn(p(kort))}"/>` +
      `<text x="${xVan(smal ? 1 : 2, w)}" y="${y(18)}">schuiven</text>` +
      `<text x="${xVan(smal ? 4 : 5, w)}" y="${y(54)}">krimpen</text><text x="${xVan(smal ? 35 : 36, w)}" y="${y(54)}" text-anchor="end">rekken</text>` +
      `<path class="haar" d="M${xi} 84V280"/><circle class="p-later" cx="${xi}" cy="${y(s)}" r="7"/><circle class="p-kort" cx="${xi}" cy="${y(k)}" r="7"/>` +
      datumAs(w, 304);
    $('grens').textContent = `Op ${datum(dagen[i])}: schuiven ${tel(s)}, ${i <= KORTST ? 'krimpen' : 'rekken'} ${tel(k)}. Sleep over de grafiek voor een andere dag.`;
  }

  function vertel() {
    const d = dagen[i], g = dagen[i - 1], op = (d.op - g.op) * 60, onder = (d.onder - g.onder) * 60, licht = (d.licht - g.licht) * 60;
    const dan = (s, meer, minder) => Math.round(s) === 0 ? 'gelijk gebleven' : `${Math.abs(Math.round(s))} s ${s > 0 ? meer : minder}`;
    $('datum').textContent = datum(d);
    $('op').textContent = klok(d.op); $('op-dag').textContent = dan(op, 'later', 'eerder');
    $('onder').textContent = klok(d.onder); $('onder-dag').textContent = dan(onder, 'later', 'eerder');
    $('duur').textContent = duur(d.licht); $('duur-dag').textContent = dan(licht, 'langer', 'korter');
    $('bewijs').textContent =
      onder <= 0 ? 'De dag wordt korter, en de zon gaat nog steeds elke dag eerder onder.' :
      i < KORTST ? 'Hier zie je het: de dag wordt nog korter, maar de zon gaat al later onder dan de dag ervoor.' :
      i === KORTST ? `De kortste dag. Toch gaat de zon al ${minuten(d.onder - uiterste('onder', 1).onder)} later onder dan op ${datum(uiterste('onder', 1))}.` :
      op > 0 ? 'De dag wordt weer langer, maar de zon komt nog steeds later op dan de dag ervoor.' :
      'Nu wint het licht aan beide kanten: de zon komt eerder op en gaat later onder.';
    $('dag').value = i;
    $('o-dag').textContent = datum(d);
    const bijzonder = [['Vroegste zonsondergang', uiterste('onder', 1), 'onder'], ['Kortste dag', dagen[KORTST]], ['Laatste zonsopkomst', uiterste('op', -1), 'op']];
    $('licht-lijst').innerHTML = bijzonder.map(([naam, b, s], k) => `<button type="button" data-n="${dagen.indexOf(b)}" aria-pressed="${b === d}"><b>${k + 1}</b><span>${naam}<br><small>${datum(b)}, ${s ? klok(b[s]) + ' uur' : duur(b.licht)}</small></span></button>`).join('');
    $('dag').setAttribute('aria-valuetext', datum(d));
  }

  const toon = () => { vertel(); tekenLicht(); tekenBand(); tekenStrijd(); };

  function kiesPlaats(naam) {
    plaats = naam;
    dagen = window.zon.reeks(PLAATSEN[naam]);
    document.querySelectorAll('[data-plaats]').forEach(k => k.setAttribute('aria-pressed', k.dataset.plaats === naam));
    $('tabel-kop').textContent = 'Zonnetijden in ' + PLAATSEN[naam].naam;
    $('tabel').innerHTML = dagen.map(d => `<tr><th scope="row">${datum(d, 'short')}</th><td>${klok(d.op)}</td><td>${klok(d.onder)}</td><td>${duur(d.licht)}</td></tr>`).join('');
    toon();
  }

  function stop() { clearInterval(timer); timer = 0; $('speel').textContent = 'Speel december af'; }
  function speel() {
    if (timer) return stop();
    i = 1; toon();
    $('speel').textContent = 'Stop';
    timer = setInterval(() => { if (i >= dagen.length - 1) return stop(); i++; toon(); }, 220);
  }

  document.querySelectorAll('[data-plaats]').forEach(k => k.addEventListener('click', () => kiesPlaats(k.dataset.plaats)));
  $('dag').addEventListener('input', e => { stop(); i = Number(e.target.value); toon(); });
  $('krimp').addEventListener('change', tekenBand);
  $('schuiven').addEventListener('change', tekenBand);
  $('speel').addEventListener('click', speel);
  $('licht-lijst').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    stop(); i = Number(b.dataset.n); toon();
    $('licht-lijst').querySelector(`[data-n="${i}"]`).focus();
  });
  ['licht', 'strijd'].forEach(id => {
    const wijs = e => {
      if (e.type === 'pointermove' && e.pointerType !== 'mouse' && !e.buttons) return;
      const vak = $(id).getBoundingClientRect();
      const n = klem(Math.round((e.clientX - vak.left - RAND.links) / (vak.width - RAND.links - RAND.rechts) * (dagen.length - 1)), 1, dagen.length - 1);
      if (n !== i) { stop(); i = n; toon(); }
    };
    $(id).addEventListener('pointerdown', wijs);
    $(id).addEventListener('pointermove', wijs);
  });
  kiesPlaats(plaats);
  let breedte = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== breedte) { breedte = window.innerWidth; toon(); } });
})();
