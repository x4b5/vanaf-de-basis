/* De verdieping: uitklapblokken, de knop die ze allemaal opent, en een kleine grafiek voor de rekenmodellen erin.
   Een tekening in een dicht blok heeft geen breedte. Daarom tekent model() pas als het blok open is. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), f1 = n => Number(n.toFixed(1));
  const komma = (n, c = 1) => n.toLocaleString('nl-NL', { minimumFractionDigits: c, maximumFractionDigits: c });

  /* knoppen: lijst van id's van schuiven en vinkjes. teken(waarden, svg) krijgt ze als getal of ja/nee. */
  function model(id, knoppen, teken) {
    const svg = $(id), lees = () => Object.fromEntries(knoppen.map(k => { const e = $(k); return [k, e.type === 'checkbox' ? e.checked : +e.value]; }));
    const doe = () => { if (svg.clientWidth) teken(lees(), svg); };
    knoppen.forEach(k => $(k).addEventListener('input', doe));
    let breed = 0; new ResizeObserver(() => { if (svg.clientWidth !== breed) { breed = svg.clientWidth; doe(); } }).observe(svg);
    return doe;
  }

  /* x en y: [laagste, hoogste]. xas en yas: [[waarde, tekst], ...]. lijnen: { p: [[x, y], ...], kleur, dik, streep, vlak }.
     punten: { x, y, kleur, tekst, anker, dx, dy, r }. logx en logy maken een as logaritmisch. */
  function grafiek(svg, { h = 260, x, y, xas = [], yas = [], lijnen = [], punten = [], logx, logy, links = 46, titel = '' }) {
    const w = svg.clientWidth, b = titel ? 30 : 14, o = 30, r = 16, schaal = (a, log) => v => log ? Math.log(v / a[0]) / Math.log(a[1] / a[0]) : (v - a[0]) / (a[1] - a[0]);
    const sx = schaal(x, logx), sy = schaal(y, logy), X = v => links + sx(v) * (w - links - r), Y = v => h - o - sy(v) * (h - o - b), naam = svg.id + '-knip';
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.style.height = h + 'px';
    let vrij = -99; // labels langs de as die niet naast elkaar passen, vallen weg
    const asx = xas.filter(([v, t], i) => { const b = t.length * 7, m = X(v) - (sx(v) > .96 ? b : sx(v) < .02 ? 0 : b / 2); const past = m > vrij + 4 && (i === xas.length - 1 || sx(v) > .96 || X(v) + b / 2 < X(xas[xas.length - 1][0]) - xas[xas.length - 1][1].length * 7); if (past) vrij = m + b; return past; });
    svg.innerHTML = `<clipPath id="${naam}"><rect x="${links}" y="${b - 3}" width="${w - links - r + 3}" height="${h - o - b + 6}"/></clipPath>` + (titel ? `<text x="4" y="17">${titel}</text>` : '') +
      yas.map(([v, t]) => `<path class="as" d="M${links} ${f1(Y(v))}H${w - r}"/><text x="${links - 7}" y="${f1(Y(v) + 4.5)}" text-anchor="end">${t}</text>`).join('') +
      asx.map(([v, t]) => `<text x="${f1(X(v))}" y="${h - 9}" text-anchor="${sx(v) > .96 ? 'end' : sx(v) < .02 ? 'start' : 'middle'}">${t}</text>`).join('') +
      `<g clip-path="url(#${naam})">` + lijnen.map(l => { const d = 'M' + l.p.map(q => f1(X(q[0])) + ' ' + f1(Y(q[1]))).join('L'); return (l.vlak ? `<path d="${d}L${f1(X(l.p[l.p.length - 1][0]))} ${h - o}L${f1(X(l.p[0][0]))} ${h - o}Z" fill="${l.kleur}" opacity=".28"/>` : '') + `<path d="${d}" fill="none" stroke="${l.kleur}" stroke-width="${l.dik || 4}" stroke-linejoin="round"${l.streep ? ' stroke-dasharray="7 6"' : ''}/>`; }).join('') + '</g>' +
      punten.map(p => `<circle cx="${f1(X(p.x))}" cy="${f1(Y(p.y))}" r="${p.r ?? 7}" fill="${p.kleur}" stroke="#1b1b2b" stroke-width="2.5"/>` + (p.tekst ? `<text class="vet" x="${f1(X(p.x) + (p.dx ?? 0))}" y="${f1(Y(p.y) + (p.dy ?? -14))}" text-anchor="${p.anker || 'middle'}">${p.tekst}</text>` : '')).join('');
    return { X, Y };
  }

  window.Diep = { model, grafiek, komma, f1, zet: (id, t) => { $(id).textContent = t; } };

  const diep = [...document.querySelectorAll('details.diep')], knop = $('alles-open');
  let wacht = 0;
  const bij = () => {
    const alles = diep.every(d => d.open);
    knop.setAttribute('aria-pressed', alles);
    knop.textContent = alles ? 'Klap alle verdieping dicht' : 'Klap alle verdieping open';
  };
  diep.forEach(d => d.addEventListener('toggle', () => { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(bij); }));
  knop.addEventListener('click', () => { const open = !diep.every(d => d.open); diep.forEach(d => { d.open = open; }); });
})();
