/* Een bijenzwerm kiest een huis. Eigen rekenmodel naar de regels die Lindauer en Seeley beschreven: verkenners dansen langer voor een betere plek,
   elke dans wordt na elke reis korter, en bij genoeg verkenners tegelijk op één plek valt het besluit. Kansen en tijden zijn gekozen, niet gemeten. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), svg = $('bij-svg'); if (!svg) return;
  const PLEK = [{ n: 'Krappe spleet', q: 12, x: 66, kl: '#e8590c' }, { n: 'Vochtige schuur', q: 40, x: 200, kl: '#1f6fd6' }, { n: 'Holle eik', q: 100, x: 334, kl: '#1f8a4c' }], N = 100;
  // één stap is ongeveer twintig minuten. toestand: -1 rust, anders de plek; dans = rondes die nog over zijn
  function nieuw(quorum) { return { quorum, t: 0, b: Array.from({ length: N }, () => ({ p: -1, dans: 0, weg: false })), klaar: -1 }; }
  const start = [0, 12, 24]; // de krappe spleet wordt eerst gevonden, de beste het laatst
  function stap(z) {
    z.t++; const som = [0, 0, 0]; z.b.forEach(v => { if (v.p >= 0 && !v.weg) som[v.p] += v.dans; }); const alles = som[0] + som[1] + som[2];
    z.b.forEach(v => {
      if (v.p < 0) {
        const r = Math.random();
        if (r < .0012) { const k = Math.floor(Math.random() * 3); if (z.t > start[k]) { v.p = k; v.dans = PLEK[k].q; v.weg = false; } }
        else if (alles > 0 && Math.random() < .06 * alles / (alles + 350)) { let w = Math.random() * alles, k = 0; while (k < 2 && (w -= som[k]) > 0) k++; v.p = k; v.dans = PLEK[k].q; v.weg = true; }
      } else if (v.weg) v.weg = Math.random() < .55; else { v.dans -= 15; if (v.dans <= 0) { v.p = -1; } else v.weg = Math.random() < .6; }
    });
    if (z.t === start[0] + 1) { z.b[0] = { p: 0, dans: 12, weg: false }; z.b[1] = { p: 0, dans: 12, weg: false }; }
    if (z.t === start[1] + 1) z.b[2] = { p: 1, dans: 40, weg: false }; if (z.t === start[2] + 1) { z.b[3] = { p: 2, dans: 100, weg: false }; z.b[4] = { p: 2, dans: 100, weg: false }; }
    const daar = [0, 0, 0]; z.b.forEach(v => { if (v.p >= 0 && v.weg) daar[v.p]++; }); z.daar = daar;
    for (let k = 0; k < 3; k++) if (daar[k] >= z.quorum && z.klaar < 0) z.klaar = k;
    if (z.t > 300 && z.klaar < 0) z.klaar = 3;
    return z;
  }
  window.BijModel = { nieuw, stap };
  let z = null, klok = 0, tel = null;
  const uur = t => { const m = t * 20; return m < 60 ? m + ' minuten' : (m / 60).toLocaleString('nl-NL', { maximumFractionDigits: 1 }) + ' uur'; };
  function teken() {
    let h = '<rect width="400" height="318" rx="14" fill="#e6ecfb"/><path d="M0 268Q200 252 400 268V318H0Z" fill="#b9d3a1"/>';
    const inh = ['te klein, 15 liter', 'tochtig, 30 liter', 'droog, 40 liter'];
    PLEK.forEach((p, k) => {
      const won = z && z.klaar === k; h += `<rect x="${p.x - 60}" y="12" width="120" height="104" rx="12" fill="${won ? '#ffe03d' : '#fff'}" stroke="${p.kl}" stroke-width="3"/>`;
      h += k === 0 ? '<path d="M-26 60V-4L0 -20L26 -4V60Z" fill="#a9a3a0" transform="translate(66 44) scale(.6)"/><rect x="63" y="46" width="5" height="22" fill="#1b2145"/>' : k === 1 ? '<path d="M172 80V48L200 30L228 48V80Z" fill="#a4673f"/><rect x="192" y="54" width="16" height="26" fill="#1b2145"/>' : '<rect x="322" y="42" width="24" height="38" fill="#7b5236"/><circle cx="318" cy="40" r="14" fill="#3f8f52"/><circle cx="350" cy="40" r="14" fill="#3f8f52"/><circle cx="334" cy="32" r="16" fill="#3f8f52"/><ellipse cx="334" cy="62" rx="5" ry="7" fill="#1b2145"/>';
      h += `<text x="${p.x}" y="96" text-anchor="middle" style="font-size:14px;font-weight:600">${p.n}</text><text x="${p.x}" y="111" text-anchor="middle" style="font-size:14px">${inh[k].split(', ')[1]}</text>`;
      if (z) { const d = z.daar ? z.daar[k] : 0; for (let i = 0; i < Math.min(d, 40); i++) h += `<circle cx="${p.x - 50 + (i % 14) * 7.6}" cy="${127 + Math.floor(i / 14) * 8}" r="3" fill="${p.kl}"/>`; }
    });
    // de tros met dansers
    h += '<path d="M60 172Q200 156 340 172" stroke="#7b5236" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M150 168Q138 216 172 246Q200 266 228 246Q262 216 250 168Z" fill="#c98a1b"/>';
    for (let i = 0; i < 70; i++) { const a = i * 2.4, r = Math.sqrt(i / 70) * 40; h += `<ellipse cx="${200 + Math.cos(a) * r}" cy="${208 + Math.sin(a) * r * .9}" rx="3.4" ry="2.2" fill="#6e4710"/>`; }
    if (z) { let i = 0; z.b.forEach(v => { if (v.p < 0 || v.weg) return; const a = i++ * 2.4, r = Math.sqrt(i / 60) * 42; h += `<circle cx="${200 + Math.cos(a) * Math.min(r, 46)}" cy="${206 + Math.sin(a) * Math.min(r, 46)}" r="4.6" fill="${PLEK[v.p].kl}" stroke="#fff" stroke-width="1.5"/>`; }); }
    h += `<text x="200" y="304" text-anchor="middle" style="font-size:15px;font-weight:600">${!z ? 'De zwerm hangt te wachten' : z.klaar >= 0 && z.klaar < 3 ? `Besluit na ${uur(z.t)}: ${PLEK[z.klaar].n.toLowerCase()}` : uur(z.t) + ' onderweg'}</text>`;
    svg.innerHTML = h; window.Teken.druk(svg);
  }
  function zeg() {
    const q = +$('bij-quorum').value; $('o-bij-quorum').textContent = q + ' verkenners';
    $('bij-tekst').textContent = tel ? `Van honderd zwermen kozen er ${tel.w[2]} de holle eik, ${tel.w[1]} de schuur en ${tel.w[0]} de spleet${tel.w[3] ? `, en ${tel.w[3]} kwamen er niet uit` : ''}. Gemiddeld duurde het ${uur(tel.t / 100)}. ` + (tel.w[3] > 20 ? 'De grens ligt zo hoog dat er te weinig verkenners tegelijk in één huis zijn.' : tel.w[2] < 75 ? 'Met een lage grens valt het besluit vaak voordat de beste plek genoeg bezoek heeft.' : 'Bij deze grens is er genoeg tijd om de beste plek te vinden, en komt het besluit toch op tijd.')
      : !z ? 'De spleet wordt als eerste gevonden, de holle eik pas acht uur later. Wint wie het eerst komt?' : z.klaar < 0 ? 'Gekleurde stippen op de tros dansen voor hun plek. Stippen onder een huis zijn er op bezoek.' : z.klaar === 2 ? 'De beste plek won, hoewel die als laatste werd gevonden. Geen bij heeft de drie vergeleken.' : z.klaar === 3 ? 'Na honderd uur is er nog geen besluit. De lat ligt te hoog.' : 'Een mindere plek won. De beste was nog niet gevonden, of kreeg nog te weinig bezoek.';
  }
  function loop() { klok = 0; if (!z || z.klaar >= 0) return; stap(z); teken(); if (z.klaar >= 0) zeg(); else klok = setTimeout(loop, 70); }
  $('bij-start').addEventListener('click', () => { clearTimeout(klok); tel = null; z = nieuw(+$('bij-quorum').value); if (matchMedia('(prefers-reduced-motion: reduce)').matches) { while (z.klaar < 0) stap(z); teken(); zeg(); return; } zeg(); loop(); });
  $('bij-honderd').addEventListener('click', () => { clearTimeout(klok); const w = [0, 0, 0, 0]; let t = 0, y; for (let i = 0; i < 100; i++) { y = nieuw(+$('bij-quorum').value); while (y.klaar < 0) stap(y); w[y.klaar]++; t += y.t; } z = y; tel = { w, t }; teken(); zeg(); });
  $('bij-quorum').addEventListener('input', () => { clearTimeout(klok); z = null; tel = null; teken(); zeg(); });
  teken(); zeg();
})();
