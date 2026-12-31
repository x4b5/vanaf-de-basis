/* De petrischaal bovenaan, het doolhof en het net rond Tokio: drie keer hetzelfde buizenmodel (model.js, klasse Net). */
(function () {
  'use strict';
  const S = window.Slijm, { $, K, T, nl, rond, vak, woord, omrand, bij, w, keuzes, rustig, loop, doek, vlok, slijmnet, pad, f1, kunst } = window.Teken, { glazuur, lak, verf } = kunst;
  const punt = (c, e, B, H) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * B, (e.clientY - r.top) / r.height * H]; };

  /* ---- de schaal ---- */
  (function () {
    const B = 600, M = 300, R = 272, c = $('schaal'), LR = 62; let net, vlokken, lampen, stand = 'voer', zaad = 3, stil = 0, tijd = 0;
    const maak = () => { const [k, e] = S.rooster(B, B, 25, (x, y) => Math.hypot(x - M, y - M) < R, zaad); net = new S.Net(k, e, { zaad: zaad++, g: 1.8, I0: 2, dt: .06, weg: .015 }); vlokken = [net.naast(M, M)]; lampen = []; net.begin(vlokken[0]); stil = 0; };
    const vrij = i => !net.dicht[i];
    function lampenAan() {
      for (let i = 0; i < net.n; i++) net.dicht[i] = lampen.some(l => Math.hypot(net.x[i] - l[0], net.y[i] - l[1]) < LR) ? 1 : 0;
      for (let e = 0; e < net.m; e++) if (net.dicht[net.a[e]] || net.dicht[net.b[e]]) { net.leeft[e] = 0; net.D[e] = 0; }
      net.hier.fill(0); for (let e = 0; e < net.m; e++) if (net.leeft[e]) net.hier[net.a[e]] = net.hier[net.b[e]] = 1;
      net.voer = vlokken.filter(i => vrij(i) && net.hier[i]); net.nieuw = vlokken.filter(i => vrij(i) && !net.hier[i]);
      if (!net.voer.length && net.nieuw.length) net.begin(net.nieuw.shift());
    }
    function klik(x, y) {
      if (Math.hypot(x - M, y - M) > R) return; stil = 0;
      if (stand === 'lamp') { const i = lampen.findIndex(l => Math.hypot(l[0] - x, l[1] - y) < LR * .7); if (i >= 0) lampen.splice(i, 1); else { lampen.push([x, y]); if (lampen.length > 5) lampen.shift(); } lampenAan(); return start(); }
      const i = net.naast(x, y); if (vlokken.includes(i) || vlokken.length > 14) return; vlokken.push(i); net.leg(i); start();
    }
    function tekst() {
      const t = $('schaal-tekst'), n = vlokken.length, licht = vlokken.filter(i => net.dicht[i]).length; let s;
      if (n < 2) s = 'De slijmzwam zit op één havervlok en verkent de schaal. Tik ergens in de schaal om er een vlok bij te leggen.';
      else if (net.nieuw.length) s = `Hij waaiert uit. Nog ${net.nieuw.length === 1 ? 'één vlok' : net.nieuw.length + ' vlokken'} te vinden.`;
      else if (stil < 90) s = 'Alle vlokken gevonden. Nu trekt hij zich terug uit wat hij niet nodig heeft.';
      else { const L = net.lijst(); const m = net.voer.length > 1 ? S.maten(net.n, L, net.voer, S.ijkpunt(net.n, net.a.map((a, e) => [a, net.b[e], net.dicht[a] || net.dicht[net.b[e]] ? Infinity : net.L[e]]).filter(r => r[2] < Infinity), net.voer)) : null; s = m && m.kwetsbaar !== null ? `Dit net is ${nl(m.lengte, 1)} keer zo lang als het kortste net van vlok naar vlok. ` + (m.kwetsbaar < .1 ? 'Bijna overal is een omweg: knip een buis door en alles blijft verbonden.' : m.kwetsbaar > .8 ? 'Er zijn geen omwegen over: één knip en er valt een stuk af.' : 'Op sommige plekken is er een omweg, op andere niet.') : 'De buizen zoeken nog naar een vorm.'; }
      if (licht) s += ` ${licht === 1 ? 'Eén vlok ligt' : licht + ' vlokken liggen'} onder een lamp. Daar komt hij nu niet.`;
      if (t.textContent !== s) t.textContent = s;
    }
    function teken(t) {
      const p = doek(c, B, B); if (!p) return;
      p.beginPath(); p.arc(M, M, 296, 0, 7); p.fillStyle = verf(p, glazuur('#b9d9cb', '60 100 85 / .3'), 1.4); p.fill(); p.lineWidth = 4; p.strokeStyle = '#7fae9b'; p.stroke(); // de rand van zeegroen glazuur
      p.beginPath(); p.arc(M, M, 280, 0, 7); p.fillStyle = verf(p, glazuur('#fbfaf5'), 1.6); p.fill(); p.lineWidth = 3; p.strokeStyle = '#fff'; p.stroke(); p.beginPath(); p.arc(M, M, 277, 3.3, 5.9); p.lineWidth = 5; p.strokeStyle = 'rgb(60 90 80 / .16)'; p.stroke();
      slijmnet(p, net, { t }); lampen.forEach(l => { const g = p.createRadialGradient(l[0], l[1], 6, l[0], l[1], LR); g.addColorStop(0, '#fff'); g.addColorStop(.75, '#cfe4ff'); g.addColorStop(1, '#a9cdfb'); p.beginPath(); p.arc(l[0], l[1], LR - 6, 0, 7); p.fillStyle = g; p.fill(); p.lineWidth = 3; p.strokeStyle = '#4f86c9'; p.setLineDash([7, 7]); p.stroke(); p.setLineDash([]); });
      vlokken.forEach(i => vlok(p, net.x[i], net.y[i], 15));
    }
    let beeld = 0;
    const start = loop(c, t => {
      beeld++; if (beeld % 5 === 0 || rustig) net.groei(.3);
      if (rustig) { for (let i = 0; i < 400 && net.nieuw.length; i++) net.groei(.3); for (let i = 0; i < 500; i++) net.stroom(); stil = 200; }
      else if (!net.nieuw.length && net.voer.length > 1) { const t0 = performance.now(); for (let i = 0; i < 3 && performance.now() - t0 < 7; i++) net.stroom(); stil++; }
      if (beeld % 2 === 0 || rustig) teken(rustig ? 0 : t); if (stil < 95 || beeld % 40 === 0 || rustig) tekst(); return !rustig;
    });
    c.addEventListener('click', e => klik(...punt(c, e, B, B)));
    keuzes($('schaal-stand'), [['voer', 'Leg een havervlok'], ['lamp', 'Zet een lamp neer']], stand, id => { stand = id; });
    $('schaal-weg').addEventListener('click', () => { maak(); tekst(); start(); });
    const strooi = () => { maak(); const r = S.gooi(zaad * 77), h = r() * 6; for (let i = 0; i < 7; i++) { const a = h + i * 2.4, d = 110 + 135 * r(); klikVoer(M + d * Math.cos(a), M + d * Math.sin(a)); } start(); };
    const klikVoer = (x, y) => { const i = net.naast(x, y); if (!vlokken.includes(i)) { vlokken.push(i); net.leg(i); } };
    $('schaal-strooi').addEventListener('click', strooi);
    maak(); [[150, 190], [455, 170], [430, 440], [190, 455]].forEach(q => klikVoer(...q)); tekst(); bij(() => { teken(0); start(); });
  })();

  /* ---- het doolhof ---- */
  (function () {
    const BEGIN = ['#################', '# #             #', '# # ########### #', '# # #   #       #', '# # ### # ### # #', '# #     # #     #', '# ##### # ### ###', '# #   # #   #   #', '# # # ### # ### #', '#   #       #   #', '#################'];
    const c = $('doolhof'), H = 11, B = 17, S0 = '1,1', E0 = '15,9'; let hok, net, los = false, kort = -1, teller = 0, g = 1, klaar = false;
    const maak = () => { net = S.hofnet(hok, { g, plafond: false, I0: 1, dt: .1, weg: .02, oud: 20, zaad: 5 }); net.vul(0); net.voer = [net.nr[S0], net.nr[E0]]; kort = S.stappen(net, ...net.voer); net.voer = kort < 0 ? [net.nr[S0]] : net.voer; teller = 0; klaar = false; };
    const terug = () => { hok = BEGIN.map(r => [...r].map(q => q === ' ')); los = false; maak(); zeg(); start(); };
    function zeg() {
      const t = $('doolhof-tekst'); let s;
      if (kort < 0) s = 'Er is geen weg meer van vlok naar vlok. De slijmzwam zit in twee stukken. Haal ergens een muur weg.';
      else if (!los) s = `Hij vult het hele doolhof. De kortste weg is ${kort} hokjes lang. Welke denk jij dat het wordt?`;
      else { const l = net.lijst().length; if (!klaar) s = `Hij trekt zich terug uit de stille gangen. Nog ${l} hokjes buis.`; else s = l === kort ? `Eén buis over, ${l} hokjes lang. Korter kan niet.` : l < kort * 1.2 && S.stappen(net, ...net.voer) === l ? `Eén buis over van ${l} hokjes, maar er was een weg van ${kort}.` : `Er blijven ${l} hokjes buis over, meer dan de ${kort} van de kortste weg. Twee wegen zijn even lang, of bijna.`; }
      if (t.textContent !== s) t.textContent = s; $('doolhof-los').disabled = kort < 0 || los;
    }
    function teken(t) {
      const p = doek(c, B, H); if (!p) return; const gang = verf(p, glazuur('#fbfaf5'), B / c.clientWidth), muur = verf(p, lak(K.muur), B / c.clientWidth);
      for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { p.fillStyle = hok[y][x] ? gang : muur; p.fillRect(x - .01, y - .01, 1.02, 1.02); }
      for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) if (!hok[y][x]) { if (y + 1 < H && hok[y + 1][x]) { p.fillStyle = 'rgb(42 31 64 / .22)'; p.fillRect(x, y + 1, 1, .1); } if (y && hok[y - 1][x]) { p.fillStyle = 'rgb(255 255 255 / .35)'; p.fillRect(x, y, 1, .06); } }
      p.save(); p.translate(.5, .5); p.lineCap = 'round'; const { a, b, x, y, D, leeft } = net;
      p.strokeStyle = '#e0d6f0'; p.lineWidth = .74; p.beginPath(); for (let e = 0; e < net.m; e++) { p.moveTo(x[a[e]], y[a[e]]); p.lineTo(x[b[e]], y[b[e]]); } p.stroke();
      const br = e => (los ? .2 + .5 * Math.min(1, Math.pow(D[e], .5)) : .74) * (1 + .06 * Math.sin(t / 260 + x[a[e]] + y[a[e]])); [['#9a6400', .1], [verf(p, kunst.goud(), B / c.clientWidth), 0]].forEach(([kl, extra]) => { p.strokeStyle = kl; for (let e = 0; e < net.m; e++) if (leeft[e]) { p.lineWidth = br(e) + extra; p.beginPath(); p.moveTo(x[a[e]], y[a[e]]); p.lineTo(x[b[e]], y[b[e]]); p.stroke(); } });
      [S0, E0].forEach(q => { const [u, v] = q.split(',').map(Number); vlok(p, u, v, .42); }); p.restore();
    }
    const start = loop(c, t => { if (los && !klaar) { for (let i = 0; i < (rustig ? 1500 : 2); i++) { net.stroom(); teller++; } const l = net.lijst().length; if (teller > 260 && (l === kort || teller > 1300)) klaar = true; zeg(); } teken(rustig ? 0 : t); return !rustig || (los && !klaar); });
    c.addEventListener('click', e => { const [x, y] = punt(c, e, B, H).map(Math.floor); if (x < 1 || y < 1 || x > B - 2 || y > H - 2 || [S0, E0].includes(x + ',' + y)) return; hok[y][x] = !hok[y][x]; const door = los; maak(); los = door && kort >= 0; zeg(); start(); });
    $('doolhof-los').addEventListener('click', () => { los = true; zeg(); start(); }); $('doolhof-weg').addEventListener('click', terug); terug(); bij(() => teken(0));
  })();

  /* ---- Tokio ---- */
  (function () {
    const ST = window.Steden, B = 700, px = ([lo, la]) => [(lo - 138.4) / 2.6 * B, (36.95 - la) / 2.1 * B], kust = ST.KUST.map(px), namen = Object.keys(ST.ST), st = namen.map(s => px(ST.ST[s]));
    const land = (x, y) => { let z = false; for (let i = 0, j = kust.length - 1; i < kust.length; j = i++) { const [a, b] = kust[i], [q, d] = kust[j]; if ((b > y) !== (d > y) && x < (q - a) * (y - b) / (d - b) + a) z = !z; } return z; };
    const c = $('tokio'), svg = $('tokio-svg'); let stand = 'slijm', net, idx, ijk, m = null, stap = 0, vast = null;
    const alle = st.map((_, i) => i), recht = []; alle.forEach(i => alle.forEach(j => { if (j > i) recht.push([i, j, Math.hypot(st[i][0] - st[j][0], st[i][1] - st[j][1])]); }));
    const ijkJij = S.ijkpunt(st.length, recht, alle), sl = (a, b) => a < b ? a + '-' + b : b + '-' + a; let jij = new Set(ijkJij.boom.map(r => sl(r[0], r[1]))), eigen = false;
    const lijnen = () => [...jij].map(q => { const [a, b] = q.split('-').map(Number); return [a, b, Math.hypot(st[a][0] - st[b][0], st[a][1] - st[b][1])]; });
    const I0 = () => Math.pow(2, (w('tokio-royaal') - 40) / 25) * 2;
    function maak() { const [k, e] = S.rooster(B, B, 24, (x, y) => x > 8 && y > 8 && x < B - 4 && land(x, y), 7); idx = st.map(([x, y]) => { let b = 0, d = Infinity; k.forEach((q, i) => { const z = Math.hypot(q[0] - x, q[1] - y); if (z < d) { d = z; b = i; } }); k[b] = [x, y]; return b; }); net = new S.Net(k, e, { g: 1.8, I0: I0(), dt: .025, weg: .003, zaad: 1 + Math.floor(Math.random() * 1e6) }); net.vul(); net.voer = idx; ijk = ijk || S.ijkpunt(net.n, net.lijst(), idx); stap = 0; m = null; }
    const pct = v => nl(v * 100) + '%';
    let mj = S.maten(st.length, lijnen(), alle, ijkJij);
    function tabel() {
      const v = (o, k) => !o ? '…' : k === 'kwetsbaar' ? (o.kwetsbaar === null ? 'los' : pct(o.kwetsbaar)) : o[k] === Infinity ? 'los' : nl(o[k], 2), s = stand === 'slijm';
      $('tokio-stand').innerHTML = `<thead><tr><th scope="col"></th><th scope="col"${s ? ' class="nu"' : ''}>Model</th><th scope="col"${s ? '' : ' class="nu"'}>Jij</th><th scope="col">Echte slijmzwam</th><th scope="col">Echt spoor</th></tr></thead><tbody>` + [['lengte', 'Lengte', '1,75', '1,8'], ['afstand', 'Reisafstand', '0,85', '0,85'], ['kwetsbaar', 'Kwetsbaar', '14%', '4%']].map(([k, n, e, r]) => `<tr><th scope="row">${n}</th><td${s ? ' class="nu"' : ''}>${v(m, k)}</td><td${s ? '' : ' class="nu"'}>${v(mj, k)}</td><td>${e}</td><td>${r}</td></tr>`).join('') + '</tbody>';
    }
    function zeg() {
      let s; if (stand === 'slijm') s = stap < 500 ? 'De slijmzwam bedekt eerst het hele land. Buizen waar weinig doorheen stroomt, worden nu dunner en verdwijnen.' : 'De hoofdlijnen staan. Verzet de schuif en hij begint opnieuw. Hoe meer hij rondpompt, hoe meer omwegen er overblijven.';
      else if (vast !== null) s = `${namen[vast]} gekozen. Tik nu een tweede stad aan.`;
      else if (mj.kwetsbaar === null) s = 'Nog niet alle steden zijn verbonden.';
      else if (!eigen) s = 'Dit is het kortste net dat alle steden verbindt. Goedkoop, maar bij elke breuk raakt minstens één stad los van de rest. Tik twee steden aan om er een lijn bij te leggen, of om een lijn weg te halen.';
      else s = mj.kwetsbaar <= .14 && mj.lengte <= 1.75 && mj.afstand <= .85 ? 'Je haalt op alle drie de punten minstens de gemeten slijmzwam.' : mj.kwetsbaar > .14 ? `Bij ${pct(mj.kwetsbaar)} van de breuken valt er nog een stad af. Maak ergens een rondje.` : mj.lengte > 1.75 ? 'Stevig, maar duur. Welke lijn kun je missen?' : 'Zuinig en stevig. De reizen zijn nog wat langer dan bij de echte slijmzwam.';
      if ($('tokio-tekst').textContent !== s) $('tokio-tekst').textContent = s;
    }
    function teken(t) {
      const p = doek(c, B, B); if (!p) return; p.fillStyle = verf(p, glazuur(K.zee, '60 110 140 / .22'), B / c.clientWidth); p.fillRect(0, 0, B, B); p.beginPath(); kust.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](...q)); p.closePath(); p.fillStyle = verf(p, glazuur('#fbfaf5'), B / c.clientWidth); p.fill(); p.lineWidth = 3; p.strokeStyle = '#8fbcd3'; p.stroke();
      if (stand === 'slijm') slijmnet(p, net, { dik: 12, t, spoor: false }); else { p.lineCap = 'round'; [['#17408f', 9], [K.jij, 6]].forEach(([kl, d]) => { p.strokeStyle = kl; p.lineWidth = d; p.beginPath(); lijnen().forEach(([a, b]) => { p.moveTo(...st[a]); p.lineTo(...st[b]); }); p.stroke(); }); }
      st.forEach((q, i) => vlok(p, ...q, i ? 10 : 17));
    }
    function labels() {
      const b = svg.clientWidth; if (!b) return; const s = B / b, f = 14.5 * s, toon = b < 480 ? ['Tokio', 'Yokohama', 'Kofu', 'Nikko', 'Mito', 'Choshi', 'Tateyama'] : ['Tokio', 'Yokohama', 'Kofu', 'Nikko', 'Mito', 'Choshi', 'Tateyama', 'Takasaki', 'Narita', 'Utsunomiya', 'Hitachi']; svg.setAttribute('viewBox', `0 0 ${B} ${B}`); const jm = stand === 'jij';
      svg.style.pointerEvents = jm ? 'auto' : 'none';
      svg.innerHTML = namen.map((n, i) => { const [x, y] = st[i], links = x > 560; return (toon.includes(n) ? woord(x + (links ? -20 : 20), y - 10, n, f, `${links ? 'text-anchor="end"' : ''} class="vet" ${omrand}`) : '') + (jm ? `<g data-stad="${i}" role="button" tabindex="0" aria-label="${n}">` + rond(x, y, Math.max(20, 15 * s), 'transparent') + (vast === i ? rond(x, y, i ? 17 : 23, 'none', 5, K.jij) : '') + '</g>' : ''); }).join('');
    }
    let beeld = 0;
    const start = loop(c, t => {
      if (stand !== 'slijm') { teken(0); return false; } beeld++; const t0 = performance.now();
      if (stap < 2400) for (let i = 0; i < (rustig ? 1500 : 6) && (rustig || performance.now() - t0 < 9); i++) { net.stroom(); stap++; }
      if (beeld % 2 === 0 || rustig) teken(rustig ? 0 : t);
      if ((stap < 2400 && beeld % 30 === 0) || rustig) { const q = S.maten(net.n, net.lijst(), idx, ijk); if (q.kwetsbaar !== null) m = q; tabel(); zeg(); } return !rustig;
    });
    const zetTok = keuzes($('tokio-wie'), [['slijm', 'Slijmzwam in het model'], ['jij', 'Leg het zelf aan']], stand, id => { stand = id; vast = null; $('tokio-slijmknop').hidden = id !== 'slijm'; $('tokio-jijknop').hidden = id !== 'jij'; labels(); tabel(); zeg(); start(); });
    const kies = i => { if (vast === null) vast = i; else if (vast === i) vast = null; else { const q = sl(vast, i); jij.has(q) ? jij.delete(q) : jij.add(q); vast = null; eigen = true; mj = S.maten(st.length, lijnen(), alle, ijkJij); } labels(); tabel(); zeg(); start(); };
    svg.addEventListener('click', e => { const q = e.target.closest('[data-stad]'); if (q) kies(+q.dataset.stad); });
    svg.addEventListener('keydown', e => { const q = e.target.closest('[data-stad]'); if (q && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const i = +q.dataset.stad; kies(i); svg.querySelector(`[data-stad="${i}"]`).focus(); } });
    const zuinig = () => { const v = w('tokio-royaal'); $('o-tokio-royaal').textContent = v < 25 ? 'zuinig' : v < 60 ? 'gemiddeld' : 'royaal'; };
    $('tokio-royaal').addEventListener('input', () => { zuinig(); maak(); tabel(); zeg(); start(); }); $('tokio-weer').addEventListener('click', () => { maak(); tabel(); zeg(); start(); });
    $('tokio-boom').addEventListener('click', () => { jij = new Set(ijkJij.boom.map(r => sl(r[0], r[1]))); eigen = false; vast = null; mj = S.maten(st.length, lijnen(), alle, ijkJij); labels(); tabel(); zeg(); start(); });
    zuinig(); maak(); tabel(); zeg(); bij(() => { labels(); teken(0); });
  })();
})();
