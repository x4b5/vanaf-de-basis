/* Het hoofd als theater: wie werkt er wakker, in een droom en in een droom waarin je weet dat je droomt? De standen zijn schematisch. */
(function () {
  'use strict';
  const T = window.Teken, { $, INK, ROZE, GEEL, WIT, vlak, lijn, keuze, opnieuw } = T, { bordje } = window.Helder;
  const DEEL = [
    { id: 'beeld', n: 1, naam: 'Achterste schors', rol: 'de decorbouwer', bij: [590, 92], links: true, spot: [456, 176], stand: [.6, 1, 1], tekst: 'Hier ontstaan beelden, gezichten, plekken en beweging. Is dit gebied actief terwijl je slaapt, dan is er meestal een droom, ook buiten de REM-slaap. Valt het door schade uit, dan kan dromen helemaal stoppen.' },
    { id: 'motor', n: 2, naam: 'Bewegingsschors', rol: 'de acteur', bij: [420, 24], spot: [330, 104], stand: [.7, .9, .9], tekst: 'Geeft opdracht om te lopen, te praten en te vluchten. Ook in een droom zijn die opdrachten echt, maar dan komen ze niet aan bij je spieren.' },
    { id: 'emo', n: 3, naam: 'Amygdala', rol: 'de belichter', bij: [44, 470], spot: [294, 280], stand: [.45, 1, .9], tekst: 'Geeft lading aan wat er gebeurt: dreiging, haast, opwinding. In REM-slaap is dit gebied actiever dan overdag. Dat past bij dromen waarin weinig gebeurt en die toch beklemmend zijn.' },
    { id: 'regie', n: 4, naam: 'Voorste schors, buitenkant', rol: 'de regisseur', bij: [70, 34], spot: [190, 160], stand: [1, .12, .55], tekst: 'Houdt overdag de lijn vast, controleert en zegt: dit kan niet kloppen. In REM-slaap staat dit gebied laag. Dat zou verklaren waarom je een vos achter een loket gewoon vindt. In een heldere droom komt een deel van die controle terug.' },
    { id: 'hippo', n: 5, naam: 'Hippocampus', rol: 'het archief', bij: [96, 566], spot: [356, 276], stand: [.8, .75, .75], tekst: 'Levert stukjes uit je geheugen aan. Ook in een droom is hij actief, maar nieuwe dingen vastleggen lukt dan slecht.' },
    { id: 'stam', n: 6, naam: 'Hersenstam', rol: 'de toneelmeester', bij: [600, 548], links: true, spot: [352, 440], stand: [.6, 1, 1], tekst: 'Zet de REM-slaap aan en zet de rem op je spieren. Van hieruit gaat overdag ook noradrenaline naar de rest van je brein, een stof die helpt om dingen te onthouden. In REM-slaap valt die bijna helemaal weg.' }];
  const el = $('p-hoofd'), uit = $('hoofd-tekst'), lijst = $('hoofd-lijst'); let staat = 1, kies = 'regie';
  const kleur = p => { const a = [239, 230, 238], b = [255, 80, 150]; return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(',')})`; };
  function teken() {
    const b = el.getBoundingClientRect().width || 640, smal = b < 560, k = id => { const d = DEEL.find(x => x.id === id); return id === 'regie' && staat === 2 ? GEEL : kleur(d.stand[staat]); }, deel = (id, s) => `<g data-deel="${id}">${s}</g>`, w = id => id === kies ? 5 : 2.5;
    el.setAttribute('viewBox', '0 0 640 596'); el.style.aspectRatio = '640 / 596';
    let t = vlak('M300 24C186 24 112 88 104 170C102 196 106 208 98 230C94 246 88 254 78 276C70 294 56 306 57 318C58 330 76 331 87 334C90 344 80 350 80 361C80 370 90 373 90 380C86 387 85 396 90 406C93 417 87 426 92 442C99 464 126 470 162 465C192 461 212 456 226 451C236 492 236 540 222 596H462C444 550 446 490 474 430C522 370 544 300 534 220C520 98 418 24 300 24Z', '#a9c6fa');
    t += vlak('M132 206C126 110 206 50 312 50C430 50 512 122 512 224C512 290 500 356 462 398C430 420 396 408 376 412L330 402C326 366 296 344 246 340C190 340 136 290 132 206Z', WIT);
    t += deel('stam', vlak('M316 302C308 330 314 350 324 372C332 394 338 414 338 470V596H370V470C370 412 376 384 376 352C376 326 372 310 362 300Z', k('stam'), INK, w('stam')));
    t += vlak('M372 340C376 312 420 306 452 318C484 330 484 372 460 390C432 408 388 398 376 376Z', '#efe6ee', INK, 2);
    t += vlak('M152 196C150 112 222 68 312 68C422 68 494 134 494 222C494 270 470 300 436 308C402 314 372 300 342 302C304 306 282 330 242 322C208 314 204 288 182 272C158 254 152 226 152 196Z', '#f7f1f6', INK, 2.5);
    t += deel('beeld', vlak('M392 88C454 112 494 160 494 222C494 270 470 300 436 308C420 311 404 308 390 305C404 276 392 254 398 226C404 196 380 160 384 128Q386 104 392 88Z', k('beeld'), INK, w('beeld')));
    t += deel('motor', vlak('M312 68C332 68 348 70 362 74C350 104 352 136 334 172L300 166C314 132 304 104 312 68Z', k('motor'), INK, w('motor')));
    t += deel('regie', vlak('M152 196C151 132 193 91 250 75C244 110 232 140 236 176C238 204 224 226 196 244Q188 262 182 272C158 254 152 226 152 196Z', k('regie'), INK, w('regie')));
    t += deel('hippo', vlak('M314 282C318 268 342 264 364 268C392 272 408 262 404 246C402 236 390 240 388 230C402 220 422 232 420 252C418 282 388 294 360 290C346 288 334 298 322 296C314 294 312 288 314 282Z', k('hippo'), INK, w('hippo')));
    t += deel('emo', vlak('M282 282C280 268 298 262 306 272C314 284 306 296 296 296C288 296 283 290 282 282Z', k('emo'), INK, w('emo')));
    t += staat === 0 ? vlak('M113 217q-9 13 0 27q8 -13 0 -27Z', WIT, INK, 2) : lijn('M106 236q9 7 20 2', INK, 4);
    const maat = Math.max(16, 14.5 / (b / 640)); t += DEEL.map(d => `<g role="button" tabindex="0" data-deel="${d.id}" aria-label="${d.naam}" aria-pressed="${kies === d.id}">${bordje({ x: d.bij[0], y: d.bij[1], n: d.n, naam: smal ? '' : d.naam, naar: d.spot, maat, aan: kies === d.id, links: d.links })}</g>`).join('');
    el.innerHTML = t; const d = DEEL.find(x => x.id === kies), p = d.stand[staat]; uit.innerHTML = `<b>${d.naam}, ${d.rol}.</b> ${['Als je wakker bent', 'In een gewone droom', 'In een heldere droom'][staat]}: ${p > .85 ? 'hard aan het werk' : p > .5 ? 'aan het werk' : p > .3 ? 'rustig aan het werk' : 'bijna stil'}. ${d.tekst}`;
    [...lijst.children].forEach((x, i) => x.setAttribute('aria-pressed', DEEL[i].id === kies));
  }
  lijst.innerHTML = DEEL.map(d => `<button type="button" data-deel="${d.id}"><b>${d.n}</b><span>${d.naam}<br><i>${d.rol}</i></span></button>`).join('');
  T.klik(el, 'data-deel', d => { kies = d; teken(); }); lijst.addEventListener('click', e => { const g = e.target.closest('[data-deel]'); if (g) { kies = g.dataset.deel; teken(); } });
  keuze($('hoofd-staat'), ['Wakker', 'Droom in REM-slaap', 'Heldere droom'], i => { staat = i; teken(); }, 1); opnieuw(teken);
})();
