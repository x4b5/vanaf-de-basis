/* Het veen dat zakt, en de polder die zonder gemaal volloopt. */
(function () {
  'use strict';
  const { $, nl, m, K, nap, huis, pad, vlek, vak, woord, omrand, maat, bij, op, w, keuzes, f1 } = window.Teken, W = window.Water;

  /* ---- Veen in doorsnede: links de boezem achter een kade, midden het land met een sloot, rechts een huis op palen ---- */
  let volgt = true;
  function veen() {
    const sloot = w('sloot') / 100, jaar = w('jaren'), rij = W.veen(sloot, volgt, 200), [, land, peil] = rij[jaar], svg = $('veen-svg'), b = maat(svg, b => b < 560 ? 340 : 400), h = b < 560 ? 340 : 400;
    $('o-sloot').textContent = nl(sloot * 100) + ' cm'; $('o-jaren').textContent = 'na ' + jaar + ' jaar';
    const nat = land - peil;
    $('veen-getal').textContent = nl((-1.5 - land) * 100) + ' cm gezakt';
    $('veen-tekst').textContent = !jaar ? 'Dit is het begin: een weiland op 1,50 meter onder NAP. Schuif de jaren vooruit.' : volgt
      ? `Het maaiveld ligt nu op ${m(land)}. De sloot is steeds mee verlaagd, dus het land bleef even droog als in het begin. Daardoor ging het zakken ook even hard door: ${nl(W.daling(sloot), 0)} millimeter per jaar.`
      : nat < .005 ? `Het maaiveld ligt nu op ${m(land)}, even hoog als het water in de sloot. Het land is te nat om op te boeren, en het zakken is in dit model gestopt.`
      : `Het maaiveld ligt nu op ${m(land)}. De sloot bleef staan, dus het land zakt naar het water toe. Het is nog maar ${nl(nat * 100)} centimeter boven de sloot en wordt steeds natter. Het zakken gaat daarom langzamer: nu ${nl(W.daling(nat), 0)} millimeter per jaar.`;
    if (!b) return;
    const Y = v => 40 + (0.6 - v) * (h - 40) / 7.8, x1 = b * .2, x2 = b * .3, s1 = b * .52, s2 = b * .6, hx = b * .82, onder = -6.5;
    let s = vak(0, 0, b, h, K.lucht) + vak(0, Y(onder), b, h, K.zand) + woord(b / 2, h - 9, 'zand', 14, 'text-anchor="middle"');
    // boezem met kade
    s += vlek(`M0 ${f1(Y(-.4))}H${f1(x1 + 16)}V${f1(Y(-3))}H0Z`, K.water) + vlek(`M0 ${f1(Y(-2.4))}H${f1(x1 * .7)}L${f1(x1)} ${f1(Y(-1.4))}L${f1(x1 + 14)} ${f1(Y(.15))}H${f1(x2 - 14)}L${f1(x2)} ${f1(Y(land))}H${f1(s1 - 12)}L${f1(s1)} ${f1(Y(peil - .55))}H${f1(s2)}L${f1(s2 + 12)} ${f1(Y(land))}H${b}V${f1(Y(onder))}H0Z`, K.veen);
    s += vlek(`M${f1(s1 - 12 + 12 * (land - peil) / (land - peil + .55))} ${f1(Y(peil))}H${f1(s2 + 12 - 12 * (land - peil) / (land - peil + .55))}L${f1(s2)} ${f1(Y(peil - .55))}H${f1(s1)}Z`, K.water);
    const gras = 'stroke-width="6"'; s += pad(`M${f1(x1 + 14)} ${f1(Y(.15))}H${f1(x2 - 14)}L${f1(x2)} ${f1(Y(land))}H${f1(s1 - 13)}M${f1(s2 + 13)} ${f1(Y(land))}H${b}`, 'none', 6, K.gras, gras);
    // oud maaiveld en huis op palen: het huis blijft, het land zakt
    if (jaar) s += pad(`M${f1(x2 + 6)} ${f1(Y(-1.5))}H${b}`, 'none', 2, K.mis, 'stroke-dasharray="7 6"') + woord(x2 + 12, Y(-1.5) - 9, 'zo hoog lag het', 14, 'class="rood vet" ' + omrand);
    for (const p of [-15, 0, 15]) s += vak(hx + p - 2, Y(-1.5), 4, Y(onder) - Y(-1.5) + 14, '#d9b27c', 1);
    s += vak(hx - 22, Y(-1.5) - 1, 44, 7, K.steen, 1.4) + huis(hx, Y(-1.5), b < 560 ? 1 : 1.35);
    s += pad(`M0 ${f1(Y(0))}H${b}`, 'none', 1.5, '#0a1f3a', 'stroke-dasharray="2 6"') + nap(6, Y, -6, .5, b < 560 ? 2 : 1);
    s += woord(x1 * .52 + 20, Y(-1.1), 'boezem', 14, 'class="wit vet" text-anchor="middle"') + woord((s1 + s2) / 2, Y(peil - .55) + 20, 'sloot', 14, 'class="wit vet" text-anchor="middle"') + woord(b * .42, Y(-5.2), 'veen', 15, 'class="wit vet" text-anchor="middle"');
    svg.innerHTML = s;
  }
  keuzes($('peilkeuze'), [{ id: 'volgt', naam: 'Sloot steeds verlagen' }, { id: 'vast', naam: 'Slootpeil laten staan' }], 'volgt', id => { volgt = id === 'volgt'; veen(); });
  op(['sloot', 'jaren'], veen);

  /* ---- Molengang en gemaal ---- */
  const DAGEN = [0, 1, 2, 3, 5, 7, 10, 14, 20, 30, 45, 60, 90, 120, 180, 270, 365, 545, 730, 1095, 1460];
  function molen(x, y, k) { return pad(`M${f1(x - 13 * k)} ${f1(y)}L${f1(x - 8 * k)} ${f1(y - 34 * k)}H${f1(x + 8 * k)}L${f1(x + 13 * k)} ${f1(y)}Z`, '#8a5a34', 1.6) + pad(`M${f1(x - 9 * k)} ${f1(y - 34 * k)}Q${f1(x)} ${f1(y - 46 * k)} ${f1(x + 9 * k)} ${f1(y - 34 * k)}Z`, '#d9b27c', 1.6) + pad(`M${f1(x - 19 * k)} ${f1(y - 57 * k)}L${f1(x + 19 * k)} ${f1(y - 19 * k)}M${f1(x + 19 * k)} ${f1(y - 57 * k)}L${f1(x - 19 * k)} ${f1(y - 19 * k)}`, 'none', 3.2 * k, '#0a1f3a'); }
  function polder() {
    const diep = w('diepte') / 10, dag = DAGEN[w('uit')], nat = 3, n = Math.ceil(diep / 1.5 - .001), v = W.polder(dag, nat), svg = $('polder-svg'), h = innerWidth < 700 ? 330 : 390, b = maat(svg, h);
    $('o-diepte').textContent = nl(diep, 1) + ' m onder NAP'; $('o-uit').textContent = !dag ? 'draait' : dag < 60 ? dag + (dag === 1 ? ' dag uit' : ' dagen uit') : dag < 365 ? nl(dag / 30) + ' maanden uit' : nl(dag / 365, 1).replace(',0', '') + ' jaar uit';
    const stand = Math.min(v, diep - .3);
    $('polder-getal').textContent = !dag ? 'droog' : v < 0 ? `sloot +${nl(dag * nat / .06 / 10)} cm` : stand < .005 ? 'land drassig' : nl(stand * 100) + ' cm water';
    $('polder-tekst').textContent = !dag ? `Water ${nl(diep, 1)} meter omhoog brengen kostte in de zeventiende eeuw ${n} ${n === 1 ? 'molen' : 'molens'} achter elkaar, want één molen tilde het hooguit ongeveer anderhalve meter op. Een elektrisch gemaal doet het in één keer.`
      : v < 0 ? 'Regen en kwel, grondwater dat omhoog komt, lopen naar de sloten en blijven daar. Het gras staat nog droog, maar de ruimte raakt op.'
      : v < .05 ? 'De sloten zijn vol. Vanaf nu komt elke bui op het land te staan.' : v < 1 ? 'Het land staat blank. Het water stijgt nu veel langzamer dan eerst in de sloten, omdat het zich over de hele polder verdeelt.' : v < diep - .3 ? 'De polder is een ondiep meer geworden. Er is geen dijk gebroken: dit is alleen regen en kwel.' : 'Het meer is terug. Zo lag het erbij voordat de molens kwamen.';
    if (!b) return;
    const lo = -diep - 2.2, Y = y => 74 + (0.4 - y) * (h - 78) / (0.4 - lo), rx = b * .24, px = Math.min(b * .62, rx + 30 + n * (b < 560 ? 44 : 84)), L = Y(-diep), sx = px + (b - px) * .42;
    let s = vak(0, 0, b, h, K.lucht) + vlek(`M0 ${f1(Y(-.4))}H${f1(rx)}V${h}H0Z`, K.water);
    // bodem: ringvaart, ringdijk, trapsgewijs langs de molens omlaag
    let d = `M0 ${f1(Y(-2))}H${f1(rx * .55)}L${f1(rx * .8)} ${f1(Y(.4))}H${f1(rx + 14)}`; const stapx = (px - rx - 14) / n;
    for (let i = 1; i <= n; i++) { const y = Y(-diep * i / n); d += `L${f1(rx + 14 + stapx * i - 6)} ${f1(Y(-diep * (i - 1) / n + (i === 1 ? .4 : 0)))}L${f1(rx + 14 + stapx * i)} ${f1(y)}`; }
    d += `H${f1(sx - 10)}L${f1(sx)} ${f1(Y(-diep - 1.5))}H${f1(sx + 26)}L${f1(sx + 36)} ${f1(L)}H${b}V${h}H0Z`;
    const wy = v < 0 ? Y(-diep + v) : Y(-diep + stand);
    const water = v < 0 ? vlek(`M${f1(sx - 10 * Math.min(1, (1.5 + v) / 1.5))} ${f1(wy)}H${f1(sx + 26 + 10 * Math.min(1, (1.5 + v) / 1.5))}V${f1(Y(-diep - 1.5))}H${f1(sx)}Z`, K.water) : vak(rx, wy, b - rx, h - wy, K.water, 0, 0);
    s += water; if (v >= 0) s += huis(b * .93 - 8, L, b < 560 ? .9 : 1.3);
    s += vlek(d, K.klei) + pad(d.slice(d.indexOf('L' + f1(rx * .8))).replace(/^L/, 'M').replace(/V.*$/, '').replace(new RegExp(`L${f1(sx)}.*?H${f1(sx + 26)}`), `M${f1(sx + 26)} ${f1(Y(-diep - 1.5))}`), 'none', 5, K.gras);
    if (v < 0) s += huis(b * .93 - 8, L, b < 560 ? .9 : 1.3) + vlek(`M${f1(sx)} ${f1(Y(-diep - 1.5))}V${f1(wy)}H${f1(sx + 26)}V${f1(Y(-diep - 1.5))}Z`, K.water);
    else s += vak(0, 0, 0, 0, 'none') + `<path d="M${f1(px)} ${f1(wy)}H${b}V${f1(L)}H${f1(px)}Z" fill="${K.water}" opacity=".6"/>` + vak(sx, L, 26, Y(-diep - 1.5) - L, K.water);
    for (let i = 0; i < n; i++) s += molen(rx + 14 + stapx * (i + .5) - 4, Y(-diep * i / n + (i ? 0 : .4)), b < 560 ? .78 : 1.15);
    s += pad(`M0 ${f1(Y(0))}H${b}`, 'none', 1.5, '#0a1f3a', 'stroke-dasharray="2 6"') + nap(6, Y, lo + .3, .3, b < 560 ? 2 : 1);
    s += woord(rx * .5 + 14, Y(-1.2), 'ringvaart', 14, 'class="wit vet" text-anchor="middle"') + woord(px + 14, h - 12, v < 0 ? 'poldersloot' : 'polder', 14, 'class="vet"');
    svg.innerHTML = s;
  }
  op(['diepte', 'uit'], polder);
})();
