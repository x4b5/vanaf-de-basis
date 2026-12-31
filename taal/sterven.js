/* Hoe een taal verdwijnt. Model: een bevolking van 10.000 die even groot blijft, in vijf leeftijdsgroepen van twintig jaar.
   Alleen het doorgeven aan kinderen verandert. */
(function () {
  'use strict';
  const { GROEN, ROOD, KLEI, INKT, GRIJS, GEKOZEN, BLAUW, $, nl, tekst, lijn, pad, rond, vak, zet, schuif, rij, bijMaat } = T;
  const bijS = () => { if (P && J) bij(); }; let P, J;
  P = schuif('geef', v => v + ' van de 100', bijS); J = schuif('jaar', v => v ? `over ${v * 20} jaar` : 'nu', bijS);
  // deel sprekers in de groep die n generaties na de jongste sprekersgroep van nu is geboren
  const deel = n => n <= 0 ? 1 : (P.v / 100) ** n;
  const groep = (leeft, stap) => deel(stap - leeft); // leeft: 0 = 0 tot 20 jaar ... 4 = 80 tot 100
  const GROOT = [2400, 2400, 2350, 2000, 850]; // samen 10.000
  const totaal = st => GROOT.reduce((s, n, i) => s + n * groep(i, st), 0);
  const tS = zet('sterfplaat', b => {
    const h = 262, st = J.v, l = b < 560 ? 70 : 150, r = b - 12, rh = 40; let s = tekst(l, 24, 'gekleurd spreekt de taal', { maat: 14 });
    [4, 3, 2, 1, 0].forEach((k, i) => { const y = 40 + i * rh, w = (r - l) * GROOT[k] / 2400, d = groep(k, st), n = Math.round(GROOT[k] * d); s += tekst(l - 10, y + 22, (b < 560 ? '' : 'leeftijd ') + (k < 4 ? `${k * 20}–${k * 20 + 19}` : '80+'), { anker: 'end', maat: 14 }) + vak(l, y, w, 32, '#e6ddd2', 6) + vak(l, y, w * d, 32, k === 0 ? '#7cc98f' : KLEI, 6) + tekst(l + 10, y + 22, nl(n), { vet: 1, maat: 15 }); });
    return { h, s };
  });
  function bij() {
    tS(); const st = J.v, t = totaal(st), kind = Math.round(GROOT[0] * groep(0, st)), nu = nl(Math.round(t));
    $('sterf-tekst').textContent = st === 0 ? 'Vandaag spreekt iedereen de taal: 10.000 mensen, van peuter tot overgrootmoeder. Schuif nu de tijd vooruit.' :
      t < 1 ? 'De laatste spreker is overleden. In dit model duurt dat ongeveer een mensenleven nadat de laatste ouder ophield met doorgeven.' :
      P.v === 100 ? `Iedereen geeft de taal door en er blijven ${nu} sprekers. Tienduizend is dus niet te weinig.` :
      P.v >= 90 ? `Nog ${nu} sprekers, onder wie ${nl(kind)} kinderen en jongeren. Zelfs een klein lek telt op.` :
      `Nog ${nu} sprekers, onder wie ${nl(kind)} kinderen en jongeren. ${st === 1 ? 'Het totaal is nog hoog, dus wie alleen dat telt, merkt het gevaar pas laat. Kijk naar de onderste balk: daar begint het verlies.' : kind < 50 ? 'Op het schoolplein hoor je de taal bijna niet meer. Wie haar nog spreekt, is meestal volwassen of oud.' : 'Elke lichting begint kleiner dan de vorige.'}`;
  } bij();

  // --- hoe snel gaat het? 7.170 stippen, een per levende taal (Ethnologue 2026)
  const N = 7170, JAAR = 73, WIE = {
    week: ['Elke twee weken een', Math.round(JAAR * 26), 'Dit is het getal dat je het vaakst hoort. Toen onderzoekers in Hawaï het wilden narekenen, bleek nauwelijks te vinden waar het vandaan komt.'],
    maand: ['Elke drie maanden een', Math.round(JAAR * 4), 'Dat vonden de makers van de Catalogue of Endangered Languages, een databank van bedreigde talen, toen ze telden welke talen de laatste tijd echt waren verdwenen. Het zegt iets over nu, en rekent geen versnelling mee.'],
    model: ['Minstens 1.500', 1500, 'Een model uit 2021 met 6.511 talen. Het kijkt hoe oud de sprekers nu zijn en verwacht dat het verlies binnen veertig jaar verdrievoudigt als er niets gebeurt.'],
    krauss: ['90 procent', Math.round(N * 0.9), 'De taalkundige Michael Krauss schreef in 1992 dat 90 procent deze eeuw sterft of ten dode opgeschreven raakt. Ook talen die in 2100 nog enkele oude sprekers hebben, tellen hier dus als verdwenen.']
  }; let wie = 'maand';
  const orde = Array.from({ length: N }, (_, i) => i); let z = 7; const kans = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let i = N - 1; i > 0; i--) { const j = Math.floor(kans() * (i + 1)); [orde[i], orde[j]] = [orde[j], orde[i]]; }
  const cv = $('tempo'), g = cv.getContext('2d');
  const KLEI_GROND = T.plak(T.VLAK, .5), tT = bijMaat(() => { const b = Math.round(cv.parentElement.getBoundingClientRect().width); if (!b) return; const k = b < 560 ? 72 : 144, c = b / k, h = Math.ceil(N / k) * c, d = Math.min(devicePixelRatio || 1, 2); cv.width = b * d; cv.height = h * d; cv.style.height = h + 'px'; g.setTransform(d, 0, 0, d, 0, 0); const grond = g.createPattern(KLEI_GROND, 'repeat'); grond.setTransform(new DOMMatrix().scale(T.M / KLEI_GROND.width)); g.fillStyle = grond; g.fillRect(0, 0, b, h); const weg = WIE[wie][1]; for (let i = 0; i < N; i++) { const p = orde[i], x = (p % k + 0.5) * c, y = (Math.floor(p / k) + 0.5) * c; g.beginPath(); if (i < weg) { g.strokeStyle = ROOD; g.lineWidth = Math.max(1, c * 0.16); g.arc(x, y, c * 0.27, 0, 7); g.stroke(); } else { g.fillStyle = BLAUW; g.arc(x, y, c * 0.36, 0, 7); g.fill(); } } });
  const toonT = k => { wie = k; tT(); $('tempo-tekst').textContent = `In 2100 zijn er dan ongeveer ${nl(WIE[k][1])} van de 7.170 verdwenen. ${WIE[k][2]}`; }; rij('tempo-kies', Object.keys(WIE).map(k => [k, WIE[k][0]]), toonT, wie); toonT(wie);

  // --- Abrams en Strogatz (verdieping): dx/dt = (1-x) s x^a - x (1-s) (1-x)^a
  const bijA = () => { if (S && X0) tA(); }; let S, X0, tA = () => {};
  S = schuif('status', v => nl(v / 100, 2), bijA); X0 = schuif('begin', v => v + '%', bijA);
  tA = zet('modelplaat', b => {
    const h = 260, l = 50, r = b - 14, o = 210, t = 22, a = 1.31, s = S.v / 100, Y = v => o - (o - t) * v; let x = X0.v / 100, uit = '', d = `M${l} ${Y(x).toFixed(1)}`;
    for (let i = 1; i <= 400; i++) { for (let q = 0; q < 5; q++) x += 0.02 * ((1 - x) * s * x ** a - x * (1 - s) * (1 - x) ** a); x = Math.min(1, Math.max(0, x)); d += `L${(l + (r - l) * i / 400).toFixed(1)} ${Y(x).toFixed(1)}`; }
    [0, 0.5, 1].forEach(v => { uit += lijn(l, Y(v), r, Y(v), '#e3d3bd', 1.5) + tekst(l - 6, Y(v) + 5, v * 100 + '%', { anker: 'end', maat: 14 }); }); uit += pad(d, 'none', x > 0.5 ? GROEN : ROOD, 4) + tekst(r, o + 26, 'tijd', { anker: 'end', maat: 14 }) + tekst(l + 6, o + 26, 'deel dat de kleine taal spreekt', { maat: 14 });
    $('model-tekst').textContent = x > 0.99 ? 'De kleine taal wint alles.' : x < 0.01 ? 'De kleine taal verdwijnt.' : Math.abs(x - X0.v / 100) < 0.005 ? 'De talen houden elkaar precies in evenwicht. Eén stapje opzij en dat is voorbij.' : `Na deze periode spreekt ${nl(x * 100)}% de kleine taal, en de lijn beweegt nog.`; return { h, s: uit };
  });
})();
