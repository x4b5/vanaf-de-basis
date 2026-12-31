/* Een werkende Enigma I met de echte bedrading. De tekening volgt de stroom van toets naar lamp. */
(function () {
  'use strict';
  const { $, L, nl, zet, tekst, vak, lijn, rond, strook, schuif, BLAUW, ORANJE, KLAAR, GEHEIM, SLEUTEL, INKT, GRIJS, WIT } = T;
  const ORDE = [0, 1, 2], ST = C.stekkers('AV BS CG DL FU HZ IN KM OW RX');
  let begin = [12, 14, 11], stand = begin.slice(), in_ = '', uit = '', pad = null, metStekker = true, om = false;
  const stk = () => metStekker ? ST : C.kaal;
  const teken = zet('enigmaplaat', b => {
    const rh = 17, y0 = 46, h = y0 + 26 * rh + 34, y = c => y0 + (c + 0.5) * rh, smal = b < 560;
    // kolommen van links naar rechts: [x, breedte]
    const e = b / 100, K = { spiegel: [2 * e, 13 * e], l: [18 * e, 16 * e], m: [37 * e, 16 * e], r: [56 * e, 16 * e], st: [75 * e, 14 * e], let: [91.5 * e, 7 * e] };
    const kop = (k, t) => tekst(K[k][0] + K[k][1] / 2, 28, t, { anker: 'middle', maat: smal ? 13 : 15, vet: true });
    let s = kop('spiegel', smal ? 'spiegel' : 'Spiegel') + kop('l', smal ? 'rol I' : 'Rol I, traag') + kop('m', smal ? 'rol II' : 'Rol II') + kop('r', smal ? 'rol III' : 'Rol III, snel') + kop('st', smal ? 'stekker' : 'Stekkers');
    const doos = k => vak(K[k][0], y0 - 4, K[k][1], 26 * rh + 8, WIT, 6, 2);
    ['spiegel', 'l', 'm', 'r', 'st'].forEach(k => { s += doos(k); });
    const [sx, sb] = K.spiegel, boog = (a, c, kleur, dik) => { const x = sx + sb - 1, d = Math.min(sb - 6, 6 + Math.abs(a - c) * rh / 5); return `<path d="M${T.f1(x)} ${T.f1(y(a))}H${T.f1(x - d)}V${T.f1(y(c))}H${T.f1(x)}" fill="none" stroke="${kleur}" stroke-width="${dik}"/>`; };
    C.KAATS.forEach((c, i) => { if (i < c) s += boog(i, c, GRIJS, 1); });
    const rollen = ['l', 'm', 'r'];
    rollen.forEach((k, i) => { const [x, w] = K[k], R = C.ROL[ORDE[i]]; for (let c = 0; c < 26; c++) { const d = (R.heen[(c + stand[i]) % 26] - stand[i] + 26) % 26; s += lijn(x + w, y(c), x, y(d), GRIJS, 1); } });
    { const [x, w] = K.st, t = stk(); for (let c = 0; c < 26; c++) s += lijn(x + w, y(c), x, y(t[c]), GRIJS, 1); }
    if (pad) {
      const p = pad, dik = 4, naarL = (k, a, c, kl) => { const [x, w] = K[k]; return lijn(x + w, y(a), x, y(c), kl, dik); }, tussen = (k1, k2, c, kl) => lijn(K[k1][0] + K[k1][1], y(c), K[k2][0], y(c), kl, dik);
      // heen: toets, stekker, r, m, l, spiegel; terug: l, m, r, stekker, lamp
      s += tussen('st', 'let', p[0], BLAUW) + naarL('st', p[0], p[1], BLAUW) + tussen('r', 'st', p[1], BLAUW) + naarL('r', p[1], p[2], BLAUW) + tussen('m', 'r', p[2], BLAUW) + naarL('m', p[2], p[3], BLAUW) + tussen('l', 'm', p[3], BLAUW) + naarL('l', p[3], p[4], BLAUW) + tussen('spiegel', 'l', p[4], BLAUW);
      s += boog(p[4], p[5], INKT, dik);
      s += tussen('spiegel', 'l', p[5], ORANJE) + naarL('l', p[6], p[5], ORANJE) + tussen('l', 'm', p[6], ORANJE) + naarL('m', p[7], p[6], ORANJE) + tussen('m', 'r', p[7], ORANJE) + naarL('r', p[8], p[7], ORANJE) + tussen('r', 'st', p[8], ORANJE) + naarL('st', p[9], p[8], ORANJE) + tussen('st', 'let', p[9], ORANJE);
    }
    const lx = K.let[0] + K.let[1] / 2;
    for (let c = 0; c < 26; c++) { const v = pad && c === pad[0] ? KLAAR : pad && c === pad[9] ? '#ff9a5c' : 0; if (v) s += vak(K.let[0], y(c) - rh / 2 - 1, K.let[1], rh + 2, v, 4, 1.5); s += tekst(lx, y(c) + 5, L(c), { anker: 'middle', maat: 14, vet: !!v, mono: true }); }
    rollen.forEach((k, i) => { s += tekst(K[k][0] + K[k][1] / 2, h - 10, 'stand ' + L(stand[i]), { anker: 'middle', maat: smal ? 13 : 15, vet: true }); });
    return { h, s };
  });
  $('toetsen').innerHTML = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'].map(r => '<div>' + Array.from(r, c => `<button type="button" data-t="${c}">${c}</button>`).join('') + '</div>').join('');
  function vensters() { document.querySelectorAll('[data-rol]').forEach((b, i) => { b.textContent = L(stand[i]); b.setAttribute('aria-label', `Rol ${['links', 'midden', 'rechts'][i]} staat op ${L(stand[i])}, draai een stand verder`); }); }
  function toon() {
    strook('en-in', in_.slice(-36), (om ? 'geheim' : 'klaar') + ' klein'); strook('en-uit', uit.slice(-36), (om ? 'klaar' : 'geheim') + ' klein'); vensters();
    document.querySelectorAll('[data-t]').forEach(b => { b.className = pad && b.dataset.t === L(pad[9]) ? 'lamp' : pad && b.dataset.t === L(pad[0]) ? 'in' : ''; });
    teken();
  }
  function typ(c) { stand = C.stap(stand, ORDE); pad = C.weg(c, stand, ORDE, stk()); in_ += L(c); uit += L(pad[9]); }
  const zeg = t => { $('en-tekst').textContent = t; };
  $('toetsen').addEventListener('click', e => {
    const k = e.target.closest('[data-t]'); if (!k) return; const c = k.dataset.t.charCodeAt(0) - 65; typ(c); toon();
    const zelfde = in_.match(new RegExp(L(c) + '+$'))[0].length;
    zeg(zelfde >= 3 ? `${zelfde} keer ${L(c)} werd ${uit.slice(-zelfde).split('').join(', ')}. De letters tellen helpt hier dus niet meer.` : `${L(c)} ging erin, lamp ${L(pad[9])} brandt. De rechterrol was al een stand gedraaid voordat de stroom liep.` + (in_.length === 2 ? ' Druk een paar keer op dezelfde letter.' : ''));
  });
  const wis = () => { om = false; in_ = uit = ''; pad = null; };
  document.querySelectorAll('[data-rol]').forEach((b, i) => b.addEventListener('click', () => { stand[i] = (stand[i] + 1) % 26; begin = stand.slice(); wis(); toon(); zeg('Nieuwe beginstand. Dit is een deel van de sleutel van die dag.'); }));
  $('en-voorbeeld').addEventListener('click', () => { stand = begin.slice(); wis(); C.naar('GEHEIMSCHRIFT').forEach(typ); toon(); zeg(`GEHEIMSCHRIFT werd ${uit}. Vergelijk de twee woorden letter voor letter: nergens staat dezelfde letter op dezelfde plek, want een Enigma verandert een letter nooit in zichzelf.`); });
  $('en-terug').addEventListener('click', () => { if (!uit) { zeg('Typ eerst iets.'); return; } const g = C.naar(uit); stand = begin.slice(); wis(); om = true; g.forEach(typ); toon(); zeg(`De machine staat weer in de beginstand en kreeg het geheimschrift te typen. Er komt ${uit.slice(0, 36)} uit.`); });
  $('en-wis').addEventListener('click', () => { stand = begin.slice(); wis(); toon(); zeg('Leeg, en terug in de beginstand.'); });
  $('en-stekkers').addEventListener('click', e => { metStekker = !metStekker; e.target.setAttribute('aria-pressed', metStekker); e.target.textContent = metStekker ? '10 stekkers erin' : 'Stekkers eruit'; stand = begin.slice(); wis(); toon(); zeg(metStekker ? 'Tien snoeren verwisselen elk twee letters, vóór en na de rollen.' : 'Zonder stekkers gaat elke letter recht naar de rollen, zoals bij de machine die in winkels te koop was.'); });
  toon();

  // verdieping: hoeveel stekkers geven de meeste standen?
  let tekenS = null; const sk = schuif('snoeren', v => v + (v === 1 ? ' snoer' : ' snoeren'), () => tekenS());
  tekenS = zet('snoerplaat', b => {
    const w = (b - 24) / 14, y0 = 170, mx = C.stekkerkeuzes(11); let s = '';
    for (let k = 0; k < 14; k++) { const q = C.stekkerkeuzes(k) / mx * 130; s += vak(12 + k * w + 3, y0 - Math.max(1, q), w - 6, Math.max(1, q), k === sk.v ? SLEUTEL : ORANJE, 2, k === sk.v ? 1.5 : 0) + tekst(12 + k * w + w / 2, y0 + 18, String(k), { anker: 'middle', maat: 14, vet: k === sk.v }); }
    const n = C.stekkerkeuzes(sk.v); $('snoer-tekst').textContent = `${sk.v} ${sk.v === 1 ? 'snoer' : 'snoeren'}: ${n < 1e6 ? nl(n) : n < 1e9 ? nl(n / 1e6) + ' miljoen' : n < 1e12 ? nl(n / 1e9) + ' miljard' : nl(n / 1e12, 1) + ' biljoen'} ${n < 2 ? 'manier' : 'manieren'}.` + (sk.v === 10 ? ' Dit was het voorschrift.' : sk.v === 11 ? ' Eén snoer meer had nog meer standen gegeven.' : sk.v === 13 ? ' Alle letters zijn nu verwisseld, en het aantal manieren daalt weer.' : '');
    return { h: 198, s };
  });
})();
