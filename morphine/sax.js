/* Wie kan welke toon spelen, en twee saxofoons tegelijk. */
(function () {
  'use strict';
  const { INKT, KLEUR, $, getal, naam, keuze, teken } = window.Teken, S = window.Speler, R = window.Rekenklank, svg = $('p-bereik');
  // laagste en hoogste grondtoon, als toetsnummer
  const WIE = [['Tweesnarige bas', 'bas', 38, 62], ['Lage mannenstem', 'stem', 40, 64], ['Baritonsaxofoon', 'sax', 36, 69], ['Tenorsaxofoon', 'sax', 44, 76], ['Elektrische gitaar', 'gitaar', 40, 86]];
  const KLANK = { bas: R.rij(16, k => 1 / k ** 1.5), stem: R.rij(20, k => R.spectrumRiet(45)[k - 1] / k ** 0.8), gitaar: R.rij(16, k => 1 / k ** 1.2) };
  let toets = 45, houd = null;
  const vol = m => 0.2 * Math.min(1.6, (110 / R.hz(m)) ** 0.35);
  function bereik() {
    const smal = svg.clientWidth < 640, B = smal ? 480 : 1120, rij = smal ? 62 : 52, x0 = smal ? 8 : 230, x1 = B - 12, H = WIE.length * rij + 48, m = Math.max(15, 15 * B / svg.clientWidth), X = t => x0 + (t - 33) / (88 - 33) * (x1 - x0); svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    let s = '', namen = ''; [[33, 55], [45, 110], [57, 220], [69, 440], [81, 880]].forEach(([t, f]) => { s += `<path d="M${X(t)} 0V${H - 30}" stroke="#d5dae6" stroke-width="2"/><text x="${X(t)}" y="${H - 8}" text-anchor="${t === 33 ? 'start' : 'middle'}" style="font-size:${m}px">${f}${smal ? '' : ' Hz'}</text>`; });
    WIE.forEach(([n, k, a, b], i) => { const y = i * rij + 4, wel = toets >= a && toets <= b, by = smal ? y + 24 : y + 6; namen += `<text x="${smal ? 0 : x0 - 14}" y="${smal ? y + 15 : y + 28}" text-anchor="${smal ? 'start' : 'end'}" style="font-size:${m}px;font-weight:600;paint-order:stroke;stroke:#fff;stroke-width:6px">${n}</text>`; s += `<rect x="${X(a)}" y="${by}" width="${X(b) - X(a)}" height="${smal ? 26 : 32}" rx="4" fill="${KLEUR[k]}" opacity="${wel ? 1 : 0.28}"/>`; });
    s += `<path d="M${X(toets)} 0V${H - 30}" stroke="${INKT}" stroke-width="4"/>` + namen; svg.innerHTML = s;
  }
  function bij() {
    bereik(); const kan = WIE.filter(w => toets >= w[2] && toets <= w[3]).map(w => w[0].toLowerCase()); $('o-toon').textContent = `${naam(toets)}, ${getal(R.hz(toets))} hertz`;
    $('bereik-tekst').textContent = kan.length === 5 ? 'Alle vijf kunnen deze toon spelen. In dit gebied tussen 104 en 294 hertz zitten bas, stem en sax samen.' : kan.length ? `Deze toon ligt binnen bereik van: ${kan.join(', ')}.` : 'Deze toon speelt geen van de vijf.';
    if (houd) houd.zet(tonen());
  }
  const tonen = () => [[R.hz(toets), R.spectrumRiet(toets).map(v => v * 0.6), vol(toets)]];
  $('toon').addEventListener('input', () => { toets = +$('toon').value; bij(); });
  S.schakel($('hoor-toon'), () => { houd = S.houd(tonen()); return () => { houd(); houd = null; }; }); teken(bij);

  /* twee saxofoons: per instrument één hand, dus maar een handvol tonen */
  const BAR = { 46: 'bes', 48: 'c', 50: 'd', 51: 'es', 52: 'e' }, TEN = { 53: 'f', 55: 'g', 57: 'a', 58: 'bes', 59: 'b' }, AFST = ['', 'één halve toon', 'twee halve tonen', 'drie halve tonen (een kleine terts)', 'vier halve tonen (een grote terts)', 'vijf halve tonen (een kwart)', 'zes halve tonen (een tritonus)', 'zeven halve tonen (een kwint)', 'acht halve tonen (een kleine sext)', 'negen halve tonen (een grote sext)', 'tien halve tonen (een kleine septiem)', 'elf halve tonen (een grote septiem)', 'twaalf halve tonen (een octaaf)', 'dertien halve tonen (een octaaf plus een halve toon)'];
  let b = 50, t = 57, duo = null;
  const paar = () => [b, t].map(m => [R.hz(m), R.spectrumRiet(m), 0.16]), lijst = m => R.spectrumRiet(m).map((a, i) => [(i + 1) * R.hz(m), a]);
  const wring = (x, y) => R.ruw([...lijst(x), ...lijst(y)]) - R.ruw(lijst(x)) - R.ruw(lijst(y));
  function zeg() { const d = t - b, w = wring(b, t); $('duo-tekst').textContent = `Bariton ${naam(b)} en tenor ${naam(t)} liggen ${AFST[d]} uit elkaar. ${d === 7 || d === 12 || d === 5 ? 'Dat klinkt stevig en open, als één groot instrument.' : [3, 4, 8, 9].includes(d) ? 'Dat klinkt vol, als een kleine blazerssectie.' : 'Dat wringt: de twee tonen botsen, en dat klinkt gespannen.'}`; if (duo) duo.zet(paar()); return w; }
  keuze($('duo-bar'), BAR, k => { b = +k; zeg(); }, b); keuze($('duo-ten'), TEN, k => { t = +k; zeg(); }, t); zeg();
  S.schakel($('hoor-duo'), () => { duo = S.houd(paar()); return () => { duo(); duo = null; }; });
})();
