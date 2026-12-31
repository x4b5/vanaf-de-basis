/* Opening: honderd Amerikanen in augustus 1966. De lezer gokt, daarna komen de peilingen van Gallup.
   Cijfers: news.gallup.com/poll/20920 (1963 tot en met 1966) en news.gallup.com/poll/149201 (2011). [gunstig, ongunstig], de rest had geen mening of is niet apart genoemd. */
(function () {
  'use strict';
  const { GEEL, ROOD, BLEEK, INKT, WIT, tekst, rond, vak, zet, $ } = T;
  const P = {
    1963: [41, 37, 'Dit jaar houdt King zijn toespraak ‘I have a dream’. Van elke honderd Amerikanen oordelen er 41 gunstig over hem en 37 ongunstig. De bleke stippen hebben geen mening.'],
    1964: [43, 39, 'Hij krijgt de Nobelprijs voor de Vrede, en de wet tegen rassenscheiding wordt aangenomen. Zijn eigen land blijft verdeeld.'],
    1965: [45, 45, 'King voert in Selma actie voor het stemrecht, en er komt een kieswet. Precies evenveel mensen oordelen gunstig als ongunstig.'],
    1966: [32, 63, 'Hij voert nu ook actie in het noorden, tegen slechte huizen en armoede. Zijn eisen raken voortaan het hele land, en niet alleen het Zuiden. Bijna twee derde oordeelt ongunstig. Twee jaar later wordt hij vermoord.'],
    2011: [94, 0, 'In Washington wordt een standbeeld van ruim negen meter onthuld. 94 van de 100 Amerikanen oordelen gunstig. Wat King zei, is niet meer veranderd. Wel wat het land ervan onthield: vooral de droom, en veel minder zijn strijd tegen armoede en oorlog. Daarover gaat deze pagina ook.']
  };
  let jaar = null; const s = $('gok');
  const teken = zet('opinieplaat', b => {
    const smal = b < 620, k = smal ? 10 : 20, m = 14, stap = (b - 2 * m) / k, r = Math.min(stap * 0.4, 17), rijen = 100 / k, top = 48, h = top + rijen * Math.min(stap, 42) + 12, sy = Math.min(stap, 42);
    let u = ''; const g = jaar ? P[jaar][0] : 0, t = jaar ? P[jaar][1] : +s.value;
    // tegen staat vooraan, voor achteraan
    for (let i = 0; i < 100; i++) { const kl = i < t ? ROOD : i >= 100 - g ? GEEL : jaar ? BLEEK : WIT; u += rond(m + (i % k + 0.5) * stap, top + (Math.floor(i / k) + 0.5) * sy, r, kl, INKT, 1.6); }
    u += tekst(m, 31, jaar ? `${jaar}: ${t ? t + ' ongunstig' : ''}${t ? ', ' : ''}${g} gunstig` : `Jouw gok voor 1966: ${t} van de 100 ongunstig`, { vet: 1, maat: smal ? (jaar ? 16 : Math.min(16, (b - 2 * m) / Helder.wijd(`Jouw gok voor 1966: ${t} van de 100 ongunstig`, 600) - .2)) : 18 });
    return { h, s: u };
  });
  const jaren = $('opinie-jaren');
  function kies(j) { jaar = j; jaren.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k.dataset.j === j)); const gok = +s.value, v = gok - 63; $('opinie-tekst').textContent = (j === '1966' ? `Jij gokte ${gok}, het waren er 63. ${Math.abs(v) < 6 ? 'Dat zit er dicht bij. ' : v < 0 ? 'Hij was minder geliefd dan je dacht. ' : 'Hij was iets geliefder dan je dacht. '}` : '') + P[j][2]; teken(); }
  const bij = () => { $('o-gok').textContent = s.value + ' van de 100'; jaar = null; jaren.querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', 'false')); teken(); };
  s.addEventListener('input', bij); bij();
  $('gok-klaar').addEventListener('click', () => { jaren.hidden = false; kies('1966'); });
  jaren.addEventListener('click', e => { const k = e.target.closest('button'); if (k) kies(k.dataset.j); });
})();
