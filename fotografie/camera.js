/* De camera met drie knoppen. Staat twee keer op de pagina: bovenaan om te spelen, onderaan met opdrachten.
   Vaste kleuren op de hele pagina: paars = diafragma, oranje = sluitertijd, groen = ISO, geel = licht en scherpstellen. */
(function () {
  'use strict';
  const F = window.Foto, { $, nl } = F, A = window.Tafereel.AFSTAND;
  const LICHTNAAM = { zon: 'Volle zon', bewolkt: 'Bewolkt', schemer: 'Schemering', avond: 'Avond' }, SCHERP = { 1.5: 'Tulpen', 5: 'Fietser', 40: 'Gevels' };
  const wacht = {}; // tekenen: grof tijdens het schuiven, daarna scherp
  F.teken = (id, doek, o, snel) => { const w = wacht[id] || (wacht[id] = {}); clearTimeout(w.t); cancelAnimationFrame(w.r); w.r = requestAnimationFrame(() => F.foto(doek, { ...o, schaal: snel ? 0.45 : 1 })); if (snel) w.t = setTimeout(() => F.foto(doek, o), 170); };

  // lamellen: zeven blaadjes met een gat dat meeschaalt
  const lamellen = q => { const r = 6 + 34 * q, p = Array.from({ length: 7 }, (_, i) => [50 + r * Math.cos(i / 7 * 6.2832), 50 + r * Math.sin(i / 7 * 6.2832)]); return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#5b3fd6"/>${p.map(([x, y], i) => { const [a, b] = p[(i + 1) % 7], l = Math.hypot(a - x, b - y) || 1, k = 46; return `<path d="M${x} ${y}L${x + (x - a) / l * k * (1 - q)} ${y + (y - b) / l * k * (1 - q)}" stroke="#b9abff" stroke-width="2.5"/>`; }).join('')}<polygon points="${p.map(q => q.join()).join(' ')}" fill="#fff3b8"/></svg>`; };
  const gordijn = q => `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="14" width="92" height="72" rx="5" fill="#d93f14"/><rect x="${50 - 42 * q}" y="20" width="${84 * q}" height="60" fill="#fff3b8"/></svg>`;
  const korrels = q => { let s = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="6" y="6" width="88" height="88" rx="6" fill="#0a7a4c"/>', z = 5; for (let i = 0; i < 64; i++) { z = z * 16807 % 2147483647; const v = 0.55 + (z / 2147483647 - 0.5) * q * 1.1; s += `<rect x="${12 + i % 8 * 9.6}" y="${12 + (i >> 3) * 9.6}" width="8.6" height="8.6" fill="#fff" opacity="${Math.max(0.03, Math.min(1, v)).toFixed(2)}"/>`; } return s + '</svg>'; };

  function camera(id, begin, opties = {}) {
    const el = $(id), st = { n: 1, t: 6, i: 0, licht: 'schemer', scherp: 1.5, statief: false, ...begin }, bewaard = [];
    const schuif = (k, naam, max) => `<div class="draai ${k}"><label for="${id}-${k}"><span class="teken"></span><span>${naam}</span><output id="${id}-o-${k}" for="${id}-${k}"></output></label><input type="range" id="${id}-${k}" min="0" max="${max}" step="1"><p class="gevolg"></p></div>`;
    el.innerHTML = `<div class="zoeker"><canvas role="img" aria-label="De foto die bij deze instelling hoort: tulpen vooraan, een voorbijrijdende fietser en gevels op de achtergrond."></canvas><img src="foto/venster.jpg" alt="Tulpen vooraan, een fietser en gevels op de achtergrond." width="1200" height="800">
      <div class="meter" aria-hidden="true">${[-3, -2, -1, 0, 1, 2, 3].map(x => `<i style="left:${(x + 3) / 6 * 100}%">${x > 0 ? '+' + x : x < 0 ? '−' + -x : '0'}</i>`).join('')}<b></b></div></div>
      <div class="knoppenkast">${schuif('n', 'Diafragma', 7)}${schuif('t', 'Sluitertijd', 17)}${schuif('i', 'ISO', 8)}</div>
      <div class="rest"><div class="keuzes"><div role="group" aria-label="Hoeveel licht er is"><span>Licht</span>${Object.entries(LICHTNAAM).map(([k, n]) => `<button type="button" data-licht="${k}">${n}</button>`).join('')}</div>
      <div role="group" aria-label="Waarop je scherpstelt"><span>Scherp op</span>${[1.5, 5, 40].map(k => `<button type="button" data-scherp="${k}">${SCHERP[k]}</button>`).join('')}</div>
      <div role="group" aria-label="Hulp"><span>Hulp</span><button type="button" data-doe="statief">Statief</button><button type="button" data-doe="auto">Laat de camera kiezen</button>${opties.opdrachten ? '' : '<button type="button" class="groot" data-doe="bewaar">Bewaar deze foto</button>'}</div></div>
      <p class="uitkomst" aria-live="polite"></p></div>${opties.opdrachten ? '' : '<div class="strook" hidden></div>'}`;
    const doek = el.querySelector('canvas'), q = s => el.querySelector(s), S = { n: $(`${id}-n`), t: $(`${id}-t`), i: $(`${id}-i`) };
    const o = () => ({ N: F.N(st.n), t: F.t(st.t), iso: F.iso(st.i), licht: st.licht, scherp: st.scherp, statief: st.statief });
    const maten = () => { const u = o(), sch = F.trilling(u.t, u.statief) * 1000; return { af: F.afwijking(u), veeg: F.veeg(u.t) * 1000, tril: sch, tulp: F.vlek(u.N, u.scherp, A.tulpen) / 0.036, fiets: F.vlek(u.N, u.scherp, A.fietser) / 0.036, gevel: F.vlek(u.N, u.scherp, A.gevels) / 0.036, grijs: 0.18 * F.VOL * 100 / u.iso }; };
    const tel = x => { const a = Math.round(Math.abs(x)); return a === 1 ? 'één stop' : a + ' stops'; };

    function toon(snel) {
      const u = o(), m = maten(); Object.entries(S).forEach(([k, s]) => { s.value = st[k]; }); const namen = { n: F.nNaam(st.n), t: F.tNaam(st.t), i: String(F.iso(st.i)) };
      for (const k in S) { $(`${id}-o-${k}`).textContent = namen[k]; S[k].setAttribute('aria-valuetext', namen[k]); }
      const zet = (k, svg, tekst) => { const d = q('.draai.' + k); d.querySelector('.teken').innerHTML = svg; d.querySelector('.gevolg').textContent = tekst; };
      zet('n', lamellen(1.414 / u.N), st.n < 2 ? 'Groot gat, veel licht. Weinig diepte is scherp.' : st.n < 5 ? 'Een middelgroot gat.' : 'Klein gat, weinig licht. Veel diepte is scherp.');
      zet('t', gordijn(0.06 + 0.94 * st.t / 17), st.t < 4 ? 'Kort, weinig licht. Beweging staat stil.' : st.t < 9 ? 'Beweging begint te vegen.' : 'Lang, veel licht. Beweging vloeit uit of verdwijnt.');
      zet('i', korrels(st.i / 8), st.i < 3 ? 'Weinig versterking, weinig ruis.' : st.i < 6 ? 'Meer versterking, zichtbare ruis.' : 'Sterke versterking, veel ruis.');
      el.querySelectorAll('[data-licht]').forEach(b => b.setAttribute('aria-pressed', b.dataset.licht === st.licht)); el.querySelectorAll('[data-scherp]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.scherp === st.scherp)); q('[data-doe=statief]').setAttribute('aria-pressed', st.statief);
      q('.meter b').style.left = `${(Math.max(-3.2, Math.min(3.2, m.af)) + 3) / 6 * 100}%`;
      const z = []; z.push(Math.abs(m.af) < 0.5 ? 'De belichting klopt.' : m.af < 0 ? `De foto is ${tel(m.af)} te donker.` : `De foto is ${tel(m.af)} te licht.`);
      if (m.tril > 6) z.push('Je kunt de camera niet zo lang stilhouden: alles is bewogen. Zet hem op een statief.'); else if (m.veeg > 1500) z.push('De fietser is al voorbij voor de foto klaar is. Alleen zijn lamp kan een spoor nalaten.'); else if (m.veeg > 650) z.push('De fietser is zo ver doorgereden dat er bijna niets van over is.'); else if (m.veeg > 60) z.push('De fietser is een veeg geworden.'); else if (m.veeg < 5 && m.fiets < 4) z.push('De fietser staat stil en scherp.'); else if (m.tulp < 1 && m.gevel > 12) z.push('De tulpen komen los van een zachte achtergrond.'); else if (Math.max(m.tulp, m.gevel) < 4) z.push('Van voorgrond tot gevel is alles vrijwel scherp.');
      if (st.i >= 5) z.push(`Door ISO ${F.iso(st.i)} zie je korrel.`); if (m.af > 1.5 && st.t === 0) z.push('Korter dan dit kan de sluiter niet. Kies een kleiner gat, of zet een donker filter op de lens.');
      q('.uitkomst').textContent = z.slice(0, 3).join(' '); F.teken(id, doek, u, snel); opties.na?.(st, m, u);
    }
    Object.entries(S).forEach(([k, s]) => s.addEventListener('input', () => { st[k] = +s.value; toon(true); }));
    // de programmastand: eerst een tijd die uit de hand kan, dan het gat, dan pas ISO
    function auto() { const ev = F.LICHT[st.licht].ev; let best = null; for (let i = 0; i < 9 && !best; i++) for (const [n, t] of [[4, 5], [5, 4], [4, 4], [6, 4], [6, 3], [7, 3], [3, 5], [2, 5], [1, 5], [0, 5], [0, 6], [1, 6]]) if (Math.abs(ev - F.evStand(F.N(n), F.t(t), F.iso(i))) < 0.5) { best = [n, t, i]; break; } if (best) [st.n, st.t, st.i] = best; }
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; if (b.dataset.licht) st.licht = b.dataset.licht; if (b.dataset.scherp) st.scherp = +b.dataset.scherp; if (b.dataset.doe === 'statief') st.statief = !st.statief; if (b.dataset.doe === 'auto') auto();
      if (b.dataset.doe === 'bewaar') { const k = document.createElement('canvas'); if (F.foto(k, { ...o(), breed: 420 })) { bewaard.push({ st: { ...st }, k }); if (bewaard.length > 5) bewaard.shift(); strook(); } return; }
      if (b.dataset.terug) Object.assign(st, bewaard[+b.dataset.terug].st); toon();
    });
    function strook() { const s = q('.strook'); s.hidden = false; s.replaceChildren(...bewaard.map((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.terug = i; const t = document.createElement('span'); t.textContent = `${F.nNaam(f.st.n)}  ${F.tNaam(f.st.t)}  ISO ${F.iso(f.st.i)}`; b.append(f.k, t); b.setAttribute('aria-label', 'Terug naar ' + t.textContent); return b; })); }
    doek.addEventListener('click', e => { const r = doek.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; st.scherp = (x < 0.38 && y > 0.25) || y > 0.87 ? 1.5 : x > 0.38 && x < 0.76 && y > 0.16 ? 5 : 40; toon(); });
    let br = 0; new ResizeObserver(() => { if (Math.abs(doek.clientWidth - br) > 1) { br = doek.clientWidth; toon(); } }).observe(doek); F.later.add(() => toon());
    return { st, toon, zet(x) { Object.assign(st, x); toon(); } };
  }

  camera('camera', {});

  /* opdrachten: elke controle meet wat het rekenmodel uitrekent, dus meer dan één antwoord is goed */
  const OPDRACHT = [
    { naam: 'Zet de fietser stil', wat: 'Een bewolkte dag, uit de hand. De fietser rijdt 18 kilometer per uur en moet messcherp op de foto.', licht: 'bewolkt', begin: { n: 5, t: 8, i: 0, scherp: 1.5 }, keur: (s, m) => [[m.veeg <= 3.5, 'De sluitertijd is nog te lang: de fietser veegt.'], [m.fiets < 3, 'De fietser zelf is niet scherp. Stel scherp op de fietser.']], goed: 'Stil en scherp. Bij zo’n korte tijd moest het gat verder open of de ISO omhoog.' },
    { naam: 'Maak de tulpen los', wat: 'Schemering. Alleen de tulpen scherp, de straat erachter zo zacht dat hij niet afleidt.', licht: 'schemer', begin: { n: 6, t: 9, i: 2, scherp: 40 }, keur: (s, m) => [[m.tulp < 1, 'De tulpen zelf zijn niet scherp.'], [m.gevel >= 16, 'De gevels zijn nog te goed te herkennen. Kies een groter gat.'], [m.tril < 2.5, 'De hele foto is bewogen.']], goed: 'De blik gaat naar de tulpen. Het grote gat gaf ook genoeg licht voor een korte tijd.' },
    { naam: 'Alles scherp', wat: 'Avond. Van de tulpen op anderhalve meter tot de gevels op veertig meter moet alles te lezen zijn.', licht: 'avond', begin: { n: 0, t: 6, i: 2, scherp: 1.5 }, keur: (s, m) => [[Math.max(m.tulp, m.gevel) < 4.5, 'Voor of achter is het nog zacht. Een klein gat helpt, en scherpstellen op de fietser ook, want die rijdt ertussenin.'], [m.tril < 2.5, 'De tijd is te lang om uit de hand te doen.'], [s.i <= 4, 'Het kan met minder ruis: kies een lagere ISO en een langere tijd.']], goed: 'Met een klein gat en een lange tijd op een statief is alles scherp wat stilstaat. Het nadeel is dat de fietser een veeg wordt of helemaal verdwijnt.' },
    { naam: 'Trek een streep licht', wat: 'Avond. De fietslamp moet een doorlopend spoor door de straat trekken, terwijl de straat scherp blijft.', licht: 'avond', begin: { n: 2, t: 5, i: 4, scherp: 40 }, keur: (s, m, u) => [[u.t >= 0.5, 'Het spoor is nog te kort. De fietser doet ongeveer driekwart seconde over het hele beeld. Kies dus een halve seconde of langer.'], [u.t <= 4, 'Zo lang hoeft niet: het spoor wordt ten opzichte van de straat steeds zwakker.'], [m.tril < 1, 'De hele foto is bewogen, omdat je de camera niet zo lang kunt stilhouden. Zet hem op een statief.'], [m.gevel < 4, 'De straat is niet scherp.']], goed: 'Doordat de sluiter lang openstaat, trekt de bewegende lamp een streep, terwijl de stilstaande straat scherp blijft.' },
    { naam: 'Avond, uit de hand', wat: 'Geen statief. Houd de ruis laag en de foto scherp op de tulpen.', licht: 'avond', begin: { n: 4, t: 3, i: 8, scherp: 1.5 }, keur: (s, m) => [[!s.statief, 'Zet het statief uit: deze foto maak je uit de hand.'], [m.tulp < 1, 'De tulpen zijn niet scherp.'], [m.tril < 2.5, 'Deze tijd houd je niet stil met de hand.'], [s.i <= 3, 'Er zit nog te veel ruis in.']], goed: 'Dit is een compromis: het gat staat ver open, de tijd is zo lang als je uit de hand kunt stilhouden en de ISO kon daardoor laag blijven.' }
  ];
  let nu = 0; const gehaald = new Set(), rij = $('opdrachten');
  rij.innerHTML = OPDRACHT.map((x, i) => `<button type="button" data-op="${i}"><b>${i + 1}</b>${x.naam}</button>`).join('');
  function keur(s, m, u) {
    const op = OPDRACHT[nu], fout = [...op.keur(s, m, u), [s.licht === op.licht, `Deze opdracht hoort bij ander licht: ${LICHTNAAM[op.licht].toLowerCase()}.`], [m.af > -0.75, 'De foto is nog te donker.'], [m.af < 0.75, 'De foto is nog te licht.']].filter(([ok]) => !ok).map(x => x[1]);
    if (!fout.length) gehaald.add(nu); $('op-wat').textContent = op.wat; $('op-oordeel').textContent = fout.length ? fout[0] : 'Gelukt. ' + op.goed; $('op-oordeel').classList.toggle('goed', !fout.length);
    rij.querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-pressed', i === nu); b.classList.toggle('klaar', gehaald.has(i)); b.querySelector('b').textContent = gehaald.has(i) ? '✓' : i + 1; });
  }
  const start = i => ({ statief: false, ...OPDRACHT[i].begin, licht: OPDRACHT[i].licht });
  const tweede = camera('camera2', start(0), { opdrachten: true, na: keur });
  rij.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; nu = +b.dataset.op; tweede.zet(start(nu)); });
})();
