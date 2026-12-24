/* De proefjes onderweg: draaien en kijken, het bootje, het aantal golven, storing, raden en de meetlat. */
(function () {
  'use strict';
  const T = window.Teken, { reeks, f1 } = window.Helder, $ = id => document.getElementById(id);
  const RAD = Math.PI / 180;

  /* ---- Een munt en een qubit krijgen dezelfde stappen ----
     Eén keer draaien is 45 graden: pijl omhoog is 0, pijl naar rechts is 1, daartussenin is het allebei. */
  let stappen = [], hoek = 0, munt = 0, muntDicht = false, getoond = 0;
  const kansEen = h => Math.sin(h * RAD) ** 2;
  function doe(stap, s) {
    if (stap === 'draai') { s.munt = Math.random() < .5 ? 1 : 0; s.hoek = (s.hoek + 45) % 360; }
    else { const p = kansEen(s.hoek); s.hoek = Math.random() < p ? 90 : 0; }
    return s;
  }
  function tekenMunt() {
    const B = $('munt').clientWidth || 260, m = B / 2, r = Math.min(B * .3, 96), H = r * 2 + 60, y = H / 2;
    $('munt').setAttribute('viewBox', `0 0 ${B} ${H}`); $('munt').style.height = H + 'px';
    $('munt').innerHTML = muntDicht
      ? T.pad(`M${m - r * .8} ${y - r * .8}H${m + r * .8}L${m + r} ${y + r}H${m - r}Z`, T.STIL) + T.tekst(m, y + r * .3, '?', r * .9, 'font-weight="800"')
      : T.rond(m, y, r, T.INKT) + T.rond(m, y, r * .9, T.GEEL) + T.rond(m, y, r * .72, '#fff3a6') + T.tekst(m, y + r * .34, munt, r, 'font-weight="800"');
  }
  function tekenQubit(h = getoond) {
    const B = $('qubit').clientWidth || 260, m = B / 2, r = Math.min(B * .3, 96), H = r * 2 + 60, y = H / 2, a = h * RAD;
    const x2 = m + Math.sin(a) * r * .82, y2 = y - Math.cos(a) * r * .82, z = [Math.cos(a), Math.sin(a)];
    $('qubit').setAttribute('viewBox', `0 0 ${B} ${H}`); $('qubit').style.height = H + 'px';
    $('qubit').innerHTML = T.rond(m, y, r, T.OP[0]) + T.rond(m, y, r * .7, '#ffe9d6') + T.rond(m, y, r * .4, '#fff') +
      T.tekst(m, y - r - 9, '0', 20, 'font-weight="800"') + T.tekst(m + r + 16, y + 7, '1', 20, 'font-weight="800"') + T.tekst(m, y + r + 23, '0', 20, 'font-weight="400"') + T.tekst(m - r - 16, y + 7, '1', 20, 'font-weight="400"') +
      T.pad(`M${m} ${y}L${f1(x2)} ${f1(y2)}`, 'none', 9, T.INKT) + `<g transform="translate(${f1(x2)} ${f1(y2)}) rotate(${f1(h)})">` + T.pad('M0 -14L15 12H-15Z', T.INKT) + '</g>' + T.rond(m, y, 9, T.INKT);
    const p = z[1] ** 2;
    $('q-kans').innerHTML = `<span style="width:${f1((1 - p) * 100)}%"></span>`;
    $('q-kans-tekst').textContent = `Kans op 0: ${Math.round((1 - p) * 100)}%. Kans op 1: ${Math.round(p * 100)}%.`;
  }
  function draaiNaar(doel, ms) { const van = getoond; T.loop(ms, t => { getoond = van + (doel - van) * t; tekenQubit(); }, () => { getoond = ((doel % 360) + 360) % 360; }); }
  let bezig = false;
  function stap(soort) {
    if (bezig) return;
    if (stappen.length > 7) { zegMunt('Dat zijn genoeg stappen. Begin opnieuw met een ander rijtje.'); return; }
    stappen.push(soort);
    const s = doe(soort, { munt, hoek }), oud = hoek; munt = s.munt; hoek = s.hoek; muntDicht = soort === 'draai';
    bezig = true; setTimeout(() => { bezig = false; }, T.rustig() ? 0 : 420);
    if (soort === 'draai') draaiNaar(oud + 45, 400); else { const d = [hoek, hoek - 360, hoek + 180, hoek - 180].reduce((a, b) => Math.abs(b - getoond) < Math.abs(a - getoond) ? b : a); draaiNaar(d, 250); setTimeout(() => { getoond = hoek; tekenQubit(); }, 300); }
    tekenMunt(); rijtje(); $('honderd-uit').hidden = true;
    const r = stappen.join(' ');
    zegMunt(soort === 'draai'
      ? (r === 'draai' ? 'De munt ligt nu onder een beker. De pijl wijst schuin: precies tussen 0 en 1 in. Kijk nu, of draai eerst nog een keer.' : kansEen(hoek) > .99 ? 'De pijl wijst recht naar 1. Kijk maar.' : kansEen(hoek) < .01 ? (hoek === 180 ? 'De pijl wijst omlaag. Ook dat telt als 0, alleen staat de golf ondersteboven. Dat heb je straks nodig.' : 'Terug bij 0.') : 'De pijl staat weer schuin.')
      : `De munt is ${munt}, de qubit is ${hoek === 90 ? 1 : 0}. Toeval of niet? Herhaal dit rijtje honderd keer.`);
  }
  const zegMunt = t => { $('munt-tekst').textContent = t; };
  function rijtje() {
    $('rijtje').innerHTML = stappen.length ? stappen.map(s => `<li>${s === 'draai' ? 'draaien' : 'kijken'}</li>`).join('') : '<li class="leeg">nog geen stappen</li>';
    $('honderd').disabled = stappen.at(-1) !== 'kijk';
  }
  function opnieuw() { stappen = []; munt = 0; hoek = 0; getoond = 0; muntDicht = false; tekenMunt(); tekenQubit(); rijtje(); $('honderd-uit').hidden = true; zegMunt('Allebei beginnen ze op 0.'); }
  $('draai').addEventListener('click', () => stap('draai'));
  $('kijk').addEventListener('click', () => stap('kijk'));
  $('opnieuw').addEventListener('click', opnieuw);
  $('honderd').addEventListener('click', () => {
    let m = 0, q = 0;
    for (let i = 0; i < 100; i++) { const s = { munt: 0, hoek: 0 }; stappen.forEach(k => doe(k, s)); m += s.munt; q += s.hoek === 90; }
    const rij = (naam, n) => `<p><span>${naam}</span><span class="staaf"><i style="width:${n}%"></i></span><b>${n} × 1</b></p>`;
    $('honderd-uit').hidden = false; $('honderd-uit').innerHTML = rij('Munt', m) + rij('Qubit', q);
    const r = stappen.join(' ');
    zegMunt(r === 'draai draai kijk' ? 'Daar is het verschil. Twee keer husselen maakt een munt niet minder toevallig. Twee keer draaien brengt de qubit precies bij 1.'
      : r === 'draai kijk' ? 'Allebei ongeveer half om half. Tot zover lijkt een qubit op een munt. Begin opnieuw en draai nu twee keer voordat je kijkt.'
      : r === 'draai kijk draai kijk' ? 'Nu is de qubit ook weer toeval. Door tussendoor te kijken, sprong de pijl naar 0 of 1 en was de schuine stand weg.'
      : q === 0 || q === 100 ? `De qubit komt elke keer op ${q ? 1 : 0} uit, de munt niet.` : 'Nu is de qubit net zo toevallig als de munt. Probeer eens twee keer draaien en dan pas kijken.');
  });

  /* ---- Twee druppelaars en een bootje ----
     Per punt bewaren we de som van twee golven als sinus- en cosinusdeel, zodat elk beeldje bijna geen rekenwerk kost. */
  const doek = $('water'), pen = doek.getContext('2d'), BW = 320, BH = 180, GOLF = 34, BRON = [[96, 34], [224, 34]];
  doek.width = BW; doek.height = BH;
  const S = new Float32Array(BW * BH), C = new Float32Array(BW * BH), beeld = pen.createImageData(BW, BH);
  const boot = { x: 160, y: 122 }; let fase = 0, inZicht = false;
  const golf = (x, y) => { const a = Math.hypot(x - BRON[0][0], y - BRON[0][1]) / GOLF * 6.2832, b = Math.hypot(x - BRON[1][0], y - BRON[1][1]) / GOLF * 6.2832 - fase * 6.2832; return [(Math.sin(a) + Math.sin(b)) / 2, (Math.cos(a) + Math.cos(b)) / 2]; };
  function meng() { for (let y = 0, i = 0; y < BH; y++) for (let x = 0; x < BW; x++, i++) [S[i], C[i]] = golf(x, y); }
  const RUST = [255, 247, 240], TOP = [242, 106, 10], DAL = [106, 43, 232];
  function water(t) {
    const c = Math.cos(t), s = Math.sin(t), d = beeld.data;
    for (let i = 0, j = 0; i < S.length; i++, j += 4) {
      const v = S[i] * c - C[i] * s, k = v > 0 ? TOP : DAL, a = Math.abs(v);
      d[j] = RUST[0] + (k[0] - RUST[0]) * a; d[j + 1] = RUST[1] + (k[1] - RUST[1]) * a; d[j + 2] = RUST[2] + (k[2] - RUST[2]) * a; d[j + 3] = 255;
    }
    pen.putImageData(beeld, 0, 0);
    const [bs, bc] = golf(boot.x, boot.y), op = bs * c - bc * s;
    $('boot').style.transform = `translate(-50%, -62%) translateY(${f1(-op * 13)}px) rotate(${f1(op * 9)}deg)`;
  }
  function deining() {
    const [a, b] = golf(boot.x, boot.y), n = Math.round(Math.hypot(a, b) * 100);
    $('boot').style.left = boot.x / BW * 100 + '%'; $('boot').style.top = boot.y / BH * 100 + '%';
    $('o-deining').textContent = n + '%';
    $('boot').setAttribute('aria-label', `Bootje, deining ${n}%. Verplaats met de pijltjestoetsen.`);
    $('boot-tekst').textContent = n <= 6 ? 'Gelukt. Aan weerszijden klotst het water, maar hier ligt het stil. Elke bult van links komt samen met een kuil van rechts.'
      : n >= 94 ? 'Hier versterken de golven elkaar. Bult komt op bult, kuil op kuil.' : n < 35 ? 'Bijna. Het bootje wiebelt nog een beetje.' : 'Het bootje deint flink. Zoek een plek waar het water bleek blijft.';
    if (T.rustig()) water(1);
  }
  function klok(nu) { if (!inZicht) return; water(nu / 420); requestAnimationFrame(klok); }
  new IntersectionObserver(([e]) => { const was = inZicht; inZicht = e.isIntersecting && !T.rustig(); if (inZicht && !was) requestAnimationFrame(klok); }).observe(doek);
  const vaar = (x, y) => { boot.x = Math.max(12, Math.min(BW - 12, x)); boot.y = Math.max(16, Math.min(BH - 10, y)); deining(); };
  const vak = $('watervak'), prik = e => { const r = doek.getBoundingClientRect(); vaar((e.clientX - r.left) / r.width * BW, (e.clientY - r.top) / r.height * BH); };
  let sleep = false;
  $('boot').addEventListener('pointerdown', e => { sleep = true; $('boot').setPointerCapture(e.pointerId); e.preventDefault(); $('boot').focus({ preventScroll: true }); });
  $('boot').addEventListener('pointermove', e => { if (sleep) prik(e); });
  ['pointerup', 'pointercancel'].forEach(s => $('boot').addEventListener(s, () => { sleep = false; }));
  vak.addEventListener('click', e => { if (!e.target.closest('#boot')) prik(e); });
  $('boot').addEventListener('keydown', e => { const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key]; if (d) { e.preventDefault(); vaar(boot.x + d[0], boot.y + d[1]); } });
  $('fase').addEventListener('input', () => { fase = $('fase').value / 100; $('o-fase').textContent = fase === 0 ? 'tegelijk' : fase === .5 ? 'een halve golf later' : `${$('fase').value}% van een golf later`; meng(); deining(); });

  /* ---- Elke qubit erbij verdubbelt het aantal golven ---- */
  let gemeten = -1;
  const NUL = n => n < 1e6 ? T.getal(n) : [[1e18, 'triljoen'], [1e15, 'biljard'], [1e12, 'biljoen'], [1e9, 'miljard'], [1e6, 'miljoen']].filter(([g]) => n >= g).slice(0, 1).map(([g, w]) => `${T.getal(n / g, n / g < 10 ? 1 : 0)} ${w}`)[0];
  function tekenAantal() {
    const n = +$('aantal').value, trap = Math.floor((n - 1) / 10), k = (n - 1) % 10 + 1, per = 2 ** (10 * trap), blok = 2 ** k;
    const svg = $('blokjes'), B = svg.clientWidth || 600, H = B < 480 ? 220 : 300, kol = 2 ** Math.ceil(k / 2), rij = blok / kol, b = B / kol, h = H / rij, g = Math.min(8, Math.min(b, h) * .14);
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.style.height = H + 'px';
    svg.innerHTML = reeks(blok, i => {
      const x = (i % kol) * b, y = Math.floor(i / kol) * h, weg = gemeten >= 0 && gemeten !== i, kleur = (i * 7 + (i >> 3) * 3) % 5 < 3 ? T.OP : T.NEER;
      return T.vak(x + g / 2, y + g / 2, b - g, h - g, weg ? T.BLEEK : kleur[1], Math.min(10, h * .15)) + (n <= 5 && b > 34 ? T.tekst(x + b / 2, y + h / 2 + 6, i.toString(2).padStart(n, '0'), 17, `font-weight="700"${weg ? ' opacity=".35"' : ''}`) : '');
    });
    $('o-aantal').textContent = `${n} ${n === 1 ? 'qubit' : 'qubits'}`;
    $('golven').textContent = NUL(2 ** n);
    $('per').textContent = trap ? `Elk blokje staat nu voor ${NUL(per)} golven.` : 'Elk blokje is één golf.';
    const byte = 2 ** n * 16, maat = [[1e18, 'miljard GB'], [1e15, 'miljoen GB'], [1e12, 'duizend GB'], [1e9, 'GB'], [1e6, 'MB'], [1e3, 'kB'], [1, 'bytes']].find(([g]) => byte >= g);
    $('geheugen').innerHTML = `Alle golven opschrijven kost <b>${T.getal(byte / maat[0], byte / maat[0] < 10 ? 1 : 0)} ${maat[1]}</b> geheugen. ` + (byte < 1e7 ? 'Dat is niet meer dan een foto.' : byte < 1.3e10 ? 'Dat past in een telefoon of laptop.' : byte < 2e12 ? 'Daar heb je een zware computer voor nodig.' : byte < 1e16 ? 'Daar heb je een supercomputer voor nodig.' : 'Dat past in geen enkele computer op aarde.');
  }
  $('aantal').addEventListener('input', () => { gemeten = -1; $('meet-tekst').textContent = 'Je ziet ze hier allemaal. Maar wat krijg je als je kijkt?'; tekenAantal(); });
  $('meet-een').addEventListener('click', () => {
    const n = +$('aantal').value; gemeten = Math.floor(Math.random() * 2 ** ((n - 1) % 10 + 1)); tekenAantal();
    const rij = reeks(n, i => { const k = (n - 1) % 10 + 1; return i < k ? (gemeten >> (k - 1 - i)) & 1 : Math.floor(Math.random() * 2); });
    $('meet-tekst').innerHTML = `Je krijgt één rijtje: <b class="bits">${rij}</b> Alle andere golven zijn weg. Zonder truc is dit niet meer dan een dure dobbelsteen.`;
  });

  /* ---- Storing: helpt een grotere groep? ---- */
  const MATEN = [1, 3, 5, 7, 9, 11, 13]; let groep = 3, proef = [];
  function fout(n, p) { let som = 0; for (let k = (n + 1) / 2; k <= n; k++) { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); som += c * p ** k * (1 - p) ** (n - k); } return som; }
  const kansTekst = f => f >= .01 ? `${T.getal(f * 100, f < .1 ? 1 : 0)}%` : `1 op ${T.getal(Number((1 / f).toPrecision(2)))}`;
  function stoor() { const p = $('storing').value / 100; proef = Array.from({ length: groep }, () => Math.random() < p); tekenGroep(); }
  function tekenGroep() {
    const p = $('storing').value / 100, svg = $('groep'), B = svg.clientWidth || 560, H = 300, b = B / MATEN.length, grond = 226;
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.style.height = H + 'px';
    svg.innerHTML = T.pad(`M0 ${grond}H${B}`, 'none', 2, T.STIL) + MATEN.map((n, i) => {
      const f = fout(n, p), h = f * 200, x = b * i + b / 2, aan = n === groep;
      return `<g data-groep="${n}" role="button" tabindex="0" aria-pressed="${aan}" aria-label="Groep van ${n}, gaat mis: ${kansTekst(f)}">` + T.vak(b * i, 0, b, H, 'transparent') + T.vak(x - b * .36, grond - Math.max(2, h), b * .72, Math.max(2, h), aan ? T.NEER[2] : T.NEER[1], 6) +
        T.tekst(x, grond - Math.max(2, h) - 9, f >= .01 ? T.getal(f * 100, f < .1 && b > 60 ? 1 : 0) + '%' : '&lt;1%', 14, 'font-weight="700"') + (aan ? T.vak(x - 20, grond + 12, 40, 34, T.GEEL, 17) : '') + T.tekst(x, grond + 36, n, 18, 'font-weight="700"') + '</g>';
    }).join('') + T.tekst(B / 2, H - 6, 'aantal qubits in de groep', 14);
    const mis = proef.filter(Boolean).length;
    $('leden').innerHTML = proef.map(m => `<i class="${m ? 'mis' : ''}">${m ? '1' : '0'}</i>`).join('');
    $('o-storing').textContent = `${$('storing').value} op de 100`;
    $('groep-tekst').textContent = (mis === 0 ? 'Niemand is omgevallen. ' : `${mis} van de ${groep} ${mis === 1 ? 'is' : 'zijn'} omgevallen. `) + (mis > groep / 2 ? 'De meeste zeggen 1, dus de groep heeft het mis.' : 'De meeste zeggen 0, dus de groep heeft het goed.');
    $('groep-les').textContent = p < .5 ? `Een groep van ${groep} zit er ${kansTekst(fout(groep, p))} van de keren naast. Met meer leden wordt dat steeds minder.` : p === .5 ? 'Precies op de grens. Een grotere groep helpt niet en schaadt niet.' : 'Nu gaat het de verkeerde kant op. Hoe groter de groep, hoe vaker hij het mis heeft.';
  }
  const kiesGroep = e => { const g = e.target.closest('[data-groep]'); if (g) { groep = +g.dataset.groep; stoor(); $('groep').querySelector(`[data-groep="${groep}"]`).focus({ preventScroll: true }); } };
  $('groep').addEventListener('click', kiesGroep);
  $('groep').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kiesGroep(e); } });
  $('storing').addEventListener('input', stoor); $('stoor').addEventListener('click', stoor);

  /* ---- Wel of niet iets voor een quantumcomputer? ---- */
  const KLUSSEN = [
    ['Uitrekenen hoe een nieuw materiaal of medicijn zich gedraagt', true, 'Moleculen volgen zelf de regels van golven. Eén molecuul heeft weinig invoer en verschrikkelijk veel rekenwerk. Dit is waar onderzoekers het meest van verwachten.'],
    ['Een filmpje sneller laden', false, 'Dat hangt af van je verbinding. Er valt niets uit te doven.'],
    ['Het slot op oude beveiligde verbindingen openbreken', true, 'Dat slot leunt op het splitsen van een heel groot getal. Daarin zit een herhaling die je met golven kunt vinden. Er is wel een veel grotere machine voor nodig dan er nu is.'],
    ['Miljarden foto’s doorzoeken', false, 'Eerst moeten alle foto’s de machine in, en dat gaat veel trager dan bij een gewone computer. De winst is dan al weg.'],
    ['Het weer van morgen voorspellen', false, 'Ook hier moeten bergen meetgegevens erin en eruit. Onderzoekers van Microsoft en ETH Zürich zetten het bij de klussen die beter gewoon blijven.'],
    ['Je telefoon vervangen', false, 'Voor berichten, spelletjes en foto’s is een gewone chip sneller, kleiner en veel goedkoper. Een quantumcomputer wordt een hulpje op afstand voor een paar bijzondere sommen.']
  ];
  let goedGeraden = 0, geraden = 0;
  $('klussen').innerHTML = KLUSSEN.map(([t], i) => `<li data-klus="${i}"><h3>${t}</h3><div class="keus"><button type="button" data-raad="1">Wel iets</button><button type="button" data-raad="0">Niets voor hem</button></div><p class="uitleg" aria-live="polite"></p></li>`).join('');
  $('klussen').addEventListener('click', e => {
    const knop = e.target.closest('[data-raad]'); if (!knop) return;
    const li = knop.closest('li'), [, wel, uitleg] = KLUSSEN[li.dataset.klus], raak = (knop.dataset.raad === '1') === wel;
    if (li.classList.contains('klaar')) return;
    li.classList.add('klaar', wel ? 'wel' : 'niet'); geraden++; if (raak) goedGeraden++;
    li.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', b === knop); b.disabled = true; });
    li.querySelector('.uitleg').innerHTML = `<b>${raak ? 'Klopt.' : 'Toch niet.'} ${wel ? 'Wel iets voor hem.' : 'Niets voor hem.'}</b> ${uitleg}`;
    if (geraden === KLUSSEN.length) $('klus-stand').textContent = `${goedGeraden} van de ${geraden} goed. De vuistregel: weinig erin, weinig eruit, en daartussen een som met een patroon waarop golven elkaar kunnen uitdoven.`;
  });

  /* ---- De meetlat ---- */
  const LAT = [['Tuna-17, Delft', 17, 'nu', 'Een machine van QuTech in Delft. Sinds juli 2026 mag iedereen er gratis via internet op rekenen.'], ['Helios, Quantinuum', 98, 'nu', 'Deze machine gebruikt losse atomen in plaats van een chip. Per bewerking met twee qubits gaat het ongeveer 1 op de 1.250 keer mis.'], ['Nodig volgens een voorstel uit 2026', 1e5, 'nodig', 'Iets minder dan 100.000. Dit is een berekening op papier, voor een soort machine die nog niemand heeft gebouwd.'], ['Nodig volgens Google in 2025', 1e6, 'nodig', 'Minder dan een miljoen qubits, die een kleine week rekenen.'], ['Nodig volgens de schatting van 2019', 2e7, 'nodig', 'Twintig miljoen qubits, die acht uur rekenen.']];
  let sprong = true, punt = 1;
  function tekenLat() {
    const plek = n => sprong ? Math.log10(n) / 8 : n / 2.2e7;
    $('lat').innerHTML = LAT.map(([naam, n, soort], i) => `<button type="button" class="${soort}" data-lat="${i}" aria-pressed="${i === punt}"><span>${naam}</span><b>${T.getal(n)}</b><i><em style="left:${f1(plek(n) * 100)}%"></em></i></button>`).join('');
    $('lat-as').innerHTML = (sprong ? [1, 100, 1e4, 1e6, 1e8] : [0, 1e7, 2e7]).map((n, i, a) => `<span style="left:${f1((n ? plek(n) : 0) * 100)}%"${i === a.length - 1 && sprong ? ' class="eind"' : ''}>${n >= 1e6 ? T.getal(n / 1e6) + ' mln' : T.getal(n)}</span>`).join('');
    $('lat').classList.toggle('sprong', sprong);
    $('lat-tekst').textContent = LAT[punt][3];
    document.querySelectorAll('[data-schaal]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.schaal === 'sprong') === sprong));
    $('schaal-tekst').textContent = sprong ? 'Elk streepje is tien keer zoveel als het vorige. Zo passen alle machines op één lat.' : 'Zo groot is het gat echt. De machines van nu vallen samen met nul.';
  }
  $('lat').addEventListener('click', e => { const b = e.target.closest('[data-lat]'); if (b) { punt = +b.dataset.lat; tekenLat(); $('lat').children[punt].focus({ preventScroll: true }); } });
  document.querySelectorAll('[data-schaal]').forEach(b => b.addEventListener('click', () => { sprong = b.dataset.schaal === 'sprong'; tekenLat(); }));

  const alles = () => { tekenMunt(); tekenQubit(); tekenAantal(); tekenGroep(); };
  opnieuw(); meng(); deining(); water(1); stoor(); tekenLat(); alles();
  addEventListener('resize', alles);
})();
