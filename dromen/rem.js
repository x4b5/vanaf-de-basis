/* Twee schakelaars: droomt het brein, en staat de rem op de spieren? Vier combinaties, en alle vier komen voor. */
(function () {
  'use strict';
  const T = window.Teken, { $, INK, ROZE, BLAUW, GROEN, GEEL, ROOD, WIT, vlak, lijn, stip, balk, zeg, keuze, opnieuw } = T; let droomt = true, rem = true;
  const U = { '11': ['Gewone REM-slaap', 'Je rent in je droom en ligt stil in bed. De opdracht om te rennen vertrekt wel, maar strandt in de hersenstam. Alleen je ogen en je ademhaling gaan door. Daarom bewegen je ogen, en daarom kan iemand in een droom toch een teken geven.'],
    '10': ['Dromen zonder rem', 'De opdracht komt aan. Mensen praten, slaan of trappen in hun slaap en vertellen daarna een droom die erbij past. Dit heet de REM-slaapgedragsstoornis. Wie dit herkent, kan er het beste mee naar de huisarts.'],
    '01': ['Slaapverlamming', 'Je bent wakker, maar de rem staat er nog op. Je kunt niet bewegen en soms loopt er nog een stuk droom door in je slaapkamer. Het duurt meestal seconden tot een paar minuten en gaat vanzelf over.'],
    '00': ['Gewoon wakker', 'Geen droom, geen rem. Wat je hersenen opdragen, doen je benen.'] };
  function teken() {
    const el = $('p-rem'), hol = !rem, loopt = droomt || !rem; el.setAttribute('viewBox', '0 0 760 330'); el.style.aspectRatio = '760 / 330'; const beenA = hol && droomt, op = droomt ? ROZE : GROEN; let s = '';
    s += balk(10, 232, 740, 34, '#e7dff0', 6) + balk(20, 266, 16, 48, '#cbbfd6') + balk(724, 266, 16, 48, '#cbbfd6') + balk(36, 200, 150, 38, WIT, 14, `stroke="${INK}" stroke-width="2"`);
    // benen, romp, arm, hoofd met het gezicht omhoog
    s += beenA ? vlak('M430 184Q500 170 560 110L590 132Q530 212 440 230Z', BLAUW) + vlak('M430 188H694V232H430Z', '#3b72d3') + vlak('M556 112L586 82L612 104L590 134Z', '#f3c9a6') : vlak('M430 184H694V232H430Z', BLAUW);
    s += vlak('M694 190Q700 158 716 160Q732 164 726 200V232H694Z', '#f3c9a6') + vlak('M176 176H226V222H168Z', '#f3c9a6') + vlak('M212 178Q222 154 300 154Q380 156 446 184V232H212Z', BLAUW);
    s += beenA ? vlak('M246 190L288 108L316 122L286 206Z', '#3b72d3') + stip(306, 106, 17, '#f3c9a6') : balk(248, 206, 172, 24, '#2f63bf', 12) + stip(424, 218, 14, '#f3c9a6');
    s += vlak('M66 182Q64 136 104 124L116 108Q124 106 128 124Q142 126 150 134L158 134L160 144Q176 148 178 166Q184 222 128 228Q68 228 66 182Z', '#f6d3b5', INK, 2);
    s += vlak('M80 190Q76 158 106 152Q148 150 158 178Q162 206 130 212Q84 216 80 190Z', droomt ? '#ffc0d8' : '#c4ecd9', INK, 2) + (droomt ? lijn('M94 142q8 -3 13 -9', INK, 4) : stip(100, 138, 5, INK));
    // droomballon
    if (droomt) s += stip(112, 88, 6, ROZE) + stip(142, 62, 10, ROZE) + balk(170, 12, 200, 66, ROZE, 10) + zeg('rennen!', 270, 53, { anker: 'middle', maat: 24, vet: true });
    else s += balk(170, 12, 200, 66, '#c4ecd9', 10) + zeg('opstaan!', 270, 53, { anker: 'middle', maat: 24, vet: true });
    // de weg van de opdracht
    s += lijn('M150 190H196', op, 7) + lijn('M222 200H640', hol ? op : '#ffffff', 7, hol ? '' : 'stroke-dasharray="3 14" opacity=".55"');
    s += rem ? balk(192, 160, 26, 80, ROOD, 5, `stroke="${INK}" stroke-width="2"`) + lijn('M205 160V126', INK, 2) + balk(178, 98, 64, 28, WIT, 6, `stroke="${INK}" stroke-width="2"`) + zeg('rem', 210, 118, { anker: 'middle', maat: 17, vet: true }) : balk(192, 122, 26, 34, '#efe6ee', 5, `stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"`);
    s += zeg(hol ? 'opdracht komt aan' : 'opdracht komt niet aan', 610, 300, { anker: 'middle', maat: 19, vet: true });
    el.innerHTML = s; const u = U[`${+droomt}${+rem}`]; $('rem-tekst').innerHTML = `<b>${u[0]}.</b> ${u[1]}`;
  }
  keuze($('rem-brein'), ['Het brein droomt', 'Het brein is wakker'], i => { droomt = !i; teken(); }, 0); keuze($('rem-rem'), ['De rem staat erop', 'De rem is eraf'], i => { rem = !i; teken(); }, 0); opnieuw(teken);
})();
