/* Tien munten verdelen: eerst als aanbieder, dan als ontvanger, dan zonder dat de ander iets te zeggen heeft. Daaronder de pot met vier mensen. */
(function () {
  'use strict';
  const { $, INK, JIJ, REKEN, ANDER, WINST, VERLIES, BLEEK, GRIJS, WIT, svg, zeg, lijn, vlak, stip, balk, opnieuw, getal, kaartjes, schuif, balken } = window.Teken;
  const plaat = $('p-delen'), sb = schuif('bod', v => `${v} van de 10`, () => munten()); let stap = 0, bod = null, neem = null, gift = null;
  const munten = opnieuw(() => {
    const b = svg(plaat, 150), n = stap === 1 ? 8 : 10 - sb.v, r = Math.min(13, b / 34), hoofd = (x, k, t, a) => stip(x, 34, 17, k, INK, 2.5) + vlak(`M${x - 27} 92c0-44 54-44 54 0Z`, k, INK, 2.5) + zeg(t, x + (a === 'start' ? -27 : 27), 116, { anker: a, vet: true });
    const jij = stap === 1 ? 'r' : 'l', L = 30, R = b - 30; let s = hoofd(L, jij === 'l' ? JIJ : ANDER, jij === 'l' ? 'jij' : 'de ander', 'start') + hoofd(R, jij === 'r' ? JIJ : ANDER, jij === 'r' ? 'jij' : 'de ander', 'end');
    const plek = (i, links, tel) => { const kol = i % 5, rij = Math.floor(i / 5), w = r * 2 + 3; return [links ? 76 + kol * w + r - 8 : b - 76 - kol * w - r + 8, 36 + rij * (w + 4)]; };
    for (let i = 0; i < 10; i++) { const links = i < n, [x, y] = plek(links ? i : i - n, links); s += stip(x, y, r, '#ffe28a', INK, 2) + (r > 12.5 ? zeg('1', x, y + r * .4, { anker: 'middle', maat: 14, vet: true }) : ''); }
    plaat.innerHTML = s + zeg(`${n}`, 76, 146, { vet: true, maat: 18 }) + zeg(`${10 - n}`, b - 76, 146, { vet: true, maat: 18, anker: 'end' });
  });
  function scherm() {
    $('delen-schuif').hidden = stap === 1 || stap === 3; $('delen-keus').hidden = stap !== 1; $('delen-doe').hidden = stap === 1 || stap === 3; $('delen-doe').textContent = stap === 0 ? 'Doe dit bod' : 'Zo verdeel ik het';
    $('delen-vraag').textContent = ['1. Jij verdeelt. De ander mag weigeren, en dan krijgen jullie allebei niets.', '2. Nu is het andersom. Iemand houdt er 8 en biedt jou er 2.', '3. Je verdeelt weer, maar nu heeft de ander niets te zeggen.', 'Alle drie gedaan.'][stap]; munten();
  }
  $('delen-doe').addEventListener('click', () => {
    if (stap === 0) { bod = sb.v; const p = Math.round(M.weiger(bod) * 20) * 5; $('delen-tekst').textContent = p < 5 ? 'Bijna niemand weigert dit bod.' : `Van de 100 mensen zouden er naar schatting ${p} weigeren.` + (p > 40 ? ' Ze hebben dan liever niets dan een bod dat ze oneerlijk vinden.' : ''); stap = 1; }
    else { gift = sb.v; $('delen-tekst').textContent = gift < bod ? `Je gaf er nu ${bod - gift} minder. Waarschijnlijk bood je eerst meer omdat de ander toen kon weigeren.` : gift === bod ? 'Je gaf precies evenveel, ook nu de ander niets kon doen. Angst voor een weigering speelde dus geen rol.' : 'Je gaf nu zelfs meer dan toen de ander kon weigeren.'; stap = 3; $('delen-uit').hidden = false; $('delen-opnieuw').hidden = false; staaf(); window.Bewaar.zet('delen', [bod, neem, gift]); }
    scherm();
  });
  kaartjes($('delen-keus'), [['Aannemen', 'Jij 2, de ander 8'], ['Weigeren', 'Allebei niets']], i => { neem = i === 0; stap = 2; $('delen-tekst').textContent = neem ? 'De rekenaar zou ook aannemen: 2 is meer dan niets. Bij zulke lage biedingen weigert ongeveer de helft van de mensen.' : 'Je betaalde 2 munten om de ander te straffen. Voor de rekenaar is dat onzin, maar ongeveer de helft van de mensen doet het.'; [...$('delen-keus').children].forEach(k => k.setAttribute('aria-pressed', false)); sb.v = 0; scherm(); });
  const staaf = opnieuw(() => { if (stap !== 3) return; balken($('p-gift'), [['Ander mag weigeren: gemiddeld bod', 40, ANDER, '40%'], ['Ander heeft niets te zeggen: gemiddelde gift', 28.35, ANDER, '28%'], ['Aandeel mensen dat dan niets geeft', 36.1, '#c79ad4', '36%'], ['Aandeel mensen dat dan de helft geeft', 16.7, '#c79ad4', '17%']], 100); });
  $('delen-opnieuw').addEventListener('click', () => { stap = 0; sb.v = 0; $('delen-uit').hidden = true; $('delen-opnieuw').hidden = true; $('delen-tekst').textContent = 'Schuif, en doe je bod.'; scherm(); }); scherm();

  // gemiddeld bod op verschillende plekken
  opnieuw(() => balken($('p-wereld'), [['Machiguenga, Peru', 26], ['Quichua, Ecuador', 27], ['Hadza, klein kamp, Tanzania', 27], ['Gnau, Papoea-Nieuw-Guinea', 38], ['Hadza, groot kamp, Tanzania', 40], ['Au, Papoea-Nieuw-Guinea', 43], ['Lamalera, Indonesië', 58]].map(([n, v]) => [n, v, ANDER, v + '%']), 100, { hoog: 50 }));

  // de pot
  const RONDES = 5, pot = $('p-pot'), si = schuif('inleg', v => `${v} van je 20 munten`, () => {}); let boete = false, anderen, reeks, geld;
  const begin = () => { anderen = M.potBegin(); reeks = []; geld = 0; $('pot-tekst').textContent = boete ? 'Nu zijn er boetes. Wie minder inlegt dan de rest, krijgt er automatisch een, en die is hoger naarmate het verschil groter is. In de echte proef deelden spelers de boetes zelf uit en betaalden ze daar ook voor.' : 'Kies je inleg voor ronde 1. De anderen kiezen tegelijk met jou.'; $('pot-leg').hidden = false; $('pot-boete').hidden = true; $('pot-opnieuw').hidden = true; potje(); };
  const oud = [null, null];
  const potje = opnieuw(() => {
    if (!reeks) return; const b = svg(pot, 260), x = i => 40 + (b - 60) * (i + .5) / RONDES, y = v => 214 - 9.2 * v, br = Math.min(20, (b - 60) / RONDES / 5);
    let s = [0, 10, 20].map(v => lijn(`M36 ${y(v)}H${b - 8}`, '#ddd6c4', 1.5) + zeg(v, 28, y(v) + 5, { anker: 'end', maat: 14 })).join('') + zeg('munten in de pot', 0, 14, { maat: 14 });
    for (let i = 0; i < RONDES; i++) s += zeg(b < 480 ? i + 1 : `ronde ${i + 1}`, x(i), 236, { anker: 'middle', maat: 14 });
    if (boete && oud[0]) s += lijn(oud[0].map((g, i) => `${i ? 'L' : 'M'}${x(i)} ${y(g)}`).join(''), GRIJS, 3, 'stroke-dasharray="5 6"');
    reeks.forEach((r, i) => { r.alle.forEach((c, j) => { s += balk(x(i) + (j - 2) * (br + 2), Math.min(y(c), y(0) - 2), br, Math.max(2, y(0) - y(c)), j ? ANDER : JIJ, 2, j ? '' : `stroke="${INK}" stroke-width="1.5"`); }); });
    pot.innerHTML = s + zeg('geel: jij, paars: de anderen' + (boete && oud[0] ? ', streep: zonder boete' : ''), b - 8, 256, { anker: 'end', maat: 14 });
  });
  $('pot-leg').addEventListener('click', () => {
    const alle = [si.v, ...anderen], r = M.potRonde(si.v, anderen, boete); reeks.push({ alle, gem: r.gem }); geld += r.uit[0]; anderen = r.volgende; const n = reeks.length;
    let t = `Ronde ${n}: jij houdt ${getal(r.uit[0], 0)} munten over.` + (r.straf[0] >= .5 ? ` De boete kostte je er ${getal(r.straf[0])}.` : '');
    const slot = alle.slice(1).reduce((a, c) => a + c, 0) / 3; if (n === RONDES) { oud[boete ? 1 : 0] = reeks.map(q => q.gem); t += boete ? ` Samen ${getal(geld)} munten in vijf rondes. De anderen legden aan het eind gemiddeld ${getal(alle.slice(1).reduce((a, c) => a + c, 0) / 3)} van de 20 in.` : ` Samen ${getal(geld)} munten in vijf rondes. De anderen begonnen gemiddeld op 10 en leggen nu ${getal(slot)} in.` + (slot < 9.5 ? ' Wie ziet dat anderen minder inleggen, legt zelf ook minder in.' : ' Jouw inleg hield de groep bij elkaar.'); $('pot-leg').hidden = true; $('pot-boete').hidden = boete; $('pot-opnieuw').hidden = false; window.Bewaar.zet(boete ? 'potboete' : 'pot', Math.round(reeks.reduce((a, q) => a + q.alle[0], 0) / RONDES)); }
    $('pot-tekst').textContent = t; potje();
  });
  $('pot-boete').addEventListener('click', () => { boete = true; begin(); }); $('pot-opnieuw').addEventListener('click', () => { boete = false; begin(); }); begin();
})();
