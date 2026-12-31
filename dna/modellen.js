/* De rekenmodellen in de verdieping: selectie door malaria, het mengsel van hemoglobine, de wachttijd en een betrouwbaarheidsinterval. */
(function () {
  'use strict';
  const { pad, vak, rond, $ } = window.Dna, { f1, reeks } = window.Helder;
  const nl = (v, d = 1) => v.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  const tekst = (x, y, t, anker = 'start') => `<text x="${x}" y="${y}" text-anchor="${anker}">${t}</text>`;
  const bij = (ids, teken) => { ids.forEach(id => $(id).addEventListener('input', teken)); teken(); };

  /* ---- selectie: aandeel van de sikkelletter per generatie ---- */
  const volgende = (q, s, t) => q * (1 - t * q) / (1 - s * (1 - q) ** 2 - t * q * q);
  bij(['sel-s', 'sel-t'], () => {
    const s = $('sel-s').value / 100, t = $('sel-t').value / 100, N = 150, TOP = 0.4;
    const X = g => 44 + g / N * 340, Y = q => 150 - Math.min(q, TOP) / TOP * 134;
    const lijn = q => { let d = `M${X(0)} ${f1(Y(q))}`; for (let g = 1; g <= N; g++) { q = volgende(q, s, t); d += `L${f1(X(g))} ${f1(Y(q))}`; } return [d, q]; };
    const laag = lijn(0.005), hoog = lijn(0.3), ster = s + t > 0 ? s / (s + t) : null;
    let g = [0, 0.1, 0.2, 0.3, 0.4].map(q => pad(`M44 ${Y(q)}H384`, 'none', 1, '#e3d3c6') + tekst(38, Y(q) + 5, q * 100 + '%', 'end')).join('');
    g += [0, 50, 100, 150].map(v => tekst(X(v), 170, v === 150 ? '150 generaties' : v, v === 150 ? 'end' : 'middle')).join('');
    if (ster !== null && ster <= TOP) g += `<path d="M44 ${f1(Y(ster))}H384" stroke="var(--ti)" stroke-width="2" stroke-dasharray="6 6" fill="none"/>`;
    $('sel').innerHTML = g + pad(hoog[0], 'none', 4, '#d9641a') + pad(laag[0], 'none', 4, '#8f1d5e');
    $('sel-s-uit').textContent = nl(s * 100) + '%'; $('sel-t-uit').textContent = nl(t * 100, 0) + '%';
    $('sel-tekst').textContent = ster === null ? 'Zonder verschil in overleving verandert er in dit model niets.'
      : s === 0 ? `Zonder malaria is het evenwicht nul. Vanaf 30 procent is na 150 generaties nog ${nl(hoog[1] * 100)} procent over: de letter verdwijnt, maar steeds langzamer, omdat dragers er in dit model geen last van hebben en hem blijven doorgeven.`
        : `Evenwicht bij ${nl(ster * 100)} procent. Dan is ${nl(2 * ster * (1 - ster) * 100, 0)} procent van de pasgeborenen drager en heeft ${nl(ster * ster * 100)} procent sikkelcelziekte.`;
  });

  /* ---- het mengsel: drie soorten tetrameren ---- */
  bij(['mix-f'], () => {
    const f = $('mix-f').value / 100, D = [['zuiver S', (1 - f) ** 2, '#a94b9b'], ['gemengd', 2 * f * (1 - f), '#e3a56f'], ['zuiver foetaal', f * f, '#ff8a3d']];
    $('mix-f-uit').textContent = nl(f * 100, 0) + '%';
    $('mix').innerHTML = D.map(d => `<i style="flex:${d[1]};background:${d[2]}"></i>`).join('');
    $('mix-namen').innerHTML = D.map(d => `<span style="--k:${d[2]}">${d[0]} ${nl(d[1] * 100, 0)}%</span>`).join('');
  });

  /* ---- de wachttijd: dertigste macht ---- */
  bij(['tau'], () => {
    const d = Number($('tau').value), maal = (1 - d / 100) ** -30;
    $('tau-uit').textContent = d + '%';
    $('tau-tekst').textContent = d ? `De wachttijd wordt ongeveer ${maal < 10 ? nl(maal) : Math.round(maal).toLocaleString('nl-NL')} keer zo lang.` + (d === 8 ? ' Eaton en Bunn noemen bij deze daling ruwweg een factor tien.' : '') : 'Zonder daling verandert de wachttijd niet.';
  });

  /* ---- exact 95%-interval voor een aandeel (Clopper-Pearson) ---- */
  function staart(x, n, p) { // kans op x of meer uit n
    if (x <= 0) return 1; if (p <= 0) return 0; if (p >= 1) return 1;
    let lg = 0, som = 0;
    for (let i = 0; i <= n; i++) { if (i) lg += Math.log((n - i + 1) / i); if (i >= x) som += Math.exp(lg + i * Math.log(p) + (n - i) * Math.log(1 - p)); }
    return som;
  }
  const zoek = goed => { let a = 0, b = 1; for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if (goed(m)) a = m; else b = m; } return a; };
  const interval = (x, n) => [x === 0 ? 0 : zoek(p => staart(x, n, p) < 0.025), x === n ? 1 : zoek(p => 1 - staart(x + 1, n, p) > 0.025)];
  bij(['ci-n', 'ci-m'], () => {
    const n = Number($('ci-n').value), mis = Math.min(Number($('ci-m').value), n), x = n - mis, [a, b] = interval(x, n), X = p => 20 + p * 360;
    $('ci-n-uit').textContent = n; $('ci-m-uit').textContent = mis;
    $('ci').setAttribute('aria-label', 'Betrouwbaarheidsinterval op een schaal van 0 tot 100 procent');
    $('ci').innerHTML = vak(0, 0, 400, 70, '#fff', 10) + pad('M20 26H380', 'none', 2, '#d8c5b7') + vak(X(a), 18, Math.max(3, X(b) - X(a)), 16, '#8be3c9', 8) + rond(X(x / n), 26, 8, '#8f1d5e') + reeks(5, i => tekst(20 + i * 90, 60, i * 25 + '%', 'middle'));
    $('ci-tekst').textContent = `${x} van de ${n} is ${nl(x / n * 100, 0)} procent. De werkelijke waarde ligt aannemelijk tussen ${nl(a * 100, 0)} en ${nl(b * 100, 0)} procent.`;
  });
})();
