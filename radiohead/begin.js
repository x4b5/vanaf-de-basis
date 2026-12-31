/* Kop, podium, het akkoord van Creep en de drie gitaren van The Bends */
(function () {
  'use strict';
  const { $, K, T, f1, vak, rond, pad, tekst, maat, keuze, schakelaars, teken, band } = Teken, { TIJDEN, AK, n, slag, stap, SP } = Stukken;

  // ---- kop: hetzelfde motief door de jaren heen
  let jaar = '1993', b; const lanes = Object.fromEntries(Object.entries(TIJDEN).map(([k, t]) => [k, t.maak()]));
  const tekenKop = teken(() => { const t = TIJDEN[jaar]; b = band($('p-kop'), { len: t.len, lanes: lanes[jaar], strepen: t.streep, hoog: 36 }); $('kop-tekst').textContent = t.tekst; });
  const kop = Klank.knop($('hoor-kop'), () => ({ bpm: TIJDEN[jaar].bpm, len: TIJDEN[jaar].len, ev: lanes[jaar].flatMap(l => l.ev) }), t => b.zet(t));
  keuze($('kop-jaar'), Object.fromEntries(Object.entries(TIJDEN).map(([k, t]) => [k + ' ', t.naam])), k => { const speelt = kop.klinkt(); if (speelt) Klank.stop(); jaar = k.trim(); tekenKop(); if (speelt) kop.begin(); }, '1993 ');

  // ---- podium: alleen de instrumenten, elke muzikant een kleur
  const O = 2.4, hals = (x, y, kl, bas) => `<g transform="translate(${x} ${y}) rotate(24)">` + vak(-4.5, bas ? -112 : -92, 9, bas ? 90 : 70, '#e9cfa8', 1, O) + vak(-7, bas ? -132 : -110, 14, 22, kl, 3, O) + pad('M-22 -26Q-8 -14 0 -26Q10 -14 22 -30Q30 -12 20 2Q34 26 14 38Q0 46 -16 38Q-34 26 -20 2Q-32 -12 -22 -26Z', kl, O) + vak(-9, 0, 18, 6, T, 1) + vak(-9, 14, 18, 6, T, 1) + pad(`M-2 28V${bas ? -120 : -100}M2 28V${bas ? -120 : -100}`, 'none', 1) + '</g>';
  const amp = (x, y, h = 78) => vak(x - 36, y - h, 72, h, '#e8eff2', 4, 1.6, '#8fa3b0') + rond(x, y - h / 2 + 7, h * 0.3, '#d3dfe4', 1.6, '#8fa3b0') + vak(x - 30, y - h + 5, 60, 8, '#d3dfe4', 2);
  const mic = (x, y, kl) => pad(`M${x} ${y}V${y - 104}M${x - 18} ${y}h36`, 'none', 3.5) + pad(`M${x} ${y - 104}l14 -9`, 'none', 3.5) + rond(x + 17, y - 115, 8, kl, O);
  const drums = (x, y, kl) => pad(`M${x - 84} ${y}V${y - 96}M${x + 84} ${y}V${y - 104}`, 'none', 2.5) + `<ellipse cx="${x - 84}" cy="${y - 98}" rx="34" ry="6" fill="#ffe9a8" stroke="${T}" stroke-width="2"/><ellipse cx="${x + 84}" cy="${y - 106}" rx="36" ry="6" fill="#ffe9a8" stroke="${T}" stroke-width="2"/>` + vak(x - 46, y - 92, 40, 28, kl, 4, O) + vak(x + 6, y - 92, 40, 28, kl, 4, O) + vak(x - 80, y - 56, 44, 20, kl, 4, O) + pad(`M${x - 58} ${y - 36}V${y}`, 'none', 2.5) + rond(x, y - 38, 38, '#fff', O) + rond(x, y - 38, 38, 'none', 7, kl) + rond(x, y - 38, 41, 'none', 2) + vak(x + 44, y - 50, 44, 48, kl, 4, O);
  const piano = (x, y, kl) => vak(x - 52, y - 86, 104, 86, kl, 4, O) + vak(x - 58, y - 50, 116, 14, '#fff', 2, O) + Array.from({ length: 12 }, (_, i) => pad(`M${x - 49 + i * 9} ${y - 49}v12`, 'none', 1.2)).join('') + vak(x - 40, y - 78, 80, 18, '#fff', 2, 1.4);
  const toetsen = (x, y, kl) => pad(`M${x - 40} ${y - 42}L${x + 34} ${y}M${x + 40} ${y - 42}L${x - 34} ${y}`, 'none', 3.5) + vak(x - 60, y - 62, 120, 22, kl, 3, O) + vak(x - 52, y - 52, 104, 10, '#fff', 1, 1.4) + Array.from({ length: 11 }, (_, i) => pad(`M${x - 43 + i * 8.7} ${y - 51}v8`, 'none', 1.1)).join('');
  const ondes = (x, y, kl) => toetsen(x, y, kl) + pad(`M${x - 54} ${y - 66}H${x + 54}`, 'none', 2, '#d3203a') + rond(x + 14, y - 67, 5, '#fff', 2.5, '#d3203a');
  const pedalen = (x, y, kl) => [0, 1, 2, 3].map(i => vak(x + i * 20, y - 11, 16, 11, i % 2 ? '#fff' : kl, 2, 1.8) + rond(x + 8 + i * 20, y - 6, 2, T)).join('');
  const contra = (x, y, kl) => pad(`M${x} ${y}V${y - 8}`, 'none', 3) + pad(`M${x - 20} ${y - 74}Q${x} ${y - 90} ${x + 20} ${y - 74}Q${x + 26} ${y - 58} ${x + 14} ${y - 48}Q${x + 34} ${y - 28} ${x + 22} ${y - 10}Q${x} ${y} ${x - 22} ${y - 10}Q${x - 34} ${y - 28} ${x - 14} ${y - 48}Q${x - 26} ${y - 58} ${x - 20} ${y - 74}Z`, kl, O) + vak(x - 4, y - 128, 8, 52, T, 2) + pad(`M${x - 2} ${y - 20}V${y - 126}M${x + 2} ${y - 20}V${y - 126}`, 'none', 1, '#fff') + pad(`M${x + 34} ${y - 4}L${x + 42} ${y - 100}`, 'none', 2.5);
  const BANDEN = { radiohead: [
    { id: 'ed', naam: 'Ed O’Brien', x: 105, uit: 'Ed O’Brien, gitaar en tweede stem. Bij hem draait het om de pedalen: echo, nagalm en tonen die blijven hangen, tot een gitaar niet meer als gitaar klinkt.', tek: () => amp(60, 262) + hals(118, 296, K.ed) + pedalen(70, 344, K.ed) },
    { id: 'philip', naam: 'Philip Selway', x: 330, uit: 'Philip Selway, drums. Sinds 2011 staat er op tournee een tweede drummer naast hem, eerst Clive Deamer en in 2025 Chris Vatalaro.', tek: () => drums(330, 250, K.philip) },
    { id: 'thom', naam: 'Thom Yorke', x: 345, y: 360, uit: 'Thom Yorke, zang, piano en gitaar. Schrijft meestal de eerste schets en de teksten.', tek: () => piano(412, 356, K.thom) + mic(250, 350, K.thom) },
    { id: 'colin', naam: 'Colin Greenwood', x: 560, uit: 'Colin Greenwood, bas. De oudere broer van Jonny. Gaat ook met Nick Cave op tournee.', tek: () => amp(520, 262, 92) + hals(578, 296, K.colin, 1) },
    { id: 'jonny', naam: 'Jonny Greenwood', x: 780, uit: 'Jonny Greenwood, gitaar, toetsen, ondes Martenot en strijkersarrangementen. De jongste en als laatste erbij gekomen. Schrijft ook filmmuziek, met drie Oscarnominaties.', tek: () => amp(700, 262) + hals(712, 300, K.jonny) + ondes(828, 316, K.jonny) }],
  smile: [
    { id: 'thom', naam: 'Thom Yorke', x: 170, uit: 'Thom Yorke, zang. Bij The Smile speelt hij vaak bas, naast gitaar en toetsen. Een aparte bassist is er niet.', tek: () => amp(110, 262, 92) + hals(190, 300, K.thom, 1) + mic(262, 344, K.thom) },
    { id: 'tom', naam: 'Tom Skinner', x: 450, uit: 'Tom Skinner, drums. Komt uit de Londense jazz en speelde in Sons of Kemet. Werkte al in 2012 met Jonny Greenwood aan de muziek voor de film The Master.', tek: () => drums(450, 262, K.tom) },
    { id: 'jonny', naam: 'Jonny Greenwood', x: 730, uit: 'Jonny Greenwood, gitaar met echo, bas, piano, harp en cello. Speelt op het podium soms gitaar met een strijkstok.', tek: () => amp(660, 262) + hals(690, 300, K.jonny) + contra(800, 326, K.jonny) }] };
  function podium(svg, lijst, uit, band) {
    let aan = null; const f = teken(() => { const L = BANDEN[band], smal = svg.clientWidth < 620; svg.style.height = ''; let s, vb;
      // op een telefoon staan ze in twee rijen, dan zijn de instrumenten groter
      const plek = !smal ? {} : band === 'radiohead' ? { philip: [-120, 0], colin: [-100, 0], ed: [0, 178], thom: [-72, 178], jonny: [-272, 178] } : { tom: [-130, 0], thom: [0, 170], jonny: [-260, 170] }, zet = m => plek[m.id] || [0, 0];
      const één = (m, i) => `<g data-m="${i}" transform="translate(${zet(m)})" class="man" ${aan !== null && aan !== i ? 'opacity=".32"' : ''}>${m.tek()}</g>`;
      vb = band === 'radiohead' ? [0, 82, 900, 312] : [40, 82, 820, 312]; s = pad(`M-200 250H1100V500H-200Z`, '#dbeef3') + pad('M-200 250H1100', 'none', 2, '#a9cbd6') + L.map(één).join('');
      if (!smal) { const sch = svg.clientWidth / vb[2], mt = Math.max(16, 14.5 / sch); L.forEach((m, i) => { const w = Helder.wijd(m.naam, 600) * mt + mt * 1.9; let x = m.x - w / 2, y = (m.id === 'philip' || m.id === 'tom') ? 108 : m.y || 380; if (m.id === 'thom' && band === 'radiohead') { y = 382; x = 300; } s += Helder.bordje({ x: x + mt, y, n: i + 1, naam: m.naam, maat: mt, aan: aan === i }); }); vb[3] += 14; }
      else { vb = band === 'radiohead' ? [0, 96, 620, 470] : [50, 96, 550, 460]; const mt = 14.5 * vb[2] / svg.clientWidth; L.forEach((m, i) => { const op = { ed: [40, 160], philip: [330, 120], thom: [250, 362], colin: [560, 160], jonny: [828, 222] }, sm = { thom: [262, 362], tom: [450, 124], jonny: [800, 176] }, [x, y] = (band === 'radiohead' ? op : sm)[m.id]; s += Helder.bordje({ x: x + zet(m)[0], y: y + zet(m)[1], n: i + 1, maat: mt, aan: aan === i }); }); }
      svg.setAttribute('viewBox', vb.join(' ')); svg.innerHTML = s; lijst.innerHTML = L.map((m, i) => `<button type="button" data-m="${i}" aria-pressed="${aan === i}"><b style="background:${K[m.id]};color:${T}">${i + 1}</b>${m.naam}</button>`).join(''); uit.textContent = aan === null ? 'Klik op een muzikant.' : L[aan].uit; });
    const kies = e => { const g = e.target.closest('[data-m],[data-cijfer]'); if (!g) return; const i = g.dataset.m ? +g.dataset.m : g.dataset.cijfer - 1; aan = aan === i ? null : i; f(); }; svg.addEventListener('click', kies); lijst.addEventListener('click', kies);
  }
  podium($('p-podium'), $('l-podium'), $('podium-tekst'), 'radiohead'); podium($('p-smile'), $('l-smile'), $('smile-tekst'), 'smile');

  // ---- één vreemd akkoord
  const VOICE = { G: [43, 59, 62, 67], Bm: [47, 59, 62, 66], B: [47, 59, 63, 66], C: [48, 60, 64, 67], Cm: [48, 60, 63, 67] }, TOON = { 59: 'b', 60: 'c', 62: 'd', 63: 'dis', 64: 'e', 66: 'fis', 67: 'g' };
  let tw = 'Bm', vi = 'C', bc; const rij = () => ['G', tw, 'C', vi];
  const tekenCreep = teken(() => {
    const svg = $('p-creep'), H = 250, W = maat(svg, H), L = 14, bw = (W - 2 * L) / 4, y = m => 190 - (m - 58.5) * 17, r = rij(), lijn = [1, 2, 3].map(k => r.map(a => VOICE[a][k])); let s = '';
    r.forEach((a, i) => { const vreemd = a === 'B' || a === 'Cm'; s += vak(L + i * bw + 3, 34, bw - 6, 180, vreemd ? '#fff1e8' : '#eef5f7', 4) + tekst(L + (i + 0.5) * bw, 24, { G: 'G', Bm: 'B mineur', B: 'B majeur', C: 'C', Cm: 'C mineur' }[a], { kant: 'middle', vet: true, maat: W < 480 ? 14.5 : 17 }); });
    lijn.forEach((l, k) => { const mid = k === 1, kl = mid ? K.thom : '#a9bcc6'; s += pad('M' + l.map((m, i) => `${f1(L + i * bw + 10)} ${f1(y(m))}H${f1(L + (i + 1) * bw - 10)}`).join('L'), 'none', mid ? 8 : 5, kl); l.forEach((m, i) => { if (mid || W > 560) s += tekst(L + (i + 0.5) * bw, y(m) - 8, TOON[m], { kant: 'middle', vet: mid, maat: 15 }); }); });
    s += `<g class="kop-lees" style="display:none">${pad('M0 30V236', 'none', 3, '#d3203a')}${pad('M-9 246L0 230L9 246Z', '#d3203a')}</g>`; svg.innerHTML = s; const kl = svg.querySelector('.kop-lees'); bc = t => { kl.style.display = t < 0 ? 'none' : ''; if (t >= 0) kl.setAttribute('transform', `translate(${f1(L + (t % 16) / 4 * bw)} 0)`); };
    const m = lijn[1].map(x => TOON[x]).join(', '); $('creep-tekst').textContent = tw === 'B' && vi === 'Cm' ? `De middelste stem gaat ${m}: telkens het kleinst mogelijke stapje, omhoog en weer terug. Daarna past hij precies op het begin. Zo zit Creep in elkaar.` : tw === 'Bm' && vi === 'C' ? `De middelste stem gaat ${m}. Alle tonen horen bij dezelfde toonsoort. Het klopt, en er gebeurt weinig.` : tw === 'B' ? `Eén toon gaat van d naar dis, en het tweede akkoord klinkt meteen helderder. De middelste stem (${m}) klimt twee stapjes, maar zakt daarna niet terug.` : `De middelste stem gaat ${m}. Het vierde akkoord zakt weg, ineens is het somber.`;
  });
  Klank.knop($('hoor-creep'), () => ({ bpm: 96, len: 16, ev: rij().flatMap((a, i) => [n('', 'bas', i * 4, 3.8, VOICE[a][0] - 12, 0.8), ...VOICE[a].slice(1).flatMap((m, k) => [n('', 'piano', i * 4, 1.8, m, k === 1 ? 0.75 : 0.5, { galm: 0.25 }), n('', 'piano', i * 4 + 2, 1.7, m, k === 1 ? 0.6 : 0.4, { galm: 0.25 })])]) }), t => bc(t));
  keuze($('creep-2'), { Bm: 'Gewoon: B mineur', B: 'Vreemd: B majeur' }, k => { tw = k; tekenCreep(); }, tw); keuze($('creep-4'), { C: 'Gewoon: C', Cm: 'Vreemd: C mineur' }, k => { vi = k; tekenCreep(); }, vi);

  // ---- drie gitaren
  let rol = 'gelijk', bg; const st = { thom: true, jonny: true, ed: true };
  const gitaren = () => {
    const slaan = (wie, v) => AK.flatMap((a, i) => [0, 1, 1.5, 2.5, 3, 3.5].flatMap(t => a.slice(1).map((m, k) => n(wie, 'akoestisch', i * 4 + t, 0.6, m, v, { scheef: k * 0.012 }))));
    const eigen = { thom: slaan('thom', 0.5), jonny: [[8, 1.5, 71], [9.5, 0.5, 74], [10, 2, 76], [12, 1, 78], [13, 1, 74], [14, 2, 73]].map(([t, d, m]) => n('jonny', 'gitaar', t, d, m, 0.4, { fel: true, galm: 0.2 })), ed: stap(0, 16, 1).flatMap((t, k) => { const m = AK[Math.floor(t / 4)][1 + k % 3] + 12; return [0, 0.75, 1.5].map((e, j) => ({ ...n('ed', 'gitaar', t + e, 0.7, m, 0.5 * 0.55 ** j, { galm: 0.4, kant: j % 2 ? 0.6 : -0.6 }), hol: j > 0 })); }) };
    return [['thom', 'Thom'], ['jonny', 'Jonny'], ['ed', 'Ed']].map(([k, naam]) => ({ k, naam, uit: !st[k], ev: rol === 'gelijk' ? slaan(k, 0.36) : eigen[k] })); };
  const ritme = [...AK.flatMap((a, i) => stap(0, 4, 1).map(t => n('', 'bas', i * 4 + t, 0.95, a[0], 0.75))), ...slag('', 'kick', [0, 2, 4, 6, 8, 10, 12, 14], 0.8), ...slag('', 'snare', [1, 3, 5, 7, 9, 11, 13, 15], 0.6), ...slag('', 'hat', stap(0, 16, 0.5), 0.7)];
  const tekenGit = teken(() => { bg = band($('p-git'), { len: 16, lanes: gitaren(), strepen: [4, 8, 12], hoog: 50 }); $('git-tekst').textContent = rol === 'gelijk' ? 'Drie keer dezelfde partij. Zet er een of twee uit: het wordt zachter, maar je mist niets.' : 'Thom slaat het akkoord aan, Jonny speelt een lijn erboven, Ed laat losse tonen door een echo stuiteren (de open blokjes). Zet er nu een uit en er valt een gat.'; });
  Klank.knop($('hoor-git'), () => ({ bpm: 104, len: 16, ev: [...gitaren().filter(l => !l.uit).flatMap(l => l.ev), ...ritme] }), t => bg.zet(t));
  keuze($('git-rol'), { gelijk: 'Alle drie hetzelfde', eigen: 'Ieder een eigen rol' }, k => { rol = k; tekenGit(); }, rol); schakelaars($('git-wie'), { thom: 'Thom', jonny: 'Jonny', ed: 'Ed' }, st, tekenGit);
})();
