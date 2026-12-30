/* Toonhoogte: het strottenhoofd van opzij als scharnier. De spier kantelt het kraakbeen en rekt de stemplooi. */
(function () {
  'use strict';
  const T = window.Teken, R = window.Reken, K = window.Klank, { $, C } = T, WIE = [['Kleuter', 6], ['Vrouw', 10], ['Man', 16]]; let wie = 2, s = null;
  const nu = () => R.snaar(WIE[wie][1], $('rek').value / 100);
  function teken() {
    const rek = $('rek').value / 100, n = nu(), hoek = rek * 34, sch = 0.72 + 0.28 * WIE[wie][1] / 16, el = $('p-hoogte'); el.setAttribute('viewBox', '0 0 420 380');
    const rad = hoek * Math.PI / 180, draai = (x, y) => { const dx = x - 292, dy = y - 262; return [292 + dx * Math.cos(rad) + dy * Math.sin(rad), 262 - dx * Math.sin(rad) + dy * Math.cos(rad)]; }; // het schildkraakbeen kantelt om het gewricht achterin, de voorkant omlaag
    const voor = draai(122, 176), achter = [300, 172 + 0], dik = 24 - 26 * rek;
    let g = '<rect width="420" height="380" fill="#fff"/>' + T.balk(136, 284, 150, 100, '#eaf2fd'); for (let i = 0; i < 2; i++) g += T.balk(130, 330 + i * 28, 162, 17, C.kraak, 8, 'opacity=".55"');
    // ringkraakbeen, laag van voren en hoog van achteren
    g += T.vlak('M132 288C132 276 146 272 160 276L262 240C280 200 322 200 322 226L316 312C300 326 150 326 136 314Z', C.kraak, C.ink, 2.5) + T.vlak('M286 210L322 210L306 166L290 166Z', '#c6d8f3', C.ink, 2.5);
    // schildkraakbeen, doorzichtig zodat je de plooi ziet
    g += `<g transform="rotate(${T.f(-hoek)} 292 262)"><path d="M104 150C96 170 112 236 128 250L262 250L284 268L302 262L296 130L318 74L300 70L282 118C230 128 150 112 122 104C112 118 108 134 104 150Z" fill="#a9c4ea" fill-opacity=".45" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
    g += T.lijn(`M${voor.map(T.f).join(' ')}L${achter.join(' ')}`, C.ink, dik + 5) + T.lijn(`M${voor.map(T.f).join(' ')}L${achter.join(' ')}`, C.echt, dik);
    const a = draai(168, 246), b = [176, 284]; g += T.lijn(`M${a.map(T.f).join(' ')}L${b.join(' ')}M${draai(196, 246).map(T.f).join(' ')}L206 276`, C.spier, 9 + 12 * rek);
    g += T.stip(292, 262, 7, C.ink) + T.zeg('voor', 20, 200, { maat: 17 }) + T.zeg('achter', 340, 200, { maat: 17 }); const lab = (t, x, y, nx, ny) => T.lijn(`M${x} ${y - 5}L${T.f(nx)} ${T.f(ny)}`, C.ink, 1.5) + T.stip(nx, ny, 4, C.ink) + T.zeg(t, x, y, { maat: 16, vet: 1, anker: x > 210 ? 'start' : 'end' });
    g += T.zeg('Stemplooi', 150, 60, { maat: 17, vet: 1 }) + T.lijn(`M190 68L${T.f((voor[0] + achter[0]) / 2)} ${T.f((voor[1] + achter[1]) / 2)}`, C.ink, 1.5) + T.zeg('Spier', 30, 318, { maat: 17, vet: 1 }) + T.lijn(`M74 310L${T.f((a[0] + b[0]) / 2)} ${T.f((a[1] + b[1]) / 2)}`, C.ink, 1.5) + T.zeg('Scharnier', 330, 300, { maat: 17, vet: 1 }) + T.lijn('M340 284L298 265', C.ink, 1.5);
    el.innerHTML = g; meet(n); $('o-rek').textContent = `${T.getal(rek * 100)} procent langer`;
    $('hoogte-tekst').textContent = `De stemplooi is nu ${T.getal(n.mm, 1)} millimeter lang en maakt een ${R.noot(n.hz)}, ${T.getal(n.hz)} hertz. ${rek < 0.05 ? 'Zo ongeveer ligt hij als je rustig praat.' : rek < 0.3 ? 'Langer zou een lagere toon geven, zoals bij een lange snaar. De spanning groeit alleen veel sneller.' : 'De plooi is nu dun en strak als een elastiek dat bijna op is.'}`;
  }
  function meet(n) { const el = $('p-lat'), b = T.svg(el, 96), as = hz => 4 + Math.log2(hz / 80) / Math.log2(1300 / 80) * (b - 8); let g = T.balk(4, 34, b - 8, 12, '#f0d5dc', 6); [82, 165, 330, 659, 1047].forEach((q, i) => { g += T.lijn(`M${T.f(as(q))} 46v8`, C.ink, 1.5) + T.zeg(['82', '165', '330', '659', '1.047'][i], as(q), 72, { anker: i ? (i === 4 && b < 420 ? 'end' : 'middle') : 'start', maat: 14.5 }); }); g += T.stip(as(n.hz), 40, 13, C.echt, C.ink, 3) + T.zeg('trillingen per seconde', 4, 92, { maat: 14.5 }) + T.zeg(`${T.getal(n.hz)} hertz`, R.klem(as(n.hz), 40, b - 44), 18, { anker: 'middle', vet: 1 }); el.innerHTML = g; }
  const steil = () => 1.05 + $('rek').value / 100 * 1.1, F = () => K.vorm('aa').map(q => q * [1.32, 1.17, 1][wie]);
  $('rek').addEventListener('input', () => { teken(); s?.zet({ hz: nu().hz, steil: steil() }); });
  T.keuze($('wie'), WIE.map(w => w[0]), i => { wie = i; teken(); s?.zet({ hz: nu().hz, F: F() }); }, 2);
  K.knop($('hoor-hoogte'), () => ({ zet(nul, bus) { s = K.stem(bus, { t: nul, hz: nu().hz, steil: steil(), F: F(), v: 0.24, vib: 0.15 }); }, weg() { s?.stop(); s = null; } })); T.opnieuw(teken);
})();
