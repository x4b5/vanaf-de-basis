/* Een taalapp ontwerpen: waar geef je punten voor? En dezelfde week, verteld als winst of als verlies. */
(function () {
  'use strict';
  const { $, GOUD, BLAUW, ROOD, INKT, BLEEK, WIT, RAND, nl, reeks, vak, tekst, ster, zegel, zet, schuif, keuze } = G;
  let regel = 'geen'; const wrd = n => nl(n) + (Math.round(n) === 1 ? ' woord' : ' woorden');
  const trek = schuif('trek', n => n + '%', () => teken());
  const teken = zet('kimplaat', b => {
    const u = R.kim(regel, trek.v / 100), w = b - 32 - 70, eigen = regel === 'geen' ? 1 : 1 - trek.v / 100; let t = '';
    t += tekst(16, 30, 'Waar Kims tijd heen gaat', { vet: true }) + vak(16, 40, (b - 32) * eigen, 34, BLAUW, 3) + vak(16 + (b - 32) * eigen, 40, (b - 32) * (1 - eigen), 34, GOUD, 3);
    if (eigen > 0.3) t += tekst(28, 62, 'eigen plan', { kleur: '#fff', vet: true });
    if (1 - eigen > 0.3) t += tekst(b - 28, 62, 'jacht op punten', { anker: 'end', vet: true });
    t += tekst(16, 112, 'Woorden die na een maand blijven hangen', { vet: true }) + vak(16, 122, w, 34, WIT, 3) + vak(16, 122, w * u.woorden / 120, 34, BLAUW, 3) + tekst(16 + w * u.woorden / 120 + 10, 146, nl(u.woorden), { vet: true, maat: 18 });
    const x9 = 16 + w * 90 / 120; t += `<path d="M${x9} 118v42" stroke="${INKT}" stroke-width="2" stroke-dasharray="4 4"/>` + tekst(x9, 178, 'zonder punten: 90', { anker: 'middle', maat: 14 });
    $('kim-tekst').textContent = regel === 'geen' ? 'Zonder punten volgt Kim een eigen plan, met wat nieuwe en wat oude woorden: 90 blijven hangen.'
      : !trek.v ? 'Kim geeft niets om punten. Dan maakt je regel ook niets uit.'
      : `De snelste route naar punten is nu: ${u.werk.naam}. ` + (u.woorden < 89.5 ? `Kim houdt ${wrd(90 - u.woorden)} minder over dan zonder punten, terwijl de puntenteller stijgt.` : `Daar leert Kim ook het meest van: ${wrd(u.woorden - 90)} meer dan zonder punten. Deze regel beloont dus wat je echt wilt bereiken.`);
    return { h: 192, s: t };
  });
  keuze('regel', v => { regel = v; teken(); });

  // de week van STEP UP: 70 punten vooraf, 10 eraf per gemiste dag
  const dag = reeks(7, i => i !== 2 && i !== 5), knop = [...document.querySelectorAll('.week button')];
  const tekenWeek = zet('weekplaat', b => {
    const punt = dag.filter(Boolean).length * 10, smal = b < 560, w = smal ? b - 32 : (b - 56) / 2; let t = '';
    [['Je verdient 10 punten per gehaalde dag', GOUD, true], ['Je hebt er 70, elke gemiste dag kost er 10', ROOD, false]].forEach(([z, k, winst], j) => {
      const x = smal ? 16 : 16 + j * (w + 24), y = smal ? j * 116 : 0, st = w / 7;
      t += tekst(x, y + 30, z, { vet: true, maat: smal && b < 360 ? 14 : 15 }) + dag.map((d, i) => { const zx = x + i * st + 3, zz = Math.min(st - 6, 44); return d ? zegel(zx, y + 44, zz, zz, GOUD) : winst ? vak(zx + 2, y + 46, zz - 4, zz - 4, WIT, 3, `stroke="${BLEEK}" stroke-width="2" stroke-dasharray="4 4"`) : zegel(zx, y + 44, zz, zz, BLEEK) + `<path d="M${zx + 6} ${y + 50}l${zz - 12} ${zz - 12}m0 ${12 - zz}l${12 - zz} ${zz - 12}" stroke="${ROOD}" stroke-width="4" stroke-linecap="round"/>`; }).join('');
      t += tekst(x, y + 112, winst ? `${punt} verdiend` : `${70 - punt} verloren, ${punt} over`, { maat: 16, vet: true });
    });
    $('week-tekst').textContent = punt === 70 ? 'Alles gehaald. In beide verhalen sta je op 70.' : `In beide verhalen eindig je op ${punt} punten. Alleen het rechterverhaal laat je zien wat je kwijt bent.`.replace('rechterverhaal', smal ? 'onderste verhaal' : 'rechterverhaal');
    return { h: smal ? 244 : 128, s: t };
  });
  knop.forEach((k, i) => { k.setAttribute('aria-pressed', dag[i]); k.addEventListener('click', () => { dag[i] = !dag[i]; k.setAttribute('aria-pressed', dag[i]); tekenWeek(); }); });
})();
