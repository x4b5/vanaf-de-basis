/* Hersenen en oorzaken. De leeftijden komen uit Shaw e.a. (2007); de hersenen zijn schematisch, van opzij, met de voorkant rechts. */
(function () {
  'use strict';
  const { K, $, f1, tekst, tafereel, arm, recht, doek, keuze, tik, opnieuw } = T;
  {
    const DEEL = { voor: 'M188 22C240 26 282 62 286 108C284 128 262 132 236 130C214 128 200 124 190 118C180 90 178 52 188 22Z', beweeg: 'M160 16C168 16 176 17 182 20C172 52 174 90 184 116C176 118 168 118 160 114C150 84 150 46 160 16Z', wand: 'M152 16C140 48 140 84 152 112C132 112 106 108 84 104C74 76 84 44 104 28C118 20 136 16 152 16Z', achter: 'M78 48C66 64 64 88 76 110C70 128 54 140 36 138C22 120 26 84 44 66C54 56 66 50 78 48Z', slaap: 'M84 112C116 118 150 122 186 124C212 134 236 138 240 146C232 172 196 182 160 176C128 172 96 160 78 142C80 132 80 122 84 112Z' };
    const WAT = { alles: { z: 7.5, m: 10.5, deel: Object.keys(DEEL), t: 'Over de hele hersenschors bereikte de helft van de meetpunten de grootste dikte rond 7,5 jaar bij kinderen zonder ADHD, en rond 10,5 jaar bij kinderen met ADHD. Dat is drie jaar later.' }, voor: { z: 7.5, m: 10.4, deel: ['voor'], t: 'Aan de voorkant liggen gebieden die helpen bij plannen en bij het tegenhouden van een opwelling. Daar kwam het hoogtepunt bij kinderen met ADHD ongeveer drie jaar later, en in het midden van dat gebied zelfs vijf jaar later.' }, beweeg: { z: 7.4, m: 7.0, deel: ['beweeg'], t: 'De strook die je spieren aanstuurt, was als enige deel juist iets eerder op zijn dikst bij kinderen met ADHD. De onderzoekers opperen dat dit bijdraagt aan de onrust, omdat het deel dat beweging aanstuurt dan voorloopt op de delen die beweging afremmen. Dat is een idee en geen bewijs.' } };
    const svg = $('p-rijp'); let nu = 'alles', klaar = false;
    function teken() {
      const w = WAT[nu], B = doek(svg, 460), s = Math.min(1.15, B / 330), ox = B / 2 - 156 * s, t = tafereel(); let los = '';
      t.draad(recht(B / 2, 0, B / 2, 16 + 14 * s), 2);
      Object.entries(DEEL).forEach(([k, d]) => t.vorm(d, w.deel.includes(k) ? K.geel : K.bleek, `translate(${f1(ox)} 16) scale(${s.toFixed(3)})`, `data-deel="${k}"`));
      const y0 = 276, x0 = 26, x1 = B - 26, X = j => x0 + (j - 5) / 7 * (x1 - x0); t.draad(recht(x0 - 10, y0, x1 + 10, y0), 3.4);
      for (let j = 5; j <= 12; j++) los += `<path d="${recht(X(j), y0 - 6, X(j), y0 + 6)}" stroke="${K.inkt}" stroke-width="2"/>` + tekst(X(j), y0 - 14, j, { maat: 15 });
      const dicht = Math.abs(w.m - w.z) < 1.2, r = 30;
      [[w.z, K.blauw, 'Zonder ADHD', 34, w.z < w.m], [w.m, K.oranje, 'Met ADHD', 34, w.m < w.z]].forEach(([j, kl, naam, dr, links]) => { const x = X(j), bx = dicht ? x + (links ? -1 : 1) * 34 : x; t.draad(dicht ? `M${f1(x)} ${y0}Q${f1(x)} ${y0 + 22} ${f1(bx)} ${y0 + dr}` : recht(x, y0, x, y0 + dr), 2).plaat({ x: bx, y: y0 + dr + r, r, kleur: kl, vorm: links ? 'blad' : 'nier' }); los += tekst(bx, y0 + dr + r + 6, String(j).replace('.', ',') + (Number.isInteger(j) ? ',0' : ''), { vet: 600, kleur: '#fff', maat: 17 }) + tekst(dicht ? bx + (links ? 20 : -20) : bx, y0 + dr + 2 * r + 26, naam, { vet: 600, aan: dicht ? (links ? 'end' : 'start') : 'middle', maat: 15 }); });
      svg.innerHTML = t.uit() + los + tekst(B / 2, 450, 'leeftijd in jaren', { maat: 15 }); $('rijp-tekst').textContent = w.t;
    }
    const zet = keuze($('rijp-keus'), { alles: 'Hele schors', voor: 'Voorkant', beweeg: 'Bewegingsstrook' }, 'alles', k => { nu = k; if (klaar) teken(); }); klaar = true;
    tik(svg, 'deel', k => zet(WAT[k] ? k : 'alles')); opnieuw(teken);
  }
  {
    const WAT = [
      ['Aanleg', 1, 'Voor aanleg is het bewijs het sterkst. In 37 tweelingonderzoeken samen hing gemiddeld 74 procent van de verschillen tussen mensen samen met verschillen in aanleg. Een broer of zus van een kind met ADHD had in één groot onderzoek negen keer zo vaak zelf ADHD.'],
      ['Veel te vroeg geboren', 1, 'Kinderen die veel te vroeg of met een heel laag gewicht zijn geboren, hebben ongeveer drie keer zo vaak ADHD. De meeste te vroeg geboren kinderen krijgen het niet.'],
      ['Lood', 1, 'Lood is giftig voor hersenen in de groei. Kinderen met meer lood in hun bloed hebben vaker ADHD. Het verband is er dus, maar of lood ook de oorzaak is, is met dit soort onderzoek moeilijk te bewijzen.'],
      ['Roken in de zwangerschap', 0, 'Kinderen van moeders die in de zwangerschap rookten, hebben vaker ADHD. Maar houd je rekening met ADHD in de familie, dan verdwijnt dat verband. Waarschijnlijk is het dus de gedeelde aanleg. Slecht voor de baby blijft roken wel, om andere redenen.'],
      ['Suiker', 0, 'In zeven onderzoeken met ruim 25.000 kinderen en jongeren samen was er geen verband tussen suiker en ADHD.'],
      ['Opvoeding', 0, 'Bij geadopteerde kinderen met ADHD komt ADHD vaker voor in de biologische familie dan in het gezin waarin ze opgroeien. Opvoeding is dus niet de hoofdoorzaak. Hoe mensen thuis en op school met een kind omgaan, kan wel uitmaken voor hoeveel last het van ADHD heeft.']
    ], svg = $('p-oorzaak'); let nu = '0', klaar = false;
    const PL = [[-1, 136], [-0.62, 176], [-0.2, 128], [0.22, 190], [0.6, 130], [1, 178]], R = [40, 27, 25, 25, 23, 28];
    function teken() {
      const B = doek(svg, 268), hb = Math.min(330, B / 2 - 48), cx = B / 2, t = tafereel(), k = Math.min(1, B / 520), y = x => 58 + 26 * x * x; let los = '';
      t.draad(recht(cx, 0, cx, 45), 2).draad(`M${f1(cx - hb)} 84Q${f1(cx)} 6 ${f1(cx + hb)} 84`, 3.6);
      PL.forEach(([px, py], i) => { const x = cx + px * hb, r = R[i] * Math.max(0.72, k), ya = 45 + 39 * px * px; t.draad(recht(x, ya, x, py - r), 1.7).plaat({ x, y: py, r, kleur: WAT[i][1] ? K.groen : K.bleek, vorm: T.SOORTEN[(i * 3 + 1) % 4], ring: String(i) === nu, extra: `data-oorzaak="${i}" style="cursor:pointer"`, op: tekst(x, py + 6, i + 1, { vet: 600, kleur: WAT[i][1] ? '#fff' : K.inkt }) }); });
      svg.innerHTML = t.uit() + los; $('oorzaak-tekst').textContent = WAT[nu][2];
    }
    const zet = keuze($('oorzaak-keus'), Object.fromEntries(WAT.map((w, i) => [i, `${i + 1}. ${w[0]}`])), '0', k => { nu = k; if (klaar) teken(); }); klaar = true; tik(svg, 'oorzaak', zet); opnieuw(teken);
  }
  {
    /* 7.300 stippen, zo veel als er veelvoorkomende DNA-varianten bij betrokken zijn; één geel ter vergelijking */
    const c = $('p-genen'), r = Model.loting(5), P = Array.from({ length: 7300 }, () => { const a = r() * 2 * Math.PI, q = Math.sqrt(r()); return [Math.cos(a) * q, Math.sin(a) * q, r()]; });
    opnieuw(() => { const b = c.clientWidth, h = Math.min(260, Math.max(180, b * 0.5)), d = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); c.width = b * d; c.height = h * d; c.style.height = h + 'px'; g.scale(d, d); g.clearRect(0, 0, b, h); P.forEach(([x, y, k], i) => { if (!i) return; g.fillStyle = [K.groen, '#1f7a45', '#5cb87f'][Math.floor(k * 3)]; g.beginPath(); g.arc(b / 2 + x * (b / 2 - 6), h / 2 + y * (h / 2 - 6), 1.5, 0, 7); g.fill(); }); g.fillStyle = K.geel; g.strokeStyle = K.inkt; g.lineWidth = 1.5; g.beginPath(); g.arc(b * 0.62, h * 0.4, 4, 0, 7); g.fill(); g.stroke(); });
  }
})();
