/* Denken in de maat van een machine: elke tel een stuk persen terwijl er woord voor woord een verhaaltje langskomt.
   Het tempo is van ons: sneller dan bij Renault, en veel korter. */
(function () {
  'use strict';
  const { LICHT, LOOD, INKT, BLEEK, ROOD, WIT, tekst, lijn, pad, vak, zet, $ } = T;
  const VERHAAL = 'De portier heeft twee sleutels. De kleine past op de kast. De grote past nergens op. Toch draagt hij hem al elf jaar bij zich, want niemand heeft hem ooit gezegd dat hij weg mag.', W = VERHAAL.split(' ');
  const TEL = 1150, WOORD = 760; // milliseconden
  let staat = 'rust', tel = 0, geperst = false, goed = 0, mis = 0, kTel, kWoord, i = 0, dubbel = 0, gedaan = [];
  const teken = zet('persplaat', b => {
    const h = 190, m = b / 2, band = 150, d = geperst ? 88 : 46, s0 = Math.min(b * 0.24, 130);
    let s = tekst(16, 26, `goed ${goed}`, { vet: 1 }) + tekst(b - 16, 26, `gemist ${mis}`, { vet: 1, anker: 'end' });
    s += vak(m - 9, 0, 18, d, BLEEK) + vak(m - 40, d, 80, 26, LOOD, 3) + vak(0, band, b, 12, INKT);
    for (let j = -3; j <= 3; j++) { const x = m + j * s0, plat = j > 0 ? (gedaan.length ? gedaan[j - 1] : staat !== 'werk') : !j && geperst; if (j > 0 && staat === 'werk' && gedaan.length < j) continue; if (j || staat === 'werk') s += plat ? vak(x - 30, band - 12, 60, 12, LICHT, 2, INKT) : vak(x - 20, band - 28, 40, 28, WIT, 2, INKT); }
    return { h, s };
  });
  function volgende() { if (tel) { gedaan.unshift(geperst); if (geperst) goed++; else mis++; } tel++; geperst = false; teken(); }
  function begin() {
    stop(); staat = 'werk'; gedaan = []; tel = goed = mis = i = dubbel = 0; $('druk').disabled = false; $('pers-vraag').hidden = true; $('pers-start').textContent = 'Opnieuw'; $('pers-tekst').textContent = 'Pers elk stuk één keer en volg intussen het verhaal.'; $('woord').textContent = ''; $('druk').focus({ preventScroll: true });
    volgende(); kTel = setInterval(volgende, TEL); kWoord = setInterval(() => { if (i >= W.length) return klaar(); $('woord').textContent = W[i++]; }, WOORD);
  }
  function stop() { clearInterval(kTel); clearInterval(kWoord); }
  function klaar() { stop(); if (geperst) goed++; staat = 'rust'; geperst = false; $('druk').disabled = true; $('woord').textContent = ''; $('pers-vraag').hidden = false; $('pers-tekst').textContent = 'De tijd is om. Beantwoord dit zonder terug te kijken:'; teken(); }
  $('pers-start').addEventListener('click', begin);
  $('druk').addEventListener('click', () => { if (staat !== 'werk') return; if (geperst) { dubbel++; return; } geperst = true; teken(); });
  $('pers-lees').addEventListener('click', () => { stop(); staat = 'rust'; geperst = false; $('druk').disabled = true; $('pers-vraag').hidden = true; $('woord').textContent = ''; $('pers-tekst').textContent = VERHAAL; teken(); });
  $('pers-antwoord').addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return; const juist = k.dataset.a === '1', n = goed + mis, half = mis > n / 4; $('pers-vraag').hidden = true;
    $('pers-tekst').textContent = `${goed} van de ${n} stukken geperst. ` + (juist ? (half ? 'Je volgde het verhaal, maar miste daardoor veel stukken. In een fabriek waar je per stuk betaald wordt, had je vandaag te weinig verdiend.' : 'En het verhaal klopt ook. Dat lukt een halve minuut. Een werkdag telde duizenden stukken, en er werd bijgehouden hoeveel.') : 'Het antwoord was: omdat niemand hem heeft gezegd dat hij weg mag. ' + (half ? 'Handen en hoofd zaten elkaar in de weg.' : 'De handen hielden het bij en het verhaal glipte weg. Dat is precies de ruil die Weil beschrijft.'));
  });
})();
