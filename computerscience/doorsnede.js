/* Opengewerkte tekeningen: dingen die je met een schuif uit elkaar trekt, met genummerde onderdelen.
   Alles is opgebouwd uit blokken in een schuin aanzicht. x loopt naar rechtsonder, y naar linksonder, z omhoog. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, a, ouder) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (ouder) ouder.append(e); return e; };
  const html = (tag, klas, tekst) => { const e = document.createElement(tag); if (klas) e.className = klas; if (tekst != null) e.textContent = tekst; return e; };
  const pt = (x, y, z) => [(x - y) * 0.866, (x + y) * 0.5 - z];
  const vlak = (g, klas, ...p) => el('path', { class: klas, d: 'M' + p.map(q => pt(...q).map(n => n.toFixed(2)).join(' ')).join('L') + 'Z' }, g);
  function blok(g, x, y, z, b, d, h, soort) {
    vlak(g, 'links ' + soort, [x, y + d, z], [x + b, y + d, z], [x + b, y + d, z + h], [x, y + d, z + h]);
    vlak(g, 'rechts ' + soort, [x + b, y, z], [x + b, y + d, z], [x + b, y + d, z + h], [x + b, y, z + h]);
    vlak(g, 'boven ' + soort, [x, y, z + h], [x + b, y, z + h], [x + b, y + d, z + h], [x, y + d, z + h]);
  }
  const plat = (g, klas, x, y, z, b, d) => vlak(g, klas, [x, y, z], [x + b, y, z], [x + b, y + d, z], [x, y + d, z]);

  /* o.lagen: van onder naar boven, elk met `los` (hoe hoog hij zweeft als alles open is) en `teken(deel)`.
     deel(id, functie, [x, y, z]) maakt één onderdeel met een nummertje op die plek. */
  function anatomie(doel, o) {
    const vak = document.getElementById(doel);
    const s = el('svg', { viewBox: o.vb, role: 'img', 'aria-label': o.label });
    const kant = html('div', 'stuk');
    const schuifLabel = html('label', 'schuif', o.schuif), schuif = html('input'), lijst = html('ol', 'onderdelen'), uitleg = html('div', 'deeluitleg');
    schuif.type = 'range'; schuif.min = 0; schuif.max = 100; schuif.value = 100; schuif.id = doel + '-open'; schuifLabel.htmlFor = schuif.id;
    uitleg.setAttribute('aria-live', 'polite');
    kant.append(schuifLabel, schuif, lijst, uitleg);
    vak.append(s, kant);
    const nr = id => o.delen.findIndex(d => d.id === id) + 1;
    const lagen = o.lagen.map(l => {
      const g = el('g', {}, s);
      l.teken((id, f, m) => {
        const d = el('g', { class: 'deel-' + id + ' onderdeel' }, g);
        f(d);
        const [x, y] = pt(...m), k = el('g', { class: 'nummer', transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')' }, d);
        el('circle', { r: 5.2 }, k); el('text', { y: 2.5, 'text-anchor': 'middle' }, k).textContent = nr(id);
        d.addEventListener('click', () => kies(id));
      });
      return [g, l.los];
    });
    function kies(id) {
      const d = o.delen.find(q => q.id === id);
      s.querySelectorAll('.onderdeel').forEach(g => g.classList.toggle('gekozen', g.classList.contains('deel-' + id)));
      lijst.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      uitleg.replaceChildren(html('b', '', d.naam), html('p', '', d.tekst));
      if (d.naar) { const a = html('a', '', 'Lees verder: ' + document.getElementById(d.naar).dataset.naam); a.href = '#' + d.naar; uitleg.append(a); }
    }
    o.delen.forEach((d, i) => {
      const li = html('li'), b = html('button', '', ''); b.type = 'button'; b.dataset.id = d.id;
      b.append(html('span', '', i + 1), d.naam); b.addEventListener('click', () => kies(d.id)); li.append(b); lijst.append(li);
    });
    const open = () => lagen.forEach(([g, los]) => g.setAttribute('transform', 'translate(0 ' + (-los * schuif.value / 100).toFixed(2) + ')'));
    schuif.addEventListener('input', open); open(); kies(o.eerst || o.delen[0].id);
  }

  /* ---------- een laptop, laag voor laag ---------- */
  anatomie('d-laptop', {
    vb: '-64 -188 154 278', label: 'Opengewerkte laptop met acht genummerde onderdelen', schuif: 'Trek de laptop uit elkaar', eerst: 'processor',
    delen: [
      { id: 'scherm', naam: 'Scherm', tekst: 'Miljoenen puntjes, elk met een beetje rood, groen en blauw. Voor de computer is het een lange lijst getallen.', naar: 'bits' },
      { id: 'toetsen', naam: 'Toetsenbord', tekst: 'Een toets is een schakelaar. Druk je erop, dan krijgt jouw programma meteen een beurt van de processor.', naar: 'planner' },
      { id: 'processor', naam: 'Processor', tekst: 'Voert opdrachten uit, één voor één en miljarden per seconde. Dit is waar het rekenen gebeurt.', naar: 'processor' },
      { id: 'geheugen', naam: 'Werkgeheugen', tekst: 'Hier ligt waar je nu mee bezig bent. Snel, maar zonder stroom is alles weg. Vergelijk het met je bureau.', naar: 'processor' },
      { id: 'opslag', naam: 'Opslag', tekst: 'Hier staan je foto’s en programma’s, ook als de laptop uit is. Trager dan werkgeheugen, wel veel groter. Vergelijk het met de kast.', naar: 'database' },
      { id: 'wifi', naam: 'Wifi-chip', tekst: 'Maakt van pakketjes radiogolven, en andersom. Je router vangt ze op en stuurt ze verder.', naar: 'internet' },
      { id: 'bord', naam: 'Moederbord', tekst: 'De plaat met koperen baantjes die alles verbindt. Een spoorkaart voor stroompjes.', naar: 'poorten' },
      { id: 'accu', naam: 'Accu', tekst: 'Neemt vaak de meeste ruimte in. Elke schakelaar die omgaat, kost een beetje stroom.' }
    ],
    lagen: [
      { los: 0, teken(deel) {
        deel('accu', g => { blok(g, 0, 0, 0, 100, 70, 3, 'kast'); for (let i = 0; i < 4; i++) blok(g, 6 + i * 23, 34, 3, 20, 30, 3, 'delen'); }, [17, 50, 6]);
      } },
      { los: 46, teken(deel) {
        deel('bord', g => {
          blok(g, 4, 4, 6, 92, 34, 2, 'bord');
          for (const [x, y, b, d] of [[10, 12, 24, .8], [10, 16, 24, .8], [10, 20, 24, .8], [54, 14, 12, .8], [54, 18, 12, .8], [54, 22, 12, .8], [40, 28, .8, 6], [44, 28, .8, 6], [48, 28, .8, 6]]) plat(g, 'baan', x, y, 8, b, d);
          for (let i = 0; i < 6; i++) blok(g, 56 + i * 4, 32, 8, 2, 2, 1.5, 'klein');
        }, [89, 33, 8]);
        deel('opslag', g => { blok(g, 8, 10, 8, 22, 12, 2.5, 'delen'); plat(g, 'baan', 10, 12, 10.5, 8, 8); plat(g, 'baan', 20, 12, 10.5, 8, 8); }, [19, 16, 10.5]);
        deel('processor', g => { blok(g, 35, 8, 8, 20, 20, 2, 'klein'); blok(g, 39, 12, 10, 12, 12, 2, 'delen'); }, [45, 18, 12]);
        deel('geheugen', g => { for (let i = 0; i < 2; i++) { blok(g, 64, 8 + i * 9, 8, 18, 6, 3, 'delen'); } }, [73, 11, 11]);
        deel('wifi', g => { blok(g, 12, 27, 8, 12, 8, 2, 'delen'); }, [18, 31, 10]);
      } },
      { los: 122, teken(deel) {
        deel('toetsen', g => {
          blok(g, 0, 0, 8, 100, 70, 3, 'kast');
          for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) if (!(r === 3 && k > 2 && k < 8)) blok(g, 7 + k * 8, 7 + r * 8, 11, 6.4, 6.4, 1.2, 'delen');
          blok(g, 31, 31, 11, 38.4, 6.4, 1.2, 'delen'); plat(g, 'baan', 34, 45, 11, 32, 19);
        }, [50, 54, 11]);
      } },
      { los: 172, teken(deel) {
        deel('scherm', g => {
          blok(g, 0, 0, 11, 100, 70, 2.5, 'kast'); plat(g, 'glas', 4, 4, 13.5, 92, 62);
          for (let i = 0; i < 15; i++) for (let j = 0; j < 9; j++) if ((i * 7 + j * 5 + i * j) % 4) plat(g, 'pixel', 7 + i * 5.9, 7 + j * 6.3, 13.5, 4, 4);
        }, [50, 35, 13.5]);
      } }
    ]
  });

  /* ---------- een processor met het deksel eraf ---------- */
  anatomie('d-chip', {
    vb: '-66 -100 134 180', label: 'Opengewerkte processor met zes genummerde onderdelen', schuif: 'Til het deksel op', eerst: 'besturing',
    delen: [
      { id: 'besturing', naam: 'Besturing', tekst: 'Leest de volgende opdracht en zet de juiste schakelaars om. De kok die het recept volgt.' },
      { id: 'reken', naam: 'Rekendeel', tekst: 'Hier zitten de optelpoorten uit het vorige hoofdstuk, met tientallen naast elkaar.', naar: 'poorten' },
      { id: 'hand', naam: 'Registers', tekst: 'Een paar piepkleine vakjes voor het getal waar het nu om gaat. In het proefje hieronder heet dit "de hand".' },
      { id: 'cache', naam: 'Cache', tekst: 'Klein, supersnel geheugen vlak naast het rekenwerk. Wat je vaak nodig hebt, ligt op het aanrecht en niet in de kelder.' },
      { id: 'deksel', naam: 'Deksel', tekst: 'Metaal dat de warmte afvoert. Miljarden schakelaars die steeds omgaan, worden samen flink heet.' },
      { id: 'voet', naam: 'Contactpunten', tekst: 'Honderden aansluitingen aan de onderkant. Hier komen stroom en getallen binnen.' }
    ],
    lagen: [
      { los: 0, teken(deel) { deel('voet', g => {
        for (let i = 0; i < 9; i++) blok(g, 4 + i * 8, 66, -4, 3, 3, 4, 'klein'); for (let i = 0; i < 9; i++) blok(g, 71, 2 + i * 8, -4, 3, 3, 4, 'klein');
        blok(g, 0, 0, 0, 75, 70, 4, 'bord');
        for (let i = 0; i < 8; i++) { plat(g, 'baan', 5 + i * 8.5, 3, 4, 4, 3); plat(g, 'baan', 5 + i * 8.5, 64, 4, 4, 3); }
      }, [70, 65, 4]); } },
      { los: 26, teken(deel) {
        deel('cache', g => { blok(g, 14, 12, 4, 47, 46, 3, 'kast'); for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) blok(g, 17 + k * 5.2, 41 + r * 5, 7, 4.2, 4, 1.4, 'delen'); }, [38, 48, 8.4]);
        deel('besturing', g => { blok(g, 17, 15, 7, 15, 22, 2.5, 'delen'); for (let i = 0; i < 4; i++) plat(g, 'baan', 19, 18 + i * 5, 9.5, 11, 1); }, [24.5, 26, 9.5]);
        deel('reken', g => { blok(g, 35, 15, 7, 23, 12, 4, 'delen'); for (let i = 0; i < 5; i++) plat(g, 'baan', 37 + i * 4.2, 17, 11, 2.4, 8); }, [46.5, 21, 11]);
        deel('hand', g => { for (let i = 0; i < 4; i++) blok(g, 35 + i * 6, 30, 7, 5, 7, 2, 'delen'); }, [46.5, 33.5, 9]);
      } },
      { los: 84, teken(deel) { deel('deksel', g => { blok(g, 9, 8, 8, 57, 54, 5, 'kast'); plat(g, 'baan', 15, 14, 13, 45, 1); plat(g, 'baan', 15, 55, 13, 45, 1); }, [37, 35, 13]); } }
    ]
  });

  /* ---------- een pakketje: envelop in envelop in envelop ---------- */
  anatomie('d-pakket', {
    vb: '-48 -108 120 166', label: 'Opengewerkt pakketje met vier genummerde lagen', schuif: 'Pak het pakketje uit', eerst: 'tcp',
    delen: [
      { id: 'inhoud', naam: 'Inhoud', tekst: 'Een klein stukje van jouw bericht, hooguit zo’n 1.500 tekens. Als je veilig verbonden bent, is dit versleuteld.' },
      { id: 'tcp', naam: 'Volgnummer', tekst: 'Hoort bij TCP. Het nummer zegt waar dit stukje in het geheel past. Er staat ook een controlegetal op, om schade te ontdekken.' },
      { id: 'ip', naam: 'Adressen', tekst: 'Hoort bij IP. Van welk apparaat komt dit, en waar moet het heen? Elke tussenstop leest alleen dit.' },
      { id: 'lokaal', naam: 'Eerstvolgende stop', tekst: 'De buitenste envelop geldt alleen voor het eerste stuk, zoals de wifi tot je router. Bij elke tussenstop komt er een nieuwe omheen.' }
    ],
    lagen: [
      { los: 0, teken(deel) { deel('inhoud', g => { blok(g, 16, 12, 0, 44, 26, 5, 'delen'); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) if ((r * 5 + k * 3) % 5) plat(g, 'pixel', 20 + k * 5.4, 16 + r * 6.5, 5, 3.6, 3.6); }, [55, 33, 5]); } },
      { los: 26, teken(deel) { deel('tcp', g => { blok(g, 11, 8, 5, 54, 34, 3, 'kast'); for (let k = 0; k < 6; k++) plat(g, k === 2 ? 'pixel' : 'baan', 16 + k * 7, 14, 8, 5, 5); plat(g, 'baan', 16, 24, 8, 40, 2); plat(g, 'baan', 16, 30, 8, 26, 2); }, [59, 36, 8]); } },
      { los: 58, teken(deel) { deel('ip', g => { blok(g, 6, 4, 8, 64, 42, 3, 'bord'); plat(g, 'baan', 12, 10, 11, 24, 2.4); plat(g, 'baan', 12, 15, 11, 18, 2.4); plat(g, 'pixel', 30, 28, 11, 30, 3); plat(g, 'pixel', 30, 34, 11, 22, 3); }, [64, 14, 11]); } },
      { los: 92, teken(deel) { deel('lokaal', g => { blok(g, 0, 0, 11, 76, 50, 3, 'kast'); vlak(g, 'baan', [0, 0, 14], [38, 27, 14], [76, 0, 14], [73, 0, 14], [38, 24.5, 14], [3, 0, 14]); }, [38, 39, 14]); } }
    ]
  });

  /* ---------- doorsnede van een transistor ---------- */
  const t = document.getElementById('d-transistor'), knop = document.getElementById('d-spanning'), tekst = document.getElementById('d-ttekst');
  t.innerHTML = '<rect class="grond" x="10" y="92" width="380" height="104" rx="4"/>' +
    '<path class="put" d="M30 92h100v26q0 18-18 18H48q-18 0-18-18z"/><path class="put" d="M270 92h100v26q0 18-18 18h-64q-18 0-18-18z"/>' +
    '<rect class="kanaal" x="128" y="92" width="144" height="14"/><rect class="isolatie" x="124" y="80" width="152" height="12"/>' +
    '<rect class="stuur" x="130" y="42" width="140" height="38" rx="3"/>' +
    '<path class="stroomlijn" d="M80 20V104Q80 100 128 99H272Q320 100 320 104V20"/><path class="metaal" d="M62 58h36v34H62zM302 58h36v34h-36z"/>' +
    '<g class="tl"><text x="80" y="124">bron</text><text x="320" y="124">afvoer</text><text class="op" x="200" y="66">stuurplaatje</text><text x="200" y="166">silicium</text></g>' +
    '<path class="aanwijs" d="M276 86H352"/><text x="356" y="90">isolatie</text>';
  let aan = false;
  const toon = () => {
    t.classList.toggle('open', aan); knop.setAttribute('aria-pressed', String(aan)); knop.textContent = aan ? 'Haal de spanning eraf' : 'Zet spanning op het stuurplaatje';
    tekst.textContent = aan ? 'Aan. De spanning trekt ladingen naar boven. Er ontstaat een bruggetje en de stroom loopt van bron naar afvoer.' : 'Uit. Tussen bron en afvoer zit silicium dat niet geleidt. Er loopt geen stroom.';
  };
  knop.addEventListener('click', () => { aan = !aan; toon(); }); toon();
})();
