/* De platen: per album welke instrumenten in de credits staan. En Cocoon: wat uit welk jaar komt. */
(function () {
  'use strict';
  const { $, keuze } = window.Teken;
  const IN = { zang: 'stem', 'tweesnarige bas': 'bas', baritonsax: 'sax', drums: 'drums', tenorsax: '', tritar: '', gitaar: '', orgel: '', triangel: '', 'basmondharmonica': '', mandoline: '', percussie: '', piano: '', Chamberlin: '', bassaxofoon: '', contrabas: '', mellotron: '', trombone: '', cello: '', altviool: '', ud: '' };
  const PLAAT = {
    1992: { naam: 'Good', data: '8 september 1992, Accurate/Distortion', wie: 'Sandman, Colley, Deupree', heeft: ['tritar', 'gitaar', 'orgel', 'triangel', 'basmondharmonica', 'tenorsax'], zeg: 'Het debuut bij een klein label uit Boston. Rykodisc bracht het in 1993 opnieuw uit. Colley speelt ook “andere saxofoons”; dat die een tenor bevatten, is onze aanname.' },
    1993: { naam: 'Cure for Pain', data: '14 september 1993, Rykodisc', wie: 'Sandman, Colley, Deupree en op enkele nummers Conway', heeft: ['tenorsax', 'tritar', 'gitaar', 'orgel', 'mandoline', 'percussie'], zeg: 'Hun bekendste plaat. In 1995 stond de teller op ruim 300.000 exemplaren wereldwijd. Op “A Head with Wings” gaat de sax door een wahwahpedaal, een effect voor gitaren.' },
    1995: { naam: 'Yes', data: '21 maart 1995, Rykodisc', wie: 'Sandman, Colley, Conway', heeft: ['tenorsax', 'tritar', 'gitaar', 'piano', 'Chamberlin'], zeg: 'De eerste plaat die de Billboard 200 haalde, op plaats 101. “Sharks” is opgenomen in een Nederlandse studio, Bullet Sound.' },
    1997: { naam: 'Like Swimming', data: '11 maart 1997, DreamWorks en Rykodisc', wie: 'Sandman, Colley, Conway en gasten', heeft: ['tenorsax', 'tritar', 'gitaar', 'bassaxofoon', 'contrabas', 'mellotron', 'percussie'], zeg: 'De eerste plaat bij een groot label, en de hoogste notering: plaats 67. Volgens Colley gaf die overstap spanning.' },
    2000: { naam: 'The Night', data: '1 februari 2000, DreamWorks', wie: 'Sandman, Colley, Conway, Deupree en gasten', heeft: ['tenorsax', 'tritar', 'gitaar', 'piano', 'orgel', 'bassaxofoon', 'contrabas', 'percussie', 'trombone', 'cello', 'altviool', 'ud'], zeg: 'Af vlak voor Sandmans dood, en daarna verschenen. Conway en Deupree drummen soms samen. De plaat is het verst van het trio verwijderd, en blijft toch laag.' } };
  function plaat(j) { const p = PLAAT[j], heeft = ['zang', 'tweesnarige bas', 'baritonsax', 'drums', ...p.heeft];
    $('plaat').innerHTML = `<h3>${p.naam}</h3><p>${p.data}. ${p.wie}.</p><p>${p.zeg}</p>`; $('plaat-tel').textContent = `${heeft.length} instrumenten in de credits, waarvan 4 de vaste kern vormen`;
    $('lampen').innerHTML = Object.entries(IN).map(([n, k]) => `<li class="${heeft.includes(n) ? 'aan' : ''} ${k ? 'kern' : ''}"${k ? ` style="--l:var(--${k})"` : ''}>${n}<span class="weg">${heeft.includes(n) ? '' : ', niet op deze plaat'}</span></li>`).join(''); }
  keuze($('jaren'), Object.fromEntries(Object.entries(PLAAT).map(([j, p]) => [j, `${j} ${p.naam}`])), plaat, 1993); plaat(1993);

  const STAND = {
    1998: [5, 0, 'In zijn loft in Cambridge neemt Sandman met Kolderie en Sean Slade acht nummers op. Op vijf ervan speelt Colley sax. Conway herstelt van beenletsel na een ongeluk met een sneeuwscooter, dus vallen andere drummers in. Daarna gaat het project de kast in.'],
    1999: [5, 0, 'Sandman maakt zonder Kolderie een andere plaat af, The Night. Op 3 juli sterft hij. De acht nummers blijven liggen.'],
    2004: [5, 0, 'Ruwe mixen van een paar nummers verschijnen op de verzamelbox Sandbox. Volgens Colley waren die bij elkaar geraapt van digitale kopieën, niet van de echte banden.'],
    2023: [5, 0, 'Kolderie en Sandmans partner Sabine Hrechdakian zetten de verouderende banden over op de computer. Ze horen dat er een hele plaat op staat.'],
    2026: [5, 3, 'Colley speelt sax bij de drie nummers waar die ontbrak, achtentwintig jaar na de rest. Kolderie mixt alles opnieuw vanaf de banden. Op 4 december verschijnt Cocoon.'] };
  function band(j) { const [oud, nieuw, t] = STAND[j]; $('band-tekst').textContent = t; $('spoelen').innerHTML = Array.from({ length: 8 }, (_, i) => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#12183a"/><circle cx="50" cy="50" r="40" fill="${i < oud ? 'var(--sax)' : nieuw ? '#fff' : '#c9cfdd'}"/>${i >= oud && nieuw ? '<circle cx="50" cy="50" r="33" fill="none" stroke="var(--sax)" stroke-width="13"/>' : ''}<circle cx="50" cy="50" r="17" fill="#fff"/><path d="M50 36v28M38 43l24 14M62 43l-24 14" stroke="#12183a" stroke-width="5"/></svg>`).join(''); $('spoelen').setAttribute('aria-label', nieuw ? 'Acht spoelen: vijf met sax uit 1998, drie met nieuwe sax.' : 'Acht spoelen: vijf met sax, drie nog zonder.'); }
  keuze($('bandjaar'), { 1998: '1998', 1999: '1999', 2004: '2004', 2023: '2023', 2026: '2026' }, band, 1998); band(1998);
  document.querySelectorAll('[data-stem]').forEach(k => k.addEventListener('click', () => { window.Hals.stem(k.dataset.stem); $('slide-proef').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); }));
})();
