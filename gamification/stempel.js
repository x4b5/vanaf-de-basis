/* Twee keer stempelen zolang je zin hebt: eerst kaal, dan met een spellaag. Sanne bestaat niet en schuift met je mee. */
(function () {
  'use strict';
  const { $, GOUD, BLAUW, ROOD, INKT, BLEEK, WIT, KAART, nl, reeks, vak, rond, lijn, tekst, ster, zegel, zet } = G;
  let ronde = 1, n = 0, sanne = 3, inhaal = 0; const uit = [0, 0];
  const NIVEAU = ['Beginner', 'Stempelaar', 'Meester', 'Grootmeester', 'Legende'];
  const niveau = () => Math.min(4, Math.floor(n / 10));
  const teken = zet('stempelplaat', b => {
    const smal = b < 560, kol = smal ? 5 : 10, m = 16, stap = (b - 2 * m) / kol, z = Math.min(stap - 10, 76), rijen = smal ? 4 : 2, vol = kol * rijen;
    const spel = ronde === 2, klaar = ronde === 3; let s = '', y = 20;
    if (klaar) {
      const top = Math.max(...uit, 1), w = b - 2 * m - 60;
      [['Kaal', uit[0], BLAUW], ['Met spellaag', uit[1], GOUD]].forEach(([t, v, k], i) => { const yy = 40 + i * 66; s += tekst(m, yy - 8, t, { vet: true }) + vak(m, yy, Math.max(3, w * v / top), 26, k, 4) + tekst(m + Math.max(3, w * v / top) + 10, yy + 20, nl(v), { vet: true, maat: 18 }); });
      return { h: 170, s };
    }
    if (spel) {
      s += tekst(m, y + 14, NIVEAU[niveau()], { titel: true, maat: 17 }) + vak(m, y + 26, b - 2 * m, 14, BLEEK, 7) + vak(m, y + 26, (b - 2 * m) * (niveau() === 4 ? 1 : (n % 10) / 10), 14, GOUD, 7) + tekst(b - m, y + 14, nl(n * 10) + ' punten', { anker: 'end', vet: true });
      y += 58;
    }
    // op een volle kaart begint de volgende
    const blad = Math.floor(Math.max(0, n - 1) / vol), op = n - blad * vol;
    s += reeks(vol, i => { const x = m + (i % kol) * stap + (stap - z) / 2, yy = y + Math.floor(i / kol) * (z + 12), raak = i < op, tien = spel && (blad * vol + i + 1) % 10 === 0;
      return raak ? zegel(x, yy, z, z, spel ? GOUD : BLAUW) + (tien ? ster(x + z / 2, yy + z / 2 + 1, z * 0.36, WIT) : rond(x + z / 2, yy + z / 2, z * 0.2, spel ? INKT : WIT)) : vak(x + 3, yy + 3, z - 6, z - 6, WIT, 4, `stroke="${tien ? INKT : BLEEK}" stroke-width="2" stroke-dasharray="5 5"`) + (tien ? ster(x + z / 2, yy + z / 2 + 1, z * 0.26, WIT, BLEEK) : ''); }).join('');
    y += rijen * (z + 12) + 6;
    if (spel) {
      const w = b - 2 * m - 130, top = Math.max(sanne, 12);
      [['Sanne', sanne, ROOD], ['Jij', n, INKT]].sort((a, c) => c[1] - a[1]).forEach(([t, v, k], i) => { const yy = y + i * 28; s += tekst(m, yy + 16, `${i + 1}. ${t}`, { vet: true }) + vak(m + 86, yy + 3, Math.max(3, w * v / top), 16, k, 3) + tekst(m + 94 + Math.max(3, w * v / top), yy + 16, nl(v)); });
      y += 62;
    }
    return { h: y + 4, s };
  });
  const zeg = t => { $('stempel-tekst').textContent = t; };
  const af = $('stempel-af'), stempel = $('stempel');
  stempel.addEventListener('keydown', e => { if (e.repeat) e.preventDefault(); });
  stempel.addEventListener('click', () => {
    n++; af.disabled = false;
    if (ronde === 2) {
      if (n >= sanne - 1 && n % 10 !== 0) { sanne = n + 2; inhaal++; }
      if (n === sanne) sanne = n + 1;
      zeg(n % 10 === 0 && n <= 40 ? `Nieuw niveau: ${NIVEAU[niveau()]}!` : sanne - n === 1 ? 'Nog één stempel en je staat gelijk met Sanne.' : `Sanne ligt ${sanne - n} stempels voor.`);
    }
    teken();
  });
  af.addEventListener('click', () => {
    uit[ronde - 1] = n; af.disabled = true;
    if (ronde === 1) { ronde = 2; n = 0; sanne = 3; zeg(`Je stopte na ${nl(uit[0])}. Nu precies hetzelfde werk, met punten, niveaus en een ranglijst. Weer zolang je zin hebt.`); }
    else {
      ronde = 3; stempel.hidden = true; af.hidden = true; $('stempel-weer').hidden = false; $('stempel-na').hidden = false;
      const [a, c] = uit;
      zeg(`Aantal stempels zonder spel: ${nl(a)}. Aantal met punten en een ranglijst: ${nl(c)}. ` + (c > a ? 'De stempels deden niets, ook in de tweede ronde niet. Toch ging je langer door.' : c < a ? 'Bij jou werkten de punten en de ranglijst niet. Dat kan: een deel van de mensen haakt juist af op punten.' : 'Geen verschil dus. Ook dat komt voor.') + (inhaal ? ` Sanne, je tegenstander op de ranglijst, bestaat niet. Ze schoof ${inhaal === 1 ? 'één keer' : nl(inhaal) + ' keer'} op, telkens als jij in de buurt kwam.` : ' Sanne, je tegenstander op de ranglijst, bestaat niet. Was je dichterbij gekomen, dan was ze opgeschoven.'));
    }
    teken();
  });
  $('stempel-weer').addEventListener('click', () => { ronde = 1; n = 0; inhaal = 0; stempel.hidden = af.hidden = false; af.disabled = true; $('stempel-weer').hidden = true; zeg('Stempel zolang je zin hebt en druk dan op ‘Genoeg’.'); teken(); stempel.focus(); });
})();
