/* Vier proeven over rechten, papieren en rekeningen: garantie, erven, de laatste dag voor bezwaar en beleggingskosten. */
(function () {
  'use strict';
  const { K, $, f1, klem, nl, euro, tekst, lijn, pad, rond, vak, regels, zet, schuif, rij, zeg } = Teken;

  // garantie: alleen het eerste jaar en de dure machine na vijf jaar staan bij de ACM; de rest van het verloop is een voorbeeld
  let duur = 'duur';
  const jaar = schuif('gar-jaar', v => v === 0 ? 'net gekocht' : `${nl(v, v % 1 ? 1 : 0)} jaar oud`, () => { lint(); garTekst(); });
  const eind = () => duur === 'duur' ? [5, 11] : [3, 7];
  const lint = zet('p-garantie', b => {
    const m = b < 560 ? 14 : 15.5, x0 = 14, w = b - 28, px = v => x0 + v / 12 * w, [z, e] = eind();
    const balk = (y, a, tot, vul) => vak(x0, y + 9, w, 26, K.bleek, 5) + vak(px(a), y + 9, px(tot) - px(a), 26, vul, 5, K.inkt, 1.5);
    let s = '<defs><linearGradient id="gar-verloop"><stop offset="0" stop-color="#2f9e6e"/><stop offset="' + f1(z / e * 100) / 100 + '" stop-color="#2f9e6e"/><stop offset="1" stop-color="#2f9e6e" stop-opacity=".06"/></linearGradient></defs>';
    s += balk(24, 0, 2, K.blauw) + balk(88, 0, 1, K.oranje) + balk(152, 0, e, 'url(#gar-verloop)');
    for (let i = 0; i <= 12; i += 2) s += lijn(px(i), 194, px(i), 200, K.inkt, 2) + tekst(px(i), 217, i, { anker: i ? i === 12 ? 'end' : 'middle' : 'start', maat: m });
    s += tekst(b / 2, 237, 'jaren na de aankoop', { anker: 'middle', maat: m }); const p = px(jaar.v); s += lijn(p, 30, p, 194, K.inkt, 3) + pad(`M${f1(p - 9)} 194L${f1(p + 9)} 194L${f1(p)} 182Z`, K.geel, K.inkt, 2) + [[24, 'Garantie van de fabriek (hier 2 jaar)'], [88, 'De winkel moet bewijzen dat jij het deed'], [152, 'Garantie volgens de wet']].map(([y, t]) => tekst(x0, y, t, { maat: m, vet: 1, rand: 1 })).join('');
    return { h: 246, s };
  });
  function garTekst() {
    const v = jaar.v, [z, e] = eind();
    zeg('gar-tekst', v <= 1 ? '<b>Je staat sterk.</b> In het eerste jaar gaat de wet ervan uit dat het aan de machine lag. Beweert de winkel dat jij iets fout deed, dan moet de winkel dat bewijzen.' : v <= 2 ? '<b>Je kunt nog op twee soorten garantie een beroep doen.</b> De fabrieksgarantie loopt nog, en de wettelijke garantie ook. Na het eerste jaar moet je bij discussie wel zelf aannemelijk maken dat je de machine normaal gebruikte.' : v <= z ? '<b>De fabrieksgarantie is voorbij, de wettelijke niet.</b> Van deze machine mag je verwachten dat hij langer meegaat, dus waarschijnlijk heb je recht op gratis reparatie of vervanging. Bij discussie moet jij wel aannemelijk maken dat je hem normaal gebruikte.' : v <= e ? '<b>Je recht op garantie is nu onzeker, dus overleg met de winkel.</b> Hoe ouder de machine, hoe minder je nog mag verwachten. Wat de winkel beloofde en wat je betaalde, tellen mee.' : '<b>Je hebt nu waarschijnlijk geen recht meer op garantie.</b> De machine heeft de tijd meegedaan die je ervan mocht verwachten.');
  }
  rij('gar-soort', [['duur', 'Dure machine'], ['goedkoop', 'Goedkope machine']], 'duur', k => { duur = k; lint(); garTekst(); }); garTekst();

  // erven: een huis van 400.000 euro zonder schuld, ieder de helft; tarieven en vrijstellingen van 2027 (Staatscourant 2026, 43889)
  const WAARDE = 200000, belasting = (n, vrij, a, c) => { const x = Math.max(0, n - vrij), g = 158669; return Math.min(x, g) * a + Math.max(0, x - g) * c; };
  const vink = id => $(id).checked;
  function erf() {
    const trouw = vink('erf-trouw'), kind = vink('erf-kind'), test = vink('erf-test') && !trouw, contract = vink('erf-contract') && !trouw, vijf = vink('erf-vijf');
    ['erf-test', 'erf-contract', 'erf-vijf'].forEach(i => { $(i).disabled = trouw; });
    if (trouw) return { wie: 'partner', tax: 0, t: kind ? '<b>Je partner krijgt de hele erfenis.</b> Zo regelt de wet dat als je getrouwd bent of een geregistreerd partnerschap hebt. De kinderen hebben recht op hun deel in geld, maar kunnen dat meestal pas opvragen als de tweede ouder overlijdt.' : '<b>Je partner krijgt de hele erfenis.</b> Zo regelt de wet dat als je getrouwd bent of een geregistreerd partnerschap hebt en geen kinderen hebt.' };
    if (!test && !contract) return { wie: kind ? 'kinderen' : 'familie', tax: -1, t: `<b>Je partner krijgt niets.</b> De helft van het huis gaat naar ${kind ? 'de kinderen' : 'je ouders, broers en zussen'}. Je partner is dan samen met hen eigenaar. Wie van de twee kanten wil verkopen, kan dat uiteindelijk afdwingen.${vijf ? ' Dat jullie al vijf jaar samenwonen, verandert daar niets aan.' : ''}` };
    const fiscaal = contract || vijf, tax = fiscaal ? belasting(WAARDE, 849564, .1, .2) : belasting(WAARDE, 2841, .3, .4), door = test ? 'het testament' : 'de afspraak in het samenlevingscontract dat gezamenlijk bezit naar de ander gaat';
    return { wie: 'partner', tax, t: `<b>Je partner krijgt jouw helft,</b> door ${door}. ${fiscaal ? 'De Belastingdienst ziet jullie als partners, dus over dit bedrag is geen erfbelasting nodig.' : `De Belastingdienst ziet jullie nog niet als partners. Je partner betaalt daarom <b>${euro(tax)}</b> erfbelasting. Met een samenlevingscontract van de notaris, minstens een half jaar oud, was dat nul.`}${kind && test ? ' De kinderen kunnen nog wel hun wettelijke minimum opeisen: de helft van wat ze zonder testament kregen.' : ''}` };
  }
  const erfenis = zet('p-erven', b => {
    const u = erf(), h = 292, c = b / 2, m = b < 560 ? 14 : 16, L = Math.max(66, b * .19), R = b - L, kleurP = u.wie === 'partner' ? K.groen : '#fff', naam = u.wie === 'kinderen' ? ['kinderen'] : u.wie === 'familie' ? ['ouders, broers', 'en zussen'] : ['familie'];
    const mens = (x, y, vul, r = 13) => rond(x, y, r, vul, K.inkt, 2) + pad(`M${f1(x - r * 1.5)} ${y + r * 3.4}V${y + r * 2.4}Q${f1(x - r * 1.5)} ${y + r * 1.3} ${f1(x)} ${y + r * 1.3}T${f1(x + r * 1.5)} ${y + r * 2.4}V${y + r * 3.4}Z`, vul, K.inkt, 2);
    let s = pad(`M${f1(c - 72)} 76L${f1(c)} 22L${f1(c + 72)} 76Z`, '#f3b79d', K.inkt, 2.5) + vak(c - 60, 76, 60, 74, '#fff', 0, K.inkt, 2.5) + vak(c, 76, 60, 74, K.geel, 0, K.inkt, 2.5) + tekst(c - 30, 118, 'partner', { anker: 'middle', maat: 13.5, vet: 1 }) + tekst(c + 30, 118, 'jij', { anker: 'middle', maat: 13.5, vet: 1 });
    const d = u.wie === 'partner' ? L : R; s += pad(`M${f1(c + 30)} 152Q${f1(c + 30)} 196 ${f1(d + (d < c ? 46 : -46))} 206`, 'none', K.groen, 7) + pad(`M${f1(d + (d < c ? 62 : -62))} 194L${f1(d + (d < c ? 42 : -42))} 207L${f1(d + (d < c ? 60 : -60))} 219`, 'none', K.groen, 7);
    s += mens(L, 190, kleurP) + tekst(L, 254, 'partner', { anker: 'middle', maat: m, vet: 1 }) + mens(R - 13, 192, u.wie === 'partner' ? '#fff' : K.groen, 11) + mens(R + 15, 192, u.wie === 'partner' ? '#fff' : K.groen, 11) + naam.map((n, i) => tekst(Math.min(R, b - 52), 254 + i * 18, n, { anker: 'middle', maat: m, vet: 1 })).join('');
    if (u.tax > 0) s += vak(L - 54, 262, 108, 25, K.rood, 6) + `<text x="${f1(L)}" y="280" text-anchor="middle" style="font-size:14px;font-weight:600;fill:#fff">− ${euro(u.tax)}</text>`;
    return { h, s };
  });
  const erfBij = () => { erfenis(); zeg('erf-tekst', erf().t); }; ['erf-trouw', 'erf-kind', 'erf-test', 'erf-contract', 'erf-vijf'].forEach(i => $(i).addEventListener('change', erfBij)); erfBij();

  // zes weken: de termijn begint de dag na de datum van het besluit; eindigt hij in het weekend, dan telt de maandag
  const dag = 864e5, in2 = d => d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const vandaag = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
  const iso = ms => new Date(ms).toISOString().slice(0, 10); $('brief').value = iso(vandaag() - 10 * dag);
  function termijn() { const b = Date.parse($('brief').value + 'T00:00:00Z'); if (isNaN(b)) return null; let l = b + 42 * dag; const w = new Date(l).getUTCDay(), schuift = w === 6 ? 2 : w === 0 ? 1 : 0; return { b, l: l + schuift * dag, schuift, n: Math.round((vandaag() - b) / dag) }; }
  const strook = zet('p-weken', b => {
    const T = termijn(), rijen = T && T.schuift ? 7 : 6, eind = 42 + (T ? T.schuift : 0), w = Math.min(52, (b - 74) / 7), hr = 34, x0 = 62; let s = '';
    for (let r = 0; r < rijen; r++) { s += tekst(4, 32 + r * hr, 'week ' + (r + 1), { maat: 13.5 }); for (let k = 0; k < 7; k++) { const i = r * 7 + k + 1; if (i > eind) break; const weg = T && i < T.n, nu = T && i === T.n; s += vak(x0 + k * w, 12 + r * hr, w - 5, hr - 6, nu ? K.geel : weg ? '#c9cfdc' : i > 35 ? '#ffb680' : '#a9dcc3', 5, K.inkt, nu ? 3 : 1); if (i === eind && !nu) s += tekst(x0 + k * w + (w - 5) / 2, 12 + r * hr + 19, i, { anker: 'middle', maat: 13.5, vet: 1 }); if (nu) s += tekst(x0 + k * w + (w - 5) / 2, 12 + r * hr + 19, w > 44 ? 'nu' : '●', { anker: 'middle', maat: 13.5, vet: 1 }); } }
    return { h: 12 + rijen * hr + 6, s };
  });
  function wekenTekst() {
    const T = termijn(); if (!T) { zeg('weken-tekst', 'Kies de datum die op de brief staat.'); return; }
    const over = Math.round((T.l - vandaag()) / dag);
    zeg('weken-tekst', `De laatste dag is <b>${in2(new Date(T.l))}</b>.${T.schuift ? ' De zes weken eindigen in een weekend, daarom telt de maandag erna.' : ''} ${T.n < 0 ? 'De datum die je invulde, ligt in de toekomst. Klopt die wel?' : over < 0 ? 'Die dag is voorbij. Maak dan alsnog zo snel mogelijk bezwaar en schrijf op waarom het later werd.' : over === 0 ? '<b>Dat is vandaag.</b> Stuur nu een voorlopig bezwaar. De uitleg mag later.' : `Je hebt nog ${over} ${over === 1 ? 'dag' : 'dagen'}. Lukt een goede brief niet op tijd, stuur dan eerst een voorlopig bezwaar.`}`);
  }
  $('brief').addEventListener('input', () => { strook(); wekenTekst(); }); wekenTekst();

  // beleggen: eenmalig 10.000 euro, 5 procent groei per jaar voor aftrek van kosten
  const GROEI = .05, jaren = schuif('kos-jaar', v => v + ' jaar', () => kosBij()), pct = schuif('kos-pct', v => nl(v, 2) + ' procent per jaar', () => kosBij());
  const na = (t, k) => 1e4 * (1 + GROEI - k / 100) ** t;
  const lijnen = zet('p-kosten', b => {
    const h = 310, l = 14, r = b - 14, o = 262, bo = 46, T = jaren.v, k = pct.v, top = na(T, 0), px = t => l + t / T * (r - l), py = v => o - v / top * (o - bo), m = b < 560 ? 14 : 15.5, P = f => Array.from({ length: 41 }, (_, i) => `${f1(px(T * i / 40))} ${f1(py(f(T * i / 40)))}`);
    let s = pad(`M${P(t => na(t, 0)).join('L')}L${P(t => na(t, k)).reverse().join('L')}Z`, '#f08a7d', 'none', 0) + pad(`M${P(t => na(t, k)).join('L')}L${r} ${o}L${l} ${o}Z`, '#8fd3b1', 'none', 0) + pad(`M${P(t => na(t, 0)).join('L')}`, 'none', K.rood, 3) + pad(`M${P(t => na(t, k)).join('L')}`, 'none', '#1d6b49', 3) + lijn(l, o, r, o, K.inkt, 2);
    s += tekst(r, bo - 26, `zonder kosten: ${euro(top)}`, { anker: 'end', maat: m, vet: 1 }) + tekst(r - 10, o - 14, `voor jou: ${euro(na(T, k))}`, { anker: 'end', maat: m, vet: 1 }) + tekst(l, o + 20, 'inleg € 10.000', { maat: m }) + tekst(r, o + 20, `na ${T} jaar`, { anker: 'end', maat: m });
    return { h: 292, s };
  });
  function kosBij() { lijnen(); const a = na(jaren.v, 0), c = na(jaren.v, pct.v), p = (1 - c / a) * 100; zeg('kos-tekst', pct.v === 0 ? 'Zonder kosten is alles voor jou. Zo’n belegging bestaat bijna niet.' : `Van het eindbedrag gaat <b>${nl(p, p < 10 ? 1 : 0)} procent</b> op aan kosten. Dat is ${euro(a - c)} op een inleg van € 10.000. Meestal krijg je daar geen rekening voor.`); }
  [['kos-actief', 1.28], ['kos-index', .21]].forEach(([id, v]) => $(id).addEventListener('click', () => { pct.v = v; kosBij(); })); kosBij();
})();
