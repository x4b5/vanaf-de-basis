/* Hoe oud is deze grap? Zes grappen op een tijdlijn. De jaren zijn die van de oudste bekende opschrijving, met een marge. */
(function () {
  'use strict';
  const { $, BLAUW, ROOD, GEEL, INKT, WIT, BLEEK, nl, vak, rond, lijn, tekst, zet, schuif } = T;
  const G = [
    ['De kletsende kapper van het hof vraagt de koning: ‘Hoe zal ik u knippen?’ ‘In stilte.’', 350, 'uit de vierde eeuw, ongeveer', 'Hij staat in de Philogelos, het oudste moppenboek dat we hebben. Het is in het Grieks geschreven, in de tijd van het Romeinse Rijk.'],
    ['Iets stijfs hangt bij de dij van een man, onder zijn kleed. Van voren zit een gat. Hij tilt zijn kleed op en steekt het in een opening die het al vaker heeft gevuld. Wat is het? Een sleutel.', 970, 'uit de tiende eeuw', 'Een raadsel uit het Exeter Book, een Engels handschrift met gedichten en raadsels. Twee verhalen in één tekst, net als bij de tank.'],
    ['Twee jagers lopen in het bos. De een zakt in elkaar. De ander belt de hulpdienst: ‘Mijn vriend is dood!’ ‘Rustig. Controleer eerst of hij echt dood is.’ Stilte. Een schot. ‘Oké, en nu?’', 1951, 'uit 1951', 'In 2002 won hij een internetproef met 40.000 grappen en zo’n twee miljoen stemmen. Later bleek een oervorm te staan in een sketch van Spike Milligan uit 1951.'],
    ['Een geleerde leert zijn ezel om niet te eten en geeft hem niets meer. De ezel sterft. ‘Wat een pech! Net nu hij het kon, gaat hij dood.’', 350, 'uit de vierde eeuw, ongeveer', 'Ook uit de Philogelos. De domme geleerde was daar wat elders de domme buurman is.'],
    ['Keizer Augustus ziet een man die sprekend op hem lijkt. ‘Heeft uw moeder ooit in het paleis gewerkt?’ ‘Nee, mijn vader wel.’', 0, 'uit de tijd van Augustus, rond het jaar 0', 'Zo wordt hij tenminste gedateerd. De man zegt niets onbeleefds. Jij maakt de belediging zelf af.'],
    ['Iets wat sinds mensenheugenis nog nooit is gebeurd: een jonge vrouw die niet een wind liet op de schoot van haar man.', -1900, 'van rond 1900 voor Christus', 'Een Soemerisch spreekwoord. Onderzoekers uit Wolverhampton noemden dit in 2008 de oudste bekende grap. Of er toen om gelachen werd, weet niemand.']
  ];
  let i = 0, open = false; const af = [];
  const naam = v => v < 0 ? nl0(-v) + ' v.Chr.' : 'jaar ' + nl0(v), nl0 = v => String(Math.round(v));
  const jaar = schuif('jaar', naam, () => teken());
  const teken = zet('jaarplaat', b => {
    const l = 24, r = b - 24, x = v => l + (r - l) * (v + 2000) / 4100, y = 78; let s = lijn(l, y, r, y, INKT, 3);
    [-2000, -1000, 0, 1000, 2000].forEach(v => { s += lijn(x(v), y - 6, x(v), y + 6, INKT, 2) + tekst(x(v), y + 26, v < 0 ? (b < 480 ? nl0(v) : -v + ' v.Chr.') : v, { anker: v === -2000 ? 'start' : v === 2000 ? 'end' : 'middle', maat: 14 }); });
    af.forEach(n => { s += rond(x(G[n][1]), y, 9, GEEL, `stroke="${INKT}" stroke-width="2.5"`); });
    s += rond(x(jaar.v), y, 11, BLAUW, `stroke="${WIT}" stroke-width="3"`) + tekst(Math.max(60, Math.min(b - 60, x(jaar.v))), y - 42, 'jouw gok', { anker: 'middle', vet: true, kleur: BLAUW }) + lijn(x(jaar.v), y - 36, x(jaar.v), y - 14, BLAUW, 2);
    if (open) { const e = x(G[i][1]), g = x(jaar.v); s += lijn(g, y, e, y, ROOD, 6) + rond(e, y, 13, GEEL, `stroke="${ROOD}" stroke-width="5"`); }
    return { h: 120, s };
  });
  const kaart = () => { $('oud-nr').textContent = `Grap ${i + 1} van ${G.length}`; $('oud-grap').textContent = G[i][0]; $('oud-tekst').textContent = 'Zet de schuif op het jaar waarin je denkt dat hij is opgeschreven.'; $('oud-toon').hidden = false; $('oud-verder').hidden = true; $('jaar').disabled = false; };
  $('oud-toon').addEventListener('click', () => { open = true; const [, j, wanneer, bij] = G[i], ver = Math.abs(j - jaar.v); af.push(i); $('jaar').disabled = true; $('oud-tekst').textContent = `${ver < 150 ? 'Dichtbij.' : ver < 700 ? `Je zat er ${nl0(Math.round(ver / 50) * 50)} jaar naast.` : `Je zat er ${nl(Math.round(ver / 100) * 100)} jaar naast.`} Deze is ${wanneer}. ${bij}`; $('oud-toon').hidden = true; $('oud-verder').hidden = false; $('oud-verder').textContent = i < G.length - 1 ? 'Volgende grap' : 'Begin opnieuw'; teken(); });
  $('oud-verder').addEventListener('click', () => { open = false; i = (i + 1) % G.length; if (!i) af.length = 0; kaart(); teken(); $('oud-toon').focus({ preventScroll: true }); });
  kaart();
})();
