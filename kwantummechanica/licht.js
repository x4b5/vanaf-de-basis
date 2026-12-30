/* Het foto-elektrisch effect. Energie van een pakketje: E = hc/λ = 1239,84 eV·nm / λ. Losmaken kost W (HyperPhysics). Wat over is, is de vaart: ½mv² = E − W. */
(function () {
  'use strict';
  const { $, K, vak, tekst, streep, lijn, golfje, rond, pad, doek, getal, cijfers, kleur, keuze, lus, rustig, bijMaat, f1 } = window.Kw, HC = 1239.84;
  const M = { cesium: ['cesium', 2.1, '#d8b24a'], natrium: ['natrium', 2.28, '#b9c0cf'], zink: ['zink', 4.3, '#8fa0b5'] }; let metaal = 'natrium', deeltjes = [], vorig = 0;
  const soort = l => l < 380 ? 'ultraviolet' : l < 450 ? 'violet' : l < 490 ? 'blauw' : l < 570 ? 'groen' : l < 590 ? 'geel' : l < 620 ? 'oranje' : 'rood';
  const stand = () => { const l = +$('licht-l').value, f = +$('licht-f').value, E = HC / l, W = M[metaal][1]; return { l, f, E, W, over: E - W }; };
  function teken() {
    const svg = $('p-licht'), [B, H] = doek(svg, 330), s = stand(), kl = s.l < 380 ? '#7a5cff' : kleur(s.l), px = Math.max(48, B * .1), plaat = 246, mx = B * .42, n = Math.round(s.f / 20);
    let t = vak(B * .16, plaat, B * .52, 46, M[metaal][2], 5) + Array.from({ length: 11 }, (_, i) => rond(B * .16 + 18 + i * (B * .52 - 36) / 10, plaat + 23, 8, K.golf, 0)).join('') + tekst(B * .42, plaat + 68, `${M[metaal][0]}, met elektronen erin`, 15, 'font-weight="600"');
    for (let i = 0; i < n; i++) { const dx = (i - (n - 1) / 2) * 26; t += golfje(px + dx + 26, 52, mx + dx * 1.5, plaat - 4, 9 + s.l / 22, 7, kl, 3.5); }
    t += pad(`M${f1(px - 30)} 18L${f1(px + 62)} 18L${f1(px + 84)} 56L${f1(px - 44)} 56Z`, K.inkt) + vak(px - 44, 52, 128, 9, kl, 4);
    deeltjes.forEach(d => { t += rond(d.x, d.y, 8, K.stip); });
    const bx = Math.min(B * .8, B - 86), bb = 292, u = 38, hoogE = s.E * u; // energiebalk: wat het pakketje heeft, wat losmaken kost
    t += vak(bx, bb - hoogE, 30, hoogE, kl, 4) + vak(bx + 38, bb - s.W * u, 30, s.W * u, '#fff', 4, `stroke="${K.inkt}" stroke-width="2.5"`) + (s.over > 0 ? vak(bx + 38, bb - hoogE, 30, s.over * u, K.stip, 4) : '') + streep(bx - 8, bb, bx + 78, bb, 2.5, K.inkt) + tekst(bx + 34, bb + 22, B < 560 ? 'energie' : 'pakketje en prijs', 14, 'font-weight="600"');
    svg.innerHTML = t; $('o-licht-l').textContent = `${s.l} nm, ${soort(s.l)}`; $('o-licht-f').textContent = s.f ? `${s.f} procent` : 'uit';
    const v = Math.sqrt(Math.max(0, 2 * s.over * 1.602177e-19 / 9.109384e-31)) / 1000;
    $('licht-tekst').textContent = !s.f ? 'De lamp is uit.' : s.over > 0 ? `Elk pakketje is sterk genoeg. De snelste elektronen halen ${getal(+v.toPrecision(2))} kilometer per seconde. Feller licht maakt ze niet sneller, het zijn er alleen meer.` : `Er gebeurt niets, hoe fel je de lamp ook zet. Eén pakketje ${soort(s.l)} licht heeft te weinig energie om een elektron uit ${M[metaal][0]} los te maken.`;
  }
  const vraag = lus($('p-licht'), t => { const s = stand(), B = $('p-licht').clientWidth || 600, dt = Math.min(40, t - vorig || 16); vorig = t; if (rustig()) return false; if (s.over > 0 && s.f && Math.random() < s.f / 100 * dt / 90) { const a = (Math.random() - .5) * 1.5, v = .11 * Math.sqrt(s.over); deeltjes.push({ x: B * (.2 + .44 * Math.random()), y: 240, vx: Math.sin(a) * v, vy: -Math.cos(a) * v }); } deeltjes.forEach(d => { d.x += d.vx * dt; d.y += d.vy * dt; }); const had = deeltjes.length; deeltjes = deeltjes.filter(d => d.y > -10 && d.x > 0 && d.x < B * .74); if (had || (s.over > 0 && s.f)) teken(); return had > 0 || (s.over > 0 && s.f > 0); });
  const bij = () => { if (rustig()) { const s = stand(), B = $('p-licht').clientWidth || 600; deeltjes = s.over > 0 ? Array.from({ length: Math.round(s.f / 12) }, (_, i) => ({ x: B * (.24 + .05 * i), y: 200 - (i * 53 % 130) })) : []; } teken(); mill(); vraag(); };
  // de meting van Millikan: remspanning tegen frequentie
  function mill() {
    const svg = $('p-mill'); if (!svg.clientWidth) return; const [B, H] = doek(svg, 300), x = f => 44 + (f - 4) / 11 * (B - 60), y = V => 250 - V / 4.2 * 225, s = stand(), f0 = 299.792 / s.l;
    svg.innerHTML = [0, 1, 2, 3, 4].map(v => streep(44, y(v), B - 12, y(v), 1.2, K.lijn) + tekst(34, y(v) + 5, v, 14, 'text-anchor="end"')).join('') + [4, 6, 8, 10, 12, 14].map(f => tekst(x(f), 270, f, 14)).join('') + tekst(B - 12, 291, 'frequentie, in 10¹⁴ hertz', 14, 'text-anchor="end"') + tekst(44, 16, 'remspanning in volt', 14, 'text-anchor="start"') +
      Object.entries(M).map(([k, [naam, W, kl]]) => { const a = W / .41357, e = Math.min(15, (4 + W) / .41357); return lijn([[x(a), y(0)], [x(e), y(.41357 * e - W)]], k === metaal ? K.stip : K.lijn, k === metaal ? 4 : 3); }).join('') + (s.over > 0 && s.over < 4.2 ? rond(x(f0 * 10), y(s.over), 8, K.stip, 3, '#fff') : '');
    $('mill-tekst').textContent = s.over > 0 ? `Jouw licht: ${cijfers(f0 * 10, 3)} · 10¹⁴ hertz. Een tegenspanning van ${cijfers(s.over, 2)} volt houdt de snelste elektronen net tegen.` : 'Bij dit licht komt er niets los, dus er valt niets te meten.';
  }
  keuze($('licht-metaal'), 'metaal', w => { metaal = w; deeltjes = []; bij(); })('natrium');
  ['licht-l', 'licht-f'].forEach(i => $(i).addEventListener('input', bij)); bijMaat(bij);
})();
