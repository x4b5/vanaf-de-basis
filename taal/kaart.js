/* Een stip per taal, op canvas. Gegevens in talen.js. */
(function () {
  'use strict';
  const { GROEN, ROOD, INKT, GEKOZEN, $, nl, bijMaat } = T;
  const NAAM = ['niet bedreigd', 'kwetsbaar', 'bedreigd', 'ernstig bedreigd', 'bijna verdwenen', 'verdwenen'], KLEUR = [GROEN, '#d9a400', '#e07b1a', '#d64a2b', '#a3123a', '#5c5870'];
  const L = []; TALEN.forEach((r, st) => r.split(';').forEach(t => { const [n, la, lo, sp] = t.split('|'); L.push({ st, n, la: la / 10, lo: lo / 10, sp: sp === '' ? null : +sp }); }));
  // kustlijnen die de datumgrens kruisen, lopen door in plaats van terug te springen naar de andere kant
  const KUST = LAND.map(r => { const o = []; let vorig = null, schuif = 0; for (let i = 0; i < r.length; i += 2) { const lo = r[i] / 10; if (vorig !== null && lo - vorig > 180) schuif -= 360; if (vorig !== null && lo - vorig < -180) schuif += 360; vorig = lo; o.push([lo + schuif, r[i + 1] / 10]); } return o; });
  const aan = new Set([0, 1, 2, 3, 4, 5]), cv = $('kaart'), g = cv.getContext('2d'); let gekozen = null, B = 0, H = 0;
  const X = lo => ((lo + 180 + 20) % 360) / 360 * B, Y = la => (80 - la) / 137 * H; // 20 graden opgeschoven zodat Siberië heel blijft
  const ZEE = T.plak('#d3e6f3', .5), KLAND = T.plak('#f7e6cc', .8), stof = z => { const p = g.createPattern(z, 'repeat'); p.setTransform(new DOMMatrix().scale(T.M / z.width)); return p; };
  function teken() {
    B = Math.round(cv.parentElement.getBoundingClientRect().width); if (!B) return; H = Math.round(B * 0.47); const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = B * d; cv.height = H * d; cv.style.height = H + 'px'; g.setTransform(d, 0, 0, d, 0, 0);
    // zee van bleek glazuur, land van klei
    g.fillStyle = stof(ZEE); g.fillRect(0, 0, B, H); g.fillStyle = stof(KLAND); g.shadowColor = 'rgb(96 52 16 / .45)'; g.shadowBlur = 3 * d; g.shadowOffsetY = 1.5 * d;
KUST.forEach(r => { [-360, 0, 360].forEach(o => { g.beginPath(); r.forEach(([lo, la], i) => { const x = (lo + 200 + o) / 360 * B; i ? g.lineTo(x, Y(la)) : g.moveTo(x, Y(la)); }); g.fill(); }); });
    g.shadowColor = 'transparent'; const r = Math.max(1.5, B / 620); for (let st = 0; st < 6; st++) if (aan.has(st)) { g.fillStyle = KLEUR[st]; g.globalAlpha = 0.8; L.forEach(t => { if (t.st === st) { g.beginPath(); g.arc(X(t.lo), Y(t.la), r, 0, 7); g.fill(); } }); }
    g.globalAlpha = 1; if (gekozen) { g.beginPath(); g.arc(X(gekozen.lo), Y(gekozen.la), 8, 0, 7); g.lineWidth = 3; g.strokeStyle = INKT; g.stroke(); g.fillStyle = GEKOZEN; g.fill(); }
  }
  bijMaat(teken);
  $('kaart-kies').innerHTML = NAAM.map((n, i) => `<button type="button" data-s="${i}" aria-pressed="true"><i style="background:${KLEUR[i]}"></i>${n} <span>${nl(L.filter(t => t.st === i).length)}</span></button>`).join('');
  $('kaart-kies').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = +b.dataset.s; aan.has(s) ? aan.delete(s) : aan.add(s); b.setAttribute('aria-pressed', aan.has(s)); if (gekozen && !aan.has(gekozen.st)) gekozen = null; teken(); tel(); });
  function tel() { const n = L.filter(t => aan.has(t.st)).length; $('kaart-tekst').textContent = `${nl(n)} van de ${nl(L.length)} talen op de kaart. Tik een stip aan voor de naam.`; }
  const zeg = t => { $('kaart-tekst').textContent = `${t.n}: ${NAAM[t.st]}.` + (t.st === 5 ? '' : t.sp === null ? ' Het aantal sprekers staat niet in de bron.' : ` Naar schatting ${nl(t.sp)} ${t.sp === 1 ? 'spreker' : 'sprekers'}.`); };
  cv.addEventListener('click', e => { const k = cv.getBoundingClientRect(), x = e.clientX - k.left, y = e.clientY - k.top; let best = null, bd = 400; L.forEach(t => { if (aan.has(t.st)) { const q = (X(t.lo) - x) ** 2 + (Y(t.la) - y) ** 2; if (q < bd) { bd = q; best = t; } } }); if (best) { gekozen = best; teken(); zeg(best); } });
  $('kaart-gok').addEventListener('click', () => { const v = L.filter(t => aan.has(t.st)); if (!v.length) return; gekozen = v[Math.floor(Math.random() * v.length)]; teken(); zeg(gekozen); }); tel();
})();
