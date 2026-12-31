/* Het boodschappenlijstje, het verzonnen woord en de volgorde van een zin. */
(function () {
  'use strict';
  const { $, BLAUW, ROOD, GEEL, INKT, WIT, BLEEK, nl, f1, vak, rond, lijn, pad, tekst, regels, zet, schuif, keuze } = T;
  const GEWOON = ['brood', 'melk', 'uien', 'rijst', 'koffie', 'zeep'];
  const LAATST = { kaas: ['kaas', 'Kaas past in het rijtje. Niets te melden.'], grit: ['kattengrit', 'Een ander gangpad, maar nog steeds boodschappen.'], alibi: ['een alibi', 'Dit hoort niet op het lijstje, en toch snap je het meteen: iemand heeft iets op zijn kerfstok en moet ook nog eten.'], hoek: ['tangens', 'Tangens is een begrip uit de wiskunde. Het past het slechtst bij boodschappen, maar je kunt er geen verhaal bij bedenken. Alleen vreemd zijn is dus niet genoeg.'] };
  const aantal = schuif('aantal', n => nl(n), () => teken()), laatste = keuze('laatste', () => teken());
  const teken = zet('lijstplaat', b => {
    const n = aantal.v, br = Math.min(300, b - 60), x = (b - br) / 2, h = 74 + (n + 1) * 34; let s = `<g transform="rotate(-1.5 ${b / 2} ${h / 2})">` + vak(x + 5, 23, br, h, BLEEK, 3) + vak(x, 18, br, h, WIT, 3) + tekst(x + 22, 52, 'Nog halen', { titel: true, maat: 19 });
    for (let i = 0; i <= n; i++) { const y = 84 + i * 34, raar = i === n, r = raar && (laatste.v === 'alibi' || laatste.v === 'hoek'); s += rond(x + 30, y - 5, 6, raar ? (r ? ROOD : BLAUW) : BLAUW) + tekst(x + 48, y, raar ? LAATST[laatste.v][0] : GEWOON[i], { maat: 18, vet: raar }) + lijn(x + 18, y + 10, x + br - 18, y + 10, BLEEK, 1.5); }
    s += '</g>';
    const patroon = n === 0 ? 'Er staat niets voor, dus er is nog geen verwachting om te breken.' : n === 1 ? 'Met één gewoon ding ervoor weet je nog niet zeker waar het lijstje over gaat.' : n === 2 ? 'Twee gewone dingen is het kleinste aantal dat een patroon maakt. Het derde mag het breken.' : `Na ${n} gewone dingen is het patroon allang duidelijk. De rest is wachten.`;
    $('lijst-tekst').textContent = n === 0 ? patroon : LAATST[laatste.v][1] + ' ' + patroon;
    return { h: h + 44, s };
  });

  // verzonnen woorden
  const plek = b => v => 26 + (b - 52) * Math.max(0, Math.min(1, (0.35 - v) / 0.24));
  const tekenW = zet('woordplaat', b => {
    const p = plek(b), a = $('woord-a').value.trim().slice(0, 16), c = $('woord-b').value.trim().slice(0, 16), va = H.gewoon(a), vc = H.gewoon(c); let s = `<defs><linearGradient id="gw"><stop offset="0" stop-color="${BLAUW}"/><stop offset="1" stop-color="${ROOD}"/></linearGradient></defs>` + vak(26, 66, b - 52, 16, 'url(#gw)', 8);
    s += tekst(26, 134, 'gewone letters') + tekst(b - 26, 134, 'vreemde letters', { anker: 'end' });
    [[a, va, 1], [c, vc, 0]].forEach(([t, v, boven]) => { if (v === null) return; const x = p(v), half = Helder.wijd(t, 600) * 18 / 2, tx = Math.max(16 + half, Math.min(b - 16 - half, x)); s += rond(x, 74, 11, GEEL, `stroke="${INKT}" stroke-width="2.5"`) + tekst(tx, boven ? 46 : 110, t.replace(/[<&]/g, ''), { anker: 'middle', vet: true, maat: 18 }); });
    $('woord-tekst').textContent = va === null || vc === null ? 'Vul twee verzonnen woorden in.' : Math.abs(va - vc) < 0.012 ? 'Volgens het model schelen deze twee nauwelijks.' : `Het model wijst ‘${va < vc ? a : c}’ aan als het grappigste. Ben je het daarmee eens?`;
    return { h: 152, s };
  });
  ['woord-a', 'woord-b'].forEach(i => $(i).addEventListener('input', tekenW));

  // de volgorde: * markeert het woord waarop je het begrijpt
  const ZIN = { a: ['Ik wil vredig in mijn slaap sterven, net als mijn opa. Niet gillend, zoals de mensen in zijn *bus.', 'Het woord dat alles verklaart staat helemaal achteraan. Tot die plek is het een zin over een mooie dood.'],
    b: ['Ik wil vredig in mijn slaap sterven, net als mijn opa. Niet gillend, zoals de mensen in de *bus die hij op dat moment bestuurde.', 'Je hebt het al door bij ‘bus’. Daarna praat de verteller nog zes woorden door, en jij zit te wachten.'],
    c: ['Mijn opa was buschauffeur en is achter het stuur in slaap *gevallen. Hij stierf vredig, zijn passagiers gillend. Ik wil net zo sterven als hij.', 'Dezelfde feiten, in de volgorde waarin ze gebeurden. Nu is het een ongeluk met een vreemde wens erachter.'] };
  const zin = keuze('zin', () => tekenZ());
  const tekenZ = zet('zinplaat', b => {
    const [t, uitleg] = ZIN[zin.v], maat = b < 480 ? 17 : 21, r = maat * 1.95, w = t.split(' '), k = w.findIndex(q => q[0] === '*'); let x = 18, y = 18, s = '';
    w.forEach((q, i) => { const l = q.replace('*', ''), br = Helder.wijd(l, 600) * maat + maat * 0.7; if (x + br > b - 14) { x = 18; y += r; } s += vak(x, y, br, r - 6, i < k ? '#cfdeff' : i === k ? ROOD : BLEEK, 6) + tekst(x + maat * 0.35, y + r * 0.6, l, { maat, vet: true, kleur: i === k ? WIT : INKT }); x += br + 5; });
    y += r + 12; const na = w.length - 1 - k;
    s += [['#cfdeff', 'nog niets door'], [ROOD, 'omslagwoord'], [BLEEK, 'naloop']].map(([kl, l], i) => { const xx = 18 + (b < 480 ? i * (b - 24) / 3 : i * 170); return vak(xx, y, 14, 14, kl, 3, `stroke="${INKT}"`) + tekst(xx + 20, y + 13, l, { maat: b < 400 ? 12 : 14 }); }).join('');
    $('zin-tekst').textContent = `${na === 0 ? 'Geen naloop.' : `Naloop: ${na} ${na === 1 ? 'woord' : 'woorden'}.`} ${uitleg}`;
    return { h: y + 32, s };
  });
})();
