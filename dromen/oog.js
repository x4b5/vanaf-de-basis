/* Lees het antwoord van een slaper. Eén som komt uit de studie, de sporen zijn nagemaakt. */
(function () {
  'use strict';
  const T = window.Teken, M = window.Model, { $, INK, ROZE, BLAUW, GEEL, GROEN, ROOD, GRIJS, svg, zeg, lijn, balk, stip, kromme, opnieuw, keuze } = T, B = window.Bewaar;
  const R = [
    { som: '8 − 6', spoor: { paren: 2, zaad: 4 }, goed: 2, na: 'Twee keer heen en weer: 2. Dit is de som die een Amerikaanse deelnemer van 19 in zijn slaap goed beantwoordde, binnen drie seconden.' },
    { som: '1 + 2', spoor: { paren: 3, zaad: 9, ruis: .13 }, goed: 3, na: 'Drie keer heen en weer: 3, en dus goed.' },
    { som: '3 − 2', spoor: { paren: 0, zaad: 13, ruis: .16 }, goed: 5, na: 'Alleen het gewone trillen van de ogen in REM-slaap. Geen antwoord. Dat was in het onderzoek verreweg de meest voorkomende uitkomst.' },
    { som: '4 − 0', spoor: { paren: 4, zaad: 21, ruis: .1 }, goed: 4, na: 'Vier keer: 4. In Duitsland hoorde een slaper zo’n som als ‘4 plus 0’. Het antwoord klopte toevallig toch.' },
    { som: '2 + 1', spoor: { paren: 3, zaad: 32, ruis: .3, sterkte: .62, slap: .95 }, goed: 6, na: 'Dit begint als een teken en zakt weg. Zijn het er twee of drie? Zulke tekens telden in het onderzoek als onduidelijk.' }];
  let nr = 0, score = 0, klaar = false; const knoppen = $('oog-keus'), verder = $('oog-verder');
  const zet = keuze(knoppen, ['0', '1', '2', '3', '4', 'geen antwoord', 'onduidelijk'], k => {
    if (klaar) return; klaar = true; const r = R[nr], ok = k === r.goed; if (ok) score++; $('oog-tekst').textContent = (ok ? 'Goed gelezen. ' : 'Niet goed gelezen. ') + r.na; [...knoppen.children].forEach(b => { b.disabled = true; }); verder.hidden = false; verder.textContent = nr < R.length - 1 ? 'Volgende slaper' : 'Begin opnieuw'; if (nr === R.length - 1) { B.zet('oog', score); $('oog-tekst').textContent += ` Je las ${score} van de ${R.length} sporen goed.`; }
  });
  verder.addEventListener('click', () => { nr = (nr + 1) % R.length; if (!nr) score = 0; klaar = false; zet(-1); [...knoppen.children].forEach(b => { b.disabled = false; }); verder.hidden = true; teken(); vraag(); });
  const vraag = () => { $('oog-som').textContent = `Slaper ${nr + 1} van ${R.length}. De vraag was: ${R[nr].som}.`; $('oog-tekst').textContent = 'Eén keer naar links en terug naar rechts is 1. Tel de paren.'; };
  function teken() {
    const el = $('p-oog'), h = 200, W = svg(el, h), sp = M.oogspoor(R[nr].spoor), X = i => 8 + (W - 16) * i / sp.length, Y = v => 104 - v * 62;
    el.innerHTML = balk(0, 0, W, h, '#fff', 4) + lijn(`M8 104H${W - 8}`, '#dccfe0', 1.5, 'stroke-dasharray="4 6"') + zeg('links', 10, 26, { maat: 14 }) + zeg('rechts', 10, 190, { maat: 14 }) + lijn(kromme(sp.map((v, i) => [X(i), Y(v)])), BLAUW, 2.5);
  }
  opnieuw(teken); vraag();
  // 158 pogingen als stippen
  opnieuw(() => {
    const el = $('p-pogingen'), G = [[29, GROEN, 'goed'], [5, ROOD, 'fout'], [28, GEEL, 'onduidelijk'], [96, '#e3d9e6', 'geen antwoord']], b = el.getBoundingClientRect().width || 600, per = b < 520 ? 16 : 32, stap = b / per, rijen = Math.ceil(158 / per), leg = b < 520 ? 56 : 32, W = svg(el, rijen * stap + leg + 8); let s = '', i = 0;
    G.forEach(([n, k]) => { for (let j = 0; j < n; j++, i++) s += stip((i % per + .5) * stap, (Math.floor(i / per) + .5) * stap, stap * .36, k, INK, 1.2); });
    G.forEach(([n, k, t], j) => { const kol = b < 520 ? 2 : 4, x = (j % kol) * W / kol, y = rijen * stap + 24 + Math.floor(j / kol) * 26; s += stip(x + 9, y - 5, 7, k, INK, 1.2) + zeg(`${n} ${t}`, x + 22, y, { maat: 14.5 }); }); el.innerHTML = s;
  });
})();
