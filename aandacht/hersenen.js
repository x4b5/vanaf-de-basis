/* Doorkijk van de rechter hersenhelft, met de voorkant rechts. Groen is wat in deze situatie hard werkt. */
(function () {
  'use strict';
  const { $, INK, GROEN, BLEEK, GRIJS, ROZE, vlak, lijn, stip, keuze, opnieuw } = window.Teken, H = window.Helder;
  const el = $('p-brein'); let sit = 0, kies = 0;
  const D = [
    ['Oogveld', 'Voor in de hersenen. Het stuurt je ogen naar een plek, en richt ook je aandacht als je ogen stil blijven staan.', [385, 96], [470, 26]],
    ['Groeve in de wandkwab', 'Houdt bij welke plekken en kenmerken nu belangrijk zijn. Samen met het oogveld vormt dit het netwerk dat je zelf richt.', [228, 108], [130, 34]],
    ['Overgang van slaap- naar wandkwab', 'Slaat aan bij iets onverwachts dat ertoe kan doen, en verlegt dan je aandacht. Rechts is dit gebied actiever dan links.', [212, 214], [24, 128]],
    ['Onderkant van de voorhoofdskwab', 'Werkt samen met nummer 3. Samen vormen ze het netwerk dat je onderbreekt.', [450, 212], [592, 150]],
    ['Zichtgebied', 'Hier komt het beeld binnen. De cellen voor de plek waar je op let reageren sterker, en de rest zwakker.', [98, 236], [24, 340]],
    ['Pulvinar, in de thalamus', 'Ligt diep in het midden, in de thalamus: een schakelstation voor signalen in de hersenen. Zorgt dat gebieden die met hetzelfde bezig zijn, in hetzelfde ritme werken.', [318, 222], [592, 300]],
    ['Blauwe kern, in de hersenstam', 'Een piepklein kerntje dat noradrenaline, een stof die je alert maakt, over de hele hersenschors verspreidt. Het bepaalt hoe wakker en hoe prikkelbaar het geheel is.', [316, 372], [450, 420]]
  ];
  const SIT = [['Je zoekt je sleutels', [0, 1, 4, 5], 'Jij hebt het stuur. Nummer 1 en 2 sturen het zichtgebied: zoek iets kleins dat glimt. Nummer 3 wordt intussen onderdrukt, zodat je minder snel afgeleid raakt.'], ['Er valt een glas', [2, 3, 6, 4], 'De wereld neemt het stuur over. Nummer 3 en 4 breken in op wat je deed, en de blauwe kern geeft een stoot noradrenaline.'], ['Je dommelt weg', [], 'De blauwe kern wordt stil. Zonder die basis kunnen de andere gebieden weinig, hoe graag je ook wilt opletten.']];
  const teken = () => {
    const smal = el.getBoundingClientRect().width < 560, aan = SIT[sit][1], vul = i => aan.includes(i) ? GROEN : '#fff', rand = i => i === kies ? 5 : 2.5; el.setAttribute('viewBox', '0 0 640 460');
    const plek = (d, i) => vlak(d, vul(i), INK, rand(i), `data-cijfer="${i + 1}" style="cursor:pointer"`);
    el.innerHTML = vlak('M282 300C292 340 286 380 296 440H346C344 392 356 350 366 300Z', '#d9d6e4', GRIJS, 2.5) + vlak('M108 316C92 356 118 406 180 408C244 410 288 382 284 340C262 320 150 300 108 316Z', '#d9d6e4', GRIJS, 2.5) + [336, 356, 376].map(y => lijn(`M${118 + (y - 336) / 3} ${y}Q200 ${y - 14} ${276 - (y - 336) / 4} ${y + 8}`, GRIJS, 2)).join('') +
      vlak('M548 238C560 168 512 92 430 62C340 34 226 36 146 88C74 134 46 204 64 262C74 300 112 316 160 312C214 330 286 356 356 350C420 346 458 322 456 290C500 290 540 276 548 238Z', BLEEK, INK, 3) +
      lijn('M456 290C420 268 372 262 330 252C290 242 262 230 244 196', GRIJS, 3.5) + lijn('M338 46C330 92 346 128 334 168C330 196 344 220 350 250', GRIJS, 3.5) + lijn('M428 64C424 100 440 128 430 158', GRIJS, 2.5) + lijn('M500 108C478 132 486 160 520 170', GRIJS, 2.5) + lijn('M206 300C260 306 330 316 400 312', GRIJS, 2.5) + lijn('M176 78C166 100 176 120 160 144', GRIJS, 2.5) + lijn('M86 186C108 190 118 206 114 226', GRIJS, 2.5) +
      plek('M368 74C392 66 412 80 408 106C404 126 378 130 366 114C358 100 358 82 368 74Z', 0) + plek('M196 88C224 78 268 84 294 98C300 112 288 122 268 118C240 114 214 128 196 120C184 112 184 96 196 88Z', 1) + plek('M188 190C206 178 238 186 246 206C250 230 230 250 206 246C184 240 174 206 188 190Z', 2) + plek('M424 184C450 176 492 184 500 210C504 236 474 252 446 246C424 240 408 200 424 184Z', 3) + plek('M74 206C94 196 124 214 124 240C124 268 100 288 80 274C66 262 62 220 74 206Z', 4) +
      vlak('M296 206C318 196 344 206 344 224C344 242 316 250 298 240C286 230 286 212 296 206Z', aan.includes(5) ? GROEN : '#fff', INK, rand(5), 'stroke-dasharray="7 5" data-cijfer="6" style="cursor:pointer"') + stip(316, 372, 11, vul(6), INK, rand(6), 'data-cijfer="7" style="cursor:pointer"') +
      D.map(([, , naar, [x, y]], i) => H.bordje({ x: smal ? naar[0] : x, y: smal ? naar[1] : y, n: i + 1, naar: smal ? null : naar, maat: smal ? 23 : 17, aan: i === kies })).join('');
    $('brein-lijst').innerHTML = D.map((d, i) => `<button type="button" data-cijfer="${i + 1}" aria-pressed="${i === kies}"><b>${i + 1}</b>${d[0]}</button>`).join('');
    $('brein-tekst').innerHTML = `<b>${D[kies][0]}.</b> ${D[kies][1]}`; $('brein-sit').textContent = SIT[sit][2];
  };
  const klik = e => { const k = e.target.closest('[data-cijfer]'); if (k) { kies = +k.dataset.cijfer - 1; const knop = e.currentTarget.id === 'brein-lijst'; teken(); if (knop) $('brein-lijst').children[kies].focus(); } };
  el.addEventListener('click', klik); $('brein-lijst').addEventListener('click', klik); keuze($('brein-keus'), SIT.map(s => s[0]), i => { sit = i; teken(); }, 0); opnieuw(teken);

  /* Neglect: dezelfde klok, nagetekend door iemand die links niet opmerkt. */
  let mis = false; const klok = () => {
    const c = Array.from({ length: 12 }, (_, i) => { const u = i + 1, a = mis ? -88 + i * 15.5 : u * 30 - 90, r = 98, x = 160 + r * Math.cos(a * Math.PI / 180), y = 150 + r * Math.sin(a * Math.PI / 180); return window.Teken.zeg(u, x, y + 7, { anker: 'middle', maat: 20, vet: 1 }); }).join('');
    $('p-klok').innerHTML = stip(160, 150, 126, '#fff', INK, 4) + c + lijn('M160 150L160 86', INK, 5) + lijn(mis ? 'M160 150L204 122' : 'M160 150L204 122', INK, 5) + stip(160, 150, 6, INK);
    $('klok-tekst').textContent = mis ? 'Alle cijfers staan rechts. De tekenaar vindt de klok af en merkt niet dat er iets ontbreekt.' : 'Een gewone klok.';
  }; keuze($('klok-keus'), ['Zonder schade', 'Na schade rechts'], i => { mis = i === 1; klok(); }, 0); klok();
})();
