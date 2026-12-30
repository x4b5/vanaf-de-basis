/* Vier streken, één gitaar. */
(function () {
  'use strict';
  const { $, keuze } = window.Teken, V = window.Stijlen.VAN; let k = 'delta';
  const UIT = { delta: 'In de Delta moest je boven een volle keet uitkomen, waar mensen op de vloer stampten. Dus slaat de duim hard en gelijk, en neemt de fles het over zodra de stem zwijgt.', piedmont: 'Aan de oostkust speelden veel gitaristen op straat en op feesten, voor zwart en wit. De duim springt heen en weer tussen twee snaren. Zet de vingers uit en je hoort een complete begeleiding.', texas: 'In Texas trokken zangers vaak in hun eentje rond. Wie alleen speelt, hoeft op niemand te wachten en kan de maat rekken. De duim tikt één toon door, de vingers beginnen pas als er iets te zeggen valt.', heuvel: 'In de heuvels ten oosten van de Delta bleef de fluit- en trommelmuziek van vroeger bestaan. Akkoorden wisselen zelden. Alles draait om het patroon.' }, NAMEN = { bas: 'Duim', gitaar: 'Vingers', slag: 'Voet' };
  const bord = window.Speler.bord($('streek-bord'), { geef: () => ({ id: k }), knop: 'streek-hoor', naam: () => V[k].naam, namen: () => k === 'heuvel' ? { ...NAMEN, slag: 'Trommels' } : NAMEN, na: () => { $('streek-tekst').textContent = UIT[k]; } }); keuze('streek', { delta: 'Delta', piedmont: 'Piedmont', texas: 'Texas', heuvel: 'Heuvelland' }, x => { k = x; bord.bij(); }, k);
})();
