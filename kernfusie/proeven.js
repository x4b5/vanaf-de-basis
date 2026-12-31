/* De kleinere proefjes: de pan, het blok zon, de lasers, de wand, de voorraad tritium, de pech, de theelepel en de jaartallen. */
(function () {
  'use strict';
  const { pad, buis, rond, vak, tekst, kern, doek, getal, graden, rustig, loop, keuze, INKT, ROZE, BLAUW, GROEN, ORANJE, GEEL, ROOD, GRIJS } = window.Neon, $ = id => document.getElementById(id);
  const opnieuw = []; addEventListener('resize', () => opnieuw.forEach(f => f()));
  const meng = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t)))).join(' ') + ')';
  /* iemand van 1,75 m, op een schaal van px pixels per meter */
  const mens = (x, y, px) => { const u = px * 1.75 / 100, p = (a, b) => `${(x + a * u).toFixed(1)} ${(y - b * u).toFixed(1)}`; return rond(x, y - 90 * u, (9 * u).toFixed(1), '#ffd9b8', 2.4) + pad(`M${p(-13, 76)}Q${p(0, 82)} ${p(13, 76)}L${p(10, 40)}L${p(9, 0)}L${p(2, 0)}L${p(0, 34)}L${p(-2, 0)}L${p(-9, 0)}L${p(-10, 40)}Z`, '#8f6bd8', 2.4); };

  /* het vat */
  const PAN = { koper: ['Koper', 1085, [226, 138, 84]], staal: ['IJzer', 1538, [160, 170, 186]], wolfraam: ['Wolfraam', 3422, [110, 104, 128]] }; let pan = 'koper';
  function tekenPan() {
    const t = +$('pan').value, [naam, punt, kl] = PAN[pan], b = doek($('p-pan'), 300), m = b / 2, w = Math.min(120, b * 0.28), f = Math.max(0, Math.min(1, (t - punt) / 260)), zak = f * 62;
    const kleur = f > 0 ? meng([255, 150, 60], [255, 210, 90], f) : meng(kl, [255, 120, 60], (t / punt - 0.45) * 1.7);
    let s = Array.from({ length: 5 }, (_, i) => { const x = m - w * 0.8 + i * w * 0.4, h = 14 + t / 5000 * 52 * (i % 2 ? 0.75 : 1); return t < 60 ? '' : pad(`M${x - 13} 286Q${x - 15} ${280 - h * 0.6} ${x} ${286 - h}Q${x + 15} ${280 - h * 0.6} ${x + 13} 286Z`, i % 2 ? GEEL : ORANJE, 3); }).join('');
    const heet = t / 5000; s += f < 1 ? pad(`M${m - w + 14} 84V170Q${m - w + 14} 206 ${m - w + 46} 206H${m + w - 46}Q${m + w - 14} 206 ${m + w - 14} 170V84Z`, meng([232, 226, 255], [255, 110, 210], heet * 1.6), 0, INKT, `opacity="${1 - f}"`) : '';
    if (f < 1) s += Array.from({ length: 12 }, (_, i) => rond(m - w + 34 + (i * 0.7549 % 1) * (2 * w - 68), 100 + (i * 0.5698 % 1) * 88, 6, ROZE, 2.4)).map(c => c.replace('/>', ` opacity="${1 - f}"/>`)).join('');
    s += buis(`M${m - w - 26 * f} ${66 + zak}Q${m - w - 10 * f} ${120 + zak} ${m - w + 4} ${170 + zak * 0.55}Q${m - w + 6} ${216 + zak * 0.35} ${m - w + 46} ${218 + zak * 0.35}H${m + w - 46}Q${m + w - 6} ${216 + zak * 0.35} ${m + w - 4} ${170 + zak * 0.55}Q${m + w + 10 * f} ${120 + zak} ${m + w + 26 * f} ${66 + zak}`, kleur, 20);
    if (f > 0.3) s += [-0.6, 0.1, 0.7].map((a, i) => pad(`M${m + a * w} ${246 + i * 4}q-9 15 0 18q9 -3 0 -18Z`, kleur, 3)).join('');
    s += tekst(m, 32, f > 0 ? 'gesmolten' : `${naam} smelt bij ${getal(punt)} °C`, { vet: 600 }); $('p-pan').innerHTML = s; $('o-pan').textContent = graden(t);
    $('pan-tekst').textContent = f > 0 ? (pan === 'wolfraam' ? 'Ook wolfraam, het metaal met het hoogste smeltpunt, is nu vloeibaar. Voor fusie is 150 miljoen graden nodig.' : `${naam} is gesmolten. Kies een materiaal met een hoger smeltpunt.`) : t > punt * 0.7 ? 'Het metaal gloeit en wordt zwakker.' : 'Het metaal is nog vast.';
  }
  const kiesPan = keuze($('pannen'), { koper: 'Koper', staal: 'IJzer', wolfraam: 'Wolfraam' }, k => { pan = k; tekenPan(); }, 'koper'); $('pan').addEventListener('input', tekenPan); opnieuw.push(tekenPan);

  /* het blok */
  const BLOK = { zon: ['Hart van de zon', 276.5, '#ffc93c'], lijf: ['Mensen', 1200, '#ffb89a'], iter: ['Plasma van ITER', 500e6 / 830, ROZE] }; let blok = 'zon';
  const duur = sec => sec < 1 ? 'minder dan een seconde' : sec < 90 ? getal(sec) + ' seconden' : sec < 5400 ? getal(sec / 60) + ' minuten' : getal(sec / 3600) + ' uur';
  const kracht = w => w < 1000 ? getal(w) + ' watt' : w < 1e6 ? getal(w / 1000, w < 1e4 ? 1 : 0) + ' kilowatt' : getal(w / 1e6, w < 1e7 ? 1 : 0) + ' megawatt';
  function tekenBlok() {
    const z = $('blok').value / 10, [naam, per, kl] = BLOK[blok], W = per * z ** 3, b = doek($('p-blok'), 300), px = Math.min(36, (b - 130) / 7), g = z * px, d = g * 0.35, x = b * 0.5 - g * 0.3, y = 270;
    let s = pad(`M0 ${y}H${b}`, 'none', 4, GRIJS) + mens(46, y, px);
    s += pad(`M${x} ${y}v${-g}l${d} ${-d}h${g}v${g}l${-d} ${d}Z`, kl, 4) + pad(`M${x} ${y - g}l${d} ${-d}h${g}l${-d} ${d}Z`, 'rgb(255 255 255 / .55)', 3) + pad(`M${x + g} ${y - g}v${g}`, 'none', 3) + (g > 34 ? pad(`M${x + g * 0.18} ${y - g * 0.2}V${y - g * 0.8}`, 'none', Math.max(3, g * 0.05), '#fff') : '');
    s += tekst(b - 14, 34, kracht(W), { aan: 'end', maat: 24, vet: 600 }) + tekst(b - 14, 58, blok === 'iter' ? 'warmte, tijdens een puls' : 'warmte, dag en nacht', { aan: 'end' });
    $('p-blok').innerHTML = s; $('o-blok').textContent = getal(z, 1) + ' meter';
    const wacht = `Met de warmte van dit blok breng je een liter water aan de kook in ${duur(335000 / W)}.`;
    $('blok-tekst').textContent = blok === 'zon' ? `${wacht} Per kubieke meter geeft het hart van de zon ongeveer evenveel warmte als een composthoop.` : blok === 'lijf' ? `${wacht} Per kubieke meter geeft een menselijk lichaam ruim vier keer zo veel warmte als het hart van de zon.` : `${wacht} ITER is nog in aanbouw, dus dit is een verwachting. Per kubieke meter moet het gas ruim tweeduizend keer zo veel warmte geven als het hart van de zon.`;
  }
  keuze($('blokken'), Object.fromEntries(Object.entries(BLOK).map(([k, v]) => [k, v[0]])), k => { blok = k; tekenBlok(); }, 'zon'); $('blok').addEventListener('input', tekenBlok); opnieuw.push(tekenBlok);

  /* de lasers */
  const aan = Array(8).fill(true); let beurt = 0;
  function tekenLaser(p = 0) {
    const b = doek($('p-laser'), 340), mx = b / 2, my = 170, R = Math.min(142, b * 0.42); let s = '', wx = 0, wy = 0;
    aan.forEach((a, i) => { const h = i / 8 * 6.283, c = Math.cos(h), q = Math.sin(h); if (!a) { wx += c; wy += q; } });
    const n = aan.filter(Boolean).length, gelijk = n === 8, r = 34 * (1 - Math.min(1, p * 1.6) * (n ? 0.62 * n / 8 : 0)), fase = Math.max(0, (p - 0.62) / 0.38);
    aan.forEach((a, i) => {
      const h = i / 8 * 6.283, c = Math.cos(h), q = Math.sin(h), d = `M${(mx + c * R).toFixed(1)} ${(my + q * R).toFixed(1)}L${(mx + c * (r + 14)).toFixed(1)} ${(my + q * (r + 14)).toFixed(1)}`;
      s += `<g class="straal" role="button" tabindex="0" aria-pressed="${a}" aria-label="Straal ${i + 1}" data-i="${i}">${pad(d, 'none', 44, 'transparent')}${a ? (p > 0 && fase < 0.4 ? buis(d, BLAUW, 13) : pad(d, 'none', 5, BLAUW, 'stroke-dasharray="1 11"')) : ''}<g transform="translate(${(mx + c * R).toFixed(1)} ${(my + q * R).toFixed(1)}) rotate(${i * 45})">${vak(-16, -13, 34, 26, a ? BLAUW : '#fff', 3.5, 7)}</g></g>`;
    });
    if (fase > 0 && gelijk) { s += `<circle cx="${mx}" cy="${my}" r="${30 + fase * 110}" fill="${GEEL}" opacity="${1 - fase * 0.55}"/>` + pad(Array.from({ length: 16 }, (_, i) => { const h = i / 16 * 6.283, a = 30 + fase * 40, e = 40 + fase * 88; return `M${mx + Math.cos(h) * a} ${my + Math.sin(h) * a}L${mx + Math.cos(h) * e} ${my + Math.sin(h) * e}`; }).join(''), 'none', 6, ROZE); s += rond(mx, my, 16, '#fff', 4); }
    else if (fase > 0 && n) { const l = Math.hypot(wx, wy); if (l > 0.3) { const ux = wx / l, uy = wy / l, e = 30 + fase * 84; s += pad(`M${mx - uy * 18} ${my + ux * 18}Q${mx + ux * e * 0.6 - uy * 16} ${my + uy * e * 0.6 + ux * 16} ${mx + ux * e} ${my + uy * e}Q${mx + ux * e * 0.6 + uy * 16} ${my + uy * e * 0.6 - ux * 16} ${mx + uy * 18} ${my - ux * 18}Z`, ROZE, 4); } s += `<ellipse cx="${mx}" cy="${my}" rx="${l > 0.3 ? 20 : 34}" ry="${l > 0.3 ? 20 : 15}" fill="${ROZE}" stroke="${INKT}" stroke-width="4"/>`; }
    else s += rond(mx, my, r, ROZE, 4) + rond(mx, my, (r * 0.68).toFixed(1), '#ffd0f1', 3) + rond(mx - r * 0.25, my - r * 0.28, (r * 0.16).toFixed(1), '#fff', 0);
    $('p-laser').innerHTML = s;
  }
  const zegLaser = t => { $('laser-tekst').textContent = t; };
  function vuur() {
    const ik = ++beurt, start = performance.now(), n = aan.filter(Boolean).length; if (!n) { zegLaser('Er brandt geen enkele straal.'); return; }
    const klaar = () => zegLaser(n === 8 ? 'De druk kwam van alle kanten tegelijk en de brandstof ontstak. In werkelijkheid duurt de verbranding minder dan een miljardste seconde.' : `Geen ontsteking. ${n === 1 ? 'Er duwde maar één straal' : `Er duwden maar ${n} van de 8 stralen`}. De brandstof ontsnapt aan de kant waar de druk ontbreekt.`);
    zegLaser(''); if (rustig) { tekenLaser(1); klaar(); return; }
    (function stap(nu) { if (ik !== beurt) return; const p = Math.min(1, (nu - start) / 1500); tekenLaser(Math.max(0.001, p)); if (p < 1) requestAnimationFrame(stap); else klaar(); })(start);
  }
  function wissel(e) { const g = e.target.closest('.straal'); if (!g) return; beurt++; const i = +g.dataset.i; aan[i] = !aan[i]; tekenLaser(); $('p-laser').querySelector(`[data-i="${i}"]`).focus({ preventScroll: true }); zegLaser(`${aan.filter(Boolean).length} van de 8 stralen staan aan. Druk op Vuur.`); }
  $('p-laser').addEventListener('click', wissel); $('p-laser').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wissel(e); } });
  $('vuur').addEventListener('click', vuur); $('alles-aan').addEventListener('click', () => { beurt++; aan.fill(true); tekenLaser(); zegLaser('Alle 8 stralen staan aan.'); });
  zegLaser('Tik op een straal om hem uit te zetten.'); tekenLaser(); opnieuw.push(() => tekenLaser());
  keuze($('meten'), { licht: 'Alleen het laserlicht', net: 'Alle stroom uit het net' }, k => {
    const erin = k === 'licht' ? 2.08 : 300; $('m-in').style.width = Math.min(100, erin / Math.max(erin, 8.6) * 100) + '%'; $('m-uit').style.width = 8.6 / Math.max(erin, 8.6) * 100 + '%'; $('m-in-t').textContent = getal(erin, k === 'licht' ? 2 : 0) + ' MJ'; $('m-uit-t').textContent = '8,6 MJ';
    $('meet-tekst').textContent = k === 'licht' ? 'Er komt ruim vier keer zo veel uit als erin ging. Zo staat het in het nieuws, en dat klopt.' : 'De lasers gebruiken per schot ongeveer 300 megajoule stroom. Dan komt er nog geen 3 procent terug. Dat klopt ook. De installatie is gebouwd voor onderzoek, niet om zuinig te zijn.';
  }, 'licht');

  /* de wand: x van 0 tot 1 is de weg van plasma naar achterkant */
  const VUL = { staal: ['Staal', '#b9b3c9'], water: ['Water', '#9fd8ff'], lithium: ['Lithium', '#8df0bd'] }; let vul = 'staal', N = [], T3 = [], n3 = 0, klok = 0, warm = 0, keer = 0;
  const WANDTEKST = { staal: 'De wand vangt de warmte op. Er komt geen brandstof terug, en het staal wordt langzaam radioactief.', water: 'Water remt neutronen goed af en neemt de warmte mee. Nieuwe brandstof maakt het niet.', lithium: 'Een neutron breekt een lithiumkern in helium en tritium, en dat is de gezochte brandstof. Omdat er neutronen verloren gaan, is er ook een stof nodig die er extra maakt, zoals beryllium of lood.' };
  function wand(dt) {
    const b = doek($('p-wand'), 260), x0 = b * 0.34, x1 = b * 0.72; klok += dt; warm = Math.min(1, warm + dt * 0.12);
    if (klok > 0.42 && N.length < 9) { klok = 0; keer++; N.push({ x: 0.1, y: 40 + (keer * 0.7549 % 1) * 180, stop: x0 / b + 0.05 + (keer * 0.5698 % 1) * 0.26, na: 0 }); }
    let s = pad(`M-20 -20H${b * 0.17}Q${b * 0.25} 130 ${b * 0.17} 280H-20Z`, ROZE, 4) + pad(`M${b * 0.1} -10Q${b * 0.17} 130 ${b * 0.1} 270`, 'none', 7, '#fff') + tekst(14, 28, 'plasma', { aan: 'start', vet: 600 });
    s += vak(x0, -10, x1 - x0, 290, VUL[vul][1], 4) + `<rect x="${x0 + 2}" y="0" width="${x1 - x0 - 4}" height="260" fill="${ORANJE}" opacity="${(warm * 0.32).toFixed(2)}"/>`;
    s += Array.from({ length: 12 }, (_, i) => { const x = x0 + 26 + (i % 3) * (x1 - x0 - 52) / 2, y = 60 + Math.floor(i / 3) * 52; return vul === 'water' ? pad(`M${x - 12} ${y}q6 -8 12 0t12 0`, 'none', 3, '#3d8bff') : vul === 'lithium' ? rond(x, y, 9, '#fff', 2.6) + pad(`M${x - 4} ${y}h8`, 'none', 2.6, GROEN) : pad(`M${x - 9} ${y - 9}h18v18h-18Z`, '#d9d5e4', 2.4); }).join('') + tekst((x0 + x1) / 2, 28, VUL[vul][0].toLowerCase(), { vet: 600 });
    const buizen = `M${b * 0.79} 280V-20`; s += buis(buizen, warm > 0.5 ? ORANJE : '#9fd8ff', 20) + tekst(b * 0.79 + 20, 28, b < 500 ? 'stoom' : 'naar de turbine', { aan: 'start', vet: 600 });
    N = N.filter(n => { if (n.x < n.stop) { n.x += dt * 0.34; s += rond(n.x * b, n.y, 9, '#fff', 3); return true; } if (!n.na && vul === 'lithium') { n3++; T3.push({ x: n.stop * b, y: n.y, t: 0 }); } n.na += dt; if (n.na < 0.5) { s += `<circle cx="${n.stop * b}" cy="${n.y}" r="${10 + n.na * 40}" fill="${ORANJE}" opacity="${(1 - n.na * 2).toFixed(2)}"/>`; return true; } return false; });
    T3 = T3.filter(t => { t.t += dt; const x = t.x + t.t * 26, y = t.y + t.t * 14; if (t.t > 3) return false; s += `<g opacity="${Math.min(1, 3 - t.t).toFixed(2)}">${kern('T', x, y, 0.72)}</g>`; return true; });
    s += tekst(b - 12, 234, `nieuw tritium: ${n3}`, { aan: 'end', vet: 600 }); $('p-wand').innerHTML = s;
  }
  keuze($('vullingen'), { staal: 'Staal', water: 'Water', lithium: 'Lithium' }, k => { vul = k; N = []; T3 = []; n3 = 0; warm = 0; $('wand-tekst').textContent = WANDTEKST[k]; }, 'staal'); loop($('p-wand'), wand);

  /* de voorraad */
  function voorraad() {
    const r = +$('broed').value, b = doek($('p-voorraad'), 230), x = j => 46 + j / 5 * (b - 66), y = kg => 194 - Math.min(60, kg) / 60 * 166, per = 125 * (r / 100 - 1), op = per < 0 ? 20 / -per : 99, eind = Math.min(5, op), top = per > 0 ? Math.min(5, 40 / per) : 5; let s = '';
    s += [0, 20, 40, 60].map(k => pad(`M46 ${y(k)}H${b - 20}`, 'none', 1.4, GRIJS) + tekst(38, y(k) + 5, k, { aan: 'end', maat: 15 })).join('') + [0, 1, 2, 3, 4, 5].map(j => tekst(x(j), 218, j === 5 ? '5 jaar' : j, { maat: 15, aan: j === 5 ? 'end' : 'middle' })).join('');
    const xe = x(Math.min(eind, top)), ye = y(Math.max(0, 20 + per * Math.min(eind, top)));
    s += pad(`M${x(0)} ${y(20)}L${xe} ${ye}V${y(0)}H${x(0)}Z`, '#b9f5d6') + buis(`M${x(0)} ${y(20)}L${xe} ${ye}`, per < 0 ? ROOD : GROEN, 8) + tekst(x(0) + 6, 18, 'kilo tritium', { aan: 'start', maat: 15, vet: 600 });
    $('p-voorraad').innerHTML = s; $('o-broed').textContent = r;
    $('broed-tekst').textContent = r > 100 ? 'De voorraad groeit. Met het overschot kan een volgende centrale starten.' : r === 100 ? 'Precies genoeg, zolang er nergens iets lekt of blijft hangen. In de praktijk moet het dus boven de 100 liggen.' : op > 1.5 ? `Na ${getal(op, 1)} jaar is alles op.` : `Na ${getal(op * 12, op * 12 < 3 ? 1 : 0)} maanden is de hele wereldvoorraad op.`;
  }
  $('broed').addEventListener('input', voorraad); voorraad(); opnieuw.push(voorraad);

  /* de pech: de lijnen zijn geschetst */
  const PECH = { niets: ['Geen storing', t => 150, 'Het plasma blijft op temperatuur.'], gas: ['Brandstof valt weg', t => 150 * Math.exp(-t / 1.5), 'Er zit minder dan een gram brandstof in het vat. Zonder nieuw gas dooft het plasma in een paar seconden.'], magneet: ['Magneet valt uit', t => t < 0.15 ? 150 : 0, 'Het plasma raakt de wand en is meteen koud. De klap kan de machine zwaar beschadigen. Dit is een van de grootste zorgen van de bouwers. Voor de omgeving is het gevaar klein.'], lucht: ['Lek in het vat', t => t < 0.05 ? 150 : 0, 'Er stroomt lucht naar binnen en het plasma is direct weg. Er is wel tritium in het gebouw. Daarom staat er een tweede, dicht gebouw omheen.'], koeling: ['Koelwater valt weg', t => t < 2 ? 150 : 150 * Math.exp(-(t - 2) / 0.8), 'De reactor schakelt uit. De wand geeft daarna nog wat warmte af, omdat hij radioactief is geworden. Dat is veel minder dan bij een gewone kerncentrale, die op kernsplijting werkt.'] }; let pech = 'niets';
  function tekenPech() {
    const b = doek($('p-pech'), 230), x = t => 58 + t / 10 * (b - 78), y = g => 190 - g / 150 * 150, f = PECH[pech][1]; let d = ''; for (let i = 0; i <= 200; i++) d += (i ? 'L' : 'M') + x(i / 20).toFixed(1) + ' ' + y(f(i / 20)).toFixed(1);
    $('p-pech').innerHTML = [0, 50, 100, 150].map(g => pad(`M58 ${y(g)}H${b - 20}`, 'none', 1.4, GRIJS) + tekst(50, y(g) + 5, g, { aan: 'end', maat: 15 })).join('') + tekst(62, 22, 'miljoen graden', { aan: 'start', maat: 15, vet: 600 }) + [0, 5, 10].map(t => tekst(x(t), 216, t === 10 ? '10 seconden' : t, { maat: 15, aan: t === 10 ? 'end' : 'middle' })).join('') + buis(d, ROZE, 9);
    $('pech-tekst').textContent = PECH[pech][2];
  }
  keuze($('pech'), Object.fromEntries(Object.entries(PECH).map(([k, v]) => [k, v[0]])), k => { pech = k; tekenPech(); }, 'niets'); opnieuw.push(tekenPech);

  /* de theelepel. 17,6 MeV per paar kernen is 93.700 kWh warmte per gram; een derde wordt stroom. Gas: 9,77 kWh per m³, 55 procent wordt stroom. */
  function lepel() {
    const kwh = +$('kwh').value, j = +$('jaren').value, tot = kwh * j, gram = tot / (93700 / 3), gas = tot / (9.77 * 0.55), b = doek($('p-lepel'), 300), v = Math.min(1.5, Math.cbrt(gram / 4.5)), lx = b * 0.17, ly = 190;
    let s = pad(`M${lx + 44} ${ly}Q${lx + 74} ${ly - 14} ${b * 0.44} ${ly - 46}`, 'none', 14) + pad(`M${lx + 44} ${ly}Q${lx + 74} ${ly - 14} ${b * 0.44} ${ly - 46}`, 'none', 8, '#d9d5e4');
    s += pad(`M${lx - 40 * v} ${ly - 2}Q${lx - 12 * v} ${ly - 44 * v} ${lx} ${ly - 44 * v}Q${lx + 12 * v} ${ly - 44 * v} ${lx + 40 * v} ${ly - 2}Z`, ROZE, 3) + pad(`M${lx - 52} ${ly}Q${lx - 44} ${ly + 34} ${lx} ${ly + 34}Q${lx + 44} ${ly + 34} ${lx + 52} ${ly}Z`, '#d9d5e4', 4);
    const z = Math.cbrt(gas), px = Math.min(Math.min(b * 0.27, 158) / Math.max(z, 6), 24), g = z * px, d = g * 0.35, gx = b * 0.6, gy = 236;
    s += pad(`M${b * 0.5} ${gy}H${b}`, 'none', 4, GRIJS) + pad(`M${gx} ${gy}v${-g}l${d} ${-d}h${g}v${g}l${-d} ${d}Z`, '#a9cbff', 4) + pad(`M${gx} ${gy - g}l${d} ${-d}M${gx} ${gy - g}h${g}v${g}M${gx + g} ${gy - g}l${d} ${-d}`, 'none', 3) + mens(gx - 16, gy, Math.max(px, 4));
    s += tekst(b * 0.22, 268, gram < 0.1 ? getal(gram * 1000) + ' milligram' : getal(gram, 1) + ' gram', { maat: 21, vet: 600 }) + tekst(b * 0.22, 290, 'fusiebrandstof', {}) + tekst(b * 0.75, 268, getal(Number(gas.toPrecision(2))) + ' m³', { maat: 21, vet: 600 }) + tekst(b * 0.75, 290, 'aardgas', {});
    $('p-lepel').innerHTML = s; $('o-kwh').textContent = getal(kwh) + ' kWh'; $('o-jaren').textContent = j;
    $('lepel-tekst').textContent = `Voor ${j} jaar stroom heb je ${gram < 0.1 ? 'nog geen tiende gram' : getal(gram, 1) + ' gram'} deuterium en tritium nodig. Uit aardgas is dat een blok van ${getal(z)} bij ${getal(z)} bij ${getal(z)} meter.`;
  }
  ['kwh', 'jaren'].forEach(i => $(i).addEventListener('input', lepel)); lepel(); opnieuw.push(lepel);

  /* de jaartallen: vol is gelukt, half is gepland, open is een ambitie */
  const JAREN = [[2022, 'Laser: meer eruit dan het licht erin', 0], [2023, 'JET: record van 69 megajoule', 0], [2027, 'SPARC: eerste plasma', 1], [2032, 'ARC: eerste centrale aan het net', 2], [2034, 'ITER: eerste proeven', 1], [2039, 'ITER: echte fusiebrandstof', 1]];
  function jaren() {
    const g = +$('gok').value, b = doek($('p-jaren'), 330), x = j => 16 + (j - 2020) / 60 * (b - 32); let s = [2020, 2040, 2060, 2080].map(j => pad(`M${x(j)} 34V300`, 'none', 1.4, GRIJS) + tekst(x(j), 322, j, { maat: 15, aan: j === 2020 ? 'start' : j === 2080 ? 'end' : 'middle' })).join('');
    const smal = b < 480; s += buis(`M${x(g)} 36V300`, ROZE, 8) + JAREN.map(([j, t, z], i) => { const y = 62 + i * 41, r = rond(x(j), y, 9, z === 0 ? GROEN : z === 1 ? GEEL : '#fff', 3), w = window.Helder.wijd(t) * (smal ? 14.5 : 16); return (z === 2 ? r.replace('/>', ' stroke-dasharray="4 4"/>') : r) + `<rect x="${x(j) + 14}" y="${y - 13}" width="${w + 12}" height="26" rx="13" fill="#fff7fe"/>` + tekst(x(j) + 20, y + 5, t, { aan: 'start', maat: smal ? 14.5 : 16, vet: 400 }); }).join('');
    s += [['gelukt', GROEN], ['gepland', GEEL], ['ambitie', '#fff']].map(([t, k], i) => { const q = 18 + i * 96, r = rond(q, 16, 7, k, 2.6); return (i === 2 ? r.replace('/>', ' stroke-dasharray="4 3"/>') : r) + tekst(q + 13, 21, t, { aan: 'start', maat: 15 }); }).join('');
    $('p-jaren').innerHTML = s; $('o-gok').textContent = g;
    $('gok-tekst').textContent = g < 2032 ? 'Dat is sneller dan zelfs de bedrijven in deze sector beloven. SPARC is voor ongeveer driekwart klaar en moet eerst nog laten zien dat het werkt.'
      : g < 2039 ? 'Dan moet het bedrijf achter SPARC gelijk krijgen. Dat wil begin jaren dertig een centrale aan het net hebben. Er is nog geen enkele gebouwd.'
      : g < 2055 ? 'ITER heeft dan met echte brandstof gedraaid, als alles volgens plan gaat. Het plan is al vaak verschoven: de eerste proeven stonden ooit voor 2025. ITER levert zelf geen stroom, dus daarna moet er nog een centrale komen.'
      : 'Dan is er ruimte voor tegenslag. Die is goed mogelijk: de wand, de brandstof en de kosten zijn nog niet opgelost. Een zeker jaartal is niet te geven.';
  }
  $('gok').addEventListener('input', jaren); jaren(); opnieuw.push(jaren);
})();
