/* De meterkast: zes situaties, en welke beveiliging er wat van merkt. Een lichaam rekent als 1000 ohm. */
(function () {
  'use strict';
  const { K, nl, tekst, lijn, pad, vak, rond, zet, rij, zeg } = Teken;
  const S = {
    gewoon: { naam: 'Alles in orde', heen: '9,6 A', terug: '9,6 A', uit: '', t: 'De stroom gaat heen door de bruine draad en terug door de blauwe. De groengele aardedraad doet niets. Zo hoort het.' },
    veel: { naam: 'Te veel apparaten', heen: '29 A', terug: '29 A', uit: 'automaat', t: 'Waterkoker, oven en droger samen op één groep: 6700 watt, dus 29 ampère door een draad die op 16 is berekend. De draad in de muur wordt warm. De automaat voelt dat ook en schakelt binnen enkele minuten uit.' },
    kort: { naam: 'Kortsluiting', heen: 'honderden A', terug: 'honderden A', uit: 'automaat', t: 'Bruin raakt blauw, zonder apparaat ertussen. De stroom schiet omhoog, en een magneetspoeltje in de automaat klapt de schakelaar in ongeveer een honderdste seconde open. Dat is het idee van Ørsted, aan het werk in je meterkast.' },
    kast: { naam: 'Losse draad raakt metaal', heen: 'veel', terug: 'minder', uit: 'aardlek', aarde: 1, t: 'De buitenkant van het apparaat staat onder spanning. De aardedraad biedt meteen een makkelijke weg naar de grond. Er gaat dus meer heen dan er terugkomt, en de aardlekschakelaar slaat af voordat iemand het apparaat aanraakt.', zonder: 'De aardedraad voert de stroom af. Is die verbinding goed, dan slaat de automaat af. Is ze slecht, zoals in deze tekening, dan blijft de automaat aan. Het metaal blijft dan onder spanning staan, en dat merk je pas als je het aanraakt.' },
    mens: { naam: 'Iemand raakt de bruine draad', heen: '9,83 A', terug: '9,60 A', uit: 'aardlek', mens: 1, t: 'Er loopt 0,23 ampère door een lichaam naar de grond. Die komt niet terug door de blauwe draad. De aardlekschakelaar ziet het verschil en schakelt binnen enkele honderdsten van een seconde uit. Een schok krijg je wel.', zonder: '<b>Dit is dodelijk.</b> De automaat grijpt pas in boven 16 ampère. De 0,23 ampère door een lichaam merkt hij niet op, terwijl een tiende daarvan je spieren al kan vastzetten.' },
    tussen: { naam: 'Tussen bruin en blauw in', heen: '9,83 A', terug: '9,83 A', uit: '', mens: 2, t: '<b>Dit is dodelijk, ook met aardlekschakelaar.</b> Wat er heen gaat, komt ook terug, alleen door een lichaam. De meterkast ziet dan geen verschil met een gewoon apparaat. Geen enkele beveiliging in huis ziet dit.' }
  };
  let k = 'gewoon', aardlek = true;
  const teken = zet('p-huis', b => {
    const s = S[k], smal = b < 600, h = 360, kx = 12, kb = smal ? 92 : 150, ax = smal ? b * .52 : b * .47, ab = smal ? 48 : 96, mx = smal ? b - 34 : b * .8, vl = h - 62, yF = 98, yN = 138, yA = 178, uit = s.uit === 'automaat' || (s.uit === 'aardlek' && aardlek); let t = vak(0, 0, b, h, '#fdf8f0') + vak(0, vl, b, 62, '#d6b595') + lijn(0, vl, b, vl, K.inkt, 2.5);
    const loop = (d, dik = 4) => uit ? '' : `<path class="loopt" d="${d}" fill="none" stroke="${K.geel}" stroke-width="${dik}" stroke-dasharray="2 14" stroke-linecap="round"/>`;
    const x1 = kx + kb, weg = `M${x1} ${yF}H${ax}`, terug = `M${ax} ${yN}H${x1}`, kabel = (y, kl) => lijn(x1, y, ax, y, K.inkt, 11) + lijn(x1, y, ax, y, kl, 7.5);
    t += kabel(yF, '#8f4a22') + kabel(yN, K.blauw) + kabel(yA, K.groen) + lijn(x1, yA, ax, yA, K.geel, 3, '10 12');
    if (k === 'kort') t += lijn((x1 + ax) / 2, yF, (x1 + ax) / 2, yN, K.oranje, 9) + pad(`M${(x1 + ax) / 2 - 16} ${yF + 8}l-9 6m9 6h-12m12 8l-8 8M${(x1 + ax) / 2 + 16} ${yF + 8}l9 6m-9 6h12m-12 8l8 8`, 'none', K.oranje, 3.5);
    // apparaat: metalen ketel
    t += pad(`M${ax} ${yF - 30}h${ab}l8 ${vl - yF + 8}h${-ab - 16}Z`, s.aarde ? '#f7b7a8' : '#dfe5ee', K.inkt, 3) + pad(`M${ax + ab} ${yF - 8}q30 6 20 58`, 'none', K.inkt, 8) + vak(ax + ab * .22, yF - 44, ab * .56, 14, '#2b3654', 4) + pad(`M${ax} ${yF}h${ab * .5}v${yN - yF}h${-ab * .5}`, 'none', K.koper, 4) + pad(`M${ax + ab * .36} ${yF + 10}l${ab * .28} 6l${-ab * .28} 8l${ab * .28} 8`, 'none', K.oranje, 4);
    if (s.aarde) t += pad(`M${ax + ab * .25} ${yF}L${ax + ab * .12} ${yF - 30}`, 'none', K.rood, 5);
    // mens
    const kl = s.mens && !uit ? '#f28b6d' : '#cdd6e4', hy = yF + 6; t += rond(mx, yF - 26, 18, s.mens && !uit ? '#f28b6d' : K.huid) + pad(`M${mx - 17} ${yF + 4}q17 -12 34 0l3 74h-8l-2 ${vl - yF - 80}h-9l-1 -${vl - yF - 86}l-1 ${vl - yF - 86}h-9l-2 -${vl - yF - 80}h-8Z`, kl, K.inkt, 2.5);
    if (s.mens) { // een kapot snoer komt uit het apparaat
      const hx = mx - 40, hoog = yF - 2; t += pad(`M${mx - 15} ${yF + 14}L${hx} ${hoog}`, 'none', K.inkt, 11) + pad(`M${mx - 15} ${yF + 14}L${hx} ${hoog}`, 'none', kl, 6.5);
      t += pad(`M${ax + ab * .5} ${yF - 38}Q${(ax + ab + hx) / 2} ${yF - 92} ${hx} ${hoog}`, 'none', '#8f4a22', 6);
      if (s.mens === 2) { const lx = mx - 30, ly = yF + 66; t += pad(`M${mx - 15} ${yF + 18}L${lx} ${ly}`, 'none', K.inkt, 11) + pad(`M${mx - 15} ${yF + 18}L${lx} ${ly}`, 'none', kl, 6.5) + pad(`M${ax + ab + 4} ${yN + 60}Q${(ax + ab + lx) / 2} ${yN + 84} ${lx} ${ly}`, 'none', K.blauw, 6); if (!uit) t += loop(`M${hx} ${hoog}L${mx - 8} ${yF + 14}L${lx} ${ly}`); }
      else if (!uit) t += loop(`M${hx} ${hoog}L${mx - 8} ${yF + 14}V${vl}`) + pad(`M${mx} ${vl + 14}H${kx + 36}`, 'none', K.rood, 3, 'stroke-dasharray="4 8"') + tekst((mx + kx) / 2, vl + 40, 'terug door de grond', { anker: 'middle', maat: 14 });
    }
    if (k !== 'kort') t += loop(weg) + loop(terug); else t += loop(`M${x1} ${yF}H${(x1 + ax) / 2}V${yN}H${x1}`, 7); if (s.aarde) t += loop(`M${ax} ${yA}H${x1}`, 5);
    // meterkast
    t += vak(kx, 30, kb, vl - 54, '#fff', 8, K.inkt, 3) + tekst(kx + kb / 2, 22, 'meterkast', { anker: 'middle', maat: 15, vet: 1 });
    const knop = (y, naam, bestaat, weg) => { const w = kb - 20; return vak(kx + 10, y, w, 64, !bestaat ? '#f1f1f1' : weg ? '#ffd9d1' : '#e2f4e6', 6, bestaat ? K.inkt : '#b7bec9', 2) + vak(kx + kb / 2 - 9, y + (weg ? 27 : 8), 18, 18, bestaat ? (weg ? K.rood : K.groen) : '#d4d8df', 3, bestaat ? K.inkt : '#b7bec9', 1.5) + tekst(kx + kb / 2, y + 58, bestaat ? naam : smal ? 'geen' : 'geen aardlek', { anker: 'middle', maat: smal ? 13 : 14, kleur: bestaat ? K.inkt : '#5b6779' }); };
    t += knop(48, smal ? 'aardlek' : 'aardlekschakelaar', aardlek, uit && s.uit === 'aardlek') + knop(122, smal ? 'automaat' : 'automaat 16 A', true, uit && s.uit === 'automaat');
    t += tekst(kx + kb / 2, 214, uit ? 'UIT' : 'aan', { anker: 'middle', vet: 1, maat: 20, kleur: uit ? '#b3261e' : '#1b7040' });
    const my = (x1 + ax) / 2; if (!uit || k === 'kort') t += tekst(my, yF - 13, smal ? s.heen.replace('honderden A', 'heel veel') : 'heen ' + s.heen, { anker: 'middle', maat: 14, vet: 1 }) + tekst(my, yN + 25, smal ? s.terug.replace('honderden A', 'heel veel') : 'terug ' + s.terug, { anker: 'middle', maat: 14, vet: 1 }); else t += tekst(my, yF - 13, smal ? 'uit' : 'geen stroom meer', { anker: 'middle', maat: 14 });
    return { h, s: t };
  });
  function toon() { const s = S[k]; zeg('huis-tekst', !aardlek && s.zonder ? s.zonder : s.t); }
  rij('huis-wat', Object.entries(S).map(([q, s]) => [q, s.naam]), k, v => { k = v; teken(); toon(); });
  rij('huis-lek', [['ja', 'Met aardlekschakelaar'], ['nee', 'Zonder aardlekschakelaar']], 'ja', v => { aardlek = v === 'ja'; teken(); toon(); });
  toon();
  // wat stroom met een lichaam doet, op een schaal waar elke stap tien keer zoveel is
  zet('p-lijf', b => {
    const G = [[.5, 'je voelt het', '#d8ecd9'], [10, 'spieren verkrampen, loslaten lukt niet meer', '#ffe6a8'], [30, 'ademen wordt moeilijk', '#ffc58a'], [50, 'het hart kan stilvallen', '#f28b6d']], x = v => 14 + (b - 28) * (Math.log10(v) + 1) / 5.3, rij = b < 600 ? 46 : 34, h = 70 + rij * 6; let s = vak(0, 0, b, h, '#fff'), y = 48;
    s += vak(x(.1), 16, x(20000) - x(.1), 22, '#eef2f7'); G.forEach(([v, , kl], i) => { s += vak(x(v), 16, x(G[i + 1] ? G[i + 1][0] : 20000) - x(v), 22, kl); });
    const rijtje = [...G.map(g => [g[0], `${nl(g[0], g[0] < 1 ? 1 : 0)} mA: ${g[1]}`]), [230, '230 mA: een hand aan de bruine draad'], [16000, '16.000 mA: hier grijpt de automaat in']];
    let woord = ''; rijtje.forEach(([v, n], i) => { const Y = 66 + i * rij, X = x(v), re = X > b * .5 || X + Helder.wijd(n, 400) * 14 > b - 16; s += lijn(X, 14, X, Y + 4, K.inkt, i > 3 ? 3 : 1.6); const w = Helder.wijd(n, i > 3 ? 600 : 400) * 14, past = !re || X - 12 - w > 6; s += rond(X, Y + 4, 4, i > 3 ? K.rood : K.inkt, 'none', 0); woord += tekst(past ? (re ? X - 10 : X + 10) : Math.max(8, b - 12 - w), past ? Y + 9 : Y + 24, n, { maat: 14, vet: i > 3, anker: past && re ? 'end' : 'start', rand: 1 }); });
    return { h, s: s + woord };
  });
})();
