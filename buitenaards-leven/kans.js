/* De lezer schat zelf. Drie stappen hebben een laagste en een hoogste waarde; twee stappen zijn gemeten en staan vast. */
(function () {
  'use strict';
  const T = window.Teken, Z = window.Zoek, { $, tekst, vak, lijn } = T, L = Math.log10;
  const VAST = { sterren: [0, L(3)], planeten: [L(.15), L(1.5)] };
  const RIJ = [['leven', 'Op zo’n planeet ontstaat leven', -40, .5], ['techniek', 'Dat leven gaat ooit zenden', -12, .25], ['duur', 'Zo lang blijft het zenden', 2, .25]], EIND = { leven: 0, techniek: 0, duur: 10 };
  const zeg = (k, x) => k === 'duur' ? `${T.veel(10 ** x, 1)} jaar` : T.eenop(x);
  const KEUZE = {
    een: { s: { leven: [0, 0], techniek: [-2, -2], duur: [4, 4] } },
    drake: { s: { sterren: [0, 0], planeten: [L(.2), L(2.5)], leven: [0, 0], techniek: [-1, L(.2)], duur: [3, 8] } },
    vol: { s: { leven: [-3, 0], techniek: [-3, 0], duur: [4, 9] } },
    leeg: { s: { leven: [-40, -10], techniek: [-9, -2], duur: [2, 5] } },
    sandberg: { apart: true, s: { sterren: [0, 2], planeten: [-2, 0], leven: [-40, 0], techniek: [-5, 0], duur: [2, 10] } }
  };
  let stand, keuze;
  $('stappen').innerHTML = RIJ.map(([k, naam, min, stap]) => `<div class="stap" role="group" aria-label="${naam}"><p><b>${naam}</b> <span class="wis w4">gok</span></p><p class="waarde" id="w-${k}"></p><div class="dubbel"><i id="b-${k}"></i><input type="range" id="${k}-min" min="${min}" max="${EIND[k]}" step="${stap}" aria-label="${naam}: minstens"><input type="range" id="${k}-max" min="${min}" max="${EIND[k]}" step="${stap}" aria-label="${naam}: hoogstens"></div></div>`).join('');
  function zet(naam) { keuze = naam; const k = KEUZE[naam]; stand = Object.fromEntries(Object.entries({ ...VAST, ...k.s }).map(([a, v]) => [a, [...v]])); teken(); }
  RIJ.forEach(([k]) => ['min', 'max'].forEach((e, i) => $(`${k}-${e}`).addEventListener('input', ev => {
    const v = +ev.target.value; if (keuze && KEUZE[keuze].s.sterren) Object.assign(stand, { sterren: [...VAST.sterren], planeten: [...VAST.planeten] }); keuze = '';
    stand[k][i] = v; if (i ? v < stand[k][0] : v > stand[k][1]) stand[k][1 - i] = v; teken();
  })));
  function teken() {
    const apart = keuze === 'sandberg', lijst = Z.schat(stand, apart), o = Z.oordeel(lijst), deel = Z.aandeel(stand), gok = +$('gok').value;
    RIJ.forEach(([k, , min]) => { const [a, b] = stand[k], f = x => (x - min) / (EIND[k] - min) * 100; $(`${k}-min`).value = a; $(`${k}-max`).value = b; $(`w-${k}`).textContent = a === b ? (zeg(k, a) === 'altijd' ? 'altijd' : `precies ${zeg(k, a)}`) : `tussen ${zeg(k, a)} en ${zeg(k, b)}`; $(`b-${k}`).style.cssText = `left:calc(14px + (100% - 28px) * ${f(a) / 100});right:calc(14px + (100% - 28px) * ${1 - f(b) / 100})`; $(`${k}-min`).style.zIndex = f(a) > 50 ? 3 : 2; });
    document.querySelectorAll('[data-keuze]').forEach(b => b.setAttribute('aria-pressed', b.dataset.keuze === keuze));
    const p = x => x <= 0 ? '0 procent' : x >= 1 ? '100 procent' : T.procent(x); $('kans-melk').textContent = p(o.melkweg); $('kans-heel').textContent = p(o.heelal); $('kans-gok').textContent = `${gok} procent`;
    /* verdeling van de uitkomsten */
    const svg = $('p-kans'), b = T.doek(svg, 300), smal = b < 560, A = -46, E = 12, X = x => 8 + (T.klem(x, A, E) - A) / (E - A) * (b - 16), nb = 58, bak = new Array(nb).fill(0); lijst.forEach(x => { bak[Math.min(nb - 1, Math.floor((T.klem(x, A, E - 1e-9) - A) / (E - A) * nb))]++; });
    const max = Math.max(...bak), bb = (b - 16) / nb;
    svg.innerHTML = vak(X(A), 52, X(-10) - X(A), 196, '#ece9f4') + vak(X(-10), 52, X(0) - X(-10), 196, '#fbe6d8') + vak(X(0), 52, X(E) - X(0), 196, '#cdeed3') +
      bak.map((n, i) => { const m = A + (i + .5) * (E - A) / nb; return vak(X(A) + i * bb + .6, 248 - n / max * 180, bb - 1.2, n / max * 180, m > 0 ? T.LEVEN : m > -10 ? T.ZONDER : '#7a7197', 1.5); }).join('') + lijn(8, 249, b - 8, 249) +
      (smal ? tekst(X(A) + 4, 24, 'alleen in alles', { aan: 'start', maat: 15, vet: 600 }) + tekst(X(A) + 4, 43, 'wat we zien', { aan: 'start', maat: 15, vet: 600 }) + tekst(b - 8, 24, 'gezelschap', { aan: 'end', maat: 15, vet: 600 }) : tekst(X(-28), 34, 'alleen in alles wat we kunnen zien', { maat: 15, vet: 600 }) + tekst(X(-5), 14, 'alleen in', { maat: 15, vet: 600 }) + tekst(X(-5), 34, 'de Melkweg', { maat: 15, vet: 600 }) + tekst(X(6.2), 34, 'gezelschap', { maat: 15, vet: 600 })) +
      [-40, -30, -20, -10, 0, 10].filter(x => !smal || x % 20 === 0).map(x => tekst(X(x), 270, x === 0 ? '1' : T.macht(x), { maat: 15 })).join('') + tekst(b / 2, 294, 'aantal beschavingen dat nu zendt in de Melkweg', { maat: 15 });
    /* alle stappen langs dezelfde liniaal */
    const N = ['sterren per jaar', 'geschikte planeten', 'leven ontstaat', 'gaat zenden', 'blijft zenden'], s2 = $('p-breed'), b2 = T.doek(s2, 190), l = 168, per = (b2 - l - 10) / 40;
    s2.innerHTML = Z.STAPPEN.map((k, i) => { const w = (stand[k][1] - stand[k][0]) * per; return tekst(0, 24 + i * 36, N[i], { aan: 'start', maat: 15.5, vet: 600 }) + vak(l, 10 + i * 36, Math.max(4, w), 20, i < 2 ? T.INKT : '#c9a6ff', 5); }).join('');
    const top = deel.indexOf(Math.max(...deel)), vastNu = !deel.some(x => x > 0);
    $('breed-tekst').textContent = stand.leven[0] === stand.leven[1] && stand.techniek[0] === stand.techniek[1] && stand.duur[0] === stand.duur[1] ? 'Jouw drie gokken hebben nu geen breedte. Je doet alsof je ze precies weet.' : vastNu ? '' : `De meeste onzekerheid, ${T.procent(deel[top])}, komt van de stap ‘${N[top]}’.`;
    const v = o.melkweg, uit = { een: 'Met één beste gok per stap lijkt het zeker: we zijn niet alleen. Maar niemand weet die drie getallen. Schuif de grepen uit elkaar.', drake: 'Zo zagen Frank Drake en zijn gasten het in 1961: minstens twintig en hoogstens vijftig miljoen beschavingen. Dat leven vanzelf ontstaat, namen ze gewoon aan.', vol: 'Ook met deze optimistische grenzen komt in ongeveer 4 van de 100 trekkingen uit dat we alleen zijn. Dan vallen de meeste stappen tegelijk laag uit.', leeg: 'Als het ontstaan van leven zo zeldzaam is, zijn zelfs miljarden geschikte planeten te weinig om ergens anders een beschaving te verwachten.', sandberg: 'Dit zijn de aannames van drie onderzoekers uit Oxford. In deze berekening is ontstaan van leven zo onzeker dat hun balk nog buiten de schuif doorloopt.' }[keuze];
    $('kans-tekst').textContent = uit || (v === 0 ? 'Bij deze grenzen is er altijd iemand. Weet je zo zeker dat leven makkelijk ontstaat?' : v === 1 ? 'Bij deze grenzen is er nooit iemand. Weet je zo zeker dat het zo zeldzaam is?' : Math.abs(v * 100 - gok) < 8 ? 'Dit komt dicht bij je gok van het begin.' : `Aan het begin gokte je ${gok} procent. Je eigen stappen komen ${v * 100 > gok ? 'hoger' : 'lager'} uit.`);
  }
  document.querySelectorAll('[data-keuze]').forEach(b => b.addEventListener('click', () => zet(b.dataset.keuze)));
  addEventListener('gok', () => stand && teken()); let w = 0; addEventListener('resize', () => { cancelAnimationFrame(w); w = requestAnimationFrame(teken); }); zet('een');
})();
