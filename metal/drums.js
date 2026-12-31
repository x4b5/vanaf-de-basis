/* Het drumraster: zes slagwerkpatronen die je hokje voor hokje kunt veranderen. Speelt via motor.js, zonder gitaar. */
(function () {
  'use strict';
  const { $, getal, keuze, schuif } = window.Ger, Sp = window.Speler;
  const SLAG = {
    rock: ['Rockbeat', 116, 'x.......x.x.....', '....X.......X...', 'x.x.x.x.x.x.x.x.', 'De maat waar alles mee begint: de basdrum met je voet, de snaredrum op tel twee en vier.'],
    galop: ['Dubbele bas', 168, 'xxxxxxxxxxxxxxxx', '....X.......X...', 'x...x...x...x...', 'Twee voeten om en om. De handen spelen nog steeds een gewone rockbeat, en toch lijkt alles te rennen.'],
    dbeat: ['D-beat', 190, 'x..x..x.x..x..x.', '....X.......X...', 'x.x.x.x.x.x.x.x.', 'Genoemd naar de punkgroep Discharge uit Stoke-on-Trent. De basdrum valt vaak net naast de tel, waardoor het ritme vooruit lijkt te duwen.'],
    skank: ['Thrashbeat', 200, 'x...x...x...x...', '..X...X...X...X.', 'x...x...x...x...', 'De snaredrum klinkt twee keer zo vaak als bij de rockbeat. Dit ritme komt uit hardcorepunk, waar het skank beat of polkabeat heet.'],
    blast: ['Blastbeat', 200, 'x.x.x.x.x.x.x.x.', '.X.X.X.X.X.X.X.X', 'x.x.x.x.x.x.x.x.', 'De basdrum en de snaredrum slaan om en om, zonder pauze. Na een paar maten hoor je geen maat meer, maar één doorlopend geratel.'],
    breakdown: ['Breakdown', 130, 'x..x..x...xx....', '........X.......', 'x...x...x...x...', 'Eén snareslag per maat. Hetzelfde tempo voelt opeens half zo snel, en dat is het moment waarop de zaal losbarst.']
  };
  const RIJ = [['h', 'Bekken'], ['s', 'Snaredrum'], ['k', 'Basdrum']]; let nu = 'rock', p = {};
  const bak = $('drum-raster'); bak.innerHTML = RIJ.map(([r, n]) => `<span class="rijnaam">${n}</span>${Array.from({ length: 16 }, (_, i) => `<button type="button" data-r="${r}" data-i="${i}" class="${i % 4 ? '' : 'tel'}" aria-label="${n}, stap ${i + 1}"></button>`).join('')}`).join('');
  const spec = () => ({ weg: 'gitaar bas', bpm: tempo.v, stem: 40, g: '0 - - - - - - - - - - - - - - -', keer: 2, d: { k: p.k, s: p.s, r: p.h }, kit: { hard: 0.8 }, galm: 0.08 });
  function toon() {
    bak.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', p[b.dataset.r][b.dataset.i] !== '.'); }); const n = (p.k + p.s + p.h).replace(/\./g, '').length, perSec = n * tempo.v / 60 / 4, snare = p.s.replace(/\./g, '').length * tempo.v / 60 / 4, voet = p.k.replace(/\./g, '').length * tempo.v / 60 / 4, zelf = SLAG[nu].slice(2, 5).join() !== [p.k, p.s, p.h].join();
    $('drum-tekst').textContent = (zelf ? 'Je eigen patroon. ' : SLAG[nu][5] + ' ') + `Samen ${getal(perSec, 1)} slagen per seconde: ${getal(voet, 1)} met de voeten, ${getal(snare, 1)} op de snaredrum en de rest op het bekken.` + (voet > 13.5 || snare > 13.5 ? ' Sneller dan dit speelt bijna niemand het lang vol.' : '');
  }
  let wacht = 0; const opnieuw = () => { toon(); if (Sp.nu && Sp.nu.sleutel === 'drums') { clearTimeout(wacht); wacht = setTimeout(hoor, 180); } };
  const hoor = () => Sp.eigen(spec(), 'drums', 'Alleen de drums', { sub: 'je eigen raster' });
  const tempo = schuif('tempo', v => `${v} tellen per minuut`, opnieuw);
  bak.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const r = b.dataset.r, i = +b.dataset.i; p[r] = p[r].slice(0, i) + (p[r][i] === '.' ? (r === 's' ? 'X' : 'x') : '.') + p[r].slice(i + 1); opnieuw(); });
  keuze($('drum-keuze'), Object.entries(SLAG).map(([k, [n]]) => [k, n]), k => { zet(k); hoor(); }, nu);
  function zet(k) { nu = k; p = { k: SLAG[k][2], s: SLAG[k][3], h: SLAG[k][4] }; toon(); }
  zet(nu); Sp.knop($('drum-hoor'), () => 'drums', hoor);
  let was = -1; Sp.op(() => { if (!Sp.nu || Sp.nu.sleutel !== 'drums') return; const f = () => { const aan = Sp.nu && Sp.nu.sleutel === 'drums', s = aan ? Sp.stap() % 16 : -1; if (s !== was) { bak.querySelectorAll('.nu').forEach(b => b.classList.remove('nu')); if (s >= 0) bak.querySelectorAll(`[data-i="${s}"]`).forEach(b => b.classList.add('nu')); was = s; } if (aan) requestAnimationFrame(f); }; requestAnimationFrame(f); });
})();
