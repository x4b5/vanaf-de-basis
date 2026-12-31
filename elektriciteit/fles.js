/* Lading en spanning uit elkaar: een bak waarvan de breedte de capaciteit is en de hoogte de spanning. Het oppervlak is de lading. */
(function () {
  'use strict';
  const { K, nl, rond2, tekst, lijn, pad, vak, elektron, zet, schuif, rij, zeg } = Teken;
  const DING = { mens: { naam: 'Jij op sokken', C: .15, max: 25 }, fles: { naam: 'Eén Leidse fles', C: 1, max: 40 }, vier: { naam: 'Vier flessen aan elkaar', C: 4, max: 40 } };
  let ding = 'mens';
  const s = schuif('fles-q', v => nl(v / 10, 1) + ' µC', () => { teken(); toon(); });
  const reken = () => { const d = DING[ding], Q = s.v / 10, V = Math.min(d.max, Q / d.C), vol = Q / d.C > d.max; return { ...d, Q: vol ? V * d.C : Q, V, vol, E: .5 * V * V * d.C }; }; // µC, nF, kV, mJ
  const teken = zet('p-fles', b => {
    const r = reken(), h = 330, onder = h - 46, schaal = 6, breed = Math.max(b - 150, 160) / 4, B = Math.max(9, r.C * breed), x0 = 62, H = r.V * schaal; let t = vak(0, 0, b, h, '#fff');
    for (let v = 0; v <= 40; v += 10) t += lijn(x0 - 8, onder - v * schaal, b - 10, onder - v * schaal, K.licht, 1.5) + tekst(x0 - 14, onder - v * schaal + 5, v ? v + ' kV' : '0', { anker: 'end', maat: 14 });
    t += vak(x0, onder - H, B, H, '#ffe9a0') + pad(`M${x0} ${onder - 40 * schaal - 8}L${x0} ${onder}L${x0 + B} ${onder}L${x0 + B} ${onder - 40 * schaal - 8}`, 'none', K.inkt, 3.5);
    if (H > 1) t += lijn(x0, onder - H, x0 + B, onder - H, K.rood, 5);
    const n = Math.round(r.Q * 1.4), kol = Math.max(1, Math.floor(B / 17)), rijen = Math.ceil(n / kol) || 1; if (B > 14) for (let i = 0; i < n; i++) { const kx = x0 + B * ((i % kol) + .5) / kol, ky = onder - H * (Math.floor(i / kol) + .5) / rijen; if (H > 12) t += elektron(kx, ky, 5); }
    if (r.vol) t += pad(`M${x0 + B + 4} ${onder - H - 4}l14 10l-8 4l16 14l-9 3l14 18`, 'none', K.oranje, 5) + tekst(x0 + B + 40, onder - H + 16, 'slaat over', { vet: 1 });
    t += tekst(x0, h - 16, r.naam.toLowerCase(), { maat: 15, vet: 1 });
    return { h, s: t };
  });
  function toon() {
    const r = reken(), mm = r.V / 3;
    zeg('fles-v', rond2(r.V * 1000) + ' V'); zeg('fles-e', r.E < 1000 ? rond2(r.E) + ' mJ' : rond2(r.E / 1000) + ' J');
    zeg('fles-tekst', !r.Q ? 'Nog niets geladen.' : `Een vonk tot ongeveer ${rond2(mm)} mm. ` + (ding === 'mens' ? (r.V > 3 ? 'Dit is de tik van een deurklink: duizenden volts, maar zo weinig energie dat je alleen schrikt.' : 'Onder een paar duizend volt voel je hier nog niets van.') : ding === 'fles' ? (r.E > 100 ? 'Zo’n fles gaf in Leiden de harde schok. Een fles houdt bij dezelfde spanning veel meer vast dan jij.' : 'Zoals je ziet kost het veel meer lading om een fles op spanning te krijgen.') : 'De bak is vier keer zo breed. Met dezelfde lading krijg je daardoor een kwart van de spanning, en ook een kwart van de energie. Vier flessen geven pas een hardere klap dan één als je ze even hoog oplaadt, en daar is vier keer zoveel lading voor nodig.'));
  }
  rij('fles-ding', Object.entries(DING).map(([k, d]) => [k, d.naam]), ding, v => { ding = v; teken(); toon(); });
  toon();
})();
