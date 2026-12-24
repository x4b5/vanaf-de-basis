/* Verdieping bij de kop en bij "Een flits": de bindingsenergie volgens het druppelmodel, en het vermogen na een stap in reactiviteit.
   window.Grafiek is het gereedschap voor alle grafieken in de verdieping. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { f1 } = window.Helder, T = '#10213f';
  const getal = (x, n = 0) => x.toLocaleString('nl-NL', { minimumFractionDigits: n, maximumFractionDigits: n });

  /* Een grafiek met assen. x en y zijn [laag, hoog, [[waarde, naam], ...]], lijnen zijn [punten, kleur, dikte, streepjes]. */
  function grafiek(svg, { x, y, lijnen, extra, hoog = 250 }) {
    const b = svg.clientWidth || 600, L = 58, O = 30, X = v => L + (v - x[0]) / (x[1] - x[0]) * (b - L - 14), Y = v => 12 + (y[1] - v) / (y[1] - y[0]) * (hoog - 12 - O);
    const id = svg.id + '-raam';
    let s = `<rect width="${b}" height="${hoog}" fill="#fff"/><clipPath id="${id}"><rect x="${L}" y="12" width="${b - L - 14}" height="${hoog - 12 - O}"/></clipPath>`;
    s += y[2].map(([v, naam]) => `<path d="M${L} ${f1(Y(v))}H${b - 14}" stroke="#d5dbe6"/><text x="${L - 7}" y="${f1(Y(v) + 5)}" text-anchor="end" style="font-size:14px">${naam}</text>`).join('');
    s += x[2].map(([v, naam], i, a) => `<text x="${f1(X(v))}" y="${hoog - 9}" text-anchor="${i === a.length - 1 && X(v) > b - 40 ? 'end' : 'middle'}" style="font-size:14px">${naam}</text>`).join('');
    s += `<g clip-path="url(#${id})">` + lijnen.map(([p, kleur, dik = 3.5, streep = '']) => `<path d="M${p.map(([u, v]) => f1(X(u)) + ' ' + f1(Y(v))).join('L')}" fill="none" stroke="${kleur}" stroke-width="${dik}" stroke-dasharray="${streep}" stroke-linejoin="round"/>`).join('') + '</g>';
    svg.setAttribute('viewBox', `0 0 ${b} ${hoog}`); svg.innerHTML = s + (extra ? extra(X, Y, b) : '');
  }
  const stip = (x, y, kleur = '#ff7a1a') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="${kleur}" stroke="${T}" stroke-width="2.5"/>`;
  /* Teken bij elke schuif, en opnieuw als de breedte van de grafiek verandert (ook als een dicht blok opengaat). */
  function volg(svg, ids, teken) {
    let oud = 0; for (const id of ids) $(id).addEventListener('input', teken);
    window.addEventListener('resize', () => { if (svg.clientWidth !== oud) { oud = svg.clientWidth; teken(); } }); teken();
  }
  window.Grafiek = { grafiek, stip, volg, getal };

  /* ---- Bethe en Weizsäcker, coëfficiënten in MeV volgens Rohlf ---- */
  function binding(A, Z) {
    const paar = A % 2 ? 0 : Z % 2 ? -1 : 1;
    return 15.75 * A - 17.8 * A ** (2 / 3) - 0.711 * Z * (Z - 1) / A ** (1 / 3) - 23.7 * (A - 2 * Z) ** 2 / A + paar * 11.18 / Math.sqrt(A);
  }
  const stabielst = A => { let z = 1; for (let k = 1; k < A; k++) if (binding(A, k) > binding(A, z)) z = k; return z; };
  const KROMME = Array.from({ length: 231 }, (_, i) => { const A = i + 10; return [A, binding(A, stabielst(A)) / A]; });
  function druppel() {
    const A1 = Number($('deling').value), A2 = 234 - A1, Z1 = Math.round(92 * A1 / 234), Z2 = 92 - Z1; // twee neutronen komen vrij
    const E = binding(A1, stabielst(A1)) + binding(A2, stabielst(A2)) - binding(236, 92), direct = binding(A1, Z1) + binding(A2, Z2) - binding(236, 92);
    $('o-deling').textContent = `${A1} (het andere ${A2})`;
    grafiek($('binding'), { x: [0, 245, [[50, '50'], [100, '100'], [150, '150'], [200, '200']]], y: [6.5, 9, [[7, '7'], [8, '8'], [9, '9']]], lijnen: [[KROMME, T]],
      extra: (X, Y, b) => stip(X(236), Y(binding(236, 92) / 236), '#fff') + [A1, A2].map(A => stip(X(A), Y(binding(A, stabielst(A)) / A))).join('') + `<text x="${b - 18}" y="${f1(Y(binding(236, 92) / 236) + 30)}" text-anchor="end" style="font-size:14px;font-weight:600">uranium-236</text><text x="${b - 18}" y="210" text-anchor="end" style="font-size:14px">MeV per kerndeeltje</text>` });
    $('binding-tekst').textContent = `Bij de splijting zelf komt ${getal(direct)} MeV vrij. Na het verval van de brokstukken is het ${getal(E)} MeV. Bij de verbranding van één koolstofatoom is het 4 eV, ongeveer 50 miljoen keer zo weinig.`;
  }
  volg($('binding'), ['deling'], druppel);

  /* ---- Puntkinetica met zes groepen nakomende neutronen (Keepin) ---- */
  const BETA = 0.0064, LAMBDA = 1e-4, GROEP = [[0.032, 0.01244], [0.219, 0.03051], [0.195, 0.1114], [0.396, 0.3014], [0.116, 1.136], [0.042, 3.0137]];
  function verloop(rho, duur) {
    let P = 1; const C = GROEP.map(([a, l]) => a * BETA / LAMBDA / l), uit = [[0, 0]], dt = duur / 24000;
    for (let i = 1; i <= 24000; i++) { // impliciet: de vergelijkingen zijn stijf
      let teller = P, noemer = 1 - dt * (rho - BETA) / LAMBDA;
      GROEP.forEach(([a, l], k) => { teller += dt * l * C[k] / (1 + l * dt); noemer -= dt * l * dt * a * BETA / LAMBDA / (1 + l * dt); });
      P = teller / noemer; GROEP.forEach(([a, l], k) => { C[k] = (C[k] + dt * a * BETA / LAMBDA * P) / (1 + l * dt); });
      if (i % 80 === 0) uit.push([i * dt, Math.log10(P)]);
      if (P > 1e7 || noemer <= 0) break;
    }
    return uit;
  }
  /* De inhour-vergelijking: rho = omega Λ + som van beta_i omega / (omega + lambda_i). De grootste wortel is de blijvende groeisnelheid. */
  function groei(rho) {
    let laag = rho >= 0 ? 0 : -0.01244 + 1e-9, hoog = rho >= 0 ? 1e4 : 0;
    const f = w => w * LAMBDA + GROEP.reduce((s, [a, l]) => s + a * BETA * w / (w + l), 0) - rho;
    for (let i = 0; i < 100; i++) { const m = (laag + hoog) / 2; if (f(m) > 0) hoog = m; else laag = m; }
    return (laag + hoog) / 2;
  }
  function kinetiek() {
    const pcm = Number($('rho').value), rho = pcm / 1e5, w = groei(rho), t2 = Math.LN2 / Math.abs(w);
    $('o-rho').textContent = `${pcm < 0 ? '−' : pcm ? '+' : ''}${Math.abs(pcm)} pcm (${pcm < 0 ? '−' : ''}${getal(Math.abs(rho) / BETA, 2)} β)`;
    grafiek($('kinetiek'), { x: [0, 60, [[0, '0'], [20, '20 s'], [40, '40 s'], [60, '60 s']]], y: [-2, 4, [[-2, '1%'], [0, '100%'], [2, '100×'], [4, '10⁴×']]], lijnen: [[[[0, 0], [60, 60 * rho / LAMBDA / Math.LN10]], '#6d7f9c', 3, '7 6'], [verloop(rho, 60), '#e2570a']] });
    const tijd = t2 < 1 ? getal(t2, 2) + ' seconde' : getal(t2) + ' seconden';
    $('kinetiek-tekst').textContent = pcm === 0 ? 'Precies in evenwicht: het vermogen blijft gelijk.'
      : pcm < 0 ? `Het vermogen zakt eerst snel en daarna langzaam, met een halvering per ${tijd}. De langzaamste groep brokstukken bepaalt dat tempo.`
      : rho >= BETA ? `Promptkritisch. Het vermogen verdubbelt elke ${getal(t2 * 1000, t2 < 0.01 ? 1 : 0)} milliseconden. Alleen terugkoppeling door hitte kan dit nog stoppen.` : `Het vermogen springt even omhoog en verdubbelt daarna elke ${tijd}. Zonder nakomende neutronen was dat ${getal(Math.LN2 * LAMBDA / rho, 2)} seconde.`;
  }
  volg($('kinetiek'), ['rho'], kinetiek);
})();
