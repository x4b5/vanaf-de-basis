/* Eén regel Vader Jacob met zelf gekozen akkoorden: in de kop met vier vaste versies, onderaan met vrije keuze per halve maat. */
(function () {
  'use strict';
  const S = window.Schrift, N = window.Noten, L = window.Leer, B = window.Beeld, K = window.Klank, { $ } = S, heel = N.zet(N.JACOB, { s: 35 });
  const LIED = K.rij([[0, 4], [8, 11], [14, 20], [26, 29]].flatMap(([a, z]) => heel.slice(a, z))).map(n => ({ ...n, lied: true })), DUUR = 16;
  const NEGLIED = LIED.map(n => ({ ...L.spiegelToon(n), m: L.spiegelToon(n).m + 24, s: L.spiegelToon(n).s + 14 }));
  const VOOR = {
    kinder: ['Kinderliedje', ['C', 'C', 'C', 'C', 'G:7', 'C', 'C', 'C'], 'Bijna overal klinkt het akkoord C. Alleen bij ‘alle klokken’ hoor je even G7, een akkoord dat spanning geeft en terug wil naar C.'],
    jazz: ['Jazz', ['C:maj7', 'A:m7', 'D:m7', 'G:7', 'F:maj7', 'A:m7', 'Bes:9', 'C:maj7'], 'Elk akkoord heeft minstens één toon meer dan in het kinderliedje, en elke halve maat komt er een ander akkoord. Daardoor klinkt het voller en blijft het in beweging.'],
    leen: ['Geleend', ['C', 'A:m', 'F:maj7', 'Es:maj7', 'Bes:7', 'A:m7', 'F:m6', 'C'], 'De akkoorden Esmaj7, Bes7 en Fm6 komen niet uit C groot maar uit c klein, de mineurladder op dezelfde begintoon. Het liedje klinkt daardoor donkerder, terwijl de melodie gelijk blijft.'],
    neg: ['Negatief', ['C:m', 'C:m', 'C:m', 'C:m', 'F:m6', 'C:m', 'C:m', 'C:m'], 'De melodie en de akkoorden van het kinderliedje, allebei op hun kop. Waar de melodie omhoog ging, gaat ze nu omlaag, en majeur is mineur geworden.']
  };
  const spel = (ak, mel) => { const g = L.voer(ak, { laag: 53, hoog: 72 }), b = L.bas(ak); return [...mel.map(n => ({ ...n, v: 0.9 })), ...ak.flatMap((_, i) => { if (i && ak[i - 1] === ak[i] && i % 2) return []; const d = ak[i + 1] === ak[i] && i % 2 === 0 ? 4 : 2; return [...g[i].map((n, k) => ({ ...n, t: i * 2 + 0.02 * (k + 1), d, v: 0.34 })), { ...L.tonen(ak[i])[0], m: b[i], s: L.tonen(ak[i])[0].s - 7 * Math.round((L.tonen(ak[i])[0].m - b[i]) / 12), t: i * 2, d, v: 0.55 }]; })]; };
  const onder = ak => ak.map((a, i) => i && ak[i - 1] === a ? '' : B.naam(a)), knop = (k, el, geef) => K.knop(k, () => { const noten = geef(); return { noten, bpm: 100, bij: (i, tel) => B.wijzer(el, tel, DUUR) }; });
  let kop = 'kinder'; const kn = () => spel(VOOR[kop][1], kop === 'neg' ? NEGLIED : LIED), tk = () => { B.rol($('p-kop'), kn(), DUUR, { onder: onder(VOOR[kop][1]), h: $('p-kop').clientWidth < 560 ? 230 : 290 }); $('kop-tekst').textContent = VOOR[kop][2]; };
  S.keuze($('kop-keus'), Object.fromEntries(Object.entries(VOOR).map(([k, v]) => [k, v[0]])), k => { kop = k; const liep = $('hoor-kop').classList.contains('klinkt'); K.stop(); tk(); if (liep) $('hoor-kop').click(); }, kop); S.opnieuw(tk); knop($('hoor-kop'), $('p-kop'), kn);

  // de werkbank
  const GROEP = { 'Uit C groot': ['C', 'C:maj7', 'D:m7', 'E:m7', 'F:maj7', 'G:7', 'A:m7', 'B:m7♭5'], 'Dominant van iets anders': ['C:7', 'D:7', 'E:7', 'A:7', 'B:7'], 'Tritonusvervanger': ['Des:7', 'Es:7', 'Fis:7', 'As:7'], 'Geleend uit c klein': ['C:m7', 'Es:maj7', 'F:m6', 'As:maj7', 'Bes:9'] };
  let ak = [...VOOR.jazz[1]], plek = 0;
  const pas = (a, i) => { const pc = L.klassen(a); let q = 0; LIED.filter(n => n.t < i * 2 + 2 && n.t + n.d > i * 2).forEach(n => { const x = L.kl(n.m); if (pc.includes(x)) return; q = Math.max(q, pc.includes(N.rest(x - 1, 12)) ? 2 : 1); }); return q; };
  const PAS = ['past', 'kleurt', 'schuurt'];
  function bank() { B.rol($('p-bank'), spel(ak, LIED), DUUR, { onder: ak.map(B.naam), h: $('p-bank').clientWidth < 560 ? 230 : 290, kies: plek });
    $('plekken').innerHTML = ak.map((a, i) => `<button type="button" data-i="${i}" aria-pressed="${i === plek}"><b>${i + 1}</b><span>${B.naam(a)}</span></button>`).join('');
    $('voorraad').innerHTML = Object.entries(GROEP).map(([t, r]) => `<div class="groep"><b>${t}</b><div class="rij">${r.map(a => { const p = pas(a, plek); return `<button type="button" data-a="${a}" class="pas${p}" aria-pressed="${ak[plek] === a}">${B.naam(a)}<small>${PAS[p]}</small></button>`; }).join('')}</div></div>`).join('');
    const w = ak.reduce((s, a, i) => s + (pas(a, i) === 2), 0), q = L.voer(ak), stap = q.slice(1).reduce((s, g, i) => s + L.weg(q[i], g), 0), sp = L.spiegel(ak[plek]); $('bank-tekst').textContent = `${w ? `Op ${w} ${w === 1 ? 'plek' : 'plekken'} schuurt de melodie met het akkoord. Soms wil je dat.` : 'Nergens schuurt de melodie met het akkoord.'} De vier stemmen leggen samen ${stap} halve tonen af. Het negatief van ${B.naam(ak[plek])} is ${sp ? window.Negatief.toon(sp) : 'een akkoord zonder gangbare naam'}.`; }
  $('plekken').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { plek = +b.dataset.i; bank(); $('plekken').children[plek].focus(); } });
  $('voorraad').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; ak[plek] = a; K.stop(); bank(); const g = L.ligging(a, null, 53, 72), m = LIED.find(n => n.t <= plek * 2 && n.t + n.d > plek * 2); K.een([L.bas([a])[0], ...g.map(n => n.m), m.m], 1); [...$('voorraad').querySelectorAll('[data-a]')].find(x => x.dataset.a === a).focus(); });
  S.keuze($('bank-voor'), { kinder: 'Kinderliedje', jazz: 'Jazz', leen: 'Geleend' }, k => { ak = [...VOOR[k][1]]; K.stop(); bank(); }); S.opnieuw(bank); knop($('hoor-bank'), $('p-bank'), () => spel(ak, LIED));
})();
