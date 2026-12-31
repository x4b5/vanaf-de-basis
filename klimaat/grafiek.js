/* Lijngrafieken: assen, rooster, lijnen met een naam, vlakken en losse punten. Overgenomen uit energie/.
   lijnen: [{ f of pt, kleur, naam, bij: [x, y], kant }]   punten: [{ x, y, kleur, naam }]   vlakken: [{ van, tot, kleur, naam }] */
(function () {
  'use strict';
  window.tekenGrafiek = function (svg, { x: [x0, x1], y: [y0, y1], xas, yas, xnaam, ynaam, lijnen = [], punten = [], vlakken = [], stappen = 120 }) {
    const w = svg.clientWidth, h = svg.clientHeight; if (!w) return;
    const l = 64, r = w - 26, b = 38, o = h - 48, f = n => n.toFixed(1);
    const X = v => l + (v - x0) / (x1 - x0) * (r - l), Y = v => o - (v - y0) / (y1 - y0) * (o - b), tekst = (a, c, t, anker = 'middle', soort = '') => `<text x="${f(a)}" y="${f(c)}" text-anchor="${anker}" class="${soort}">${t}</text>`;
    let s = vlakken.map(v => `<rect x="${f(X(v.van))}" y="${b}" width="${f(X(v.tot) - X(v.van))}" height="${o - b}" fill="${v.kleur}"/>` + (v.naam ? tekst((X(v.van) + X(v.tot)) / 2, o - 10, v.naam) : '')).join('');
    s += yas.map(([v, t]) => `<path class="rooster" d="M${l} ${f(Y(v))}H${r}"/>` + tekst(l - 8, Y(v) + 5, t, 'end')).join('') + xas.map(([v, t]) => tekst(X(v), o + 19, t)).join('');
    s += `<path class="as" d="M${l} ${b}V${o}H${r}"/>` + (y0 < 0 ? `<path class="as" d="M${l} ${f(Y(0))}H${r}"/>` : '') + tekst(l, 20, ynaam, 'start') + tekst(r, h - 8, xnaam, 'end');
    s += lijnen.map(q => { const p = q.pt || Array.from({ length: stappen + 1 }, (_, i) => { const v = x0 + (x1 - x0) * i / stappen; return [v, q.f(v)]; }); return `<path class="lijn" stroke="${q.kleur}"${q.stippel ? ' stroke-dasharray="9 7"' : ''} d="M${p.map(([a, c]) => f(X(a)) + ' ' + f(Y(Math.min(y1, Math.max(y0, c))))).join('L')}"/>` + (q.stippel ? '' : window.Teken.garen('M' + p.map(([a, c]) => f(X(a)) + ' ' + f(Y(Math.min(y1, Math.max(y0, c))))).join('L'))); }).join('');
    s += lijnen.filter(q => q.naam).map(q => tekst(X(q.bij[0]), Y(q.bij[1]), `<tspan style="fill:color-mix(in srgb, ${q.kleur} 78%, #000)">${q.naam}</tspan>`, q.kant || 'start', 'vet')).join('');
    s += punten.map(p => `<circle class="punt" cx="${f(X(p.x))}" cy="${f(Y(p.y))}" r="7" fill="${p.kleur}"/>`).join('');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.innerHTML = s; window.Teken.weef(svg);
  };
})();
