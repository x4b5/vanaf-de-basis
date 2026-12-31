/* De kaart met elf witte vlekken: elke vlek is een vraag. Het eiland is een veelhoek, verdeeld met een Voronoi-indeling. Onderaan staat de lijst met wat je kunt doen. */
(function () {
  'use strict';
  const { K, $, f1, tekst, zet, raak, klik, zeg, regels, bewaard, bewaar } = Teken;
  const V = window.VLEKKEN = [
    { id: 'verdrinken', naam: 'Verdrinken', vraag: 'Hoe ziet iemand eruit die aan het verdrinken is?', a: ['Rechtop en stil, met de mond net op het water', 'Zwaaiend en om hulp roepend', 'Wild spetterend met armen en benen'], g: 0, uit: 'Wie verdrinkt, krijgt te weinig lucht om te roepen. Zwaaien lukt meestal ook niet, want de armen duwen op het water.', doe: 'Vraag iemand die stil in het water hangt: ‘Gaat het?’ Komt er geen antwoord, roep dan hulp en bel 112.' },
    { id: 'koolmonoxide', naam: 'Koolmonoxide', vraag: 'Er hangt koolmonoxide in huis. Wat doet een gewone rookmelder?', a: ['Hij gaat af, maar later dan bij rook', 'Niets', 'Hij gaat af zodra het gevaarlijk wordt'], g: 1, uit: 'Koolmonoxide is geen rook. Je hebt er een aparte melder voor nodig.', doe: 'Kijk of er bij je cv-ketel, geiser of kachel een koolmonoxidemelder hangt, en of hij over de datum is.' },
    { id: 'sepsis', naam: 'Sepsis', vraag: 'Hoeveel mensen overlijden er in Nederland per jaar aan sepsis?', a: ['Ongeveer 100', 'Ongeveer 1.000', 'Ongeveer 10.000'], g: 2, uit: 'Dat schatten onderzoekers van het academisch ziekenhuis in Groningen en het gezondheidsinstituut RIVM. Sepsis is een ontspoorde reactie van het lichaam op een infectie.', doe: 'Onthoud één zin voor de dokter: ‘Zou het sepsis kunnen zijn?’' },
    { id: 'garantie', naam: 'Garantie', vraag: 'Een dure wasmachine gaat na drie jaar vanzelf stuk. Heb je nog recht op gratis reparatie?', a: ['Vaak wel', 'Nee, na twee jaar houdt het op', 'Alleen met een bijgekochte garantie'], g: 0, uit: 'De wet noemt geen vaste termijn. Een product moet zo lang meegaan als je er redelijkerwijs van mag verwachten.', doe: 'Gaat er iets te vroeg stuk, ga dan binnen twee maanden naar de winkel die het verkocht, ook als het al ouder is dan twee jaar.' },
    { id: 'erven', naam: 'Erven', vraag: 'Twee mensen wonen twintig jaar samen. Ze zijn niet getrouwd en hebben geen testament. Eén overlijdt. Wie erft?', a: ['De partner', 'De partner en de familie, elk de helft', 'De familie'], g: 2, uit: 'Volgens de wet erven alleen een echtgenoot, een geregistreerd partner en bloedverwanten. Hoelang je samenwoont, maakt niet uit.', doe: 'Woon je samen zonder huwelijk of geregistreerd partnerschap, zoek dan op of er een testament en een samenlevingscontract zijn.' },
    { id: 'zes-weken', naam: 'Zes weken', vraag: 'De gemeente vordert onterecht geld van je terug. Na drie maanden maak je bezwaar. Wat gebeurt er meestal?', a: ['De gemeente bekijkt alsnog of ze gelijk had', 'Je bent te laat, en de fout blijft staan', 'Je betaalt een toeslag en het telt mee'], g: 1, uit: 'Bezwaar maken kan zes weken. Daarna geldt een besluit in de regel als juist, ook als het fout is.', doe: 'Schrijf op elk besluit van de overheid meteen de laatste dag waarop je bezwaar kunt maken.' },
    { id: 'kosten', naam: 'Kosten', vraag: 'Je belegt een bedrag dertig jaar lang. De kosten zijn 1 procent per jaar. Welk deel van je eindbedrag ben je daaraan kwijt?', a: ['Ongeveer 1 procent', 'Ongeveer 10 procent', 'Ongeveer 25 procent'], g: 2, uit: 'De kosten gaan elk jaar van het hele bedrag af, en wat eraf is, groeit niet meer mee.', doe: 'Zoek van je pensioen of beleggingen het kostenpercentage per jaar op.' },
    { id: 'kinderen', naam: 'Kinderen', vraag: 'Hoeveel van alle eenjarigen op de wereld zijn ingeënt tegen een of meer ziekten?', a: ['20 procent', '80 procent of meer', '50 procent'], g: 1, uit: 'In 2025 kreeg 90 procent ten minste één prik tegen difterie, tetanus en kinkhoest. Mede daardoor is de kindersterfte sinds 1990 meer dan gehalveerd.', doe: 'Lees je een alarmerend bericht over de wereld, zoek dan op of het nu beter of slechter gaat dan twintig jaar geleden.' },
    { id: 'lood', naam: 'Lood', vraag: 'Hoeveel kinderen op de wereld hebben te veel lood in hun bloed?', a: ['Ongeveer 1 op de 3', 'Ongeveer 1 op de 300', 'Ongeveer 1 op de 3.000'], g: 0, uit: 'Dat schat onder andere UNICEF. Lood remt de ontwikkeling van de hersenen, en een veilige hoeveelheid is niet bekend.', doe: 'Is je huis van voor 1960, tik dan met een lepel op de waterleiding bij de meter. Lood klinkt dof.' },
    { id: 'zeekabels', naam: 'Zeekabels', vraag: 'Je videobelt met iemand in New York. Hoe steekt het beeld de oceaan over?', a: ['Via een satelliet', 'Door een kabel op de zeebodem', 'Van zendmast naar zendmast'], g: 1, uit: 'Ongeveer 99 procent van het internetverkeer tussen werelddelen gaat door zulke kabels.', doe: 'Bedenk wat jij niet meer kunt als internet een dag wegvalt, zoals betalen of de weg vinden.' },
    { id: 'zonnestorm', naam: 'Zonnestorm', vraag: 'In maart 1989 viel in de hele Canadese provincie Quebec de stroom uit. Waardoor?', a: ['Een sneeuwstorm', 'Een aanslag', 'Een uitbarsting op de zon'], g: 2, uit: 'Zes miljoen mensen zaten negen uur zonder stroom. Een zonnestorm wekt stroom op in lange hoogspanningslijnen.', doe: 'Leg iets te eten, water, een zaklamp, een radio op batterijen en contant geld klaar voor drie dagen.' }
  ];
  // plek van elk gebied op het eiland, van 0 tot 1: breed scherm en telefoon
  const BREED = [[.13, .3], [.17, .72], [.36, .18], [.38, .55], [.36, .88], [.56, .82], [.58, .42], [.6, .14], [.8, .2], [.79, .56], [.83, .84]];
  const SMAL = [[.2, .1], [.72, .12], [.17, .32], [.55, .32], [.88, .36], [.24, .53], [.68, .54], [.19, .74], [.52, .74], [.82, .77], [.47, .9]];
  const KUST = [0, 3, -2, 4, -5, -1, 3, 5, -3, 1, 5, -2, -6, 2, 4, 0, -4, 3, 6, -1, -5, 2, 5, -3, 1, 4, -4, 2, 5, -1, 3, -5];
  function cellen(P, b, h, m) {
    const kust = KUST.map((k, i) => { const a = i / KUST.length * 2 * Math.PI, e = 2 / 3.6, c = Math.cos(a), s = Math.sin(a), r = 1 - .035 * (k + 6) / 6; return [b / 2 + Math.sign(c) * Math.abs(c) ** e * (b / 2 - m) * r, h / 2 + Math.sign(s) * Math.abs(s) ** e * (h / 2 - m) * r]; });
    const Q = P.map(([x, y]) => [x * b, y * h]);
    return Q.map((p, i) => {
      let v = kust;
      Q.forEach((q, j) => {
        if (i === j) return; const nx = q[0] - p[0], ny = q[1] - p[1], c = (q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2, d = z => nx * z[0] + ny * z[1] - c, uit = [];
        v.forEach((z, k) => { const w = v[(k + 1) % v.length], dz = d(z), dw = d(w); if (dz <= 0) uit.push(z); if (dz < 0 !== dw < 0) { const t = dz / (dz - dw); uit.push([z[0] + (w[0] - z[0]) * t, z[1] + (w[1] - z[1]) * t]); } }); v = uit;
      });
      // zwaartepunt van het gebied: daar past de naam het best
      let o = 0, x = 0, y = 0; v.forEach((z, k) => { const w = v[(k + 1) % v.length], f = z[0] * w[1] - w[0] * z[1]; o += f; x += (z[0] + w[0]) * f; y += (z[1] + w[1]) * f; });
      return { v, x: x / o / 3, y: y / o / 3 };
    });
  }
  const antw = bewaard.kaart || {}; let nu = V.findIndex(v => !(v.id in antw)); if (nu < 0) nu = 0;
  const wist = v => antw[v.id] === v.g;
  const teken = zet('p-kaart', b => {
    const smal = b < 560, h = smal ? b * 1.32 : b * .62, C = cellen(smal ? SMAL : BREED, b, h, 12), m = smal ? 13.5 : 15;
    let s = `<rect width="${b}" height="${f1(h)}" rx="12" fill="${K.water}"/>`, namen = '';
    [...C.keys()].sort((p, q) => (p === nu) - (q === nu)).forEach(i => {
      const c = C[i], v = V[i], heeft = v.id in antw, R = heeft ? regels(v.naam, 200, m) : [];
      s += `<g class="gebied${i === nu ? ' nu' : ''}" ${raak('vlek', i, `Vlek ${i + 1}: ${heeft ? v.naam + (wist(v) ? ', goed beantwoord' : ', was nieuw') : 'nog onbekend'}`)}><path class="land" d="M${c.v.map(z => z.map(f1).join(' ')).join('L')}Z" fill="${!heeft ? '#fff' : wist(v) ? '#8fd3b1' : '#ffb680'}" stroke="${K.inkt}" stroke-width="2.5" stroke-linejoin="round" ${heeft ? '' : 'stroke-dasharray="7 6"'}/></g>`;
      namen +=
        `<circle cx="${f1(c.x)}" cy="${f1(c.y - (heeft ? 10 : 0))}" r="16" fill="${i === nu ? K.geel : K.inkt}" stroke="${K.inkt}" stroke-width="2"/><text x="${f1(c.x)}" y="${f1(c.y - (heeft ? 10 : 0))}" dy=".36em" text-anchor="middle" style="font-size:15px;font-weight:600;fill:${i === nu ? K.inkt : '#fff'}">${i + 1}</text>` +
        R.map((r, k) => tekst(c.x, c.y + 23 + k * 17, r, { anker: 'middle', maat: m, vet: 1 })).join('');
    });
    // namen en cijfers als laatste, zodat een buurvlak er niet overheen valt
    return { h, s: s + `<g pointer-events="none" aria-hidden="true">${namen}</g>` };
  });
  function stand() {
    const n = V.filter(v => v.id in antw).length, w = V.filter(wist).length;
    zeg('kaart-stand', n < V.length ? `${n} van de ${V.length} vlekken ingekleurd.` : `De kaart is vol. ${w} van de ${V.length} had je goed.`); $('kaart-weg').hidden = !n;
    const fout = V.filter(v => v.id in antw && !wist(v)), rest = fout.concat(V.filter(v => !(v.id in antw)), V.filter(wist));
    zeg('doelijst', rest.map(v => `<li><label><input type="checkbox" data-doe="${v.id}"${(bewaard.gedaan || {})[v.id] ? ' checked' : ''}><span><i>${v.naam}.</i> ${v.doe}</span></label></li>`).join(''));
    zeg('doe-uitleg', fout.length ? 'Wat nieuw voor je was, staat vooraan.' : n ? '' : 'Kleur je bovenaan de kaart in, dan komt wat nieuw voor je was vooraan te staan.');
  }
  function vraag() {
    const v = V[nu], heeft = v.id in antw, volg = V.findIndex((x, i) => i !== nu && !(x.id in antw));
    $('kaart-vraag').innerHTML = `<p class="nummer">Vlek ${nu + 1} van ${V.length}</p><h2>${v.vraag}</h2><div class="antwoorden">${v.a.map((t, i) => `<button type="button" data-a="${i}" ${heeft ? 'disabled' : ''} class="${heeft && i === v.g ? 'goed' : heeft && i === antw[v.id] ? 'mis' : ''}">${t}</button>`).join('')}${heeft ? '' : '<button type="button" class="geenidee" data-a="-1">Geen idee</button>'}</div>` +
      `<div aria-live="polite" id="kaart-antwoord">${heeft ? `<p><b>${wist(v) ? 'Goed.' : 'Nieuw voor je.'}</b> ${v.uit}</p>` : ''}</div>` + (heeft ? `<div class="knoppen">${volg >= 0 ? '<button type="button" class="groot" id="kaart-volgende">Volgende vlek</button>' : ''}<a class="lees" href="#${v.id}">Lees verder over ${v.naam.toLowerCase()}</a></div>` : '');
  }
  $('kaart-vraag').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'kaart-volgende') { nu = V.findIndex((x, i) => i > nu && !(x.id in antw)); if (nu < 0) nu = V.findIndex(x => !(x.id in antw)); vraag(); teken(); $('kaart-vraag').querySelector('[data-a]').focus({ preventScroll: true }); return; }
    if (b.dataset.a) { antw[V[nu].id] = +b.dataset.a; bewaar('kaart', antw); vraag(); teken(); stand(); ($('kaart-volgende') || $('kaart-vraag').querySelector('.lees')).focus({ preventScroll: true }); }
  });
  klik('p-kaart', 'vlek', i => { nu = +i; vraag(); teken(); });
  $('kaart-weg').addEventListener('click', () => { V.forEach(v => delete antw[v.id]); bewaar('kaart', antw); nu = 0; vraag(); teken(); stand(); });
  $('doelijst').addEventListener('change', e => { const g = bewaard.gedaan || {}; g[e.target.dataset.doe] = e.target.checked; bewaar('gedaan', g); });
  document.querySelectorAll('.vijf textarea').forEach((t, i) => { t.value = (bewaard.eigen || [])[i] || ''; t.addEventListener('input', () => { const x = bewaard.eigen || []; x[i] = t.value; bewaar('eigen', x); }); });
  vraag(); stand();
})();
