/* Het bos bovenaan: tik twee bomen aan om ze te verbinden. Onderaan de pagina rekent de kaart met hetzelfde netwerk. */
(function () {
  'use strict';
  const { $, T, K, nl, pad, vlek, vak, rond, woord, omrand, gooi, boom, paddenstoel, maat, bij, w, keuzes, korrel, verschil, f1, wijd } = window.Teken, M = window.Bosmodel, B = M.BOMEN;
  const REGEL = { deelt: { deel: .05, loon: 0 }, handelt: { deel: 0, loon: 1 } };
  const PLEK = [[.15, 1, .36], [.285, .3, .72], [.41, .74, .3], [.52, .3, .66], [.635, .86, .4], [.765, .62, .74], [.895, .92, .36]]; // x, hoogte, diepte van de knoop
  const KORT = ['oude beuk', 'zaailing in schaduw', 'berk', 'zaailing in licht', 'grove den', 'esdoorn', 'eik'];
  let regel = 'deelt', lijnen = [], kies = -1, melding = '';
  const heeft = (a, b) => lijnen.findIndex(l => l.includes(a) && l.includes(b));

  function teken() {
    const svg = $('bos-svg'), H = b => b < 620 ? 500 : 600, b = maat(svg, H); if (!b) return;
    const h = H(b), smal = b < 620, G = h * (smal ? .54 : .56), top = smal ? 236 : 276, X = i => PLEK[i][0] * b, D = i => smal ? G + 58 + (i % 2) * 74 : G + 52 + PLEK[i][2] * (h - G - 118), win = M.winst(lijnen, REGEL[regel]);
    let s = vak(0, 0, b, h, K.lucht) + vlek(`M0 ${G}Q${b * .25} ${G - 8} ${b * .5} ${G}T${b} ${G}V${h}H0Z`, K.aarde) + pad(`M0 ${G}Q${b * .25} ${G - 8} ${b * .5} ${G}T${b} ${G}`, 'none', 7, '#8fb35a');
    const r = gooi(5); for (let i = 0; i < b / 11; i++) { const x = r() * b, y = G + 26 + r() * (h - G - 40); s += i % 3 ? rond(x, y, 2.6, K.voeding, 0, T, 'opacity=".5"') : rond(x, y, 3 + r() * 5, K.aardeD); }
    B.forEach((t, i) => { s += boom(t.id.startsWith('zaai') ? 'zaailing' : t.id, X(i), G + 2, PLEK[i][1] * top * (smal && !t.id.startsWith('zaai') ? .92 : 1) * (t.id.startsWith('zaai') ? (smal ? .62 : .72) : 1)); });
    s += paddenstoel(b * .335, G + 1, smal ? 22 : 30, K.schimmel, '#b592ea') + (smal ? '' : paddenstoel(b * .7, G + 1, 26, K.schimmel, '#b592ea') + paddenstoel(b * .235, G + 1, 20, K.schimmel, '#b592ea'));
    // wortels en eigen schimmel
    B.forEach((t, i) => { const x = X(i), y = D(i), g = t.maat > 10, dik = g ? 7 : 3, kl = t.kring === 'arb' ? K.ander : K.schimmel; s += pad(`M${f1(x)} ${G + 2}Q${f1(x + (i % 2 ? 9 : -9))} ${f1((G + y) / 2)} ${f1(x)} ${f1(y)}` + (g ? `M${f1(x)} ${G + 8}q-16 18 -24 40M${f1(x)} ${G + 8}q16 16 24 44` : ''), 'none', dik, K.wortel); const q = gooi(i + 3); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + q(), l = (smal ? 25 : 34) + q() * 12; s += pad(`M${f1(x)} ${f1(y)}q${f1(Math.cos(a + .5) * l * .5)} ${f1(Math.sin(a + .5) * l * .5)} ${f1(Math.cos(a) * l)} ${f1(Math.sin(a) * l)}`, 'none', 1.6, kl); } });
    // verbindingen
    lijnen.forEach(([a, c], n) => {
      const [x1, y1, x2, y2] = [X(a), D(a), X(c), D(c)], zak = Math.min(h - 26, Math.max(y1, y2) + 16 + Math.abs(x2 - x1) * .12), P = q => `M${f1(x1)} ${f1(y1)}Q${f1((x1 + x2) / 2)} ${f1(zak + q)} ${f1(x2)} ${f1(y2)}`, om = q => `M${f1(x2)} ${f1(y2)}Q${f1((x1 + x2) / 2)} ${f1(zak + q)} ${f1(x1)} ${f1(y1)}`;
      s += pad(P(0), 'none', 7, K.schimmelL) + pad(P(-9), 'none', 2.4, K.schimmel) + pad(P(0), 'none', 3.4, K.schimmel) + pad(P(8), 'none', 2.4, K.schimmel);
      const licht = B[a].licht > B[c].licht, naarDonker = licht ? P : om, naarLicht = licht ? om : P;
      s += regel === 'deelt' ? korrel(naarDonker(0), K.suiker, 3.2, n * .7) + korrel(naarDonker(0), K.suiker, 3.2, n * .7 + 1.6) + korrel(naarLicht(8), K.voeding, 4.2, n) + korrel(naarDonker(-9), K.voeding, 4.2, n) : korrel(naarLicht(0), K.voeding, 3, n * .7) + korrel(naarLicht(0), K.voeding, 3, n * .7 + 1) + korrel(naarLicht(8), K.voeding, 3, n * .7 + 2);
    });
    // knopen en uitslag
    B.forEach((t, i) => {
      const x = X(i), y = D(i), aan = kies === i, v = win[i], los = !lijnen.some(l => l.includes(i)), tk = los ? '' : verschil(v), m = smal ? 14.5 : 17, br = tk ? wijd(tk, 700) * m + 16 : 0, kl = Math.abs(v) < .015 ? '#fff' : v > 0 ? K.goed : K.slecht, bx = Math.min(b - br / 2 - 4, Math.max(br / 2 + 4, x));
      s += `<g class="knoop" data-boom="${i}" tabindex="0" role="button" aria-pressed="${aan}" aria-label="${t.naam}${tk ? ', groei ' + tk : ', niet verbonden'}">` + rond(x, y, smal ? 26 : 30, 'transparent') + rond(x, y, aan ? 19 : 15, aan ? 'var(--fel)' : t.kring === 'arb' ? K.ander : K.schimmel, 3.5, aan ? T : '#fff') + (aan ? '' : pad(`M${f1(x - 6)} ${f1(y)}h12M${f1(x)} ${f1(y - 6)}v12`, 'none', 2.6, '#fff')) +
        (tk ? vak(bx - br / 2, y + 21, br, m * 1.6, kl, kl === '#fff' ? 1.5 : 0, m * .8) + woord(bx, y + 21 + m * 1.15, tk, m, `text-anchor="middle" class="vet ${kl === '#fff' ? '' : 'wit'}"`) : '') + '</g>';
      s += woord(smal ? Math.max(28, x) : x, G - PLEK[i][1] * top * (t.id.startsWith('zaai') ? (smal ? .62 : .72) : smal ? .92 : 1) - 14, smal ? KORT[i].replace(/oude |grove | in .*/g, '') : KORT[i], smal ? 14.5 : 15, `text-anchor="middle" class="vet" ${omrand}`);
    });
    svg.innerHTML = s;
  }
  function vertel() {
    const win = M.winst(lijnen, REGEL[regel]), z = win[1], n = lijnen.length, mee = new Set(lijnen.flat());
    let t = melding;
    if (!t && kies >= 0) t = `${B[kies].naam} gekozen. Tik nu een andere boom aan.`;
    if (!t && !n) t = 'Nog geen verbindingen. Elke boom heeft alleen zijn eigen schimmel. Begin met de oude beuk en de zaailing in zijn schaduw.';
    if (!t) {
      const best = [...mee].sort((a, b) => win[b] - win[a]), hoog = best[0], laag = best[best.length - 1];
      t = win[hoog] < .015 && win[laag] > -.015 ? 'Deze verbinding verandert bijna niets. ' : (win[hoog] < .015 ? 'Niemand wint er merkbaar bij. ' : `${B[hoog].naam} wint het meest: ${verschil(win[hoog])}. `) + (win[laag] < -.015 ? `${B[laag].naam} levert in: ${verschil(win[laag])}. ` : 'Niemand levert merkbaar in. ');
      if (mee.has(1)) t += regel === 'deelt' ? (z > .5 ? 'De zaailing krijgt suiker die hij in de schaduw zelf niet kan maken.' : '') : (z < -.05 ? 'De zaailing in de schaduw kan weinig suiker betalen, dus de voeding gaat naar bomen die meer betalen.' : '');
    }
    $('bos-tekst').textContent = t.trim();
    $('bos-regel').textContent = regel === 'deelt' ? 'De schimmel geeft suiker door van bomen in het licht aan bomen in de schaduw.' : 'De schimmel houdt de suiker zelf en levert voeding aan wie het best betaalt.';
  }
  const alles = () => { teken(); vertel(); if (window.Kaart) window.Kaart(); };
  function tik(i) {
    melding = '';
    if (kies < 0) kies = i; else if (kies === i) kies = -1; else {
      const a = kies, k = heeft(a, i); kies = -1;
      if (k >= 0) lijnen.splice(k, 1); else if (B[a].kring !== B[i].kring) melding = 'Dat lukt niet. De esdoorn werkt met een heel andere groep schimmels, die niet met de paarse draden vergroeit. Onderzoekers gebruiken zulke bomen ter vergelijking: krijgt zo’n boom toch koolstof van zijn buren, dan kwam die niet door de paarse draden.'; else lijnen.push([a, i]);
    }
    alles();
  }
  $('bos-svg').addEventListener('click', e => { const g = e.target.closest('[data-boom]'); if (g) tik(Number(g.dataset.boom)); });
  $('bos-svg').addEventListener('keydown', e => { const g = e.target.closest('[data-boom]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const i = g.dataset.boom; tik(Number(i)); $('bos-svg').querySelector(`[data-boom="${i}"]`).focus(); } });
  keuzes($('bos-regels'), [['deelt', 'De schimmel deelt'], ['handelt', 'De schimmel handelt']], regel, id => { regel = id; melding = ''; alles(); });
  $('bos-alles').addEventListener('click', () => { lijnen = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 6]]; kies = -1; melding = ''; alles(); });
  $('bos-weg').addEventListener('click', () => { lijnen = []; kies = -1; melding = ''; alles(); });
  bij(teken); vertel();

  /* ---- De kaart onderaan: elke combinatie van de twee regels ---- */
  const DEEL = 11, LOON = 9, VOL = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 6]];
  let wie = 1;
  const tint = v => { const p = Math.min(1, Math.abs(v) / (v > 0 ? 1.5 : .7)) ** .7, m = (a, c) => Math.round(255 + (c - 255) * p * .92 + (a - a)); return v > 0 ? `rgb(${m(0, 45)},${m(0, 138)},${m(0, 78)})` : `rgb(${m(0, 207)},${m(0, 52)},${m(0, 38)})`; };
  keuzes($('kaart-wie'), [['1', 'Zaailing in de schaduw'], ['3', 'Zaailing in het licht'], ['2', 'Berk'], ['0', 'Oude beuk']], '1', id => { wie = Number(id); kaart(); });
  function kaart() {
    const net = lijnen.some(l => l.includes(wie)) ? lijnen : VOL, deel = w('deel') / 100, loon = w('loon') / 100, v = M.winst(net, { deel, loon })[wie];
    $('o-deel').textContent = deel ? nl(deel * 100, 1) + ' procent' : 'niets'; $('o-loon').textContent = loon < .15 ? 'naar grootte van de boom' : loon < .6 ? 'een beetje naar betaling' : 'vooral naar betaling';
    $('kaart-net').textContent = net === VOL ? 'Dit is het bos van bovenaan met alle bomen verbonden, behalve de esdoorn.' : 'Dit is het netwerk dat je bovenaan hebt gebouwd.';
    $('kaart-tekst').textContent = `${B[wie].naam}: ` + (Math.abs(v) < .015 ? 'het netwerk maakt niets uit.' : v > 0 ? `beter af met het netwerk, ${verschil(v)}.` : `slechter af met het netwerk, ${verschil(v)}.`);
    const svg = $('kaart-svg'), b = maat(svg, b => b < 500 ? 330 : 400); if (!b) return; const h = b < 500 ? 330 : 400, l = 40, o = 44, bb = (b - l - 10) / DEEL, hh = (h - o - 12) / LOON;
    let s = '';
    for (let i = 0; i < DEEL; i++) for (let j = 0; j < LOON; j++) { const q = M.winst(net, { deel: i / (DEEL - 1) * .05, loon: j / (LOON - 1) })[wie]; s += `<rect data-i="${i}" data-j="${j}" x="${f1(l + i * bb)}" y="${f1(12 + (LOON - 1 - j) * hh)}" width="${f1(bb + .6)}" height="${f1(hh + .6)}" fill="${tint(q)}"/>`; }
    const px = l + (deel / .05 * (DEEL - 1) + .5) * bb, py = 12 + (LOON - .5 - loon * (LOON - 1)) * hh;
    s += rond(px, py, 13, 'var(--fel)', 3.5) + woord(l, h - 12, 'schimmel deelt niets', 14.5) + woord(b - 10, h - 12, 'deelt 5 procent', 14.5, 'text-anchor="end"') + `<g transform="translate(24 ${f1((h - o + 12) / 2)}) rotate(-90)">` + woord(0, 0, b < 500 ? 'handelt harder →' : 'schimmel handelt harder →', 14.5, 'text-anchor="middle"') + '</g>';
    svg.innerHTML = s;
  }
  $('kaart-svg').addEventListener('click', e => { const r = e.target.closest('[data-i]'); if (!r) return; $('deel').value = r.dataset.i / (DEEL - 1) * 5; $('loon').value = r.dataset.j / (LOON - 1) * 100; kaart(); });
  ['deel', 'loon'].forEach(i => $(i).addEventListener('input', kaart));
  window.Kaart = kaart; bij(kaart);
})();
