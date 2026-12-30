/* Het Tonnetz met de drie omklappingen, en de grote-tertsencirkel van Coltrane. */
(function () {
  'use strict';
  const S = window.Schrift, L = window.Leer, B = window.Beeld, K = window.Klank, { $, f } = S; const Q = 7, R = 4;
  let nu = { q: 0, r: 0 }, pad = [], loopt = [];
  const net = $('p-net'), maat = () => { const b = net.clientWidth || 320, w = b < 560 ? 62 : Math.min(96, b / 8.4), h = w * 0.86; return { b, w, h, H: h * 4 + 56 }; };
  const P = (q, r, m) => [m.b / 2 + (q + r / 2 - 0.5) * m.w, m.H / 2 - (r - 0.5) * m.h];
  // blijf in beeld: hetzelfde akkoord keert terug na vier kwinten en één terts omlaag, of na drie tertsen
  const midden = (d, m) => { const [x, y] = P(d.q + (d.mineur ? 2 / 3 : 1 / 3), d.r + (d.mineur ? 2 / 3 : 1 / 3), m); return Math.hypot(x - m.b / 2, (y - m.H / 2) * 4); };
  const dichtbij = (d, m) => { let best = d; for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) { const e = { ...d, q: d.q + 4 * i, r: d.r - i + 3 * j }; if (midden(e, m) < midden(best, m) - 1) best = e; } return best; };
  function teken() {
    const m = maat(); S.svg(net, m.H); const [cx, cy] = P(nu.q + (nu.mineur ? 2 / 3 : 1 / 3), nu.r + (nu.mineur ? 2 / 3 : 1 / 3), m); if (cx < m.w * 0.9 || cx > m.b - m.w * 0.9 || cy < m.h * 0.7 || cy > m.H - m.h * 0.7) { nu = dichtbij(nu, m); pad = []; }
    let s = '', knopen = ''; const naamNu = L.drieNaam(nu);
    for (let r = -3; r <= 4; r++) for (let q = -9; q <= 9; q++) { const [x, y] = P(q, r, m); if (x < -m.w || x > m.b + m.w || y < -m.h || y > m.H + m.h) continue;
      for (const mineur of [false, true]) { const d = { q, r, mineur }, h = L.hoeken(d).map(p => P(...p, m)), n = L.drieNaam(d), hier = q === nu.q && r === nu.r && mineur === !!nu.mineur, was = pad.findIndex(p => p.q === q && p.r === r && !!p.mineur === mineur); s += `<path class="drie" data-q="${q}" data-r="${r}" data-m="${mineur ? 1 : ''}" d="M${h.map(p => p.map(f).join(' ')).join('L')}Z" fill="${hier ? '#ffd84a' : was >= 0 ? '#ffeeb0' : n === naamNu ? '#fff3c4' : mineur ? '#e3e8ff' : '#fdeaf0'}" stroke="#2c0b1e" stroke-width="${hier ? 3 : 1}"/>`; const zx = (h[0][0] + h[1][0] + h[2][0]) / 3, zy = (h[0][1] + h[1][1] + h[2][1]) / 3; if (hier || m.w > 80) s += S.zeg(B.naam(n), zx, zy + 5, 14, `class="stil ${hier ? 'vet' : ''}"`); }
      const pc = L.knoop(q, r); knopen += `<g class="stil"><circle cx="${f(x)}" cy="${f(y)}" r="${m.w > 80 ? 16 : 13}" fill="${B.pcKleur(pc)}" stroke="#fff" stroke-width="2"/>${S.zeg(L.PC[pc], x, y + 5, m.w > 80 ? 14 : 12, 'class="vet witt"')}</g>`; }
    net.innerHTML = s + knopen; $('net-pad').textContent = [...pad, nu].slice(-9).map(d => B.naam(L.drieNaam(d))).join(' → ');
    const nm = B.naam(naamNu), buur = k => B.naam(L.drieNaam(L.klap[k](nu))); ['P', 'L', 'R'].forEach(k => { $('klap-' + k).querySelector('span').textContent = `${nm} → ${buur(k)}`; });
  }
  const klank = d => { const g = L.ligging(L.drieNaam(d), stand); stand = g.map(n => n.m); K.een([L.bas([L.drieNaam(d)])[0], ...stand], 1); }; let stand;
  const UIT = { P: 'Omgeklapt over de kwint. Alleen de terts beweegt, een halve toon.', L: 'Omgeklapt over de kleine terts. Eén toon beweegt een halve toon.', R: 'Omgeklapt over de grote terts. Eén toon beweegt een hele toon.' };
  const klap = k => { pad.push(nu); nu = L.klap[k](nu); teken(); };
  ['P', 'L', 'R'].forEach(k => $('klap-' + k).addEventListener('click', () => { K.stop(); klap(k); klank(nu); $('net-tekst').textContent = UIT[k]; }));
  net.addEventListener('click', e => { const d = e.target.closest('.drie'); if (!d) return; K.stop(); const { q, r, m } = d.dataset; pad = []; nu = { q: +q, r: +r, mineur: !!m }; teken(); klank(nu); $('net-tekst').textContent = `${B.naam(L.drieNaam(nu))} bestaat uit de drie tonen op de hoeken. ${nu.mineur ? 'Blauwe' : 'Roze'} driehoeken zijn ${nu.mineur ? 'mineur' : 'majeur'}.`; });
  const KET = { PL: ['PL', 6, 'P en L om en om: zes akkoorden en je bent terug. Telkens beweegt één stem een halve toon. De grondtonen C, As en E verdelen het octaaf in drieën.'], PR: ['PR', 8, 'P en R om en om: acht akkoorden, met grondtonen C, Es, Fis en A. Vier gelijke delen.'], RL: ['RL', 24, 'R en L om en om: je komt langs alle 24 akkoorden van majeur en mineur en eindigt weer op C.'] };
  Object.keys(KET).forEach(k => { const [stap, n, uit] = KET[k]; K.knop($('ket-' + k), () => { nu = { q: 0, r: 0 }; pad = []; teken(); $('net-tekst').textContent = uit; const rij = [nu]; for (let i = 0; i < n; i++) rij.push(L.klap[stap[i % 2]](rij[i])); const namen = rij.map(L.drieNaam), q = B.reeks(namen); let was = 0; const duur = n > 10 ? 1 : 1.5;
    return { noten: B.spel(q.groepen, q.bas, { duur, slot: 3 }), bpm: 92, bij: (i, tel) => { if (tel < 0) return; const j = Math.min(n, Math.floor(tel / duur)); while (was < j) { klap(stap[was % 2]); was++; } } }; }); });
  S.opnieuw(teken);

  // Coltrane: van D naar D met en zonder omweg
  const CO = { tune: ['Gewoon: ii – V – I', ['E:m7', 'A:7', 'D:maj7'], 'Eén toonsoort, D. Zo gaan de eerste maten van ‘Tune Up’.'], count: ['Met omweg: ‘Countdown’', ['E:m7', 'F:7', 'Bes:maj7', 'Des:7', 'Ges:maj7', 'A:7', 'D:maj7'], 'Begin en eind zijn gelijk, maar onderweg land je op Bes en Ges. D, Bes en Ges liggen elk een grote terts uit elkaar.'], giant: ['‘Giant Steps’', ['B:maj7', 'D:7', 'G:maj7', 'Bes:7', 'Es:maj7'], 'Drie toonsoorten in vijf akkoorden: B, G en Es. Elke dominant opent de deur naar de volgende.'] }; let co = 'tune';
  function trane() { const n = CO[co][1], q = B.reeks(n); B.banen($('p-trane'), q.groepen, { namen: q.namen }); $('trane-tekst').textContent = CO[co][2]; const m = n.filter(x => x.endsWith('maj7')).map(x => L.klassen(x)[0]); B.kring($('p-tranekring'), { orde: 'kwint', dik: m, vormen: m.length > 2 ? [{ punten: m, kleur: '#a01549' }] : [] }); }
  S.keuze($('trane'), Object.fromEntries(Object.entries(CO).map(([k, v]) => [k, v[0]])), k => { co = k; K.stop(); trane(); }, co); S.opnieuw(trane); B.reeksKnop($('hoor-trane'), () => ({ ...B.reeks(CO[co][1]), el: $('p-trane'), bpm: 120 }));
})();
