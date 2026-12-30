/* Twee tekeningen over de bus in Montgomery: de regel (10 plaatsen vooraan, 16 in het midden, 10 achteraan) en de rekening van de boycot.
   Rekening: 30.000 tot 40.000 ritten per dag weg bij ongeveer 90 procent deelname (National Park Service); wij rekenen met 35.000. Drie van de vier reizigers waren zwart. */
(function () {
  'use strict';
  const { GEEL, ROOD, INKT, BLEEK, GRIJS, WIT, tekst, rond, vak, zet, nl, $, schuif } = T;
  // vooraan 5 x 2, midden 4 x 4, achteraan 5 x 2: samen 36 plaatsen
  const STOEL = []; for (let k = 0; k < 14; k++) for (const r of (k >= 5 && k < 9 ? [0, 1, 3, 4] : [0, 4])) STOEL.push([k, r]);
  function romp(b, y) { const m = 8, st = (b - 2 * m - 22) / 14, h = st * 5 + 16; return { st, h, x: k => m + 12 + (k + 0.5) * st, y: r => y + 8 + (r + 0.5) * st, s: vak(m, y, b - 2 * m, h, WIT, Math.min(18, st * 0.7), INKT, 3) }; }
  const stoel = (q, k, r, vul) => vak(q.x(k) - q.st * 0.42, q.y(r) - q.st * 0.42, q.st * 0.84, q.st * 0.84, vul, 4, INKT, 1.4);

  let extra; const regel = zet('regelplaat', b => {
    const smal = b < 620, q = romp(b, 44), e = extra ? extra.v : 0, leeg = Math.ceil(e / 4); let u = q.s, wit = 0;
    STOEL.forEach(([k, r]) => {
      const mid = k >= 5 && k < 9, vrij = k < 5 || (mid && k - 5 < leeg), bezet = k < 5 || (vrij && wit++ < e);
      u += stoel(q, k, r, WIT) + (vrij ? (bezet ? rond(q.x(k), q.y(r), q.st * 0.27, GRIJS, INKT, 1.4) : '') : rond(q.x(k), q.y(r), q.st * 0.27, GEEL, INKT, 1.4));
    });
    for (let i = 0; i < leeg * 4; i++) u += rond(q.x(9) + (i % 8) * q.st * 0.62 - q.st * 0.3, q.y(1.5) + Math.floor(i / 8) * q.st * 0.8, q.st * 0.27, GEEL, ROOD, 3);
    u += tekst(12, 30, 'Voorin', { vet: 1, maat: 15 }) + tekst(b - 12, 30, 'Achterin', { vet: 1, maat: 15, anker: 'end' });
    return { h: 44 + q.h + 14, s: u };
  });
  const zegRegel = () => { const e = extra.v, l = Math.ceil(e / 4) * 4; $('regel-tekst').textContent = !e ? 'Alle plaatsen zijn bezet, ook de tien voorin die altijd voor witte passagiers zijn. Laat nu een witte passagier instappen en kijk wie er moet opstaan.' : `${e === 1 ? 'Eén witte passagier stapt' : e + ' witte passagiers stappen'} in. ${l} zwarte passagiers moeten opstaan${l - e ? `, en ${l - e} ${l - e === 1 ? 'plaats blijft' : 'plaatsen blijven'} leeg, omdat zwart en wit niet samen in één rij mogen zitten` : ''}.`; };
  extra = schuif('regel', v => v + (v === 1 ? ' passagier' : ' passagiers'), () => { regel(); zegRegel(); }); zegRegel(); regel();

  let mee; const boycot = zet('boycotplaat', b => {
    const p = mee ? mee.v / 100 : 0, q = romp(b, 44); let u = q.s, z = Math.round(26 * (1 - p)), a = 10;
    STOEL.forEach(([k, r], i) => { const w = i < a, n = i - a; u += stoel(q, k, r, WIT) + (w ? rond(q.x(k), q.y(r), q.st * 0.27, GRIJS, INKT, 1.4) : n < z ? rond(q.x(k), q.y(r), q.st * 0.27, GEEL, INKT, 1.4) : ''); });
    u += tekst(12, 30, `${a + z} van de 36 plaatsen bezet`, { vet: 1, maat: 16 });
    return { h: 44 + q.h + 14, s: u };
  });
  const zegBoycot = () => { const p = mee.v, r = Math.round(35000 * p / 90 / 1000) * 1000; $('boycot-tekst').textContent = !p ? 'Iedereen rijdt mee. Het bedrijf verdient het meest aan de zwarte passagiers, die het laat opstaan voor witte.' : p <= 20 ? `Ongeveer ${nl(r)} ritten per dag minder. Bijna niemand merkt het, behalve de mensen die lopen.` : p < 70 ? `Ongeveer ${nl(r)} ritten per dag minder. Het bedrijf verliest geld, maar kan nog wachten tot de mensen het lopen moe worden.` : `Ongeveer ${nl(r)} ritten per dag minder. Bij 10 dollarcent per rit mist het bedrijf elke dag zo’n ${nl(r / 10)} dollar. ${p >= 85 ? 'Zo leeg waren de bussen in Montgomery, 381 dagen lang.' : 'Dat is een groot verlies.'}`; };
  mee = schuif('mee', v => v + ' van de 100', () => { boycot(); zegBoycot(); }); zegBoycot(); boycot();
})();
