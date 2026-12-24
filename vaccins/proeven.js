/* Wat je zelf kunt doen, en welk stuk tekst bij welke plaat hoort. S is de stand waar platen.js naar kijkt. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), alle = (s, in_ = document) => [...in_.querySelectorAll(s)];
  const P = window.Platen, Z = window.Zoom, C = window.Teken.C, klem = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const getal = n => n.toLocaleString('nl-NL');
  const S = {
    station: '', ziek: 0, anti: 0, dag: 0, soort: 'zwak', vol: 1, cel: 'los', vlucht: 0, mrna: 1, stekels: 0, deel: 0, letter: 34, recept: 'griep',
    rna: [], echt: [], lees: 0, keten: [], klaar: false, vermomd: true, klier: 'zoek', mis: [], aantal: 1, af: false, klacht: 'moe', dorp: []
  };
  Z.met(() => S);
  const zeg = (id, tekst, soort = '') => { const e = $(id); e.textContent = tekst; e.className = 'gevolg ' + soort; };
  const druk = (knoppen, gekozen) => knoppen.forEach(b => b.setAttribute('aria-pressed', b === gekozen));

  /* een proefje dat vanzelf loopt; een volgend proefje stopt het vorige */
  let loop = 0;
  function speel(duur, doe, einde = () => {}) {
    cancelAnimationFrame(loop);
    if (Z.rustig()) { doe(1); return einde(); }
    let begin = null;
    const stap = t => { begin ??= t; const f = Math.min(1, (t - begin) / duur); doe(f); if (f < 1) loop = requestAnimationFrame(stap); else einde(); };
    loop = requestAnimationFrame(stap);
  }

  /* ---- 1. te laat: virus tegen antistof ----
     Een versimpeld model. De antistoffen volgen een vaste kromme: de eerste keer rond dag 10, na oefenen rond dag 3. */
  const DAGEN = 16;
  const anti = (d, geoefend) => geoefend ? 0.12 + 0.88 / (1 + Math.exp(-(d - 3.2) * 1.7)) : 1 / (1 + Math.exp(-(d - 9.6) * 1.15));
  function verloop(geoefend) { const r = []; let v = 0.02; for (let i = 0; i <= DAGEN * 20; i++) { if (i % 5 === 0) r.push([v, anti(i / 20, geoefend)]); v = klem(v + (1.15 * v * (1 - v) - 3.4 * anti(i / 20, geoefend) * v) / 20, 0, 1); } return r; }
  const LOOP = [verloop(false), verloop(true)];
  let geoefend = 0;
  function dag() {
    const d = Number($('dag').value), r = LOOP[geoefend]; [S.ziek, S.anti] = r[Math.round(d * 4)]; S.dag = d;
    $('dag-uit').textContent = d === 0 ? 'net besmet' : `dag ${String(d).replace('.', ',')}`;
    const x = i => 8 + i / (DAGEN * 4) * 384, y = v => 112 - v * 96, lijn = k => 'M' + r.map((p, i) => `${x(i).toFixed(1)} ${y(p[k]).toFixed(1)}`).join('L');
    $('dag-lijnen').innerHTML = `<path d="M8 112H392" stroke="currentColor" stroke-width="1.5"/><path d="${lijn(0)}" fill="none" stroke="${C.stekel}" stroke-width="5" stroke-dasharray="1 8" stroke-linecap="round"/><path d="${lijn(1)}" fill="none" stroke="${C.anti}" stroke-width="5" stroke-linecap="round"/><path d="M${x(d * 4)} 8V112" stroke="currentColor" stroke-width="2.5"/>`;
    zeg('dag-tekst', geoefend
      ? d < 1 ? 'Er komt evenveel virus binnen als de eerste keer. Maar er liggen antistoffen klaar.' : d < 5 ? 'Binnen een paar dagen maakt je lichaam er veel meer. Het virus komt niet op gang.' : 'Klaar. Misschien heb je er niets van gemerkt.'
      : d < 2 ? 'Een paar virusdeeltjes in je longen. Je merkt nog niets.' : d < 8 ? 'Het virus maakt kopieën, en die maken ook weer kopieën. De passende antistof is er nog niet.' : d < 12 ? 'Daar komen de antistoffen. Je wint, maar je bent al dagen ziek.' : 'Gewonnen. En je afweer onthoudt welke antistof paste.', geoefend ? 'ok' : d >= 2 && d < 12 ? 'fout' : '');
    Z.teken();
  }
  $('dag').addEventListener('input', dag);
  alle('#keer button').forEach((b, i) => b.addEventListener('click', () => { geoefend = i; druk(alle('#keer button'), b); dag(); }));

  /* ---- 2. wat zit er in de spuit? ---- */
  const SPUIT = {
    zwak: ['Een virus dat nog leeft, maar te zwak is om een gezond mens ziek te maken. Je afweer oefent met het echte werk. Is je afweer erg zwak, dan kan het niet.', 'Bijvoorbeeld: bof, mazelen en rodehond (BMR), waterpokken, gele koorts.'],
    dood: ['Een virus dat met warmte of een stofje is uitgeschakeld. Het ziet er nog uit als de vijand, maar kan niets meer.', 'Bijvoorbeeld: de prik tegen polio.'],
    stuk: ['Alleen het onderdeel waar je afweer op let. Zonder de rest valt er niets te kopiëren.', 'Bijvoorbeeld: hepatitis B en HPV.'],
    mrna: ['Helemaal geen virus, en ook geen stukje ervan. Alleen het recept voor één stukje. Je eigen cellen maken het.', 'Bijvoorbeeld: de prik tegen corona, en in Europa sinds 2026 ook een prik tegen corona en griep samen.']
  };
  alle('#soort button').forEach(b => b.addEventListener('click', () => {
    S.soort = b.dataset.soort; druk(alle('#soort button'), b); const [t, v] = SPUIT[S.soort]; zeg('soort-tekst', t); $('soort-bij').textContent = v;
    speel(900, f => { S.vol = f; Z.teken(); });
  }));

  /* ---- 3. hoe komt het recept in de cel? ---- */
  const CELTEKST = {
    los: ['Dat ging mis. Buiten je cellen zwemmen enzymen rond die los RNA in stukken knippen. Bovendien laat de celwand zo’n lange streng niet door.', 'fout'],
    vet: ['Binnen. De cel hapt het bolletje op, want de wand van de cel is zelf ook van vet. Het bolletje valt open en de recepten komen vrij. Bij veel bolletjes mislukt die laatste stap, dus er gaan er heel veel in één prik.', 'ok'],
    kern: ['Het recept blijft buiten. In de kern ligt je DNA, en vaccin-mRNA wordt daar niet binnengelaten. Het heeft er ook niets te zoeken: de keuken van de cel ligt buiten de kern.', '']
  };
  let binnen = false;
  alle('#cel-proef button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.cel; S.cel = k; druk(alle('#cel-proef button'), b); zeg('cel-tekst', k === 'kern' ? 'Eén recept gaat op weg naar de kern…' : 'Daar gaat het…');
    speel(k === 'kern' ? 2200 : 3400, f => { S.vlucht = f; Z.teken(); }, () => { zeg('cel-tekst', ...CELTEKST[k]); if (k === 'vet') { binnen = true; $('naar-kern').disabled = false; } });
  }));

  /* ---- 4. het bolletje ---- */
  const DEELTEKST = [
    'De paarse slingers zijn het mRNA. In een bolletje passen er maar een paar.',
    'Dit vet is de slimste van het stel. In de fabriek plakt het aan het mRNA. In de cel verandert zijn lading, en dan helpt het om de deur naar buiten open te zetten.',
    'Hetzelfde soort vet als in de wand van je eigen cellen. Het geeft het bolletje een buitenkant.',
    'Cholesterol, dat je lichaam zelf ook maakt. Het vult de gaatjes in de wand, zodat het bolletje heel blijft.',
    'Lange haartjes die voorkomen dat bolletjes aan elkaar klonteren. Daardoor blijven ze klein genoeg.'
  ];
  $('delen').innerHTML = P.DELEN.map(([, naam], i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${naam}</button>`).join('');
  function deel(i) { S.deel = i; druk(alle('#delen button'), alle('#delen button')[i]); zeg('deel-tekst', DEELTEKST[i]); Z.teken(); }
  alle('#delen button').forEach((b, i) => b.addEventListener('click', () => deel(i)));

  /* ---- 5. letters lezen ---- */
  const CODE = { UUU: 'F', UUC: 'F', UUA: 'L', UUG: 'L', CUU: 'L', CUC: 'L', CUA: 'L', CUG: 'L', AUU: 'I', AUC: 'I', AUA: 'I', AUG: 'M', GUU: 'V', GUC: 'V', GUA: 'V', GUG: 'V', UCU: 'S', UCC: 'S', UCA: 'S', UCG: 'S', AGU: 'S', AGC: 'S', CCU: 'P', CCC: 'P', CCA: 'P', CCG: 'P', ACU: 'T', ACC: 'T', ACA: 'T', ACG: 'T', GCU: 'A', GCC: 'A', GCA: 'A', GCG: 'A', UAU: 'Y', UAC: 'Y', CAU: 'H', CAC: 'H', CAA: 'Q', CAG: 'Q', AAU: 'N', AAC: 'N', AAA: 'K', AAG: 'K', GAU: 'D', GAC: 'D', GAA: 'E', GAG: 'E', UGU: 'C', UGC: 'C', UGG: 'W', CGU: 'R', CGC: 'R', CGA: 'R', CGG: 'R', AGA: 'R', AGG: 'R', GGU: 'G', GGC: 'G', GGA: 'G', GGG: 'G', UAA: '*', UAG: '*', UGA: '*' };
  const NAAM = { F: ['Fen', 'fenylalanine'], L: ['Leu', 'leucine'], I: ['Ile', 'isoleucine'], M: ['Met', 'methionine'], V: ['Val', 'valine'], S: ['Ser', 'serine'], P: ['Pro', 'proline'], T: ['Thr', 'threonine'], A: ['Ala', 'alanine'], Y: ['Tyr', 'tyrosine'], H: ['His', 'histidine'], Q: ['Gln', 'glutamine'], N: ['Asn', 'asparagine'], K: ['Lys', 'lysine'], D: ['Asp', 'asparaginezuur'], E: ['Glu', 'glutaminezuur'], C: ['Cys', 'cysteïne'], W: ['Trp', 'tryptofaan'], R: ['Arg', 'arginine'], G: ['Gly', 'glycine'] };
  const ECHT = 'AUGUUCGUGUUCCUGGUGCUGCUGCCUCUGGUGUCC'.split(''), SOORTEN = Object.keys(NAAM);
  const woord = (rna, i) => rna.slice(i * 3, i * 3 + 3).join(''), steen = b => ({ b, kort: NAAM[b][0], k: P.BOUW[SOORTEN.indexOf(b) % P.BOUW.length] });
  function opnieuw() { S.rna = [...ECHT]; S.echt = ECHT; begin(); zeg('lees-tekst', 'Boven het ribosoom is nog niets te zien. Laat het de eerste drie letters lezen.'); }
  function begin() { S.lees = 0; S.keten = []; S.klaar = false; }
  function leesStap(stil) {
    if (S.klaar) return false;
    const w = woord(S.rna, S.lees), b = CODE[w];
    if (b === '*') { S.klaar = true; zeg('lees-tekst', `${w} betekent stop. Het ribosoom laat los, en het eiwit is ${S.keten.length === 1 ? 'maar één bouwsteen' : `maar ${S.keten.length} bouwstenen`} lang. Daar heeft je afweer niets aan.`, 'fout'); return false; }
    S.keten.push(steen(b)); S.lees++;
    if (S.lees === ECHT.length / 3) {
      S.klaar = true;
      const fout = S.keten.filter((k, i) => k.b !== CODE[woord(ECHT, i)]).length, anders = S.rna.some((l, i) => l !== ECHT[i]);
      zeg('lees-tekst', fout ? `Klaar, maar ${fout === 1 ? 'er zit één verkeerde bouwsteen' : `er zitten ${fout} verkeerde bouwstenen`} in. Soms maakt dat weinig uit, soms klapt het eiwit in een andere vorm.` : anders ? 'Klaar, en goed! Je hebt letters veranderd, maar de bouwstenen zijn hetzelfde. Voor veel bouwstenen zijn er meerdere woorden.' : 'Dit zijn de eerste twaalf bouwstenen van de stekel. Er volgen er nog 1261.', fout ? 'fout' : 'ok');
    } else if (!stil) zeg('lees-tekst', `${w} betekent ${NAAM[b][1]}. Die bouwsteen gaat aan de ketting.`);
    return !S.klaar;
  }
  let lezer = 0;
  const stopLezer = () => clearTimeout(lezer);
  $('lees').addEventListener('click', () => { stopLezer(); if (S.klaar) begin(); leesStap(); Z.teken(); });
  $('lees-alles').addEventListener('click', () => { stopLezer(); if (S.klaar) begin(); zeg('lees-tekst', 'Het ribosoom leest…'); const door = () => { const meer = leesStap(true); Z.teken(); if (meer) lezer = setTimeout(door, Z.rustig() ? 0 : 420); }; door(); });
  $('lees-terug').addEventListener('click', () => { stopLezer(); opnieuw(); Z.teken(); });
  function wissel(i) {
    stopLezer(); S.rna[i] = { A: 'U', U: 'G', G: 'C', C: 'A' }[S.rna[i]]; const b = Math.floor(i / 3), w = woord(S.rna, b), oud = CODE[woord(ECHT, b)], nieuw = CODE[w];
    if (b < S.lees || S.klaar) begin();
    zeg('lees-tekst', `${w} betekent ${nieuw === '*' ? 'stop' : NAAM[nieuw][1]}. ${nieuw === oud ? 'Dat is dezelfde bouwsteen als in het echte recept.' : nieuw === '*' ? 'Laat het maar eens lezen.' : `In het echte recept staat hier ${NAAM[oud][1]}.`}`, nieuw === oud ? 'ok' : 'fout'); Z.teken();
    document.querySelector(`[data-letter="${i}"]`)?.focus({ preventScroll: true });
  }
  alle('#vermomming button').forEach((b, i) => b.addEventListener('click', () => {
    S.vermomd = i === 1; druk(alle('#vermomming button'), b); Z.teken();
    zeg('vermom-tekst', S.vermomd ? 'Het alarm slaapt. De letter U draagt een hoedje: een kleine verandering die in je eigen RNA ook voorkomt. Het ribosoom leest hem gewoon als U.' : 'Alarm! De cel denkt dat een virus zijn RNA naar binnen smokkelt. Je krijgt een ontsteking, en de cel maakt veel minder eiwit.', S.vermomd ? 'ok' : 'fout');
  }));

  /* ---- 6. van recept tot stekel, in de tijd ---- */
  const TIJD = [[0, 'net geprikt'], [0.25, '6 uur'], [1, '1 dag'], [2, '2 dagen'], [4, '4 dagen'], [7, '1 week'], [14, '2 weken'], [21, '3 weken']];
  function tijd() {
    const [d, naam] = TIJD[$('tijd').value]; $('tijd-uit').textContent = naam;
    S.mrna = Math.exp(-d / 1.6); S.stekels = klem((1 - Math.exp(-d * 2.6)) * Math.exp(-Math.max(0, d - 1.5) / 6), 0, 1);
    zeg('tijd-tekst', ['Tien recepten in de cel. Er is nog niets gekookt.', 'De ribosomen draaien. De eerste stekels steken door de wand naar buiten.', 'De cel zit vol stekels. Voor je afweer is dat niet te missen.', 'Ondertussen slijten de recepten. De cel knipt ze in stukken, net als haar eigen mRNA.', 'Bijna alle recepten zijn op. Nieuwe stekels komen er nauwelijks meer bij.', 'De recepten zijn weg. De stekels worden opgeruimd.', 'Er zijn nog maar weinig stekels over.', 'Recept en stekels zijn zo goed als verdwenen. Wat blijft, zit ergens anders: in je lymfeklieren.'][$('tijd').value], $('tijd').value > 6 ? 'ok' : ''); Z.teken();
  }
  $('tijd').addEventListener('input', tijd);

  /* ---- 7. de cel die past ---- */
  function kiesCel(i) {
    if (S.klier !== 'zoek') return;
    if (i !== P.RAAK) { if (!S.mis.includes(i)) S.mis.push(i); zeg('klier-tekst', S.mis.length < 3 ? 'Past niet. Kijk naar het witte bakje boven op de cel.' : `Past ook niet. Dat waren er al ${S.mis.length}. Zoek een bakje met een punt naar beneden, aan beide kanten even schuin.`, 'fout'); Z.teken(); document.querySelector(`[data-cel="${i}"]`)?.focus({ preventScroll: true }); return; }
    S.klier = 'deel'; S.aantal = 1; S.af = false; $('deel-knop').hidden = false; $('zoek-knop').hidden = true;
    zeg('klier-tekst', `Raak!${S.mis.length ? '' : ' In één keer.'} Deze cel had dit bakje al, nog voor de stekel er was. Nu hij past, mag hij zich delen.`, 'ok'); Z.teken(); $('deel-knop').focus({ preventScroll: true });
  }
  $('deel-knop').addEventListener('click', () => {
    S.aantal *= 2; if (S.aantal >= 32) { S.aantal = 33; S.af = true; $('deel-knop').hidden = true; $('klier-weer').hidden = false; $('variant-blok').hidden = false; }
    zeg('klier-tekst', S.af ? 'De meeste worden fabriekjes die antistoffen maken, de losse groenblauwe Y’s. De gele cellen met een ster doen nu niets. Zij onthouden de vorm, soms jarenlang.' : `${S.aantal} dezelfde cellen. En weer verder.`, S.af ? 'ok' : ''); Z.teken();
  });
  $('zoek-knop').addEventListener('click', () => kiesCel(P.RAAK));
  $('klier-weer').addEventListener('click', () => { S.klier = 'zoek'; S.mis = []; $('klier-weer').hidden = true; $('zoek-knop').hidden = false; $('deel-knop').hidden = true; zeg('klier-tekst', 'Welke cel past op de stekel?'); Z.teken(); });
  function variant() {
    const v = Number($('variant').value), b = 20 - v * 2.2, past = v < 3 ? 'ok' : v < 7 ? '' : 'fout';
    $('pas').innerHTML = `<path d="M10 92V60H56L80 100L104 60H150V92Q150 132 118 132H42Q10 132 10 92Z" fill="${C.anti}" stroke="${C.antiD}" stroke-width="5" stroke-linejoin="round"/><path d="M56 ${4}H104V${54 - v * 1.5}L${80 + b * 0.5 + v * 1.2} ${94 - v * 3.4}L${80 - v * 1.6 - b * 0.2} ${94 - v * 2}L56 ${54 - v * 2.6}Z" transform="translate(0 ${-v * 0.8})" fill="${C.stekel}" stroke="${C.stekelD}" stroke-width="5" stroke-linejoin="round"/>`;
    $('variant-uit').textContent = v < 1 ? 'geen' : v < 4 ? 'een beetje' : v < 7 ? 'flink' : 'heel veel';
    zeg('variant-tekst', v < 3 ? 'De antistof sluit goed aan.' : v < 7 ? 'Er komt ruimte tussen. De antistof houdt minder goed vast, dus je kunt weer ziek worden. Vaak wel minder ernstig, want je afweer herkent nog genoeg.' : 'De antistof glijdt eraf. Tijd voor een nieuw recept.', past);
  }
  $('variant').addEventListener('input', variant);

  /* ---- 8. bijwerkingen: een veld van 10.000 mensen ---- */
  const KLACHT = {
    moe: { n: 5900, nep: 2300, tekst: '5.900 van de 10.000 voelden zich moe. Maar van de mensen met een nepprik was dat ook 2.300. Een deel van de moeheid komt dus niet door het vaccin.' },
    koorts: { n: 1600, tekst: '1.600 van de 10.000 kregen koorts, 38 graden of meer. Koorts is je afweer die hard werkt. Na een paar dagen is het meestal over.' },
    allergie: { n: 0, tekst: 'Een heftige allergische reactie komt bij ongeveer 5 op de miljoen prikken voor. In dit veld zie je dus niets. Je hebt 20 van zulke velden nodig voor één stip. Het gebeurt bijna altijd binnen een half uur en is goed te behandelen. Daarom blijf je een kwartier zitten.' },
    hart: { n: 0, tekst: 'Een ontsteking van de hartspier treft vooral jonge mannen. Bij mannen van 16 tot 24 waren het na de tweede prik van Pfizer 0,57 extra gevallen per 10.000, en bij Moderna 1,9. Dat is één stip op twee velden, of twee stippen op één veld.', }
  };
  let nep = false;
  function klacht(k = S.klacht) {
    S.klacht = k; druk(alle('#klacht button'), document.querySelector(`#klacht [data-klacht=${k}]`)); const d = KLACHT[k], c = $('veld').getContext('2d'), n = nep && d.nep ? d.nep : d.n;
    c.fillStyle = '#fff'; c.fillRect(0, 0, 600, 600);
    for (let i = 0; i < 10000; i++) { c.fillStyle = i < n ? (nep ? C.inkt : C.stekel) : '#f3d3c4'; c.beginPath(); c.arc(3 + (i % 100) * 6, 3 + Math.floor(i / 100) * 6, i < n ? 2.7 : 2, 0, 7); c.fill(); }
    $('nep').hidden = !d.nep; $('nep').setAttribute('aria-pressed', nep); $('veld-uit').textContent = n ? `${getal(n)} van de 10.000 ${nep && d.nep ? 'na een nepprik' : 'na het vaccin'}` : k === 'hart' ? 'Minder dan 1 van de 10.000 na Pfizer' : 'Veel minder dan 1 van de 10.000'; zeg('klacht-tekst', d.tekst); Z.teken();
  }
  alle('#klacht button').forEach(b => b.addEventListener('click', () => { nep = false; klacht(b.dataset.klacht); }));
  $('nep').addEventListener('click', () => { nep = !nep; klacht(); });

  /* ---- 9. het dorp ----
     Elke zieke komt vijftien mensen tegen (de richtlijn noemt 12 tot 18). Wie twee keer geprikt is, is voor 99% beschermd. */
  const AANTAL = 400; let ronde = 0, vorige = [];
  const hussel = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
  const RIJ = hussel(Array.from({ length: AANTAL }, (_, i) => i));
  function dorp() {
    clearTimeout(ronde); const p = Number($('graad').value); $('graad-uit').textContent = p + '%';
    S.dorp = Array(AANTAL).fill('vrij'); RIJ.slice(0, Math.round(p / 100 * AANTAL)).forEach(i => { S.dorp[i] = 'prik'; }); Z.teken();
  }
  $('graad').addEventListener('input', () => { dorp(); zeg('dorp-tekst', `${Math.round((100 - $('graad').value) / 100 * AANTAL)} van de 400 mensen zijn niet geprikt.`); });
  alle('[data-graad]').forEach(b => b.addEventListener('click', () => { $('graad').value = b.dataset.graad; $('graad').dispatchEvent(new Event('input')); }));
  $('uitbraak').addEventListener('click', () => {
    dorp(); const p = Number($('graad').value), kwetsbaar = S.dorp.map(s => s === 'vrij' || Math.random() < 0.01), eerste = RIJ[AANTAL - 1]; let ziek = [eerste], totaal = 1, rondes = 0; kwetsbaar[eerste] = false; S.dorp[eerste] = 'ziek'; Z.teken();
    zeg('dorp-tekst', 'Eén kind met mazelen gaat naar school…');
    const stap = () => {
      const nieuw = []; ziek.forEach(i => { S.dorp[i] = 'beter'; for (let k = 0; k < 15; k++) { const j = Math.floor(Math.random() * AANTAL); if (kwetsbaar[j]) { kwetsbaar[j] = false; S.dorp[j] = 'ziek'; nieuw.push(j); } } });
      ziek = nieuw; totaal += nieuw.length; rondes++; Z.teken();
      if (ziek.length) { zeg('dorp-tekst', `Ronde ${rondes}: ${totaal} zieken tot nu toe.`); ronde = setTimeout(stap, 750); return; }
      vorige.push([p, totaal]); vorige = vorige.slice(-5);
      zeg('dorp-tekst', totaal === 1 ? 'Het bleef bij één zieke. Iedereen die het kind tegenkwam, was beschermd.' : totaal < 12 ? `Het doofde uit. ${totaal} mensen werden ziek.` : `${totaal} mensen werden ziek. Bijna iedereen die niet geprikt was, kreeg het.`, totaal < 12 ? 'ok' : 'fout');
      $('dorp-lijst').innerHTML = vorige.map(([a, b]) => `<li>${a}% geprikt: <b>${b} ziek</b></li>`).join('');
    };
    ronde = setTimeout(stap, 900);
  });

  /* ---- 10. nog een recept ---- */
  const STRAKS = {
    griep: ['Bijna zover', 'Griep verandert elk jaar, dus fabrieken moeten maanden vooruit gokken. Een recept schrijf je sneller. In een onderzoek bij mensen van 50 en ouder kregen 27% minder mensen griep dan met een gewone griepprik. In Amerika mag de prik sinds augustus 2026. In Europa kwam er op 11 december een positief advies, maar het besluit volgt nog.', 'half'],
    samen: ['Toegelaten in Europa', 'Twee recepten in één prik, dus één keer een zere arm. De Europese Unie liet hem in april 2026 toe voor mensen van 50 en ouder. Dat betekent nog niet dat je hem in Nederland kunt krijgen.', 'ja'],
    kanker: ['Werkt in een grote proef, nog niet toegelaten', 'Dit is geen prik om ziekte te voorkomen, maar een behandeling. Artsen zoeken uit wat er aan jouw tumor anders is, en zetten tot 34 van die kenmerken in een recept dat alleen voor jou is. In een proef met 1.137 mensen bij wie een melanoom (huidkanker) was weggehaald, was na twee jaar 82% nog vrij van de ziekte. Met alleen de gewone medicijnen was dat 70%. Of mensen er langer door leven, is nog niet zeker.', 'nee']
  };
  alle('#recept button').forEach(b => b.addEventListener('click', () => { S.recept = b.dataset.recept; druk(alle('#recept button'), b); const [s, t, k] = STRAKS[S.recept]; $('recept-stand').textContent = s; $('recept-stand').className = 'stempel ' + k; $('recept-tekst').textContent = t; Z.teken(); }));

  /* ---- klikken in de plaat ---- */
  Z.svg.addEventListener('click', e => {
    const c = e.target.closest('[data-cijfer]'), l = e.target.closest('[data-letter]'), b = e.target.closest('[data-cel]');
    if (c) deel(c.dataset.cijfer - 1); else if (l) wissel(Number(l.dataset.letter)); else if (b) kiesCel(Number(b.dataset.cel));
  });
  Z.svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-letter], [data-cel]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

  /* ---- het duikprofiel: hoe diep je zit, en klikken om ergens heen te gaan ---- */
  const STUKKEN = alle('[data-plaat]'), DIEP = { land: 0, mens: 1, arm: 2, klier: 2.3, cel: 3, bolletje: 4, letters: 4.6 };
  $('duik').innerHTML = STUKKEN.map((s, i) => `<a href="#${s.id}" style="--x:${(i + 0.5) / STUKKEN.length * 100}%;--y:${14 + DIEP[s.dataset.plaat] / 4.6 * 72}%"><span class="lees">${s.dataset.kort}</span></a>`).join('') + `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${STUKKEN.map((s, i) => `${(i + 0.5) / STUKKEN.length * 100} ${14 + DIEP[s.dataset.plaat] / 4.6 * 72}`).join('L')}" vector-effect="non-scaling-stroke"/></svg>`;
  let hier = null;
  function kijk() {
    const smal = innerWidth <= 900, grens = smal ? $('toneel').getBoundingClientRect().bottom + (innerHeight - $('toneel').getBoundingClientRect().bottom) * 0.45 : innerHeight * 0.55;
    const s = STUKKEN.filter(e => e.getBoundingClientRect().top < grens).pop() || STUKKEN[0];
    if (s === hier) return;
    hier = s; cancelAnimationFrame(loop); stopLezer(); clearTimeout(ronde); S.vol = 1; S.station = s.id; if (S.vlucht > 0 && S.vlucht < 1) S.vlucht = 0;
    STUKKEN.forEach((e, i) => { e.classList.toggle('hier', e === s); $('duik').children[i].toggleAttribute('aria-current', e === s); });
    $('maat').textContent = P[s.dataset.plaat].maat; $('waar').textContent = s.dataset.kort; Z.svg.setAttribute('aria-label', s.dataset.beeld);
    Z.ga(s.dataset.plaat);
  }
  const maat = () => { const b = Z.svg.getBoundingClientRect(); S.letter = Math.max(30, 15 / (Math.min(b.width, b.height) / 1080)); Z.teken(); kijk(); };

  opnieuw(); S.dag = 0; S.dorp = Array(AANTAL).fill('vrij'); RIJ.slice(0, 349).forEach(i => { S.dorp[i] = 'prik'; }); [S.ziek, S.anti] = LOOP[0][0];
  kijk(); $('dag').value = 0; dag(); tijd(); deel(0); variant(); klacht('moe'); zeg('soort-tekst', SPUIT.zwak[0]); $('soort-bij').textContent = SPUIT.zwak[1]; $('graad').value = 87; dorp(); alle('#recept button')[0].click(); maat();
  addEventListener('scroll', kijk, { passive: true }); addEventListener('resize', maat);
})();
