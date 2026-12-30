/* Twee camera's, en dan een dure ernaast. De lezer kiest twee keer; daarna de uitslag van twee groepen uit 1992. */
(function () {
  'use strict';
  const { $, INK, JIJ, ANDER, BLEEK, WIT, svg, zeg, balk, opnieuw, kaartjes } = window.Teken;
  const C = [['€ 170', 'Eenvoudige camera'], ['€ 240', 'Uitgebreide camera'], ['€ 470', 'Topmodel']]; let een = null, twee = null;
  function eerste() {
    een = twee = null; $('camera-uit').hidden = true; $('camera-keus').classList.remove('drie'); $('camera-vraag').textContent = 'Je zoekt een camera. De winkel heeft er twee.';
    kaartjes($('camera-keus'), C.slice(0, 2), i => { een = i; setTimeout(tweede, 350); });
  }
  function tweede() {
    $('camera-keus').classList.add('drie'); $('camera-vraag').textContent = 'De winkelier haalt er nog een van achter. Wat wordt het nu?';
    kaartjes($('camera-keus'), C, i => {
      twee = i; $('camera-uit').hidden = false; staaf(); window.Bewaar.zet('camera', [een, twee]);
      $('camera-tekst').textContent = een === twee ? 'Je bleef bij je keuze. Dat ligt voor de hand, want je wist nog wat je net had gekozen. Daarom gebruiken onderzoekers twee groepen.' : twee === 1 ? 'Je schoof naar het midden, terwijl die camera zelf niet veranderde.' : 'Je veranderde van keuze, terwijl de eerste twee camera’s hetzelfde bleven.';
    });
  }
  const staaf = opnieuw(() => {
    if (twee === null) return; const el = $('p-camera'), b = svg(el, 178), K = ['#cfe3e8', JIJ, '#c79ad4'];
    el.innerHTML = [['Groep 1 zag twee camera’s', [50, 50]], ['Groep 2 zag er drie', [22, 57, 21]]].map(([n, v], r) => { const y = r * 92; let x = 0; return zeg(n, 0, y + 16, { vet: true }) + v.map((p, i) => { const br = b * p / 100, s = balk(x, y + 26, br - 2, 34, K[i], 3) + zeg(p + '%', x + br / 2, y + 49, { anker: 'middle', vet: true }) + zeg(C[i][0], x + br / 2, y + 78, { anker: 'middle', maat: 14 }); x += br; return s; }).join(''); }).join('');
  });
  $('camera-opnieuw').addEventListener('click', eerste); eerste();
})();
