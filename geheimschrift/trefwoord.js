/* Het trefwoord: elke letter een eigen verschuiving. Eerst de lengte vinden, dan per plek tellen. */
(function () {
  'use strict';
  const { $, L, nl, zet, tekst, vak, lijn, schuif, strook, ORANJE, GRIJS, SLEUTEL, GROEN, BLAUW, INKT, GOED, KLAAR, WIT } = T;
  const TEKST = C.naar('DE WAGENS STAAN KLAAR ACHTER HET OUDE STATION EN VERTREKKEN ZODRA HET DONKER IS NEEM DE WEG LANGS DE RIVIER WANT DE BRUG WORDT BEWAAKT DE MANNEN BIJ DE MOLEN WETEN VAN NIETS EN DAT MOET ZO BLIJVEN GEEF DEZE BRIEF AAN NIEMAND EN VERBRAND HEM NADAT JE HEM HEBT GELEZEN');
  const SL = C.naar('SPION'), G = C.veel(TEKST, SL), gezien = new Set([1]);
  strook('tref-geheim', C.van(G.slice(0, 60)), 'geheim klein');
  const sd = schuif('kopie', v => v + (v === 1 ? ' plek' : ' plekken'), () => { gezien.add(sd.v); tekenD(); });
  const tekenD = zet('kopieplaat', b => {
    const w = b < 520 ? 17 : 22, n = Math.floor((b - 24) / w), d = sd.v, m = b < 520 ? 13 : 16; let s = tekst(12, 20, 'De brief, en eronder dezelfde brief, opgeschoven', { maat: 14 });
    if (b < 420) s = tekst(12, 20, 'De brief, en zichzelf, opgeschoven', { maat: 14 });
    for (let i = 0; i < n; i++) {
      const zelf = i >= d && G[i] === G[i - d], x = 12 + i * w;
      s += vak(x, 32, w, 26, zelf ? SLEUTEL : '#ffc9a8', 0, 1) + tekst(x + w / 2, 50, L(G[i]), { anker: 'middle', maat: m, vet: true, mono: true });
      if (i >= d) s += vak(x, 62, w, 26, zelf ? SLEUTEL : '#ffc9a8', 0, 1) + tekst(x + w / 2, 80, L(G[i - d]), { anker: 'middle', maat: m, vet: true, mono: true });
    }
    const y0 = 236, bw = (b - 24) / 12, mx = 0.1;
    s += tekst(12, 118, 'Deel dat gelijk valt (stippellijn: toeval)', { maat: 14 });
    [1 / 26].forEach(p => { const y = y0 - p / mx * 96; s += lijn(12, y, b - 12, y, INKT, 1.2, '4 4'); });
    for (let k = 1; k <= 12; k++) { const p = C.samenval(G, k), x = 12 + (k - 1) * bw; if (gezien.has(k)) s += vak(x + 3, y0 - p / mx * 96, bw - 6, p / mx * 96, k === d ? SLEUTEL : ORANJE, 2, k === d ? 1.5 : 0); else s += tekst(x + bw / 2, y0 - 8, '?', { anker: 'middle', maat: 14 }); s += tekst(x + bw / 2, y0 + 18, String(k), { anker: 'middle', maat: 14, vet: k === d }); }
    const p = C.samenval(G, d);
    $('kopie-tekst').textContent = `Bij ${d} ${d === 1 ? 'plek' : 'plekken'} valt ${nl(100 * p, 1)}% gelijk.` + (gezien.size < 12 ? ' Schuif door tot je alle twaalf staven hebt.' : ' Twee staven steken er duidelijk bovenuit: 5 en 10. Na tien plekken is een trefwoord van vijf letters precies twee keer herhaald, dus het trefwoord heeft vijf letters.');
    return { h: y0 + 30, s };
  });
  // tweede stap: vijf brieven van Caesar
  const s = [0, 0, 0, 0, 0]; let kol = 0;
  const ks = schuif('kolomschuif', v => L(v), () => { s[kol] = ks.v; tekenK(); });
  const tekenK = zet('kolomplaat', b => {
    const n = C.tel(G.filter((_, i) => i % 5 === kol)), tot = n.reduce((a, c) => a + c), st = (b - 16) / 26, m = b < 520 ? 12 : 15, z = p => Math.min(1, p / 32) * 120;
    let u = tekst(10, 20, b < 480 ? 'Blauw: Nederlands. Oranje: deze plek' : 'Blauw: zo vaak komt een letter voor in het Nederlands. Oranje: op deze plek in de brief', { maat: 14 });
    for (let c = 0; c < 26; c++) { const x = 8 + c * st; u += vak(x + 1, 158 - z(TAAL.letter[c]), st - 2, z(TAAL.letter[c]), '#8fb3f2', 1) + vak(x + st * 0.3, 158 - z(100 * n[(c + s[kol]) % 26] / tot), st * 0.4, z(100 * n[(c + s[kol]) % 26] / tot), ORANJE, 1) + tekst(x + st / 2, 176, L(c), { anker: 'middle', maat: m, vet: true, mono: true }); }
    strook('tref-sleutel', C.van(s), 'sleutel');
    const af = s.every((v, i) => v === SL[i]), uit = C.veel(G.slice(0, 60), s, -1);
    strook('tref-gelezen', C.van(uit), (af ? 'goed' : 'klaar') + ' klein');
    if (!af) [...$('tref-gelezen').children].forEach((e, i) => { e.style.background = i % 5 === kol ? '#ffd23a' : ''; });
    $('kolom-tekst').textContent = af ? 'Gekraakt. Het trefwoord is SPION, en geen van de vijf letters hoefde je te raden.' : 'Schuif tot de oranje staven op de blauwe vallen. Let vooral op de hoge E en N en het lege stuk rond Q, X en Y.';
    return { h: 186, s: u };
  });
  T.keuze('plek', v => { kol = +v; ks.zet(s[kol]); tekenK(); });
})();
