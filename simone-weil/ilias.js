/* Vijf momenten uit de Ilias waarop iemand die sterk staat zou kunnen stoppen. Bron: Homerus, boek 1 en 9, 7 en 8, 16, 18 en 22, 24. */
(function () {
  'use strict';
  const { LICHT, LOOD, INKT, BLEEK, ROOD, WIT, toon: tint, tekst, glas, lood, vier, bundel, strook, steen, zet, $ } = T;
  const S = [
    { op: 'Agamemnon', neer: 'Achilles', v: 'Agamemnon is de hoogste koning. Hij kan Achilles, zijn beste vechter, voor het hele leger vernederen en hem Briseïs afnemen, de vrouw die Achilles zelf als buit had gekregen. Wat doet hij?', door: 1, na: 'Hij neemt haar af. Achilles legt zijn wapens neer, en binnen een paar dagen worden de Grieken naar hun schepen gedreven. Dan staat Agamemnon huilend voor zijn mannen en biedt alles aan om hem terug te krijgen. Briseïs is niets gevraagd.' },
    { op: 'Grieken', neer: 'Trojanen', v: 'De Grieken zijn aan de winnende hand. De Trojanen bieden een schat aan om de oorlog te beëindigen. Maar Helena, de vrouw om wie het allemaal begon, geven ze niet terug. Wat doen de Grieken?', door: 1, na: 'Ze weigeren. Hun held Diomedes zegt dat zelfs een dwaas kan zien dat Troje valt, dus waarom genoegen nemen met minder? Kort daarna keert de strijd en vluchten ze achter hun eigen wal.' },
    { op: 'Patroklos', neer: 'Trojanen', v: 'Achilles vecht nog steeds niet mee, en de Trojanen staan bij de Griekse schepen. Zijn beste vriend Patroklos trekt zijn harnas aan, zodat de vijand denkt dat Achilles zelf terug is. Het werkt: de Trojanen vluchten. Achilles had hem gezegd om dan meteen terug te komen. De muren van Troje lijken nu binnen bereik. Wat doet hij?', door: 1, na: 'Hij stormt door tot onder de muur. Daar verliest hij zijn harnas, raakt gewond en wordt door Hektor gedood.' },
    { op: 'Hektor', neer: 'Grieken', v: 'Hektor, de beste vechter van Troje, heeft de Grieken bij hun schepen klem. Maar hij heeft Patroklos gedood, en Achilles wil wraak. Een raadgever zegt: breng het leger vannacht terug achter de muren, want morgen vecht Achilles weer mee. Wat doet Hektor?', door: 1, na: 'Hij noemt de raadgever een dwaas en blijft. De volgende dag wordt zijn leger uiteengeslagen, en hij wordt zelf voor de ogen van zijn ouders gedood. Zijn vrouw heeft thuis het bad al warm laten maken.' },
    { op: 'Achilles', neer: 'Priamus', v: 'Achilles heeft Hektor gedood en sleept zijn lichaam dag na dag achter zijn wagen. Dan staat er ’s nachts een oude man in zijn tent. Het is Priamus, de koning van Troje en de vader van Hektor. Hij komt om het lichaam vragen. Hij kust de handen die zijn zoon hebben gedood. Wat doet Achilles?', door: 0, na: 'Hij denkt aan zijn eigen vader, en beiden huilen. Dan geeft hij het lichaam terug. De oorlog gaat na elf dagen gewoon verder. Toch zijn dit voor Weil de momenten waar het gedicht om draait: even is niemand een ding.' }];
  let n = 0, klaar = false, raak = 0;
  const teken = zet('iliasplaat', b => {
    const h = b < 560 ? 230 : 270, s = S[n], m = b / 2, a = Math.min(b * 0.33, 270), gelijk = klaar && !s.door, t = gelijk ? 0 : (klaar ? -1 : 1) * 46, y = 150, breed = Math.min(130, b * 0.31);
    let u = gelijk ? bundel(m, 0, h, 12, a, 6) : '';
    u += glas(`M${m} ${y}L${m} ${h - 12}H${m - 38}Z`, '#b9a6dd') + glas(`M${m} ${y}L${m + 38} ${h - 12}H${m}Z`, '#d8ccee') + lood(`M${m - a} ${y - t}L${m + a} ${y + t}`, 10) + steen(m, y, 9, LICHT);
    const blok = (x, yy, naam, sterk) => glas(vier(x - breed / 2, yy - 55, breed, 50), sterk ? LOOD : '#fffaf0', 5) + tekst(x, yy - 23, naam, { anker: 'middle', vet: 1, wit: sterk });
    u += blok(m - a, y - t, s.op, gelijk ? false : !klaar) + blok(m + a, y + t, s.neer, gelijk ? false : klaar);
    return { h, s: u + strook(0, 0, 74, 36) + tekst(14, 25, `${n + 1} van 5`, { vet: 1 }) };
  });
  function toon() { klaar = false; $('ilias-vraag').textContent = S[n].v; $('ilias-kies').hidden = false; $('ilias-door').hidden = true; teken(); }
  $('ilias-kies').addEventListener('click', e => {
    const k = e.target.closest('button'); if (!k) return; const goed = +k.dataset.a === S[n].door; if (goed) raak++; klaar = true;
    $('ilias-vraag').textContent = (goed ? 'Dat had je goed gezien. ' : 'Je had het anders verwacht. ') + S[n].na; $('ilias-kies').hidden = true; $('ilias-door').hidden = false; $('ilias-door').textContent = n < 4 ? 'Volgend moment' : 'Terug naar het begin'; teken();
    if (n === 4) $('ilias-vraag').textContent += ` Je voorspelde ${raak} van de 5.`; $('ilias-door').focus({ preventScroll: true });
  });
  $('ilias-door').addEventListener('click', () => { n = (n + 1) % 5; if (!n) raak = 0; toon(); }); toon();
})();
