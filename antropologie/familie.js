/* Verwantschap: zes manieren om dezelfde zestien verwanten te benoemen, en drie manieren om te bepalen wie bij je groep hoort.
   Tellingen: Ethnographic Atlas via D-PLACE, variabelen EA027 (955 samenlevingen met een code) en EA043 (1.274). */
(function () {
  'use strict';
  const { ROOD, GEEL, GIFT, INKT, BLEEK, WIT, $, nl, tekst, lijn, mens, vak, zet } = T;
  // id: [soort, kolom, rij, omschrijving]
  const V = {
    vz: ['v', 0, 0, 'de zus van je vader'], vb: ['m', 2, 0, 'de broer van je vader'], v: ['m', 4, 0, 'je vader'], m: ['v', 6, 0, 'je moeder'], mz: ['v', 8, 0, 'de zus van je moeder'], mb: ['m', 10, 0, 'de broer van je moeder'],
    vzz: ['m', -0.5, 1, 'de zoon van de zus van je vader'], vzd: ['v', 0.5, 1, 'de dochter van de zus van je vader'], vbz: ['m', 1.5, 1, 'de zoon van de broer van je vader'], vbd: ['v', 2.5, 1, 'de dochter van de broer van je vader'],
    b: ['m', 4, 1, 'je broer'], ik: ['x', 5, 1, 'jij'], z: ['v', 6, 1, 'je zus'],
    mzz: ['m', 7.5, 1, 'de zoon van de zus van je moeder'], mzd: ['v', 8.5, 1, 'de dochter van de zus van je moeder'], mbz: ['m', 9.5, 1, 'de zoon van de broer van je moeder'], mbd: ['v', 10.5, 1, 'de dochter van de broer van je moeder']
  };
  const maak = t => { const uit = {}; t.split(';').forEach(r => { const [w, l] = r.split(':'); l.split(' ').forEach(k => { uit[k] = w; }); }); return uit; };
  const STELSEL = {
    eskimo: ['Nederlands', 110, maak('vader:v;moeder:m;oom:vb mb;tante:vz mz;broer:b;zus:z;neef:vzz vbz mzz mbz;nicht:vzd vbd mzd mbd'), 'Het gezin staat apart: er is maar één persoon die je vader noemt. Of een tante van vaders of moeders kant komt, hoor je niet. Dit stelsel heet in de vakliteratuur Eskimo, naar de oude naam voor de Inuit.'],
    hawaii: ['Hawaï', 338, maak('vader:v vb mb;moeder:m mz vz;broer:b vzz vbz mzz mbz;zus:z vzd vbd mzd mbd'), 'Alleen generatie en geslacht tellen. Al je neven heten broer. Dat betekent niet dat men niet weet wie wie heeft gebaard. Het zegt van wie je hulp mag verwachten en met wie je niet trouwt.'],
    irokees: ['Irokees', 256, maak('vader:v vb;moeder:m mz;oom:mb;tante:vz;broer:b vbz mzz;zus:z vbd mzd;kruisneef:vzz mbz;kruisnicht:vzd mbd'), 'De broer van je vader heet vader, de broer van je moeder niet. De kinderen volgen dat: die van twee broers of twee zussen zijn broer en zus, die van een broer en een zus zijn dat niet.'],
    soedan: ['Soedanees', 96, maak('vader:v;moeder:m;vaders broer:vb;vaders zus:vz;moeders zus:mz;moeders broer:mb;broer:b;zus:z;vaders broers zoon:vbz;vaders broers dochter:vbd;vaders zus’ zoon:vzz;vaders zus’ dochter:vzd;moeders zus’ zoon:mzz;moeders zus’ dochter:mzd;moeders broers zoon:mbz;moeders broers dochter:mbd'), 'Iedereen een eigen naam. Je vindt dit onder meer in het Arabisch, en het Latijn deed het ook: patruus was de broer van je vader, avunculus die van je moeder. Van dat laatste komt het Franse oncle. In dit aantal zitten ook de stelsels die verwanten omschrijven, zoals ‘mijn vaders broer’.'],
    crow: ['Crow', 58, maak('vader:v vb vzz;moeder:m mz;tante:vz vzd;oom:mb;broer:b vbz mzz;zus:z vbd mzd;zoon:mbz;dochter:mbd'), 'Hier heet je neef soms ‘vader’ en een andere neef ‘zoon’. Het klinkt absurd tot je weet dat afkomst via moeders loopt. Alle mannen uit de groep van je vader krijgen één woord, los van leeftijd. De woorden hier gelden als ‘jij’ een man bent; een vrouw gebruikt deels andere.'],
    omaha: ['Omaha', 79, maak('vader:v vb;moeder:m mz mbd;tante:vz;oom:mb mbz;broer:b vbz mzz;zus:z vbd mzd;zusterszoon:vzz;zustersdochter:vzd'), 'Het spiegelbeeld van Crow: afkomst loopt via vaders. De groep van je moeder wordt nu op één hoop geveegd, zodat zelfs een klein nichtje ‘moeder’ heet. Ook hier gelden de woorden als ‘jij’ een man bent.']
  };
  const GROEP = {
    vader: ['Via vaders', 590, 'v vb vz b ik z vbz vbd', 'Je moeder hoort bij een andere groep dan jij, en je zus geeft het lidmaatschap niet door. Land, naam en voorouders gaan van vader op kinderen.'],
    moeder: ['Via moeders', 160, 'm mz mb b ik z mzz mzd', 'Je vader hoort hier niet bij je groep. De broer van je moeder wel, en van hem erf je dan vaak. Zo werkt het op de Trobriand-eilanden en bij de Minangkabau in Indonesië. Dat afkomst via vrouwen loopt, wil niet zeggen dat vrouwen de baas zijn.'],
    beide: ['Via allebei', 362, Object.keys(V).join(' '), 'Iedereen telt mee, en daardoor heeft niemand precies dezelfde groep als jij, behalve je broers en zussen. Je kunt er moeilijk een vast blok van maken. Daarvoor heb je dan andere dingen nodig: een kerk, een vereniging, een staat.']
  };
  const KLEUR = ['#f2b6a9', '#a9d8d4', '#c9c4ea', '#f3cf95', '#bcd9a4', '#efb3d2', '#a8cdf0', '#d9c1a5', '#e0e0a0', '#cfd3dc', '#f0a07f', '#8fc9b0', '#b7a1dd', '#d8e4b8', '#e3a9a9', '#9fc3c8'];
  let stelsel = 'eskimo', gekozen = 'vbz', groep = 'vader';

  function boom(b, vul, label, kies, klikbaar) {
    const smal = b < 760; let s = '';
    // op een smal scherm: twee helften onder elkaar, vaders kant boven en moeders kant onder
    const kol = smal ? (b - 32) / 7.2 : (b - 60) / 11.4, r = Math.min(20, kol * (smal ? 0.31 : 0.29)), plek = {};
    const zetHelft = (ids, dx, y0) => ids.forEach(k => { plek[k] = [(smal ? 16 + kol * 0.85 : 30 + kol * 0.7) + (V[k][1] - dx) * kol, y0 + V[k][2] * 128]; });
    if (smal) { zetHelft(['vz', 'vb', 'v', 'vzz', 'vzd', 'vbz', 'vbd', 'b'], 0, 62); zetHelft(['ik', 'z', 'm', 'mz', 'mb', 'mzz', 'mzd', 'mbz', 'mbd'], 4.9, 330); }
    else zetHelft(Object.keys(V), 0, 62);
    const L = (a, c, k = ROOD) => lijn(a[0], a[1], c[0], c[1], k, 3.5), P = plek;
    const kinderen = (o, ks) => { let u = ''; const y = P[o][1] + 74, xs = ks.map(k => P[k][0]); u += L([P[o][0], P[o][1] + r], [P[o][0], y]) + L([Math.min(P[o][0], ...xs), y], [Math.max(P[o][0], ...xs), y]); ks.forEach(k => { u += L([P[k][0], y], [P[k][0], P[k][1] - r]); }); return u; };
    const samen = ks => { const y = P[ks[0]][1] - 36, xs = ks.map(k => P[k][0]); return L([Math.min(...xs), y], [Math.max(...xs), y]) + ks.map(k => L([P[k][0], y], [P[k][0], P[k][1] - r])).join(''); };
    s += samen(['vz', 'vb', 'v']) + samen(['m', 'mz', 'mb']) + kinderen('vz', ['vzz', 'vzd']) + kinderen('vb', ['vbz', 'vbd']) + kinderen('mz', ['mzz', 'mzd']) + kinderen('mb', ['mbz', 'mbd']);
    if (smal) { s += kinderen('v', ['b']) + kinderen('m', ['ik', 'z']) + lijn(P.v[0] + r + 4, P.v[1], b - 14, P.v[1], INKT, 5) + tekst(b - 14, P.v[1] - 12, 'met je moeder', { anker: 'end', maat: 12.5 }) + lijn(14, P.m[1], P.m[0] - r - 4, P.m[1], INKT, 5) + tekst(14, P.m[1] - 12, 'met je vader', { maat: 12.5 }); }
    else { const y = P.v[1], mx = (P.v[0] + P.m[0]) / 2, y2 = y + 74; s += lijn(P.v[0] + r, y - 3, P.m[0] - r, y - 3, INKT, 2.5) + lijn(P.v[0] + r, y + 3, P.m[0] - r, y + 3, INKT, 2.5) + L([mx, y + 4], [mx, y2]) + L([P.b[0], y2], [P.z[0], y2]) + ['b', 'ik', 'z'].map(k => L([P[k][0], y2], [P[k][0], P[k][1] - r])).join(''); }
    Object.keys(V).forEach(k => {
      const [x, y] = P[k], aan = kies(k), t = label(k), m = smal ? (t.split(' ').length > 2 ? 10.5 : 12.5) : Math.min(15, kol * 0.18 + 1);
      s += `<g ${k === 'ik' || !klikbaar ? '' : T.raak('w', k, V[k][3] + (t ? ': ' + t : ''))}>` + vak(x - kol * 0.48, y - r - 4, kol * 0.96, r * 2 + 34, 'transparent', 6) + mens(x, y, r, V[k][0], k === 'ik' ? GEEL : vul(k), INKT, aan ? 5 : 2);
      const rg = k === 'ik' ? ['jij'] : t ? T.regels(t.replace('-', '- '), kol * 0.98, m) : []; rg.forEach((q, i) => { const w = Helder.wijd(q, aan ? 600 : 400) * m + 8; s += (V[k][2] ? '' : vak(x - w / 2, y + r + 4 + i * 14, w, 17, T.VLAK, 4)) + tekst(x, y + r + 17 + i * 14, q, { anker: 'middle', maat: m, vet: aan }); }); s += '</g>';
    });
    return { h: smal ? 524 : 262, s };
  }
  const tNaam = zet('naamplaat', b => { const w = STELSEL[stelsel][2], lijst = [...new Set(Object.values(w))]; return boom(b, k => KLEUR[lijst.indexOf(w[k])], k => w[k] || '', k => gekozen && k !== 'ik' && w[k] === w[gekozen], true); });
  function naam() {
    tNaam(); const [n, tel, w, uitleg] = STELSEL[stelsel], woord = w[gekozen], zelfde = Object.keys(w).filter(k => w[k] === woord), aantal = new Set(Object.values(w)).size;
    $('naam-tekst').textContent = `‘${woord[0].toUpperCase() + woord.slice(1)}’ ${zelfde.length === 1 ? 'is hier maar één persoon: ' + V[gekozen][3] : 'noem je hier ' + zelfde.length + ' mensen, onder wie ' + V[gekozen][3]}. Voor deze zestien verwanten gebruikt men ${aantal} woorden.`;
    $('naam-uitleg').innerHTML = `<b>${n}: ${tel} van de 955 samenlevingen, ${nl(tel / 9.55)}%</b><p>${uitleg}</p>`;
  }
  T.rij('stelsels', Object.keys(STELSEL).map(k => [k, STELSEL[k][0]]), k => { stelsel = k; naam(); }, stelsel); T.klik('naamplaat', 'w', k => { gekozen = k; naam(); });

  const KRUIS = ['vzz', 'vzd', 'mbz', 'mbd'];
  let kruis = false;
  const tGroep = zet('groepplaat', b => { const lid = GROEP[groep][2].split(' '); return boom(b, k => lid.includes(k) ? '#f0a294' : WIT, k => kruis && KRUIS.includes(k) ? 'kruis' : lid.includes(k) ? 'lid' : '', k => kruis && KRUIS.includes(k)); });
  function wie() { tGroep(); const g = GROEP[groep]; $('groep-tekst').innerHTML = `<b>${g[0]}: ${g[1]} van de 1.274 samenlevingen, ${nl(g[1] / 12.74)}%</b><p>${g[3]}</p>` + (kruis ? `<p style="margin-top:10px">${groep === 'beide' ? 'Tel je beide kanten mee, dan is ook elke kruisneef familie en valt dit onderscheid weg.' : 'De vier dik omlijnde neven en nichten vallen buiten je groep. Wissel tussen vaders en moeders: dat blijft zo.'}</p>` : ''); $('kruis').setAttribute('aria-pressed', kruis); }
  T.rij('groepen', Object.keys(GROEP).map(k => [k, GROEP[k][0]]), k => { groep = k; wie(); }, groep); $('kruis').addEventListener('click', () => { kruis = !kruis; wie(); });
  naam(); wie();
  window.FAMILIE = { STELSEL, GROEP };
})();
