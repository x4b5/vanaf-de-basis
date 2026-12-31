/* De zeven akkoorden van een toonsoort, een eigen rij maken, en stemvoering. */
(function () {
  'use strict';
  const S = window.Schrift, L = window.Leer, B = window.Beeld, K = window.Klank, { $ } = S;
  const DRIE = ['C', 'D:m', 'E:m', 'F', 'G', 'A:m', 'B:dim'], VIER = ['C:maj7', 'D:m7', 'E:m7', 'F:maj7', 'G:7', 'A:m7', 'B:m7♭5'], ROM = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  const FUNCTIE = ['rust', 'weg', 'rust', 'weg', 'spanning', 'rust', 'spanning'];
  let vier = false, rij = [0, 5, 1, 4, 0];
  const naam = i => (vier ? VIER : DRIE)[i], een = i => { const g = L.ligging(naam(i)); K.een([L.bas([naam(i)])[0], ...g.map(n => n.m)], 1.1); };
  function trappen() {
    S.stapel($('p-trappen'), (vier ? VIER : DRIE).map(L.tonen), { onder: ROM, sp: $('p-trappen').clientWidth < 560 ? 10.5 : 13 });
    $('trap-knoppen').innerHTML = ROM.map((r, i) => `<button type="button" data-i="${i}" class="f-${FUNCTIE[i]}"><b>${r}</b><span>${B.naam(naam(i))}</span></button>`).join('');
    const q = B.reeks(rij.map(naam)); $('p-rij').toggleAttribute('hidden', !rij.length); if (rij.length) B.banen($('p-rij'), q.groepen, { namen: q.namen, onder: rij.map(i => ROM[i]) });
    $('hoor-rij').disabled = $('rij-terug').disabled = !rij.length; const n = rij.length, l = rij[n - 1], v = rij[n - 2];
    $('trap-tekst').textContent = !n ? 'Klik hierboven op een akkoord om een rij te beginnen.' : n === 1 ? 'Zet er nog een akkoord achter, dan hoor je de stap van het ene naar het andere.' : FUNCTIE[v] === 'spanning' && l === 0 ? 'Spanning, dan rust. Je rij komt thuis.' : FUNCTIE[v] === 'spanning' && l === 5 ? 'Na spanning verwacht je I, maar je krijgt vi. Twee van de drie tonen zijn dezelfde, dus het past wel, maar je bent nog niet echt thuis.' : l === 0 ? (FUNCTIE[v] === 'weg' ? 'Je komt thuis zonder dat er eerst spanning was. Dat klinkt zachter dan een slot waarin V aan I voorafgaat.' : 'Je bent thuis, maar je was nauwelijks weg.') : FUNCTIE[l] === 'spanning' ? 'De rij eindigt op spanning. Zet er I achter en luister nog eens.' : FUNCTIE[l] === 'weg' ? 'De rij is van huis en klinkt nog niet af. Zet er V achter voor meer spanning, of ga rechtstreeks terug naar I.' : 'De rij eindigt redelijk rustig, maar pas met I erachter klinkt hij echt af.';
  }
  $('trap-knoppen').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; K.stop(); const i = +b.dataset.i; if (rij.length >= 6) rij = []; rij.push(i); trappen(); een(i); $('trap-knoppen').children[i].focus(); });
  $('rij-terug').addEventListener('click', () => { K.stop(); rij.pop(); trappen(); }); S.keuze($('trap-soort'), { 3: 'Drie tonen', 4: 'Vier tonen' }, k => { vier = k === '4'; K.stop(); trappen(); }, '3'); S.opnieuw(trappen);
  B.reeksKnop($('hoor-rij'), () => ({ ...B.reeks(rij.map(naam)), el: $('p-rij') }));

  // stemvoering: alles in grondligging, of de kortste weg
  const REEKS = { simpel: ['C', 'F', 'G', 'C'], jazz: ['D:m7', 'G:7', 'C:maj7'], ketting: ['D:m7', 'G:7', 'C:maj7', 'F:maj7', 'B:m7♭5', 'E:7', 'A:m7'] }; let r = 'simpel', kort = false;
  const blok = n => { const t = L.tonen(n), v = t.length === 3 ? [...t, { ...t[0], s: t[0].s + 7, m: t[0].m + 12 }] : t; const af = v[0].m > 67 ? -1 : 0; return v.map(x => ({ ...x, m: x.m + 12 * af, s: x.s + 7 * af })); };
  const stemmen = () => { const n = REEKS[r]; return { groepen: kort ? L.voer(n) : n.map(blok), bas: L.bas(n), namen: n.map(B.naam), el: $('p-stem') }; };
  const som = g => g.slice(1).reduce((a, x, i) => a + L.weg(g[i], x), 0);
  function stem() { const q = stemmen(), n = REEKS[r]; B.banen($('p-stem'), q.groepen, { namen: q.namen }); const a = som(n.map(blok)), b = som(L.voer(n));
    $('stem-uit').textContent = kort ? `Samen leggen de vier stemmen ${b} halve tonen af, in plaats van ${a}. ` + (r === 'simpel' ? 'Van C naar F blijft de c liggen.' : r === 'jazz' ? 'Kijk naar f en c in Dm7: de c zakt een halve toon naar b, daarna zakt de f naar e.' : 'Per akkoord blijven er tonen liggen en zakken er tonen één stap. Zo klinkt een lange ketting als één beweging.') : `Alle stemmen springen tegelijk, samen ${a} halve tonen. Het klopt, maar het klinkt als losse blokken.`; }
  S.keuze($('stem-reeks'), { simpel: 'I – IV – V – I', jazz: 'ii – V – I', ketting: 'De hele kring' }, k => { r = k; K.stop(); stem(); }, r); S.keuze($('stem-hoe'), { blok: 'Blokken verschuiven', kort: 'Kortste weg' }, k => { kort = k === 'kort'; K.stop(); stem(); }, 'blok'); S.opnieuw(stem);
  B.reeksKnop($('hoor-stem'), stemmen);

  // hoeveel halve tonen ligt elk akkoord van dezelfde soort weg
  const SRT = { maj: ['majeur', 'C'], dom: ['dominant septiem', 'G'], half: ['halfverminderd', 'B'], dim: ['verminderd septiem', 'B'], aug: ['overmatig', 'C'] }, CODE = { maj: '', dom: '7', half: 'm7♭5', dim: 'dim7', aug: 'aug' }; let srt = 'maj';
  function afstand() { const [nm, g] = SRT[srt], code = CODE[srt], van = g + (code && ':' + code), i0 = L.PC.indexOf(g), a = L.PC.map((_, k) => L.PC[(i0 + k) % 12]), d = a.map(x => L.kortste(van, x + (code && ':' + code))), el = $('p-afstand'), b = S.svg(el, 170), w = b / 12; el.innerHTML = a.map((x, k) => `<rect x="${S.f(k * w + 2)}" y="${140 - d[k] * 20}" width="${S.f(w - 4)}" height="${d[k] * 20 || 2}" fill="${d[k] <= 2 ? '#a01549' : '#e9b9c8'}"/>` + S.zeg(d[k], k * w + w / 2, 132 - d[k] * 20, 14, 'class="vet"') + S.zeg(x, k * w + w / 2, 160, 14)).join('');
    const dicht = a.filter((_, k) => k && d[k] <= 2); $('afstand-tekst').textContent = `Vanaf ${B.naam(van)} (${nm}). ` + { maj: `Alles ligt minstens twee halve tonen ver. Het dichtst liggen ${dicht.join(' en ')}: een grote terts verder.`, dom: `Binnen twee halve tonen liggen ${dicht.map(x => x + '7').join(', ')}. Die liggen een kleine terts of tritonus verder.`, half: `Ook hier liggen er drie op twee halve tonen: ${dicht.join(', ')}. Halfverminderd is het spiegelbeeld van een dominant septiem, dus de afstanden zijn dezelfde.`, dim: 'Behalve Bdim7 zelf staan er nog drie akkoorden op nul: ze bestaan uit dezelfde vier toetsen. Er bestaan op een piano dus maar drie verminderde septiemakkoorden.', aug: 'Behalve Caug zelf staan er nog twee akkoorden op nul: ze bestaan uit dezelfde drie toetsen. Een overmatig akkoord verdeelt het octaaf in drie gelijke delen. Er bestaan op een piano daarom maar vier verschillende.' }[srt]; }
  S.keuze($('afstand-soort'), Object.fromEntries(Object.entries(SRT).map(([k, v]) => [k, v[0]])), k => { srt = k; afstand(); }, 'maj'); S.opnieuw(afstand);
})();
