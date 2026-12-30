/* Alle regels en rekenmodellen van de pagina, zonder browser: ook in Node na te rekenen. */
(function () {
  'use strict';
  const H = {};

  /* 1. De tankgrap: drie woorden die je kunt omzetten. Wat zie je eerst, wat dwingt het laatste woord af? */
  H.tank = function (wie, waar, doet) {
    const eerst = waar === 'legertank' || (waar === 'tank' && wie === 'soldaten') ? 'leger' : 'water';
    const laatst = waar === 'aquarium' ? 'water' : waar === 'legertank' ? 'leger' : doet === 'bestuurt' ? 'leger' : eerst;
    const om = eerst !== laatst;
    const raar = (waar === 'aquarium' && doet === 'bestuurt') || (waar === 'legertank' && wie === 'vissen') || (waar === 'aquarium' && wie === 'soldaten');
    return { eerst, laatst, om, botst: om || raar, past: om };
  };

  /* 2. Kao, Levy en Goodman (2016), sterk verkleind. Elk woord wijst met een gewicht naar betekenis a (water) of b (leger).
     w = kans op het woord bij betekenis a en bij betekenis b. De gewichten zijn door ons gekozen, niet gemeten. */
  H.WOORDEN = { vissen: [0.30, 0.006], zwemmen: [0.20, 0.008], besturen: [0.004, 0.25], schieten: [0.003, 0.20] };
  H.woordspeling = function (woorden) {
    let a = 0.5, b = 0.5; woorden.forEach(w => { a *= H.WOORDEN[w][0]; b *= H.WOORDEN[w][1]; });
    const p = a / (a + b), h = q => q > 0 ? -q * Math.log2(q) : 0, dubbel = h(p) + h(1 - p);
    // welke woorden horen bij welke betekenis: twee verdelingen over de woorden, en hoe ver die uit elkaar liggen
    const som = i => woorden.reduce((s, w) => s + H.WOORDEN[w][i], 0) || 1;
    const fa = woorden.map(w => H.WOORDEN[w][0] / som(0)), fb = woorden.map(w => H.WOORDEN[w][1] / som(1));
    const afstand = fa.reduce((s, x, i) => s + x * Math.log2(x / fb[i]) + fb[i] * Math.log2(fb[i] / x), 0);
    return { p, dubbel, afstand };
  };

  /* 3. Hoe gewoon klinkt een verzonnen woord? Het idee van Westbury e.a. (2016): tel per letter -p·log2(p) op.
     Wij nemen het gemiddelde per letter en gebruiken Nederlandse letterfrequenties, in procenten. */
  H.LETTERS = { a: 7.49, b: 1.58, c: 1.24, d: 5.93, e: 18.91, f: 0.81, g: 3.40, h: 2.38, i: 6.50, j: 1.46, k: 2.25, l: 3.57, m: 2.21, n: 10.03, o: 6.06, p: 1.57, q: 0.009, r: 6.41, s: 3.73, t: 6.79, u: 1.99, v: 2.85, w: 1.52, x: 0.036, y: 0.035, z: 1.39 };
  H.gewoon = function (woord) {
    const l = [...woord.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')];
    return l.length ? l.reduce((s, c) => { const p = H.LETTERS[c] / 100; return s - p * Math.log2(p); }, 0) / l.length : null;
  };

  /* 4. De val. fout = hoeveel er misgaat, veilig = hoe onschuldig het voelt, allebei van 0 tot 1. Een vuistregel van ons. */
  const DICHT = { jij: 0.7, vreemde: 0.6, baas: 0.45, oma: 1 }, ERG = { heel: 0.1, plek: 0.4, heup: 1 }, TIJD = { nu: 1, week: 0.8, jaren: 0.3 };
  H.val = function (wie, afloop, tijd) {
    const fout = Math.min(1, (0.42 + 0.5 * ERG[afloop] + (wie === 'baas' ? 0.25 : 0)) * (tijd === 'jaren' ? 0.62 : tijd === 'week' ? 0.95 : 1));
    const veilig = 1 - Math.min(1, ERG[afloop] * DICHT[wie] * TIJD[tijd] * 1.35);
    const soort = fout < 0.36 ? 'saai' : veilig < 0.55 ? 'erg' : 'grappig';
    return { fout, veilig, soort };
  };

  /* 5. McGraw, Williams en Warren (2014): grappen over orkaan Sandy. Gemiddelde op een schaal van 1 tot 7. */
  H.SANDY = [[-1, 3.5, 'vlak ervoor'], [8, 2.9, '8 dagen erna'], [15, 2.7, '15 dagen erna'], [36, 3.4, '36 dagen erna'], [99, 2.6, '99 dagen erna']];

  if (typeof module !== 'undefined') module.exports = H; else window.H = H;
})();
