/* De drumcomputer: vijf rijen van zestien stappen. Raster.maak wordt ook gebruikt om patronen in te laden. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $ } = window.Teken, RIJ = [['h', 'Hihat', 'hat'], ['o', 'Open hihat', 'hat'], ['b', 'Koebel', 'kras'], ['s', 'Snaredrum', 'snare'], ['c', 'Handklap', 'snare'], ['k', 'Bastrommel', 'kick']];
  const P = {
    straat: ['Straat, 1983', 101, 'dmx', { k: 'x..x..x...x.x...', s: '....x.......x...', h: 'x...x...x...x...' }, 'Drie klanken en verder lucht. De bastrommel op stap 4 en 7 valt net naast de tel, en daar komt de spanning vandaan.'],
    electro: ['Electro, 1982', 127, 't808', { k: 'x.....x...x.....', s: '....x.......x...', c: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', b: 'x.x..x.x.x.x..x.' }, 'Sneller, met een hihat op elke stap. De koebel speelt een eigen ritme erdoorheen.'],
    boom: ['Boom bap, 1994', 90, 'echt', { k: 'x..x..x...x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' }, 'Twee keer de bastrommel, een klap, weer twee keer de bastrommel, een klap. Zet de swing eens terug naar recht: dan loopt hij als een robot.', 58],
    trap: ['Trap, 2013', 140, 'trap', { k: 'x.....x...x.....', s: '........x.......', h: 'x.x.x.x.x.x.x.xx', o: '..............x.' }, 'Het tempo is hoog, maar er is maar één klap per maat. Daardoor voelt het half zo snel.'],
    leeg: ['Leeg', 95, 'dmx', { k: 'x...............' }, 'Begin met een klap op stap 5 en 13. Dat is bijna altijd goed.']
  };
  let v = {}, kit = 'dmx', nu = 'straat', laatste = -1; const el = $('raster'), t = $('doos-tempo'), w = $('doos-swing');
  $('doos-voor').innerHTML = Object.entries(P).map(([k, p]) => `<button type="button" data-p="${k}">${p[0]}</button>`).join(''); el.innerHTML = RIJ.map(([k, n, kl]) => `<div class="baan" style="--k:var(--${kl})"><b>${n}</b><div class="stappen" role="group" aria-label="${n}">${Array.from({ length: 16 }, (_, i) => `<button type="button" data-r="${k}" data-i="${i}" class="${i % 4 ? '' : 'tel'}" aria-label="${n}, stap ${i + 1}"></button>`).join('')}</div></div>`).join('');
  const cel = {}; el.querySelectorAll('[data-r]').forEach(k => { (cel[k.dataset.r] = cel[k.dataset.r] || [])[+k.dataset.i] = k; });
  const beat = () => ({ t: +t.value, m: 1, sw: w.value / 100, kit, d: Object.fromEntries(RIJ.map(([k]) => [k, (v[k] || []).map(x => x ? 'x' : '.').join('') || '................'])) });
  const toon = () => { RIJ.forEach(([k]) => cel[k].forEach((c, i) => c.setAttribute('aria-pressed', !!(v[k] && v[k][i])))); $('o-doos-tempo').textContent = t.value + ' tellen per minuut'; $('o-doos-swing').textContent = w.value === '50' ? 'recht' : `${w.value} : ${100 - w.value}`; document.querySelectorAll('[data-kit]').forEach(k => k.setAttribute('aria-pressed', k.dataset.kit === kit)); document.querySelectorAll('#doos-voor [data-p]').forEach(k => k.setAttribute('aria-pressed', k.dataset.p === nu)); };
  const speel = () => S.lus(K.lus(beat())), straks = S.straks(() => { if (aan()) speel(); }), wijzer = () => { if (!aan()) { if (laatste >= 0) RIJ.forEach(([k]) => cel[k][laatste].classList.remove('nu')); laatste = -1; return; } const i = Math.floor(S.fase() * 16) % 16; if (i !== laatste) { RIJ.forEach(([k]) => { if (laatste >= 0) cel[k][laatste].classList.remove('nu'); cel[k][i].classList.add('nu'); }); laatste = i; } requestAnimationFrame(wijzer); };
  const aan = S.hoor('doos-hoor', 'Jouw drumcomputer', () => { speel(); wijzer(); });
  const laad = k => { const [, tempo, kt, d, uitleg, sw = 50] = P[k]; nu = k; v = {}; for (const r in d) v[r] = [...d[r]].map(c => c === 'x'); kit = kt; t.value = tempo; w.value = sw; $('doos-tekst').textContent = uitleg; toon(); straks(); };
  $('doos-voor').addEventListener('click', e => { const k = e.target.closest('[data-p]'); if (k) laad(k.dataset.p); });
  el.addEventListener('click', e => { const k = e.target.closest('[data-r]'); if (!k) return; const r = v[k.dataset.r] = v[k.dataset.r] || Array(16).fill(false); r[+k.dataset.i] = !r[+k.dataset.i]; if (r[+k.dataset.i] && !aan()) { const soort = { h: 'hat', o: 'open', b: 'bel', s: 'snare', c: 'klap', k: 'kick' }[k.dataset.r]; S.tik(K.trom(soort, kit), .7); } nu = ''; toon(); straks(); });
  document.querySelectorAll('[data-kit]').forEach(k => k.addEventListener('click', () => { kit = k.dataset.kit; toon(); straks(); })); [t, w].forEach(x => x.addEventListener('input', () => { toon(); straks(); })); laad('straat');
})();
