/* Een etmaal van zeven dieren. De uren zijn gemeten, de verdeling over de dag is schematisch. */
(function () {
  'use strict';
  const svg = document.getElementById('dieren-svg'), keus = document.getElementById('dieren-keus'), uit = document.getElementById('dieren-tekst'); if (!svg) return;
  // stukken: [begin, einde] in uren vanaf middernacht
  const D = [
    { n: 'Mens', u: 8, s: [[0, 7], [23, 24]], t: 'Eén lang blok, in het donker. Voor een zoogdier is dat ongewoon: de meeste slapen in stukken.' },
    { n: 'Olifant', u: 2, s: [[2, 3.2], [3.7, 4.5]], t: 'Twee wilde leidsters in Botswana sliepen gemiddeld twee uur per etmaal. Soms liepen ze tot 46 uur door zonder te slapen. In gevangenschap slaapt een olifant twee keer zo lang.' },
    { n: 'Paard', u: 2.9, s: [[.5, 1.2], [2, 2.7], [4, 4.7], [13, 13.8]], t: 'Bijna drie uur, in korte stukken. Een paard moet kunnen vluchten voor roofdieren en slaapt daarom nooit lang achter elkaar.' },
    { n: 'Fregatvogel', u: .7, s: [[20.5, 20.65], [22, 22.15], [23.5, 23.6], [1, 1.15], [3, 3.15]], t: 'Boven zee slaapt hij 42 minuten per etmaal, terwijl hij vliegt. Terug op het land slaapt hij ruim twaalf uur.' },
    { n: 'Kinbandpinguïn', u: 11, micro: 1, t: 'Ruim elf uur, in meer dan tienduizend dutjes van vier seconden. Hij broedt terwijl roofvogels op zijn ei loeren. Onder zie je één minuut uit zijn dag.' },
    { n: 'Kat', u: 12.1, s: [[0, 2], [3.4, 5], [8.5, 11.5], [12.6, 15.6], [21.5, 24]], t: 'Twaalf uur, verdeeld over dag en nacht. Een kat is een jager. Met één prooi heeft ze veel voedsel binnen, dus houdt ze tijd over om te slapen.' },
    { n: 'Vleermuis', u: 19.9, s: [[0, 0], [1.6, 20.5], [23, 24]], t: 'Bijna twintig uur, veilig aan het plafond van een grot. De insecten die hij eet, vliegen maar een paar uur per dag, dus langer hoeft hij niet op te zijn.' }];
  let nu = 0;
  const x = u => 14 + u * 372 / 24;
  function teken() {
    const d = D[nu]; let h = `<rect x="14" y="34" width="372" height="58" rx="6" fill="#ffe9ae"/>`;
    if (d.micro) { h += Array.from({ length: 93 }, (_, i) => `<rect x="${14 + i * 4}" y="34" width="1.85" height="58" fill="#3d1f85"/>`).join(''); h += `<path d="M200 96L14 128M202 96L386 128" stroke="#171a3a" stroke-width="1.5" stroke-dasharray="3 4"/><rect x="14" y="130" width="372" height="40" rx="6" fill="#ffe9ae"/>`; h += [1, 9, 17, 25, 34, 43, 51].map(s => `<rect x="${14 + s * 6.2}" y="130" width="${4 * 6.2}" height="40" fill="#3d1f85"/>`).join('') + `<text x="14" y="188" style="font-size:13px">één minuut</text><text x="386" y="188" style="font-size:13px" text-anchor="end">60 seconden</text>`; }
    else h += d.s.filter(s => s[1] > s[0]).map(s => `<rect x="${x(s[0])}" y="34" width="${x(s[1]) - x(s[0])}" height="58" fill="#3d1f85"/>`).join('');
    h += [0, 6, 12, 18, 24].map(u => `<path d="M${x(u)} 92v6" stroke="#171a3a" stroke-width="1.5"/>` + (d.micro && u % 24 ? '' : `<text x="${x(u)}" y="${112}" style="font-size:13px" text-anchor="${u ? u === 24 ? 'end' : 'middle' : 'start'}">${u} uur</text>`)).join('');
    h += `<text x="14" y="23" style="font-weight:600;font-size:17px">${d.n}</text><text x="386" y="23" style="font-weight:600;font-size:17px" text-anchor="end">${d.u < 1 ? '42 minuten' : String(d.u).replace('.', ',') + ' uur'} slaap</text>`;
    svg.setAttribute('viewBox', `0 0 400 ${d.micro ? 196 : 122}`); svg.innerHTML = h; uit.textContent = d.t;
    keus.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === nu));
  }
  D.forEach((d, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = d.n; b.addEventListener('click', () => { nu = i; teken(); }); keus.append(b); });
  teken();
})();
