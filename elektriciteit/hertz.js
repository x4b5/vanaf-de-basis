/* Houd het net op 50 hertz. Een eilandnet van 10 GW, tien keer vertraagd: df/dt = 50 (opwek - vraag) / (2 H S), met H = 4 s en S = 15 GW. */
(function () {
  'use strict';
  const { K, $, nl, klem, doek, schrijf, bol, schuif, zeg } = Teken;
  const DUUR = 45, GEBEURT = [[0, 10, 'Rustige avond.'], [5, 11.6, 'Het is rust bij de wedstrijd: overal gaan waterkokers aan.'], [14, 10.2, 'De tweede helft begint.'], [21, 12.2, 'Het koelt af. Warmtepompen slaan aan.'], [29, 12.2, 'Een centrale valt uit: 1,5 gigawatt weg.'], [38, 11, 'Mensen gaan slapen.']];
  let t = 0, f = 50, op = 10, vraag = 10, loopt = false, goed = 0, spoor = [], klaar = false;
  const s = schuif('hertz-p', v => nl(v / 10, 1) + ' GW');
  const start = doek('p-hertz', b => b < 520 ? 330 : 270, (c, b, h, dt) => {
    if (loopt && dt) {
      t += dt; const g = GEBEURT.filter(x => x[0] <= t).pop(); vraag += klem(g[1] - vraag, -1.2 * dt, 1.2 * dt); op += klem(s.v / 10 - op, -1.6 * dt, 1.6 * dt); const uitval = t > 29 ? 1.5 : 0, reserve = klem((50 - f) * 1.6, -.8, .8), P = op - uitval + reserve - vraag * (1 + (f - 50) * .02);
      f += dt * 50 * P / (2 * 4 * 15) / 10 * 4; if (Math.abs(f - 50) <= .2) goed += dt; spoor.push([t, f]); zeg('hertz-tekst', g[2]);
      if (f < 47.5 || f > 51.5 || t >= DUUR) { loopt = false; klaar = true; const p = Math.round(goed / DUUR * 100); $('hertz-start').textContent = 'Opnieuw'; zeg('hertz-tekst', f < 47.5 ? '<b>Het licht is uit.</b> Onder 47,5 hertz koppelen centrales zichzelf los om niet stuk te gaan. Daardoor zakt de rest ook weg.' : f > 51.5 ? '<b>Het licht is uit.</b> Te veel opwek laat alles te snel draaien, en ook dan koppelen centrales zich los.' : `<b>Het net staat nog.</b> Je hield de frequentie ${p} procent van de tijd binnen twee tiende hertz.${p > 80 ? ' Dat is netjes werk.' : ' Op het echte net blijft de frequentie vrijwel altijd binnen die grens.'}`); }
    }
    const smal = b < 520; c.fillStyle = '#fff'; c.fillRect(0, 0, b, h);
    // wijzerplaat
    const x = smal ? b / 2 : 130, y = 132, R = 92, hoek = v => -Math.PI / 2 + klem(v - 50, -2.5, 2.5) / 2.5 * 1.35; c.lineWidth = 16; [[47.5, 49.8, '#f3b5a9'], [49.8, 50.2, '#7fd08f'], [50.2, 52.5, '#f3b5a9']].forEach(([a, e, kl]) => { c.strokeStyle = kl; c.beginPath(); c.arc(x, y, R, hoek(a), hoek(e)); c.stroke(); });
    schrijf(c, x, y - R - 14, '50', { maat: 14, vet: 1, anker: 'center' }); [48, 49, 51, 52].forEach(v => { const a = hoek(v); schrijf(c, x + Math.cos(a) * (R - 26), y + Math.sin(a) * (R - 26) + 5, String(v), { maat: 14, anker: 'center' }); }); c.strokeStyle = K.inkt; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(hoek(f)) * (R + 2), y + Math.sin(hoek(f)) * (R + 2)); c.stroke(); bol(c, x, y, 8, K.geel); schrijf(c, x, y + 38, nl(f, 2) + ' Hz', { maat: 22, vet: 1, anker: 'center' });
    if (loopt) schrijf(c, x, y + 62, `nog ${Math.ceil(DUUR - t)} seconden`, { maat: 14, anker: 'center' });
    // twee balken: opwek en vraag
    const bx = smal ? 92 : 340, by = smal ? 226 : 74, L = b - bx - 60, geg = op - (loopt || klaar ? (t > 29 ? 1.5 : 0) : 0); [['opwek', geg, K.oranje], ['vraag', vraag, K.blauw]].forEach(([n, v, kl], i) => { const Y = by + i * 46; schrijf(c, bx - 10, Y + 20, n, { maat: 15, anker: 'right' }); c.fillStyle = kl; c.fillRect(bx, Y, L * v / 15, 28); schrijf(c, bx + L * v / 15 + 8, Y + 20, nl(v, 1), { maat: 14, vet: 1 }); });
    if (!smal) { const gy = 226, gb = b - bx - 20; schrijf(c, bx - 10, gy + 5, 'verloop', { maat: 15, anker: 'right' }); c.strokeStyle = '#7fd08f'; c.lineWidth = 12; c.globalAlpha = .5; c.beginPath(); c.moveTo(bx, gy); c.lineTo(bx + gb, gy); c.stroke(); c.globalAlpha = 1; c.strokeStyle = K.inkt; c.lineWidth = 2; c.beginPath(); spoor.forEach(([q, v], i) => { const X = bx + gb * q / DUUR, Y = gy - klem(v - 50, -1, 1) * 30; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); }
    return loopt;
  });
  $('hertz-start').addEventListener('click', () => { t = 0; f = 50; op = 10; vraag = 10; goed = 0; spoor = []; klaar = false; loopt = true; s.v = 100; $('hertz-start').textContent = 'Begin opnieuw'; start(); });
})();
