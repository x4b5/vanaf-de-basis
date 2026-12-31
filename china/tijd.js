/* De ruggengraat: per tijdvak een kaart, een rij gebeurtenissen en een paneel. De gegevens staan in tijd-1.js tot en met tijd-3.js, de foto's in fotos.js. */
(function () {
  'use strict';
  const T = window.TIJD, G = window.GEBIEDEN, K = window.Kaart, FOTO = window.FOTOS, $ = id => document.getElementById(id);
  const CC = 'https://creativecommons.org/', LIC = { pd: ['publiek domein', ''], by2: ['CC BY 2.0', CC + 'licenses/by/2.0/deed.nl'], bysa2: ['CC BY-SA 2.0', CC + 'licenses/by-sa/2.0/deed.nl'], by3: ['CC BY 3.0', CC + 'licenses/by/3.0/deed.nl'], bysa3: ['CC BY-SA 3.0', CC + 'licenses/by-sa/3.0/deed.nl'], by4: ['CC BY 4.0', CC + 'licenses/by/4.0/deed.nl'], bysa4: ['CC BY-SA 4.0', CC + 'licenses/by-sa/4.0/deed.nl'], cc0: ['CC0', CC + 'publicdomain/zero/1.0/deed.nl'] };
  const SOORT = { m: ['Bestuur', 'M4 19V8l5 4 3-7 3 7 5-4v11z'], s: ['Strijd', 'M5 3l9 9 2-2 2 2-2 2 4 4-2 2-4-4-2 2-2-2 2-2-9-9z'], d: ['Denken en kunst', 'M20 3C13 5 8 10 7 15l2 2c5-1 10-6 11-14zM6 17c-2 0-2 3-4 3 3 2 7 1 6-1z'], t: ['Techniek en handel', 'M12 2a10 10 0 100 20 10 10 0 000-20zM8.5 8.500h7v7h-7z'], l: ['Gewoon leven', 'M12 3L2 12h3v9h5v-6h4v6h5v-9h3z'] };
  const icoon = s => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${SOORT[s][1]}"/></svg>`;
  const fotoHtml = k => { const p = FOTO[k], [l, u] = LIC[p.lic]; return `<img src="foto/${k}.jpg" width="${p.b}" height="${p.h}" alt="${p.alt}" loading="lazy"><figcaption>${p.bij} Beeld: <a href="${p.bron}" target="_blank" rel="noopener">${p.maker}</a>, ${u ? `<a href="${u}" target="_blank" rel="noopener">${l}</a>` : l}, verkleind.</figcaption>`; };
  const wanneer = s => s[1] || K.jaar(s[0], true);
  const botsHtml = b => `<div class="bots"><p class="bots-kop">Hier lopen de verhalen uiteen</p>${b.map(([w, z]) => `<div><b>${w}</b><p>${z}</p></div>`).join('')}</div>`;

  const toon = {}, teken = [];
  T.forEach(t => {
    const el = $('vak-' + t.id);
    el.innerHTML = `<h2><span>${t.van}</span>${t.titel}</h2><p>${t.intro}</p>
    <div class="jaren" role="group" aria-label="Gebeurtenissen, ${t.van}">${t.stappen.map((s, i) => `<button type="button" data-i="${i}" data-s="${s[5]}"><span>${icoon(s[5])}<b>${wanneer(s)}</b></span>${s[2]}</button>`).join('')}</div>
    <div class="tijdvak vast"><div class="woord"><p class="soort"></p><h3></h3><p class="waar"></p><p class="verhaal"></p><div class="botsplek"></div><div class="rij stapknop"><button type="button" class="terugstap">Vorige</button><button type="button" class="hoofd volgstap">Volgende</button></div></div>
    <div class="kijk"><figure class="kaartvak"><svg></svg><figcaption></figcaption></figure><figure class="foto"></figure></div></div>
    <p class="slot">${t.slot}</p>`;
    const p = el.querySelector('.tijdvak'), q = s => p.querySelector(s), knop = [...el.querySelectorAll('.jaren button')]; let nu = 0;
    const kaart = () => { const s = t.stappen[nu]; if (!q('svg').clientWidth && el.clientWidth) return; K.teken(q('.kaartvak svg'), { i: K.beeld(s[0]), zicht: t.zicht, stip: s[4], naam: s[3].length < 26 ? s[3].split(',')[0] : '' }); };
    const laat = i => {
      nu = i; const s = t.stappen[i], g = G[K.beeld(s[0])], f = s[7] && FOTO[s[7]]; knop.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
      q('.soort').innerHTML = `${icoon(s[5])}${SOORT[s[5]][0]}`; q('h3').textContent = s[2]; q('.waar').textContent = `${wanneer(s)}. ${s[3]}`; q('.verhaal').innerHTML = s[6]; q('.botsplek').innerHTML = s[8] ? botsHtml(s[8]) : '';
      q('.kaartvak figcaption').innerHTML = `<b>Kaart: ${K.jaar(g.j)}.</b> ${g.kop}.`; q('.foto').hidden = !f; q('.foto').innerHTML = f ? fotoHtml(s[7]) : ''; q('.terugstap').disabled = !i; q('.volgstap').disabled = i === t.stappen.length - 1; kaart();
    };
    el.querySelector('.jaren').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) laat(+b.dataset.i); });
    q('.terugstap').addEventListener('click', () => laat(nu - 1)); q('.volgstap').addEventListener('click', () => laat(nu + 1));
    toon[t.id] = laat; teken.push(kaart); laat(0);
  });

  /* inhoud en soorten */
  $('vakken-lijst').innerHTML = T.map(t => `<a href="#vak-${t.id}"><b>${t.van}</b>${t.kort}</a>`).join('');
  const kies = $('soort-kies'); kies.innerHTML = '<button type="button" data-k="" aria-pressed="true">Alles</button>' + Object.entries(SOORT).map(([k, [n]]) => `<button type="button" data-k="${k}" aria-pressed="false">${icoon(k)}${n}</button>`).join('');
  kies.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; [...kies.children].forEach(c => c.setAttribute('aria-pressed', c === b)); document.querySelectorAll('.jaren button').forEach(c => c.classList.toggle('dof', !!k && c.dataset.s !== k)); $('soort-tekst').textContent = k ? `${T.reduce((n, t) => n + t.stappen.filter(s => s[5] === k).length, 0)} gebeurtenissen over ${SOORT[k][0].toLowerCase()} zijn gemarkeerd in alle tijdvakken hieronder. De andere kun je nog steeds openen.` : `${T.reduce((n, t) => n + t.stappen.length, 0)} gebeurtenissen in ${T.length} tijdvakken.`; });
  kies.firstChild.click();

  /* de kaart bovenaan */
  let i = K.beeld(-214), klok = 0; const schuif = $('kop-schuif'), svg = $('kop-kaart'); schuif.max = G.length - 1;
  const kop = n => { i = n; schuif.value = n; const g = G[n]; schuif.setAttribute('aria-valuetext', K.jaar(g.j)); $('kop-jaar').textContent = K.jaar(g.j); $('kop-kop').textContent = g.kop; $('kop-wie').textContent = g.wie; K.teken(svg, { i: n, zicht: svg.clientWidth < 480 ? [70, 40, 850] : [20, 20, 950], hoogte: svg.clientWidth < 480 ? 0.86 : 0.7 }); };
  const stop = () => { clearInterval(klok); klok = 0; $('kop-speel').textContent = 'Speel af'; };
  schuif.addEventListener('input', () => { stop(); kop(+schuif.value); });
  $('kop-speel').addEventListener('click', () => { if (klok) return stop(); if (i === G.length - 1) kop(0); $('kop-speel').textContent = 'Stop'; klok = setInterval(() => { if (i >= G.length - 1) return stop(); kop(i + 1); }, 2600); });
  $('kop-terug').addEventListener('click', () => { stop(); kop(Math.max(0, i - 1)); }); $('kop-verder').addEventListener('click', () => { stop(); kop(Math.min(G.length - 1, i + 1)); });
  $('kaart-uitleg').innerHTML = [['r', 'Zegt: wij regeren China'], ['b', 'Zegt dat ook, maar de heersers komen van de steppe of uit het noorden'], ['g', 'Anderen'], ['p', 'In handen van een land van overzee'], ['c', 'Communisten, vóór 1949']].map(([k, n]) => `<span><i style="background:${K.KLEUR[k]};border-color:${K.RAND[k]}"></i>${n}</span>`).join('') + '<span><i class="streep"></i>Het gebied dat de Volksrepubliek nu bestuurt</span>';
  kop(i);

  /* alle meningsverschillen bij elkaar */
  const B = T.flatMap(t => t.stappen.map((s, n) => ({ t, s, n }))).filter(o => o.s[8]), lijst = $('bots-lijst');
  lijst.innerHTML = B.map((o, n) => `<button type="button" data-n="${n}"><b>${wanneer(o.s)}</b>${o.s[2]}</button>`).join('');
  const laatBots = n => { const o = B[n]; [...lijst.children].forEach((c, m) => c.setAttribute('aria-pressed', m === n)); $('bots-veld').innerHTML = `<h3>${o.s[2]}</h3>${botsHtml(o.s[8])}<p><a href="#vak-${o.t.id}" data-v="${o.t.id}" data-n="${o.n}">Naar het hele verhaal, ${o.t.van}</a></p>`; };
  lijst.addEventListener('click', e => { const b = e.target.closest('button'); if (b) laatBots(+b.dataset.n); }); $('bots-veld').addEventListener('click', e => { const a = e.target.closest('[data-v]'); if (a) toon[a.dataset.v](+a.dataset.n); }); laatBots(0);
  $('bots-aantal').textContent = B.length;

  let wacht = 0; addEventListener('resize', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => { kop(i); teken.forEach(f => f()); }); });
})();
