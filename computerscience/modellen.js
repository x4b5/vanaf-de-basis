/* De rekenmodellen uit de verdieping. Elk blok rekent met de formule die er op de pagina bij staat.
   Tekeningen zijn svg met een vaste viewBox, dus ze kloppen ook als het blok nog dicht zit. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), R = window.REIS;
  const nl = (n, d = 0) => Number(n).toLocaleString('nl-NL', { maximumFractionDigits: d });
  const maak = (tag, klas, tekst) => { const e = document.createElement(tag); if (klas) e.className = klas; if (tekst != null) e.textContent = tekst; return e; };
  const zet = (id, t) => { $(id).textContent = t; }, w = id => +$(id).value;
  const schuif = (ids, f) => { ids.forEach(i => $(i).addEventListener('input', f)); f(); };

  /* ---- entropie en Huffmancode van het eigen bericht ---- */
  const huffman = telling => {
    let bos = telling.map(([c, n]) => ({ n, c })); if (bos.length === 1) return new Map([[bos[0].c, '0']]);
    while (bos.length > 1) { bos.sort((a, b) => a.n - b.n); const [a, b] = bos; bos = bos.slice(2).concat({ n: a.n + b.n, a, b }); }
    const code = new Map(), loop = (k, p) => { if (k.c != null) code.set(k.c, p); else { loop(k.a, p + '0'); loop(k.b, p + '1'); } }; loop(bos[0], ''); return code;
  };
  const entropie = () => {
    const t = [...R.tekst], m = new Map(); t.forEach(c => m.set(c, (m.get(c) || 0) + 1));
    const telling = [...m].sort((a, b) => b[1] - a[1]), code = huffman(telling), n = t.length;
    zet('ent-vast', 8 * n + ' bits'); zet('ent-huf', telling.reduce((s, [c, k]) => s + k * code.get(c).length, 0) + ' bits');
    zet('ent-h', nl(telling.reduce((s, [, k]) => s - k * Math.log2(k / n), 0), 1) + ' bits');
    $('ent-codes').replaceChildren(...telling.map(([c, k]) => { const li = maak('li'); li.append(maak('b', '', c === ' ' ? '␣' : c), maak('span', '', k + '×'), maak('code', '', code.get(c))); return li; }));
  };
  R.luister.push(entropie); entropie();

  /* ---- vertraging van optellers ---- */
  schuif(['opt-n'], () => {
    const n = 2 ** w('opt-n'), lijn = 2 * n, boom = 2 * Math.ceil(Math.log2(n)) + 2, b = v => Math.max(3, v / 256 * 330); zet('o-opt-n', n);
    $('opt-teken').innerHTML = [['kolom voor kolom', lijn, 'beurt'], ['via een boom', boom, 'tweede']].map(([t, v, k], i) => `<text x="0" y="${20 + i * 54}">${t}</text><rect class="${k}" x="0" y="${26 + i * 54}" width="${b(v).toFixed(1)}" height="20"/><text x="${(b(v) + 8).toFixed(1)}" y="${42 + i * 54}">${v} stappen</text>`).join('');
    zet('opt-tekst', lijn > boom ? 'De boom is ' + nl(lijn / boom, 1) + ' keer zo snel, ten koste van meer poorten.' : 'Bij zo weinig bits levert de boom geen winst op.');
  });

  /* ---- cache en werkgeheugen ---- */
  schuif(['cache-h'], () => {
    const h = w('cache-h') / 100, geh = (1 - h) * 100, t = 1 + geh, b = 480 / 21; zet('o-cache-h', nl(h * 100, 1) + ' procent');
    $('cache-teken').innerHTML = `<rect class="tweede" x="0" y="20" width="${b}" height="34"/><rect class="beurt" x="${b}" y="20" width="${(geh * b).toFixed(1)}" height="34"/><text x="0" y="14">cache</text><text x="480" y="14" text-anchor="end">wachten op werkgeheugen</text><text x="0" y="78">0</text><text x="480" y="78" text-anchor="end">21 ns</text>`;
    zet('cache-tekst', 'Gemiddeld ' + nl(t, 1) + ' ns per verzoek. ' + (geh > 1 ? 'Daarvan is ' + nl(geh / t * 100) + ' procent wachten op het werkgeheugen.' : 'Het werkgeheugen weegt nu nauwelijks mee.'));
  });

  /* ---- wachtrij M/M/1 ---- */
  schuif(['rij-r'], () => {
    const r = w('rij-r') / 100, x = v => 50 + v * 420, y = v => 200 - Math.min(v, 50) / 50 * 185, p = []; zet('o-rij-r', nl(r * 100) + ' procent');
    for (let v = 0; v <= .98; v += .01) p.push(x(v).toFixed(1) + ' ' + y(1 / (1 - v)).toFixed(1));
    $('rij-teken').innerHTML = `<path class="as" d="M50 10V200H472"/><path class="grens" d="M${x(1)} 10V200"/><path class="golf" d="M${p.join('L')}"/><rect class="meet" x="${(x(r) - 6).toFixed(1)}" y="${(y(1 / (1 - r)) - 6).toFixed(1)}" width="12" height="12"/><text x="46" y="24" text-anchor="end">500</text><text x="46" y="204" text-anchor="end">0</text><text x="58" y="24">milliseconden</text><text x="50" y="226">0%</text><text x="470" y="226" text-anchor="end">bezetting 100%</text>`;
    zet('rij-tekst', 'Gemiddelde reactietijd: ' + nl(10 / (1 - r)) + ' ms, waarvan 10 ms rekenen en ' + nl(10 / (1 - r) - 10) + ' ms wachten.');
  });

  /* ---- wanneer sluit de tekening ---- */
  const ggd = (a, b) => b ? ggd(b, a % b) : a;
  schuif(['t-h', 't-n'], () => { const h = w('t-h'), n = 360 / ggd(360, h); zet('t-stelling', 'Zijn alle lijnen even lang, dan sluit de figuur bij ' + h + ' graden voor het eerst na ' + n + ' lijnen. De pen is dan ' + n * h / 360 + ' keer rondgedraaid. Jouw programma trekt er ' + w('t-n') + '.'); });
  {
    const knoop = (x, y, t, k = '') => `<rect class="knoop ${k}" x="${x - t.length * 5.6 - 8}" y="${y - 17}" width="${t.length * 11.2 + 16}" height="28"/><text x="${x}" y="${y + 3}" text-anchor="middle">${t}</text>`;
    $('boom-teken').innerHTML = '<path class="as" d="M280 30L120 90M280 30L400 90M400 90L250 155M400 90L450 155M250 155L190 220M250 155L310 220M450 155L420 220M450 155L510 220"/>' + knoop(280, 30, 'herhaal') + knoop(120, 90, '5', 'blad') + knoop(400, 90, 'blok') + knoop(250, 155, 'opdracht') + knoop(450, 155, 'opdracht') + knoop(190, 220, 'teken', 'blad') + knoop(310, 220, '100', 'blad') + knoop(420, 220, 'draai', 'blad') + knoop(510, 220, '100', 'blad');
  }

  /* ---- B-boom ---- */
  schuif(['boom-b'], () => {
    const b = 2 ** (w('boom-b') + 1); let d = 0; for (let v = 1; v < 8e9; v *= b) d++; zet('o-boom-b', nl(b));
    zet('boom-tekst', d + ' blokken lezen om één van de 8 miljard sleutels te vinden.');
  });

  /* ---- ondergrens sorteren ---- */
  const grens = () => { const { n, samen } = R.sorteer; let l = 0; for (let i = 2; i <= n; i++) l += Math.log2(i); zet('gr-min', nl(Math.ceil(l))); zet('gr-sam', nl(samen)); zet('gr-ruil', nl(n * (n - 1) / 2)); };
  addEventListener('sorteer', grens); grens();

  /* ---- snelheid van TCP volgens Mathis ---- */
  schuif(['tcp-p', 'tcp-r'], () => {
    const p = [1e-6, 1e-5, 1e-4, 1e-3, 3e-3, 1e-2, 2e-2, 3e-2, 5e-2][w('tcp-p')], r = w('tcp-r') / 1000, v = 1460 * 8 / r * Math.sqrt(1.5 / p) / 1e6;
    zet('o-tcp-p', nl(p * 100, 4) + ' procent'); zet('o-tcp-r', w('tcp-r') + ' ms');
    zet('tcp-tekst', 'Hoogstens ongeveer ' + (v >= 1000 ? nl(v / 1000, 1) + ' gigabit' : nl(v, v < 10 ? 1 : 0) + ' megabit') + ' per seconde, hoe dik de kabel ook is.');
  });

  /* ---- Diffie en Hellman ---- */
  const macht = (g, e, p) => { let r = 1; for (g %= p; e; e >>= 1) { if (e & 1) r = r * g % p; g = g * g % p; } return r; };
  schuif(['dh-a', 'dh-b'], () => {
    const p = 2039, g = 7, a = w('dh-a'), b = w('dh-b'), A = macht(g, a, p), B = macht(g, b, p), s = macht(B, a, p); zet('o-dh-a', a); zet('o-dh-b', b);
    $('dh-teken').innerHTML = `<rect class="hoog" x="150" y="0" width="180" height="170"/><text x="0" y="20">jij: a = ${a}</text><text x="480" y="20" text-anchor="end">Eva: b = ${b}</text><text x="240" y="20" text-anchor="middle">openbaar</text><path class="golf" d="M130 58H350M338 50L350 58L338 66"/><text x="240" y="50" text-anchor="middle">A = ${A}</text><path class="golf" d="M350 108H130M142 100L130 108L142 116"/><text x="240" y="100" text-anchor="middle">B = ${B}</text><text x="0" y="150">Bᵃ mod p = ${macht(B, a, p)}</text><text x="480" y="150" text-anchor="end">Aᵇ mod p = ${macht(A, b, p)}</text>`;
    let k = 0; for (let v = 1; v !== A && k < p; k++) v = v * g % p;
    zet('dh-tekst', 'Beide kanten komen uit op ' + s + '. Dat is de gedeelde sleutel. Een afluisteraar die alle machten van 7 probeert, vindt jouw geheime getal hier al na ' + nl(k) + ' stappen.');
  });

  /* ---- Dijkstra en A* op de kaart van de hoofdlijn ---- */
  const zoektocht = h => {
    const { kaart, buren, PRIJS, VAN, NAAR } = R.kaart(), t = Array(80).fill(Infinity), vast = new Set(); t[VAN] = 0;
    for (;;) {
      let i = -1; t.forEach((v, j) => { if (vast.has(j) || v === Infinity) return; const d = i < 0 ? 1 : t[i] + h(i) - v - h(j); if (d > 0 || d === 0 && v > t[i]) i = j; });
      if (i < 0) break; vast.add(i); if (i === NAAR) break;
      buren(i).forEach(j => { if (kaart[j] !== 2) t[j] = Math.min(t[j], t[i] + PRIJS[kaart[j]]); });
    }
    return { n: vast.size, k: t[NAAR] };
  };
  const ster = () => {
    const { B, NAAR } = R.kaart(), d = zoektocht(() => 0), a = zoektocht(i => Math.abs(i % B - NAAR % B) + Math.abs(Math.floor(i / B) - Math.floor(NAAR / B)));
    zet('ster-d', d.n + ' plekken'); zet('ster-a', a.n + ' plekken'); zet('ster-tekst', d.k === Infinity ? 'B is onbereikbaar. Dan doorzoeken beide alles wat bereikbaar is.' : 'Beide vinden een route met kosten ' + a.k + '.' + (a.n < d.n ? ' A* bekijkt er minder plekken voor.' : ''));
  };
  addEventListener('kaart', ster); ster();

  /* ---- botsingen ---- */
  schuif(['bots-n', 'bots-m'], () => {
    const [m, naam] = [[100, '100'], [365, '365'], [1000, '1.000'], [10000, '10.000'], [1e6, '1 miljoen'], [2 ** 32, '2³² (32 bits)']][w('bots-m')], n = w('bots-n'); zet('o-bots-n', n); zet('o-bots-m', naam);
    let q = 1; for (let i = 0; i < n; i++) q *= Math.max(0, 1 - i / m); const P = (1 - q) * 100;
    zet('bots-tekst', 'Kans op minstens één botsing: ' + (P > 99.99 ? 'meer dan 99,99' : P < .01 ? 'minder dan 0,01' : nl(P, P < 1 ? 2 : 1)) + ' procent. Vanaf ongeveer ' + nl(Math.ceil(.5 + Math.sqrt(.25 + 2 * m * Math.LN2))) + ' sleutels is het vaker wel dan niet raak.');
  });

  /* ---- quorums ---- */
  schuif(['quo-w', 'quo-r', 'quo-p'], () => {
    const N = 5, W = w('quo-w'), L = w('quo-r'), p = w('quo-p') / 100, boven = (n, k) => k ? boven(n - 1, k - 1) * n / k : 1;
    const kan = k => { let s = 0; for (let i = k; i <= N; i++) s += boven(N, i) * (1 - p) ** i * p ** (N - i); return s * 100; }, pct = v => nl(v, 4) + ' procent';
    zet('o-quo-w', W); zet('o-quo-r', L); zet('o-quo-p', nl(p * 100) + ' procent');
    $('quo-teken').innerHTML = Array.from({ length: N }, (_, i) => { const s = i < W, l = i >= N - L, x = 10 + i * 96; return `<rect class="kopie${s && l ? ' beide' : s ? ' schrijf' : l ? ' lees' : ''}" x="${x}" y="10" width="76" height="60"/><text x="${x + 38}" y="46" text-anchor="middle">${s && l ? 'W + R' : s ? 'W' : l ? 'R' : ''}</text>`; }).join('') + '<text x="10" y="100">Ongunstigste geval: zo min mogelijk overlap</text>';
    zet('quo-tekst', (W + L > N ? 'R + W = ' + (W + L) + ' > 5. Elke lezer ziet minstens één kopie met de laatste waarde.' : 'R + W = ' + (W + L) + ' ≤ 5. Een lezer kan een verouderde waarde krijgen.') + ' Schrijven lukt in ' + pct(kan(W)) + ' van de gevallen, lezen in ' + pct(kan(L)) + '.');
  });

  /* ---- lichtsnelheid in de vezel ---- */
  schuif(['af-d'], () => {
    const d = w('af-d'), t = d * 1.462 / 299792 * 1000, b = v => v / 100 * 470; zet('o-af-d', nl(d) + ' km');
    $('af-teken').innerHTML = `<rect class="spoor" x="0" y="26" width="470" height="30"/><rect class="beurt" x="0" y="26" width="${b(t).toFixed(1)}" height="30"/><text x="0" y="18">enkele reis</text><text x="0" y="80">0</text><text x="470" y="80" text-anchor="end">100 ms</text>`;
    zet('af-tekst', nl(t, 1) + ' ms enkele reis, ' + nl(2 * t, 1) + ' ms voor heen en terug.' + (2 * t > 100 ? ' Een antwoord voelt dan niet meer onmiddellijk, ook niet met perfecte apparatuur.' : ''));
  });

  /* ---- Held en Karp tegenover alles proberen ---- */
  const duur = s => { const j = s / 31557600; return s < 1e-3 ? 'minder dan een milliseconde' : s < 1 ? nl(s * 1000) + ' milliseconden' : s < 120 ? nl(s, 1) + ' seconden' : s < 7200 ? nl(s / 60) + ' minuten' : s < 172800 ? nl(s / 3600) + ' uur' : j < 1 ? nl(s / 86400) + ' dagen' : j < 1e6 ? nl(j) + ' jaar' : j < 1e9 ? nl(j / 1e6) + ' miljoen jaar' : 'meer dan een miljard jaar'; };
  schuif(['g-n'], () => { const n = w('g-n'); let f = .5; for (let i = 2; i < n; i++) f *= i; zet('hk-tekst', 'Bij ' + n + ' adressen en een miljard stappen per seconde: alles proberen kost ' + duur(f / 1e9) + ', Held en Karp ' + duur(n * n * 2 ** n / 1e9) + '. Het geheugen groeit bij hen wel mee met n · 2ⁿ.'); });

  /* ---- de diagonaal ---- */
  {
    const N = 6, stopt = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => (i * 7 + j * 5 + i * j) % 3 !== 0)), sub = i => '₁₂₃₄₅₆'[i];
    const tabel = maak('table'), kop = maak('tr'); kop.append(maak('td')); for (let j = 0; j < N; j++) { const th = maak('th', '', j + 1); th.scope = 'col'; kop.append(th); } tabel.append(kop);
    const d = [], tekst = v => v ? 'stopt' : 'loopt door';
    const rij = (naam, f) => { const tr = maak('tr'), th = maak('th', '', naam); th.scope = 'row'; tr.append(th); for (let j = 0; j < N; j++) tr.append(f(j)); tabel.append(tr); return tr; };
    const vul = (e, v) => { e.classList.toggle('stopt', v); e.querySelector('span').textContent = v ? 'stop' : '∞'; };
    const toon = i => { for (let j = 0; j < N; j++) vul(d[j], !stopt[j][j]); zet('diag-tekst', 'D verschilt van P' + sub(i) + ' bij invoer ' + (i + 1) + ': P' + sub(i) + ' ' + tekst(stopt[i][i]) + ', D ' + tekst(!stopt[i][i]) + '.'); };
    for (let i = 0; i < N; i++) rij('P' + sub(i), j => {
      const td = maak('td', i === j ? 'schuin' : ''), k = maak('button'); k.type = 'button'; k.append(maak('span')); td.append(k); const bij = () => { vul(k, stopt[i][j]); k.setAttribute('aria-label', 'Programma ' + (i + 1) + ', invoer ' + (j + 1) + ': ' + tekst(stopt[i][j])); };
      k.addEventListener('click', () => { stopt[i][j] = !stopt[i][j]; bij(); toon(i); }); bij(); return td;
    });
    rij('D', j => { const td = maak('td', 'dwars'); td.append(maak('span')); d[j] = td; return td; }).className = 'laatste';
    $('diag').append(tabel); toon(0);
  }
})();
