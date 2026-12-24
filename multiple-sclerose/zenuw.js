/* De draad: één zenuwvezel met isolatie. Je haalt stukjes isolatie weg, warmt het lichaam op en stuurt een seintje.
   Rekenmodel: een vezel van 1 meter in acht stukken. Met isolatie 50 meter per seconde, kaal 2 meter per seconde. Het seintje strandt als te veel
   kale stukken naast elkaar liggen; hoe warmer, hoe eerder. De snelheden vallen binnen wat zenuwen echt halen, de grenzen zijn een vereenvoudiging. */
(function () {
  'use strict';
  const { reeks, f1 } = window.Helder, { pad, rond, INKT, ROOD } = window.Lichaam;
  const svg = document.getElementById('draad'), warm = document.getElementById('warm'), uit = document.getElementById('draad-uit'), N = 8;
  let kaal = new Set(), bezig = 0, stil = matchMedia('(prefers-reduced-motion: reduce)').matches, vorm;
  const grens = () => { const t = Number(warm.value); return t >= 38.2 ? 1 : t >= 37.5 ? 2 : 3; };
  const HEEL = 2.5, TRAAG = 62.5; // milliseconden per stuk

  // op een telefoon ligt de draad in twee rijen
  function maten() { const smal = svg.clientWidth < 620; return smal ? { smal, b: 620, h: 560, per: 4, l: 118, x0: 74, y: [175, 420] } : { smal, b: 1180, h: 275, per: 8, l: 118, x0: 118, y: [165] }; }
  const plaats = i => { const r = Math.floor(i / vorm.per); return [vorm.x0 + (i - r * vorm.per) * vorm.l, vorm.y[r]]; };

  function stuk(i) {
    const [x, y] = plaats(i), b = vorm.l - 12, weg = kaal.has(i);
    const kleed = weg
      ? pad(`M${x + 8} ${y - 34}q8 -14 18 -4l-6 14ZM${x + b - 30} ${y + 36}q12 12 22 0l-10 -12Z`, '#ffe08a', 2.5) + rond(x + b * .5, y - 34, 9, ROOD, 2.5) + rond(x + b * .3, y + 34, 7, ROOD, 2.5)
      : pad(`M${x + 12} ${y - 44}H${x + b - 12}Q${x + b} ${y - 44} ${x + b} ${y - 30}V${y + 30}Q${x + b} ${y + 44} ${x + b - 12} ${y + 44}H${x + 12}Q${x} ${y + 44} ${x} ${y + 30}V${y - 30}Q${x} ${y - 44} ${x + 12} ${y - 44}Z`, '#ffd24d', 3) + pad(`M${x + 6} ${y - 33}H${x + b - 6}M${x + 5} ${y - 24}H${x + b - 5}M${x + 5} ${y + 24}H${x + b - 5}M${x + 6} ${y + 33}H${x + b - 6}`, 'none', 2.5, '#d99c14') + pad(`M${x} ${y - 14}H${x + b}V${y + 14}H${x}Z`, '#cfe6ff', 2.5);
    return `<g class="stuk${weg ? ' kaal' : ''}" role="button" tabindex="0" data-stuk="${i}" aria-pressed="${weg}" aria-label="Isolatie van stuk ${i + 1}${weg ? ', weg' : ''}"><rect x="${x - 6}" y="${y - 56}" width="${vorm.l}" height="112" fill="transparent"/>${kleed}</g>`;
  }
  function teken() {
    vorm = maten();
    const { b, h, l, x0, y, per, smal } = vorm, eind = x0 + per * l - 12;
    svg.setAttribute('viewBox', `0 0 ${b} ${h}`);
    const as = smal ? `M20 ${y[0]}H${eind + 24}Q${eind + 44} ${y[0]} ${eind + 44} ${y[0] + 40}V${(y[0] + y[1]) / 2 - 20}Q${eind + 44} ${(y[0] + y[1]) / 2} ${eind} ${(y[0] + y[1]) / 2}H60Q30 ${(y[0] + y[1]) / 2} 30 ${y[1] - 50}V${y[1] - 24}Q30 ${y[1]} 60 ${y[1]}H${b - 40}` : `M60 ${y[0]}H${b - 90}`;
    let s = pad(as, 'none', 28, INKT) + pad(as, 'none', 23, '#cfe6ff');
    s += `<g id="stukken">${reeks(N, stuk)}</g>`;
    s += smal ? '' : pad(`M58 ${y[0]}m-46 0q0 -40 40 -42q42 0 44 42t-44 42q-40 -2 -40 -42Z`, '#f8b3c4', 3) + rond(56, y[0], 12, '#e487a0', 2.5);
    const vx = b - 72, vy = y[y.length - 1];
    s += pad(`M${vx - 14} ${vy - 74}V${vy + 8}Q${vx - 14} ${vy + 34} ${vx + 6} ${vy + 34}H${vx + 48}Q${vx + 60} ${vy + 34} ${vx + 56} ${vy + 18}Q${vx + 50} ${vy + 2} ${vx + 26} ${vy - 8}V${vy - 74}Z`, '#ffe2c9', 3) + `<g id="teen">${pad(`M${vx + 46} ${vy + 16}q14 0 12 14`, 'none', 4, '#d98b78')}</g>`;
    const m = Math.max(17, 15 / ((svg.clientWidth || b) / b)), t = (x, ty, w, a = 'middle') => `<text x="${x}" y="${ty}" text-anchor="${a}" style="font-size:${f1(m)}px;font-weight:600">${w}</text>`;
    s += smal ? t(20, 40, 'Van de hersenen', 'start') + t(b - 20, h - 24, 'naar je grote teen', 'end') : t(58, y[0] + 76, 'Hersenen') + t(vx, vy + 76, 'Grote teen') + t(x0, 46, 'Myeline: tik om een stuk weg te halen', 'start');
    s += `<g id="sein" visibility="hidden">${rond(0, 0, 24, '#1f6fe0', 0)}${pad('M4 -15L-8 3H0L-4 16L9 -4H1Z', '#fff', 0)}</g>`;
    svg.innerHTML = s;
  }
  // langste rij kale stukken tot en met i
  const rij = i => { let k = 0; while (kaal.has(i - k)) k++; return k; };
  function stand() {
    document.getElementById('o-warm').textContent = Number(warm.value).toFixed(1).replace('.', ',') + ' °C';
    let ms = 0; for (let i = 0; i < N; i++) { ms += kaal.has(i) ? TRAAG : HEEL; if (rij(i) >= grens()) return { strand: i }; }
    return { ms: Math.round(ms) };
  }
  function meld(r, klaar) {
    if (!klaar) uit.textContent = kaal.size ? 'Een deel van het myeline ontbreekt. Stuur een signaal en kijk hoe ver het komt.' : 'Het myeline is intact.';
    else if (r.strand !== undefined) uit.textContent = Number(warm.value) >= 37.5 && Math.max(...Array.from({ length: N }, (_, i) => rij(i))) < 3 ? 'Het signaal dooft uit. Bij 37 graden kwam het met dezelfde schade nog wel aan.' : 'Het signaal dooft uit. De spier krijgt geen opdracht, terwijl de spier zelf gezond is.';
    else uit.textContent = r.ms <= 20 ? 'Aangekomen na 20 milliseconden. Het signaal springt van opening naar opening.' : `Aangekomen, maar pas na ${r.ms} milliseconden. Dat is ${Math.round(r.ms / 20)} keer zo lang.`;
  }
  function stuur() {
    const r = stand(), sein = svg.querySelector('#sein'), mij = ++bezig, eind = r.strand ?? N - 1;
    sein.setAttribute('visibility', 'visible'); sein.style.opacity = 1; svg.querySelector('#teen').classList.remove('wiebel');
    const duur = i => (kaal.has(i) ? 850 : 130) * (stil ? .02 : 1);
    let i = 0, t0 = performance.now();
    (function stap(nu) {
      if (mij !== bezig) return;
      let f = Math.max(0, nu - t0) / duur(i); if (f >= 1) { if (i === eind) return klaar(); i++; t0 = nu; f = 0; }
      const [x, y] = plaats(i), leeft = r.strand === i ? Math.min(f, .55) : f, hup = kaal.has(i) ? 0 : Math.sin(Math.PI * f) * 62;
      sein.setAttribute('transform', `translate(${f1(x - 6 + leeft * vorm.l)} ${f1(y - hup)})`);
      if (r.strand === i) sein.style.opacity = 1 - Math.max(0, f - .4) / .6;
      requestAnimationFrame(stap);
    })(performance.now());
    function klaar() { if (r.strand === undefined) svg.querySelector('#teen').classList.add('wiebel'); sein.setAttribute('visibility', 'hidden'); meld(r, true); }
  }
  function wissel(i) { kaal.has(i) ? kaal.delete(i) : kaal.add(i); ververs(); svg.querySelector(`[data-stuk="${i}"]`).focus({ preventScroll: true }); }
  function ververs() { bezig++; teken(); meld(stand()); }
  svg.addEventListener('click', e => { const g = e.target.closest('[data-stuk]'); if (g) wissel(Number(g.dataset.stuk)); });
  svg.addEventListener('keydown', e => { const g = e.target.closest('[data-stuk]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); wissel(Number(g.dataset.stuk)); } });
  warm.addEventListener('input', () => { bezig++; svg.querySelector('#sein').setAttribute('visibility', 'hidden'); meld(stand()); });
  document.getElementById('stuur').addEventListener('click', stuur);
  document.getElementById('heel').addEventListener('click', () => { kaal = new Set(); warm.value = 37; ververs(); });
  window.addEventListener('resize', ververs);
  kaal = new Set([3, 4]); ververs();
})();
