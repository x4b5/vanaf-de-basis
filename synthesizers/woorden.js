/* De woordenlijst: Nederlands, Engels, wat het betekent, en waar het kan een klank. Volgorde per groep volgt de weg van het geluid. */
(function () {
  'use strict';
  const S = window.Speler, { $, KLEUR: K } = window.Teken, Z = { golf: 'zaag', a: 0.005, d: 0.3, s: 0.7, r: 0.12 }, DRUM = Array.from({ length: 16 }, () => ({ n: 33, aan: false, acc: false, glij: false }));
  const EEN = { tempo: 90, lengte: 16, noten: [[0, 57, 3], [4, 57, 3], [8, 60, 3], [12, 55, 3]] }, LANG = { tempo: 90, lengte: 16, noten: [[0, 45, 15]] }, LOS = { tempo: 90, lengte: 16, noten: [[0, 57, 4], [8, 60, 4]] }, SNEL = { tempo: 120, lengte: 8, noten: [0, 3, 7, 12, 15, 12, 7, 3].map((n, i) => [i, 57 + n, 0.75]) }, MEER = { tempo: 90, lengte: 16, noten: [48, 60, 64, 67].map(n => [0, n, 7]).concat([45, 60, 64, 69].map(n => [8, n, 7])) };
  const G = [
    ['De golf', K.osc, [
      ['Oscillator', 'oscillator, VCO, DCO', 'Maakt de golf. VCO reageert op spanning, bij een DCO bewaakt een chip de toonhoogte.', Z, LANG],
      ['Golfvorm', 'waveform', 'De vorm van de golf, en daarmee de basis van de klank.', { ...Z, golf: 'blok' }, EEN],
      ['Zaagtand', 'sawtooth, saw', 'Scherp en vol, met alle boventonen.', Z, EEN],
      ['Blok', 'square', 'Hol, met alleen de oneven boventonen.', { ...Z, golf: 'blok' }, EEN],
      ['Pulsbreedte', 'pulse width, PW', 'Hoe lang de golf hoog blijft. Smal klinkt nasaal.', { ...Z, golf: 'blok', breedte: 0.12 }, EEN],
      ['Driehoek', 'triangle', 'Zacht, met weinig boventonen.', { ...Z, golf: 'driehoek' }, EEN],
      ['Sinus', 'sine', 'Eén toon zonder boventonen.', { ...Z, golf: 'sinus' }, EEN],
      ['Ruis', 'noise', 'Alle toonhoogtes door elkaar, zoals wind of een snaredrum.', { ...Z, golf: 'sinus', ruis: 0.8, cutoff: 5000, sterk: 0.7 }, LOS],
      ['Boventonen', 'harmonics, overtones', 'De hogere tonen die in een klank meeklinken.', { ...Z, cutoff: 300, res: 0.75, env: 3.5, a: 0.8, d: 1.5, s: 0.2 }, LANG],
      ['Toonhoogte', 'pitch', 'Hoe hoog of laag een toon is.', Z, SNEL],
      ['Ontstemmen', 'detune, fine tune', 'Twee oscillatoren net niet gelijk zetten.', { ...Z, aantal: 2, ontstem: 18 }, LANG],
      ['Zweving', 'beating', 'Het op en neer gaan van het volume als twee tonen net niet gelijk gestemd zijn.', { ...Z, golf: 'driehoek', aantal: 2, ontstem: 10 }, LANG],
      ['Samenklank van kopieën', 'unison', 'Eén toets, veel licht ontstemde oscillatoren.', { ...Z, aantal: 7, ontstem: 28, sterk: 0.9 }, MEER],
      ['Suboscillator', 'sub oscillator', 'Een extra golf, een octaaf lager.', { ...Z, sub: 0.8, cutoff: 900 }, EEN],
      ['Golftabel', 'wavetable', 'Een rij opgeslagen golven waar je doorheen schuift.', { golf: 'tabel', tab: { b: [0.2, 0.9, 0.1, 0.8, 0.6, 0, 0.5, 0.4], a: [] }, a: 0.01, s: 0.8 }, EEN]] ],
    ['Het filter', K.filter, [
      ['Afkappunt', 'cutoff', 'Vanaf hier haalt het filter boventonen weg.', { ...Z, cutoff: 500 }, EEN],
      ['Resonantie', 'resonance, emphasis, Q', 'Een piek precies op het afkappunt.', { ...Z, cutoff: 900, res: 0.85 }, EEN],
      ['Laagdoorlaatfilter', 'low-pass filter, LPF', 'Laat het laag door en houdt het hoog tegen.', { ...Z, cutoff: 350 }, EEN],
      ['Hoogdoorlaatfilter', 'high-pass filter, HPF', 'Laat het hoog door en houdt het laag tegen.'],
      ['Banddoorlaatfilter', 'band-pass filter, BPF', 'Alleen een strook in het midden blijft over.'],
      ['Helling', 'slope, dB per octave', 'Hoe steil het filter afsnijdt, vaak 12 of 24 decibel per octaaf.'],
      ['Zelf fluiten', 'self-oscillation', 'Het filter maakt zelf een toon als de resonantie maximaal staat.', { ...Z, golf: 'sinus', cutoff: 1400, res: 1, lfo: 0.8, diepte: 0.3, doel: 'filter', sterk: 0.7 }, LANG]] ],
    ['Het verloop', K.verloop, [
      ['Verloop', 'envelope, EG', 'Hoe een klank per noot begint, blijft en eindigt.', { ...Z, a: 0.05, d: 0.6, s: 0.3, r: 0.5 }, LOS],
      ['Aanzet', 'attack', 'De tijd tot de toon op volle sterkte is.', { ...Z, a: 0.7, s: 1 }, LOS],
      ['Uitsterven', 'decay', 'De tijd waarin de toon na de piek zakt.', { ...Z, d: 0.25, s: 0 }, LOS],
      ['Aanhouden', 'sustain', 'Hoe hard de toon blijft zolang je de toets vasthoudt.', { ...Z, s: 1 }, LOS],
      ['Loslaten', 'release', 'De tijd waarin de toon verdwijnt nadat je loslaat.', { ...Z, s: 1, r: 1.6 }, LOS],
      ['Hoeveelheid verloop', 'envelope amount, env mod', 'Hoe ver het verloop het filter opent.', { ...Z, cutoff: 250, env: 4.5, res: 0.4, d: 0.5, s: 0.1 }, EEN],
      ['Poort en startsignaal', 'gate, trigger', 'Het sein dat een toets is ingedrukt. Een gate duurt zolang je hem vasthoudt, een trigger is één tik.']] ],
    ['Beweging', K.lfo, [
      ['Trage oscillator', 'LFO', 'Te langzaam om te horen, maar hij draait aan een knop.', { ...Z, cutoff: 800, res: 0.5, lfo: 1.2, diepte: 0.6, doel: 'filter' }, LANG],
      ['Snelheid en diepte', 'rate, depth', 'Hoe vaak de LFO rondgaat en hoe ver hij uitslaat.', { ...Z, cutoff: 800, res: 0.5, lfo: 6, diepte: 0.6, doel: 'filter' }, LANG],
      ['Trilling in toonhoogte', 'vibrato', 'De toon gaat licht op en neer.', { ...Z, golf: 'driehoek', lfo: 5.5, diepte: 0.07, doel: 'toon' }, LOS],
      ['Trilling in volume', 'tremolo', 'De toon wordt steeds harder en zachter.', { ...Z, golf: 'driehoek', lfo: 6, diepte: 0.7, doel: 'volume' }, LOS],
      ['Pulsbreedtemodulatie', 'pulse width modulation, PWM', 'De blokgolf wordt breder en smaller. Klinkt als twee oscillatoren.', { ...Z, golf: 'blok', lfo: 0.8, diepte: 0.7, doel: 'breedte' }, LANG],
      ['Modulatie', 'modulation', 'Verzamelnaam: het ene onderdeel draait aan het andere.'],
      ['Buigwiel', 'pitch bend, pitch wheel', 'Buigt de toon omhoog of omlaag terwijl je speelt.'],
      ['Glijden', 'glide, portamento, slide', 'De toon kruipt naar de volgende noot.', { ...Z, mono: true, glij: 0.14, cutoff: 2500 }, { tempo: 90, lengte: 16, noten: [[0, 45, 4.25], [4, 57, 4.25], [8, 52, 4.25], [12, 60, 3.5]] }]] ],
    ['Volume en effecten', K.versterker, [
      ['Versterker', 'amplifier, VCA', 'Regelt per noot het volume.', { ...Z, s: 1 }, LOS],
      ['Vervorming', 'distortion, overdrive, saturation', 'De golf wordt platgedrukt en klinkt daardoor ruwer.', null, 'scheur'],
      ['Galm en echo', 'reverb, delay', 'Galm is een ruimte, een delay is een duidelijke herhaling.', { ...Z, d: 0.15, s: 0, echo: 0.6 }, LOS],
      ['Koor', 'chorus', 'Een kopie die iets te laat en licht ontstemd meeklinkt.', { ...Z, golf: 'blok', aantal: 3, ontstem: 14 }, MEER]] ],
    ['Spelen en bewaren', '#8d949f', [
      ['Eenstemmig', 'monophonic, mono', 'Eén toon tegelijk.', { ...Z, mono: true, cutoff: 1500 }, SNEL],
      ['Meerstemmig', 'polyphonic, poly', 'Meer tonen tegelijk, dus akkoorden.', { ...Z, cutoff: 1800, s: 0.8 }, MEER],
      ['Stem', 'voice', 'Eén complete klank met eigen oscillator, filter en verloop.'],
      ['Aanslagsnelheid', 'velocity', 'Hoe snel de toets omlaag gaat, dus hoe hard je speelt.'],
      ['Nadruk na de aanslag', 'aftertouch', 'Druk die je op een al ingedrukte toets zet.'],
      ['Klankinstelling', 'patch, preset, program', 'Een bewaarde stand van alle knoppen. Patch komt van de kabels, patch cords.'],
      ['Gebroken akkoord', 'arpeggio, arpeggiator', 'De tonen van een akkoord na elkaar in plaats van samen.', { ...Z, d: 0.15, s: 0.1, cutoff: 2600 }, SNEL],
      ['Stappenspeler', 'sequencer, step', 'Speelt een ingesteld rijtje noten steeds opnieuw af.', { ...Z, cutoff: 500, env: 3, res: 0.5, d: 0.15, s: 0 }, SNEL],
      ['Accent', 'accent', 'Een stap die extra hard en helder klinkt.', null, 'accent'],
      ['Drumcomputer', 'drum machine', 'Een sequencer met trommels in plaats van noten.', null, 'drum'],
      ['Kick, klap, hihat', 'kick, clap, hi-hat', 'Grote trom, handgeklap en het tikkende bekken.', null, 'drum'],
      ['Tempo', 'tempo, BPM', 'Tellen per minuut (beats per minute).'],
      ['Spanningssturing', 'control voltage, CV', 'Een spanning die aan een knop draait. Vaak één volt per octaaf.'],
      ['Opname als klankbron', 'sample', 'Een stukje opgenomen geluid dat je op verschillende hoogtes afspeelt.'],
      ['Insteekprogramma', 'plug-in, VST', 'Een synthesizer als programma binnen muzieksoftware.']] ],
    ['Manieren om klank te maken', K.rood, [
      ['Subtractieve synthese', 'subtractive synthesis', 'Begin met veel boventonen en haal weg.', { ...Z, cutoff: 600, env: 2.5, res: 0.3 }, EEN],
      ['Additieve synthese', 'additive synthesis', 'Stapel losse sinussen op elkaar.', { golf: 'tabel', tab: { b: [1, 0.5, 0.35, 0.28, 0, 0.18], a: [] }, a: 0.02, s: 0.9 }, EEN],
      ['Frequentiemodulatie', 'frequency modulation, FM', 'De ene golf laat de andere razendsnel trillen.', { fm: 3, fmv: 3.5, fmd: 0.9, a: 0.002, d: 1.6, s: 0, r: 0.8 }, LOS],
      ['Korrelsynthese', 'granular synthesis', 'Maak klank uit duizenden heel korte snippers.'],
      ['Een instrument narekenen', 'physical modelling', 'Bereken hoe een snaar of buis zou trillen.']] ]
  ];
  const plat = G.flatMap(([, kleur, l]) => l.map(w => [kleur, ...w])); let n = 0;
  $('woordenlijst').innerHTML = G.map(([kop, kleur, l]) => `<div><h3>${kop}</h3><ul>${l.map(([nl, en, uit]) => `<li><button type="button" data-i="${n++}" style="--k:${kleur}" aria-pressed="false"><b>${nl}</b> <i class="en" lang="en">${en}</i><br>${uit}</button></li>`).join('')}</ul></div>`).join('');
  const knoppen = [...$('woordenlijst').querySelectorAll('button')]; let klok = 0;
  const uit = () => { clearTimeout(klok); knoppen.forEach(b => b.setAttribute('aria-pressed', false)); };
  /* een woord klinkt een paar tellen; het telt niet als proef, dus elke andere knop neemt het over */
  $('woordenlijst').addEventListener('click', async e => {
    const b = e.target.closest('[data-i]'); if (!b) return; const [, nl, en, , k, r] = plat[+b.dataset.i], was = b.getAttribute('aria-pressed') === 'true'; S.stop(); if (was) return; b.setAttribute('aria-pressed', true);
    if (!r) { $('woord-tekst').textContent = `${nl} is in het Engels ${en}. Dit woord heeft op deze pagina geen eigen klank.`; return; }
    $('woord-tekst').textContent = `Je hoort: ${nl.toLowerCase()}, in het Engels ${en}.`; await S.start(); if (b.getAttribute('aria-pressed') !== 'true') return;
    if (typeof r === 'string') { S.even({}, nl); S.acidAan(r === 'drum' ? { stappen: DRUM, tempo: 122, echo: 0, drums: { kick: true, hat: true, klap: true } } : { drums: { kick: false, hat: false, klap: false }, tempo: 126, cutoff: 0.3, res: 0.75, env: 0.5, ...(r === 'scheur' ? { scheur: 1 } : { scheur: 0, accent: 1 }) }); } else { S.even(k, nl); S.riff(r); }
    klok = setTimeout(() => S.stop(), 5400);
  });
  S.luister.push(w => { if (w === 'stop' || w === 'speel') uit(); });
  $('zoek-woord').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); let aantal = 0; knoppen.forEach(b => { const ja = b.textContent.toLowerCase().includes(q); b.parentElement.hidden = !ja; aantal += ja; }); [...$('woordenlijst').children].forEach(d => { d.hidden = !d.querySelector('li:not([hidden])'); }); $('woord-tekst').textContent = q ? (aantal ? `${aantal} ${aantal === 1 ? 'woord' : 'woorden'} gevonden.` : 'Dat woord staat er niet in. Probeer een korter stukje.') : ''; });
})();
