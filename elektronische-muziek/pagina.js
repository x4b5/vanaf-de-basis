/* Bouwt uit stijlen.js alles wat over stijlen gaat: de platenbakken met hun paneel, de knoppen in de tekst, de lijn bovenaan, de stamboom en de balk onderaan. */
(function () {
  'use strict';
  const D = window.Draai, T = window.STIJLEN, K = window.Klank, { $, ring, hoes, VOLG } = window.Teken, NS = 'http://www.w3.org/2000/svg';
  const zachtNaam = n => n.replace('lektronische', 'lektro\u00adnische').replace('verschuiving', '\u00adverschuiving').replace('collage', '\u00adcollage').replace('Ruismachines', 'Ruis\u00admachines').replace('Chipmuziek', 'Chip\u00admuziek');
  const eigen = {}, stijl = id => eigen[id] || T.op[id], plek = {}; // eigen: stijlen waaraan de lezer zelf heeft gesleuteld
  const fam = s => T.FAMILIE[s.fam], zoek = (m, t) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(m + ' ' + t);
  const isNu = id => D.bezig && D.nu && D.nu.id === id || D.laadt && D.laadt.id === id;
  const speel = (id, opt) => isNu(id) && !opt ? D.stop() : D.speel(stijl(id), opt);

  /* ---- platenbak met paneel ---- */
  document.querySelectorAll('.bak').forEach(bak => {
    const ids = bak.dataset.h.trim().split(/\s+/).sort((a, b) => T.op[a].jaar - T.op[b].jaar), rij = document.createElement('div'), vak = document.createElement('div'); rij.className = 'hoezen'; rij.setAttribute('role', 'group'); rij.setAttribute('aria-label', 'Kies een stijl'); vak.className = 'hoesvak vast'; bak.append(rij, vak);
    rij.innerHTML = ids.map(id => { const s = T.op[id]; return `<button type="button" data-id="${id}" aria-pressed="false">${hoes(s)}<b>${zachtNaam(s.naam)}</b><span>${s.jaar}</span></button>`; }).join('');
    const b = { ids, rij, vak, id: null, maat: 0 }; ids.forEach(id => { plek[id] = b; });
    b.kies = id => { b.id = id; b.maat = 0; [...rij.children].forEach(k => k.setAttribute('aria-pressed', k.dataset.id === id)); paneel(b); };
    rij.addEventListener('click', e => { const k = e.target.closest('[data-id]'); if (!k) return; const id = k.dataset.id; if (b.id !== id) b.kies(id); else if (isNu(id)) { D.stop(); return; } D.speel(stijl(id)); });
    vak.addEventListener('click', e => { const k = e.target.closest('button, .vakje'); if (!k) return; if (k.classList.contains('vakje')) zet(b, k); else if (k.dataset.naar) ga(k.dataset.naar); else if (k.dataset.laag) { if (isNu(b.id)) D.demp(k.dataset.laag, D.uit.has(k.dataset.laag)); else D.speel(stijl(b.id)); } else if (k.classList.contains('speel')) speel(b.id); else if (k.classList.contains('terugzet')) { delete eigen[b.id]; paneel(b); if (isNu(b.id)) D.speel(stijl(b.id), { houd: true, tempo: D.tempo }); } });
    b.begin = bak.dataset.open || ids[0];
  });
  const wijzer = '<g class="wijzer"><path d="M50 50V2" stroke="#fff" stroke-width="1.2"/><circle cx="50" cy="3.5" r="2.4" fill="#fff"/></g>';
  function paneel(b) {
    const s = stijl(b.id), k = T.kinderen(b.id), chip = id => `<button type="button" class="chip" data-naar="${id}" style="--f:${fam(T.op[id])[1]}">${T.op[id].naam}</button>`, slag = VOLG.some(v => Array.isArray(s.lagen[v]));
    b.vak.style.setProperty('--f', fam(s)[1]);
    b.vak.innerHTML = `<div class="hoesbeeld"><svg viewBox="0 0 100 100" role="img" aria-label="Eén maat van ${s.naam} als ringen, van buiten naar binnen: ${VOLG.filter(v => s.lagen[v]).map(v => T.NAAM[v].toLowerCase()).join(', ')}"></svg>
      <div class="lagen" role="group" aria-label="Lagen aan en uit">${VOLG.filter(v => s.lagen[v]).map(v => `<button type="button" data-laag="${v}" aria-pressed="true" style="--l:${T.KLEUR[v]}">${T.NAAM[v]}</button>`).join('')}</div>${slag ? `<p class="bij">Klik in de ring om slagen te zetten of weg te halen.${eigen[b.id] ? ' <button type="button" class="terugzet">Zet terug</button>' : ''}</p>` : ''}</div>
      <div class="hoestekst"><p class="soort">${fam(s)[0]}</p><h3>${s.naam}</h3><p class="waar">${s.jaar}, ${s.plek}. ${s.fam === 'lab' || s.fam === 'still' && s.tempo < 80 ? 'Geen vast tempo' : s.tempo + ' slagen per minuut'}.</p>
      <button type="button" class="hoor speel">Hoor ${s.naam}</button><p class="hoorje">${s.hoor}</p><p>${s.tekst}</p>
      <dl>${s.van.length ? `<div><dt>Komt voort uit</dt><dd>${s.van.map(chip).join('')}</dd></div>` : ''}${k.length ? `<div><dt>Leidde tot</dt><dd>${k.map(chip).join('')}</dd></div>` : ''}</dl>
      <p class="luister"><b>Luister naar het echte werk</b>${s.luister.map(([m, t, j]) => `<a href="${zoek(m, t)}" target="_blank" rel="noopener">${m}, <i>${t}</i>${j ? ` (${j})` : ''}</a>`).join('')}</p></div>`;
    b.svg = b.vak.querySelector('svg'); teken(b); bij();
  }
  const teken = b => { b.svg.innerHTML = ring(stijl(b.id), { groot: true, maat: b.maat }) + wijzer; b.wijs = b.svg.querySelector('.wijzer'); };
  /* een slag zetten of weghalen in de maat die nu te zien is */
  function zet(b, v) {
    const id = b.id, s = eigen[id] = eigen[id] || { ...T.op[id], lagen: JSON.parse(JSON.stringify(T.op[id].lagen)) }, S = K.maten(s), l = s.lagen[v.dataset.l], q = (b.maat * 16 + Number(v.dataset.i)) % S;
    l.forEach(r => { r[1] = Array.from({ length: S }, (_, i) => r[1][i % r[1].length]).join(''); }); const vol = l.some(r => r[1][q] !== '.'), zetIn = (r, c) => { r[1] = r[1].slice(0, q) + c + r[1].slice(q + 1); }; if (vol) l.forEach(r => zetIn(r, '.')); else zetIn(l[0], 'x');
    if (!b.vak.querySelector('.terugzet')) { const m = b.maat; paneel(b); b.maat = m; } teken(b); if (isNu(id)) D.speel(s, { houd: true, tempo: D.tempo });
  }
  const ga = (id, scrol = true) => { const b = plek[id]; if (!b) return; if (b.id !== id) b.kies(id); if (scrol) b.vak.scrollIntoView({ behavior: D.stil ? 'auto' : 'smooth', block: 'start' }); };

  /* ---- knoppen in de lopende tekst ---- */
  document.addEventListener('click', e => { const k = e.target.closest('button.s'); if (!k) return; const id = k.dataset.s; ga(id, false); speel(id); });

  /* ---- de lijn bovenaan ---- */
  const kop = $('kop-lijn'), eind = $('kop-eind'); let route = [], reis = 0;
  const EIND = ['hardtechno', 'amapiano', 'gabber', 'edm', 'trance2', 'dubstep', 'jungle', 'reggaeton', 'hyperpop', 'footwork', 'lofi'];
  eind.innerHTML = EIND.map(id => `<option value="${id}">${T.op[id].naam}</option>`).join('');
  const kopTekst = $('kop-tekst'), stapTekst = (id, i) => { const s = T.op[id]; kopTekst.innerHTML = `<b>${s.jaar}, ${s.plek}.</b> ${s.hoor}${i === route.length - 1 ? ' Hier ben je er.' : ''}`; };
  const maakLijn = () => { stopReis(); route = T.lijn(eind.value); kop.innerHTML = route.map(id => { const s = T.op[id]; return `<button type="button" data-id="${id}" aria-pressed="false">${hoes(s)}<b>${zachtNaam(s.naam)}</b><span>${s.jaar}</span></button>`; }).join(''); kop.style.setProperty('--n', route.length); const j = T.op[route[route.length - 1]].jaar - T.op[route[0]].jaar; kopTekst.innerHTML = `In ${route.length} stappen van ${T.op[route[0]].jaar} naar ${T.op[route[route.length - 1]].jaar}: ${j} jaar muziek in ${route.length * 6} seconden.`; };
  const stopReis = () => { clearTimeout(reis); reis = 0; $('kop-hoor').textContent = 'Hoor hoe het ontstond'; };
  const stap = async i => { const id = route[i], r = reis = -1; stapTekst(id, i); if (route[i + 1]) D.haal(T.op[route[i + 1]]); const aan = await D.speel(T.op[id]); if (!aan || reis !== r) return; reis = setTimeout(() => { if (i + 1 < route.length) stap(i + 1); else { D.stop(); stopReis(); } }, 6000); $('kop-hoor').textContent = 'Stop'; };
  $('kop-hoor').addEventListener('click', () => { if (reis) { stopReis(); D.stop(); } else stap(0); });
  kop.addEventListener('click', e => { const k = e.target.closest('[data-id]'); if (!k) return; stopReis(); const i = route.indexOf(k.dataset.id); stapTekst(route[i], i); speel(k.dataset.id); });
  eind.addEventListener('change', () => { if (D.bezig) D.stop(); maakLijn(); }); D.op(w => { if (w === 'stop' && reis) stopReis(); }); maakLijn();

  /* ---- de balk onderaan ---- */
  const balk = $('balk'), knop = $('b-speel'), naam = $('b-naam'), tempo = $('b-tempo'), lagen = $('b-lagen'); let laatst = null;
  knop.addEventListener('click', () => { if (D.bezig) D.stop(); else if (laatst) D.speel(laatst); });
  tempo.addEventListener('input', () => { $('b-o').textContent = tempo.value; D.zetTempo(Number(tempo.value)); });
  lagen.addEventListener('click', e => { const k = e.target.closest('[data-laag]'); if (k) D.demp(k.dataset.laag, D.uit.has(k.dataset.laag)); });
  $('b-over').addEventListener('click', () => { if (laatst && laatst.id) ga(laatst.id); else if (laatst && laatst.bron) laatst.bron.scrollIntoView({ behavior: D.stil ? 'auto' : 'smooth', block: 'center' }); });
  function bij() {
    const s = D.laadt || (D.bezig && D.nu), id = s && s.id;
    document.querySelectorAll('[data-id], button.s').forEach(k => k.classList.toggle('klinkt', !!id && (k.dataset.id || k.dataset.s) === id));
    new Set(Object.values(plek)).forEach(b => { if (!b.svg) return; const aan = !!id && b.id === id, k = b.vak.querySelector('.speel'); k.classList.toggle('klinkt', aan); k.textContent = aan ? (D.laadt ? 'Rekent de klank uit' : 'Stop') : 'Hoor ' + T.op[b.id].naam; b.vak.classList.toggle('draait', aan); b.vak.querySelectorAll('[data-laag]').forEach(l => l.setAttribute('aria-pressed', !aan || !D.uit.has(l.dataset.laag))); });
  }
  D.op(w => {
    bij(); const s = D.laadt || D.nu; if (!s) return; balk.hidden = false; document.body.classList.add('met-balk'); if (w === 'laadt' || w === 'speel') laatst = s;
    knop.textContent = D.bezig || D.laadt ? 'Stop' : 'Speel'; naam.innerHTML = s.id ? `<b>${s.naam}</b><span>${s.jaar}, ${s.plek}</span>` : `<b>Jouw proef</b><span>${s.titel || ''}</span>`; $('b-ring').innerHTML = s.id ? ring(s) : ''; $('b-ring').hidden = !s.id;
    $('b-tempovak').hidden = !s.lagen || !!s.bron; if (w === 'speel') { tempo.min = Math.round(s.tempo * 0.6); tempo.max = Math.round(s.tempo * 1.5); tempo.value = D.tempo; $('b-o').textContent = Math.round(D.tempo); }
    lagen.innerHTML = s.id ? VOLG.filter(v => s.lagen[v]).map(v => `<button type="button" data-laag="${v}" aria-pressed="${!D.uit.has(v)}" style="--l:${T.KLEUR[v]}">${T.NAAM[v]}</button>`).join('') : '';
  });
  /* de wijzers lopen mee zolang er iets klinkt */
  (function loop() { if (D.bezig && D.nu && D.nu.id) { const q = D.stap(), hoek = `rotate(${(q % 16) * 22.5} 50 50)`, b = plek[D.nu.id]; if (b && b.id === D.nu.id) { const m = Math.floor(q / 16); if (m !== b.maat) { b.maat = m; teken(b); } b.wijs.setAttribute('transform', hoek); } if (!D.stil) $('b-ring').style.transform = `rotate(${(q % 16) * 22.5}deg)`; } requestAnimationFrame(loop); })();

  new Set(Object.values(plek)).forEach(b => b.kies(b.begin));

  /* ---- de stamboom: de tijd loopt omlaag, elke familie heeft een baan ---- */
  const boom = $('stamboom-svg'), info = $('stamboom-info'), BAAN = ['still', 'lab', 'pop', 'techno', 'hard', 'house', 'breek', 'bas', 'wereld']; let gekozen = null, vorig = 0;
  const voor = id => { const s = new Set(), f = x => T.op[x].van.forEach(v => { if (!s.has(v)) { s.add(v); f(v); } }); f(id); return s; }, na = id => { const s = new Set(), f = x => T.kinderen(x).forEach(v => { if (!s.has(v)) { s.add(v); f(v); } }); f(id); return s; };
  function plant(altijd) {
    const B = boom.parentElement.clientWidth; if (!B || (!altijd && B === vorig)) return; vorig = B; const smal = B < 760, links = smal ? 0 : 52, w = (B - links) / 9, r = smal ? 13 : 17, G = smal ? 40 : 76, y = {}, laatst = {}, P = {}; let Y = smal ? 30 : 44, vj = 1913;
    T.lijst.forEach(s => { if (s.jaar !== vj) { Y += Math.min(smal ? 26 : 34, 12 + (s.jaar - vj) * 5); vj = s.jaar; } const yy = Math.max(Y, (laatst[s.fam] || -99) + G); laatst[s.fam] = yy; Y = Math.max(Y, yy - G * 0.9); P[s.id] = [links + (BAAN.indexOf(s.fam) + 0.5) * w, yy]; if (!(s.jaar in y)) y[s.jaar] = yy; });
    const H = Math.max(...Object.values(P).map(p => p[1])) + 50, jaren = [1913, 1939, 1948, 1957, 1968, 1973, 1978, 1982, 1987, 1991, 1995, 1999, 2004, 2010, 2016, 2021].filter(j => y[j]);
    let s = BAAN.map((f, i) => `<rect x="${links + i * w + 2}" y="0" width="${w - 4}" height="${H}" fill="${T.FAMILIE[f][1]}" opacity=".13"/>`).join('') + (smal ? '' : jaren.map(j => `<text x="0" y="${y[j] + 5}" class="jaar">${j}</text>`).join(''));
    T.lijst.forEach(k => k.van.forEach((v, i) => { const [x1, y1] = P[v], [x2, y2] = P[k.id], h = Math.max(14, (y2 - y1) * 0.45); s += `<path class="tak${i ? ' zij' : ''}" data-van="${v}" data-naar="${k.id}" d="M${x1} ${y1}C${x1} ${y1 + h} ${x2} ${y2 - h} ${x2} ${y2}" stroke="${fam(k)[1]}"/>`; }));
    T.lijst.forEach(k => { const [x, yy] = P[k.id], n = k.naam.length > 15 && k.naam.includes(' ') ? k.naam.replace(/ (?=[^ ]*$)/, '|').split('|') : [k.naam]; s += `<g class="knoop" data-id="${k.id}" tabindex="0" role="button" aria-label="${k.naam}, ${k.jaar}"><rect x="${x - w / 2}" y="${yy - G * 0.33}" width="${w}" height="${G * 0.9}" fill="transparent"/><g transform="translate(${x - r} ${yy - r}) scale(${r / 50})">${ring(k)}</g>${smal ? '' : n.map((q, i) => `<text x="${x}" y="${yy + r + 14 + i * 14}" text-anchor="middle">${q}</text>`).join('')}</g>`; });
    boom.setAttribute('viewBox', `0 0 ${B} ${H}`); boom.style.height = H + 'px'; boom.innerHTML = s; $('stamboom-kop').innerHTML = BAAN.map(f => `<span style="--f:${T.FAMILIE[f][1]}">${T.FAMILIE[f][0]}</span>`).join(''); $('stamboom-kop').style.paddingLeft = links + 'px'; licht(); bij();
  }
  function licht() {
    const a = gekozen && voor(gekozen), z = gekozen && na(gekozen), mee = id => !gekozen || id === gekozen || a.has(id) || z.has(id); boom.classList.toggle('keuze', !!gekozen);
    boom.querySelectorAll('.knoop').forEach(k => { k.classList.toggle('mee', mee(k.dataset.id)); k.classList.toggle('kern', k.dataset.id === gekozen); });
    boom.querySelectorAll('.tak').forEach(t => { const { van, naar } = t.dataset; t.classList.toggle('mee', !!gekozen && ((a.has(van) && (a.has(naar) || naar === gekozen)) || (z.has(naar) && (z.has(van) || van === gekozen)))); });
    if (gekozen) { const s = T.op[gekozen]; info.innerHTML = `<b>${s.naam}</b>, ${s.jaar}, ${s.plek}. ${a.size ? `${a.size} ${a.size === 1 ? 'stijl ging' : 'stijlen gingen'} eraan vooraf` : 'Een beginpunt'}, ${z.size || 'geen'} ${z.size === 1 ? 'nakomeling' : 'nakomelingen'}. <button type="button" class="lees">Lees erover</button>`; }
  }
  const kiesKnoop = k => { const id = k.dataset.id; if (gekozen === id && isNu(id)) { D.stop(); return; } gekozen = id; licht(); D.speel(stijl(id)); };
  boom.addEventListener('click', e => { const k = e.target.closest('.knoop'); if (k) kiesKnoop(k); else { gekozen = null; licht(); info.textContent = 'Kies een stijl.'; } });
  boom.addEventListener('keydown', e => { const k = e.target.closest('.knoop'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); kiesKnoop(k); } });
  info.addEventListener('click', e => { if (e.target.closest('.lees')) ga(gekozen); });
  addEventListener('resize', () => plant()); plant(); document.fonts?.ready.then(() => plant(true));
  document.querySelectorAll('[data-aantal]').forEach(e => { e.textContent = T.lijst.length; });
  window.Pagina = { ga, stijl, plek };
})();
