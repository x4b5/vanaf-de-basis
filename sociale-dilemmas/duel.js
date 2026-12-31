/* Het herhaalde prisoner's dilemma: zelf spelen tegen een onbekende, en een toernooi tussen vijf strategieën. */
(function () {
  'use strict';
  const { K, $, nl, pad, streep, rond, vak, tekst, doek, pion, keuze, schuif, opnieuw, wand, plank, staaf, gleuf, toon: tint } = T, S = M.STRAT, sleutels = Object.keys(S);
  const UITLEG = { trouw: 'werkt altijd samen, wat je ook doet', pakker: 'verraadt je altijd', echo: 'begint aardig en doet daarna wat jij de vorige ronde deed', mild: 'doet na wat jij de vorige ronde deed, maar laat één op de drie keer een verraad passeren', wrok: 'werkt samen tot de eerste keer dat jij verraadt, en daarna nooit meer' };

  /* ---------- zelf spelen ---------- */
  let wie, rij, rondes, geraden, vorige = [];
  const svg = $('p-duel'), tel = i => rij.reduce((t, z) => t + (z[i] === z[1 - i] ? (z[i] ? 3 : 1) : z[i] ? 0 : 5), 0);
  function begin() { let rest = sleutels.filter(s => !vorige.includes(s)); if (!rest.length) { vorige = []; rest = sleutels; } wie = rest[Math.floor(Math.random() * rest.length)]; vorige.push(wie); rij = []; rondes = 9 + Math.floor(Math.random() * 4); geraden = null; toon(); }
  function zet(mee) {
    if (rij.length >= rondes) return; const s = S[wie], l = rij[rij.length - 1];
    const p = !l ? s.eerst : wie === 'wrok' ? (rij.every(z => z[0]) ? 1 : 0) : s.p[l[1] ? (l[0] ? 0 : 1) : (l[0] ? 2 : 3)];
    rij.push([mee, Math.random() < p]); toon();
  }
  function teken() {
    const b = doek(svg, 178), m = 78, st = (b - m - 8) / 12, s = Math.min(46, st * 1.15); let u = '';
    [['Jij', 66], ['De ander', 146]].forEach(([t, y], i) => { u += wand(m - 4, y - 56, b - m, 62) + plank(m - 4, y + 2, b - m, 7) + tekst(0, y - 14, t, { aan: 'start', vet: 600, maat: 15 }) + tekst(0, y + 5, `${tel(i)} punten`, { aan: 'start', maat: 14 }); rij.forEach((z, j) => { u += pion(m + st * (j + 0.5), y + 2, s, !z[i], !i); }); });
    svg.innerHTML = u;
  }
  function toon() {
    teken(); const af = rij.length >= rondes, l = rij[rij.length - 1]; $('zet-mee').disabled = $('zet-pak').disabled = af; $('raad').hidden = !af || geraden !== null;
    let t;
    if (!l) t = 'Je speelt tegen de computer, die een vaste gewoonte volgt. Hoeveel rondes het duurt, weet je niet. Verzamel zo veel mogelijk punten.';
    else if (!af) t = l[0] ? (l[1] ? 'Jullie werkten allebei samen: 3 punten voor ieder.' : 'Jij werkte samen en werd verraden: 0 voor jou, 5 voor de ander.') : l[1] ? 'Jij verraadde iemand die samenwerkte: 5 voor jou, 0 voor de ander.' : 'Jullie verraadden elkaar allebei: 1 punt voor ieder.';
    else if (geraden === null) t = `Afgelopen na ${rondes} rondes. Jij hebt ${tel(0)} punten, de ander ${tel(1)}. Hadden jullie allebei elke ronde samengewerkt, dan had ieder er ${rondes * 3} gehad. Welke gewoonte had de ander? ‘Lik op stuk’ deed na wat jij de vorige ronde deed. ‘Vergevend’ ook, maar liet soms een verraad van jou passeren. ‘Eén kans’ werkte na jouw eerste verraad nooit meer samen.`;
    else t = `${geraden === wie ? 'Goed gezien.' : 'Dat was het niet.'} Dit was ‘${S[wie].naam}’: ${UITLEG[wie]}. ${{ trouw: 'Hier was steeds verraden het meest waard. Zo iemand nodigt uit tot misbruik.', pakker: 'Hier helpt alleen terugverraden. Meer dan 1 punt per ronde zit er niet in.', echo: 'Hier levert blijven samenwerken het meest op, want verraad krijg je een ronde later terug.', mild: 'Doordat hij een verraad soms laat passeren, houdt het terugslaan snel weer op.', wrok: 'Dat schrikt af, maar ook een vergissing is dan niet meer goed te maken.' }[wie]}`;
    $('duel-tekst').textContent = t;
  }
  $('zet-mee').addEventListener('click', () => zet(true)); $('zet-pak').addEventListener('click', () => zet(false)); $('duel-weer').addEventListener('click', begin);
  $('raad').innerHTML = sleutels.map(k => `<button type="button" data-g="${k}">${S[k].naam}</button>`).join('');
  $('raad').addEventListener('click', e => { const g = e.target.closest('[data-g]'); if (g) { geraden = g.dataset.g; toon(); $('duel-weer').focus(); } });
  begin(); addEventListener('resize', teken);

  /* ---------- wat doen echte mensen ---------- */
  const ECHT = [['Kandidaten in een tv-spel', 52.8], ['Studenten', 37], ['Vrouwen in de gevangenis', 56]];
  let gezien = false; const E = $('p-echt'), gok = schuif('gok', v => v + '%', () => { if (!gezien) tekenE(); });
  function tekenE() {
    const b = doek(E, gezien ? 216 : 76), X = v => 2 + (b - 4) * v / 100; let u = '';
    if (!gezien) u = staaf(2, 16, b - 4, 32, K.rood) + staaf(2, 16, X(gok.v) - 2, 32, K.blauw) + tekst(4, 70, 'werkt samen', { aan: 'start', maat: 14 }) + tekst(b - 4, 70, 'verraadt', { aan: 'end', maat: 14 });
    else { ECHT.forEach(([n, v], i) => { const y = 24 + i * 70; u += tekst(2, y - 6, n, { aan: 'start', vet: 600, maat: 15 }) + staaf(2, y, b - 4, 30, K.rood) + staaf(2, y, X(v) - 2, 30, K.blauw) + tekst(12, y + 21, `${nl(v)}%`, { aan: 'start', vet: 600, maat: 15, kleur: '#fff' }) + streep(X(gok.v), y - 3, X(gok.v), y + 33, 4, K.inkt); }); }
    E.innerHTML = u;
  }
  $('gok-toon').addEventListener('click', () => { gezien = true; $('gok').disabled = true; $('gok-toon').hidden = true; tekenE(); $('echt-tekst').textContent = `Jij gokte ${gok.v}% (de donkere streep). Blauw is samenwerken. Wie alleen naar zijn eigen winst kijkt, zou in een spel dat je één keer speelt altijd verraden. Toch werkte in deze groepen ruim een derde tot ruim de helft samen, ook toen er veel geld te winnen was.`; });
  opnieuw(tekenE);

  /* ---------- het toernooi ---------- */
  const KL = { trouw: '#8fc1f5', echo: '#1f6fd1', mild: '#4f9a2c', wrok: '#7b4a8c', pakker: '#d93a25' }, P = $('p-toernooi'), VOLG = ['trouw', 'mild', 'echo', 'wrok', 'pakker'];
  const sR = schuif('rondes', v => v === 1 ? '1 ronde' : `${v} rondes`, () => tekenT()), sF = schuif('fout', v => v ? `${v}% van de zetten` : 'nooit', () => tekenT());
  function tekenT() {
    const g = M.toernooi(sR.v, sF.v / 100), smal = P.clientWidth < 520, H = 300, b = doek(P, H), R = smal ? 4 : 196, y0 = H - 30, X = i => (b - R) * i / (g.length - 1), Y = v => y0 - (y0 - 6) * v, onder = g.map(() => 0), eind = g[g.length - 1]; let u = '';
    VOLG.forEach(n => { const j = sleutels.indexOf(n), bo = g.map((x, i) => onder[i] + x[j]); u += pad('M' + bo.map((v, i) => `${T.f1(X(i))} ${T.f1(Y(v))}`).join('L') + 'L' + onder.map((v, i) => `${T.f1(X(i))} ${T.f1(Y(v))}`).reverse().join('L') + 'Z', KL[n], 0) + pad('M' + bo.map((v, i) => `${T.f1(X(i))} ${T.f1(Y(v) + (v - onder[i] > 0.012 ? 2 : 0))}`).join('L'), 'none', eind[j] > 0.01 || g[4][j] > 0.03 ? 3 : 0, tint(KL[n], 0.45)); if (!smal && eind[j] > 0.045) u += tekst(b - R + 10, Y(onder[onder.length - 1] + eind[j] / 2) + 5, `${S[n].naam} ${nl(eind[j] * 100)}%`, { aan: 'start', maat: 14, vet: 600 }); bo.forEach((v, i) => { onder[i] = v; }); });
    u += tekst(0, H - 8, 'begin: ieder een vijfde', { aan: 'start', maat: 14 }) + tekst(b - R, H - 8, 'na 80 generaties', { aan: 'end', maat: 14 });
    u += vak(b - R - 7, 6, 7, y0 - 6, 'rgb(43 18 51 / .18)') + vak(0, y0, b - R, 5, 'rgb(43 18 51 / .3)');
    P.innerHTML = u;
    $('legenda').innerHTML = [...VOLG].reverse().map(n => `<li><i style="background:${KL[n]}"></i>${S[n].naam}${smal ? ` ${nl(eind[sleutels.indexOf(n)] * 100)}%` : ''}</li>`).join('');
    const pk = eind[sleutels.indexOf('pakker')], md = eind[sleutels.indexOf('mild')], top = VOLG.map(n => [eind[sleutels.indexOf(n)], n]).sort((a, c) => c[0] - a[0])[0];
    $('toernooi-tekst').textContent = pk > 0.5 ? (sR.v === 1 ? 'Wie elkaar maar één keer ziet, kan verraad niet beantwoorden. Daarom blijven alleen de verraders over.' : 'Mensen spelen te weinig rondes met elkaar om verraad af te straffen. Daarom blijven alleen de verraders over.')
      : md > 0.45 ? 'De verraders zijn uitgestorven, en ‘Vergevend’ wint. De strengere gewoontes blijven na één vergissing terugslaan, en dat kost ze punten.'
      : sF.v === 0 ? 'De verraders zijn uitgestorven. Wie overblijft, begint met samenwerken. Omdat niemand zich vergist, blijft het daarbij.' : `De verraders zijn uitgestorven. ‘${S[top[1]].naam}’ is nu de grootste groep.`;
  }
  opnieuw(tekenT);
})();
