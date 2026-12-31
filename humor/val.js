/* De val op de trap (vuistregel van ons), de tweets over orkaan Sandy (gemeten) en de domme grap die overal een ander slachtoffer heeft. */
(function () {
  'use strict';
  const { $, BLAUW, ROOD, GEEL, INKT, WIT, BLEEK, HUID, nl, reeks, vak, rond, lijn, pad, tekst, ballon, zet, keuze } = T;
  const wie = keuze('val', () => teken()), hoe = keuze('afloop', () => teken()), toen = keuze('toen', () => teken());
  const WIE = { jij: 'Jij', vreemde: 'Een vreemde', baas: 'Je baas', oma: 'Je oma' };
  // een poppetje dat achterover van de trap gaat
  const poppetje = (x, y, s, kl, haar) => `<g transform="translate(${x} ${y}) scale(${s})" stroke-linecap="round" stroke-linejoin="round">` + pad('M-4 0Q-26 -6 -40 -26', 'none', `stroke="${kl}" stroke-width="26"`) + pad('M-2 4L30 -10L52 8M-2 4L26 14L54 34', 'none', `stroke="${INKT}" stroke-width="13"`) + pad('M-34 -20L-62 -4M-30 -24L-14 -56', 'none', `stroke="${kl}" stroke-width="10"`) + rond(-52, -50, 19, HUID) + pad('M-70 -52Q-68 -76 -46 -70Q-60 -62 -70 -52Z', haar) + rond(-50, -52, 2.4, INKT) + rond(-42, -54, 2.4, INKT) + rond(-44, -43, 4.5, INKT) + '</g>';
  const teken = zet('valplaat', b => {
    const u = H.val(wie.v, hoe.v, toen.v), smal = b < 620, R = smal ? Math.min(104, b * 0.29) : 118, cx = smal ? b / 2 : b * 0.68, cy = smal ? 330 : 156, d = R * 0.6; let s = '';
    // de trap
    const tx = smal ? b / 2 - 130 : b * 0.05, ty = 34; s += pad(`M${tx} ${ty + 60}h64v36h60v36h60v36h70v34h-254z`, BLEEK) + poppetje(tx + 136, ty + 76, 0.95, { jij: BLAUW, vreemde: '#8d86c9', baas: INKT, oma: '#c77fd0' }[wie.v], { jij: '#7a4a23', vreemde: '#3a2b22', baas: '#5b3b20', oma: '#d9d9e3' }[wie.v]);
    s += tekst(tx, ty - 6, `${WIE[wie.v]}, ${toen.v === 'nu' ? 'net gebeurd' : toen.v === 'week' ? 'vorige week' : 'twintig jaar geleden'}`, { vet: true }) + (hoe.v === 'heel' ? '' : rond(tx + 226, ty + 30, 17, WIT, `stroke="${ROOD}" stroke-width="2.5"`) + pad(`M${tx + 226} ${ty + 21}v18m-9 -9h18`, 'none', `stroke="${ROOD}" stroke-width="${hoe.v === 'heup' ? 7 : 3}"`));
    // twee cirkels
    const ax = cx - d, bx = cx + d, half = Math.sqrt(R * R - d * d);
    s += rond(ax, cy, R, ROOD, 'opacity=".9"') + rond(bx, cy, R, BLAUW, 'opacity=".9"') + pad(`M${cx} ${cy - half}A${R} ${R} 0 0 1 ${cx} ${cy + half}A${R} ${R} 0 0 1 ${cx} ${cy - half}Z`, GEEL, `stroke="${INKT}" stroke-width="2.5"`);
    s += tekst(ax - R * 0.4, cy - 4, 'er is', { anker: 'middle', kleur: WIT, vet: true }) + tekst(ax - R * 0.4, cy + 16, 'iets mis', { anker: 'middle', kleur: WIT, vet: true }) + tekst(bx + R * 0.4, cy - 4, 'niets aan', { anker: 'middle', kleur: WIT, vet: true }) + tekst(bx + R * 0.4, cy + 16, 'de hand', { anker: 'middle', kleur: WIT, vet: true });
    const px = u.soort === 'grappig' ? cx + (u.veilig - 0.8) * R * 0.7 : u.soort === 'erg' ? ax - R * 0.35 : bx + R * 0.35, py = u.soort === 'grappig' ? cy : cy + R * 0.5;
    s += rond(px, py, 13, WIT, `stroke="${INKT}" stroke-width="4"`) + rond(px, py, 4, INKT);
    $('val-tekst').textContent = u.soort === 'erg' ? { oma: 'Je lacht niet, je maakt je zorgen. Hoe dichter iemand bij je staat, hoe minder ernstig het hoeft te zijn voordat het lachen je vergaat.', baas: 'Zelfs een onuitstaanbare baas is met een gebroken heup gewoon iemand die pijn heeft.', jij: 'Er is te veel mis. Vraag het over twintig jaar nog eens.', vreemde: 'Iemand heeft echt pijn. Dat duwt de lach weg, ook bij een onbekende.' }[wie.v]
      : u.soort === 'saai' ? 'Lang geleden, en er was niets aan de hand. Er is te weinig mis om nog over te lachen. Wie dit vertelt, moet het aandikken.'
      : wie.v === 'baas' && hoe.v === 'heel' ? 'Hier is meer mis dan een val: ook de waardigheid gaat onderuit. En niemand heeft pijn. Dat lacht makkelijk.'
      : hoe.v === 'heup' ? 'Na genoeg tijd wordt ook dit een verhaal voor op verjaardagen. De afstand heeft de pijn eraf gehaald, de blunder is gebleven.' : hoe.v === 'plek' ? 'Er is iets mis, maar het valt mee. Beide tegelijk waar: daar zit de lach.' : 'Er ging iets mis en het liep goed af. Beide tegelijk waar: daar zit de lach.';
    return { h: smal ? cy + R + 24 : 312, s };
  });

  // Sandy: eerst gokken, dan de meting
  let gok = -1;
  const tekenS = zet('sandyplaat', b => {
    const l = 44, r = b - 24, h = 250, x = d => l + 8 + (r - l - 24) * (d + 1) / 100, y = v => h - 40 - (v - 1) / 6 * (h - 74); let s = '';
    [1, 2, 3, 4, 5, 6, 7].forEach(v => { s += lijn(l, y(v), r, y(v), BLEEK, 1.5) + tekst(l - 12, y(v) + 5, v, { anker: 'end', maat: 14 }); });
    s += tekst(l, 22, 'Hoe grappig, van 1 tot 7', { vet: true });
    if (gok < 0) s += tekst((l + r) / 2, y(4) + 6, 'eerst jouw gok', { anker: 'middle', titel: true, maat: 20 });
    else { s += pad('M' + H.SANDY.map(([d, v]) => `${x(d)} ${y(v)}`).join('L'), 'none', `stroke="${INKT}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"`) + H.SANDY.map(([d, v], i) => rond(x(d), y(v), 10, GEEL, `stroke="${i === gok ? ROOD : INKT}" stroke-width="${i === gok ? 5 : 2.5}"`) + tekst(x(d) + (i ? 0 : 4), y(v) + (b < 620 && i === 2 ? 28 : -18), nl(v, 1), { anker: 'middle', vet: true })).join(''); }
    s += [[-1, 'orkaan'], [36, '36 dagen'], [99, '99 dagen']].map(([d, t], i) => tekst(x(d), h - 14, t, { anker: i === 2 ? 'end' : i ? 'middle' : 'start', maat: 14 })).join('');
    return { h, s };
  });
  const sk = [...document.querySelectorAll('[data-sandy]')];
  sk.forEach((k, i) => k.addEventListener('click', () => { gok = i; sk.forEach(q => q.setAttribute('aria-pressed', q === k)); tekenS();
    $('sandy-tekst').textContent = (i === 0 ? 'Goed gegokt: toen de storm nog moest komen, waren de grappen het grappigst, met een 3,5. Er was toen nog geen schade.' : i === 3 ? 'Bijna: na de ramp klopt 36 dagen, met 3,4. Vlak vóór de orkaan vond men de grappen nog net iets grappiger: 3,5.' : `Je koos het moment met een ${nl(H.SANDY[i][1], 1)}. De hoogste score kwam vlak vóór de orkaan: 3,5.`) + ' Daarna zakte het, veerde na vijf weken op en doofde uit.'; }));

  // de domme grap
  const LAND = { nl: ['Nederland', 'Belg', 'Belgen'], de: ['Duitsland', 'Oost-Fries', 'Oost-Friezen'], en: ['Engeland', 'Ier', 'Ieren'], ie: ['Ierland', 'man uit Kerry', 'mensen uit Kerry'], ca: ['Oost-Canada', 'Newfoundlander', 'Newfoundlanders'], fi: ['Finland', 'Kareliër', 'Kareliërs'], es: ['Spanje', 'man uit Lepe', 'mensen uit Lepe'] };
  const land = keuze('land', () => tekenL());
  const tekenL = zet('landplaat', b => {
    const [l, een, veel] = LAND[land.v], smal = b < 620, cx = smal ? b * 0.36 : 170, cy = smal ? 330 : 168, R = smal ? Math.min(104, b * 0.27) : 122; let s = '';
    s += rond(cx, cy, R, BLAUW) + reeks(9, i => { const a = i * 2.4, q = Math.sqrt(i + 0.6) * R * 0.27; return rond(cx + Math.cos(a) * q, cy + 26 + Math.sin(a) * q * 0.75, 7, '#a9c4ff'); }).join('') + tekst(cx, cy - R * 0.42, l, { anker: 'middle', vet: true, kleur: WIT, maat: 18 });
    const ex = cx + R * 0.98, ey = cy + R * 0.5; s += rond(ex, ey, 30, ROOD, `stroke="${WIT}" stroke-width="4"`) + rond(ex, ey, 7, '#ffd0d5') + tekst(ex + 38, ey + 26, veel, { vet: true, maat: smal && veel.length > 15 ? 13 : 15 });
    const bx = smal ? 14 : cx + R + 66, bb = Math.min(470, b - bx - 14), bl = ballon(bx, smal ? 16 : 34, bb, `Waarom zet een ${een} elke avond een vol en een leeg glas naast het bed? Het volle voor als de dorst komt. Het lege voor als die niet komt.`, smal ? cx : cx + R * 0.6, smal ? cy - R * 0.62 : cy - R * 0.28);
    s += bl.s;
    $('land-tekst').textContent = land.v === 'ie' ? 'In Engeland zijn Ieren de klos. In Ierland zelf schuift de grap een stukje op, naar de mensen uit Kerry.' : `In ${l} gaat de grap over ${veel}. Op die naam na is het grapje in al deze landen woord voor woord hetzelfde.`;
    return { h: smal ? cy + R + 20 : Math.max(306, bl.h + 40), s };
  });

  // de rat in de kooi
  $('rat-na').hidden = true; const rk = [...document.querySelectorAll('[data-rat]')];
  rk.forEach(k => k.addEventListener('click', () => { rk.forEach(q => q.setAttribute('aria-pressed', q === k)); $('rat-na').hidden = false; $('rat-tekst').textContent = k.dataset.rat === 'bloed' ? 'Goed. De groep die het spannendst had gezeten, vond het speelgoedbeest het grappigst.' : k.dataset.rat === 'gelijk' ? 'Nee, het maakte uit. Hoe spannender de opdracht, hoe grappiger het speelgoedbeest.' : 'Andersom. Wie weinig te vrezen had, vond het speelgoedbeest het minst grappig.'; }));
})();
