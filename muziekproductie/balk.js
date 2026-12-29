/* De balk onderaan, die altijd in beeld blijft: het nummer in vier standen. En de vijf sporen bovenaan de pagina. */
(function () {
  'use strict';
  const K = window.Klank, B = window.Band, { $, INKT, doek, golf, teken, loop, stil } = window.Teken;
  const NAAM = { ruw: 'Ruw', geedit: 'Geëdit', gemixt: 'Gemixt', gemasterd: 'Gemasterd' }, STAP = { ruw: null, geedit: 'edit', gemixt: 'mix', gemasterd: 'master' };
  const WAT = { ruw: 'De eerste take, precies zoals gespeeld. Alle sporen even hard, alles in het midden.', geedit: 'De beste zinnen zijn gekozen, valse noten bijgesteld en de aanslagen vallen samen.', gemixt: 'Elk instrument heeft een eigen plek, sterkte en ruimte.', gemasterd: 'Hetzelfde nummer, harder en afgewerkt, klaar om uit te brengen.' };
  $('standen').innerHTML = Object.entries(NAAM).map(([k, n]) => `<button type="button" data-s="${k}">${n}</button>`).join('');
  const zet = () => { const lied = B.bezig && B.bezig.soort === 'lied'; [...$('standen').children].forEach(k => k.setAttribute('aria-pressed', k.dataset.s === B.stand)); $('speel').textContent = lied ? 'Stop' : 'Speel'; $('speel').setAttribute('aria-pressed', !!lied); const laadt = lied && B.bezig.laadt; $('versie').textContent = laadt ? 'Even rekenen' : B.stand === 'ruw' ? 'Zoals gespeeld' : (B.bezig && B.bezig.wie === 'jij') || B.geraakt[STAP[B.stand]] ? 'Jouw versie' : 'Voorbeeldversie'; $('kop-tekst').textContent = WAT[B.stand];
    document.querySelectorAll('#kop-standen button').forEach(k => k.setAttribute('aria-pressed', k.dataset.s === B.stand && lied)); };
  $('kop-standen').innerHTML = $('standen').innerHTML; let kies = B.stand;
  [$('standen'), $('kop-standen')].forEach(el => el.addEventListener('click', e => { const k = e.target.closest('[data-s]'); if (k) B.speel(k.dataset.s); }));
  $('speel').addEventListener('click', () => B.bezig && B.bezig.soort === 'lied' ? B.stop() : B.speel(B.stand)); B.luister.push(zet); zet();
  /* de vijf sporen als golven, met een streep waar je bent */
  let golven = null, bezig = ''; async function haal() { const s = B.stand === 'ruw' ? 'ruw' : 'geedit', e = B.wat(s, 'balk').e, sl = JSON.stringify(e); if (bezig === sl) return; bezig = sl; const g = {}; for (const n of B.NAMEN) g[n] = K.golf(await B.spoor(n, e), 420); if (bezig === sl) { golven = g; sporen(); } }
  function sporen() { const { c, b, h } = doek($('p-sporen')); if (!b) return; const H = h / 5, L = b < 600 ? 76 : 104, p = B.plek(); B.NAMEN.forEach((n, i) => { const [naam, kl] = K.SPOREN[n]; c.fillStyle = i % 2 ? '#fff' : '#f4f5fb'; c.fillRect(0, i * H, b, H); c.fillStyle = kl; c.fillRect(0, i * H + 3, 8, H - 6); c.fillStyle = INKT; c.fillText(naam, 16, i * H + H / 2 + 5); if (golven) golf(c, golven[n], L, i * H + H / 2, b - L - 6, H - 8, kl, { drums: 0.75, bas: 0.28, gitaar: 0.45, toetsen: 0.4, zang: 0.34 }[n]); }); if (p >= 0) { c.fillStyle = INKT; c.fillRect(L + p * (b - L - 6), 0, 3, h); } }
  B.luister.push(w => { if (w === 'speel' || w === 'raak') haal(); }); teken(sporen); setTimeout(haal, 60);
  loop($('p-sporen'), () => { if (B.plek() >= 0) sporen(); }); B.luister.push(w => { if (w === 'stop' || w === 'los') sporen(); });
  const balk = $('voortgang'); (function stap() { const p = B.plek(); balk.style.transform = `scaleX(${p < 0 ? 0 : p})`; setTimeout(() => requestAnimationFrame(stap), stil ? 500 : 30); })();
  addEventListener('keydown', e => { if (e.key === ' ' && e.target === document.body) { e.preventDefault(); $('speel').click(); } });
})();
