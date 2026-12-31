/* Vissen, mieren, vuurvliegjes en mensen. */
(function () {
  'use strict';
  const { $, T, K, nl, f1, rustig, doek, bij, een, tekst, keuzes, w, zeg } = window.Teken, M = window.Zwermmodel;

  /* ---- school vissen ---- */
  let s = M.school(60, 3), glad = { recht: 0, rond: 0 }; for (let i = 0; i < 500; i++) M.schoolstap(s, 3);
  const vis = (c, x, y, a, l) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, l, l * .34, 0, 0, 7); c.moveTo(-l * .75, 0); c.lineTo(-l * 1.55, l * .42); c.lineTo(-l * 1.3, 0); c.lineTo(-l * 1.55, -l * .42); c.closePath(); c.fill(); c.restore(); };
  let cx = 0, cy = 0, st = 0; const med = l => l.slice().sort((a, b) => a - b)[l.length >> 1];
  const school = doek('school', { hoog: b => Math.min(b * .68, 460), tempo: 75, stap() { M.schoolstap(s, w('zicht')); const m = M.schoolmaat(s); glad.recht += (m.recht - glad.recht) * .01; glad.rond += (m.rond - glad.rond) * .01; if (++st % 40 === 0) visvertel(); }, teken(c, b, h) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#bfe9ee'); g.addColorStop(1, '#6fbfd6'); c.fillStyle = g; c.fillRect(0, 0, b, h); const k = h / 28, mx = med(s.x), my = med(s.y); if (Math.hypot(mx - cx, my - cy) > 15) { cx = mx; cy = my; } cx += (mx - cx) * .12; cy += (my - cy) * .12;
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2; const v = 8; for (let x = Math.floor((cx - b / k / 2) / v) * v; x < cx + b / k / 2; x += v) for (let y = Math.floor((cy - 17) / v) * v; y < cy + 18; y += v) { c.beginPath(); c.arc(b / 2 + (x - cx) * k, h / 2 + (y - cy) * k, 3, 0, 7); c.stroke(); } // stippen in het water laten zien dat de school vooruitgaat
    c.fillStyle = T; for (let i = 0; i < s.n; i++) vis(c, b / 2 + (s.x[i] - cx) * k, h / 2 + (s.y[i] - cy) * k, s.w[i], Math.max(5, k * .5));
  } });
  function visvertel() { zeg('school-tekst', glad.rond > .6 ? '<b>Een molen.</b> De vissen draaien rond een leeg midden. Niemand heeft een rondje in zijn regels staan.' : glad.recht > .7 ? '<b>Een stroom.</b> De hele school trekt één kant op.' : glad.recht < .4 && glad.rond < .4 ? '<b>Een kluwen.</b> De vissen blijven bij elkaar, zonder gezamenlijke richting.' : '<b>Ertussenin.</b> De school wisselt van vorm. Wacht even, of schuif verder.'); }
  $('zicht').addEventListener('input', () => { $('o-zicht').textContent = nl(w('zicht'), 1) + ' lichaamslengtes'; if (rustig) { for (let i = 0; i < 900; i++) { M.schoolstap(s, w('zicht')); const m = M.schoolmaat(s); glad.recht += (m.recht - glad.recht) * .01; glad.rond += (m.rond - glad.rond) * .01; } school.teken(); visvertel(); } });
  $('o-zicht').textContent = nl(w('zicht'), 1) + ' lichaamslengtes'; { for (let i = 0; i < 400; i++) { M.schoolstap(s, 3); const m = M.schoolmaat(s); glad.recht += (m.recht - glad.recht) * .01; glad.rond += (m.rond - glad.rond) * .01; } } visvertel();

  /* ---- mieren op de brug ---- */
  let b0, zaad = 5, laat = '0', weg = '0', klaar = false; const EIND = 3000, nieuw = () => { b0 = M.brug({ zaad: zaad * 97 + 3, ver: 2, kort: 60, tempo: .8, laat: laat === '1' ? 800 : 0, weg: Number(weg) }); klaar = false; };
  nieuw();
  const punt = (t, tak, b, h) => { const l = b * .17, r = b * .83, m = h * .56, x = l + (r - l) * t, boog = Math.sin(Math.PI * t); return tak ? [b / 2 - Math.cos(Math.PI * t) * (r - l) / 2, m - boog * h * .43] : [x, m + boog * h * .1]; };
  const brug = doek('brug', { hoog: b => b > 700 ? 340 : 280, tempo: 240, stap() { if (b0.t < EIND) { b0.stap(); if (b0.t % 60 === 0) miervertel(); } else if (!klaar) { klaar = true; miervertel(); } }, teken(c, b, h) {
    c.fillStyle = '#f4e6cf'; c.fillRect(0, 0, b, h); const open = b0.t >= b0.laat;
    [1, 0].forEach(tak => { const g = b0.geur[0][tak] + b0.geur[1][tak], tot = b0.geur[0][0] + b0.geur[0][1] + b0.geur[1][0] + b0.geur[1][1] + 1; if (!tak && !open) c.setLineDash([4, 10]); c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(...punt(i / 40, tak, b, h)); c.lineCap = 'round'; c.lineWidth = 26; c.strokeStyle = !tak && !open ? '#e0cba8' : '#fffaf0'; c.stroke(); c.setLineDash([]); if (tak || open) { c.lineWidth = 2 + 16 * g / tot; c.strokeStyle = 'rgba(160,42,85,.42)'; c.stroke(); } });
    c.fillStyle = T; for (const m of b0.mieren) { const t = Math.min(1, m.s / m.duur), [x, y] = punt(m.kant ? 1 - t : t, m.tak, b, h), q = (m.duur % 1 - .5) * 12; c.beginPath(); c.ellipse(x, y + q, 3.4, 2.2, 0, 0, 7); c.fill(); }
    const m = h * .56; [['#8a5a34', .17], ['#1f8a4c', .83]].forEach(([kl, q]) => { c.beginPath(); c.arc(b * q, m, 24, 0, 7); c.fillStyle = kl; c.fill(); c.lineWidth = 3; c.strokeStyle = T; c.stroke(); }); tekst(c, b * .17, m + 46, 'nest', 15, 'center'); tekst(c, b * .83, m + 46, 'voer', 15, 'center'); tekst(c, b / 2, h * .66 + 34, open ? 'korte weg' : 'korte weg, nog dicht', 15, 'center'); tekst(c, b / 2, h * .13 + 34, 'lange weg', 15, 'center');
  } });
  function miervertel() {
    const p = Math.round(b0.kort(150) * 100); $('mier-getal').textContent = p + ' procent neemt de korte weg';
    zeg('mier-tekst', b0.t < b0.laat ? 'Er is nu alleen een lange weg. Daar ligt steeds meer geur.' : !klaar ? 'De meeste mieren kiezen de weg waar de meeste geur ligt, en laten daar zelf ook weer geur achter.' : laat === '1' ? (p < 25 ? 'De kortere weg is open, maar bijna niemand gebruikt hem. Het oude spoor ruikt te sterk.' : 'Het oude spoor vervaagt, dus de nieuwe weg krijgt een kans. Maar een duidelijke keuze blijft uit.') : p > 75 ? 'De kolonie heeft de korte weg gevonden. Geen mier heeft de twee wegen vergeleken.' : p < 25 ? 'Deze keer won toevallig de lange weg. In het begin liepen daar net wat meer mieren. Probeer het nog eens.' : weg !== '0' ? 'De geur verdwijnt zo snel dat er geen duidelijke winnaar komt.' : 'Nog geen duidelijke winnaar.');
  }
  const over = () => { zaad++; nieuw(); if (rustig) { while (b0.t < EIND) b0.stap(); klaar = true; } brug.teken(); miervertel(); };
  keuzes($('mier-laat'), [['0', 'Vanaf het begin open'], ['1', 'Gaat later open']], laat, id => { laat = id; over(); }); keuzes($('mier-geur'), [['0', 'Blijft liggen'], ['0.02', 'Vervaagt langzaam'], ['0.045', 'Vervaagt snel']], weg, id => { weg = id; over(); }); $('mier-weer').addEventListener('click', over); if (rustig) over(); else miervertel();

  /* ---- vuurvliegjes ---- */
  const g = M.gooi(77); for (let i = 0; i < 9; i++) g(); const plek = Array.from({ length: 20 }, () => [.05 + g() * .9, .16 + g() * .4]);
  let N = 1, tijd = 300, lijst = []; const DUUR = 40000, vul = () => { lijst = M.vliegjes(N, DUUR, 5); };
  vul();
  const vlieg = doek('vlieg', { hoog: b => b > 700 ? 360 : 320, stap() { tijd += 10 / 60; if (tijd > DUUR - 50) tijd = 300; }, teken(c, b, h) {
    const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#20275a'); q.addColorStop(1, '#12302f'); c.fillStyle = q; c.fillRect(0, 0, b, h); const laatste = lijst.filter(e => e.t <= tijd).pop(), oud = laatste ? tijd - laatste.t : 99, licht = rustig ? 1 : Math.max(0, 1 - oud / 7);
    for (let i = 0; i < N; i++) { const x = plek[i][0] * b, y = plek[i][1] * h, eerst = laatste && laatste.wie === i, a = rustig || eerst ? licht : oud < 1 ? 0 : Math.max(0, 1 - (oud - 1) / 7); if (a > .02) { const r = c.createRadialGradient(x, y, 1, x, y, 26); r.addColorStop(0, `rgba(240,255,110,${a})`); r.addColorStop(1, 'rgba(240,255,110,0)'); c.fillStyle = r; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); if (eerst) { c.strokeStyle = `rgba(255,160,90,${a})`; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 13, 0, 7); c.stroke(); } } c.fillStyle = a > .3 ? '#fbffc2' : '#6f7a6a'; c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); }
    const y = h * .84, W = 300; c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, y); c.lineTo(b - 14, y); c.stroke(); for (const e of lijst) if (e.t > tijd - W && e.t <= tijd) { const x = b - 14 - (tijd - e.t) / W * (b - 28); c.fillStyle = '#f0ff6e'; c.fillRect(x - 2, y - 24, 4, 24); }
    tekst(c, 14, y + 24, 'vijf minuten geleden', 14, 'left', 600, '#fff'); tekst(c, b - 14, y + 24, 'nu', 14, 'right', 600, '#fff');
  } });
  function vliegvertel() { const l = M.vliegjes(N, 60000, 9), d = l.slice(1).map((e, i) => e.t - l[i].t).sort((a, c) => a - c), p = f => d[Math.floor(d.length * f)]; $('o-vliegen').textContent = N; zeg('vlieg-tekst', N === 1 ? `Eén vuurvliegje alleen flitst onregelmatig. De helft van de pauzes duurt ${nl(p(.25))} tot ${nl(p(.75))} seconden, en sommige duren minuten.` : N < 8 ? `Met ${N} vuurvliegjes komen lange pauzes al minder vaak voor. De helft van de pauzes duurt nu ${nl(p(.25))} tot ${nl(p(.75))} seconden.` : `Met ${N} vuurvliegjes wordt het ritme steeds regelmatiger. De helft van de pauzes duurt ${nl(p(.25))} tot ${nl(p(.75))} seconden, terwijl geen van de dieren een klok heeft.`); }
  $('vliegen').addEventListener('input', () => { N = w('vliegen'); vul(); vlieg.teken(); vliegvertel(); }); vliegvertel();

  /* ---- hoe vol is vol? ---- */
  let P = [], tm = 0, bw = 0, bh = 0; const PX = b => b > 700 ? 118 : 92;
  function vulplein() { const d = w('dicht'), r = M.gooi(12), B = bw / PX(bw) + 1, H = bh / PX(bw) + 1; for (let i = 0; i < 9; i++) r(); const n = Math.round(d * B * H); P = Array.from({ length: n }, () => ({ x: r() * B - .5, y: r() * H - .5, a: r() * 6.28, f: r() * 6.28, kl: Math.floor(r() * 5) })); const st = 1.02 / Math.sqrt(d); for (let q = 0; q < 26; q++) for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const dx = P[i].x - P[j].x, dy = P[i].y - P[j].y, e = Math.hypot(dx, dy) || .01; if (e < st) { const k = (st - e) / e * .3; P[i].x += dx * k; P[i].y += dy * k; P[j].x -= dx * k; P[j].y -= dy * k; } } }
  const KL = ['#e8590c', '#1f6fd6', '#1f8a4c', '#a02a55', '#7d86ad'];
  const plein = doek('plein', { hoog: b => b > 700 ? 360 : 320, maat(b, h) { bw = b; bh = h; vulplein(); }, stap() { tm += 1 / 60; }, teken(c, b, h) {
    c.fillStyle = '#efe9e0'; c.fillRect(0, 0, b, h); const k = PX(b), d = w('dicht'), sam = d >= 4 ? Math.min(.3, .08 + (d - 4) * .06) : 0, o = tm / 18 * Math.PI * 2, sx = Math.cos(o) * sam, sy = Math.sin(o) * sam;
    for (const p of P) { const eigen = d < 4 ? .16 * (4 - d) / 3 : .008, x = (p.x + sx + Math.cos(tm * .7 + p.f) * eigen) * k, y = (p.y + sy + Math.sin(tm * .6 + p.f * 2) * eigen) * k; c.save(); c.translate(x, y); c.rotate(d > 5 ? p.a * .12 : p.a * .4); c.beginPath(); c.ellipse(0, 0, .225 * k, .13 * k, 0, 0, 7); c.fillStyle = KL[p.kl]; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.arc(0, 0, .09 * k, 0, 7); c.fillStyle = T; c.fill(); c.restore(); }
    c.strokeStyle = T; c.lineWidth = 4; c.strokeRect(b / 2 - k / 2, h / 2 - k / 2, k, k); tekst(c, b / 2, h / 2 - k / 2 - 9, 'één vierkante meter', 15, 'center');
  } });
  function pleinvertel() { const d = w('dicht'); $('o-dicht').textContent = nl(d, 1) + ' mensen per m²'; zeg('plein-tekst', d < 2 ? 'Iedereen loopt zijn eigen weg en houdt vanzelf afstand.' : d < 4 ? 'Je kunt nog kiezen waar je staat, maar je loopt niet meer vrij rond.' : d <= 4.5 ? 'Rond deze dichtheid sloeg het om in Pamplona. De menigte begint als één geheel in trage rondjes te bewegen, zonder dat iemand dat wil.' : d < 7 ? 'Je lichaam gaat waar de menigte gaat. In Pamplona stonden er bij het begin van het feest gemiddeld bijna zes mensen op een vierkante meter.' : 'Bij het dansfeest Love Parade in Duisburg, in 2010, stonden er naar schatting acht mensen op een vierkante meter. Er vielen 21 doden.'); }
  $('dicht').addEventListener('input', () => { vulplein(); plein.teken(); pleinvertel(); }); pleinvertel();

  /* ---- hoeveel mensen weten de weg? ---- */
  const og = () => { $('o-gok').textContent = w('gok') === 1 ? '1 mens' : w('gok') + ' mensen'; }; $('gok').addEventListener('input', og); og();
  $('gok-open').addEventListener('click', () => { $('gok-uit').hidden = false; const q = w('gok'); zeg('gok-tekst', (q < 8 ? 'Dat is te weinig. ' : q <= 14 ? 'Goed ingeschat. ' : 'Het kan met minder. ') + 'Met tien ingewijden kwam 89 procent van de anderen bij het doel, al viel de groep uiteen. Met twintig kwam iedereen er, in één groep en ruim drie keer zo snel.'); });
})();
