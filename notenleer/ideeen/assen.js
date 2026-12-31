/* Het assenstelsel van Lendvai: elk akkoord in een rij vervangen door een van zijn drie tegenpolen. */
(function () {
  'use strict';
  const S = window.Schrift, L = window.Leer, B = window.Beeld, K = window.Klank, R = window.Regels, { $ } = S, KL = { T: '#d92b1f', S: '#2f8f3a', D: '#3f52d9' }, NAAM = { T: 'Thuis', S: 'Weg', D: 'Spanning' };
  const ROL = ['T', 'S', 'D', 'T']; let keus = [0, 0, 0, 0]; const ak = i => R.PC[R.ASSEN[ROL[i]][keus[i]]] + (ROL[i] === 'D' ? ':7' : ''), rij = () => ROL.map((_, i) => ak(i));
  function assen() {
    B.kring($('p-assen'), { orde: 'kwint', vormen: Object.keys(KL).map(k => ({ punten: R.ASSEN[k], kleur: KL[k] })), dik: ROL.map((r, i) => R.ASSEN[r][keus[i]]) }); const q = B.reeks(rij()); B.banen($('p-assenrij'), q.groepen, { namen: q.namen, onder: ROL.map(r => NAAM[r].toLowerCase()), bas: q.basnaam });
    $('assen-keus').innerHTML = ROL.map((r, i) => `<div class="as-${r}"><b>${i + 1}. ${NAAM[r]}</b><div class="rij">${R.ASSEN[r].map((pc, k) => `<button type="button" data-i="${i}" data-k="${k}" aria-pressed="${keus[i] === k}">${R.PC[pc]}${r === 'D' ? '7' : ''}</button>`).join('')}</div></div>`).join('');
    const anders = keus.filter(k => k).length, d = keus[2]; $('assen-tekst').textContent = !anders ? 'De gewone rij: C, F, G7, C. Vervang er één.' : (keus[0] === keus[3] ? '' : 'Je eindigt ergens anders dan je begon. ') + (d === 2 && keus[3] === 0 ? 'Des7 naar C is de tritonusvervanger uit deel 2. ' : '') + `${anders === 1 ? 'Eén akkoord is' : `${['', '', 'Twee', 'Drie', 'Vier'][anders]} akkoorden zijn`} vervangen door een andere hoek van hetzelfde vierkant. Hoor je nog waar de rij thuis is, van huis gaat en spanning geeft?`;
  }
  $('assen-keus').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const { i, k } = b.dataset; keus[i] = +k; K.stop(); assen(); const g = L.ligging(ak(+i)); K.een([L.bas([ak(+i)])[0], ...g.map(n => n.m)], 1); $('assen-keus').querySelector(`[data-i="${i}"][data-k="${k}"]`).focus(); });
  $('assen-gok').addEventListener('click', () => { K.stop(); const oud = keus.join(); do keus = keus.map(() => Math.floor(Math.random() * 4)); while (keus.join() === oud); assen(); }); $('assen-nul').addEventListener('click', () => { K.stop(); keus = [0, 0, 0, 0]; assen(); }); S.opnieuw(assen); B.reeksKnop($('hoor-assen'), () => ({ ...B.reeks(rij()), el: $('p-assenrij') }));
  // één verminderd akkoord lost in vier richtingen op
  const VAN = [59, 65, 68, 74], DOEL = { C: [60, 64, 67, 72], Es: [58, 63, 67, 75], Fis: [58, 66, 70, 73], A: [57, 64, 69, 73] }; let doel = 'C'; const vier = () => ({ groepen: [VAN, DOEL[doel]].map(g => g.map(m => R.toon(m))), namen: ['Bdim7', doel], el: $('p-deur'), bas: [47, L.bas([doel])[0]] });
  const tDeur = () => { const q = vier(); B.banen($('p-deur'), q.groepen, { namen: q.namen }); $('deur-tekst').textContent = `Naar ${doel} bewegen de vier stemmen samen ${L.weg(...q.groepen)} halve tonen. Bij de andere drie akkoorden is dat precies evenveel.`; }; S.keuze($('deur'), Object.fromEntries(Object.keys(DOEL).map(d => [d, d])), k => { doel = k; K.stop(); tDeur(); }, doel); S.opnieuw(tDeur); B.reeksKnop($('hoor-deur'), vier);
})();
