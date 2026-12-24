/* De verdieping onder het verhaal: blokken die dicht staan tot je ze opent. Elk proefje rekent met model.js.
   Zolang er in het verhaal nog geen twee commits zijn, gebruiken de blokken een voorbeeld. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), M = window.Model;
  const el = (naam, tekst, klas) => { const e = document.createElement(naam); if (tekst !== undefined) e.textContent = tekst; if (klas) e.className = klas; return e; };
  const getal = (x, n = 0) => x.toLocaleString('nl-NL', { maximumFractionDigits: n });
  const INKT = '#2b3010', JIJ = '#4f8a10', ANNA = '#e2561f', GEEL = '#ffd23f';

  /* ---- open en dicht ---- */
  const diep = [...document.querySelectorAll('details.diep')], alles = $('alles-open');
  const bij = () => { const open = diep.every(d => d.open); alles.setAttribute('aria-pressed', open); alles.textContent = open ? 'Klap alle verdieping dicht' : 'Klap alle verdieping open'; };
  diep.forEach(d => d.addEventListener('toggle', bij));
  alles.addEventListener('click', () => { const open = !diep.every(d => d.open); diep.forEach(d => { d.open = open; }); });
  // een link naar een blok opent het ook
  const opent = hash => { const d = hash.length > 1 && $(hash.slice(1)); if (d && d.matches('details.diep')) { d.open = true; return d; } };
  $('naar-diep').addEventListener('click', e => { const d = opent(e.currentTarget.hash); if (!d) return; e.preventDefault(); d.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); d.querySelector('summary').focus({ preventScroll: true }); });
  opent(location.hash);

  /* ---- de commits waar de eerste twee blokken mee werken ---- */
  const T0 = 1797868800, regels = (...r) => ['# Appeltaart: vulling en temperatuur', ...r].join('\n') + '\n';
  const VOORBEELD = [
    [regels('Proef 1: 3 appels. Te droog.', 'Oven: 180 graden'), 'Verslag met één proef', 'jij', []],
    [regels('Proef 1: 3 appels. Te droog.', 'Proef 2: 5 appels. Bijna goed.', 'Oven: 180 graden'), 'Proef 2 toegevoegd', 'jij', [0]],
    [regels('Proef 1: 3 appels. Te droog.', 'Proef 2: 5 appels. Bijna goed.', 'Oven: 240 graden'), 'Proef op 240 graden', 'jij', [1]],
    [regels('Proef 1: 3 appels. Te droog.', 'Proef 2: 5 appels. Bijna goed.', 'Oven: 180 graden'), 'Terug naar 180 graden', 'jij', [2]]
  ].map(([tekst, bericht, van, ouders], i) => ({ tekst, bericht, van, ouders, tijd: T0 + i * 3600 }));
  let V = VOORBEELD, eigen = false, gekozen = 0, breuk = null;

  function knoppen(vak, namen, nu, doe) {
    vak.replaceChildren(...namen.map((n, i) => { const b = el('button', n); b.type = 'button'; b.setAttribute('aria-pressed', String(i === nu)); b.addEventListener('click', () => { doe(i); vak.children[i]?.focus({ preventScroll: true }); }); return b; }));
  }

  /* ---- de opbouw van een commit ---- */
  // cijfers die anders zijn dan in het oude nummer krijgen een markering
  function nummer(nieuw, oud) { const c = el('code', undefined, 'nr'); for (let i = 0; i < nieuw.length; i++) c.append(nieuw[i] === oud[i] ? nieuw[i] : el('mark', nieuw[i])); return c; }
  function kiesObject(i) { gekozen = i; $('ob-tekst').value = V[i].tekst; tekenKeuze(); tekenObject(); }
  const tekenKeuze = () => knoppen($('ob-kies'), V.map((v, i) => String(i + 1)), gekozen, kiesObject);
  function tekenObject() {
    const oud = M.geschiedenis(V)[gekozen], anders = V.map((v, i) => i === gekozen ? { ...v, tekst: $('ob-tekst').value } : v), nu = M.geschiedenis(anders)[gekozen], v = anders[gekozen];
    const doos = (klas, soort, nr, nrOud, inhoud) => { const d = el('div', undefined, 'object ' + klas); d.append(el('h4', soort), nummer(nr, nrOud), inhoud); return d; };
    const pre = t => el('pre', t), c = el('pre');
    // in de commit het nummer van de tree laten opvallen, want dat is de verwijzing
    c.append('tree ', el('b', nu.tree), nu.inhoud.slice(5 + 40));
    const t = el('pre'); t.append('100644 blob ', el('b', nu.blob), ' verslag.md');
    $('ob-uit').replaceChildren(doos('commit', 'commit', nu.commit, oud.commit, c), doos('tree', 'tree', nu.tree, oud.tree, t), doos('blob', 'blob', nu.blob, oud.blob, pre(v.tekst)));
    const bits = M.bitsAnders(nu.blob, oud.blob), zelfde = M.geschiedenis(V).findIndex((h, i) => i !== gekozen && h.blob === nu.blob);
    $('ob-zin').textContent = bits ? `Van de 160 bits in het nummer van de blob zijn er ${bits} anders. De tree en de commit krijgen daardoor ook een nieuw nummer.`
      : zelfde >= 0 ? `Het verslag in commit ${zelfde + 1} is letter voor letter gelijk en heeft dus hetzelfde blobnummer. Git bewaart de inhoud één keer.` : 'De commit wijst naar de tree, de tree naar de blob. Pas de tekst aan om te zien wat er met de nummers gebeurt.';
  }
  $('ob-tekst').addEventListener('input', tekenObject);

  /* ---- de keten ---- */
  function tekenKeten() {
    const oud = M.geschiedenis(V), nieuw = breuk === null ? oud : M.geschiedenis(V.map((v, i) => i === breuk ? { ...v, bericht: v.bericht + '.' } : v)), raak = oud.filter((h, i) => h.commit !== nieuw[i].commit).length;
    $('kt-lijst').replaceChildren(...V.map((v, i) => {
      const li = el('li', undefined, oud[i].commit !== nieuw[i].commit ? 'raak' : ''), b = el('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(breuk === i));
      const nrs = el('span', undefined, 'nrs'); nrs.append(oud[i].commit === nieuw[i].commit ? el('code', oud[i].commit.slice(0, 7)) : el('del', oud[i].commit.slice(0, 7)));
      if (oud[i].commit !== nieuw[i].commit) nrs.append(' ', el('code', nieuw[i].commit.slice(0, 7)));
      b.append(el('b', i + 1), el('span', v.bericht + (breuk === i ? '.' : '')), nrs);
      b.addEventListener('click', () => { breuk = breuk === i ? null : i; tekenKeten(); $('kt-lijst').children[i].firstChild.focus({ preventScroll: true }); });
      li.append(b); return li;
    }));
    const blobs = new Set(oud.map(h => h.blob)).size;
    $('kt-zin').textContent = breuk === null ? `${V.length} commits, met samen ${blobs} verschillende ${blobs === 1 ? 'inhoud' : 'inhouden'} van het verslag.`
      : `Eén punt achter het bericht van commit ${breuk + 1}, en ${raak === 1 ? 'alleen die commit krijgt' : raak + ' commits krijgen'} een ander nummer. ${raak < V.length - breuk ? 'Een commit op een andere lijn blijft gelijk.' : breuk ? 'Alles ervoor blijft gelijk.' : ''}`;
  }
  addEventListener('verslag', e => {
    const was = eigen; eigen = e.detail.length > 1; const nieuw = eigen ? e.detail : VOORBEELD;
    if (JSON.stringify(nieuw) === JSON.stringify(V) && was === eigen) return;
    V = nieuw; breuk = null; bron(); kiesObject(V.length - 1); tekenKeten();
  });
  const bron = () => { $('ob-bron').textContent = eigen ? 'Dit zijn jouw commits uit het verhaal. Kies er een.' : 'Een voorbeeld. Zodra je in het verhaal twee commits hebt, staan hier die van jou.'; };

  /* ---- kans op een dubbel nummer ---- */
  const tien = l => '10' + [...String(Math.round(l))].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
  function tekenKans() {
    const n = Math.max(2, Math.round(10 ** $('kn').value)), k = +$('kk').value, p = M.botskans(n, k), half = M.halfBij(k);
    const groot = x => x < 1e6 ? getal(+x.toPrecision(3)) : x < 1e15 ? getal(+(x / 10 ** (3 * Math.floor(Math.log10(x) / 3))).toPrecision(3), 1) + ' ' + ['', '', 'miljoen', 'miljard', 'biljoen'][Math.floor(Math.log10(x) / 3)] : tien(Math.log10(x));
    $('kn-uit').textContent = groot(n); $('kk-uit').textContent = `${k} cijfers`;
    const X = l => 62 + (l - 1) / 11 * 480, Y = q => 160 - q * 136;
    let o = [0, 0.5, 1].map(q => `<path d="M62 ${Y(q)}H542" stroke="#c9d3b0" stroke-width="2"/><text x="54" y="${Y(q) + 5}" text-anchor="end">${q * 100}%</text>`).join('') + [2, 4, 6, 8, 10, 12].map(l => `<text x="${X(l)}" y="186" text-anchor="middle">10<tspan dy="-6" font-size="11">${l}</tspan></text>`).join('');
    o += `<path d="M${reeksPunten(111, i => { const l = 1 + i / 10; return `${X(l).toFixed(1)} ${Y(M.botskans(10 ** l, k)).toFixed(1)}`; })}" fill="none" stroke="${JIJ}" stroke-width="5" stroke-linejoin="round"/>`;
    $('kans-plaat').innerHTML = o + `<circle cx="${X(Math.log10(n)).toFixed(1)}" cy="${Y(p).toFixed(1)}" r="9" fill="${GEEL}" stroke="${INKT}" stroke-width="3"/>`;
    const kans = p >= 0.995 ? 'vrijwel 100%' : p >= 1e-4 ? getal(p * 100, p < 0.01 ? 2 : 0) + '%' : p > 0 ? `ongeveer 1 op ${tien(-Math.log10(p))}` : 'te klein om hier te berekenen';
    $('kans-zin').textContent = `De kans op ergens een dubbel nummer is ${kans}. Bij ${k} cijfers is hij de helft vanaf ongeveer ${groot(half)} objecten.${k === 7 && n > 1200 && n < 1450 ? ' De repository van deze site telt er ongeveer 1.300.' : ''}`;
  }
  const reeksPunten = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('L');
  $('kn').addEventListener('input', tekenKans); $('kk').addEventListener('input', tekenKans);

  /* ---- het raster van Myers ---- */
  function tekenDiff(nieuw) {
    const a = [...$('df-a').value], b = [...$('df-b').value], { golven, stappen, D, L } = M.diff(a, b), schuif = $('df-d');
    schuif.max = Math.max(D, 1); schuif.disabled = !D; if (nieuw) schuif.value = D;
    const d = Math.min(+schuif.value, D), N = a.length, H = b.length, s = Math.min(46, 500 / Math.max(N, 1), 420 / Math.max(H, 1)), x0 = 44, y0 = 40, X = i => x0 + i * s, Y = j => y0 + j * s;
    const svg = $('df-plaat'), breed = Math.max(X(N) + 24, 240), hoog = Y(H) + 24;
    svg.setAttribute('viewBox', `0 0 ${breed} ${hoog}`); svg.style.maxWidth = breed * 1.25 + 'px';
    let o = '';
    for (let i = 0; i <= N; i++) o += `<path d="M${X(i)} ${Y(0)}V${Y(H)}" stroke="#c9d3b0" stroke-width="2"/>`;
    for (let j = 0; j <= H; j++) o += `<path d="M${X(0)} ${Y(j)}H${X(N)}" stroke="#c9d3b0" stroke-width="2"/>`;
    a.forEach((c, i) => b.forEach((e, j) => { if (c === e) o += `<path d="M${X(i)} ${Y(j)}L${X(i + 1)} ${Y(j + 1)}" stroke="#9bbf5a" stroke-width="3"/>`; }));
    a.forEach((c, i) => { o += `<text class="code" x="${X(i + 0.5)}" y="28" text-anchor="middle"></text>`; }); b.forEach((c, j) => { o += `<text class="code" x="24" y="${Y(j + 0.5) + 6}" text-anchor="middle"></text>`; });
    if (d === D) o += `<path d="M${[[0, 0], ...stappen.map(([soort, , x, y]) => [x + (soort !== '+'), y + (soort !== '-')])].map(([x, y]) => `${X(x)} ${Y(y)}`).join('L')}" fill="none" stroke="${INKT}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
    // de verste punten per diagonaal: hoe later gevonden, hoe donkerder
    for (let g = 0; g <= d; g++) for (const k in golven[g]) { const x = golven[g][k], y = x - k; if (x >= 0 && y >= 0 && x <= N && y <= H) o += `<circle cx="${X(x)}" cy="${Y(y)}" r="${g === d ? 9 : 6}" fill="${g === d ? GEEL : '#fff'}" stroke="${INKT}" stroke-width="2.5"/>`; }
    svg.innerHTML = o; [...svg.querySelectorAll('.code')].forEach((t, i) => { t.textContent = [...a, ...b][i]; });
    $('df-uit').textContent = `${d} ${d === 1 ? 'stap' : 'stappen'}`;
    $('df-stappen').replaceChildren(...(d === D ? stappen.map(([soort, c]) => el('span', (soort === '=' ? '' : soort === '+' ? '+' : '−') + c, soort === '+' ? 'erbij' : soort === '-' ? 'eraf' : '')) : []));
    $('df-zin').textContent = d < D ? `Met ${d} ${d === 1 ? 'wijziging' : 'wijzigingen'} is de hoek rechtsonder nog niet bereikbaar. De gele punten zijn het verst dat je komt.`
      : D ? `N = ${N}, M = ${H} en L = ${L}, dus D = ${N} + ${H} − 2 · ${L} = ${D}. Korter kan niet.` : 'De versies zijn gelijk: D = 0.';
  }
  $('df-a').addEventListener('input', () => tekenDiff(true)); $('df-b').addEventListener('input', () => tekenDiff(true)); $('df-d').addEventListener('input', () => tekenDiff());

  /* ---- samenvoegen met een basis ---- */
  const NUL = { appels: 5, oven: 180, tekst: false }, mg = { jij: { ...NUL, tekst: true }, anna: { ...NUL, oven: 200 } };
  const alsTekst = d => [`Appels: ${d.appels} stuks`, 'Suiker: 200 gram', `Oven: ${d.oven} graden`, 'Duur: 45 minuten', d.tekst ? `Conclusie: ${d.appels} appels op ${d.oven} graden voldoet.` : 'Conclusie: volgt nog.'];
  for (const [wie, naam] of [['jij', 'Jij'], ['anna', 'Anna']]) {
    const vak = el('fieldset'), kies = (k, label, waarden, eenheid) => { const l = el('label', label), s = el('select'); s.id = `mg-${wie}-${k}`; l.htmlFor = s.id; for (const w of waarden) { const o = el('option', w + eenheid); o.value = w; s.append(o); } s.value = mg[wie][k]; s.addEventListener('change', () => { mg[wie][k] = +s.value; tekenMerge(); }); vak.append(l, s); };
    vak.append(el('legend', naam)); kies('appels', 'Appels', [4, 5, 6], ' stuks'); kies('oven', 'Oven', [170, 180, 200], ' graden');
    const l = el('label', undefined, 'vink'), c = el('input'); c.type = 'checkbox'; c.id = `mg-${wie}-tekst`; c.checked = mg[wie].tekst; c.addEventListener('change', () => { mg[wie].tekst = c.checked; tekenMerge(); }); l.append(c, 'Schrijf de conclusie'); vak.append(l); $('mg-in').append(vak);
  }
  function tekenMerge() {
    const b = alsTekst(NUL), j = alsTekst(mg.jij), a = alsTekst(mg.anna), m = M.drieweg(b, j, a), conflicten = m.filter(x => x === null).length, zonder = j.filter((r, i) => r !== a[i]).length;
    $('mg-tabel').tBodies[0].replaceChildren(...b.map((r, i) => { const tr = el('tr'); tr.append(el('td', r), el('td', j[i], j[i] !== r ? 'jij' : ''), el('td', a[i], a[i] !== r ? 'anna' : ''), el('td', m[i] ?? 'conflict', m[i] === null ? 'fout' : m[i] === r ? '' : m[i] === j[i] ? 'jij' : 'anna')); return tr; }));
    const cijfers = t => t?.match(/\d+/g) || [], [ap, , ov, , con] = m, zegt = cijfers(con), scheef = !conflicten && zegt.length === 2 && (zegt[0] !== cijfers(ap)[0] || zegt[1] !== cijfers(ov)[0]);
    const zonderBasis = zonder ? ` Zonder basis had je bij ${zonder} ${zonder === 1 ? 'regel' : 'regels'} zelf moeten kiezen.` : '';
    $('mg-zin').textContent = conflicten ? `${conflicten === 1 ? 'Eén regel is' : conflicten + ' regels zijn'} door jullie allebei verschillend gewijzigd. Git vraagt om een beslissing.${zonderBasis}`
      : scheef ? `Geen conflict, maar het verslag spreekt zichzelf tegen: de conclusie noemt ${zegt[0]} appels en ${zegt[1]} graden, het recept ${cijfers(ap)[0]} appels en ${cijfers(ov)[0]} graden. Git meldt dat niet.`
        : zonder ? `Geen conflict, en het resultaat klopt.${zonderBasis}` : 'Jullie versies zijn gelijk. Er valt niets samen te voegen.';
  }

  /* ---- push ---- */
  // A en B zijn gedeeld, C is van jou, D en E zijn van Anna, F voegt C en D samen
  const OUDERS = { A: [], B: ['A'], C: ['B'], D: ['B'], E: ['D'], F: ['C', 'D'] }, PLEK = { A: [50, 120], B: [150, 120], C: [265, 65], D: [265, 175], E: [390, 175], F: [390, 65] }, NAMEN = Object.keys(OUDERS);
  let sNu = 'D', nNu = 'C';
  function tekenPush() {
    knoppen($('ps-s'), NAMEN, NAMEN.indexOf(sNu), i => { sNu = NAMEN[i]; tekenPush(); }); knoppen($('ps-n'), NAMEN, NAMEN.indexOf(nNu), i => { nNu = NAMEN[i]; tekenPush(); });
    const Rs = M.bereik(OUDERS, sNu), Rn = M.bereik(OUDERS, nNu), kwijt = [...Rs].filter(c => !Rn.has(c)).sort(), nieuw = [...Rn].filter(c => !Rs.has(c)).sort(), mag = Rn.has(sNu);
    let o = `<defs><marker id="pijl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${INKT}"/></marker></defs>`;
    for (const c of NAMEN) for (const p of OUDERS[c]) { const [x, y] = PLEK[c], [u, v] = PLEK[p], l = Math.hypot(u - x, v - y), k = 27 / l; o += `<path d="M${x + (u - x) * k} ${y + (v - y) * k}L${u - (u - x) * k} ${v - (v - y) * k}" stroke="${INKT}" stroke-width="3" marker-end="url(#pijl)"/>`; }
    for (const c of NAMEN) { const [x, y] = PLEK[c], uit = kwijt.includes(c); o += `<circle cx="${x}" cy="${y}" r="22" fill="${uit ? '#ffc9b5' : Rn.has(c) ? '#cfe99b' : '#fff'}" stroke="${uit ? ANNA : INKT}" stroke-width="4"${uit ? ' stroke-dasharray="7 5"' : ''}/><text x="${x}" y="${y + 6}" text-anchor="middle" font-weight="700">${c}</text>`; }
    // een vlag boven of onder de commit; staan ze allebei op dezelfde, dan een van elk
    const vlag = (c, t, kleur, onder) => { const [x, y] = PLEK[c], v = y + (onder ? 28 : -54); return `<rect x="${x - 40}" y="${v}" width="80" height="26" rx="8" fill="${kleur}" stroke="${INKT}" stroke-width="2.5"/><text x="${x}" y="${v + 19}" text-anchor="middle">${t}</text>`; };
    const laag = c => PLEK[c][1] > 150, samen = sNu === nNu;
    $('ps-plaat').innerHTML = o + vlag(sNu, 'GitHub', '#cfc4f7', samen || laag(sNu)) + vlag(nNu, 'jij', GEEL, !samen && laag(nNu));
    const lijst = l => l.length === 1 ? `commit ${l[0]}` : `de commits ${l.slice(0, -1).join(', ')} en ${l.at(-1)}`;
    $('ps-zin').textContent = sNu === nNu ? 'Beide wijzen naar dezelfde commit. Er is niets te versturen.' : mag ? `Toegestaan. ${sNu} is bereikbaar vanaf ${nNu}. GitHub ontvangt ${lijst(nieuw)}.`
      : `Geweigerd. ${sNu} is niet bereikbaar vanaf ${nNu}. Afdwingen zou ${lijst(kwijt)} uit de branch halen.${kwijt.length && !nieuw.length ? ' Jij loopt alleen achter: ophalen is genoeg.' : ' Haal eerst op en voeg samen.'}`;
  }

  bron(); kiesObject(V.length - 1); tekenKeten(); tekenKans(); tekenDiff(true); tekenMerge(); tekenPush(); bij();
})();
