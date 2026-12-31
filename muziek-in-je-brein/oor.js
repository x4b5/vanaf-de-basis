/* Het oor: de doorsnede met labels, het slakkenhuis als kaart van tonen, de proef met de hoogste toon en in de verdieping twee tonen op een plek. */
(function () {
  'use strict';
  const T = window.Teken, M = window.Meten, K = window.Klank, H = window.Helder, { $, f } = T;

  // --- de doorsnede ---
  const DELEN = [
    ['Oorschelp', 'Vangt geluid op en kleurt het een beetje, afhankelijk van waar het vandaan komt. Zo hoor je of iets voor, achter of boven je is.', [150, 200], [60, 60]],
    ['Gehoorgang', 'Een buisje van ongeveer 2,5 centimeter. Het versterkt vanzelf tonen rond 3.000 hertz, het gebied waarin medeklinkers van elkaar verschillen.', [300, 232], [270, 330]],
    ['Trommelvlies', 'Een vliesje dat meebeweegt met de lucht. Bij een zacht geluid is die beweging kleiner dan een atoom.', [421, 226], [410, 96]],
    ['Gehoorbeentjes', 'Hamer, aambeeld en stijgbeugel, de kleinste botjes van je lichaam. Ze brengen de trilling van het grote trommelvlies over op een heel klein venster, zodat er genoeg druk is om vloeistof te bewegen.', [486, 178], [560, 60]],
    ['Slakkenhuis', 'Een opgerold buisje vol vloeistof. Hier wordt de trilling per toonhoogte gesorteerd en omgezet in stroomstootjes.', [640, 268], [640, 372]],
    ['Gehoorzenuw', 'Ongeveer 30.000 draden naar de hersenstam, vanaf elke plek in het slakkenhuis een groepje.', [778, 206], [800, 330]]
  ];
  let deel = 5;
  function spiraal(cx, cy, r0, r1, bochten, begin) { return x => { const h = begin + (1 - x) * bochten * 2 * Math.PI, r = r0 + (r1 - r0) * x ** 0.85; return [cx + r * Math.cos(h), cy + r * Math.sin(h)]; }; }
  function bochten(plek, dik, stappen = 90) { let s = ''; for (let i = 0; i < stappen; i++) { const [a, b] = plek(i / stappen), [c, d] = plek((i + 1.15) / stappen); s += `<path d="M${f(a)} ${f(b)}L${f(c)} ${f(d)}" stroke="${T.kleur(M.bijPlek(i / stappen))}" stroke-width="${f(dik(i / stappen))}" stroke-linecap="butt"/>`; } return s; }
  function oor() {
    const el = $('p-oor'), b = el.getBoundingClientRect().width || 900, klein = b < 640, W = 880, HG = 420, INK = T.INK; el.setAttribute('viewBox', klein ? '40 20 800 400' : `0 0 ${W} ${HG}`);
    const maat = Math.max(16, 14.5 / (b / (klein ? 800 : W))), aan = i => deel === i;
    const rand = i => aan(i) ? `stroke="${INK}" stroke-width="5"` : `stroke="${INK}" stroke-width="2"`;
    let s = '';
    // het hoofd: huid en bot, bleek
    s += T.vlak('M205 20H880V420H205C214 372 222 330 214 300C196 262 196 180 214 140C224 100 214 58 205 20Z', '#fbe9dd');
    s += T.vlak('M330 20H880V420H330C350 380 336 322 330 292H404V170H330C340 120 350 70 330 20Z', '#efe3d0');
    // oorschelp
    s += `<g data-deel="1"><path d="M214 118C190 44 96 44 78 140C66 214 108 246 116 306C122 356 182 362 206 306C214 286 212 268 214 262Z" fill="${aan(1) ? '#ffb08f' : '#f6cbb2'}" ${rand(1)}/>` + T.lijn('M196 122C172 76 114 88 106 148C102 194 136 208 142 252', '#cf8d6c', 5) + T.lijn('M190 164C160 146 142 172 158 198C168 214 160 236 176 250C188 258 200 250 206 246', '#cf8d6c', 5) + '</g>';
    // gehoorgang
    s += `<g data-deel="2"><path d="M206 196C260 186 300 206 344 200C372 197 396 192 420 184L432 270C404 268 372 262 342 264C300 268 262 256 206 262Z" fill="${aan(2) ? '#ffd8a8' : '#fff7ec'}" ${rand(2)}/></g>`;
    // middenoor (holte) en buis van Eustachius
    s += T.vlak('M424 178C446 130 520 122 546 156C566 186 560 250 540 276C560 320 590 372 614 420H580C556 380 520 330 502 292C470 296 440 292 434 274Z', '#fffaf2', INK, 2);
    // slakkenhuis met halfronde kanalen
    s += T.lijn('M600 196C560 120 610 70 650 104C680 132 660 176 634 190', INK, 17) + T.lijn('M600 196C560 120 610 70 650 104C680 132 660 176 634 190', '#d9cfe6', 13) + T.lijn('M612 190C600 130 690 90 712 134C724 164 690 190 650 194', INK, 17) + T.lijn('M612 190C600 130 690 90 712 134C724 164 690 190 650 194', '#d9cfe6', 13);
    // gehoorzenuw
    s += `<g data-deel="6"><path d="M676 236C730 214 780 196 880 196V236C800 236 740 254 690 280Z" fill="${aan(6) ? '#ffd23f' : '#f3d98a'}" ${rand(6)}/>` + T.lijn('M700 246C760 222 810 210 880 208M704 260C760 236 820 224 880 222', '#b98b1c', 2) + '</g>';
    const pl = spiraal(646, 268, 5, 66, 2.6, Math.PI * 1.02);
    s += `<g data-deel="5"><path d="M546 214C572 188 640 178 676 206L640 262L556 256Z" fill="#d9cfe6" stroke="${INK}" stroke-width="2"/>` + T.stip(646, 268, 78, aan(5) ? '#fff' : '#f4effa', INK, aan(5) ? 5 : 2) + bochten(pl, x => 7 + 15 * x, 100) + '</g>';
    // trommelvlies
    s += `<g data-deel="3"><path d="M421 178C440 204 442 246 432 278" fill="none" stroke="${INK}" stroke-width="${aan(3) ? 17 : 13}" stroke-linecap="round"/><path d="M421 178C440 204 442 246 432 278" fill="none" stroke="#ff8f6b" stroke-width="${aan(3) ? 9 : 8}" stroke-linecap="round"/></g>`;
    // gehoorbeentjes: hamer, aambeeld, stijgbeugel
    const w = aan(4) ? 4.5 : 2;
    s += `<g data-deel="4"><path d="M441 238C446 214 454 190 462 176C452 160 462 142 478 146C492 150 494 168 482 180C470 196 458 220 450 242C446 248 440 246 441 238Z" fill="#5fb7c9" stroke="${INK}" stroke-width="${w}"/><path d="M484 152C500 142 516 152 514 168C526 170 524 178 512 180C510 196 508 206 512 222C510 230 502 230 500 222C496 206 498 190 492 180C482 174 478 160 484 152Z" fill="#2f8fa6" stroke="${INK}" stroke-width="${w}"/><path d="M508 222C522 206 538 206 546 212V244C536 248 522 244 508 230Z" fill="#8fd3df" stroke="${INK}" stroke-width="${w}"/><path d="M520 222C530 215 536 216 539 218V236C534 238 528 234 520 230Z" fill="#fffaf2"/></g>`;
    s += DELEN.map(([naam, , naar, bij], i) => H.bordje({ x: bij[0], y: bij[1], n: i + 1, naam: klein ? '' : naam, naar, maat, aan: aan(i + 1), links: i === 5 })).join('');
    el.innerHTML = s;
  }
  $('oor-lijst').innerHTML = DELEN.map(([naam], i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${naam}</button>`).join('');
  function kiesDeel(n) { deel = n; oor(); $('oor-tekst').textContent = `${DELEN[n - 1][0]}. ${DELEN[n - 1][1]}`; [...$('oor-lijst').children].forEach((k, i) => k.setAttribute('aria-pressed', i + 1 === n)); }
  $('oor-lijst').addEventListener('click', e => { const k = e.target.closest('[data-cijfer]'); if (k) kiesDeel(+k.dataset.cijfer); });
  $('p-oor').addEventListener('click', e => { const k = e.target.closest('[data-cijfer],[data-deel]'); if (k) kiesDeel(+(k.dataset.cijfer || k.dataset.deel)); });
  kiesDeel(5); T.opnieuw(oor);

  // --- het slakkenhuis als kaart ---
  const toonHz = () => 40 * (16000 / 40) ** ($('toonhoogte').value / 1000); let osc = null, golfT = 0;
  const LIJKT = [[70, 'De laagste snaar van een contrabas zit hier in de buurt.'], [180, 'Hier praat een lage mannenstem.'], [330, 'Hier liggen veel vrouwen- en kinderstemmen bij gewoon praten.'], [900, 'Het midden van een piano, waar de meeste melodieën zitten.'], [2200, 'Hoog gezongen, of een kind dat gilt.'], [4500, 'Hier is je oor het gevoeligst. Boven de hoogste pianotoets, 4.186 hertz, wordt het lastig om nog een melodie te herkennen.'], [9000, 'Geen melodie meer, wel de s, de bekkens en de glans.'], [20000, 'Alleen nog een dunne piep. Lang niet iedereen hoort dit.']];
  function omhulling(x, xp) { return x > xp ? Math.exp(-(((x - xp) / 0.17) ** 2)) : Math.exp(-(((x - xp) / 0.05) ** 2)); } // de golf loopt vanaf de ingang op en dooft vlak na zijn plek uit
  function slak() {
    const el = $('p-slak'), hz = toonHz(), xp = M.plek(hz), breed = el.getBoundingClientRect().width > 640, h = breed ? 300 : 460, b = T.svg(el, h), R = 118, cx = breed ? 135 : b / 2, cy = breed ? 160 : 140;
    const pl = spiraal(cx, cy, 10, R, 2.6, Math.PI * 1.02); let s = T.stip(cx, cy, R + 22, '#f4effa', T.INK, 2) + bochten(pl, x => 10 + 22 * x, 120); const [px, py] = pl(xp);
    s += T.stip(px, py, 17, 'none', T.INK, 8) + T.stip(px, py, 17, 'none', '#ff9d7a', 4) + T.zeg('opgerold', breed ? 0 : 4, 14, { vet: 1 });
    // uitgerold: ingang links
    const x0 = breed ? 310 : 6, x1 = b - 6, y = breed ? 178 : 372, X = x => x1 - x * (x1 - x0); s += T.zeg('uitgerold', x0, breed ? 14 : 292, { vet: 1 });
    const n = 90; for (let i = 0; i < n; i++) { const a = i / n, dik = 30 - 20 * a; s += T.balk(X(a + 1 / n) - 0.4, y + 40, (x1 - x0) / n + 0.8, 40 - dik + 6, T.kleur(M.bijPlek(a))); }
    const golf = [], boven = [], onder = []; for (let i = 0; i <= 260; i++) { const x = i / 260, a = omhulling(x, xp) * 44, fase = 26 * (1 - x) ** 1.1 * (1 + 0.7 * (1 - x)) - golfT; golf.push([X(x), y - a * Math.cos(fase)]); boven.push([X(x), y - a]); onder.unshift([X(x), y + a]); }
    s += T.vlak(T.kromme(boven) + 'L' + T.kromme(onder).slice(1) + 'Z', '#eef3e4') + T.lijn(T.kromme(golf), T.kleur(hz), 3.5) + T.lijn(`M${f(X(xp))} ${y - 52}V${y + 74}`, T.INK, 2, 'stroke-dasharray="3 6"') + T.stip(X(xp), y - 52, 7, '#ff9d7a', T.INK, 2);
    const mm = M.LENGTE * (1 - xp), rechts = X(xp) > (x0 + x1) / 2; s += T.zeg(`${T.getal(mm, 0)} mm van de ingang`, X(xp) + (rechts ? -13 : 13), y - 50, { vet: 1, anker: rechts ? 'end' : 'start' });
    s += T.zeg('ingang, hoog', x0, y + 100) + T.zeg('top, laag', x1, y + 100, { anker: 'end' }); el.innerHTML = s;
    $('o-toonhoogte').textContent = `${T.getal(Math.round(hz / (hz > 1000 ? 10 : 1)) * (hz > 1000 ? 10 : 1))} hertz`;
    $('slak-tekst').textContent = LIJKT.find(([g]) => hz <= g)?.[1] || '';
  }
  $('toonhoogte').addEventListener('input', () => { slak(); if (osc) { osc.o.frequency.setTargetAtTime(toonHz(), K.nu(), 0.02); osc.g.gain.setTargetAtTime(sterk(toonHz()), K.nu(), 0.02); } });
  const sterk = hz => hz < 200 ? 0.45 : hz < 2000 ? 0.25 : hz < 6000 ? 0.12 : 0.1; T.opnieuw(slak);
  K.knop($('hoor-slak'), () => ({ zet(nul, bus, ctx) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = toonHz(); g.gain.value = 0; g.gain.setTargetAtTime(sterk(toonHz()), nul, 0.03); o.connect(g).connect(bus); o.start(nul); osc = { o, g }; }, bij(s) { golfT = s * 5; slak(); }, weg() { osc?.o.stop(K.nu() + 0.3); osc = null; } }));

  // --- de hoogste toon ---
  const DUUR = 24, hoogHz = s => 6000 * (20000 / 6000) ** M.klem(s / DUUR, 0, 1); let nuHz = null, eind = null;
  function hoog() { const el = $('p-hoog'), b = T.svg(el, 84), as = T.as(6000, 20000, 8, b - 8); let s = ''; for (let i = 0; i < 100; i++) { const hz = 6000 * (20 / 6) ** (i / 100); s += T.balk(as(hz), 30, (b - 16) / 100 + 0.6, 16, T.kleur(hz)); }
    for (const k of b < 500 ? [6, 10, 14, 20] : [6, 8, 10, 12, 14, 16, 18, 20]) s += T.lijn(`M${f(as(k * 1000))} 46v8`, T.INK, 1.5) + T.zeg(`${k}.000`, as(k * 1000), 74, { anker: k === 6 ? 'start' : k === 20 ? 'end' : 'middle', maat: 14.5 });
    const hz = eind || nuHz; if (hz) s += T.lijn(`M${f(as(hz))} 22V50`, T.INK, 4) + T.stip(as(hz), 16, 9, eind ? '#ff9d7a' : '#fff', T.INK, 3); el.innerHTML = s; }
  const klaarHoog = hz => { eind = hz; const r = Math.round(hz / 100) * 100, t = T.getal(r); $('hoog-tekst').textContent = hz > 19500 ? 'Je hoorde hem tot het eind. Dat is ongewoon hoog. Controleer of je echt de toon hoorde en niet een kraakje van je luidspreker.' : `Bij ${t} hertz was hij weg. Kleine luidsprekers en sommige draadloze koptelefoons geven boven 15.000 hertz weinig meer weer, dus dit zegt ook iets over je apparaat. Probeer het nog eens met een ander.`; window.Uitslag.zet('hoog', `Weg bij ongeveer ${t} hertz.`); };
  K.knop($('hoor-hoog'), () => { eind = null; let geteld = false; $('weg').disabled = false; $('hoog-tekst').textContent = 'De toon klimt langzaam.'; $('weg').onclick = () => { geteld = true; klaarHoog(nuHz); K.stop(); };
    return { duur: DUUR + 0.2, zet(nul, bus, ctx) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(6000, nul); o.frequency.exponentialRampToValueAtTime(20000, nul + DUUR); g.gain.setValueAtTime(0, nul); g.gain.linearRampToValueAtTime(0.07, nul + 0.3); o.connect(g).connect(bus); o.start(nul); o.stop(nul + DUUR + 0.3); }, bij(s) { nuHz = hoogHz(s); hoog(); if (s >= DUUR && !geteld) { geteld = true; klaarHoog(20000); } }, weg() { $('weg').disabled = true; if (!geteld) $('hoog-tekst').textContent = 'Gestopt voordat je drukte. Begin gerust opnieuw.'; nuHz = null; hoog(); } }; });
  T.opnieuw(hoog);

  // --- verdieping: twee tonen op een plek ---
  const F1 = 600; let osc2 = null;
  function twee() { const el = $('p-twee'), d = +$('verschil').value, f2 = F1 + d, b = T.svg(el, 190), y = 150, as = T.as(420, 1050, 0, b), wek = (hz, fc) => M.filter(hz, fc); let s = ''; const lijnen = [F1, f2].map(hz => { const p = []; for (let x = 0; x <= b; x += 3) { const fc = 420 * (1050 / 420) ** (x / b); p.push([x, y - 100 * wek(hz, fc)]); } return p; });
    lijnen.forEach((p, i) => { s += T.vlak(T.kromme(p) + `L${b} ${y}L0 ${y}Z`, i ? '#5bb0c955' : '#ef9d2f55') + T.lijn(T.kromme(p), i ? '#17788f' : '#b86a08', 3); });
    s += T.lijn(`M0 ${y}H${b}`, T.INK, 1.5) + T.zeg('600', as(F1) - (d < 45 ? 6 : 0), y + 24, { anker: d < 45 ? 'end' : 'middle' }) + (d ? T.zeg(T.getal(f2), as(f2) + (d < 45 ? 6 : 0), y + 24, { anker: d < 45 ? 'start' : 'middle' }) : '') + T.zeg('plek op het strookje', b, 16, { anker: 'end' }); el.innerHTML = s;
    $('o-verschil').textContent = `${d} hertz`; const B = M.erb(F1);
    $('twee-tekst').textContent = d === 0 ? 'Precies gelijk. Je hoort één toon.' : d < 14 ? `Eén toon, die ${d} keer per seconde harder en zachter wordt.` : d < B * 0.75 ? 'Het wiebelen gaat te snel om te volgen. Het wordt een ruwe, brommende klank.' : d < B * 1.3 ? 'De ruwheid neemt af en je begint twee tonen te horen. De heuvels raken elkaar nog.' : 'Twee losse tonen. Ze hebben elk hun eigen plek.'; }
  $('verschil').addEventListener('input', () => { twee(); osc2?.frequency.setTargetAtTime(F1 + +$('verschil').value, K.nu(), 0.02); }); T.opnieuw(twee);
  K.knop($('hoor-twee'), () => { let a; return { zet(nul, bus, ctx) { [a, osc2] = [F1, F1 + +$('verschil').value].map(hz => { const o = ctx.createOscillator(), g = ctx.createGain(); g.gain.value = 0.16; o.frequency.value = hz; o.connect(g).connect(bus); o.start(nul); return o; }); }, weg() { [a, osc2].forEach(o => o.stop(K.nu() + 0.3)); osc2 = null; } }; });
})();
