/* De kop: vijf lagen die je zelf aanzet, en een schuif voor het tempo. Elke laag is een baan op de muur. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, INKT, KLEUR, doek, tekst, vlak, lijn, loop, stil } = window.Teken, el = $('p-kop'), T = $('kop-tempo');
  const LAGEN = [['drums', 'Drums', KLEUR.kick], ['bas', 'Bas', KLEUR.bas], ['sample', 'Oude plaat', KLEUR.sample], ['stem', 'Stem', KLEUR.stem], ['kraak', 'Gekraak', KLEUR.grijs]], aan = new Set(['drums']);
  const D = { k: 'x..x..x...x.....', s: '....x.......x..o', h: 'x.x.x.x.x.x.x.x.' }, N = { bas: '0:33/4 6:33/1 8:32/5 14:31/1 16:29/4 22:31/1 24:28/6', sample: '0:57,64,69/7 8:56,64,68/7 16:53,60,69/7 24:52,59,68/7', stem: '2:72/3 6:76/2 9:74>71/5 18:72/2 21:69/2 24:71>68/7' }, SOORT = { bas: ['sub', 1.4], sample: ['strijk', 1.3], stem: ['zang', 1.1, { o: { kl: 'oe', adem: .45 }, echo: [3, .5, .35] }] };
  const lus = () => { const b = { t: +T.value, sw: .56, kit: 'stof', d: aan.has('drums') ? D : {}, l: Object.keys(N).filter(k => aan.has(k)).map(k => [SOORT[k][0], N[k], SOORT[k][1], SOORT[k][2]]) }; const u = aan.size - aan.has('kraak') ? K.lus(b) : new Float32Array(Math.round(480 / T.value * K.SR)); return aan.has('kraak') ? K.slijt(u, { stof: .9, laag: 5500 }) : u; };
  const klinkt = S.hoor('kop-hoor', 'Vijf lagen', () => { S.lus(lus()); rol(); }), straks = S.straks(() => { if (klinkt()) S.lus(lus()); });
  const stappen = r => { const p = r.replace(/\|/g, ''); return Array.from({ length: 32 }, (_, i) => p[i % p.length] !== '.' ? [i, .62] : 0).filter(Boolean); }, noot = r => K.noten(r).map(([t, a, d]) => [t, d, a[0][0]]);
  function teken() {
    const { c, b, h } = doek(el); if (!b) return; const smal = b < 480, l = smal ? 88 : 122, br = b - l - 16, st = br / 32, f = klinkt() && !stil ? S.fase() * 32 : -9; c.fillStyle = '#e9e4da'; c.fillRect(0, 0, b, h); const rh = (h - 16) / 5;
    for (let i = 0; i < 32; i += 4) { c.fillStyle = i % 8 ? '#e0dacd' : '#d9d2c3'; c.fillRect(l + i * st, 8, st * 2, h - 16); }
    LAGEN.forEach(([k, n, kl], i) => { const y = 8 + i * rh, ja = aan.has(k), dik = rh * .72; tekst(c, n, l - 12, y + rh / 2 + 5, INKT, 'right', ja, smal ? 13 : 16); c.save(); if (!ja) { c.globalAlpha = .55; c.setLineDash([5, 5]); }
      const blok = (x, w, yy, hh, kleur) => { if (ja) { c.shadowColor = kleur; c.shadowBlur = 12; vlak(c, x, yy, w, hh, kleur, 1); c.shadowBlur = 0; } else { c.strokeStyle = '#7d8c8b'; c.lineWidth = 1.5; c.strokeRect(x, yy, w, hh); } };
      if (k === 'drums') [[D.h, KLEUR.hat], [D.s, KLEUR.snare], [D.k, KLEUR.kick]].forEach(([r, q], j) => stappen(r).forEach(([s, w]) => { const raak = f >= s && f < s + 1; blok(l + s * st, st * w, y + rh * .1 + j * dik / 2.7 - (raak ? 2 : 0), dik / 3.4 + (raak ? 4 : 0), q); }));
      else if (k === 'kraak') { let z = 5; for (let j = 0; j < 90; j++) { z = (z * 1103 + 377) % 9973; const x = l + z / 9973 * br, yy = y + rh * .15 + (z * 7 % 100) / 100 * dik, m = 1.5 + z % 4; if (ja) { c.fillStyle = '#4b6066'; c.fillRect(x, yy, m, m); } else c.strokeRect(x, yy, m, m); } }
      else { const a = noot(N[k]), lo = Math.min(...a.map(q => q[2])), hi = Math.max(...a.map(q => q[2])); a.forEach(([s, d, q]) => { const p = 1 - (q - lo) / (hi - lo || 1), hh = k === 'sample' ? dik * .5 : dik * .34, raak = f >= s && f < s + d; blok(l + s * st, d * st - 2, y + rh * .1 + p * (dik - hh) - (raak ? 2 : 0), hh + (raak ? 4 : 0), kl); }); }
      c.restore(); });
    if (f >= 0) lijn(c, [[l + f * st, 4], [l + f * st, h - 4]], INKT, 3);
  }
  const rol = loop(teken, klinkt);
  const zeg = () => { const t = +T.value, n = aan.size; $('kop-tekst').textContent = !n ? 'Niets aan. Begin met de drums.' : !aan.has('drums') ? 'De drums staan uit. Zet ze aan, want daar draait het bij deze muziek om.' : t >= 100 && n < 3 ? 'Dit is hiphop, zoals in New York aan het eind van de jaren tachtig. Schuif het tempo naar links.' : n === 5 && t >= 90 ? 'Alle vijf lagen staan aan, maar het tempo is nog te hoog voor triphop. Schuif het verder naar links.' : t >= 100 ? 'Er liggen al een paar lagen over elkaar, maar het tempo is nog te hoog voor triphop. Schuif het naar links.' : n < 3 ? `${t} tellen per minuut. Tussen de klappen is nu ruimte. Wat leg je daarin?` : n === 5 && t < 90 ? 'Dit is het hele recept. Haal er eens één laag uit en luister wat er weg is.' : t < 68 ? 'Zo langzaam begint de muziek te slepen. De meeste triphop is iets sneller, rond de 80 tellen per minuut.' : `Je bent er bijna. ${n === 4 ? 'Eén laag staat' : 'Twee lagen staan'} nog uit.`; };
  const alles = () => { $('o-kop-tempo').textContent = `${T.value} per minuut`; $('kop-lagen').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', aan.has(b.dataset.l))); zeg(); teken(); };
  $('kop-lagen').innerHTML = LAGEN.map(([k, n, kl]) => `<button type="button" data-l="${k}" style="--k:${kl}">${n}</button>`).join('');
  $('kop-lagen').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (!b) return; const k = b.dataset.l; aan.has(k) ? aan.delete(k) : aan.add(k); alles(); straks(); });
  $('kop-klaar').addEventListener('click', () => { LAGEN.forEach(([k]) => aan.add(k)); T.value = 78; alles(); if (klinkt()) straks(); else $('kop-hoor').click(); });
  T.addEventListener('input', () => { alles(); straks(); }); addEventListener('resize', teken); alles();
})();
