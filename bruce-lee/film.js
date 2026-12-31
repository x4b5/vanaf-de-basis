/* Hoeveel beelden krijgt een camera van een stoot? En wat brachten de films op? */
(function () {
  'use strict';
  const { GEEL, ROOD, INKT, GRIJS, WATER, WIT, HOUDING, nl, tekst, lijn, vak, rond, mens, zet, rij, raak, $ } = T;
  let fps = 24; const duur = T.schuif('duur', v => `${nl(v / 1000, 2)} seconde`, () => toon());
  const N = () => duur.v / 1000 * fps;
  const teken = zet('filmplaat', b => {
    const smal = b < 600, kol = smal ? 3 : 6, n = Math.max(1, Math.min(12, Math.round(N()))), tot = n + 2, bw = b / kol, bh = bw * .82, rijen = Math.ceil(tot / kol), h = rijen * (bh + 34) + 8; let s = '';
    for (let q = 0; q < rijen; q++) { const y = 4 + q * (bh + 34); s += vak(0, y, b, bh + 30, INKT); for (let g = 0; g < b / 20; g++) s += vak(g * 20 + 5, y + 4, 10, 7, WIT, 2) + vak(g * 20 + 5, y + bh + 19, 10, 7, WIT, 2); }
    for (let i = 0; i < tot; i++) {
      const x = i % kol * bw + 4, y = 4 + Math.floor(i / kol) * (bh + 34) + 15, f = i === 0 ? 0 : i === tot - 1 ? 1 : (i - .5) / n, p = {}, van = HOUDING.klaar, naar = HOUDING.stoot, H = bh * .9; Object.keys(van).forEach(k => { p[k] = van[k].map((v, j) => v + (naar[k][j] - v) * f); });
      const mx = x + bw * .36, my = y + bh - 4, veeg = i && i < tot - 1 ? Math.min(.3, .16 / Math.max(.5, N())) : 0;
      s += `<svg x="${T.f1(x)}" y="${T.f1(y)}" width="${T.f1(bw - 8)}" height="${T.f1(bh)}" overflow="hidden">` + vak(0, 0, bw, bh, '#fff1c4');
      const gx = mx - x + p.p1[0] * H, gy = my - y - p.p1[1] * H; if (veeg) for (let k = 1; k <= 5; k++) s += `<circle cx="${T.f1(gx - veeg * H * k / 3)}" cy="${T.f1(gy)}" r="${T.f1(H * .05)}" fill="${ROOD}" opacity="${(.5 - k * .08).toFixed(2)}"/>`;
      s += mens(mx - x, my - y, H, p, { vul: GEEL, streep: bw > 90, kop: '#f0c9a0', vuist: veeg ? ROOD : '#f0c9a0' }) + '</svg>';
    }
    return { h, s };
  });
  function toon() {
    teken(); const n = N(), t = n < 10 ? nl(n, 1) : nl(n, 0);
    $('film-tekst').textContent = n < 1.6 ? `De stoot duurt ongeveer zo lang als ${t} beeld. Er is dus hooguit een enkel beeld van de beweging. Daarvoor is de arm ingetrokken en daarna is hij al gestrekt.` : n < 4 ? `De stoot beslaat ongeveer ${t} beelden. Je ziet hem gaan, als een veeg.` : `De stoot beslaat ongeveer ${t} beelden. Nu kun je de beweging volgen.${n > 12.5 ? ' Op de strook passen er maar twaalf.' : ''}`;
  }
  rij('film-fps', [['12', '12 beelden per seconde'], ['24', '24, zoals in de bioscoop'], ['48', '48, om vertraagd af te spelen']], k => { fps = +k; toon(); }, '24'); toon();

  const F = {
    baas: ['The Big Boss', 'oktober 1971', 3.2, 'Een arbeider in Thailand ontdekt dat zijn ijsfabriek drugs smokkelt. De film is goedkoop en haastig gemaakt, en Lee begint pas laat te vechten, want hij heeft zijn moeder beloofd dat niet te doen. Ongeveer 1,2 miljoen mensen kochten een kaartje.'],
    vuist: ['Fist of Fury', 'maart 1972', 4.4, 'Shanghai, 1908. Een leerling wreekt zijn vermoorde leraar op de Japanners die in de stad de baas spelen. Voor publiek dat de bezetting nog had meegemaakt, was dat geen gewone vechtscène. De film eindigt met een sprong recht op de geweren af.'],
    weg: ['The Way of the Dragon', 'december 1972', 5.3, 'Een plattelandsjongen helpt een Chinees restaurant in Rome. Lee schreef en regisseerde de film, en speelt zelfs slagwerk op de muziek. In het Colosseum vecht hij met Chuck Norris. Als hij dreigt te verliezen, verandert hij van ritme. Zo laat hij in een filmscène zien wat hij ook in zijn lessen vertelde.']
  };
  let kies = 'baas';
  const bak = zet('kassaplaat', b => {
    const h = 250, m = b < 560 ? 10 : 40, w = (b - 2 * m) / 3, y = 196; let s = lijn(m, y, b - m, y, INKT, 3);
    Object.entries(F).forEach(([k, f], i) => { const hh = f[2] / 5.3 * 145, x = m + i * w + w * .16, on = k === kies; s += vak(x, y - hh, w * .68, hh, on ? GEEL : '#ecdfb8', 0, INKT, 3) + (on ? vak(x + w * .5, y - hh + 2, 9, hh - 3, INKT) : '') + tekst(x + w * .34, y - hh - 10, `${nl(f[2], 1)} mln`, { anker: 'middle', vet: 1, maat: 17 }) + tekst(x + w * .34, y + 24, b < 560 ? f[0].replace('The ', '').replace('Way of the Dragon', 'Way of …') : f[0], { anker: 'middle', vet: on, maat: b < 560 ? 14.5 : 16 }) + `<rect x="${T.f1(m + i * w)}" y="20" width="${T.f1(w)}" height="215" fill="transparent" ${raak('f', k, f[0])}/>`; });
    return { h, s };
  });
  const lees = () => { const f = F[kies]; $('kassa-tekst').innerHTML = `<h3>${f[0]}</h3><p class="leeftijd">Hongkong, ${f[1]}, ongeveer ${nl(f[2], 1)} miljoen Hongkongse dollar</p><p>${f[3]}</p>`; bak(); };
  const zetK = rij('kassa-kies', Object.entries(F).map(([k, f]) => [k, f[0]]), k => { kies = k; lees(); }, kies);
  T.klik('kassaplaat', 'f', k => { kies = k; zetK(k); lees(); }); lees();
})();
