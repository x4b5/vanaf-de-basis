/* Twee keuzes die samen een slechtere combinatie kunnen vormen, en de beker of de reep. */
(function () {
  'use strict';
  const { $, INK, JIJ, REKEN, ANDER, WINST, VERLIES, BLEEK, GRIJS, WIT, svg, zeg, balk, opnieuw, euro, kaartjes, balken } = window.Teken;
  let een = null, twee = null; const el = $('p-samen');
  const KL = x => x > 0 ? WINST : x === 0 ? GRIJS : VERLIES;
  const teken = opnieuw(() => {
    if (!een || !twee) return;
    const rijen = [['Jij: ' + een + ' en ' + twee, een + twee]]; if (een + twee !== 'BC') rijen.push(['Andere combinatie: B en C', 'BC']); else rijen.push(['Wat de meesten kiezen: A en D', 'AD']);
    const b = svg(el, rijen.length * 104);
    el.innerHTML = rijen.map(([n, k], r) => { const y = r * 104; let x = 0; return zeg(n, 0, y + 18, { vet: true, maat: 16 }) + M.samen(k[0], k[1]).map(({ x: uit, p }) => { const br = b * p, s = balk(x + 1, y + 28, br - 2, 34, KL(uit), 3) + (br > 58 ? zeg(euro(uit), x + br / 2, y + 51, { anker: 'middle', vet: true, kleur: WIT }) + zeg(`${String(Math.round(p * 1000) / 10).replace('.', ',')}%`, x + br / 2, y + 80, { anker: 'middle' }) : ''); x += br; return s; }).join(''); }).join('');
  });
  const T = {
    AD: 'Dat is de combinatie die de meeste mensen kiezen. Tel op: je hebt 25% kans op € 240 winst en 75% kans op € 760 verlies. B en C samen geven dezelfde kansen, maar € 250 winst en € 750 verlies. Met B en C ben je dus altijd tien euro beter af, of je nu wint of verliest.',
    BC: 'Zo koos maar 3% van de mensen in 1981. Je hebt 25% kans op € 250 winst en 75% kans op € 750 verlies. Dat is in beide gevallen tien euro beter dan A en D, de populairste combinatie.',
    AC: 'Je koos twee keer zekerheid. Je verliest dan altijd € 510. De meeste mensen kiezen A en D: zeker bij winst, gokken bij verlies.',
    BD: 'Je gokte twee keer. Gemiddeld verlies je € 500, met een kleine kans op € 1.000 winst. De meeste mensen kiezen A en D: zeker bij winst, gokken bij verlies.'
  };
  const bij = () => { if (!een || !twee) { $('samen-tekst').textContent = een || twee ? 'Kies nu ook bij de andere vraag.' : 'Maak bij beide vragen een keuze.'; return; } $('samen-uit').hidden = false; $('samen-tekst').textContent = T[een + twee]; teken(); window.Bewaar.zet('samen', een + twee); };
  kaartjes($('samen-1'), [['A', 'Zeker € 240 winst'], ['B', '25% kans op € 1.000 winst, anders niets']], i => { een = 'AB'[i]; bij(); });
  kaartjes($('samen-2'), [['C', 'Zeker € 750 verlies'], ['D', '75% kans op € 1.000 verlies, anders niets']], i => { twee = 'CD'[i]; bij(); }); bij();

  // de beker of de reep: het lot bepaalt wat je krijgt
  const beker = Math.random() < .5, bezit = beker ? 'een beker' : 'een reep chocola', ander = beker ? 'een reep chocola' : 'een beker'; let ruil = null;
  $('beker-vraag').textContent = `Het lot geeft je ${bezit}. Je mag gratis ruilen voor ${ander}.`;
  const plaat = $('p-beker'), staaf = $('p-bekerstaaf');
  opnieuw(() => {
    const b = svg(plaat, 170), m = b / 2, bk = (x, o) => `<g transform="translate(${x} 20)" opacity="${o}"><path d="M74 36c34 0 34 52 0 52" fill="none" stroke="${INK}" stroke-width="15"/><path d="M74 36c34 0 34 52 0 52" fill="none" stroke="#e8902e" stroke-width="9"/><path d="M0 14h78v84c0 14-8 20-20 20H20C8 118 0 112 0 98Z" fill="#e8902e" stroke="${INK}" stroke-width="3.5"/><ellipse cx="39" cy="14" rx="39" ry="10" fill="#7a4a1e" stroke="${INK}" stroke-width="3.5"/></g>`;
    const rp = (x, o) => `<g transform="translate(${x} 28)" opacity="${o}"><path d="M0 0h82v108H0Z" fill="#7a4322" stroke="${INK}" stroke-width="3.5"/>${[0, 1, 2, 3].map(r => [0, 1, 2].map(k => `<rect x="${6 + k * 24}" y="${6 + r * 25}" width="20" height="20" rx="3" fill="#95572f"/>`).join('')).join('')}<path d="M-4 62l12-6 14 8 14-8 14 8 14-8 14 8 8-4v54H-4Z" fill="#e6e9ec" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></g>`;
    const heb = ruil === null ? beker : ruil ? !beker : beker, xl = m - 150, xr = m + 56;
    plaat.innerHTML = balk(heb ? xl - 18 : xr - 18, 4, 142, 162, JIJ, 10, `stroke="${INK}" stroke-width="2"`) + bk(xl, 1) + rp(xr, 1);
  });
  opnieuw(() => { if (ruil === null) return; balken(staaf, [['Kreeg de beker', 89, ANDER, '89%'], ['Mocht vrij kiezen', 56, ANDER, '56%'], ['Kreeg de reep', 10, ANDER, '10%']], 100); });
  const kies = r => { ruil = r; $('beker-knoppen').hidden = true; $('beker-uit').hidden = false; $('beker-tekst').textContent = r ? 'Je ruilde. Dat deed in 1989 maar ongeveer één op de tien mensen.' : 'Je hield wat je kreeg. Dat deed in 1989 ongeveer negen op de tien mensen, bij de beker én bij de reep.'; window.Bewaar.zet('beker', [beker, r]); dispatchEvent(new Event('resize')); };
  $('beker-hou').addEventListener('click', () => kies(false)); $('beker-ruil').addEventListener('click', () => kies(true));
})();
