/* De diagonaal: eerst als spel met twee tekens, dan met cijfers achter de komma. */
(function () {
  'use strict';
  const { $, keuze } = window.T, M = window.Model, N = 6;
  const munt = () => Math.random() < 0.5 ? 0 : 1, vorm = v => v === undefined || v === null ? '' : `<i class="t${v}"></i>`, naam = v => v === null || v === undefined ? 'leeg' : v ? 'dicht rondje' : 'open rondje';
  let rol = 'lijst', rijen, ant, ronde, over; const score = { lijst: 0, ontwijk: 0, winst: 0 };

  function begin() { rijen = Array.from({ length: N }, () => Array(N).fill(null)); ant = Array(N).fill(null); ronde = 0; over = false; if (rol === 'ontwijk') zetRij(); teken(); }
  /* de lijstmaker die de computer speelt: neemt over wat jij al hebt, en gokt de rest */
  function zetRij() { rijen[ronde] = Array.from({ length: N }, (_, i) => i < ronde ? ant[i] : munt()); }
  function klaar() { over = true; const raak = rijen.findIndex(r => M.zelfde(r, ant)); score[rol]++; if (rol === 'ontwijk' && raak < 0) score.winst++; return raak; }
  function teken() {
    let s = ''; const mijn = rol === 'lijst';
    rijen.forEach((r, i) => { s += `<b class="nr">${i + 1}</b>`; r.forEach((v, j) => { const zet = mijn && !over && i === ronde, k = `vakje${over && i === j ? ' diag' : ''}`; s += zet ? `<button type="button" class="${k}" data-j="${j}" aria-label="Rij ${i + 1}, plek ${j + 1}: ${naam(v)}">${vorm(v)}</button>` : `<span class="${k}${i === ronde && !over ? ' nu' : ''}" role="img" aria-label="${naam(v)}">${vorm(v)}</span>`; }); });
    s += `<b class="nr ster">${mijn ? 'mijn rij' : 'jouw rij'}</b>`; ant.forEach((v, j) => { s += `<span class="vakje ant${!mijn && !over && j === ronde ? ' nu' : ''}" role="img" aria-label="${naam(v)}">${vorm(v)}</span>`; });
    $('duel').innerHTML = s;
    const raak = over ? rijen.findIndex(r => M.zelfde(r, ant)) : -1, t = $('duel-tekst');
    if (over) t.textContent = mijn ? `Mijn rij staat niet in je lijst. Hij verschilt van rij 1 op plek 1, van rij 2 op plek 2, en zo verder langs de schuine lijn. ${score.lijst > 1 ? `Dat is ${score.lijst} keer op rij, en een andere lijst helpt niet.` : 'Probeer het gerust met een andere lijst.'}`
      : raak < 0 ? `Gewonnen: jouw rij staat niet in mijn lijst. Stand: ${score.winst} van de ${score.ontwijk}. ${score.winst > 1 ? 'Er is een manier die altijd werkt, en die staat onder dit spel uitgelegd.' : ''}` : `Mis: jouw rij is dezelfde als mijn rij ${raak + 1}. Op plek ${raak + 1} had je het andere teken moeten kiezen.`;
    else t.textContent = mijn ? `Vul rij ${ronde + 1} in door op de vakjes te tikken. Daarna zet ik één teken in mijn rij.` : `Mijn rij ${ronde + 1} staat er. Kies nu het teken voor plek ${ronde + 1} van jouw rij.`;
    $('duel-leg').hidden = over || !mijn; $('duel-gok').hidden = over || !mijn; $('duel-0').hidden = $('duel-1').hidden = over || mijn;
    $('duel-leg').disabled = mijn && !over && rijen[ronde].some(v => v === null);
  }
  $('duel').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const j = +b.dataset.j, v = rijen[ronde][j]; rijen[ronde][j] = v === null ? 0 : 1 - v; teken(); $('duel').querySelector(`[data-j="${j}"]`)?.focus(); });
  const verder = () => { ant[ronde] = 1 - rijen[ronde][ronde]; ronde++; if (ronde === N) klaar(); teken(); };
  $('duel-leg').addEventListener('click', verder);
  $('duel-gok').addEventListener('click', () => { rijen[ronde] = rijen[ronde].map(v => v === null ? munt() : v); teken(); });
  [0, 1].forEach(v => $('duel-' + v).addEventListener('click', () => { ant[ronde] = v; ronde++; if (ronde === N) klaar(); else zetRij(); teken(); }));
  $('duel-weer').addEventListener('click', begin);
  keuze($('rol'), { lijst: 'Jij maakt de lijst', ontwijk: 'Jij ontwijkt de lijst' }, 'lijst', k => { rol = k; begin(); });

  /* ---- getallen tussen 0 en 1 ---- */
  const C = 8, cijfer = () => Math.floor(Math.random() * 10); let L, bij = 0;
  const nieuw = () => { bij = 0; L = Array.from({ length: C }, () => Array.from({ length: C }, cijfer)); };
  function getallen(zeg) {
    const mis = M.ontbreekt(L);
    $('getallen').innerHTML = L.map((r, i) => `<b class="nr">${i + 1}</b><span class="nul">0,</span>` + r.map((v, j) => `<button type="button" class="cijf${i === j ? ' diag' : ''}" data-p="${i},${j}" aria-label="Getal ${i + 1}, cijfer ${j + 1}: ${v}">${v}</button>`).join('')).join('') + `<b class="nr ster">mist</b><span class="nul">0,</span>` + mis.map(v => `<span class="cijf ant">${v}</span>`).join('');
    $('getal-tekst').textContent = zeg || 'Tik op een cijfer om het te veranderen. Het paarse getal krijgt een 5 op elke plek, behalve waar op de schuine lijn al een 5 staat: daar komt een 4. Zo verschilt het altijd van elk getal op de lijst.';
  }
  $('getallen').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const [i, j] = b.dataset.p.split(',').map(Number); L[i][j] = (L[i][j] + 1) % 10; getallen(); $('getallen').querySelector(`[data-p="${i},${j}"]`).focus(); });
  $('getal-nieuw').addEventListener('click', () => { nieuw(); getallen(); });
  $('getal-bij').addEventListener('click', () => { const m = M.ontbreekt(L); L = [m, ...L.slice(0, C - 1)]; bij++; getallen(`Het ontbrekende getal staat nu bovenaan en alles schuift een plek op, zoals in het hotel. En meteen ontbreekt er een ander${bij > 1 ? `, voor de ${bij}e keer` : ''}.`); });
  nieuw(); getallen();
})();
