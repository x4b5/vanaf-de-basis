/* Van stemmen naar zetels: kiesdeler, restzetels, kiesdrempel, en hoe zwaar een Statenlid telt. */
(function () {
  'use strict';
  const { $, nl, altijd, breed, zet, t, zetel, INKT, ROOD, LIJN, VEL } = Teken, { UITSLAG } = Data, { verdeel } = Reken;
  const TRAP = [0, .01, .02, .03, .04, .05, .1], nu = verdeel(UITSLAG), groot = UITSLAG.slice(0, 15);
  function drempel() {
    const d = TRAP[+$('drempel').value], v = verdeel(UITSLAG, 150, d), el = $('drempelplaat'), w = breed(el), l = 104, rij = 28, h = groot.length * rij + 20, sch = (w - l - 84) / 36;
    let s = `<rect width="${w}" height="${h}" rx="12" fill="${VEL}"/>`;
    groot.forEach((p, i) => {
      const y = 10 + i * rij, a = nu.zetels[i], b = v.zetels[i], g = b - a, r = Math.min(sch * .42, 8);
      s += t(l - 8, y + 18, p[0], { a: 'end', m: 14, k: b ? INKT : '#6b7388' });
      for (let k = 0; k < Math.max(a, b); k++) s += zetel(l + sch * (k + .5), y + 13, r, k < b);
      s += t(l + sch * Math.max(a, b) + 8, y + 18, d ? `${b}${g ? ` (${g > 0 ? '+' : '−'}${Math.abs(g)})` : ''}` : b, { a: 'start', m: 14, v: 1 });
    });
    zet(el, w, h, s);
    $('o-drempel').textContent = d ? nl(100 * d) + '%' : 'geen';
    const over = v.zetels.filter(Boolean).length;
    $('drempel-tekst').textContent = d ? `Bij een drempel van ${nl(100 * d)}% komen er ${over} partijen in de Kamer. ${nl(100 * v.weg, 1)}% van de kiezers stemde dan op een partij zonder zetel, tegen ${nl(100 * nu.weg, 1)}% in 2025.` : `Zo viel de uitslag op 29 oktober 2025 uit: 15 partijen, en 1 op de 70 kiezers stemde op een partij zonder zetel. Schuif de drempel omhoog.`;
  }
  $('drempel').addEventListener('input', drempel); altijd(drempel);

  // de elf restzetels, een voor een
  let stap = 0;
  function rest() {
    const z = nu.vol.slice(), el = $('restplaat'), w = breed(el), l = 104, rij = 28; let laatst = -1;
    const beste = () => { let b = -1; UITSLAG.forEach((p, i) => { if (z[i] && (b < 0 || p[1] / (z[i] + 1) > UITSLAG[b][1] / (z[b] + 1))) b = i; }); return b; };
    for (let k = 0; k < stap; k++) { laatst = beste(); z[laatst]++; }
    const wie = stap < nu.restzetels ? beste() : -1, gem = groot.map((p, i) => p[1] / (z[i] + 1)), sch = (w - l - 74) / 72000;
    let s = `<rect width="${w}" height="${15 * rij + 20}" rx="12" fill="${VEL}"/>`;
    groot.forEach((p, i) => { const y = 10 + i * rij; s += t(l - 8, y + 18, p[0], { a: 'end', m: 14 }) + `<rect x="${l}" y="${y + 5}" width="${gem[i] * sch}" height="16" fill="${i === wie ? ROOD : '#cfd7e2'}"/>` + t(l + gem[i] * sch + 6, y + 18, nl(Math.round(gem[i])), { a: 'start', m: 14, v: i === wie }); });
    zet(el, w, 15 * rij + 20, s);
    $('rest-tekst').textContent = (stap ? `Restzetel ${stap} ging naar ${UITSLAG[laatst][0]}, dat daarmee op ${z[laatst]} komt. ` : `Met volle kiesdelers zijn ${150 - nu.restzetels} zetels verdeeld en ${nu.restzetels} niet. `) + (wie >= 0 ? `De volgende gaat naar ${UITSLAG[wie][0]}: het hoogste gemiddelde.` : 'Alle 150 zetels zijn verdeeld, precies zoals de Kiesraad ze heeft vastgesteld.');
    $('rest').textContent = wie >= 0 ? 'Verdeel de volgende restzetel' : 'Begin opnieuw';
  }
  $('rest').addEventListener('click', () => { stap = stap < nu.restzetels ? stap + 1 : 0; rest(); }); altijd(rest);

  // stemwaarde per Statenlid, Eerste Kamerverkiezing 2023
  const WAARDE = [['Zuid-Holland', 692, 55], ['Noord-Holland', 537, 55], ['Noord-Brabant', 478, 55], ['Gelderland', 388, 55], ['Utrecht', 283, 49], ['Overijssel', 252, 47], ['Limburg', 240, 47], ['Fryslân', 153, 43], ['Groningen', 139, 43], ['Drenthe', 117, 43], ['Flevoland', 109, 41], ['Zeeland', 100, 39], ['Bonaire', 27, 9], ['Buitenland', 20, 25], ['Sint Eustatius', 7, 5], ['Saba', 4, 5]];
  altijd(() => {
    const el = $('waardeplaat'), w = breed(el), l = 116, rij = 27, sch = (w - l - 50) / 692; let s = `<rect width="${w}" height="${16 * rij + 16}" rx="12" fill="${VEL}"/>`;
    WAARDE.forEach((p, i) => { const y = 8 + i * rij; s += t(l - 8, y + 18, p[0], { a: 'end', m: 14 }) + `<rect x="${l}" y="${y + 5}" width="${Math.max(2, p[1] * sch)}" height="16" fill="#7b4fc9"/>` + t(l + p[1] * sch + 6, y + 18, p[1], { a: 'start', m: 14, v: 1 }); });
    zet(el, w, 16 * rij + 16, s);
  });

  // hoe lang duurde de formatie
  altijd(() => {
    const el = $('formatieplaat'), F = Data.FORMATIES, w = breed(el), smal = w < 620, rij = smal ? 25 : 0;
    if (smal) { const l = 144, h = F.length * rij + 14, sch = (w - l - 40) / 299; zet(el, w, h, `<rect width="${w}" height="${h}" rx="12" fill="${VEL}"/>` + F.map((f, i) => t(l - 8, 24 + i * rij, `${f[1]} ${f[0]}`, { a: 'end', m: 13.5 }) + `<rect x="${l}" y="${12 + i * rij}" width="${f[2] * sch}" height="15" fill="${i === F.length - 1 ? ROOD : '#f0a04b'}"/>` + t(l + f[2] * sch + 5, 24 + i * rij, f[2], { a: 'start', m: 14 })).join('')); return; }
    const h = 406, b = (w - 30) / F.length, sch = 230 / 299;
    zet(el, w, h, `<rect width="${w}" height="${h}" rx="12" fill="${VEL}"/>` + F.map((f, i) => { const x = 15 + i * b, y = 262 - f[2] * sch, m = x + b / 2; return `<rect x="${x + 3}" y="${y}" width="${b - 6}" height="${f[2] * sch}" fill="${i === F.length - 1 ? ROOD : '#f0a04b'}"/>` + t(m, y - 6, f[2], { m: 14, v: i === F.length - 1 }) + `<g transform="translate(${m + 5} 272) rotate(-90)">${t(0, 0, `${f[1]} ${f[0]}`, { a: 'end', m: 14 })}</g>`; }).join(''));
  });
})();
