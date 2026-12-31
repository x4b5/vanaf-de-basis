/* In de trog en weer omhoog: de vis op zijn grens, de duikbol en de kaart. */
(function () {
  'use strict';
  const { $, K, nl, meter, water, vak, rond, ei, pad, woord, zet, maat, bij, op, w, keuzes, reeks, stil, f1, barst } = window.Teken, M = window.Model, { dier } = window.Dieren;
  const wit = 'class="wit"', witv = 'class="wit vet"', midden = 'text-anchor="middle"';

  /* vis: genoeg stof om eiwitten te steunen, niet zoveel dat er zeewater naar binnen trekt */
  function vis() {
    const d = w('v-diep'), st = w('v-stof'), r = M.vis(d, st), W = maat($('v-svg'), 330); $('o-v-diep').textContent = meter(d); $('o-v-stof').textContent = nl(st);
    const goed = !r.kort && !r.stijf && !r.vol;
    if (W) {
      const H = 330, bx = 24, bb = W - 48, x = q => bx + bb * q / 1300; let s = vak(0, 0, W, H, water(Math.max(d, 60)));
      const z = Math.min(1.35, W / 330), dik = r.vol ? 1.35 : 1;
      s += `<g transform="translate(${W / 2} 104) scale(${z} ${f1(z * dik)})">${dier('slakdolf')}</g>`;
      if (r.vol) s += [[-120, -50, 1, .5], [-130, 30, 1, -.2], [120, -46, -1, .5], [40, -86, -.2, 1]].map(([a, b, u, v]) => pad(`M${W / 2 + a * z} ${104 + b * z}l${u * 34} ${v * 34}`, 'none', 5, '#8fdcf5') + rond(W / 2 + a * z + u * 34, 104 + b * z + v * 34, 7, '#8fdcf5')).join('');
      if (r.kort) s += reeks(7, i => pad(`M${W / 2 - 60 + i * 18} ${92 + (i % 3) * 9}q5 -9 9 0t9 0`, 'none', 3, K.roodDof));
      s += woord(bx, 224, 'Opgelost in de vis', 15.5, witv) + vak(bx, 234, x(1300) - bx, 30, '#ffffff', 4, 'opacity=".22"') + vak(bx, 234, x(M.ZOUT) - bx, 30, '#cfd8e6', 4) + vak(x(M.ZOUT), 234, x(M.ZOUT + st) - x(M.ZOUT), 30, goed ? K.gloed : '#ff9d7a');
      const na = x(M.ZOUT + r.nodig); s += pad(`M${na} 230V268`, 'none', 4, K.lamp) + pad(`M${x(M.ZEE)} 226V272`, 'none', 4, '#fff');
      s += woord(Math.min(na, x(M.ZEE) - 70), 290, 'nodig', 15, `${wit} text-anchor="middle"`) + woord(x(M.ZEE), 290, 'zeewater', 15, `${wit} text-anchor="middle"`) + woord(bx, 316, 'grijs is zout en dergelijke, de rest is TMAO', 14.5, wit);
      $('v-svg').innerHTML = s;
    }
    const t = [];
    if (r.vol && r.nodig - 25 > M.ZEE + 5 - M.ZOUT) t.push(`Dit lukt met geen enkele stand. Op ${meter(d)} heeft de vis meer TMAO nodig dan er in past zonder zouter te worden dan de zee. Dan trekt er water door zijn kieuwen en huid naar binnen, en dat overleeft hij niet.`);
    else if (r.vol) t.push('Te veel. De vis is nu zouter dan de zee, en er trekt water naar binnen door kieuwen en huid.');
    else if (r.kort) t.push('Te weinig. De druk wringt water tussen de eiwitten, en daardoor verliezen die hun vorm. Spieren en zenuwen werken dan niet meer.');
    else if (r.stijf) t.push('Meer dan nodig. De eiwitten worden te star om hun werk goed te doen.');
    else t.push(d < 300 ? 'De vis leeft. Hier heeft hij bijna geen TMAO nodig. Neem hem mee naar beneden.' : d > M.visgrens ? `De vis leeft nog net, op ${meter(d)}. Hij heeft hier al iets meer nodig (geel) dan er in zeewater zit (wit). Dat het nog lukt, komt doordat het model een kleine marge toestaat.` : d > 7600 ? `De vis leeft, op ${meter(d)}. Veel dieper gaat niet: wat hij nodig heeft (geel) is hier bijna evenveel als er in zeewater zit (wit).` : `De vis leeft op ${meter(d)}. Hoe dieper je gaat, hoe verder de gele streep naar rechts schuift.`);
    $('v-tekst').textContent = t[0];
  }
  op(['v-diep', 'v-stof'], vis);

  /* duikbol */
  let stof = 'staal', bd = 0, kapot = false, loopt = 0;
  const VOOR = { beebe: ['giet', 25], trieste: ['staal', 127], factor: ['titaan', 90] };
  const kies = keuzes('d-stof', Object.entries(M.STOF).map(([k, v]) => [k, v.naam]), stof, k => { stof = k; terug(); });
  function bol() {
    const wand = w('d-wand'), b = M.bol(1500, wand, stof), W = maat($('d-svg'), 420); $('o-d-wand').textContent = nl(wand) + ' mm';
    if (W) {
      const H = 420, y = 60 + bd / M.BODEM * (H - 128), r = Math.min(62, W * .15), dik = wand / 750 * r, k = W * .56; let s = reeks(42, i => vak(0, i * 10, W, 10.6, water(i * 10 / H * M.BODEM)));
      [0, 2000, 4000, 6000, 8000, 10000].forEach(m => { const q = 60 + m / M.BODEM * (H - 128); s += `<path d="M58 ${q}H${W}" stroke="#fff" stroke-opacity=".2"/>` + woord(50, q + 5, nl(m), 14.5, `${wit} text-anchor="end"`); });
      s += pad(`M0 ${H - 14}Q${W * .5} ${H - 24} ${W} ${H - 12}V${H}H0Z`, K.bodem);
      if (kapot) s += reeks(11, i => zet(k + Math.cos(i * .57) * r * (.35 + i % 3 * .2), y + Math.sin(i * .57) * r * (.35 + i % 3 * .2), 1, pad(`M-9 -7L8 -10L12 6L-4 11Z`, i % 2 ? '#c9d3dc' : '#8898a6', 0, '', `transform="rotate(${i * 47})"`))) + reeks(12, i => rond(k + (i * 31 % 60) - 30, y - 30 - i * 5, 3 + i % 4, '#fff', 'opacity=".7"'));
      else s += pad(`M${k} 0V${y - r - dik}`, 'none', 2, '#fff', 'opacity=".5"') + rond(k, y, r + dik, stof === 'titaan' ? '#b7a7d6' : stof === 'staal' ? '#c9d3dc' : '#8e9aa5') + rond(k, y, r, '#fff3cf') + rond(k - r * .3, y - r * .1, r * .17, '#f0b48c') + rond(k + r * .3, y - r * .1, r * .17, '#d99a72') + pad(`M${k - r * .55} ${y + r * .55}Q${k - r * .5} ${y + r * .1} ${k - r * .3} ${y + r * .1}Q${k - r * .08} ${y + r * .1} ${k - r * .06} ${y + r * .55}Z`, '#2f6db3') + pad(`M${k + r * .06} ${y + r * .55}Q${k + r * .08} ${y + r * .1} ${k + r * .3} ${y + r * .1}Q${k + r * .5} ${y + r * .1} ${k + r * .55} ${y + r * .55}Z`, '#ee4b3a');
      $('d-svg').innerHTML = s;
    }
    const drijft = b.massa < b.water;
    $('d-tekst').textContent = kapot ? `Op ${meter(bd)} ${b.hoe === 'knik' ? 'knikt de wand naar binnen, zoals een blikje dat je indeukt' : 'bezwijkt het materiaal'}. Dat duurt enkele milliseconden. ${b.hoe === 'knik' ? 'De wand is te dun om rond te blijven.' : 'Maak de wand dikker of kies iets sterkers.'}` :
      bd >= M.BODEM ? `De bodem. De bol is heel gebleven. Volgens dit model zou hij pas bij de druk van ${meter(Math.min(b.diepte, 99999))} bezwijken. Hij weegt ${nl(b.massa / 1000, 1)} ton${drijft ? ', minder dan het water dat hij wegduwt, dus hij drijft vanzelf weer omhoog.' : ` en duwt ${nl(b.water / 1000, 1)} ton water weg. Zonder kabel of drijvers komt hij dus nooit meer boven. De Trieste had geen kabel en hing daarom onder een tank benzine, die lichter is dan water.`}` :
      bd > 0 ? `${meter(bd)}, ${nl(M.druk(bd))} kilo op elke vierkante centimeter.` : `Binnen is de bol anderhalve meter wijd, genoeg voor twee mensen. Hij weegt nu ${nl(b.massa / 1000, 1)} ton en duwt ${nl(b.water / 1000, 1)} ton water weg. Laat hem zakken.`;
    $('d-zak').textContent = bd > 0 ? 'Haal hem op' : 'Laat zakken';
  }
  function terug() { cancelAnimationFrame(loopt); loopt = 0; bd = 0; kapot = false; bol(); }
  $('d-zak').addEventListener('click', () => {
    if (bd > 0) return terug(); const grens = M.bol(1500, w('d-wand'), stof).diepte, doel = Math.min(grens, M.BODEM), eind = () => { bd = doel; kapot = grens < M.BODEM; bol(); };
    if (stil.matches) return eind(); let t0; const stap = t => { t0 = t0 || t; const q = (t - t0) / 3200 * M.BODEM; if (q >= doel) return eind(); bd = Math.max(1, q); bol(); loopt = requestAnimationFrame(stap); }; loopt = requestAnimationFrame(stap);
  });
  $('d-wand').addEventListener('input', terug); bij(bol);
  $('d-voor').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; const [s, d] = VOOR[k.dataset.v]; stof = s; kies(s); $('d-wand').value = d; terug(); });

  /* de kaart: een verzonnen stuk zeebodem van 60 bij 36 kilometer */
  const NX = 240, NY = 144, bron = { x: 171, y: 47 }, hoogte = new Float32Array(NX * NY), vaag = new Float32Array(NX * NY), gezien = new Uint8Array(NX * NY), cv = $('kaart'), cx = cv.getContext('2d');
  const ruis = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const glad = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (ruis(a, b) * (1 - p) + ruis(a + 1, b) * p) * (1 - q) + (ruis(a, b + 1) * (1 - p) + ruis(a + 1, b + 1) * p) * q; };
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const rug = Math.abs(x - 150 - (y - 72) * -.55) / 46, berg = Math.hypot(x - 62, y - 92) / 26;
    let h = glad(x / 34, y / 34) * .3 + glad(x / 12, y / 12) * .16 + glad(x / 6, y / 6) * .035 + .48 * Math.exp(-rug * rug) * (rug < .13 ? .72 : 1) + .4 * Math.exp(-berg * berg);
    h += .2 * Math.exp(-(((x - bron.x) ** 2 + (y - bron.y) ** 2) / 4)); hoogte[y * NX + x] = h;
  }
  // satelliet: alleen het gemiddelde over ongeveer acht kilometer
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { let s = 0, n = 0; for (let v = -16; v <= 16; v += 4) for (let u = -16; u <= 16; u += 4) { const a = x + u, b = y + v; if (a >= 0 && b >= 0 && a < NX && b < NY && u * u + v * v <= 256) { s += hoogte[b * NX + a]; n++; } } vaag[y * NX + x] = s / n; }
  let toestel = 'schip', uren = 0, klaar = false, punten = [];
  const beeld = document.createElement('canvas'); beeld.width = NX; beeld.height = NY;
  function kaart() {
    const W = cv.clientWidth; if (!W) return; const z = Math.min(2, devicePixelRatio || 1), H = Math.round(W * NY / NX); if (cv.width !== Math.round(W * z)) { cv.width = Math.round(W * z); cv.height = Math.round(H * z); }
    const im = new ImageData(NX, NY), P = [[9, 26, 64], [20, 60, 124], [38, 122, 196], [126, 205, 238], [255, 226, 122], [238, 75, 58]];
    for (let i = 0; i < NX * NY; i++) { const g = gezien[i], h = g ? hoogte[i] : vaag[i], q = Math.min(.999, Math.max(0, (h - .1) / .82)) * 5, k = Math.floor(q), f = q - k; let l = 1; if (g) { const x = i % NX; l = 1 + Math.max(-.4, Math.min(.4, (hoogte[i] - hoogte[i - (x ? 1 : 0)]) * 13)); } for (let c = 0; c < 3; c++) im.data[i * 4 + c] = (P[k][c] + (P[k + 1][c] - P[k][c]) * f) * l * (g ? 1 : .62) + (g ? 0 : 46); im.data[i * 4 + 3] = 255; }
    beeld.getContext('2d').putImageData(im, 0, 0); cx.imageSmoothingEnabled = true; cx.drawImage(beeld, 0, 0, cv.width, cv.height);
    const was = cx.createPattern(barst, 'repeat'); was.setTransform(new DOMMatrix().scale(z / 2)); cx.fillStyle = was; cx.fillRect(0, 0, cv.width, cv.height); // barstjes van de batik
    const s = cv.width / NX; punten.forEach(([x, y, r]) => { cx.beginPath(); cx.arc(x * s, y * s, 6 * z, 0, 7); cx.fillStyle = r ? K.gloed : '#fff'; cx.fill(); cx.lineWidth = 2.5 * z; cx.strokeStyle = K.inkt; cx.stroke(); });
    let n = 0; gezien.forEach(v => { n += v; }); $('ka-deel').textContent = nl(n / NX / NY * 100) + '%'; $('ka-uur').textContent = nl(uren); $('ka-cam').textContent = nl(punten.length);
  }
  function peil(px, py) {
    if (toestel === 'schip') { for (let y = Math.max(0, Math.round(py - 24)); y < Math.min(NY, py + 24); y++) for (let x = 0; x < NX; x++) gezien[y * NX + x] = 1; uren += 4; $('ka-tekst').textContent = klaar ? 'Weer een strook erbij.' : 'Het schip heeft een strook van twaalf kilometer breed gevaren. Dat duurde vier uur, en nu is daar elk heuveltje van honderd meter te zien. Een hete bron bouwt een spitse bult. Zoek er zo een en laat daar een camera zakken.'; }
    else { const raak = Math.hypot(px - bron.x, py - bron.y) < 5; punten.push([px, py, raak]); uren += 8; if (raak) klaar = true; $('ka-tekst').textContent = raak ? `Raak: een hete bron met kokerwormen. Het kostte ${nl(uren)} uur en ${nl(punten.length)} ${punten.length === 1 ? 'duik' : 'duiken'}, op een stuk zee van 60 bij 36 kilometer. De oceaan is ruim 160 duizend keer zo groot.` : gezien[Math.round(py) * NX + Math.round(px)] ? 'Modder, en een zeekomkommer. De camera ziet een paar meter om zich heen. Eén duik kost al snel een werkdag.' : 'Modder. Zonder kaart van het schip is een duik een gok.'; }
    kaart();
  }
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); peil(Math.min(NX - 1, (e.clientX - r.left) / r.width * NX), Math.min(NY - 1, (e.clientY - r.top) / r.height * NY)); });
  // met het toetsenbord: pijlen verplaatsen een vizier, Enter peilt
  const viz = $('ka-vizier'); let vx = 120, vy = 72; const toonViz = () => { viz.style.left = vx / NX * 100 + '%'; viz.style.top = vy / NY * 100 + '%'; };
  cv.addEventListener('keydown', e => { const p = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (p) { vx = Math.max(0, Math.min(NX - 1, vx + p[0])); vy = Math.max(0, Math.min(NY - 1, vy + p[1])); toonViz(); e.preventDefault(); } else if (e.key === 'Enter' || e.key === ' ') { peil(vx, vy); e.preventDefault(); } }); toonViz();
  keuzes('ka-keus', [['schip', 'Vaar een strook met echolood'], ['camera', 'Laat een camera zakken']], 'schip', k => { toestel = k; });
  $('ka-op').addEventListener('click', () => { gezien.fill(0); uren = 0; klaar = false; punten = []; $('ka-tekst').textContent = 'Dit is wat satellieten zien. Ergens ligt een hete bron.'; kaart(); });
  bij(kaart);
})();
