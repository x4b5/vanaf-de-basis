/* De tekenstijl van deze pagina: geborduurde patches op een spijkerjack. Elke stijl heeft één patch, met de vorm, kleur en tekening uit stijlen.js.
   Patch.teken(stijl) geeft de binnenkant van een vak van 100 bij 100. W is het garen, I de inkt, K de kleur van de patch, G een tweede garen. */
(function () {
  'use strict';
  const W = '#fff6e0', I = '#141b33', G = '#ffc93c', R = '#e8402a';
  const VORM = {
    rond: 'M50 4A46 46 0 1 1 49.9 4Z', ruit: 'M50 1L99 50L50 99L1 50Z', rechthoek: 'M5 12H95V88H5Z', driehoek: 'M2 8H98L50 99Z', schild: 'M7 6H93V48Q93 82 50 98Q7 82 7 48Z',
    boog: 'M10 96V44Q10 4 50 4Q90 4 90 44V96Z', kruis: 'M32 3H68V32H97V68H68V97H32V68H3V32H32Z', ster: 'M50 1L62 22L86 14L79 38L99 50L79 62L86 86L62 78L50 99L38 78L14 86L21 62L1 50L21 38L14 14L38 22Z'
  };
  // de driehoek is onderin smal: daar staat de tekening hoger en kleiner
  const PLEK = { driehoek: 'translate(20 11) scale(.6)', ruit: 'translate(19 19) scale(.62)', ster: 'translate(22 22) scale(.56)', schild: 'translate(15 12) scale(.7)', boog: 'translate(15 20) scale(.7)', kruis: 'translate(21 21) scale(.58)', rond: 'translate(16 16) scale(.68)', rechthoek: 'translate(16 16) scale(.68)' };
  const p = (d, vul = W, dik = 0, lijn = I) => `<path d="${d}" fill="${vul}"${dik ? ` stroke="${lijn}" stroke-width="${dik}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`;
  const l = (d, dik = 7, lijn = W) => p(d, 'none', dik, lijn), c = (x, y, r, vul = W) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${vul}"/>`, draai = (g, x) => `<g transform="rotate(${g} 50 50)">${x}</g>`, rondom = (n, f) => Array.from({ length: n }, (_, i) => draai(360 / n * i, f)).join('');
  const BEELD = {
    gitaar: () => draai(38, p('M50 96C24 96 22 74 34 66C40 61 30 50 38 44C44 40 56 40 62 44C70 50 60 61 66 66C78 74 76 96 50 96Z') + p('M46 48V6H54V48Z') + p('M43 0H57V12H43Z', G) + c(50, 66, 8, I) + l('M42 84H58', 5, I)),
    speaker: () => p('M10 6H90V94H10Z') + c(50, 54, 32, I) + c(50, 54, 12, W) + l('M26 30L74 78M72 32L30 80', 6, R) + c(24, 16, 4, I) + c(38, 16, 4, I),
    spiraal: () => l('M50 50C54 44 62 50 58 58C52 70 34 64 34 48C34 28 60 20 74 36C92 58 72 90 44 86C16 80 6 48 22 24', 9) + c(80, 14, 7, G) + c(12, 86, 6, G),
    bliksem: () => p('M60 0L18 56H44L34 100L84 38H56L74 0Z', G),
    fabriek: () => p('M4 96V54L26 38V54L48 38V54L58 46L62 8H76L80 46H96V96Z') + p('M16 68H30V80H16ZM40 68H54V80H40ZM66 60H86V78H66Z', G) + l('M68 0C62 -8 78 -8 72 -16', 6),
    speld: () => l('M28 78L72 26C82 14 94 26 84 36L34 92C22 102 8 88 18 76L58 30', 7) + p('M66 14L92 6L96 34L82 42Z', I),
    motor: () => c(18, 72, 17) + c(82, 72, 17) + c(18, 72, 7, I) + c(82, 72, 7, I) + l('M18 72L36 46H66L82 72M36 46L50 74H66L66 46M66 46L58 24H74', 7) + p('M22 34H48L42 46H26Z', G),
    paard: () => p('M16 98C16 62 34 54 34 34L22 40L8 32L34 10L38 0L48 10C80 14 90 50 82 98Z') + c(42, 24, 4, I) + l('M58 22C68 40 68 62 62 88', 7, R),
    vuist: () => p('M18 30H82V64C82 84 66 98 50 98C32 98 18 84 18 64Z') + l('M34 30V56M50 30V56M66 30V56M18 60H60', 5, I) + p('M22 10H36V32H22ZM38 6H52V32H38ZM54 6H68V32H54ZM70 12H82V32H70Z'),
    vlam: () => p('M50 0C56 24 84 34 84 64C84 86 68 100 50 100C30 100 16 86 16 66C16 50 26 44 30 28C38 34 40 42 40 48C50 38 52 18 50 0Z', G) + p('M50 98C36 98 32 86 36 76C40 66 50 62 50 48C62 60 68 70 66 82C64 92 58 98 50 98Z', R),
    lipstick: () => p('M32 100V54H68V100Z', I) + p('M36 54V38H64V54Z', G) + p('M38 38V16L62 2V38Z', R) + l('M84 14V34M74 24H94M12 58V74M4 66H20', 5),
    zaag: () => c(50, 50, 30) + rondom(12, p('M42 24L46 2L60 22Z')) + c(50, 50, 9, I) + l('M34 50A16 16 0 0 1 50 34', 4, I),
    klok: () => p('M50 4C74 8 72 44 78 60L90 78H10L22 60C28 44 26 8 50 4Z', G) + c(50, 86, 11) + l('M50 4V-6', 6) + l('M24 66H76', 5, I),
    schedel: () => p('M50 2C80 2 92 24 90 46C88 58 80 62 76 68V84H24V68C20 62 12 58 10 46C8 24 20 2 50 2Z') + c(32, 44, 12, I) + c(68, 44, 12, I) + p('M50 54L42 68H58Z', I) + p('M30 84H70V98H30Z') + l('M40 80V98M50 80V98M60 80V98', 4, I),
    zwaard: () => p('M44 66V16L50 0L56 16V66Z') + p('M20 62H80V74H20Z', G) + p('M44 74H56V92H44Z', I) + c(50, 96, 7, G),
    molen: () => rondom(6, p('M50 50C38 34 44 10 60 2C66 20 62 38 50 50Z')) + c(50, 50, 11, I) + c(50, 50, 4, G),
    doolhof: () => l('M8 8H92V92H8V28H72V72H28V48H52', 8) + c(52, 48, 7, G),
    tandwiel: () => rondom(8, p('M40 20L42 2H58L60 20Z')) + c(50, 50, 34) + c(50, 50, 16, I) + c(50, 50, 6, G),
    hamer: () => draai(35, p('M44 40H56V104H44Z', G) + p('M12 6H74L88 18V32L74 42H12Z')),
    microfoon: () => draai(35, p('M42 46H58L54 104H46Z') + c(50, 26, 24, I) + l('M30 16H70M28 28H72M36 6V44M50 2V48M64 6V44', 3.5)),
    ruitjes: () => p('M4 4H96V96H4Z', R) + p('M4 22H96V38H4ZM4 62H96V78H4Z', I) + `<g opacity=".72">${p('M22 4H38V96H22ZM62 4H78V96H62Z', I)}</g>` + l('M50 4V96M4 50H96', 4),
    spar: () => p('M50 0L70 30H60L80 58H66L90 86H10L34 58H20L40 30H30Z') + p('M44 86H56V100H44Z') + c(88, 12, 9, G),
    zon: () => p('M8 66A42 42 0 0 1 92 66Z', G) + l('M50 14V0M20 26L10 14M80 26L90 14M2 48L-6 44M98 48L106 44', 6, G) + l('M0 78H100M14 92H86', 7) + p('M66 66V40H74V66Z', I) + l('M60 48V54H80V44', 5, I),
    roos: () => l('M50 56V102M50 84C64 84 72 76 74 66M50 92C38 92 30 86 28 76', 6) + c(50, 34, 32, R) + l('M50 34C54 28 60 34 56 40C48 48 36 40 40 28C46 14 68 18 70 36C70 52 56 60 42 56', 5),
    jojo: () => c(50, 62, 34) + c(50, 62, 22, I) + c(50, 62, 8, G) + l('M50 28C50 10 76 12 74 -6', 5) + l('M6 40V84M94 40V84', 5),
    golf: () => l('M4 34C20 6 34 6 50 34S80 62 96 34', 9) + l('M4 66C20 38 34 38 50 66S80 94 96 66', 9, G),
    hoorn: () => p('M8 16C6 60 40 96 92 88L96 76C60 78 34 54 34 12Z') + p('M4 8H38V24H4Z', G) + l('M34 58L52 42M56 78L70 62', 6, G),
    kerk: () => p('M16 98V50L50 26L84 50V98Z') + p('M40 34V14L50 -4L60 14V34Z') + p('M40 98V74Q50 58 60 74V98Z', I) + c(50, 50, 8, I) + p('M22 62H32V82H22ZM68 62H78V82H68Z', I),
    golven: () => l('M4 28Q19 10 34 28T64 28T94 28', 6) + l('M4 50Q19 26 34 50T64 50T94 50', 8) + l('M4 76Q19 46 34 76T64 76T94 76', 11),
    hart: () => p('M50 96C6 62 0 40 8 22C18 2 42 6 50 26C58 6 82 2 92 22C100 40 94 62 50 96Z') + l('M54 22L40 44L58 54L44 82', 7, R),
    kaken: () => p('M2 6H98V30L86 52L74 30L62 56L50 30L38 56L26 30L14 52L2 30Z') + p('M2 98H98V78L86 58L74 78L62 60L50 78L38 60L26 78L14 58L2 78Z'),
    blokken: () => [0, 1, 2, 3].map(i => p(`M${4 + i * 24} ${96}V${[20, 56, 34, 8][i]}H${22 + i * 24}V96Z`, i % 2 ? G : W)).join(''),
    zonsopkomst: () => c(50, 58, 28, G) + l('M50 18V4M22 30L12 20M78 30L88 20', 6, G) + p('M0 58H100V100H0Z', W) + l('M10 72H90M20 86H80', 6, I)
  };
  const teken = (s, kaal) => { const d = VORM[s.vorm]; return `<g class="patch-in"><path d="${d}" fill="${I}" transform="translate(2.5 4)" opacity=".28"/><path d="${d}" fill="${s.kleur}" stroke="${W}" stroke-width="5" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${I}" stroke-width="1.6" stroke-dasharray="4 3" stroke-linejoin="round" transform="translate(4.5 4.5) scale(.91)" opacity=".75"/><g transform="${PLEK[s.vorm]}">${kaal ? '' : BEELD[s.tekening]()}</g></g>`; };
  const svg = (s, klas = 'patch') => `<svg class="${klas}" viewBox="-4 -4 110 112" aria-hidden="true">${teken(s)}</svg>`;
  window.Patch = { teken, svg, VORM, p, l, c, W, I, G, R };
})();
