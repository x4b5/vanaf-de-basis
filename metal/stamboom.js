/* De stamboom: elke patch op zijn plek, met lijnen naar waar hij vandaan komt. Van links naar rechts loopt de tijd; op een telefoon van boven naar beneden.
   PLEK is [kolom, rij] per stijl. De ouders staan bij uit in stijlen.js. */
(function () {
  'use strict';
  const { $ } = window.Ger, Sp = window.Speler, S = window.STIJLEN, P = window.Patch, svg = $('boom'), kaart = $('boom-kaart');
  const PLEK = { blues: [0, 3], garage: [1, 2], bluesrock: [2, 4], hardrock: [3, 3], heavy: [3, 5], punk: [4, 1], klassiek: [4, 4], hardcore: [5, 1], nwobhm: [5, 4], speed: [6, 5], glam: [6, 2], thrash: [6, 3], doom: [6, 7], grind: [7, 1], industrial: [7, 2], death: [7, 4], power: [7, 6], prog: [7, 5], funk: [8, 1], grunge: [8, 2], groove: [8, 3], black: [8, 5], stoner: [8, 7], gothic: [8, 6], numetal: [9, 2], melodeath: [9, 4], folk: [9, 5], symfonisch: [9, 6], postmetal: [10, 7], metalcore: [10, 3], deathcore: [11, 4], djent: [11, 2], blackgaze: [11, 5] };
  const KOP = ['1951', '1964', '1967', '1969–70', '1976–78', '1980–81', '1982–84', '1987–88', '1990–92', '1994–96', '2000–02', '2006–10'];
  const KORT = { bluesrock: 'Bluesrock', heavy: 'Vroege metal', klassiek: 'Heavy metal', melodeath: 'Melodisch death', symfonisch: 'Symfonisch', gothic: 'Gothic', prog: 'Progressief', funk: 'Funk en rap', stoner: 'Stoner, sludge', blues: 'Blues', industrial: 'Industrial', groove: 'Groove', speed: 'Speed', glam: 'Glam', thrash: 'Thrash', doom: 'Doom', death: 'Death', power: 'Power', black: 'Black', folk: 'Folk', numetal: 'Nu metal' };
  let gekozen = 'heavy', vast = 0;
  const kind = id => S.filter(s => s.uit.includes(id)), op = (id, uit = new Set()) => { Sp.bij[id].uit.forEach(o => { if (!uit.has(o)) { uit.add(o); op(o, uit); } }); return uit; };
  function bouw() {
    const klein = svg.clientWidth < 760, B = klein ? 380 : 1240, H = klein ? 1000 : 760; vast = B; svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    const xy = id => { const [k, r] = PLEK[id]; return klein ? [58 + (r - 0.5) * 45, 46 + k * 80] : [54 + k * 102, 48 + (r - 0.5) * 101]; }, m = klein ? 42 : 58; let s = '';
    KOP.forEach((t, k) => { s += klein ? `<rect x="0" y="${6 + k * 80}" width="${B}" height="80" fill="${k % 2 ? '#d5e2f4' : '#e4edf9'}"/><text x="6" y="${26 + k * 80}" style="font-size:13px;font-weight:600">${t}</text>` : `<rect x="${3 + k * 102}" y="0" width="102" height="${H}" fill="${k % 2 ? '#d5e2f4' : '#e4edf9'}"/><text x="${54 + k * 102}" y="24" text-anchor="middle" style="font-size:15px;font-weight:600">${t}</text>`; });
    const voor = op(gekozen), na = new Set(kind(gekozen).map(k => k.id)), hoort = new Set([gekozen, ...voor, ...na]);
    const lijnen = S.flatMap(k => k.uit.map(o => { const [x1, y1] = xy(o), [x2, y2] = xy(k.id), aan = (hoort.has(k.id) && k.id !== gekozen && voor.has(k.id) && voor.has(o)) || k.id === gekozen || o === gekozen, d = klein ? `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}` : `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`; return [aan, `<path d="${d}" fill="none" stroke="${aan ? (o === gekozen ? '#e8402a' : '#141b33') : '#a9bddb'}" stroke-width="${aan ? 4.5 : 2}" ${aan ? '' : 'stroke-dasharray="7 5"'}/>`]; }));
    s += lijnen.sort((a, b) => a[0] - b[0]).map(l => l[1]).join('');
    S.forEach(st => { const [x, y] = xy(st.id), weg = !hoort.has(st.id); s += `<g class="tak${st.id === gekozen ? ' gekozen' : ''}" data-tak="${st.id}" role="button" tabindex="0" aria-pressed="${st.id === gekozen}" aria-label="${st.naam}, ${st.jaar}">${st.id === gekozen ? `<circle cx="${x}" cy="${y}" r="${m * 0.74}" fill="#ffc93c"/>` : ''}<g transform="translate(${x} ${y}) scale(${m / 104}) translate(-50 -50)" ${weg ? 'opacity=".5"' : ''}>${P.teken(st)}</g>${klein ? '' : naam(KORT[st.id] || st.naam, x, y + m / 2 + 17)}</g>`; });
    svg.innerHTML = s;
  }
  const naam = (t, x, y) => `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:14px;font-weight:600;paint-order:stroke;stroke:#e4edf9;stroke-width:5px;stroke-linejoin:round">${t}</text>`;
  function toon() {
    const s = Sp.bij[gekozen], k = kind(gekozen), knop = i => `<button type="button" class="verwant" data-tak="${i}">${P.svg(Sp.bij[i])}<span>${Sp.bij[i].naam}</span></button>`;
    kaart.innerHTML = `<div class="kaartkop">${P.svg(s)}<div><p class="wanneer">rond ${s.jaar}</p><h3>${s.naam}</h3><button type="button" class="hoor" data-stijl="${s.id}" aria-pressed="${!!(Sp.nu && Sp.nu.sleutel === s.id)}">Hoor de riff</button></div></div><p>${s.draai}</p><p><b>Luister naar:</b> ${s.hoor}</p><p><b>Namen:</b> ${s.wie}.</p>${s.uit.length ? `<div><b>Komt uit</b><div class="rij">${s.uit.map(knop).join('')}</div></div>` : ''}${k.length ? `<div><b>Leidt tot</b><div class="rij">${k.map(x => knop(x.id)).join('')}</div></div>` : '<p>In deze stamboom komt er geen andere stijl uit voort.</p>'}`;
  }
  const kies = id => { gekozen = id; bouw(); toon(); };
  svg.addEventListener('click', e => { const g = e.target.closest('[data-tak]'); if (g) kies(g.dataset.tak); }); kaart.addEventListener('click', e => { const g = e.target.closest('[data-tak]'); if (g) kies(g.dataset.tak); });
  svg.addEventListener('keydown', e => { const g = e.target.closest('[data-tak]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const id = g.dataset.tak; kies(id); svg.querySelector(`[data-tak="${id}"]`).focus(); } });
  // wat je elders afspeelt, licht hier op
  Sp.op(() => { if (Sp.nu && Sp.nu.id && Sp.nu.id !== gekozen) kies(Sp.nu.id); }); let was = 0; addEventListener('resize', () => { if (svg.clientWidth !== was) { was = svg.clientWidth; bouw(); } }); bouw(); toon();
})();
