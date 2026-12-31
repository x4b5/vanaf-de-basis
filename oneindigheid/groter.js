/* Lijn en vlak, clubs, halve stappen, en de verhalen over Cantor. */
(function () {
  'use strict';
  const { K, $, f1, getal, pad, streep, rond, vak, tekst, doek, opnieuw, korrel, knip, vel, schijf, strook, waaier } = window.T, M = window.Model;

  /* ---- een korte en een lange lijn ---- */
  function lijnen() {
    const el = $('p-lijn'), h = 230, w = doek(el, h), p = +$('punt').value / 1000, y0 = 22, y1 = 84, y2 = 196, m = w / 2, L = w * 0.92, k = L * (y1 - y0) / (y2 - y0), xk = m - k / 2 + p * k, xl = m - L / 2 + p * L; let s = '';
    for (let i = 0; i < 24; i++) s += pad(`M${m} ${y0}L${f1(m - L / 2 + i / 24 * L)} ${y2}h${f1(L / 24)}Z`, i % 2 ? '#c9e9e4' : '#e6f6f4'); // gevouwen papier
    s += strook(m, y0, xl, y2, 6, K.deur) + strook(m - k / 2, y1, m + k / 2, y1, 13, K.rood) + strook(m - L / 2, y2, m + L / 2, y2, 13, K.goud) + schijf(m, y0, 9, K.inkt) + schijf(xk, y1, 13, '#fff') + schijf(xk, y1, 8, K.rood, 0.4) + schijf(xl, y2, 13, '#fff') + schijf(xl, y2, 8, K.goud, 0.4);
    s += tekst(m - k / 2 - 12, y1 + 5, 'kort', { aan: 'end', vet: 600 }) + tekst(m - L / 2, y2 + 28, 'lang', { aan: 'start', vet: 600 }); el.innerHTML = s + korrel(w, h);
  }
  $('punt').addEventListener('input', lijnen); opnieuw(lijnen);

  /* ---- een punt in een vierkant wordt een punt op een lijn ---- */
  let px = '6180', py = '3819'; const vier = v => String(Math.max(0, Math.min(9999, Math.round(v)))).padStart(4, '0');
  function vlak() {
    const el = $('p-vlak'), w0 = el.clientWidth, z = Math.min(270, w0 * 0.72), h = z + 92, w = doek(el, h), x0 = (w - z) / 2, y0 = 8, x = +('0.' + px), y = +('0.' + py), n = +('0.' + M.weef(px, py)), xl = 14 + n * (w - 28), yl = h - 24; let s = '';
    s += vel(x0 - 8, y0 - 6, z + 16, z + 14, K.deur) + vak(x0, y0, z, z, 'rgb(59 13 36 / .25)') + vak(x0 + 2, y0 + 3, z - 2, z - 3, K.bleek) + vel(x0 + 2, y0 + z - y * z, x * z - 2, y * z, '#b9e4df', 0.7) + strook(x0, y0 + z - y * z, x0 + x * z, y0 + z - y * z, 7, K.goud, 0.6) + strook(x0 + x * z, y0 + z, x0 + x * z, y0 + z - y * z, 7, K.rood, 0.6) + schijf(x0 + x * z, y0 + z - y * z, 13, '#fff') + schijf(x0 + x * z, y0 + z - y * z, 9, K.paars, 0.4);
    s += strook(14, yl, w - 14, yl, 12, K.deur) + schijf(xl, yl, 13, '#fff') + schijf(xl, yl, 9, K.paars, 0.4) + tekst(14, yl + 22, '0', { aan: 'start' }) + tekst(w - 14, yl + 22, '1', { aan: 'end' }); el.innerHTML = s + korrel(w, h);
    $('weef').innerHTML = `<span>opzij 0,<b class="r">${px}</b></span><span>omhoog 0,<b class="g">${py}</b></span><span>op de lijn 0,${[...px].map((c, i) => `<b class="r">${c}</b><b class="g">${py[i]}</b>`).join('')}</span>`; $('vx').value = +px; $('vy').value = +py;
  }
  const raak = e => { const el = $('p-vlak'), r = el.getBoundingClientRect(), w = r.width, z = Math.min(270, w * 0.72), a = (e.clientX - r.left - (w - z) / 2) / z, b = 1 - (e.clientY - r.top - 8) / z; if (a < 0 || a > 1 || b < 0 || b > 1) return; px = vier(a * 1e4); py = vier(b * 1e4); vlak(); };
  $('p-vlak').addEventListener('pointerdown', raak); $('p-vlak').addEventListener('pointermove', e => { if (e.buttons) raak(e); });
  $('vx').addEventListener('input', e => { px = vier(+e.target.value); vlak(); }); $('vy').addEventListener('input', e => { py = vier(+e.target.value); vlak(); }); opnieuw(vlak);

  /* ---- clubs: elke gast kiest er een, en er blijft er altijd een over ---- */
  const G = 5; let club = [[1, 1, 0, 0, 0], [1, 0, 1, 0, 1], [0, 0, 1, 0, 0], [1, 1, 1, 1, 1], [0, 0, 0, 0, 0]];
  function clubs() {
    const mis = M.anders(club), wie = mis.map((v, i) => v ? i + 1 : 0).filter(Boolean), rij = a => a.length === 0 ? 'niemand' : a.length === 1 ? `alleen gast ${a[0]}` : `gast ${a.slice(0, -1).join(', ')} en ${a[a.length - 1]}`;
    $('clubs').innerHTML = '<span></span>' + [1, 2, 3, 4, 5].map(i => `<b class="kop-gast">${i}</b>`).join('') + club.map((r, i) => `<b class="nr">club ${i + 1}</b>` + r.map((v, j) => `<button type="button" class="vakje${i === j ? ' diag' : ''}" data-p="${i},${j}" aria-pressed="${!!v}" aria-label="Zit gast ${j + 1} in club ${i + 1}?">${v ? '<i class="t1"></i>' : ''}</button>`).join('')).join('') + '<b class="nr ster">over</b>' + mis.map(v => `<span class="vakje ant">${v ? '<i class="t1"></i>' : ''}</span>`).join('');
    $('club-tekst').textContent = wie.length ? `Deze club is naar niemand genoemd: ${rij(wie)}. Dat zijn de gasten die niet in hun eigen club zitten.` : 'De club zonder leden is naar niemand genoemd. Elke gast zit nu namelijk in de eigen club.';
  }
  $('clubs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const [i, j] = b.dataset.p.split(',').map(Number); club[i][j] = 1 - club[i][j]; clubs(); $('clubs').querySelector(`[data-p="${i},${j}"]`).focus(); });
  clubs();
  const macht = () => { const n = +$('leden').value; $('o-leden').textContent = getal(n); $('leden-tekst').textContent = `Met ${n} ${n === 1 ? 'gast' : 'gasten'} kun je ${getal(Math.pow(2, n))} verschillende clubs maken, de club met niemand erin meegeteld.`; }; $('leden').addEventListener('input', macht); macht();

  /* ---- steeds de helft van wat over is ---- */
  const MAAT = [[1e-35 * 1.616, 'de plancklengte, waaronder onze natuurkunde niets meer kan zeggen'], [1.7e-15, 'een proton'], [1e-10, 'een atoom'], [1e-7, 'een virus'], [7e-5, 'een haar'], [2e-3, 'een speldenknop'], [1, '']];
  function half() {
    const n = +$('stap').value, rest = Math.pow(0.5, n), el = $('p-half'), h = 104, w = doek(el, h), b = w - 20; let s = vak(10, 26, b, 44, 'rgb(59 13 36 / .22)') + vak(12, 29, b - 2, 41, '#f6eef1'), x = 10;
    for (let i = 1; i <= Math.min(n, 14); i++) { const d = b * Math.pow(0.5, i); s += vel(x, 26 - (i % 2 ? 3 : 0), d, 44 + (i % 2 ? 6 : 0), i % 2 ? K.rood : K.goud, Math.min(1, d / 30)) + (d > 40 ? tekst(x + d / 2, 54, `1/${Math.pow(2, i)}`, { vet: 600, kleur: i % 2 ? '#fff' : '' }) : ''); x += d; }
    s += tekst(10, 96, 'start', { aan: 'start' }) + tekst(w - 10, 96, '1 meter', { aan: 'end' }); el.innerHTML = s + korrel(w, h);
    $('o-stap').textContent = n; const kl = MAAT.find(([m]) => rest <= m * 1.0001), mm = rest * 1000, exp = Math.floor(Math.log10(rest));
    $('half-tekst').textContent = `Na ${n} ${n === 1 ? 'stap' : 'stappen'} is er nog ${rest >= 0.01 ? getal(rest * 100, 1) + ' centimeter' : mm >= 0.001 ? mm.toLocaleString('nl-NL', { maximumSignificantDigits: 2 }) + ' millimeter' : `een meter gedeeld door een getal van ${-exp} cijfers`} over.${kl[1] ? ` Dat is kleiner dan ${kl[1]}.` : ''}`;
  }
  $('stap').addEventListener('input', half); opnieuw(half);

  /* ---- verhalen ---- */
  let goed = 0, gedaan = 0;
  document.querySelectorAll('.verhaal').forEach(v => v.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b || v.classList.contains('open-kaart')) return; const juist = b.dataset.a === v.dataset.juist; gedaan++; if (juist) goed++; v.classList.add('open-kaart'); b.setAttribute('aria-pressed', 'true'); v.querySelectorAll('button').forEach(k => { k.disabled = true; if (k.dataset.a === v.dataset.juist) k.classList.add('juist'); }); v.querySelector('.uitleg').hidden = false; $('verhaal-tekst').textContent = `${goed} van de ${gedaan} goed ingeschat.`; }));
})();
