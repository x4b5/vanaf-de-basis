/* Waar lag de duikboot? Maten uit Liverpool: 48 schepen in 12 rijen, 6 mijl breed. Een torpedo haalde zo'n 2,5 mijl, en een kapitein schoot van minder dan de helft daarvan: straal 1,25 mijl. */
(function () {
  'use strict';
  const { $, GOUD, BLAUW, ROOD, INKT, nl, rond, tekst, zet } = G, R = 1.25;
  const schepen = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 12; k++) schepen.push([k * 6 / 11, 2.4 + r * .5]);
  const raak = [schepen[17], schepen[30]], wacht = [[-1.1, 1.6], [3, 1.1], [7.1, 1.6], [-1.1, 4.4], [7.1, 4.4]];
  const PLEK = { voor: [3, .35], links: [-1.75, 3.1], rechts: [7.75, 3.1], achter: [3, 5.25], midden: [3, 3.15] };
  const ZEG = {
    voor: 'Van hieruit haalt hij de rode schepen niet. En hier vaart ook nog een bewaker in de buurt.',
    links: 'Dit is te ver weg. Zelfs de buitenste rij schepen ligt buiten de afstand waarvan een kapitein schoot.',
    rechts: 'Dit is te ver weg. Zelfs de buitenste rij schepen ligt buiten de afstand waarvan een kapitein schoot.',
    achter: 'Van hieruit komt hij niet ver genoeg voor de rode schepen. Hij kwam wel van deze kant, want achteraan keek bijna niemand. Daarna voer hij verder. Probeer ‘Ertussenin’.',
    midden: 'Ja. Alleen hier ligt hij dicht genoeg bij allebei. Hij kwam ’s nachts van achteren, boven water, en voer gewoon mee tussen de schepen. De bewakers zochten buiten het konvooi.'
  };
  let nu = null; const af = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const teken = zet('konvooi', b => {
    const s = b / 11.4, X = x => (x + 2.7) * s, Y = y => (y + .5) * s, h = 6.9 * s; let t = `<rect width="${b}" height="${h}" fill="#dbe8ff"/>`;
    if (nu) t += rond(X(PLEK[nu][0]), Y(PLEK[nu][1]), R * s, GOUD, `fill-opacity=".45" stroke="${INKT}" stroke-width="1.5" stroke-dasharray="5 5"`);
    const boot = (x, y, l, k) => `<path d="M${X(x)} ${Y(y) - l}l${l * .42} ${l * .7}v${l * 1.1}h${-l * .84}v${-l * 1.1}Z" fill="${k}" stroke="${INKT}" stroke-width="1"/>`;
    schepen.forEach(p => { const g = raak.includes(p); t += boot(p[0], p[1], s * (g ? .2 : .15), g ? ROOD : '#fff'); });
    wacht.forEach(p => { t += boot(p[0], p[1], s * .2, BLAUW); });
    if (nu) { const [x, y] = PLEK[nu]; t += `<ellipse cx="${X(x)}" cy="${Y(y)}" rx="${s * .1}" ry="${s * .3}" fill="${INKT}"/>`; }
    const y = h + 24, l = (x, k, n) => rond(x + 8, y - 5, 7, k, `stroke="${INKT}"`) + tekst(x + 21, y, n);
    t += l(0, ROOD, 'geraakt') + l(95, BLAUW, 'bewaker') + l(196, INKT, 'duikboot');
    return { h: h + 34, s: t };
  });
  const bij = () => { $('konvooi-tekst').textContent = nu ? ZEG[nu] : 'Kies een plek. De duikboot moet allebei de rode schepen kunnen raken.'; teken(); };
  document.querySelectorAll('[data-konvooi]').forEach(k => k.addEventListener('click', () => { nu = k.dataset.konvooi; document.querySelectorAll('[data-konvooi]').forEach(q => q.setAttribute('aria-pressed', q === k)); bij(); }));
  if (raak.some(p => af(p, PLEK.midden) > R)) console.warn('konvooi: midden haalt het niet');
  bij();
})();
