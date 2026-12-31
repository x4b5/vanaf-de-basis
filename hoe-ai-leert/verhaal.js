/* De stappen van het verhaal. Alles werkt op dezelfde machine: wat je in de ene stap doet, merk je in de volgende. */
(function () {
  'use strict';
  const N = window.Netwerk, M = window.Machine, $ = id => document.getElementById(id), KLAAR = 16000;
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches, duizend = n => n.toLocaleString('nl-NL');
  const f1 = n => Number(n.toFixed(1)), willekeurig = rij => rij[Math.floor(Math.random() * rij.length)];
  let bezig = null, geleerd = null; // geleerd: een kopie van het netwerk op zijn best, om naar terug te gaan

  const cijferknoppen = (id, f) => { $(id).innerHTML = Array.from({ length: 10 }, (_, k) => `<button type="button" data-k="${k}">${k}</button>`).join(''); $(id).addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) f(Number(k.dataset.k)); }); };
  const druk = (id, test) => [...$(id).children].forEach(k => k.setAttribute('aria-pressed', test(k)));

  // Doet elke beeldwissel een stukje werk, tot er niets over is. stop() maakt het netjes af.
  function draai(werk, na) {
    stop();
    const klus = bezig = { na }; let i = 0;
    (function lus() { if (bezig !== klus) return; if (werk(i++)) requestAnimationFrame(lus); else { bezig = null; na(); } })();
  }
  function stop() { const k = bezig; bezig = null; if (k) k.na(); }

  /* ---- de muur met handschriften ---- */
  function muur(doek, cijfer, vanaf = 0) {
    const kol = 14, rij = 5, z = 4, g = doek.getContext('2d'), los = document.createElement('canvas'); los.width = los.height = 14;
    doek.width = kol * 17 * z; doek.height = rij * 17 * z; g.imageSmoothingEnabled = true;
    M.oefen.filter(v => v.y === cijfer).slice(vanaf, vanaf + kol * rij).forEach((v, i) => {
      M.inkt(los.getContext('2d'), v.x);
      g.drawImage(los, (i % kol * 17 + 1.5) * z, (Math.floor(i / kol) * 17 + 1.5) * z, 14 * z, 14 * z);
    });
  }
  const kiesMuur = k => { muur($('muur'), k); $('muur').setAttribute('aria-label', `Zeventig keer een ${k} uit de oefenvoorbeelden.`); druk('muur-kies', b => Number(b.dataset.k) === k); };
  cijferknoppen('muur-kies', kiesMuur);

  /* ---- één cel als sjabloon ---- */
  const w = new Float32Array(N.IN), raster = $('raster').getContext('2d');
  const MEERVOUD = { 0: 'nullen', 1: 'enen', 3: 'drieën', 4: 'vieren', 8: 'achten', 9: 'negens' };
  let paar = [0, 1], kwast = 1, verft = false;
  const som = x => { let s = 0; for (let i = 0; i < N.IN; i++) s += w[i] * x[i]; return s; };
  const uitPaar = set => set.filter(v => paar.includes(v.y));
  // De grens tussen ja en nee: de plek waar de oefencijfers het best uit elkaar vallen.
  function grens() {
    const r = uitPaar(M.oefen).map(v => [som(v.x), v.y === paar[0]]).sort((a, b) => a[0] - b[0]);
    let goed = r.filter(v => v[1]).length, top = goed, bij = r[0][0] - 1;
    r.forEach(([s, ja], i) => { goed += ja ? -1 : 1; const volgende = r[i + 1]; if (goed > top && (!volgende || volgende[0] > s)) { top = goed; bij = volgende ? (s + volgende[0]) / 2 : s + 1; } });
    return bij;
  }
  function tekenRaster() {
    const los = document.createElement('canvas'); los.width = los.height = 14;
    M.verf(los.getContext('2d'), w, null, 0.05);
    raster.imageSmoothingEnabled = false; raster.drawImage(los, 0, 0, 336, 336);
    raster.strokeStyle = '#18245c33'; raster.beginPath();
    for (let i = 1; i < 14; i++) { raster.moveTo(i * 24, 0); raster.lineTo(i * 24, 336); raster.moveTo(0, i * 24); raster.lineTo(336, i * 24); }
    raster.stroke();
  }
  function keurCel() {
    tekenRaster();
    const leeg = w.every(v => !v), [a, b] = paar;
    if (leeg) { $('verdeling').innerHTML = `<text x="220" y="65" text-anchor="middle">Kleur een paar hokjes: dan verschijnen hier 200 examencijfers.</text>`; $('u-cel').textContent = 'Het sjabloon is nog leeg, dus de cel kan de twee cijfers niet uit elkaar houden.'; return; }
    const t = grens(), r = uitPaar(M.examen).map(v => [som(v.x), v.y]), wijd = Math.max(0.01, ...r.map(v => Math.abs(v[0] - t))),
      gem = y => { const q = r.filter(v => v[1] === y); return q.reduce((s, v) => s + v[0], 0) / q.length; };
    let goed = 0;
    const vol = {}, stippen = r.map(([s, y]) => {
      const ja = s > t, klopt = ja === (y === a), x = 220 + (s - t) / wijd * 190, vak = `${y}${Math.round(x / 7)}`, n = vol[vak] = (vol[vak] || 0) + 1; if (klopt) goed++;
      const h = Math.min(n, 7) - 1;
      return `<circle cx="${f1(Math.round(x / 7) * 7)}" cy="${y === a ? 64 - h * 5.4 : 82 + h * 5.4}" r="2.9" fill="${klopt ? '#6f7fd0' : '#ef6a1a'}"${klopt ? '' : ' stroke="#18245c"'}/>`;
    }).join('');
    $('verdeling').innerHTML = `<path d="M220 4V116" stroke="#18245c" stroke-width="2"/><path d="M24 73H432" stroke="#18245c" stroke-opacity=".25"/>${stippen}<text x="210" y="15" text-anchor="end">cel zegt nee</text><text x="230" y="15">cel zegt ja</text><text x="8" y="66" class="vet">${a}</text><text x="8" y="90" class="vet">${b}</text>`;
    const p = Math.round(goed / r.length * 100);
    $('u-cel').textContent = `${goed} van de ${r.length} goed. ` + (gem(a) < gem(b) ? `De cel geeft een ${b} een hogere score dan een ${a}. Wissel oranje en blauw om.` : p < 60 ? `Dat is nauwelijks beter dan gokken. Kleur hokjes waar bij een ${a} wel inkt ligt en bij een ${b} niet.` : p < 80 ? `Voeg blauwe hokjes toe waar juist een ${b} inkt heeft, dan gaan de groepen verder uit elkaar.` : p < 95 ? 'De oranje stippen zijn de vergissingen. Die liggen meestal dicht bij de grens.' : 'Deze cel houdt de twee cijfers bijna altijd goed uit elkaar.');
  }
  function kiesPaar(a, b) {
    paar = [a, b]; w.fill(0);
    $('cel-opdracht').textContent = `Kleur een sjabloon dat ja zegt bij een ${a} en nee bij een ${b}. Maak hokjes oranje waar vooral een ${a} inkt heeft, en blauw waar vooral een ${b} inkt heeft. De twee kleine plaatjes laten zien waar dat is.`;
    [['a', a], ['b', b]].forEach(([l, k]) => {
      const alle = M.oefen.filter(v => v.y === k), gem = new Float32Array(N.IN);
      alle.forEach(v => { for (let i = 0; i < N.IN; i++) gem[i] += v.x[i] / alle.length * 1.3; });
      const g = $('gem-' + l).getContext('2d'); g.clearRect(0, 0, 14, 14); M.inkt(g, gem.map(v => Math.min(1, v))); $(`gem-${l}-t`).textContent = `gemiddelde van alle ${MEERVOUD[k]}`;
    });
    druk('cel-paar', k => k.dataset.paar === `${a},${b}`); keurCel();
  }
  $('cel-paar').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { stop(); kiesPaar(...k.dataset.paar.split(',').map(Number)); } });
  $('kwast').addEventListener('click', e => { const k = e.target.closest('button'); if (k) { kwast = Number(k.dataset.w); druk('kwast', b => b === k); } });
  function strijk(e) {
    const r = $('raster').getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 14), y = Math.floor((e.clientY - r.top) / r.height * 14);
    if (x < 0 || y < 0 || x > 13 || y > 13 || w[y * 14 + x] === kwast) return;
    w[y * 14 + x] = kwast; keurCel();
  }
  $('raster').addEventListener('pointerdown', e => {
    e.preventDefault(); stop(); verft = true; try { $('raster').setPointerCapture(e.pointerId); } catch { /* geen vangst nodig */ }
    const top = Math.max(...w.map(Math.abs)); if (top && top !== 1) for (let i = 0; i < N.IN; i++) w[i] /= top; // na het leren: weer op dezelfde schaal als de kwast
    strijk(e);
  });
  $('raster').addEventListener('pointermove', e => { if (verft) strijk(e); });
  for (const t of ['pointerup', 'pointercancel']) $('raster').addEventListener(t, () => { verft = false; });
  $('cel-leeg').addEventListener('click', () => { stop(); w.fill(0); keurCel(); });
  $('cel-leer').addEventListener('click', () => {
    const set = uitPaar(M.oefen); let b = 0; w.fill(0);
    draai(i => {
      for (let n = 0; n < (rustig ? 4000 : Math.min(40, 1 + i / 4)); n++) {
        const v = willekeurig(set), fout = 1 / (1 + Math.exp(-som(v.x) - b)) - (v.y === paar[0] ? 1 : 0);
        for (let j = 0; j < N.IN; j++) w[j] -= 0.05 * (fout * v.x[j] + 0.002 * w[j]);
        b -= 0.05 * fout;
      }
      if (i % 4 === 0) keurCel(); return i < (rustig ? 0 : 200);
    }, keurCel);
  });

  /* ---- het hele netwerk laten oefenen ---- */
  let punten = [];
  function lijn() {
    const X = n => 44 + n / KLAAR * 380, Y = d => 172 - d * 150, p = punten.map(([n, d]) => `${f1(X(Math.min(n, KLAAR)))} ${f1(Y(d))}`), eind = punten.at(-1);
    $('lijn').innerHTML = [0, 0.5, 1].map(d => `<path d="M44 ${Y(d)}H424" stroke="#18245c" stroke-opacity="${d ? 0.18 : 1}"/><text x="38" y="${Y(d) + 5}" text-anchor="end">${d * 100}</text>`).join('') +
      `<path d="M44 ${Y(0.1)}H424" stroke="#18245c" stroke-dasharray="3 5"/><text x="424" y="${Y(0.1) - 6}" text-anchor="end">gokken</text>` +
      `<text x="44" y="192" >0</text><text x="${X(8000)}" y="192" text-anchor="middle">8.000</text><text x="424" y="192" text-anchor="end">16.000 voorbeelden</text><text x="50" y="15">goed op het examen, van de 100</text>` +
      (p.length ? `<path d="M${p.join('L')}" fill="none" stroke="#2a45c2" stroke-width="3" stroke-linejoin="round"/><circle cx="${p.at(-1).split(' ')[0]}" cy="${p.at(-1).split(' ')[1]}" r="6" fill="#ff9a5c" stroke="#18245c" stroke-width="2"/>` : '');
    return eind;
  }
  const meet = () => { const u = M.neemExamen(); punten.push([M.net.gezien, u.deel]); lijn(); return u; };
  function poort() {
    const kan = M.net.gezien >= 8000;
    document.querySelectorAll('.eerst').forEach(d => { if (kan) d.replaceChildren(); else if (!d.firstChild) { d.innerHTML = '<p>Voor dit onderdeel moet het netwerk eerst genoeg geoefend hebben. Dat is nog niet gebeurd.</p><button type="button">Oefen nu met 16.000 voorbeelden</button>'; d.lastChild.addEventListener('click', oefenDoor); } });
    ['stapel-leer', 'meng'].forEach(id => { $(id).disabled = !kan; }); document.querySelectorAll('#was button, .herstel').forEach(k => { k.disabled = !kan; });
    $('leer-door').textContent = bezig?.oefent ? 'Stop even' : M.net.gezien >= KLAAR ? 'Klaar met oefenen' : 'Laat het oefenen'; $('leer-door').disabled = M.net.gezien >= KLAAR && !bezig?.oefent; $('leer-1').disabled = M.net.gezien >= KLAAR;
  }
  function oefenDoor() {
    if (M.net.gezien >= KLAAR) return;
    const eigen = M.vanJou; M.onthoudVorig(null);
    draai(i => {
      const net = M.net, per = rustig ? 1000 : Math.min(60, Math.ceil(Math.exp(i / 60))); let v;
      for (let n = 0; n < per && net.gezien < KLAAR; n++) { v = willekeurig(M.oefen); N.leer(net, v.x, v.y, M.stap(net.gezien)); }
      if (!eigen && !rustig) { M.toonVoorbeeld(v); $('zegt').textContent = 'Het oefent…'; }
      if (i % 3 === 0) M.teken(); if (i % 8 === 0) meet();
      $('u-leer').textContent = `${duizend(net.gezien)} voorbeelden gezien. Examen: ${Math.round(M.uitslag.deel * 100)} van de 100 goed.`;
      return net.gezien < KLAAR;
    }, () => {
      const u = meet(); $('u-leer').textContent = `${duizend(M.net.gezien)} voorbeelden gezien. Examen: ${Math.round(u.deel * 100)} van de 100 goed.`;
      if (M.net.gezien >= 8000) geleerd = { net: N.kopie(M.net), uitslag: u };
      if (M.vanJou) M.lees(); else M.wis();
      poort();
    });
    if (bezig) bezig.oefent = true; poort();
  }
  $('leer-door').addEventListener('click', () => { if (bezig?.oefent) { stop(); poort(); } else oefenDoor(); });
  $('leer-1').addEventListener('click', () => {
    stop();
    const v = willekeurig(M.oefen), net = M.net; M.onthoudVorig(null); M.toonVoorbeeld(v);
    const zei = N.kijk(net, v.x), p = Math.round(net.uit[v.y] * 100);
    N.leer(net, v.x, v.y, M.stap(net.gezien)); N.kijk(net, v.x);
    const q = Math.round(net.uit[v.y] * 100); M.teken(); meet();
    $('u-leer').textContent = `Dit was een ${v.y}. Het netwerk zei ${zei}${zei === v.y ? ', dus goed' : ', dus fout'}. ` + (q > p ? `Door de bijstelling ging de kans die het aan de ${v.y} geeft van ${p} naar ${q} procent.` : 'De gewichten veranderden nauwelijks.');
    $('zegt').textContent = `Voorbeeld ${duizend(net.gezien)}: een ${v.y}.`; poort();
  });
  $('leer-leeg').addEventListener('click', () => {
    stop(); geleerd = null; punten = []; M.onthoudVorig(null); M.wis(); M.net = N.maak(Date.now() % 1e9); leegStapel(); meet();
    $('u-leer').textContent = 'Een nieuw netwerk, met andere toevallige gewichten.'; poort();
  });
  M.bij('pauze', () => { if (bezig?.oefent) stop(); });

  /* ---- jouw handschrift ---- */
  let mijn = [];
  function leegStapel() { mijn = []; $('mijn').replaceChildren(); $('u-mijn').textContent = 'Nog geen eigen voorbeelden.'; }
  cijferknoppen('was', k => {
    if (!M.vanJou || !M.kijkt) { $('u-mijn').textContent = 'Schrijf eerst een cijfer op het blok.'; return; }
    stop();
    const x = M.kijkt.slice(), zei = N.kijk(M.net, x), net = N.kopie(M.net), f = document.createElement('figure'), c = document.createElement('canvas'), voor = M.uitslag;
    mijn.push({ x, y: k }); c.width = c.height = 14; M.inkt(c.getContext('2d'), x); f.append(c, String(k)); $('mijn').append(f);
    const meng = $('meng').checked;
    M.onthoudVorig(geleerd.uitslag);
    for (let i = 0; i < 20 * mijn.length; i++) {
      const v = mijn[i % mijn.length]; N.leer(net, v.x, v.y, meng ? 0.006 : 0.02);
      if (meng) for (let j = 0; j < 9; j++) { const o = willekeurig(M.oefen); N.leer(net, o.x, o.y, 0.006); }
    }
    M.net = net; const u = M.neemExamen(), nu = N.kijk(net, x); M.teken();
    let laagst = 0; u.per.forEach((p, i) => { if (p - geleerd.uitslag.per[i] < u.per[laagst] - geleerd.uitslag.per[laagst]) laagst = i; });
    const verlies = Math.round((geleerd.uitslag.per[laagst] - u.per[laagst]) * 100), n = mijn.length;
    $('u-mijn').textContent = `${n === 1 ? 'Eén voorbeeld' : n + ' voorbeelden'} van jou toegevoegd. ${nu === k ? (zei === k ? `Het las deze ${k} al goed.` : `Deze las het als ${zei}, nu als ${k}.`) : `Het leest deze nog steeds als ${nu}. Voeg er nog een toe.`} ${verlies > 4 ? `Op het examen gaat de ${laagst} nu slechter: van elke 100 leest het er ${verlies} minder goed dan eerst.` : 'De andere cijfers leest het nog ongeveer even goed.'}`;
  });
  document.querySelectorAll('.herstel').forEach(k => k.addEventListener('click', () => {
    if (!geleerd) return; stop(); leegStapel(); M.onthoudVorig(null); M.net = N.kopie(geleerd.net); M.neemExamen();
    $('u-stapel').textContent = 'Het netwerk is weer zoals na het oefenen.';
  }));

  /* ---- vergeten ---- */
  const op = new Set([5, 6, 7, 8, 9]);
  const opStapel = () => druk('stapel-kies', b => op.has(Number(b.dataset.k)));
  cijferknoppen('stapel-kies', k => { if (op.has(k)) { if (op.size > 1) op.delete(k); } else op.add(k); opStapel(); $('u-stapel').textContent = `Gekozen: ${[...op].sort().join(', ')}. Druk op ‘Oefen 2.000 keer’ om te beginnen.`; });
  $('stapel-leer').addEventListener('click', () => {
    if (!geleerd) return;
    const stapel = M.oefen.filter(v => op.has(v.y)), rest = M.oefen.filter(v => !op.has(v.y)), oud = $('oud').checked && rest.length;
    let n = 0, laatst; const net = M.net; M.onthoudVorig(M.neemExamen()); const voor = M.uitslag, eigen = M.vanJou;
    draai(i => {
      for (let j = 0; j < (rustig ? 2000 : 12); j++, n++) { laatst = willekeurig(oud && n % 10 === 0 ? rest : stapel); N.leer(net, laatst.x, laatst.y, 0.02); }
      if (!eigen && !rustig) M.toonVoorbeeld(laatst); if (i % 3 === 0) { M.teken(); M.neemExamen(); }
      $('u-stapel').textContent = `${duizend(Math.min(n, 2000))} keer geoefend…`; return n < 2000;
    }, () => {
      const u = M.neemExamen(), gem = (t, f) => { const r = t.per.filter((_, k) => f(k)); return Math.round(r.reduce((a, b) => a + b, 0) / r.length * 100); };
      $('u-stapel').textContent = `Geoefende cijfers: van ${gem(voor, k => op.has(k))} naar ${gem(u, k => op.has(k))} van de 100 goed.` + (rest.length ? ` Niet geoefend: van ${gem(voor, k => !op.has(k))} naar ${gem(u, k => !op.has(k))}.` : '');
      if (eigen) M.lees(); else M.wis();
    });
  });

  /* ---- wat de tekst zegt bij elke tekening ---- */
  M.bij('gezien', (g, p) => {
    if (M.net.gezien < 8000) { $('u-leeg').textContent = `Het netwerk antwoordt ${g} en is daar ${p} procent zeker van. Het heeft nog niet genoeg geoefend, dus op dit antwoord kun je niet vertrouwen.`; return; }
    $('u-leeg').textContent = `Het netwerk antwoordt ${g} en is daar ${p} procent zeker van. Het heeft nu met ${duizend(M.net.gezien)} voorbeelden geoefend.`;
    $('u-een').textContent = g === 1 ? `Het netwerk leest een 1 en is daar ${p} procent zeker van. Maak de aanloop langer en laat hem lager beginnen, dan leest het vaker een 9.` : `Het netwerk leest een ${g} en is daar ${p} procent zeker van.${g === 9 ? ' Een 1 met een lange aanloop komt in de oefenvoorbeelden nauwelijks voor.' : ''}`;
    $('u-zeker').textContent = `Het netwerk antwoordt ${g} en is daar ${p} procent zeker van. Het moet een cijfer kiezen, ook als je iets anders tekende.`;
  });

  M.klaar.then(() => { kiesMuur(4); muur($('enen'), 1); kiesPaar(0, 1); opStapel(); meet(); poort(); });
})();
