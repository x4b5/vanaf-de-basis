/* De machinepiano met spullen op de snaren, en het klankbrein */
(function () {
  'use strict';
  const { $, Proef, keuze, schuif, getal, f1, zichtbaar } = Beeld, R = Reken, T = '#261038';
  // ---- acht snaren van boven gezien, met links de hamers
  const DING = { leeg: 'Niets', bout: 'Bout', gum: 'Gum', papier: 'Papier' }, NAAM = ['d', 'f', 'a', 'c', 'd', 'f', 'a', 'c'];
  let hand = 'bout', op = ['leeg', 'bout', 'leeg', 'gum', 'leeg', 'papier', 'leeg', 'leeg'], raak = -1; const svg = $('p-snaren'), tempo = {};
  const ding = (d, x, y) => d === 'bout' ? `<path d="M${x - 9} ${y - 15}h18l5 8l-5 8h-18l-5-8Z" fill="#8f86a3" stroke="${T}" stroke-width="2"/><path d="M${x - 5} ${y + 1}h10v15h-10Z" fill="#c3bccf" stroke="${T}" stroke-width="2"/><path d="M${x - 5} ${y + 6}h10M${x - 5} ${y + 11}h10" stroke="${T}" stroke-width="1.6"/>`
    : d === 'gum' ? `<rect x="${x - 19}" y="${y - 11}" width="38" height="22" rx="5" fill="#f0899c" stroke="${T}" stroke-width="2"/><rect x="${x - 19}" y="${y - 11}" width="14" height="22" rx="5" fill="#6fa8dc" stroke="${T}" stroke-width="2"/>`
    : d === 'papier' ? `<path d="M${x - 34} ${y - 13}L${x + 30} ${y - 16}L${x + 34} ${y + 12}L${x - 30} ${y + 15}Z" fill="#fff" stroke="${T}" stroke-width="2"/><path d="M${x - 22} ${y - 5}l42 -2M${x - 21} ${y + 3}l42 -2" stroke="#b9adc6" stroke-width="2"/>` : '';
  function snaren() {
    const B = Math.max(300, svg.clientWidth || 300), rij = 44, H = rij * 8 + 16; svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.style.height = H + 'px'; const smal = B < 520, x0 = smal ? 84 : 130;
    let s = `<rect x="${x0 - 14}" y="0" width="${B - x0 + 14}" height="${H}" rx="4" fill="#f2d9a8"/><rect x="${x0 - 14}" y="0" width="16" height="${H}" fill="#8c5a2b"/><rect x="${B - 16}" y="0" width="16" height="${H}" rx="3" fill="#8c5a2b"/>`;
    for (let i = 0; i < 8; i++) { const y = 30 + i * rij, k = 7 - i, aan = raak === k, r = 5.4 - k * 0.45, xs = x0 + (B - x0) * (0.42 + 0.05 * (k % 3));
      s += `<g data-snaar="${k}" role="button" tabindex="0" aria-label="Snaar ${NAAM[k]}, ${DING[op[k]]}"><rect x="0" y="${y - rij / 2}" width="${B}" height="${rij}" fill="transparent"/><rect x="2" y="${y - 16}" width="${smal ? 40 : 66}" height="32" rx="3" fill="${aan ? '#ffb02e' : '#fff'}" stroke="${T}" stroke-width="2"/><text x="${smal ? 22 : 35}" y="${y + 6}" text-anchor="middle" style="font-size:16px;font-weight:600">${NAAM[k]}</text>` +
        `<path d="M${smal ? 44 : 70} ${y}H${x0 + (aan ? 26 : 12)}" stroke="#8c5a2b" stroke-width="4"/><circle cx="${x0 + (aan ? 30 : 16)}" cy="${y}" r="9" fill="${aan ? '#b3125b' : '#fff'}" stroke="${T}" stroke-width="2"/>` +
        (aan ? `<path d="M${x0 + 40} ${y}Q${(x0 + B) / 2} ${y - 14} ${B - 14} ${y}Q${(x0 + B) / 2} ${y + 14} ${x0 + 40} ${y}" fill="#b3125b55"/>` : '') + `<path d="M${x0} ${y}H${B - 14}" stroke="${T}" stroke-width="${f1(r)}"/>` + ding(op[k], xs, y) + '</g>'; }
    svg.innerHTML = s;
  }
  const LOOP = [0, 4, 2, 6, 3, 7, 1, 5, 2, 4, 0, 6, 5, 7, 3, 1]; let duurN = 16;
  const pp = Proef({ foto: $('f-piano'), knop: $('hoor-piano'), maak: () => { const d = R.machinepiano(op, tempo.s.v); duurN = Math.round(d.length / R.SR * tempo.s.v); return d; }, bij: p => { const k = p < 0 ? -1 : LOOP[Math.floor(p * duurN) % 16]; if (k !== raak) { raak = k; snaren(); } }, beeld: { hoog: 190, hi: 9000, bereik: 38 }, na: () => { const v = tempo.s.v, n = op.filter(x => x !== 'leeg').length; $('t-piano').textContent = (v <= 8 ? 'Een geoefende pianist kan dit ook. ' : v <= 16 ? 'Dit vraagt twee heel snelle handen, en geen enkele misslag. ' : 'Hier haakt elke hand af. De motortjes gaan door, zonder te vertragen of een toets te missen. ') + (n === 0 ? 'Zonder spullen op de snaren blijft het een gewone piano.' : n < 4 ? 'Leg er nog wat bij, dan verandert de piano langzaam in een slagwerkgroep.' : 'Dat dit een piano is, moet je weten om het te horen.'); } });
  tempo.s = schuif('tempo', v => v + ' per seconde', () => pp.her()); keuze($('k-ding'), DING, k => { hand = k; }, hand);
  const leg = e => { const g = e.target.closest('[data-snaar]'); if (!g) return; const k = +g.dataset.snaar; op[k] = op[k] === hand ? 'leeg' : hand; snaren(); if (!pp.klinkt()) { Klank.los(R.piano(R.hz(R.SNAREN[k]), op[k]).map(x => x * 0.35)); } pp.her(true); };
  svg.addEventListener('click', leg); svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const k = e.target.closest('[data-snaar]')?.dataset.snaar; leg(e); svg.querySelector(`[data-snaar="${k}"]`)?.focus(); } }); let br = 0; new ResizeObserver(() => { if (svg.clientWidth !== br) { br = svg.clientWidth; snaren(); } }).observe(svg);

  // ---- klankbrein
  const DOEL = { stem: 'Een brabbelende stem', beat: 'Een beat', piano: 'Een piano' }, BREIN = { water: 'Borrelend water', viool: 'Een viool', piano: 'Een piano', stem: 'Een stem' }; let doel = 'stem', brein = 'water'; const blok = {};
  const fd = Beeld.raam($('f-doel'), { hoog: 120, hi: 9000 }), fb = Beeld.raam($('f-brein'), { hoog: 120, hi: 9000 });
  const pb = Proef({ foto: $('f-uit'), knop: $('hoor-brein'), maak: () => R.klankbrein(doel, brein, blok.s.v), beeld: { hoog: 170, hi: 9000, bereik: 46 }, na: r => { const v = blok.s.v; $('t-brein').textContent = doel === brein ? 'Doel en voorraad zijn hetzelfde geluid. De computer legt de puzzel dus bijna zoals hij was, een kopie van zichzelf.' : `Het resultaat heeft ${r.stukjes} plekken. Die zijn gevuld met ${r.verschillend} verschillende snippers, en sommige daarvan zijn dus vaker gebruikt. ${v < 45 ? 'De snippers zijn zo kort dat ze hun eigen karakter kwijt zijn. Het ritme van het doel blijft over.' : v > 170 ? 'De snippers zijn zo lang dat je vooral de voorraad herkent. Het doel hoor je er nog maar vaag in terug.' : 'Het ritme en de vorm komen van het doel, de klank van de voorraad.'}`; } });
  blok.s = schuif('blok', v => v + ' milliseconden', () => pb.her()); const toon = () => { fd.zet(R.bron(doel)); fb.zet(R.bron(brein)); };
  keuze($('k-doel'), DOEL, k => { doel = k; toon(); pb.her(true); }, doel); keuze($('k-brein'), BREIN, k => { brein = k; toon(); pb.her(true); }, brein); zichtbaar($('f-doel'), toon);
  for (const [id, f] of [['los-doel', () => doel], ['los-brein', () => brein]]) $(id).addEventListener('click', () => { Klank.stop(); Klank.los(R.bron(f())); });
})();
