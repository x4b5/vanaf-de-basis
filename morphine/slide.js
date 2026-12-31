/* De hals met twee snaren. Je schuift de slide, met of zonder frets. Daaronder, in de verdieping: wat vervorming aan twee snaren toevoegt. */
(function () {
  'use strict';
  const { INKT, KLEUR, $, getal, naam, doek, tekst, keuze, teken } = window.Teken, S = window.Speler, R = window.Rekenklank, svg = $('p-hals');
  // de twee open snaren, als toetsnummer
  const STEM = { DA: [38, 45], CG: [36, 43], BF: [34, 41], DF: [38, 41] }, ZEG = { DA: 'd en a', CG: 'c en g', BF: 'bes en f', DF: 'd en f' };
  let stem = 'DA', fret = 3, frets = false, sleept = false, maat;
  const plek = n => 1 - 2 ** (-n / 12), stand = () => frets ? Math.round(fret) : fret;
  function hals() {
    const smal = svg.clientWidth < 640, B = smal ? 620 : 1120, H = smal ? 250 : 270, x0 = smal ? 46 : 96, x1 = B - (smal ? 40 : 110), L = x1 - x0; maat = { B, x0, L }; svg.setAttribute('viewBox', `0 ${smal ? -26 : 0} ${B} ${H + (smal ? 42 : 0)}`); const m = Math.max(16, 15 * B / svg.clientWidth);
    const X = n => x0 + plek(n) * L * 0.98, xs = X(stand()), xe = X(19), T = (x, y, t, a = 'middle', k = INKT, v = 400) => `<text x="${x}" y="${y}" text-anchor="${a}" style="font-size:${m}px;font-weight:${v};fill:${k}">${t}</text>`;
    let s = `<path d="M${xe + 14} 92Q${xe - 20} 88 ${xe - 58} 62Q${xe - 74} 40 ${xe - 44} 38Q${xe + 10} 40 ${xe + 60} 52Q${xe + 110} 58 ${B - 90} 36Q${B - 16} 34 ${B - 8} 128Q${B - 16} 226 ${B - 90} 226Q${xe + 110} 204 ${xe + 60} 210Q${xe + 20} 222 ${xe - 16} 212Q${xe - 36} 200 ${xe - 12} 188Q${xe + 10} 178 ${xe + 14} 166Z" fill="${KLEUR.bas}"/><rect x="${x0 - 4}" y="92" width="${xe - x0 + 20}" height="74" rx="4" fill="#8a4a24"/><path d="M${x0 - 4} 88H${x0 - 40}q-10 41 0 82H${x0 - 4}Z" fill="${KLEUR.bas}"/><rect x="${x0 - 5}" y="88" width="8" height="82" fill="#fff3e0"/>`;
    for (let i = 1; i <= 12; i++) s += `<path d="M${X(i)} 92v74" stroke="${frets ? '#f1dfc2' : '#b67a4c'}" stroke-width="${frets ? 5 : 2}"/>` + ([3, 5, 7, 9, 12].includes(i) ? `<circle cx="${(X(i) + X(i - 1)) / 2}" cy="129" r="6" fill="#f1dfc2"/>` + T((X(i) + X(i - 1)) / 2, 192, i) : '');
    s += `<rect x="${xe + (smal ? 28 : 70)}" y="94" width="26" height="70" rx="5" fill="${INKT}"/><rect x="${x1 - 6}" y="92" width="14" height="74" rx="3" fill="#dfe5ee"/>`;
    [110, 148].forEach((y, i) => { s += `<path d="M${x0 - 34} ${y}H${x1}" stroke="#fff" stroke-width="${i ? 3 : 4.5}"/><path d="M${xs} ${y}H${x1}" stroke="${'#ffd98a'}" stroke-width="${i ? 5 : 7}"/>`; });
    const [a, b] = STEM[stem].map(o => o + stand());
    s += frets ? (stand() ? [110, 148].map(y => `<circle cx="${xs - 14}" cy="${y}" r="13" fill="#f0c9a4" stroke="${INKT}" stroke-width="3"/>`).join('') : '') : `<g><rect x="${xs - 15}" y="78" width="30" height="102" rx="11" fill="#dfe5ee" stroke="${INKT}" stroke-width="3.5"/><path d="M${xs - 6} 90v78" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;
    const tx = Math.max(150, Math.min(B - 150, xs)); s += T(tx, smal ? 0 : 34, `${Math.abs(stand() - Math.round(stand())) < 0.08 ? '' : 'ongeveer '}${naam(a)} en ${naam(b)}`, 'middle', INKT, 600) + T(tx, smal ? 32 : 60, `${getal(R.hz(a))} en ${getal(R.hz(b))} hertz`) + T(xs, smal ? 224 : 214, frets ? (stand() ? 'vingers' : '') : 'slide');
    if (!smal) s += T(Math.min(xe - 170, (xs + x1) / 2), 240, 'dit deel van de snaren trilt'); else s += T(Math.min(B - 110, (xs + x1) / 2 + 40), 258, 'dit deel trilt');
    svg.innerHTML = s;
  }
  let laatst = 0;
  function klink(nieuw) { const [a, b] = STEM[stem].map(o => R.hz(o + stand())), nu = performance.now(); if (nieuw || nu - laatst > 1700) { S.pluk(a, b, 0.25); laatst = nu; } else S.stem(a, b, frets ? 0.003 : 0.02); }
  function bij() {
    hals(); $('slide').value = fret; const [a] = STEM[stem].map(o => o + stand()), er = Math.abs(fret - Math.round(fret));
    $('slide').setAttribute('aria-valuetext', `${getal(stand(), 1)} halve tonen boven de open snaren`);
    $('hals-tekst').textContent = frets ? `Met frets kan een snaar alleen vaste tonen geven. ${Math.round(fret) ? `Op fret ${Math.round(fret)} klinkt` : 'Zonder ingedrukte fret klinkt'} de lage snaar altijd als dezelfde ${naam(a)}. De tonen tussen twee frets kun je zo niet spelen.` : er < 0.08 ? Math.round(fret) ? `De slide staat recht boven de plek van fret ${Math.round(fret)}. Beide snaren zijn evenveel verkort. Hun tonen zijn dus allebei hoger, maar liggen nog even ver uit elkaar.` : 'De slide staat helemaal links. Beide snaren trillen over hun hele lengte en geven hun laagste toon.' : `Deze tonen liggen tussen twee toetsen van de piano in. Met frets kun je ze niet spelen, met een slide wel.`;
  }
  const naar = (e, nieuw) => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * maat.B, p = Math.max(0, Math.min(0.5, (x - maat.x0) / (maat.L * 0.98))); fret = Math.min(12, -12 * Math.log2(1 - p)); bij(); klink(nieuw); };
  svg.addEventListener('pointerdown', e => { sleept = true; svg.setPointerCapture(e.pointerId); naar(e, true); e.preventDefault(); }); svg.addEventListener('pointermove', e => { if (sleept) naar(e); }); ['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, () => { sleept = false; }));
  $('slide').addEventListener('input', () => { fret = +$('slide').value; bij(); klink(); }); $('pluk').addEventListener('click', () => klink(true));
  keuze($('frets'), { nee: 'Met slide', ja: 'Met frets' }, k => { frets = k === 'ja'; bij(); klink(true); }, 'nee');
  const zetStem = keuze($('stemming'), ZEG, k => { stem = k; bij(); klink(true); }, stem);
  window.Hals = { stem(k) { stem = k; zetStem(k); bij(); } };
  teken(bij);

  /* verdieping: twee zuivere tonen door een versterker die de toppen afplat, met daaronder het spectrum */
  const C = $('p-versch'), AFST = { kwint: 7, terts: 3 }; let afst = 'kwint';
  function sterktes(f1, f2, k) { const n = 9600, sr = 9600, x = Array.from({ length: n }, (_, i) => Math.tanh(k * (Math.sin(2 * Math.PI * f1 * i / sr) + Math.sin(2 * Math.PI * f2 * i / sr)) / 2 + (k > 0.06 ? 0.3 : 0)) / Math.tanh(k)); return f => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n), h = 2 * Math.PI * f * i / sr; a += w * x[i] * Math.sin(h); b += w * x[i] * Math.cos(h); } return 4 * Math.hypot(a, b) / n; }; }
  function versch() {
    if (!C.clientWidth) return; const { c, b, h } = doek(C), v = +$('vuil').value / 100, k = 0.05 + v * 5, f1 = 73.42, f2 = f1 * (afst === 'kwint' ? 1.5 : 1.2), g = f1 / (afst === 'kwint' ? 2 : 5), meet = sterktes(f1, f2, k), B = h - 30, X = f => 14 + f / 340 * (b - 28);
    c.fillStyle = INKT; c.fillRect(0, B, b, 2); for (const f of [50, 100, 150, 200, 250, 300]) tekst(c, f + (b < 500 ? '' : ' Hz'), X(f), h - 8, '#4a5170', 'center');
    for (let i = 1; i * g < 335; i++) { const f = i * g, y = Math.max(0, Math.min(1, (20 * Math.log10(meet(f) + 1e-6) + 46) / 46)) * (B - 34), eigen = Math.abs(f - f1) < 1 || Math.abs(f - f2) < 1; if (y < 2) continue; c.fillStyle = eigen ? KLEUR.bas : '#ff7a59'; c.fillRect(X(f) - 5, B - y, 10, y); if (eigen || (f < 40 && afst === 'kwint')) tekst(c, getal(f), X(f), B - y - 8, INKT, 'center', true); }
    $('o-vuil').textContent = getal(v * 100) + '%'; const laag = 20 * Math.log10(meet(afst === 'kwint' ? g : f2 - f1) / meet(f1) + 1e-6);
    $('vuil-tekst').textContent = v < 0.03 ? 'Zonder vervorming komen er precies de twee tonen uit die erin gaan.' : afst === 'kwint' ? `Er staat nu een toon van 36,7 hertz, ${getal(-laag)} decibel zwakker dan de lage snaar. Dat is een d, een octaaf onder de laagste snaar. Niemand speelt hem.` : 'Bij een kleine terts, met de verhouding 6 : 5, ligt het verschil op 14,7 hertz. Dat is te laag om als toon te horen: het wordt gegrom. De toon van 58,7 hertz is een bes. Er schuift dus een andere grondtoon onder de d en de f, en dat maakt de kleur donker en onzeker.';
  }
  $('vuil').addEventListener('input', () => { versch(); const f = 73.42; S.pluk(f, f * (afst === 'kwint' ? 1.5 : 1.2), +$('vuil').value / 100); });
  keuze($('afst'), { kwint: 'Kwint: d en a', terts: 'Kleine terts: d en f' }, k => { afst = k; versch(); S.pluk(73.42, 73.42 * (k === 'kwint' ? 1.5 : 1.2), +$('vuil').value / 100); }, 'kwint'); teken(versch);
})();
