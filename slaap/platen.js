/* De drie grote tekeningen, elk een doorsnede: de slaapkamer, het hoofd en het oog. Ze lezen de stand S uit proeven.js
   en tekenen zichzelf opnieuw als die verandert. De vaste kleuren en het gereedschap staan in teken.js. */
(function () {
  'use strict';
  const T = window.Teken, C = T.C, { g, pad, vlek, rond, vak, tekst, rond: cirkel } = T;
  const B = window.Helder.bordje, f1 = T.f1, reeks = T.reeks;
  const klem = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const uurtekst = u => { const h = Math.floor(((u % 24) + 24) % 24), m = Math.round((u - Math.floor(u)) * 60); return `${h}:${String(m % 60).padStart(2, '0')}`; };

  /* ---------- 1. de slaapkamer ---------- */
  function kamer(S) {
    const maat = 21, slaapt = S.slaapt, uur = S.uur;
    let s = '';
    // muur, vloer en plafond
    s += vlek('M40 40H960V640H40Z', C.muur) + vlek('M40 560H960V640H40Z', C.vloer) + pad('M40 40H960V640H40Z', 'none', C.inkt, 4);
    // raam met de lucht erachter
    s += vak(650, 110, 250, 230, T.lucht(uur), C.inkt, 4, 4) + pad('M775 110v230M650 225h250', 'none', C.inkt, 3);
    if (S.gordijn) s += vak(650, 110, 250, 230, '#cfd3e8', C.inkt, 4, 4) + pad('M662 110v230M700 110v230M738 110v230M776 110v230M814 110v230M852 110v230M888 110v230', 'none', C.stil, 3);
    // daglicht naar binnen: een gele waaier
    const buiten = Math.max(0, Math.sin(Math.PI * (((uur % 24) + 24) % 24 - 6) / 12));
    if (buiten > 0.02 && !S.gordijn) s += vlek('M650 130L300 560H650Z', C.licht).replace('fill=', `fill-opacity="${f1(0.1 + 0.45 * buiten)}" fill=`);
    // plafondlamp
    s += pad('M470 40v46', 'none', C.lijn, 4) + pad('M434 86h72l18 40h-108Z', S.lamp ? C.licht : C.wit, C.inkt, 3.4);
    if (S.lamp) s += vlek('M440 128L330 560H620L512 128Z', C.licht).replace('fill=', 'fill-opacity=".34" fill=') + T.straal(0, 8, 0);
    // het bed, van opzij
    s += vak(120, 430, 70, 150, C.wit, C.inkt, 4, 8) + vak(540, 460, 50, 120, C.wit, C.inkt, 4, 8) + vak(150, 480, 400, 40, C.bleek, C.inkt, 4, 6) + pad('M170 520v60M520 520v60', 'none', C.inkt, 4);
    // het hoofd op het kussen, en een deken
    s += pad('M196 480h110l-10 -34h-92Z', C.wit, C.inkt, 3) + rond(246, 430, 40, C.huid, C.inkt, 3.4);
    s += pad(slaapt ? 'M230 444q8 8 16 0M252 444q8 8 16 0' : 'M234 442a7 7 0 1 0 .1 0M260 442a7 7 0 1 0 .1 0', 'none', C.inkt, 3.4);
    s += pad('M300 480h230q22 0 22 20v20H300Z', C.drukL, C.inkt, 3.4);
    // slaapdruk: paarse moleculen die zich in het hoofd opstapelen
    const n = Math.round(klem(S.druk / 0.9) * 9), toe = T.toeval(7);
    s += reeks(n, i => g(T.adenosine(0.46), 218 + (i % 3) * 20 + toe() * 6, 402 + Math.floor(i / 3) * 16, 1, i * 37));
    // melatonine in het bloed: blauwe druppels langs de hals
    const m = Math.round(klem(S.mel) * 5);
    s += reeks(m, i => g(T.druppel(0.6), 300 + i * 17, 452 + (i % 2) * 14));
    // cafeïne: oranje moleculen
    const c = Math.round(klem(S.blok / 0.4) * 5);
    s += reeks(c, i => g(T.cafeine(0.5), 350 + i * 26, 414 + (i % 2) * 18, 1, 18 * i));
    // het nachtkastje met de telefoon
    s += vak(600, 470, 110, 110, C.hout, C.inkt, 3.4, 6) + vak(628, 426, 54, 46, C.wit, C.inkt, 3.4, 5);
    if (S.scherm) { s += vak(632, 430, 46, 38, C.licht, 'none', 0, 3) + vlek('M632 430L520 300h240Z', C.licht).replace('fill=', 'fill-opacity=".4" fill='); }
    // de wekker aan de muur
    s += rond(850, 450, 46, C.wit, C.inkt, 4) + tekst(850, 459, uurtekst(uur), 26, 700);
    // labels
    const aan = i => S.deel === i;
    s += B({ x: 152, y: 350, n: 1, naam: S.breed ? 'slaapdruk' : '', tekst: Math.round(klem(S.druk) * 100) + '%', naar: [230, 406], maat, aan: aan(1) });
    s += B({ x: 420, y: 230, n: 2, naam: S.breed ? 'licht' : '', tekst: Math.round(S.lux) + ' lux', naar: [470, 110], maat, aan: aan(2) });
    s += B({ x: 392, y: 612, n: 3, naam: S.breed ? 'melatonine' : '', naar: [318, 460], maat, aan: aan(3) });
    s += B({ x: 612, y: 388, n: 4, naam: S.breed ? 'cafeïne' : '', tekst: Math.round(S.blok * 100) + '%', naar: [412, 420], maat, aan: aan(4), links: false });
    s += B({ x: 850, y: 350, n: 5, naam: S.breed ? 'de wandklok' : '', naar: [850, 406], maat, aan: aan(5), links: true });
    return s;
  }

  /* ---------- 2. het hoofd, met de schakelaar ---------- */
  function hersenen(S) {
    const maat = 21, aan = i => S.deel === i;
    let s = vlek('M40 40H960V660H40Z', C.muur);
    // hoofd in profiel, doorgesneden
    s += pad('M300 620V470q-90 -30 -90 -150 0 -200 230 -200t250 190q0 60 -30 96 24 14 10 40 20 26 -4 44 18 34 -26 44l-50 10q-8 60 -60 66 -60 8 -96 -26V620Z', C.huid, C.inkt, 4);
    // de grote hersenen als bleke massa met groeven
    s += pad('M268 318q0 -164 196 -164 180 0 196 150 10 96 -84 118-120 24 -190 -8-118 -54 -118 -96Z', C.bleek, C.inkt, 3.4);
    s += pad('M310 260q60 -26 120 0M330 350q80 -30 150 0M520 230q40 20 50 60', 'none', C.stil, 3);
    // hersenstam en wakkernen: koraalkleur
    s += pad('M440 430q20 60 10 120', 'none', C.inkt, 4);
    s += reeks(3, i => rond(432 + i * 10, 452 + i * 30, 15, S.waak > 0.5 ? C.fout : '#f8c3ca', C.inkt, 3));
    // de slaapkern (VLPO): blauwpaars, vooraan onderin
    s += rond(344, 392, 24, S.waak > 0.5 ? C.drukL : C.druk, C.inkt, 3.4);
    // de biologische klok (SCN): een groen bolletje met wijzers, vlak boven de kruising van de oogzenuwen
    s += rond(400, 456, 20, C.klok, C.inkt, 3.4) + pad('M400 456v-10M400 456l8 6', 'none', C.wit, 3);
    // een receptor met adenosine of cafeïne erin, uitvergroot
    const vol = S.blok > 0.03 ? g(T.cafeine(0.9), 0, 8) : g(T.adenosine(0.9), 0, 8);
    s += vak(620, 120, 300, 250, C.wit, C.inkt, 4, 14) + tekst(770, 160, 'uitvergroot: één receptor', 21, 600);
    s += pad('M650 300h240', 'none', C.lijn, 10) + g(T.receptor(vol), 770, 236, 1.5);
    if (S.blok > 0.03) s += g(T.adenosine(0.8), 876, 232) + pad('M846 232h-26', 'none', C.fout, 4) + tekst(876, 346, 'past niet', 19, 600, 'middle', C.fout);
    // de weegschaal tussen slapen en wakker
    const kant = klem(S.waak, 0, 1) * 2 - 1;
    s += g(pad('M-96 0h192', 'none', C.inkt, 5) + pad(`M-96 ${f1(kant * -22)}L96 ${f1(kant * 22)}`, 'none', C.inkt, 7) +
      rond(-96, kant * -22 - 20, 18, C.druk, C.inkt, 3) + rond(96, kant * 22 - 20, 18, C.fout, C.inkt, 3) +
      tekst(-96, kant * -22 + 44, 'slapen', 21, 600) + tekst(96, kant * 22 + 44, 'wakker', 21, 600), 770, 596);
    s += B({ x: 258, y: 376, n: 1, naam: S.breed ? 'de slaapkern' : '', naar: [322, 390], maat, aan: aan(1), links: true });
    s += B({ x: 540, y: 520, n: 2, naam: S.breed ? 'de wakkernen' : '', naar: [462, 500], maat, aan: aan(2) });
    s += B({ x: 640, y: 420, n: 3, naam: S.breed ? 'de receptor' : '', naar: [720, 330], maat, aan: aan(3) });
    s += B({ x: 300, y: 150, n: 4, naam: S.breed ? 'de grote hersenen' : '', naar: [380, 250], maat, aan: aan(4), links: true });
    s += B({ x: 272, y: 520, n: 5, naam: S.breed ? 'de klok' : '', naar: [382, 462], maat, aan: aan(5), links: true });
    return s;
  }

  /* ---------- 3. van licht naar melatonine ---------- */
  function oog(S) {
    const maat = 21, aan = i => S.deel === i, fel = klem(S.lux / 400);
    let s = vlek('M40 40H960V660H40Z', C.muur);
    // het oog in doorsnede
    s += rond(300, 330, 150, C.wit, C.inkt, 4);
    s += pad('M150 330q0 -130 60 -170 30 46 30 170t-30 170q-60 -40 -60 -170Z', '#dfe6f5', C.inkt, 3.4);  // hoornvlies
    s += rond(246, 330, 34, C.inkt, 'none') + pad('M300 180a150 150 0 0 1 0 300', 'none', C.licht, 16);  // pupil en netvlies
    s += tekst(392, 338, 'netvlies', 20, 600, 'middle', C.lichtD);
    // lichtstralen naar binnen
    if (fel > 0.02) s += pad('M60 220L236 320M60 330L236 330M60 440L236 340', 'none', C.licht, 10).replace('stroke-width', `opacity="${f1(0.25 + 0.75 * fel)}" stroke-width`);
    // de lichtmelders in het netvlies, uitvergroot
    s += vak(120, 520, 320, 130, C.wit, C.inkt, 4, 14) + tekst(280, 556, 'uitvergroot: de lichtmelder', 21, 600);
    s += g(pad('M-60 40h120M0 40v-40', 'none', C.inkt, 4) + rond(0, -16, 26, fel > 0.3 ? C.licht : C.wit, C.inkt, 3.4) + (fel > 0.3 ? T.straal(30, 7, 12) : ''), 280, 600);
    // de zenuw naar de klok
    s += pad('M450 330q120 0 160 70', 'none', C.klok, 12) + pad('M450 330q120 0 160 70', 'none', C.klokD, 4);
    // de klok en de pijnappelklier in het hoofd
    s += rond(640, 430, 46, C.klok, C.inkt, 4) + pad('M640 430v-22M640 430l16 12', 'none', C.wit, 4);
    s += pad('M700 410q90 -40 150 20', 'none', C.lijn, 8);
    s += rond(880, 420, 40, fel > 0.3 ? C.bleek : C.mel, C.inkt, 4);
    // melatonine eruit, of juist niet
    const m = Math.round(klem(S.mel) * 5);
    s += reeks(m, i => g(T.druppel(0.8), 880, 480 + i * 34));
    if (fel > 0.5 && m === 0) s += tekst(880, 540, 'rem', 20, 600, 'middle', C.fout) + pad('M840 380l80 80M920 380l-80 80', 'none', C.fout, 5);
    s += B({ x: 196, y: 150, n: 1, naam: S.breed ? 'licht' : '', tekst: Math.round(S.lux) + ' lux', naar: [240, 300], maat, aan: aan(1), links: true });
    s += B({ x: 470, y: 230, n: 2, naam: S.breed ? 'de lichtmelder' : '', naar: [400, 290], maat, aan: aan(2) });
    s += B({ x: 560, y: 560, n: 3, naam: S.breed ? 'de zenuw' : '', naar: [560, 376], maat, aan: aan(3) });
    s += B({ x: 640, y: 560, n: 4, naam: S.breed ? 'de klok' : '', naar: [640, 478], maat, aan: aan(4), links: true });
    s += B({ x: 880, y: 300, n: 5, naam: S.breed ? 'de pijnappelklier' : '', naar: [880, 380], maat, aan: aan(5), links: true });
    return s;
  }

  const PLATEN = { kamer, hersenen, oog };
  const NAMEN = {
    kamer: ['de slaapdruk', 'het licht in de kamer', 'de melatonine', 'de cafeïne', 'de wandklok'],
    hersenen: ['de slaapkern', 'de wakkernen', 'de receptor', 'de grote hersenen', 'de klok'],
    oog: ['het licht', 'de lichtmelder', 'de zenuw', 'de klok', 'de pijnappelklier']
  };
  window.Platen = { PLATEN, NAMEN, uurtekst };
})();
