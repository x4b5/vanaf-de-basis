/* Vies is een plek (Mary Douglas) en de drempel (Arnold van Gennep). */
(function () {
  'use strict';
  const { ROOD, GIFT, GEEL, INKT, BLEEK, WIT, $, tekst, lijn, pad, rond, vak, mens, zet } = T;
  const DING = [['schoen', 'Een schoen'], ['haar', 'Een haar'], ['soep', 'Soep'], ['spuug', 'Spuug']], PLEK = ['op de vloer', 'op tafel', 'aan je lijf', 'in je mond'];
  const stand = {};
  $('vies').innerHTML = '<caption class="bij" style="text-align:left;padding-bottom:6px">Tik aan wat jij vies vindt</caption><thead><tr><td></td>' + PLEK.map(p => `<th scope="col">${p}</th>`).join('') + '</tr></thead><tbody>' + DING.map(([k, n]) => `<tr><th scope="row">${n}</th>` + PLEK.map((p, i) => `<td><button type="button" data-d="${k}" data-p="${i}" aria-pressed="false" aria-label="${n} ${p}">prima</button></td>`).join('') + '</tr>').join('') + '</tbody>';
  $('vies').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const k = b.dataset.d + b.dataset.p; stand[k] = !stand[k]; b.setAttribute('aria-pressed', stand[k]); b.textContent = stand[k] ? 'vies' : 'prima';
    const tel = DING.map(([d]) => PLEK.map((_, i) => !!stand[d + i])), n = tel.flat().filter(Boolean).length, altijd = DING.filter((_, i) => tel[i].every(Boolean)), soms = DING.filter((_, i) => tel[i].some(Boolean) && !tel[i].every(Boolean));
    $('vies-tekst').textContent = !n ? 'Niets is vies. Zou je soep op je trui echt laten zitten?' : n < 4 ? 'Ga door met de andere vakjes.' : altijd.length ? `${altijd[0][1]} is bij jou overal vies. Kijk nog eens: is er echt geen plek waar het hoort?` : `Geen van deze dingen is bij jou overal vies. ${soms[0] ? soms[0][1] + ' is het op ' + tel[DING.indexOf(soms[0])].filter(Boolean).length + ' van de 4 plekken. ' : ''}Het vuil zit dus niet in het ding, maar in de combinatie.`;
  });

  // --- de drempel
  const RITE = {
    trouwen: ['Trouwen', [[0, 'Vrijgezellenfeest: je oude leven wordt uitgezwaaid, liefst in een raar pak.'], [1, 'De ochtend zelf: je mag je partner niet zien.'], [1, 'Voor de ambtenaar. Je verloving loopt af en je bent nog net niet getrouwd. Iedereen kijkt naar je.'], [2, 'Het jawoord, de ringen, de handtekening.'], [2, 'Samen eten. Tantes noemen je partner nu familie.']]],
    groentijd: ['Een ontgroening', [[0, 'Je levert je telefoon in en trekt hetzelfde aan als de rest.'], [1, 'Dagen zonder slaap en zonder naam: je bent een nummer.'], [1, 'Regels die nergens op slaan. Samen lijden maakt vreemden tot jaargenoten.'], [2, 'De inauguratie: je krijgt je naam terug, met een das of een titel erbij.'], [2, 'Het eerste biertje als lid.']]],
    uitvaart: ['Een uitvaart', [[0, 'De gordijnen gaan dicht, de rouwkaart gaat uit.'], [1, 'De dode ligt nog thuis: geen deel van het gezin meer, en ook nog niet weg.'], [1, 'De stoet rijdt stapvoets. Andere auto’s wachten.'], [2, 'De kist zakt, of schuift weg. Iemand gooit aarde.'], [2, 'Koffie met cake. De praatjes worden weer gewoon.']]],
    burger: ['Nederlander worden', [[0, 'Je doet examen en levert papieren van je oude land in.'], [1, 'Maanden wachten op een besluit. Je bent van twee landen, of van geen.'], [1, 'In de rij bij het gemeentehuis, met je beste kleren aan.'], [2, 'De verklaring van verbondenheid, hardop.'], [2, 'Een handdruk van de burgemeester en vaak een cadeautje.']]]
  };
  let rite = 'trouwen', stap = 0;
  const tRite = zet('riteplaat', b => {
    const smal = b < 560, h = 230, d = b / 3, y = 128; let s = '';
    s += vak(0, 0, d, h, '#f0dfe3', 14) + vak(2 * d, 0, d, h, '#d5ece9', 14) + vak(d, 0, d, h, '#6f6a8a', 0);
    // deuropeningen
    [d, 2 * d].forEach(x => { s += vak(x - 8, 0, 16, 78, INKT, 3) + vak(x - 8, 178, 16, h - 178, INKT, 3); });
    s += tekst(d / 2, 34, smal ? 'los' : 'losmaken', { anker: 'middle', vet: 1, maat: smal ? 15 : 18 }) + tekst(1.5 * d, 34, 'ertussen', { anker: 'middle', vet: 1, maat: smal ? 15 : 18, wit: 1 }) + tekst(2.5 * d, 34, smal ? 'erbij' : 'erbij horen', { anker: 'middle', vet: 1, maat: smal ? 15 : 18 });
    const X = [d * 0.5, d * 1.3, d * 1.7, d * 2.28, d * 2.7], groep = (x, k) => [[-30, -14], [-30, 18], [30, -14], [30, 18]].map(([p, q], i) => mens(x + p * (smal ? 0.8 : 1.3), y + 48 + q * 0.9, smal ? 7 : 10, 'mvvm'[i], k)).join('');
    s += groep(d * 0.5, '#e3b5bf') + groep(d * 2.6, '#8fd0cb');
    X.forEach((x, i) => { if (i) s += lijn(X[i - 1], y, x, y, i <= stap ? GEEL : '#b9b2c6', 3, i <= stap ? '' : '2 9'); });
    s += mens(X[stap], y, smal ? 15 : 20, 'x', stap === 0 ? '#e3b5bf' : stap < 3 ? WIT : '#5fb9b6', GEEL, 5) + mens(X[stap], y, smal ? 15 : 20, 'x', 'none', INKT, 1.5);
    return { h, s };
  });
  function bij() { tRite(); const st = RITE[rite][1][stap]; $('rite-tekst').textContent = `Stap ${stap + 1} van 5, ${['losmaken', 'ertussen', 'erbij horen'][st[0]]}. ${st[1]}`; $('rite-stap').textContent = stap < 4 ? 'Volgende stap' : 'Nog een keer'; }
  T.rij('rites', Object.keys(RITE).map(k => [k, RITE[k][0]]), k => { rite = k; stap = 0; bij(); }, rite); $('rite-stap').addEventListener('click', () => { stap = (stap + 1) % 5; bij(); }); bij();
})();
