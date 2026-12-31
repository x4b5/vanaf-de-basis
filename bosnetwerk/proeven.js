/* Stofzaad, het gaas, de 28 proeven en de acht uitspraken. */
(function () {
  'use strict';
  const { $, T, K, nl, pad, vlek, vak, rond, woord, omrand, boom, maat, bij, w, keuzes, korrel, f1 } = window.Teken;

  /* ---- Stofzaad: haal een schakel weg ---- */
  let weg = 'niets';
  const STOF = { niets: 'De den maakt suiker. De ridderzwam, een schimmel op zijn wortels, krijgt daar een deel van. Stofzaad haalt die suiker weer uit de schimmel. Alle drie leven.', blad: 'Zonder naalden komt er geen suiker meer binnen. Eerst krimpt de schimmel, daarna sterft Stofzaad, ook al staat die plant zelf in de volle zon.', schimmel: 'Zonder schimmel krijgt Stofzaad niets, want zijn wortels raken de boom niet. De den overleeft, maar haalt minder voeding uit de bodem.', stof: 'De den en de schimmel gaan gewoon door. Voor zover bekend levert Stofzaad niets terug. Het is dus geen ruil, maar diefstal.' };
  keuzes($('stof-knoppen'), [['niets', 'Alles heel'], ['blad', 'Naalden weg'], ['schimmel', 'Schimmel weg'], ['stof', 'Stofzaad weg']], weg, id => { weg = id; stof(); });
  const plant = (x, y, h, dood) => { const kl = dood ? '#b9a78f' : '#f6e2a4', d = dood ? 26 : 0; return [[-26, .72, -14], [0, 1, 6], [24, .8, 16]].map(([dx, q, z]) => { const t = y - h * q + d, tx = x + dx + z; return pad(`M${x + dx * .5} ${y}Q${x + dx} ${f1(y - h * q * .6)} ${tx} ${f1(t)}q4 -16 16 -4`, 'none', 9, kl) + [.25, .45, .65].map(e => vlek(`M${f1(x + dx * .8)} ${f1(y - h * q * e)}q-12 -4 -14 -16q12 2 14 16Z`, dood ? '#a48f74' : '#e8c878')).join('') + [0, 1, 2].map(k => vlek(`M${f1(tx + 14 - k * 9)} ${f1(t - 2 - k * 2 + (k ? 6 * k : 0))}q-9 14 0 22q9 -8 0 -22Z`, dood ? '#a48f74' : '#ffd98a', `stroke="${dood ? '#8a785f' : '#c79a3a'}" stroke-width="1.5"`)).join(''); }).join(''); };
  function stof() {
    $('stof-tekst').textContent = STOF[weg];
    const svg = $('stof-svg'), b = maat(svg, 430); if (!b) return; const G = 250, smal = b < 560, xb = b * (smal ? .24 : .27), xs = b * (smal ? .78 : .73), y = 345;
    let s = vak(0, 0, b, 430, K.lucht) + vak(0, G, b, 180, K.aarde) + pad(`M0 ${G}H${b}`, 'none', 7, '#8fb35a');
    s += weg === 'blad' ? vlek(`M${xb - 12} ${G}L${xb - 6} 52H${xb + 6}L${xb + 12} ${G}Z`, '#a08873') + pad(`M${xb} 120L${xb - 38} 96M${xb} 90L${xb + 40} 62M${xb} 72L${xb - 26} 54`, 'none', 5, '#a08873') : boom('den', xb, G + 2, 204);
    s += pad(`M${xb} ${G}Q${xb - 8} 300 ${xb} ${y}M${xb} ${G + 6}q-26 20 -40 60M${xb} ${G + 6}q22 26 34 70`, 'none', 7, K.wortel);
    const P = `M${f1(xb)} ${y}C${f1(xb + (xs - xb) * .3)} ${y + 50} ${f1(xb + (xs - xb) * .7)} ${y + 46} ${f1(xs)} ${y - 20}`, dun = weg === 'blad';
    if (weg !== 'schimmel') { s += pad(P, 'none', dun ? 3 : 8, K.schimmelL) + pad(P, 'none', dun ? 1.5 : 3.5, K.schimmel, dun ? 'stroke-dasharray="6 8"' : ''); for (let k = 0; k < (dun ? 4 : 10); k++) { const a = k * .63; s += pad(`M${f1(xb)} ${y}q${f1(Math.cos(a) * 20)} ${f1(Math.sin(a) * 22)} ${f1(Math.cos(a + .4) * 42)} ${f1(Math.sin(a + .4) * 42)}`, 'none', 1.8, K.schimmel); } if (!dun) s += korrel(P, K.suiker, 3) + korrel(P, K.suiker, 3, 1) + korrel(P, K.suiker, 3, 2); }
    if (weg !== 'blad') s += korrel(`M${xb} 90L${xb} ${y}`, K.suiker, 3.4) + korrel(`M${xb} 90L${xb} ${y}`, K.suiker, 3.4, 1.7);
    if (weg !== 'stof') { const dood = weg === 'blad' || weg === 'schimmel'; s += plant(xs, G + 2, 130, dood) + pad(`M${xs} ${G}q-6 40 0 75M${xs} ${G + 30}q14 20 20 44M${xs} ${G + 30}q-16 18 -22 36`, 'none', 5, dood ? '#a48f74' : '#e8c878') + woord(xs, 92, dood ? 'Stofzaad sterft' : 'Stofzaad', 16, `text-anchor="middle" class="vet" ${omrand}`); }
    s += woord(xb, 24, 'grove den', 16, `text-anchor="middle" class="vet" ${omrand}`) + (weg === 'schimmel' ? '' : woord((xb + xs) / 2, 412, 'ridderzwam', 16, 'text-anchor="middle" class="vet"'));
    svg.innerHTML = s;
  }
  bij(stof);

  /* ---- Het gaas ---- */
  const POT = { geen: ['Geen gaas', ['wortel', 'draad', 'water', 'lucht']], grof: ['Gaas, gaatjes van 35 duizendste mm', ['draad', 'water', 'lucht']], fijn: ['Gaas, gaatjes van 0,5 duizendste mm', ['water', 'lucht']], plaat: ['Dichte plaat', ['lucht']] };
  const WEG = { wortel: ['wortels die elkaar raken', K.wortel], draad: ['schimmeldraden', K.schimmel], water: ['bodemwater', K.voeding], lucht: ['lucht', '#8aa0b4'] };
  const kies = ['geen', 'grof'];
  $('gaas-a').innerHTML = $('gaas-b').innerHTML = Object.entries(POT).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('');
  $('gaas-a').value = kies[0]; $('gaas-b').value = kies[1];
  ['a', 'b'].forEach((q, i) => $('gaas-' + q).addEventListener('change', e => { kies[i] = e.target.value; gaas(); }));
  function pot(x, b, soort) {
    const open = POT[soort][1], G = 118, c = x + b / 2, xl = x + b * .24, xr = x + b * .76, H = 176;
    let s = vak(x + 6, G, b - 12, H, K.aarde, 2.5, 8) + boom('berk', xl, G + 2, 100) + boom('zaailing', xr, G + 2, 58);
    s += pad(`M${xl} ${G}q-4 30 0 52M${xl} ${G + 8}q${b * (open.includes('wortel') ? .3 : .17)} 14 ${b * (open.includes('wortel') ? .34 : .19)} 34`, 'none', 5, K.wortel) + pad(`M${xr} ${G}q4 26 0 50M${xr} ${G + 8}q${-b * (open.includes('wortel') ? .2 : .12)} 14 ${-b * (open.includes('wortel') ? .24 : .15)} 34`, 'none', 4, K.wortel);
    if (soort === 'plaat') s += vak(c - 5, G - 10, 10, H + 10, '#5d6470', 0, 2); else if (soort !== 'geen') s += pad(`M${c} ${G - 8}V${G + H}`, 'none', soort === 'grof' ? 5 : 6, '#5d6470', `stroke-dasharray="${soort === 'grof' ? '9 9' : '2 6'}"`);
    const lijn = (k, y, bocht, dik) => { const p = `M${f1(xl)} ${y}Q${f1(c)} ${y + bocht} ${f1(xr)} ${y}`, ok = open.includes(k); return ok ? pad(p, 'none', dik, WEG[k][1], k === 'water' ? 'stroke-dasharray="2 9"' : k === 'lucht' ? 'stroke-dasharray="8 8"' : '') + korrel(p, K.suiker, 3.2, dik) : pad(`M${f1(xl)} ${y}Q${f1((xl + c) / 2)} ${y + bocht * .5} ${f1(c - 9)} ${y + bocht * .5}`, 'none', dik, WEG[k][1], 'opacity=".35"') + woord(c - 18, y + bocht * .5 + 5, '×', 20, `text-anchor="middle" class="vet" fill="${K.slecht}"`); };
    return s + lijn('lucht', 74, -44, 3) + lijn('draad', G + 74, 26, 4) + lijn('water', G + 122, 30, 5);
  }
  function gaas() {
    const [a, c] = kies, A = POT[a][1], C = POT[c][1], v = A.filter(x => !C.includes(x)).concat(C.filter(x => !A.includes(x)));
    $('gaas-tekst').innerHTML = !v.length ? 'Twee keer dezelfde pot. Een verschil kan dan alleen toeval zijn.' : v.length === 1 && v[0] === 'draad' ? '<b>Dit is de goede vergelijking.</b> Het enige verschil tussen deze potten zijn de schimmeldraden. Komt er bij het grove gaas meer gemerkte koolstof in de zaailing dan bij het fijne, dan is dat extra deel door de draden gegaan.' : `Het verschil kan komen door ${v.map(x => WEG[x][0]).join(', of door ').replace(/, of door (?=.*, of door )/g, ', door ')}. ` + (v.includes('draad') ? 'Je weet dus nog niet of het de draden waren.' : 'Over de schimmeldraden zegt dit niets.');
    const svg = $('gaas-svg'), b = maat(svg, b => b < 560 ? 622 : 306); if (!b) return; const smal = b < 560, bb = smal ? b : b / 2;
    svg.innerHTML = vak(0, 0, b, 640, '#fff') + pot(0, bb, a) + `<g transform="translate(${smal ? 0 : bb} ${smal ? 316 : 0})">${pot(0, bb, c)}</g>`;
  }
  bij(gaas);

  /* ---- 28 proeven: gok eerst ---- */
  let open28 = false;
  function proeven28() {
    const g = w('gok'); $('o-gok').textContent = nl(g) + ' van de 28';
    const svg = $('gok-svg'), b = maat(svg, b => b < 560 ? 4 * b / 7 : 2 * b / 14); if (!b) return; const n = b < 560 ? 7 : 14, m = b / n;
    svg.innerHTML = Array.from({ length: 28 }, (_, i) => { const x = (i % n + .5) * m, y = (Math.floor(i / n) + .5) * m, ja = open28 ? i < 5 : i < g; return vak(x - m * .42, y - m * .42, m * .84, m * .84, ja ? (open28 ? '#cfeacb' : '#fff2c4') : '#fff', open28 && i < 5 ? 2.5 : 1.2, 8, open28 && i < 5 ? K.goed : '#b9c4bb') + `<g opacity="${ja ? 1 : .32}">${boom('zaailing', x, y + m * .36, m * (ja ? .72 : .5))}</g>`; }).join('');
    $('gok-tekst').innerHTML = open28 ? `<b>Vijf van de 28, ofwel 18 procent.</b> ${g > 7 ? 'Jij schatte hoger, en dat is niet vreemd na alle boeken en films over sprekende bomen.' : g < 4 ? 'Jij schatte nog lager.' : 'Jij zat er dichtbij.'} Alleen in die vijf groeiden zaailingen met het netwerk duidelijk beter, ook al namen de wortels van de grote boom daar water en voeding weg. Meestal maakte het geen verschil.` : 'Zet de schuif op jouw schatting.';
  }
  $('gok').addEventListener('input', () => { open28 = false; proeven28(); }); $('gok-open').addEventListener('click', () => { open28 = true; proeven28(); }); bij(proeven28);

  /* ---- Gemeten of verhaal ---- */
  const KEUS = ['Gemeten', 'Nog onzeker', 'Niet aangetoond in een bos'];
  const ZIN = [
    ['Bomen betalen schimmels met suiker en krijgen er voeding voor.', 0, 'Dit staat vast en is in talloze proeven met gemerkte koolstof en stikstof gevolgd.'],
    ['Eén schimmel kan met meerdere bomen tegelijk verbonden zijn.', 0, 'DNA laat dezelfde schimmel aan verschillende bomen zien. Maar zulke kaarten bestaan voor maar twee boomsoorten, van de naar schatting 73.300 op aarde.'],
    ['Koolstof uit de ene boom duikt op in een andere.', 0, 'Gemeten in het veld, onder andere in Canada en Zwitserland. De route is een aparte vraag.'],
    ['Die koolstof reist vooral door schimmeldraden.', 1, 'In veel veldproeven kan zij ook door bodemwater, wortels of lucht zijn gegaan. Critici en voorstanders wegen hetzelfde bewijs anders.'],
    ['Zaailingen groeien beter als ze op het netwerk zitten.', 1, 'Soms wel, soms niet, en meestal maakt het geen verschil.'],
    ['Een moederboom herkent haar eigen zaailingen en geeft die extra.', 2, 'Er is een proef in potten. Daarin ging de koolstof door het bodemwater, niet door een netwerk.'],
    ['Een aangevreten boom waarschuwt zijn buren door het netwerk.', 2, 'In potten met jonge bomen gemeten, en bij tuinbonen met bladluizen. In een echt bos heeft nog niemand het laten zien.'],
    ['Een plant zonder bladgroen leeft van bomen, via een schimmel.', 0, 'Dat is Stofzaad. Hier kan de suiker nergens anders vandaan komen.']];
  const ant = {};
  $('zinnen').innerHTML = ZIN.map(([z], i) => `<div class="zin" data-z="${i}"><p>${z}</p><div class="keuzerij">${KEUS.map((k, j) => `<button type="button" data-k="${j}" aria-pressed="false">${k}</button>`).join('')}</div><p class="uitleg" aria-live="polite"></p></div>`).join('');
  $('zinnen').addEventListener('click', e => {
    const k = e.target.closest('[data-k]'); if (!k) return; const d = k.closest('.zin'), i = d.dataset.z, [, goed, uit] = ZIN[i], j = Number(k.dataset.k); ant[i] = j === goed;
    d.querySelectorAll('button').forEach(q => q.setAttribute('aria-pressed', q === k)); d.dataset.uit = j === goed ? 'goed' : 'anders';
    d.querySelector('.uitleg').innerHTML = `<b>${j === goed ? 'Klopt.' : KEUS[goed] + '.'}</b> ${uit}`;
    const n = Object.keys(ant).length, g = Object.values(ant).filter(Boolean).length; $('zin-stand').textContent = `${g} van de ${n} goed` + (n < 8 ? `, nog ${8 - n} te gaan.` : '.');
  });
})();
