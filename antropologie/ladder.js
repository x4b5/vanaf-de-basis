/* De ladder: dezelfde negen voorwerpen op twee manieren in het museum, de tijdlijn van het vak, en hoeveel groepen genetisch verschillen. */
(function () {
  'use strict';
  const { ROOD, GIFT, GEEL, INKT, BLEEK, WIT, $, nl, tekst, lijn, pad, rond, vak, zet } = T;
  // volk (0-2), soort (0 rammelaar, 1 boot, 2 mand), trede (0-2), verhaal. De drie volken zijn bedacht.
  const V = ['Kustvolk', 'Bergvolk', 'Riviervolk'], S = ['Rammelaars', 'Boten', 'Manden'];
  const D = [[0, 0, 1, 'De rammelaar van het Kustvolk roept bij een begrafenis de voorouders. Kinderen mogen hem niet aanraken.'], [1, 0, 0, 'De rammelaar van het Bergvolk is speelgoed. Hij houdt een baby stil tijdens het werk.'], [2, 0, 2, 'De rammelaar van het Riviervolk geeft de maat aan bij het roeien.'], [0, 1, 2, 'De boot van het Kustvolk is gemaakt voor open zee, en draagt de naam van de familie die hem bouwde.'], [1, 1, 0, 'Het Bergvolk steekt twee keer per jaar een meertje over. Een vlot is daar precies goed voor.'], [2, 1, 1, 'De boot van het Riviervolk is licht, omdat je hem om watervallen heen moet dragen.'], [0, 2, 0, 'De mand van het Kustvolk is grof gevlochten, zodat het zeewater eruit loopt.'], [1, 2, 2, 'De mand van het Bergvolk is zo dicht dat je er water in kunt koken met hete stenen.'], [2, 2, 1, 'De mand van het Riviervolk is een bruidsgeschenk. Het patroon vertelt van welke familie hij komt.']];
  const KL = ['#a8cdf0', '#bcd9a4', '#f3cf95']; let orde = 'soort', gekozen = 0, pos = null, loop = 0;
  function ding(i, x, y, r) {
    const [v, s, t] = D[i], k = KL[v]; let u = '';
    if (s === 0) u = lijn(x, y + r * 0.2, x, y + r, '#8a5a34', r * 0.2) + (t === 0 ? rond(x, y - r * 0.2, r * 0.42, k) : t === 1 ? pad(`M${x - r * 0.5} ${y - r * 0.1}Q${x} ${y - r * 1.2} ${x + r * 0.5} ${y - r * 0.1}Q${x} ${y + r * 0.5} ${x - r * 0.5} ${y - r * 0.1}Z`, k) + rond(x - r * 0.15, y - r * 0.25, r * 0.08, INKT) + rond(x + r * 0.15, y - r * 0.25, r * 0.08, INKT) : [-0.4, 0, 0.4].map(q => rond(x + q * r, y - r * (0.25 + 0.3 * (q === 0)), r * 0.28, k)).join(''));
    if (s === 1) u = t === 0 ? [-0.6, -0.2, 0.2].map((q, j) => vak(x - r * 0.9, y + q * r * 0.8 + j, r * 1.8, r * 0.3, k, 4, INKT)).join('') : pad(`M${x - r} ${y + r * 0.1}Q${x} ${y + r * (t === 1 ? 0.8 : 1)} ${x + r} ${y + r * 0.1}L${x + r * 0.7} ${y + r * 0.62}Q${x} ${y + r * 0.95} ${x - r * 0.7} ${y + r * 0.62}Z`, k) + (t === 2 ? lijn(x, y + r * 0.4, x, y - r, INKT, 3) + pad(`M${x + 3} ${y - r * 0.9}L${x + r * 0.8} ${y + r * 0.05}H${x + 3}Z`, WIT) : lijn(x - r * 0.2, y - r * 0.6, x + r * 0.45, y + r * 0.9, '#8a5a34', 4));
    if (s === 2) { u = pad(`M${x - r * 0.75} ${y - r * 0.3}H${x + r * 0.75}L${x + r * 0.5} ${y + r * 0.8}H${x - r * 0.5}Z`, k) + pad(`M${x - r * 0.6} ${y - r * 0.3}Q${x} ${y - r * 1.4} ${x + r * 0.6} ${y - r * 0.3}`, 'none', INKT, 3); const n = [2, 3, 5][t]; for (let j = 1; j <= n; j++) u += lijn(x - r * (0.72 - 0.22 * j / n), y - r * 0.3 + j * r * 1.05 / (n + 1), x + r * (0.72 - 0.22 * j / n), y - r * 0.3 + j * r * 1.05 / (n + 1), INKT, 1.6); }
    return u;
  }
  const doel = o => D.map(([v, s, t]) => o === 'soort' ? [t, s] : [s, v]);
  pos = doel('soort');
  const tKast = zet('kast', b => {
    const smal = b < 560, x0 = smal ? 12 : 150, kb = (b - x0 - 16) / 3, rh = smal ? 118 : 124, y0 = 44; let s = '';
    for (let r = 0; r < 3; r++) s += vak(x0, y0 + r * rh + (smal ? 18 : 0), b - x0 - 16, rh - (smal ? 30 : 14), WIT, 10, orde === 'volk' ? KL[r] : BLEEK, orde === 'volk' ? 4 : 2) + tekst(smal ? 14 : 16, y0 + r * rh + (smal ? 12 : 60), (orde === 'soort' ? S : V)[r], { vet: 1, maat: smal ? 14 : 16 });
    (orde === 'soort' ? ['‘eenvoudig’', '', '‘gevorderd’'] : ['', '', '']).forEach((t, i) => { if (t) s += tekst(x0 + kb * (i + 0.5), 26, t, { anker: 'middle', maat: 15 }); });
    if (orde === 'soort') s += lijn(x0 + kb * 0.95, 21, x0 + kb * 2 , 21, INKT, 2.5) + pad(`M${x0 + kb * 2 - 8} 14L${x0 + kb * 2 + 2} 21L${x0 + kb * 2 - 8} 28`, 'none', INKT, 2.5);
    else s += tekst(x0 + kb * 1.5, 26, 'wat bij elkaar hoorde, staat bij elkaar', { anker: 'middle', maat: smal ? 13 : 15 });
    D.forEach((d, i) => { const x = x0 + kb * (pos[i][0] + 0.5), y = y0 + rh * pos[i][1] + (smal ? 62 : 54); s += `<g ${T.raak('o', i, S[d[1]].slice(0, -1).replace(/(rammelaar|boot|mand).*/i, '$1') + ' van het ' + V[d[0]])}>` + vak(x - kb * 0.42, y - 44, kb * 0.84, 90, i === gekozen ? '#fff3c2' : 'transparent', 10) + ding(i, x, y, smal ? 26 : 32) + '</g>'; });
    return { h: y0 + 3 * rh + 4, s };
  });
  function verhaal() {
    const [v, s, t, tk] = D[gekozen], een = ['rammelaar', 'boot', 'mand'][s];
    $('kast-tekst').innerHTML = orde === 'soort' ? `<b>${een[0].toUpperCase() + een.slice(1)}, trede ${t + 1} van 3</b><p>Meer staat er niet op het kaartje. De bezoeker ziet een ladder: van een onhandig begin naar een volmaakt einde. Dat hetzelfde ${V[v]} op de ene ladder hoger staat dan op de andere, valt zo niet op.</p>` : `<b>${een[0].toUpperCase() + een.slice(1)} van het ${V[v]}</b><p>${tk}</p>`;
  }
  T.rij('orde', [['soort', 'Op soort, zoals Mason'], ['volk', 'Per volk, zoals Boas']], k => {
    orde = k; const van = pos, naar = doel(k), t0 = performance.now(), duur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 650; cancelAnimationFrame(loop);
    const stap = nu => { const p = Math.min(1, Math.max(0, (nu - t0) / duur)), e = p * p * (3 - 2 * p); pos = naar.map((n, i) => n.map((q, j) => van[i][j] + (q - van[i][j]) * e)); tKast(); if (p < 1) loop = requestAnimationFrame(stap); }; loop = requestAnimationFrame(stap); verhaal();
  }, orde); T.klik('kast', 'o', k => { gekozen = +k; tKast(); verhaal(); }); verhaal();

  // --- tijdlijn van het vak
  const JAAR = [
    ['1842', 'Een opleiding voor bestuurders', 'In Delft begint een opleiding voor ambtenaren in Nederlands-Indië. Zij leren er Javaans, Maleis en islamitisch recht. Wie een volk wil besturen, moet het eerst kennen. Uit deze opleiding groeit later de Nederlandse antropologie.'],
    ['1877', 'De ladder krijgt namen', 'De Amerikaan Lewis Henry Morgan verdeelt de mensheid in wildheid, barbaarsheid en beschaving. In Leiden komen datzelfde jaar leerstoelen voor de kennis van Indië. Een ladder waarop je zelf bovenaan staat, kwam het bestuur goed uit: heersen heet dan opvoeden.'],
    ['1885', 'Canada verbiedt een feest', 'Bij de potlatch, aan de westkust van Canada, geven leiders grote hoeveelheden bezit weg en verdienen daarmee aanzien. Zendelingen en ambtenaren vinden dat verspilling. In 1921 worden 45 mensen opgepakt na een potlatch van Dan Cranmer. Maskers en koperen platen verdwijnen naar musea. Het verbod blijft tot 1951.'],
    ['1891', 'Kennis als wapen', 'Christiaan Snouck Hurgronje had in Mekka gewoond als moslim, al schreef hij een collega dat hij het voorwendde. In 1891 en 1892 onderzoekt hij Atjeh, in het noorden van Sumatra, waar Nederland al jaren oorlog voert. Zijn rapport zegt welke groepen het bestuur voor zich moet winnen en welke het met geweld moet verslaan. Vanaf 1898 adviseert hij J.B. van Heutsz, de militaire gouverneur van Atjeh. Schattingen van het aantal doden in de hele oorlog lopen van 50.000 tot 100.000.'],
    ['1922', 'De tent in het dorp', 'Malinowski publiceert zijn boek over de Trobriand-eilanden. Zijn eis om lang te blijven en de taal te leren wordt de norm. Het gebied stond onder Australisch bestuur. Dat hij daardoor kon komen, krijgt in het boek weinig aandacht.'],
    ['1930', 'Onderzoek na een strafexpeditie', 'Edward Evans-Pritchard begint bij de Nuer in Soedan, op verzoek van het Brits-Egyptische bestuur dat hen kort daarvoor met geweld had onderworpen. Zijn boek laat zien hoe een samenleving orde houdt zonder staat. Het wordt een klassieker. De aanleiding staat in het voorwoord.'],
    ['1973', 'Het vak onderzoekt zichzelf', 'Talal Asad bundelt opstellen over antropologie en koloniale macht. De vraag is niet of iedere onderzoeker slecht was. De vraag is welke vragen niemand stelde, omdat de ongelijkheid zo vanzelf sprak. Steeds meer antropologen komen nu zelf uit de gebieden die vroeger alleen werden onderzocht.'],
    ['2025', 'Terug naar huis', 'Op 21 juni 2025 geeft Nederland 119 Benin-bronzen terug aan Nigeria. Dat zijn kunstwerken uit het oude koninkrijk Benin, in het huidige Nigeria, die Britse troepen in 1897 roofden. In september volgt het besluit over de Dubois-collectie: ruim 28.000 fossielen uit Indonesië, met de beroemde Javamens. In oktober 2026 gaan nog 20 voorwerpen naar Indonesië, waaronder de diamant van Banjarmasin.']
  ];
  const kiesJaar = i => { $('jaar-tekst').innerHTML = `<b>${JAAR[i][0]}: ${JAAR[i][1]}</b><p>${JAAR[i][2]}</p>`; };
  T.rij('jaren', JAAR.map((j, i) => [String(i), j[0]]), k => kiesJaar(+k), '0'); kiesJaar(0);

  // --- hoeveel van het verschil zit tussen groepen? Twee even grote, normaal verdeelde groepen met spreiding 1.
  const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; }, Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
  const afstand = a => 2 * Math.sqrt(a / (1 - a)); // a = aandeel tussen groepen = (d/2)² / (1 + (d/2)²)
  const deel = T.schuif('deel', v => nl(v / 10, v % 10 ? 1 : 0) + '%', () => { tBult(); bult(); }), ken = T.schuif('ken', v => nl([1, 3, 10, 30, 100, 300][v]), () => { tBult(); bult(); });
  const KEN = [1, 3, 10, 30, 100, 300];
  const klok = (b, d, h) => { const m = b / 2, sch = Math.min((b - 30) / (6.4 + d), 90), y0 = h - 34, H = h - 80, pt = c => { let p = ''; for (let i = 0; i <= 120; i++) { const z = -3.3 + i / 120 * 6.6; p += `${i ? 'L' : 'M'}${(m + (c + z) * sch).toFixed(1)} ${(y0 - Math.exp(-z * z / 2) * H).toFixed(1)}`; } return p; };
    return pad(pt(-d / 2) + 'Z', '#a8cdf0', INKT, 2, 'fill-opacity=".8"') + pad(pt(d / 2) + 'Z', '#f3cf95', INKT, 2, 'fill-opacity=".7"') + lijn(14, y0, b - 14, y0, INKT, 2) + tekst(m - Math.max(d * sch / 2, 46), h - 11, 'groep A', { anker: 'middle', vet: 1 }) + tekst(m + Math.max(d * sch / 2, 46), h - 11, 'groep B', { anker: 'middle', vet: 1 }); };
  const tBult = zet('bultplaat', b => { const h = 240; return { h, s: tekst(16, 28, 'één eigenschap, van laag naar hoog', { maat: 14 }) + klok(b, afstand(deel.v / 1000), h) }; });
  const goed = k => Phi(afstand(deel.v / 1000) / 2 * Math.sqrt(k));
  function bult() {
    const a = deel.v / 10, g = goed(1);
    $('bult-tekst').textContent = `Bij ${nl(a, a % 1 ? 1 : 0)}% kun je iemand op grond van deze eigenschap in ${nl(g * 100)}% van de gevallen in de goede groep plaatsen. ${g < 0.65 ? 'Een muntje opgooien geeft 50%.' : g < 0.85 ? 'Dat verschil is veel groter dan Lewontin gemiddeld tussen groepen mensen vond.' : 'Gemiddeld over hun genetische kenmerken zijn groepen mensen bij lange na niet zo gescheiden.'}`;
    const k = KEN[ken.v], q = goed(k); $('ken-tekst').textContent = `Met ${k === 1 ? 'één kenmerk dat zo weinig verschilt' : nl(k) + ' losse kenmerken die elk zo weinig verschillen'}, plaats je ${q > 0.995 ? 'vrijwel iedereen' : nl(q * 100) + '%'} goed.`;
  }
  bult();
  window.LADDER = { afstand, Phi };
})();
