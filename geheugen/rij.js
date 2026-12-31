/* De rij: je ziet even een dader, en kiest daarna uit zes gezichten. De dader staat er niet bij. */
(function () {
  'use strict';
  const doos = document.getElementById('rij-proef'); if (!doos) return;
  const beeld = document.getElementById('rij-beeld'), knoppen = document.getElementById('rij-knoppen'), tekst = document.getElementById('rij-tekst');
  // b breedte van het hoofd, o afstand ogen, w wenkbrauw (schuin), n neus, m mond, h haar, k kin, s stoppels
  const DADER = { b: 44, o: 17, w: 3, n: 16, m: 17, h: 0, k: 12, s: 1 };
  const RIJ = [
    { b: 47, o: 19, w: -2, n: 12, m: 21, h: 1, k: 9, s: 0 }, { b: 41, o: 16, w: 1, n: 20, m: 13, h: 2, k: 16, s: 1 }, { b: 45, o: 18, w: 3, n: 19, m: 19, h: 0, k: 10, s: 1 },
    { b: 49, o: 20, w: 0, n: 14, m: 15, h: 3, k: 7, s: 0 }, { b: 43, o: 15, w: 4, n: 15, m: 22, h: 1, k: 13, s: 1 }, { b: 40, o: 17, w: -1, n: 17, m: 17, h: 3, k: 15, s: 0 }];
  const HAAR = [
    b => `M${-b - 2} -14C${-b - 6} -62 ${-b / 2} -72 0 -70C${b / 2} -74 ${b + 6} -60 ${b + 2} -14C${b - 4} -34 ${b * .5} -46 ${b * .1} -42C${-b * .4} -40 ${-b + 6} -36 ${-b - 2} -14Z`,
    b => `M${-b - 1} -20C${-b - 2} -60 ${-b / 2} -66 0 -66C${b / 2} -66 ${b + 2} -60 ${b + 1} -20C${b - 5} -40 ${b * .6} -48 0 -48C${-b * .6} -48 ${-b + 5} -40 ${-b - 1} -20Z`,
    b => `M${-b - 3} -6C${-b - 8} -66 ${-b * .3} -80 ${b * .2} -72C${b} -74 ${b + 7} -50 ${b + 2} -8C${b - 3} -26 ${b * .7} -36 ${b * .5} -50C${b * .1} -36 ${-b * .6} -34 ${-b - 3} -6Z`,
    b => `M${-b} -22C${-b - 1} -58 ${-b / 2} -63 0 -63C${b / 2} -63 ${b + 1} -58 ${b} -22C${b * .86} -36 ${b * .5} -43 0 -44C${-b * .5} -43 ${-b * .86} -36 ${-b} -22Z`];
  const kop = (g, x, y, z = 1) => `<g transform="translate(${x} ${y}) scale(${z})"><path d="M${-g.b} -22C${-g.b} -58 ${g.b} -58 ${g.b} -22C${g.b + 1} 14 ${g.b * .72} ${40 + g.k} 0 ${46 + g.k}C${-g.b * .72} ${40 + g.k} ${-g.b - 1} 14 ${-g.b} -22Z" fill="#f0c9a4" stroke="#1b2240" stroke-width="2.5"/>` +
    (g.s ? `<path d="M${-g.b * .8} 18C${-g.b * .6} ${38 + g.k} ${-g.b * .3} ${44 + g.k} 0 ${44 + g.k}C${g.b * .3} ${44 + g.k} ${g.b * .6} ${38 + g.k} ${g.b * .8} 18C${g.b * .5} 14 ${g.b * .3} 18 0 17C${-g.b * .3} 18 ${-g.b * .5} 14 ${-g.b * .8} 18Z" fill="#c9a284"/>` : '') +
    `<path d="${HAAR[g.h](g.b)}" fill="#4a3426" stroke="#1b2240" stroke-width="2.5" stroke-linejoin="round"/>` +
    [-1, 1].map(k => `<ellipse cx="${k * g.o}" cy="-10" rx="7" ry="4.6" fill="#fff" stroke="#1b2240" stroke-width="2"/><circle cx="${k * g.o}" cy="-10" r="3" fill="#1b2240"/><path d="M${k * (g.o - 9)} ${-20 + g.w}L${k * (g.o + 9)} ${-22 - g.w / 2}" stroke="#4a3426" stroke-width="4.5" stroke-linecap="round"/>`).join('') +
    `<path d="M-2 -8L${-g.n * .4} ${g.n * .7}Q0 ${g.n * .7 + 5} ${g.n * .4} ${g.n * .7}" fill="none" stroke="#1b2240" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M${-g.m * .8} 29Q0 ${27 + g.w / 2} ${g.m * .8} 29" fill="none" stroke="#1b2240" stroke-width="3" stroke-linecap="round"/></g>`;
  const smal = () => innerWidth < 620;
  const knop = (t, f, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (k) b.className = k; b.addEventListener('click', f); knoppen.append(b); };
  let fase = 'begin', keus = -1, klok = 0, tel = 0;
  function teken() {
    const S = smal(), W = S ? 330 : 760;
    if (fase === 'rij' || fase === 'zeker') {
      const k = S ? 3 : 6, H = S ? 330 : 190; beeld.setAttribute('viewBox', `0 0 ${W} ${H}`);
      beeld.innerHTML = RIJ.map((g, i) => { const x = (i % k + .5) * W / k, y = (i / k | 0) * 165 + 88; return `<g data-nr="${i}" style="cursor:pointer"><rect x="${x - W / k / 2 + 3}" y="${y - 84}" width="${W / k - 6}" height="158" rx="8" fill="${keus === i ? '#ffcf4a' : '#edf6f3'}"/>${kop(g, x, y - 2, .86)}<text x="${x}" y="${y + 68}" text-anchor="middle" style="font-weight:600;font-size:17px">${i + 1}</text></g>`; }).join('');
    } else {
      const H = 190; beeld.setAttribute('viewBox', `0 0 ${W} ${H}`);
      if (fase === 'zie') beeld.innerHTML = kop(DADER, W / 2, 92, 1.15);
      else if (fase === 'uit') { const d = S ? 80 : 130, y = 82, a = keus < 0; beeld.innerHTML = a ? kop(DADER, W / 2, y) + `<text x="${W / 2}" y="172" text-anchor="middle" style="font-weight:600;font-size:16px">de dader</text>` : kop(DADER, W / 2 - d, y) + kop(RIJ[keus], W / 2 + d, y) + `<text x="${W / 2 - d}" y="172" text-anchor="middle" style="font-weight:600;font-size:16px">de dader</text><text x="${W / 2 + d}" y="172" text-anchor="middle" style="font-weight:600;font-size:16px">jouw nummer ${keus + 1}</text>`; }
      else beeld.innerHTML = `<rect x="${W / 2 - 60}" y="22" width="120" height="146" rx="60" fill="#edf6f3" stroke="#1b2240" stroke-width="2.5" stroke-dasharray="7 7"/><text x="${W / 2}" y="108" text-anchor="middle" style="font-weight:600;font-size:38px">${fase === 'tel' ? tel : '?'}</text>`;
    }
  }
  function zet(f) {
    fase = f; knoppen.textContent = ''; clearInterval(klok);
    if (f === 'begin') { keus = -1; tekst.textContent = 'Je bent getuige. Je ziet de dader vier seconden.'; knop('Laat de dader zien', () => zet('zie'), 'doe'); }
    if (f === 'zie') { tekst.textContent = 'Kijk goed.'; klok = setTimeout(() => zet('tel'), 4000); }
    if (f === 'tel') { tel = 100; tekst.textContent = 'Tel hardop mee terug, met zeven tegelijk.'; klok = setInterval(() => { tel -= 7; if (tel < 60) zet('rij'); else teken(); }, 1700); }
    if (f === 'rij') { tekst.textContent = 'De politie heeft iemand opgepakt en laat je zes mannen zien. Wie was het?'; RIJ.forEach((_, i) => knop('Nummer ' + (i + 1), () => kies(i))); knop('Hij staat er niet bij', () => { keus = -1; zet('uit'); }); }
    if (f === 'zeker') { tekst.textContent = `De agent zegt: “Goed zo. Nummer ${keus + 1} is de man die we hebben opgepakt.” Hoe zeker ben je van je keuze?`; ['Ik gokte', 'Vrij zeker', 'Heel zeker'].forEach(t => knop(t, () => { doos.dataset.zeker = t; zet('uit'); })); }
    if (f === 'uit') { tekst.textContent = keus < 0 ? 'Klopt. De dader stond niet in de rij. De vraag ‘Wie was het?’ deed alsof hij er wel bij stond. Veel getuigen kiezen dan toch iemand, jij niet.' : `De dader stond niet in de rij. Nummer ${keus + 1} is onschuldig, en leek waarschijnlijk het meest op wat je nog wist. ${doos.dataset.zeker === 'Ik gokte' ? 'Je bleef twijfelen, ook na het compliment. Dat is knap.' : 'De agent prees je keuze, terwijl die fout was. Zo’n compliment maakt getuigen zekerder van zichzelf, ook als ze zich vergissen.'}`; knop('Nog een keer kijken', () => zet('begin')); }
    teken();
  }
  function kies(i) { keus = i; zet('zeker'); }
  beeld.addEventListener('click', e => { const g = e.target.closest('[data-nr]'); if (g && fase === 'rij') kies(+g.dataset.nr); });
  let b = smal(); addEventListener('resize', () => { if (smal() !== b) { b = smal(); teken(); } });
  zet('begin');
})();
