/* De letterruil: 26! sleutels, en toch te kraken door te tellen. */
(function () {
  'use strict';
  const { $, L, nl, zet, tekst, vak, GEHEIM, KLAAR, SLEUTEL, ORANJE, BLAUW, INKT } = T;
  const ZIN = 'WIE EEN TEKST LANG GENOEG BEKIJKT ZIET DAT SOMMIGE TEKENS STEEDS TERUGKOMEN HET TEKEN DAT HET VAAKST VOORKOMT IS BIJNA ALTIJD DE E DAARNA KOMEN DE N EN DE A ZO VERRAADT EEN GEHEIME BRIEF ZICHZELF ZONDER DAT IEMAND DE SLEUTEL HEEFT VERKLAPT';
  let tabel, terug, gok = [], kies = -1, hulp = 0;
  const letters = C.naar(ZIN), gebruikt = [...new Set(letters)];
  const plek = $('ruilbrief'), abc = $('ruil-abc');
  let nTel = new Array(26).fill(0);
  function nieuw() { tabel = C.schud(26); terug = C.omkeer(tabel); gok = new Array(26).fill(-1); kies = -1; hulp = 0; nTel = C.tel(C.ruil(letters, tabel)); teken(); }
  const vaak = (n) => n.map((v, i) => [v, i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]);
  function zetGok(g, k) { const oud = gok.indexOf(k); if (k >= 0 && oud >= 0) gok[oud] = -1; gok[g] = k; }
  const staven = zet('letterplaat', b => {
    const st = b / 26, h = 300, m = b < 520 ? 12 : 16, gv = vaak(nTel), nv = vaak(TAAL.letter), hoog = 96, mx = 20;
    let s = tekst(8, 20, 'In de geheime brief', { vet: true }) + tekst(8, h / 2 + 24, 'In gewoon Nederlands', { vet: true });
    gv.forEach((g, i) => { const p = 100 * nTel[g] / letters.length, z = Math.min(1, p / mx) * (hoog - 24); s += vak(i * st + 1.5, 128 - z, st - 3, z, g === kies ? SLEUTEL : ORANJE, 2) + tekst(i * st + st / 2, 144, L(g), { anker: 'middle', maat: m, vet: true, mono: true }); });
    nv.forEach((g, i) => { const z = TAAL.letter[g] / mx * (hoog - 24); s += vak(i * st + 1.5, 276 - z, st - 3, z, BLAUW, 2) + tekst(i * st + st / 2, 292, L(g), { anker: 'middle', maat: m, vet: true, mono: true }); });
    return { h, s };
  });
  function teken() {
    plek.innerHTML = ZIN.split(' ').map(w => '<span class="woord">' + Array.from(w, c => { const g = tabel[c.charCodeAt(0) - 65], k = gok[g]; return `<button type="button" class="paar${g === kies ? ' gekozen' : ''}" data-g="${g}" tabindex="-1" aria-hidden="true"><b>${L(g)}</b><i class="${k >= 0 ? 'vol' : ''}">${k >= 0 ? L(k) : ''}</i></button>`; }).join('') + '</span>').join('');
    $('ruil-kies').innerHTML = vaak(nTel).map(g => `<button type="button" data-g="${g}" aria-pressed="${g === kies}" aria-label="Geheime letter ${L(g)}${gok[g] >= 0 ? ', nu ' + L(gok[g]) : ', nog leeg'}">${L(g)}</button>`).join('');
    abc.innerHTML = Array.from({ length: 26 }, (_, k) => `<button type="button" data-k="${k}" class="${gok.includes(k) ? 'op' : ''}" aria-pressed="${kies >= 0 && gok[kies] === k}" aria-label="Wordt ${L(k)}"${kies < 0 ? ' disabled' : ''}>${L(k)}</button>`).join('');
    const juist = gebruikt.filter(c => gok[tabel[c]] === c), deel = letters.filter(c => gok[tabel[c]] === c).length / letters.length, vol = gebruikt.every(c => gok[tabel[c]] >= 0);
    $('ruil-tekst').textContent = juist.length === gebruikt.length ? `Gekraakt${hulp ? ` met ${hulp} ${hulp === 1 ? 'tip' : 'tips'}` : ' zonder tip'}. Je hebt geen enkele sleutel hoeven proberen.` : vol ? `Alles is ingevuld, maar ${gebruikt.length - juist.length} letters staan nog niet goed.` : kies >= 0 ? `${L(kies)} komt ${nTel[kies]} keer voor. Welke letter zou dat zijn?` : `Nog niets gekozen. ${nl(100 * deel)}% van de tekst staat goed.`;
    staven();
  }
  const kiesG = e => { const k = e.target.closest('[data-g]'); if (!k) return; kies = +k.dataset.g; const uit = e.currentTarget.id === 'ruil-kies'; teken(); if (uit) $('ruil-kies').querySelector(`[data-g="${kies}"]`).focus(); };
  plek.addEventListener('click', kiesG); $('ruil-kies').addEventListener('click', kiesG);
  abc.addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (!k || kies < 0) return; zetGok(kies, +k.dataset.k); teken(); });
  $('ruil-vul').addEventListener('click', () => { const nv = vaak(TAAL.letter); gok.fill(-1); vaak(nTel).forEach((g, i) => { gok[g] = nv[i]; }); teken(); });
  $('ruil-tip').addEventListener('click', () => { const g = kies >= 0 && gok[kies] !== terug[kies] && gebruikt.includes(terug[kies]) ? kies : vaak(nTel).find(x => gok[x] !== terug[x]); if (g === undefined) return; hulp++; zetGok(g, terug[g]); kies = g; teken(); });
  $('ruil-leeg').addEventListener('click', nieuw);
  nieuw();
})();
