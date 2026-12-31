/* De hoogtekaart in de kop en de kaart met plekken. Beide rekenen met de echte hoogtes uit hoogte.js. */
(function () {
  'use strict';
  const K = window.Teken, { $, nl, bij, op, w, keuzes } = K, H = window.HOOGTE;
  const X = x => (x * 1000 - H.x0) / H.stap, Y = y => (H.y1 - y * 1000) / H.stap;
  const hoogte = v => v < 150 ? v / 10 - 7 : 8 + ((v - 150) / 5.9) ** 2;
  let punten = null; const klaar = [];
  const beeld = new Image();
  beeld.onload = () => { const c = document.createElement('canvas'); c.width = H.b; c.height = H.h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(beeld, 0, 0); const d = x.getImageData(0, 0, H.b, H.h).data; punten = new Uint8Array(H.b * H.h); for (let i = 0; i < punten.length; i++) punten[i] = d[i * 4]; klaar.forEach(f => f()); };
  beeld.src = H.beeld;
  const LAND = [[0, [150, 208, 110]], [3, [196, 220, 120]], [12, [240, 222, 130]], [35, [221, 176, 98]], [90, [190, 132, 78]], [320, [140, 88, 60]]], DIEPTE = [[0, [142, 200, 240]], [2, [64, 146, 220]], [5, [24, 84, 160]], [12, [10, 40, 96]]];
  const meng = (rij, v) => { let i = 1; while (i < rij.length - 1 && rij[i][0] < v) i++; const [a, x] = rij[i - 1], [b, y] = rij[i], q = Math.min(1, Math.max(0, (v - a) / (b - a))); return x.map((c, j) => c + (y[j] - c) * q); };
  const vlak = document.createElement('canvas'); vlak.width = H.b; vlak.height = H.h;
  function kleur(peil, bleek) {
    const x = vlak.getContext('2d'), im = x.createImageData(H.b, H.h);
    const tabel = Array.from({ length: 255 }, (_, v) => { const h = hoogte(v), k = h < peil ? meng(DIEPTE, peil - h) : meng(LAND, h); return bleek ? k.map(c => c + (255 - c) * bleek) : k; });
    for (let i = 0; i < punten.length; i++) { const v = punten[i]; if (v === 255) continue; const k = tabel[v]; im.data[i * 4] = k[0]; im.data[i * 4 + 1] = k[1]; im.data[i * 4 + 2] = k[2]; im.data[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); return vlak;
  }
  function doek(c) { const b = c.clientWidth; if (!b || !punten) return null; const p = Math.min(3, devicePixelRatio || 1), h = b * H.h / H.b; c.width = b * p; c.height = h * p; c.style.height = h + 'px'; const x = c.getContext('2d'); x.scale(p, p); x.imageSmoothingEnabled = true; return { x, b, s: b / H.b }; }
  function label(x, t, a, c, maat = 14, vet = 600) { x.font = `${vet} ${maat}px Inter, "Segoe UI", sans-serif`; x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.fillStyle = '#0a1f3a'; x.strokeText(t, a, c); x.fillText(t, a, c); }

  /* ---- De kop ---- */
  const STAD = [['Amsterdam', 121, 487], ['Rotterdam', 92, 437], ['Utrecht', 136, 456], ['Groningen', 233, 582], ['Maastricht', 176, 318], ['Zwolle', 203, 503], ['Middelburg', 32, 391.5], ['Leeuwarden', 182, 579], ['Den Bosch', 149, 411], ['Lelystad', 160, 500]];
  let prik = null;
  function kaart() {
    const d = doek($('kaart')); if (!d) return; const { x, b, s } = d, p = w('peil');
    K.kust(x, kleur(p), b, b * H.h / H.b); K.tegels(x, b, b * H.h / H.b);
    x.textAlign = 'left'; const smal = b < 440;
    STAD.forEach(([n, a, c], i) => { if (smal && i > 5) return; const u = X(a) * s, v = Y(c) * s; x.beginPath(); x.arc(u, v, 3.5, 0, 7); x.fillStyle = '#0a1f3a'; x.fill(); const boven = n === 'Groningen'; x.textAlign = boven ? 'center' : 'left'; label(x, n, u + (boven ? 0 : 7), v + (boven ? -9 : 5), 13.5); });
    if (prik) { x.beginPath(); x.arc(prik.x * s, prik.y * s, 8, 0, 7); x.fillStyle = '#ff9a3d'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#0a1f3a'; x.stroke(); }
    const onder = H.onder[Math.round((p + 7) * 4)];
    $('o-peil').textContent = (p > 0 ? '+' : '') + nl(p, 2) + ' m';
    const wat = p < -.1 ? 'Dit peil ligt onder het gemiddelde zeeniveau. Zo zie je welke delen het diepst liggen: vooral meren die zijn leeggepompt (droogmakerijen) en Flevoland.' : p <= .3 ? 'Dit is ongeveer het gemiddelde zeeniveau. Alles wat blauw is, zou zonder duinen, dijken en pompen onder water staan.' : p < 3 ? 'Dit is de hoogte van een gewone vloed tot een flinke storm. De zeekleistreken in Zeeland, Friesland en Groningen lopen nu ook onder.' : p < 4.6 ? 'Zo hoog kwam de zee in 1953: 3,85 meter bij Hoek van Holland en 4,55 bij Vlissingen.' : 'Hoger dan ooit gemeten aan de Nederlandse kust. De dijken van Holland zijn na 1953 ontworpen voor een waterstand van ongeveer 5 meter.';
    $('kaart-tekst').innerHTML = `<b>${nl(onder)} procent</b> van het land ligt lager dan dit peil. ${wat}` + (prik ? prik.h === null ? '<br>Deze plek ligt in open water of over de grens.' : `<br>Jouw plek ligt ongeveer <b>${nl(Math.abs(prik.h), 1)} meter ${prik.h < 0 ? 'onder' : 'boven'} NAP</b>.` : '');
  }
  const zet = keuzes($('peilknoppen'), [{ id: '0', naam: 'Zeeniveau' }, { id: '1', naam: 'Gewone vloed' }, { id: '3.75', naam: 'Storm van 1953' }], '0', id => { $('peil').value = id; kaart(); });
  $('peil').addEventListener('input', () => { zet(String(w('peil'))); kaart(); });
  $('kaart').addEventListener('click', e => {
    if (!punten) return; const r = e.currentTarget.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * H.b), y = Math.floor((e.clientY - r.top) / r.height * H.h), v = punten[y * H.b + x];
    prik = { x: x + .5, y: y + .5, h: v === 255 || v === undefined ? null : hoogte(v) }; kaart();
  });
  klaar.push(kaart); bij(kaart);

  /* ---- Twaalf plekken ---- */
  const PLEK = [
    ['Vanaf 1000', 'Het Hollandse veen', 120, 455, 'Boeren graven sloten en maken akkers van het moeras. Het veen klinkt in en verteert. Sinds het jaar 1000 zakte het ontgonnen kustland gemiddeld 1,9 meter.'],
    ['1421', 'De Biesbosch', 114, 415, 'In de nacht van 18 op 19 november breekt een storm de dijken van de Grote Hollandse Waard. Schattingen gaan van 2.000 tot 10.000 doden. Een deel van het land komt niet meer droog en wordt de Biesbosch.'],
    ['1612', 'De Beemster', 122, 508, 'Amsterdamse kooplieden betalen een dijk van 38 kilometer en 43 molens. Die malen het meer leeg. De polder, met zijn strakke patroon van rechte wegen en sloten, staat sinds 1999 op de Werelderfgoedlijst.'],
    ['1852', 'De Haarlemmermeer', 107, 480, 'Drie stoomgemalen pompen 800 miljoen kubieke meter water weg. Het grootste meer van Holland wordt land, op 5 tot 6 meter onder NAP. Schiphol ligt nu op die bodem.'],
    ['1932', 'De Afsluitdijk', 141, 557.5, 'Na de watersnood van 1916 neemt het parlement in 1918 de Zuiderzeewet aan. Op 28 mei 1932 gaat het laatste gat dicht. De Zuiderzee wordt het IJsselmeer.'],
    ['1953', 'Ouwerkerk', 57, 405, 'In de nacht van 31 januari op 1 februari verdrinken 1.836 mensen in Zeeland, Zuid-Holland en Noord-Brabant. Het laatste gat gaat op 6 november dicht, hier bij Ouwerkerk.'],
    ['1968', 'Flevoland', 153, 489, 'Oostelijk Flevoland viel droog in 1957, het zuidelijke deel in 1968. Ze horen bij de Zuiderzeewerken, het plan om de Zuiderzee af te sluiten en deels droog te leggen. Samen met de Wieringermeer en de Noordoostpolder leverde dat 165.000 hectare land op.'],
    ['1986', 'De Oosterscheldekering', 38, 407, 'De zeearm krijgt geen dam maar 62 schuiven die alleen bij storm dichtgaan. Vissers, kwekers en natuurbeschermers hadden daar jaren voor gestreden.'],
    ['1995', 'Het rivierengebied', 158, 433, 'De rivieren staan zo hoog dat de dijken het misschien niet houden. Ruim 250.000 mensen en ongeveer een miljoen dieren vertrekken uit voorzorg. De dijken houden stand.'],
    ['1997', 'De Maeslantkering', 71, 441.5, 'Twee deuren van 210 meter sluiten de Nieuwe Waterweg af als Rotterdam 3 meter boven NAP dreigt te krijgen. Op 21 december 2023 gebeurde dat voor het eerst bij die grens. In 2007 ging de kering ook al eens dicht, maar toen was de grens tijdelijk lager gezet.'],
    ['2016', 'Lent bij Nijmegen', 187.5, 430, 'De dijk gaat 350 meter landinwaarts en de Waal krijgt een tweede geul. Het water staat daardoor 35 centimeter lager bij hoogwater.'],
    ['2021', 'Valkenburg', 186.5, 319.5, 'In twee dagen valt in Zuid-Limburg 160 tot 180 millimeter regen. De Geul en andere beken overstromen. De schade: 350 tot 600 miljoen euro. Zuid-Limburg ligt ver boven de zee, maar in de smalle dalen kon het water nergens heen.']
  ];
  let gekozen = 0; const lijst = $('plek-lijst');
  lijst.innerHTML = PLEK.map(([j, n, , , t], i) => `<li><button type="button" data-i="${i}" aria-pressed="false"><b>${i + 1}</b><span>${j}</span><span>${n}</span></button><p hidden>${t}</p></li>`).join('');
  function plekken() {
    [...lijst.children].forEach((l, i) => { l.firstChild.setAttribute('aria-pressed', i === gekozen); l.lastChild.hidden = i !== gekozen; });
    const d = doek($('plek-kaart')); if (!d) return; const { x, b, s } = d;
    K.kust(x, kleur(0, .3), b, b * H.h / H.b); K.tegels(x, b, b * H.h / H.b); x.textAlign = 'center'; x.textBaseline = 'middle';
    const rij = PLEK.map((p, i) => [p, i]).filter(([, i]) => i !== gekozen).concat([[PLEK[gekozen], gekozen]]);
    rij.forEach(([p, i]) => { const aan = i === gekozen, u = X(p[2]) * s, v = Y(p[3]) * s, r = aan ? 15 : 11.5; x.beginPath(); x.arc(u, v, r, 0, 7); x.fillStyle = aan ? '#ff9a3d' : '#0a1f3a'; x.fill(); x.lineWidth = 2; x.strokeStyle = aan ? '#0a1f3a' : '#fff'; x.stroke(); x.fillStyle = aan ? '#0a1f3a' : '#fff'; x.font = `600 ${aan ? 17 : 14}px Inter, sans-serif`; x.fillText(i + 1, u, v + 1); });
  }
  lijst.addEventListener('click', e => { const k = e.target.closest('button'); if (k) { gekozen = Number(k.dataset.i); plekken(); } });
  $('plek-kaart').addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * H.b, y = (e.clientY - r.top) / r.height * H.h; let m = [1e9, 0]; PLEK.forEach((p, i) => { const a = Math.hypot(X(p[2]) - x, Y(p[3]) - y); if (a < m[0]) m = [a, i]; }); gekozen = m[1]; plekken(); });
  klaar.push(plekken); bij(plekken);
})();
