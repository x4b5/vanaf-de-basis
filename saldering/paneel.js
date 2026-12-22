/* Het zonnepaneel uit elkaar halen: lagen in schuin aanzicht, met een schuif die ze optilt. */
(function () {
  'use strict';
  const LAGEN = [
    { id: 'glas', naam: 'Glas', kleur: '#bfe3ee', tekst: 'Gehard glas. Het laat het licht door en houdt hagel, regen en vogelpoep buiten.' },
    { id: 'folie1', naam: 'Voorste folie', kleur: '#e9f1df', tekst: 'Een doorzichtige plakfolie. Die klemt de cellen vast, zodat ze niet breken als het paneel een beetje buigt.' },
    { id: 'cellen', naam: 'Zonnecellen', kleur: '#1d3f8f', tekst: 'Hier gebeurt het. Licht maakt in dunne plakjes silicium elektronen los, en dat is stroom. Geen licht, geen stroom. Daarom doet het paneel ’s avonds niets.' },
    { id: 'folie2', naam: 'Achterste folie', kleur: '#e9f1df', tekst: 'Dezelfde plakfolie, nu aan de achterkant. De cellen zitten ertussen als beleg tussen twee boterhammen.' },
    { id: 'rug', naam: 'Achterkant', kleur: '#f4f4ee', tekst: 'Een stevige witte plaat. Die houdt vocht tegen en zorgt dat je de stroom niet kunt aanraken.' },
    { id: 'doos', naam: 'Aansluitdoos', kleur: '#2b3430', tekst: 'Hier komen de draadjes van alle cellen samen in twee kabels. Die gaan naar de omvormer, die er stroom voor je stopcontact van maakt.' },
  ];
  const svg = document.getElementById('paneel');
  const schuif = document.getElementById('open');
  const tekst = document.getElementById('paneel-tekst');
  let gekozen = 'cellen';
  /* van plat vlak (0 tot 1) naar schuin aanzicht */
  const punt = (u, v, z) => [230 + u * 215 - v * 165, 60 + u * 78 + v * 92 + z];
  const vlak = (u0, v0, u1, v1, z) => 'M' + [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => punt(u, v, z).map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';

  function teken() {
    const open = schuif.value / 100, smal = svg.clientWidth < 480;
    let uit = '';
    /* van achter naar voor: de onderste laag eerst */
    for (let i = LAGEN.length - 1; i >= 0; i--) {
      const l = LAGEN[i], z = i * (5 + open * 54) + (l.id === 'doos' ? open * 64 : 0), aan = l.id === gekozen;
      let d = '';
      if (l.id === 'doos') {
        d = `<path d="${vlak(.38, .36, .62, .6, z + 14)}" fill="${l.kleur}" class="rand"/><path class="kabel" d="M${punt(.4, .6, z + 14).join(' ')}q-20 26 -58 22M${punt(.5, .6, z + 14).join(' ')}q-14 34 -54 38"/>`;
      } else {
        d = `<path d="${vlak(0, 0, 1, 1, z + 5)}" class="dikte"/><path d="${vlak(0, 0, 1, 1, z)}" fill="${l.kleur}" fill-opacity="${l.id === 'glas' ? .62 : l.id.startsWith('folie') ? .8 : 1}" class="rand"/>`;
        if (l.id === 'cellen') for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++)
          d += `<path class="cel" d="${vlak(a / 6 + .012, b / 4 + .018, (a + 1) / 6 - .012, (b + 1) / 4 - .018, z)}"/>`;
        if (l.id === 'glas') d += `<path class="glans" d="M${punt(.12, .1, z).join(' ')}L${punt(.12, .55, z).join(' ')}M${punt(.2, .1, z).join(' ')}L${punt(.2, .34, z).join(' ')}"/>`;
      }
      const [px, py] = l.id === 'doos' ? punt(.62, .48, z + 14) : punt(1, 0, z);
      const ly = py + (l.id === 'doos' ? 0 : 6);
      const label = open > .45 || aan ? `<path class="lijntje" d="M${px} ${py}L${470} ${ly}"/><text x="478" y="${ly + 5}">${l.naam}</text>` : '';
      uit += `<g class="laag${aan ? ' aan' : ''}" data-id="${l.id}">${d}${label}</g>`;
    }
    svg.setAttribute('viewBox', smal ? `20 40 ${620} ${240 + open * 335}` : `0 40 680 ${240 + open * 335}`);
    svg.innerHTML = uit;
  }
  function kies(id) {
    gekozen = id;
    const l = LAGEN.find(x => x.id === id);
    tekst.innerHTML = '<b></b> <span></span>';
    tekst.firstChild.textContent = l.naam + '.';
    tekst.lastChild.textContent = l.tekst;
    document.querySelectorAll('#lagen button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    teken();
  }
  const rij = document.getElementById('lagen');
  LAGEN.forEach(l => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.id = l.id; b.textContent = l.naam;
    b.addEventListener('click', () => { if (schuif.value < 50) schuif.value = 100; kies(l.id); });
    rij.append(b);
  });
  svg.addEventListener('click', e => { const g = e.target.closest('.laag'); if (g) kies(g.dataset.id); });
  schuif.addEventListener('input', teken);
  addEventListener('resize', teken);
  kies(gekozen);
})();
