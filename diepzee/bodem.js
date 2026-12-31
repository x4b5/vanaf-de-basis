/* Op de bodem: de hete bron, het kookpunt, de kokerworm, de walvis en de knollen. */
(function () {
  'use strict';
  const { $, K, nl, meter, water, vak, rond, ei, pad, woord, zet, ruis, maat, bij, op, w, keuzes, plaat, bordje, reeks, f1 } = window.Teken, M = window.Model, { dier } = window.Dieren;
  const wit = 'class="wit"', midden = 'text-anchor="middle"';
  // plaatst de labels: [cijfer, x, y, doel x, doel y, links]
  const labels = (rij, namen, aan, schaal, smal) => rij.map(([n, x, y, u, v, links]) => bordje({ x, y, n, naam: smal ? '' : namen[n - 1][0], naar: [u, v], maat: Math.max(16, 15 / schaal), aan: n === aan, links })).join('');

  const BRON = [
    ['Koud zeewater', 'Het zakt langs scheuren kilometers de bodem in. Het is hier 2 graden.'],
    ['Magma', 'Op deze plek schuiven twee platen van de aardkorst uit elkaar. Daaronder zit gesmolten gesteente van ongeveer 1.200 graden.'],
    ['Heet water', 'Het gesteente verhit het water tot 350 à 400 graden. Zo heet water lost metalen en zwavel op uit de rots, wordt lichter en schiet omhoog.'],
    ['Schoorsteen', 'Komt het hete water in zee, dan koelt het in een tel af. De opgeloste stoffen worden vast en bouwen een pijp, soms tientallen meters hoog.'],
    ['Zwarte rook', 'Het is geen rook, maar een wolk van fijne metaalsulfiden: verbindingen van zwavel met ijzer, koper en zink.'],
    ['Kokerwormen', 'Ze staan waar heet en koud water mengen, bij hooguit enkele tientallen graden. Daar krijgen hun bacteriën zowel zwavelwaterstof als zuurstof.'],
  ];
  plaat('br-svg', 'br-lijst', 'br-tekst', BRON, (svg, aan) => {
    const smal = svg.clientWidth < 640, B = smal ? 520 : 1100, H = smal ? 600 : 560, W = svg.clientWidth; if (!W) return; svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.style.height = f1(W * H / B) + 'px';
    const c = B * (smal ? .5 : .46), g = 330; let s = reeks(12, i => vak(0, i * 30, B, 30.6, water(900 + i * 150)));
    s += pad(`M0 ${g + 12}Q${B * .2} ${g - 16} ${c - 90} ${g}Q${c} ${g - 34} ${c + 90} ${g}Q${B * .8} ${g + 18} ${B} ${g - 4}V${H}H0Z`, '#8d7f78') + pad(`M0 ${g + 90}Q${c} ${g + 60} ${B} ${g + 84}V${H}H0Z`, '#75675f');
    s += pad(`M${c - 230} ${H}Q${c - 170} ${H - 78} ${c} ${H - 84}Q${c + 170} ${H - 78} ${c + 230} ${H}Z`, '#ff7a2e') + pad(`M${c - 150} ${H}Q${c - 90} ${H - 48} ${c} ${H - 52}Q${c + 90} ${H - 48} ${c + 150} ${H}Z`, '#ffd23f');
    const koud = [-1, 1].map(z => `M${c + z * (smal ? 215 : 330)} ${g - 8}q${-z * 16} 60 ${z * 8} 96q${-z * 10} 50 ${-z * 84} 70`);
    s += koud.map(d => pad(d, 'none', 13, '#4db4ee')).join('') + koud.map((d, i) => { const z = i ? 1 : -1, x = c + z * (smal ? 215 : 330) - z * 76, y = g + 158; return pad(`M${x - z * 22} ${y + 8}l${z * 20} -20l${z * 6} 28Z`, '#4db4ee'); }).join('');
    s += pad(`M${c - 60} ${H - 92}Q${c - 44} ${g + 80} ${c - 4} ${g + 40}V${g - 120}M${c + 60} ${H - 92}Q${c + 44} ${g + 80} ${c + 4} ${g + 40}`, 'none', 14, '#ee4b3a');
    s += pad(`M${c - 58} ${g - 14}L${c - 34} ${g - 60}L${c - 38} ${g - 92}L${c - 20} ${g - 140}H${c + 20}L${c + 32} ${g - 96}L${c + 30} ${g - 58}L${c + 56} ${g - 14}Z`, '#5b5058') + pad(`M${c - 9} ${g + 44}V${g - 140}H${c + 9}V${g + 44}Z`, '#ee4b3a') + pad(`M${c + 20} ${g - 140}L${c + 32} ${g - 96}L${c + 30} ${g - 58}L${c + 56} ${g - 14}H${c + 30}L${c + 14} ${g - 60}Z`, '#443b43');
    s += [[0, 0, 22], [-14, -34, 32], [20, -58, 38], [-10, -96, 44], [34, -122, 46], [-24, -150, 50], [40, -178, 52]].map(([x, y, r]) => rond(c + x, g - 158 + y, r, '#1c1a26', 'opacity=".88"')).join('') + rond(c + 14, g - 190, 14, '#3a3644') + rond(c + 4, g - 250, 18, '#3a3644');
    s += zet(c - (smal ? 142 : 190), g - 74, .92, dier('kokerwormen')) + zet(c + (smal ? 140 : 180), g - 20, .5, dier('garnaal')) + (smal ? '' : zet(c + 330, g - 60, .8, dier('duikboot')));
    s += labels(smal ? [[1, 30, 300, 66, g + 20], [2, 440, 560, c + 120, H - 34], [3, 400, 470, c + 52, H - 130], [4, 410, 190, c + 26, g - 90], [5, 120, 70, c - 30, 74], [6, 60, 190, c - 160, g - 120]] :
      [[1, 52, 412, c - 330, g + 40], [2, c + 300, H - 40, c + 150, H - 26], [3, c + 170, g + 90, c + 46, g + 104], [4, c + 130, g - 130, c + 26, g - 92], [5, c + 140, 60, c + 52, 60], [6, 60, 150, c - 230, g - 130]], BRON, aan, W / B, smal);
    svg.innerHTML = s;
  });

  /* kookpunt op diepte */
  function kook() {
    const d = w('kk-diep'), t = w('kk-temp'), k = M.kookpunt(M.totaal(d)), W = maat($('kk-svg'), 300); $('o-kk-diep').textContent = meter(d); $('o-kk-temp').textContent = nl(t) + ' °C';
    if (W) {
      const H = 300, l = 62, y = q => 14 + q / 3000 * (H - 58), x = q => l + (q - 50) / 400 * (W - l - 16); let s = vak(l, 14, W - l - 16, H - 58, '#cfeaf7'), pd = `M${x(450)} 14`, P = '';
      for (let q = 0; q <= 2200; q += 20) { const a = M.kookpunt(M.totaal(q)); if (a > 1e3) break; P += `L${f1(x(a))} ${f1(y(q))}`; pd = `${f1(x(a))} ${f1(y(q))}`; }
      const eind = pd.split(' ')[1]; s += pad(`M${x(450)} 14${P}L${x(450)} ${eind}Z`, '#ffb3a0') + pad('M' + P.slice(1), 'none', 3, K.roodDof);
      s += woord(x(395), y(420), 'stoom', 17, `class="vet" ${midden}`) + woord(x(140), y(2100), 'vloeibaar', 17, `class="vet" ${midden}`);
      [0, 1000, 2000, 3000].forEach(q => { s += woord(l - 8, y(q) + 5, nl(q), 14.5, 'text-anchor="end"'); }); [100, 200, 300, 400].forEach(q => { s += woord(x(q), H - 24, q + '°', 14.5, midden); }); s += woord(l, H - 4, 'onder: temperatuur, links: diepte in meter', 14.5);
      s += rond(x(t), y(d), 11, K.lamp, `stroke="${K.inkt}" stroke-width="3"`); $('kk-svg').innerHTML = s;
    }
    $('kk-tekst').textContent = k === Infinity ? 'Op deze diepte bestaat koken niet meer. Verhit je het water, dan wordt het geleidelijk iets tussen vloeistof en gas in. Belletjes ontstaan er niet.' : t > k ? `Stoom. Op ${meter(d)} kookt water bij ${nl(k)} graden, en dit water is heter. Zak verder, dan knijpt de druk de belletjes dicht.` : `Vloeibaar. Op ${meter(d)} kookt water pas bij ${nl(k)} graden.`;
  }
  op(['kk-diep', 'kk-temp'], kook);

  const WORM = [
    ['Pluim', 'De rode kieuw haalt zuurstof, koolstofdioxide en zwavelwaterstof uit het water. Rood is hij door hemoglobine, dezelfde soort stof als in ons bloed.'],
    ['Bloedvaten', 'Het bloed vervoert zuurstof en zwavelwaterstof tegelijk, op aparte plekken aan het hemoglobine. Voor ons is zwavelwaterstof giftig: het legt de ademhaling van de cellen stil.'],
    ['Kamer vol bacteriën', 'Hier leven miljarden bacteriën in de cellen van de worm. Ze verbranden zwavelwaterstof en maken met die energie suikers uit koolstofdioxide. Daar leeft de worm van.'],
    ['Koker', 'Een stevige buis van chitine, de stof waar ook de schaal van een krab uit bestaat. Hij wordt tot ongeveer twee meter lang. Bij gevaar schiet de pluim naar binnen.'],
  ];
  plaat('wo-svg', 'wo-lijst', 'wo-tekst', WORM, (svg, aan) => {
    const W = svg.clientWidth; if (!W) return; const B = 440, H = 520; svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.style.height = f1(W * H / B) + 'px'; const c = 200;
    let s = vak(0, 0, B, H, water(900)) + pad(`M0 ${H - 34}Q${c} ${H - 70} ${B} ${H - 30}V${H}H0Z`, '#8d7f78');
    s += pad(`M${c - 48} 200Q${c - 56} 340 ${c - 40} ${H - 40}H${c + 40}Q${c + 56} 340 ${c + 48} 200Z`, '#f4f1e6') + pad(`M${c - 34} 196Q${c - 42} 340 ${c - 28} ${H - 48}H${c + 28}Q${c + 42} 340 ${c + 34} 196Z`, '#f0a9a0');
    s += pad(`M${c} 190C${c - 76} 150 ${c - 60} 60 ${c} 20C${c + 60} 60 ${c + 76} 150 ${c} 190Z`, K.rood) + reeks(8, i => pad(`M${c} ${64 + i * 14}l${-34 + i * .8} -18M${c} ${64 + i * 14}l${34 - i * .8} -18`, 'none', 3, '#ff9d90'));
    s += vak(c - 25, 262, 50, 190, '#7d5a2c', 22) + reeks(70, i => rond(c - 17 + ruis(i) * 34, 274 + ruis(i + 90) * 166, 3.2, i % 3 ? '#ffd76a' : '#fff2b8'));
    s += pad(`M${c - 9} 60V452`, 'none', 5, '#b5162a') + pad(`M${c + 9} 60V452`, 'none', 5, '#e8455a');
    s += [[1, 330, 70, c + 46, 100], [2, 330, 226, c + 10, 226], [3, 330, 340, c + 20, 340], [4, 330, 430, c + 44, 430]].map(([n, x, y, u, v]) => bordje({ x, y, n, naar: [u, v], maat: Math.max(17, 15 * B / W), aan: n === aan })).join('');
    svg.innerHTML = s;
  });

  /* walvis: tijd loopt niet gelijkmatig, want de eerste maanden gebeurt het meest */
  const JAAR = [[0, 0], [20, .5], [40, 2], [60, 6], [100, 80]];
  function walvis() {
    const j = M.lijn(JAAR, w('wv-tijd')), W = maat($('wv-svg'), b => b < 640 ? 280 : 400); $('o-wv-tijd').textContent = j < .04 ? 'dag 1' : j < 2 ? (Math.round(j * 12) <= 1 ? '1 maand' : nl(Math.round(j * 12)) + ' maanden') : nl(Math.round(j)) + ' jaar';
    if (W) {
      const H = W < 640 ? 280 : 400, z = Math.min(1.35, W / 760), vlees = Math.max(0, 1 - j / 1.2), mat = Math.max(0, Math.min(1, (j - .8) / 3)) * Math.max(0, Math.min(1, (74 - j) / 30)), kaal = Math.max(0, Math.min(1, (j - 50) / 30)), g = H - 74;
      let s = reeks(20, i => vak(0, i * 20, W, 20.6, water(1200 + i * 60))) + ei(W / 2, H * .55, W * .5, H * .5, K.lamp, 'opacity=".1"') + pad(`M0 ${g}Q${W * .3} ${g - 14} ${W * .6} ${g + 4}T${W} ${g - 6}V${H}H0Z`, K.bodem);
      let d = ei(0, 40, 300 * Math.min(1, .5 + j / 6), 34, '#4e453f', `opacity="${f1((j < .05 ? 0 : Math.max(.12, mat)) * 6) / 10}"`);
      // skelet: schedel links, wervels en ribben
      const bot = `rgb(${[244, 239, 222].map((v, i) => Math.round(v - kaal * [70, 72, 66][i])).join(',')})`;
      d += pad('M-330 30Q-300 -14 -210 -34L-176 -40Q-160 -10 -176 22Q-250 30 -330 30Z', bot) + pad('M-330 38Q-250 44 -172 30', 'none', 9, bot) + reeks(22, i => vak(-164 + i * 21, -32 + i * 1.6, 16, 20 - i * .55, bot, 5)) + reeks(11, i => pad(`M${-148 + i * 21} -14q${-22 + i} 30 ${-6 + i * 2} ${56 - i * 2.4}`, 'none', 7, bot));
      if (mat > 0) d += reeks(120, i => rond(-310 + ruis(i) * 590, -26 + ruis(i + 300) * 60, 4 + i % 3 * 2, i % 2 ? '#fff' : '#ffe9a0', `opacity="${f1(mat * 8) / 10}"`)) + reeks(34, i => pad(`M${-290 + i * 16} ${-24 + (i * 13 % 26)}l${i % 2 ? 4 : -4} -13`, 'none', 4, K.rood, `opacity="${f1(Math.max(0, Math.min(1, (j - .6) / 1.5)) * Math.max(0, Math.min(1, (30 - j) / 14)) * 10) / 10}"`));
      if (vlees > 0) d += `<g opacity="${f1(Math.min(1, vlees * 1.5) * 10) / 10}">` + pad(`M-346 26Q-330 -40 -190 -${50 + 34 * vlees}Q0 -${60 + 42 * vlees} 170 -34L300 -8L352 -34Q340 0 356 26L296 12Q140 42 -120 46Q-300 50 -346 26Z`, '#5f7089') + pad('M-344 30Q-240 20 -120 28Q60 34 200 20Q100 42 -120 46Q-300 50 -344 30Z', '#93a5ba') + reeks(6, i => pad(`M${-320 + i * 10} ${30 + i * 2.4}Q-230 ${26 + i * 3} -150 ${30 + i * 2.6}`, 'none', 1.5, '#6d8098')) + '</g>';
      if (kaal > 0) d += reeks(9, i => pad(`M${-240 + i * 60} ${-30 + i * 3}v-34m0 14l-9 -14m9 6l9 -14`, 'none', 4, '#f29ac4', `opacity="${f1(kaal * 10) / 10}"`));
      s += zet(W / 2, g - 20, z, d);
      const eter = (x, y, q, i) => zet(W * x, H * y, q * z, i);
      const haai = pad('M-110 0Q-60 -30 20 -20L40 -46L52 -14Q80 -8 104 -6L138 -36L126 0L140 24L104 8Q20 28 -60 20Z', '#8b93a6') + rond(-76, -4, 5, K.inkt), slijm = (k) => pad('M-60 0q20 -22 40 0t40 0t40 -4', 'none', 13, k);
      if (j < 1.6) s += eter(.16, .3, .9, haai) + eter(.86, .5, -.75, `<g transform="scale(1 -1)">${haai}</g>`) + eter(.4, .42, .7, slijm('#e8a5b2')) + eter(.66, .5, .7, slijm('#d98c9d')) + eter(.55, .34, .6, slijm('#e8a5b2'));
      if (j > .5 && j < 9) s += eter(.12, .72, .5, dier('komkommer')) + eter(.88, .74, .5, dier('komkommer')) + eter(.3, .56, .5, dier('vlokreeft')) + eter(.72, .6, .42, dier('vlokreeft'));
      if (j > 9) s += eter(.8, .4, .6, dier('dumbo'));
      $('wv-svg').innerHTML = s;
    }
    $('wv-tekst').innerHTML = j < 1.2 ? '<b>De aaseters.</b> Slaaphaaien en slijmprikken, aalvormige dieren zonder kaken, ruiken de dode walvis van ver. Samen eten ze veertig tot zestig kilo per dag. Een grote walvis is na een half jaar tot anderhalf jaar kaal.' : j < 5 ? '<b>De restjeseters.</b> Wormen en kreeftjes leven van de modder rond de botten, waar resten vet en vlees in zijn gezakt. De rode pluimpjes zijn botwormen. Ze hebben geen mond en boren met wortels in het bot.' : j < 55 ? '<b>De zwavelfase.</b> Bacteriën breken het vet in de botten af en maken zwavelwaterstof, hetzelfde gas als bij de hete bronnen. Daar leven weer mosselen, wormen en witte bacteriematten van. Dit duurt tientallen jaren.' : '<b>Het rif.</b> Het vet is op. Wat overblijft is een harde plek op een bodem van modder, waar dieren zich aan kunnen vasthouden. Deze laatste fase is vooral een verwachting: ze is nog nauwelijks waargenomen.';
  }
  op(['wv-tijd'], walvis);

  /* knollen */
  function knol() {
    const c = w('kn-maat'), W = maat($('kn-svg'), 320); $('o-kn-maat').textContent = nl(c) + ' cm';
    if (W) {
      const H = 320, r = c * Math.min(9, W / 42); let s = vak(0, 0, W, H, '#b8a596') + reeks(26, i => { const x = (i * 173) % W, y = (i * 97) % H, q = 12 + i % 5 * 5; return Math.hypot(x - W / 2, y - H / 2) < r + 34 ? '' : ei(x, y + q * .3, q * 1.1, q * .8, '#9a8778') + ei(x, y, q, q * .78, '#3d3540') + ei(x - q * .3, y - q * .3, q * .35, q * .18, '#64596a'); });
      s += ei(W / 2, H / 2 + r * .14, r * 1.08, r, '#9a8778') + rond(W / 2, H / 2, r, '#332c37'); const n = Math.floor(c / 2); for (let i = n; i > 0; i--) s += rond(W / 2, H / 2, r * i / (c / 2), i % 2 ? '#4a4050' : '#6b5f70');
      s += pad(`M${W / 2 - 7} ${H / 2 + 6}l7 -14l7 14Z`, '#fff');
      if (r > 30) s += `<path d="M${W / 2} ${H / 2 + r + 12}M${W / 2} ${H / 2}H${W / 2 + r}" stroke="${K.lamp}" stroke-width="3"/>`;
      $('kn-svg').innerHTML = s;
    }
    const mln = c / 2; const dino = mln < 3 ? 'Toen de eerste laag zich vormde, leefden er al mensachtigen die gereedschap maakten, maar onze eigen soort nog niet.' : mln < 7 ? 'Toen de eerste laag zich vormde, bestond er nog geen mens.' : 'De eerste laag is ongeveer zo oud als de splitsing tussen de voorouders van mens en chimpansee.';
    $('kn-tekst').textContent = `Bij tien millimeter per miljoen jaar is deze knol ongeveer ${nl(mln, mln % 1 ? 1 : 0)} miljoen jaar oud. ${dino}`;
  }
  op(['kn-maat'], knol);
})();
