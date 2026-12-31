/* De proefjes in de verdieping. Ze rekenen met hetzelfde netwerk en dezelfde cijfers als de machine, maar trainen op een kopie:
   wat je hier doet, verandert het netwerk naast de tekst niet. Een proefje rekent pas als zijn blok openstaat. */
(function () {
  'use strict';
  const N = window.Netwerk, M = window.Machine, $ = id => document.getElementById(id), T = '#18245c', BLAUW = '#2a45c2', ORANJE = '#ef6a1a';
  const komma = (v, n) => v.toFixed(n).replace('.', ','), getal = v => v.toLocaleString('nl-NL'), procent = v => Math.round(v * 100);
  const zet = (id, s) => { $(id).textContent = s; };
  const open = id => $(id).closest('details').open;
  const druk = (id, test) => [...$(id).children].forEach(k => k.setAttribute('aria-pressed', test(k)));

  // Rekent f uit zodra het blok open is, en hooguit één keer per beeldwissel.
  function lui(id, f) {
    let wacht = 0;
    const vraag = () => { if (open(id) && !wacht) wacht = requestAnimationFrame(() => { wacht = 0; f(); }); };
    $(id).closest('details').addEventListener('toggle', vraag);
    return vraag;
  }
  // Een assenkruis met procenten: X en Y zetten waarden om in plaats op de tekening.
  const vak = { x0: 46, x1: 422, y0: 170, y1: 24 }, Y = d => vak.y0 - d * (vak.y0 - vak.y1);
  const rooster = [0, 0.5, 1].map(d => `<path d="M${vak.x0} ${Y(d)}H${vak.x1}" stroke="${T}" stroke-opacity="${d ? 0.18 : 1}"/><text x="40" y="${Y(d) + 5}" text-anchor="end">${d * 100}</text>`).join('');

  /* ---- één cel met twee ingangen ---- */
  const REGELS = { en: [0, 0, 0, 1], of: [0, 1, 1, 1], xor: [0, 1, 1, 0] };
  let regel = 'xor';
  function xor() {
    const h = $('x-hoek').value * Math.PI / 180, b = $('x-plek').value / 10, w = [Math.cos(h), Math.sin(h)];
    const X = v => 220 + (v - 0.5) * 120, Q = v => 115 - (v - 0.5) * 120, som = (x, y) => w[0] * (x - 0.5) + w[1] * (y - 0.5) + b;
    // de lijn gaat door het punt het dichtst bij het midden; de ja-kant ligt in de richting van w
    const m = [0.5 - w[0] * b, 0.5 - w[1] * b], r = [-w[1], w[0]], p = (s, d) => `${(X(m[0] + r[0] * s + w[0] * d)).toFixed(1)} ${(Q(m[1] + r[1] * s + w[1] * d)).toFixed(1)}`;
    let goed = 0;
    const punten = REGELS[regel].map((ja, i) => {
      const x = i % 2, y = i >> 1, klopt = som(x, y) > 1e-9 === !!ja; goed += klopt;
      return `<circle cx="${X(x)}" cy="${Q(y)}" r="11" fill="${ja ? ORANJE : '#fff'}" stroke="${T}" stroke-width="2.5"/><text x="${X(x) + (x ? 20 : -20)}" y="${Q(y) + 5}" text-anchor="${x ? 'start' : 'end'}">(${x},${y})${klopt ? '' : ' fout'}</text>`;
    }).join('');
    $('xor').innerHTML = `<path d="M${p(-6, 0)}L${p(6, 0)}L${p(6, 8)}L${p(-6, 8)}Z" fill="#ffe0cc"/><path d="M${p(-6, 0)}L${p(6, 0)}" stroke="${T}" stroke-width="2.5"/>${punten}<text x="12" y="221">gekleurd vlak: de cel zegt ja</text>`;
    zet('o-x-hoek', $('x-hoek').value + '°'); zet('o-x-plek', komma(b, 1));
    zet('u-xor', goed === 4 ? 'Alle vier de punten kloppen: deze regel is met één cel te leren.' : `${goed} van de 4 punten ${goed === 1 ? 'klopt' : 'kloppen'}.${regel === 'xor' && goed === 3 ? ' Beter kan een rechte grens dit niet.' : ''}`);
  }
  const vraagXor = lui('xor', xor);
  $('x-kies').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { regel = k.dataset.r; druk('x-kies', b => b === k); vraagXor(); } });
  ['x-hoek', 'x-plek'].forEach(id => $(id).addEventListener('input', vraagXor));

  /* ---- backpropagation nagerekend ---- */
  // De fout in dubbele precisie, met één gewicht dat een duwtje krijgt. laag is 'W' of 'V', plek de index daarin.
  function fout(net, x, y, laag, plek, duw) {
    const g = (l, p) => net[l][p] + (l === laag && p === plek ? duw : 0), h = [], a = [];
    for (let j = 0; j < N.CELLEN; j++) { let s = net.b[j]; for (let i = 0; i < N.IN; i++) s += g('W', j * N.IN + i) * x[i]; h.push(Math.max(0, s)); }
    for (let k = 0; k < N.UIT; k++) { let s = net.c[k]; for (let j = 0; j < N.CELLEN; j++) s += g('V', k * N.CELLEN + j) * h[j]; a.push(s); }
    const top = Math.max(...a); return Math.log(a.reduce((s, v) => s + Math.exp(v - top), 0)) - (a[y] - top);
  }
  // De schuld per cel, zoals N.leer die ook uitrekent.
  function schuld(net, x, y) {
    N.kijk(net, x);
    return Array.from({ length: N.CELLEN }, (_, j) => { if (net.h[j] <= 0) return 0; let s = 0; for (let k = 0; k < N.UIT; k++) s += (net.uit[k] - (k === y)) * net.V[k * N.CELLEN + j]; return s; });
  }
  $('check').addEventListener('click', () => {
    const net = N.kopie(M.net), v = M.oefen[Math.floor(Math.random() * M.oefen.length)], d = schuld(net, v.x, v.y);
    const wakker = d.flatMap((s, j) => s ? [j] : []), nat = [...v.x.keys()].filter(i => v.x[i] > 0.2), kies = r => r[Math.floor(Math.random() * r.length)];
    if (!wakker.length) { zet('u-check', 'Bij dit voorbeeld was geen enkele cel actief. Probeer het nog eens.'); return; }
    const rijen = Array.from({ length: 5 }, (_, n) => {
      const j = kies(wakker), k = n % 2 ? kies([...Array(10).keys()]) : v.y, i = kies(nat), eerste = n < 3;
      const [laag, plek, terug, naam] = eerste ? ['W', j * N.IN + i, d[j] * v.x[i], `hokje ${i + 1} → cel ${j + 1}`] : ['V', k * N.CELLEN + j, (net.uit[k] - (k === v.y)) * net.h[j], `cel ${j + 1} → cijfer ${k}`];
      const e = 1e-4, duw = (fout(net, v.x, v.y, laag, plek, e) - fout(net, v.x, v.y, laag, plek, -e)) / (2 * e), f = q => q.toFixed(5).replace('.', ',').replace('-', '−');
      return `<tr><td>${naam}</td><td>${f(terug)}</td><td>${f(duw)}</td></tr>`;
    }).join('');
    $('u-check').innerHTML = `<table><caption>Voorbeeld: een ${v.y}. Fout L = ${komma(fout(net, v.x, v.y, '', 0, 0), 3)}.</caption><thead><tr><th scope="col">Gewicht</th><th scope="col">Terug&shy;gerekend</th><th scope="col">Met duwtje</th></tr></thead><tbody>${rijen}</tbody></table>`;
  });

  /* ---- stapgrootte ---- */
  const STAPPEN = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1], gelopen = new Map();
  function tempo() {
    const s = STAPPEN[$('tempo').value], X = n => vak.x0 + n / 2000 * (vak.x1 - vak.x0);
    if (!gelopen.has(s)) {
      const net = N.maak(7), r = N.dobbel(16), p = [[0, N.examen(net, M.examen).deel]];
      for (let i = 1; i <= 2000; i++) { const v = M.oefen[Math.floor(r() * M.oefen.length)]; N.leer(net, v.x, v.y, s); if (i % 100 === 0) p.push([i, N.examen(net, M.examen).deel]); }
      gelopen.set(s, p);
    }
    const lijn = p => 'M' + p.map(([n, d]) => `${X(n).toFixed(1)} ${Y(d).toFixed(1)}`).join('L'), eind = gelopen.get(s).at(-1)[1];
    $('tempo-lijn').innerHTML = rooster + [...gelopen].filter(([k]) => k !== s).map(([, p]) => `<path d="${lijn(p)}" fill="none" stroke="${BLAUW}" stroke-opacity=".3" stroke-width="2"/>`).join('') +
      `<path d="${lijn(gelopen.get(s))}" fill="none" stroke="${ORANJE}" stroke-width="3.5" stroke-linejoin="round"/><text x="${vak.x0}" y="16">goed op het examen, in procenten</text><text x="${vak.x0}" y="190">0</text><text x="${vak.x1}" y="190" text-anchor="end">2.000 voorbeelden</text>`;
    zet('u-tempo', `Met η = ${getal(s)} haalt het netwerk na 2.000 voorbeelden ${procent(eind)} procent.`);
  }
  const vraagTempo = lui('tempo', tempo), toonTempo = () => zet('o-tempo', getal(STAPPEN[$('tempo').value]));
  $('tempo').addEventListener('input', () => { toonTempo(); vraagTempo(); }); toonTempo();

  /* ---- onthouden of generaliseren ---- */
  const VEEL = [50, 100, 200, 400, 1000, 2000, 4000];
  function onthoud() {
    const n = VEEL[$('veel').value], onzin = $('onzin').checked, r = N.dobbel(n + 3);
    const set = M.oefen.slice(0, n).map(v => onzin ? { x: v.x, y: Math.floor(r() * 10) } : v), net = N.maak(5);
    for (let i = 0; i < 20000; i++) { const v = set[Math.floor(r() * n)]; N.leer(net, v.x, v.y, 0.03); }
    const a = N.examen(net, set).deel, b = N.examen(net, M.examen).deel, balk = (y, naam, d, vul) => `<text x="12" y="${y}">${naam}</text><rect x="12" y="${y + 8}" width="350" height="22" rx="4" fill="#e4e5d6"/><rect x="12" y="${y + 8}" width="${(d * 350).toFixed(1)}" height="22" rx="4" fill="${vul}"/><text x="374" y="${y + 24}" class="vet">${procent(d)}%</text>`;
    $('onthoud').innerHTML = balk(20, 'goed op de oefenvoorbeelden', a, '#6f7fd0') + balk(80, 'goed op het examen', b, ORANJE) + `<path d="M47 86V112" stroke="${T}" stroke-dasharray="3 3"/>`;
    zet('u-onthoud', onzin ? (a > 0.95 ? `Het netwerk kent alle ${getal(n)} onzinantwoorden uit het hoofd en is op het examen niet beter dan een gokker.` : `Het netwerk kan niet alle ${getal(n)} onzinantwoorden onthouden: het kent er ${procent(a)} procent van. Op het examen haalt het ${procent(b)} procent, en met gokken haal je ongeveer 10 procent.`)
      : a - b > 0.1 ? `Op de oefenstof bijna foutloos, op nieuwe cijfers ${procent(b)} procent. Dat gat heet overfitting.` : `Het gat tussen oefenstof en examen is nog ${Math.max(0, procent(a) - procent(b))} procentpunten.`);
  }
  // 20.000 voorbeelden kosten even: reken pas als de schuif loslaat
  const vraagOnthoud = lui('onthoud', onthoud), toonVeel = () => zet('o-veel', getal(VEEL[$('veel').value]));
  $('veel').addEventListener('input', () => { toonVeel(); zet('u-onthoud', 'Laat de schuif los om te trainen.'); }); $('veel').addEventListener('change', vraagOnthoud); $('onzin').addEventListener('change', vraagOnthoud); toonVeel();

  /* ---- examenuitslag: interval en verwarringsmatrix ---- */
  function precies() {
    const n = M.examen.length, net = N.kopie(M.net), tel = Array.from({ length: 10 }, () => Array(10).fill(0));
    M.examen.forEach(v => tel[v.y][N.kijk(net, v.x)]++);
    const p = tel.reduce((s, r, k) => s + r[k], 0) / n, z = 1.96, m = (p + z * z / (2 * n)) / (1 + z * z / n), d = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n);
    zet('u-wilson', `Dit netwerk, na ${getal(M.net.gezien)} voorbeelden: ${komma(p * 100, 1)} procent goed, met een interval van ${komma((m - d) * 100, 1)} tot ${komma((m + d) * 100, 1)}.`);
    const c = 30, x0 = 92, y0 = 44; let top = [0, 0, 1], s = `<text x="${x0 + 5 * c}" y="16" text-anchor="middle">antwoord van het netwerk</text><text transform="translate(40 ${y0 + 5 * c}) rotate(-90)" text-anchor="middle">wat het was</text>`;
    tel.forEach((r, y) => {
      s += `<text x="${x0 + y * c + 15}" y="${y0 - 8}" text-anchor="middle" class="vet">${y}</text><text x="${x0 - 12}" y="${y0 + y * c + 20}" text-anchor="middle" class="vet">${y}</text>`;
      r.forEach((q, k) => {
        if (k !== y && q > top[0]) top = [q, y, k];
        const vul = k === y ? `rgb(${[111, 127, 208].map(v => Math.round(255 + (v - 255) * Math.min(1, q / 100)))})` : `rgb(${[239, 106, 26].map(v => Math.round(255 + (v - 255) * Math.min(1, q / 15)))})`;
        s += `<rect x="${x0 + k * c}" y="${y0 + y * c}" width="${c - 2}" height="${c - 2}" rx="3" fill="${vul}" stroke="${T}" stroke-opacity=".12"/>` + (q ? `<text x="${x0 + k * c + 14}" y="${y0 + y * c + 19}" text-anchor="middle" class="klein">${q}</text>` : '');
      });
    });
    $('matrix').innerHTML = s;
    zet('u-matrix', `Van elk cijfer staan er honderd op het examen. De meest voorkomende vergissing: een ${top[1]} gelezen als ${top[2]}, ${top[0]} keer.`);
  }
  const vraagPrecies = lui('matrix', precies);

  /* ---- hoeveel oude cijfers zijn genoeg ---- */
  const DEEL = [0, 1, 2, 5, 10, 20, 50]; let deelVan = null, gemeten = new Map();
  function deel() {
    if (M.net.gezien < 8000) { $('deel-lijn').innerHTML = `<text x="220" y="105" text-anchor="middle">Laat het netwerk eerst oefenen.</text>`; zet('u-deel', 'Zonder geoefend netwerk valt er niets te vergeten.'); return; }
    const q = DEEL[$('deel').value]; deelVan ||= N.kopie(M.net);
    if (!gemeten.has(q)) {
      const net = N.kopie(deelVan), r = N.dobbel(q + 11), hoog = M.oefen.filter(v => v.y > 4), laag = M.oefen.filter(v => v.y < 5);
      for (let i = 0; i < 2000; i++) { const s = r() * 100 < q ? laag : hoog, v = s[Math.floor(r() * s.length)]; N.leer(net, v.x, v.y, 0.02); }
      const per = N.examen(net, M.examen).per, gem = (a, b) => per.slice(a, b).reduce((x, y) => x + y) / 5;
      gemeten.set(q, [gem(0, 5), gem(5, 10)]);
    }
    const X = v => vak.x0 + 20 + DEEL.indexOf(v) * 56, nu = gemeten.get(q);
    $('deel-lijn').innerHTML = rooster + DEEL.map(v => `<text x="${X(v)}" y="190" text-anchor="middle"${v === q ? ' class="vet"' : ''}>${v}%</text>`).join('') + [...gemeten].map(([v, [a, b]]) => `<path d="M${X(v)} ${Y(a)}V${Y(b)}" stroke="${T}" stroke-opacity=".25" stroke-width="2"/><rect x="${X(v) - 6}" y="${Y(b) - 6}" width="12" height="12" fill="#6f7fd0" stroke="${T}" stroke-width="${v === q ? 2.5 : 1}"/><circle cx="${X(v)}" cy="${Y(a)}" r="7" fill="${ORANJE}" stroke="${T}" stroke-width="${v === q ? 2.5 : 1}"/>`).join('') +
      `<circle cx="54" cy="11" r="6" fill="${ORANJE}"/><text x="66" y="16">0 t/m 4 (oud)</text><rect x="190" y="5" width="11" height="11" fill="#6f7fd0"/><text x="207" y="16">5 t/m 9 (nieuw)</text>`;
    zet('u-deel', `Met ${q} procent oude cijfers houdt het netwerk ${procent(nu[0])} procent van de cijfers 0 tot en met 4 goed. Van 5 tot en met 9 is dat ${procent(nu[1])} procent.`);
  }
  const vraagDeel = lui('deel', deel), toonDeel = () => zet('o-deel', DEEL[$('deel').value] + '%');
  $('deel').addEventListener('input', () => { toonDeel(); vraagDeel(); }); toonDeel();

  /* ---- ijken ---- */
  // De scores vóór de softmax, op een constante na: ln(p) volstaat, want die constante valt in de softmax weg.
  function ijk() {
    const t = $('temp').value / 10, net = N.kopie(M.net), bak = Array.from({ length: 10 }, () => [0, 0, 0]);
    M.examen.forEach(v => {
      const g = N.kijk(net, v.x), top = net.uit[g]; let som = 0;
      for (const p of net.uit) som += Math.pow(p / top, 1 / t);
      const z = 1 / som, b = bak[Math.min(9, Math.floor(z * 10))]; b[0]++; b[1] += z; b[2] += g === v.y;
    });
    const n = M.examen.length, ece = bak.reduce((s, b) => s + Math.abs(b[1] - b[2]), 0) / n, zeker = bak.reduce((s, b) => s + b[1], 0) / n, goed = bak.reduce((s, b) => s + b[2], 0) / n;
    const X = v => 60 + v * 360, Q = v => 200 - v * 176;
    $('ijk').innerHTML = [0, 0.5, 1].map(d => `<path d="M60 ${Q(d)}H420" stroke="${T}" stroke-opacity="${d ? 0.18 : 1}"/><text x="54" y="${Q(d) + 5}" text-anchor="end">${d * 100}</text><text x="${X(d)}" y="220" text-anchor="middle">${d * 100}</text>`).join('') +
      bak.map((b, i) => { if (!b[0]) return ''; const h = b[2] / b[0]; return `<rect x="${X(i / 10) + 2}" y="${Q(h).toFixed(1)}" width="32" height="${(Q(0) - Q(h)).toFixed(1)}" fill="#6f7fd0" fill-opacity="${(0.25 + 0.75 * Math.min(1, b[0] / 100)).toFixed(2)}"/><path d="M${X(i / 10) + 2} ${Q(b[1] / b[0]).toFixed(1)}h32" stroke="${ORANJE}" stroke-width="4"/>`; }).join('') +
      `<path d="M${X(0)} ${Q(0)}L${X(1)} ${Q(1)}" stroke="${T}" stroke-dasharray="4 5"/><text x="240" y="240" text-anchor="middle">wat het netwerk zegt, in procenten</text><rect x="68" y="6" width="12" height="12" fill="#6f7fd0"/><text x="86" y="17">klopte echt</text><path d="M190 12h16" stroke="${ORANJE}" stroke-width="4"/><text x="212" y="17">zei het netwerk</text>`;
    zet('o-temp', komma(t, 1));
    zet('u-ijk', `Gemiddeld zegt het ${procent(zeker)} procent, en ${procent(goed)} procent klopt. De ijkfout is ${komma(ece, 3)}. ${ece < 0.035 ? 'Het netwerk is goed geijkt.' : zeker > goed ? 'Het is te zeker.' : 'Het is te voorzichtig.'}`);
  }
  const vraagIjk = lui('ijk', ijk); $('temp').addEventListener('input', vraagIjk); zet('o-temp', '1,0');

  /* ---- een aanval op de invoer ---- */
  let slacht = 0;
  function richting(net, v) {
    const d = schuld(net, v.x, v.y), g = new Float32Array(N.IN);
    for (let j = 0; j < N.CELLEN; j++) if (d[j]) for (let i = 0; i < N.IN; i++) g[i] += d[j] * net.W[j * N.IN + i];
    return g.map(Math.sign);
  }
  const verander = (x, r, e) => x.map((a, i) => Math.min(1, Math.max(0, a + e * r[i])));
  function aanval() {
    const e = $('eps').value / 100, net = N.kopie(M.net), v = M.examen[slacht], r = richting(net, v), na = verander(v.x, r, e), dob = N.dobbel(29);
    const zeg = x => { const g = N.kijk(net, x); return `${g}, voor ${procent(net.uit[g])}%`; };
    [['a-eerst', v.x], ['a-na', na]].forEach(([id, x]) => { const g = $(id).getContext('2d'); g.clearRect(0, 0, 14, 14); M.inkt(g, x); zet(id + '-t', 'gelezen als ' + zeg(x)); });
    M.verf($('a-ruis').getContext('2d'), na.map((a, i) => a - v.x[i]), null, 0.25);
    let raak = 0, toeval = 0;
    M.examen.forEach(q => { raak += N.kijk(net, verander(q.x, richting(net, q), e)) === q.y; toeval += N.kijk(net, q.x.map(a => Math.min(1, Math.max(0, a + (dob() < 0.5 ? -e : e))))) === q.y; });
    zet('o-eps', komma(e, 2));
    zet('u-aanval', `Op het hele examen: ${procent(raak / M.examen.length)} procent goed na deze gerichte verandering, tegen ${procent(toeval / M.examen.length)} procent bij even grote willekeurige veranderingen.`);
  }
  const vraagAanval = lui('eps', aanval);
  $('eps').addEventListener('input', vraagAanval);
  // Alleen cijfers die het netwerk nu goed leest: anders valt er niets om te draaien.
  function kiesSlacht() { const net = N.kopie(M.net); for (let i = 0; i < 200; i++) { slacht = Math.floor(Math.random() * M.examen.length); const v = M.examen[slacht]; if (N.kijk(net, v.x) === v.y) break; } }
  $('a-ander').addEventListener('click', () => { kiesSlacht(); vraagAanval(); });

  // Verandert het netwerk, dan kloppen de metingen erover niet meer.
  M.bij('examen', () => { deelVan = null; gemeten = new Map(); [vraagPrecies, vraagIjk, vraagAanval, vraagDeel].forEach(f => f()); });
  M.klaar.then(() => { kiesSlacht(); [vraagXor, vraagTempo, vraagOnthoud, vraagPrecies, vraagDeel, vraagIjk, vraagAanval].forEach(f => f()); });
})();
