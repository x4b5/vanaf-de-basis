/* De grap van de twee vissen: eerst vertellen, dan drie woorden omzetten. En de verkleinde rekenversie van Kao e.a. */
(function () {
  'use strict';
  const { $, BLAUW, ROOD, GEEL, INKT, WIT, BLEEK, nl, vak, rond, tekst, lijn, wereld, zet, keuze } = T;
  let verteld = false;
  const wie = keuze('wie', () => teken()), waar = keuze('waar', () => teken()), doet = keuze('doet', () => teken());
  const ZEG = {
    'vissen tank bestuurt': 'Dit is de grap. Je zag een vissenbak, tot het laatste woord je dwong om een legertank te zien. En die past ook.',
    'vissen tank schoonmaakt': 'Weg grap. Alles klopt met de vissenbak die je al voor je zag. Er botst niets.',
    'vissen aquarium bestuurt': 'Er botst iets, maar je kunt nergens heen: een aquarium heeft maar één betekenis. Raar, meer niet.',
    'vissen aquarium schoonmaakt': 'Twee vissen bespreken het huishouden. Niets botst.',
    'vissen legertank bestuurt': 'Dezelfde situatie als in de grap, maar nu wist je het vanaf de eerste zin. De verrassing is weg.',
    'vissen legertank schoonmaakt': 'Vreemd vanaf het begin, en het blijft vreemd. Dat heet nonsens. Een deel van de lezers vindt juist dat leuk.',
    'soldaten tank bestuurt': 'Bij soldaten denk je meteen aan een legertank, dus het laatste woord verandert niets meer. Het is nu gewoon een soldaat die niet weet hoe zijn tank werkt.',
    'soldaten tank schoonmaakt': 'Corvee. Alles klopt, dus er valt niets te lachen.',
    'soldaten aquarium bestuurt': 'Heel vreemd, zonder uitweg. Je wacht op een uitleg die niet komt.',
    'soldaten aquarium schoonmaakt': 'Een vreemd beeld dat niet wordt opgelost. Het lijkt meer op het begin van een grap dan op een grap.',
    'soldaten legertank bestuurt': 'Een gewone vraag van een nieuwe rekruut.',
    'soldaten legertank schoonmaakt': 'Een gewone vraag over onderhoud.'
  };
  const teken = zet('tankplaat', b => {
    const u = H.tank(wie.v, waar.v, doet.v), smal = b < 620, m = 16, w = smal ? b - 2 * m : (b - 3 * m) / 2, h = smal ? 158 : Math.min(250, w * 0.62); let s = '';
    const paneel = (x, y, kop, soort, dicht) => { s += vak(x, y, w, h + 50, WIT, 12) + tekst(x + 14, y + 27, kop, { vet: true }); s += dicht ? tekst(x + w / 2, y + 40 + h / 2, '?', { titel: true, maat: 72, anker: 'middle', kleur: BLEEK }) : wereld(soort, wie.v, x + 12, y + 38, w - 24, h); };
    paneel(m, m, 'Wat je eerst ziet', u.eerst);
    const x2 = smal ? m : m * 2 + w, y2 = smal ? m * 2 + h + 50 : m; paneel(x2, y2, 'Na het laatste woord', u.laatst, !verteld);
    let y = y2 + h + 50 + m;
    if (verteld) {
      const k = (b - 2 * m) / 3; [[b < 480 ? 'Botst' : 'Het botst', u.botst, ROOD], [b < 480 ? 'Past' : 'Het past toch', u.past, BLAUW], [b < 480 ? 'Grap' : 'Een grap', u.om, GEEL]].forEach(([t, aan, kl], i) => { const x = m + i * k + 13; s += rond(x, y + 12, 11, aan ? kl : WIT, `stroke="${INKT}" stroke-width="2"`) + (aan ? `<path d="M${x - 5} ${y + 12}l4 4 7 -8" fill="none" stroke="${kl === GEEL ? INKT : WIT}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : lijn(x - 4, y + 12, x + 4, y + 12, INKT, 2)) + tekst(x + 19, y + 17, t, { vet: aan, maat: b < 400 ? 13 : 15 }); });
      y += 38; $('tank-tekst').textContent = ZEG[`${wie.v} ${waar.v} ${doet.v}`];
    }
    $('tank-a').textContent = `Twee ${wie.v} zitten in een ${waar.v}.`; $('tank-b').textContent = `Zegt de een tegen de ander: ‘Weet jij hoe je dit ding ${doet.v}?’`;
    return { h: y, s };
  });
  $('tank-b').hidden = true; $('tank-draai').hidden = true; $('tank-tekst').hidden = true; $('tank-verder').hidden = false;
  $('tank-verder').addEventListener('click', () => { verteld = true; $('tank-verder').hidden = true; ['tank-b', 'tank-draai', 'tank-tekst'].forEach(i => { $(i).hidden = false; }); teken(); });

  const kn = [...document.querySelectorAll('[data-woord]')];
  const tekenKao = zet('kaoplaat', b => {
    const gek = kn.filter(k => k.getAttribute('aria-pressed') === 'true').map(k => k.dataset.woord), u = H.woordspeling(gek), w = b - 32; let s = '';
    s += tekst(16, 30, 'Welke tank is het?', { vet: true }) + vak(16, 40, w, 30, ROOD, 4) + vak(16, 40, w * u.p, 30, BLAUW, 4) + tekst(16, 90, `vissenbak ${nl(u.p * 100)}%`) + tekst(b - 16, 90, `legertank ${nl(100 - u.p * 100)}%`, { anker: 'end' });
    [['Dubbelzinnigheid', u.dubbel, 1, nl(u.dubbel, 2) + ' bit'], ['Afstand tussen de betekenissen', u.afstand, 14, nl(u.afstand, 1) + ' bit']].forEach(([t, v, top, l], i) => { const y = 124 + i * 58; s += tekst(16, y, t, { vet: true }) + tekst(b - 16, y, l, { anker: 'end', vet: true }) + vak(16, y + 9, w, 18, BLEEK, 4) + vak(16, y + 9, w * Math.min(1, v / top), 18, GEEL, 4, `stroke="${INKT}" stroke-width="1.5"`); });
    $('kao-tekst').textContent = !gek.length ? 'Zonder andere woorden blijft het een muntje opgooien. Er is dubbelzinnigheid, maar niets dat de twee betekenissen steunt.' : u.dubbel > 0.6 && u.afstand > 4 ? 'Beide betekenissen blijven overeind, elk gesteund door andere woorden. Zo ziet een woordspeling eruit.' : u.dubbel <= 0.6 && u.afstand > 4 ? 'Er is wel iets voor beide betekenissen, maar één kant wint te makkelijk.' : 'Alle steun komt van één kant. Er is maar één lezing over.';
    return { h: 216, s };
  });
  kn.forEach(k => k.addEventListener('click', () => { k.setAttribute('aria-pressed', k.getAttribute('aria-pressed') !== 'true'); tekenKao(); }));
})();
