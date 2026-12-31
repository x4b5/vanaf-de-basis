/* Helium koken: neutronen vervallen tot de fusie begint. Daarna gaan bijna alle neutronen in helium zitten. En in de verdieping: weeg de gewone stof met deuterium. */
(function () {
  'use strict';
  const K = window.Korrel, H = window.Heelal, { $, tekst, stip, lijn } = K, N = 160, vanSchuif = v => 10 ** (v / 1000 * 3.7);
  function teken() {
    const s = vanSchuif(+$('hel').value), x = H.neutronen(s), n = Math.round(N * x), svg = $('p-hel'), b = K.doek(svg, 300), he = Math.floor(n / 2), smal = b < 520;
    /* links de heliumkernen, daarnaast de losse protonen */
    const r = smal ? 5.5 : 7.5, hs = r * 5.4, heK = Math.max(1, Math.ceil(he / 5)), ph = N - he * 4; let t = '';
    for (let i = 0; i < he; i++) { const cx = 14 + r * 2 + Math.floor(i / 5) * hs, cy = 72 + (i % 5) * hs * 0.98; [[-1, -1, 1], [1, 1, 1], [1, -1, 0], [-1, 1, 0]].forEach(([a, c, ne]) => { t += stip(cx + a * r * 0.86, cy + c * r * 0.86, r, ne ? K.NEUTRON : K.PROTON, 'stroke="#fff" stroke-width="1"'); }); }
    const x0 = he ? 14 + heK * hs + r * 3 : 14 + r, kol = Math.floor((b - x0 - 8) / (r * 2.5)); for (let i = 0; i < ph; i++) t += stip(x0 + (i % kol) * r * 2.5, 66 + Math.floor(i / kol) * r * 2.5, r, K.PROTON);
    t += tekst(12, 36, `${he} helium`, { aan: 'start', maat: 17, vet: 600 }) + tekst(b - 12, 36, `${ph} waterstof`, { aan: 'end', maat: 17, vet: 600 });
    svg.innerHTML = t; const y = 200 * x; $('o-hel').textContent = K.duur(s); $('hel-deel').textContent = `${K.rondaf(y, y < 10 ? 2 : 3)} procent`;
    $('hel-tekst').textContent = y > 23.8 && y < 25.6 ? 'Raak, op hooguit één procentpunt na. Zo lang duurde het ongeveer ook in het echt: in oud gas is 24,6 procent helium gemeten.' : y >= 25.6 ? 'Te vroeg. Er zijn nog veel neutronen, dus er ontstaat te veel helium.' : 'Te laat. Losse neutronen vallen uiteen: na ruim tien minuten is de helft weg. Er ontstaat te weinig helium.';
  }
  K.schuif('hel', teken); $('hel-echt').addEventListener('click', () => K.zet('hel', Math.log10(216) / 3.7 * 1000));

  /* weegschaal: machtswetten uit het LBT Yp-project (2026), geijkt bij η = 6,12·10⁻¹⁰ */
  const Yp = e => 0.24672 * (e / 6.12) ** 0.039, D = e => 2.493 * (e / 6.12) ** -1.634;
  function weeg() {
    const e = +$('weeg').value, svg = $('p-weeg'), b = K.doek(svg, 250), L = 14, R = b - 14, balk = (y, naam, van, tot, meting, foutje, w, een) => { const X = v => L + (Math.log(v) - Math.log(van)) / (Math.log(tot) - Math.log(van)) * (R - L), raak = Math.abs(w - meting) <= foutje; return tekst(L, y - 28, naam, { aan: 'start', maat: 16, vet: 600 }) + `<rect x="${L}" y="${y - 14}" width="${R - L}" height="28" fill="#fff"/><rect x="${X(meting - foutje).toFixed(1)}" y="${y - 14}" width="${Math.max(5, X(meting + foutje) - X(meting - foutje)).toFixed(1)}" height="28" fill="#8fdcbd"/>` + lijn([[X(w), y - 20], [X(w), y + 20]], raak ? K.ELEKTRON : K.PROTON, 6) + tekst(Math.max(L + 60, Math.min(R - 60, X(w))), y + 42, een(w), { maat: 16, vet: 600 }); };
    svg.innerHTML = balk(58, 'Helium, deel van de massa', 0.215, 0.275, 0.2458, 0.0026, Yp(e), w => `${K.vast(w * 100, 1)} procent`) + balk(176, 'Deuterium per 100.000 waterstof', 0.9, 50, 2.513, 0.11, D(e), w => K.rondaf(w, 3));
    $('o-weeg').textContent = `${K.vast(e, 1)} per 10 miljard`; const raak = Math.abs(D(e) - 2.513) < 0.11;
    $('weeg-tekst').textContent = raak ? `Beide kloppen. Gewone stof is dan ${K.rondaf(e * 0.8, 2)} procent van alles wat er is.` : D(e) > 2.513 ? 'Te weinig stof: de kernen botsen te zelden, dus er blijft veel deuterium over dat nooit helium werd.' : 'Te veel stof: bijna alle deuterium wordt opgebruikt.';
  }
  K.schuif('weeg', weeg);
})();
