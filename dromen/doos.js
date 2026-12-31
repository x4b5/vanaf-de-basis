/* De opening: acht scènes trekken voorbij. Verderop wordt gevraagd wat er nog van over is. */
(function () {
  'use strict';
  const { $, doos, keuze, schud } = window.Teken, { S, bed } = window.Scenes, B = window.Bewaar;
  const RIJ = ['keuken', 'vos', 'water', 'buurman', 'brood', 'piano', 'lift', 'examen'], el = $('p-doos'), tekst = $('doos-tekst'), knop = $('doos-start'); let nr = -1, klok = 0;
  const toon = () => { const s = S[RIJ[nr]]; el.innerHTML = s ? doos({ ...s, stukken: s.stukken() }) : doos({ ...bed, stukken: bed.stukken() }); };
  function verder() {
    nr++; if (nr >= RIJ.length) { nr = -1; toon(); tekst.textContent = 'Je bent weer wakker. Doe geen moeite om de droom te onthouden en lees gewoon door. Verderop vraag ik wat je nog weet.'; knop.disabled = false; knop.textContent = 'Bekijk de droom nog eens'; B.zet('gedroomd', true); return; }
    toon(); tekst.textContent = S[RIJ[nr]].tekst; klok = setTimeout(verder, 3400);
  }
  knop.addEventListener('click', () => { clearTimeout(klok); knop.disabled = true; nr = -1; verder(); }); toon();

  /* de test: eerst zonder hulp, dan herkennen tussen nepscènes */
  const ECHT = ['Een keuken in een school', 'Een vos die kaartjes verkoopt', 'Een gang vol water', 'Een buurman die ook leraar is', 'Een telefoon van brood', 'Een piano aan het plafond', 'Een lift die opzij gaat', 'Een examen in het Fins'];
  const NEP = ['Een klok zonder wijzers', 'Een hond in de trein', 'Sneeuw in de woonkamer', 'Een koffer vol sleutels', 'Een trap zonder einde', 'Een zwembad in een bibliotheek'];
  const vak = $('test-vak'), uit = $('test-tekst'), vrij = $('vrij'), vrijUit = $('o-vrij');
  vrij.addEventListener('input', () => { vrijUit.textContent = vrij.value; });
  $('test-start').addEventListener('click', () => {
    if (!B.get('gedroomd')) { uit.innerHTML = 'Je hebt de droom nog niet gezien. <a href="#begin">Kijk hem eerst helemaal af</a> en kom dan terug.'; return; }
    const items = schud([...ECHT.map(t => [t, 1]), ...NEP.map(t => [t, 0])]), aan = new Set(); vrij.disabled = true; vak.innerHTML = ''; uit.textContent = 'Welke scènes zaten erin? Tik ze aan. Er zitten er ook zes tussen die je nooit zag.';
    const rij = document.createElement('div'); rij.className = 'rij'; vak.append(rij);
    items.forEach(([t], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { aan.has(i) ? aan.delete(i) : aan.add(i); b.setAttribute('aria-pressed', aan.has(i)); }); rij.append(b); });
    const na = document.createElement('button'); na.type = 'button'; na.className = 'doe'; na.textContent = 'Kijk het na'; na.style.marginTop = '14px'; vak.append(na);
    na.addEventListener('click', () => {
      const goed = items.filter((x, i) => x[1] && aan.has(i)).length, fout = items.filter((x, i) => !x[1] && aan.has(i)).length, v = +vrij.value;
      [...rij.children].forEach((b, i) => { b.disabled = true; b.style.opacity = 1; b.textContent = (items[i][1] ? '✓ ' : '✗ ') + items[i][0]; }); na.remove(); vrij.disabled = false;
      uit.textContent = `Zonder hulp dacht je aan ${v} van de 8 scènes. Met de lijst erbij herkende je er ${goed}` + (fout ? `. Je koos ook ${fout === 1 ? 'één scène die er niet in zat' : fout + ' scènes die er niet in zaten'}.` : '. Je koos geen enkele verzonnen scène.') + (goed > v ? ' Er zat dus meer in je geheugen dan je zelf kon vinden. Bij een echte droom krijg je zo’n lijst nooit.' : ' Bij een echte droom heb je alleen dat eerste getal: een lijst om uit te kiezen krijg je nooit.');
      B.zet('test', { vrij: v, goed, fout }); $('test-start').textContent = 'Probeer het nog eens';
    });
  });
})();
