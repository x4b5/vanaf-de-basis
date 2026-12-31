/* Het begin van de pagina: alle bekende planeten, de gok van de lezer, terugkijken naar je eigen begin, en zes signalen om te beoordelen. */
(function () {
  'use strict';
  const T = window.Teken, Z = window.Zoek, { $, tekst, stip, vak, lijn } = T;

  /* 6.488 bevestigde planeten bij andere sterren (NASA Exoplanet Archive, 17 december 2026) en één die groen is */
  const AANTAL = 6488, el = $('hemel'); let raster = null;
  function hemel() {
    const { c, b, h } = T.canvas(el), stap = Math.sqrt(b * h / (AANTAL + 1)); let nk = Math.floor(b / stap), nr = Math.ceil((AANTAL + 1) / nk);
    while (nr * (b / nk) > h) { nk++; nr = Math.ceil((AANTAL + 1) / nk); }
    const d = b / nk, r = Math.max(0.9, d * 0.27), thuis = Math.floor(nr * 0.52) * nk + Math.floor(nk * 0.62); raster = { nk, d, thuis };
    c.fillStyle = '#7f62c4'; c.beginPath();
    for (let i = 0; i <= AANTAL; i++) if (i !== thuis) { const x = (i % nk + 0.5) * d, y = (Math.floor(i / nk) + 0.5) * d; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); } c.fill();
    const x = (thuis % nk + 0.5) * d, y = (Math.floor(thuis / nk) + 0.5) * d; c.fillStyle = '#bfe9c0'; c.beginPath(); c.arc(x, y, 30, 0, 7); c.fill();
    c.fillStyle = T.LEVEN; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.font = '600 16px Inter, sans-serif'; const w = c.measureText('de aarde').width; c.fillStyle = '#bfe9c0'; c.fillRect(x + 20, y - 15, w + 14, 30); c.fillStyle = T.INKT; c.fillText('de aarde', x + 26, y + 5.5);
  }
  hemel(); let wh = 0; addEventListener('resize', () => { cancelAnimationFrame(wh); wh = requestAnimationFrame(hemel); }); document.fonts?.ready.then(hemel);

  /* de gok, die aan het eind terugkomt */
  const gok = $('gok'); try { const g = localStorage.getItem('buitenaards-gok'); if (g !== null) gok.value = g; } catch (e) { /* dan zonder bewaren */ }
  function gokt() {
    const g = +gok.value; $('o-gok').textContent = `${g} procent`;
    $('gok-tekst').textContent = g === 0 ? 'Jij weet het zeker: er is iemand.' : g === 100 ? 'Jij weet het zeker: er is niemand.' : g < 35 ? 'Jij denkt dat er waarschijnlijk iemand is. Verderop vergelijk je dit getal met je eigen berekening.' : g < 66 ? 'Jij houdt het open. Verderop vergelijk je dit getal met je eigen berekening.' : 'Jij denkt dat er waarschijnlijk niemand is. Verderop vergelijk je dit getal met je eigen berekening.';
    try { localStorage.setItem('buitenaards-gok', g); } catch (e) { /* niets */ } dispatchEvent(new Event('gok'));
  }
  gok.addEventListener('input', gokt); gokt();

  /* terugkijken naar je eigen begin */
  const RIJEN = 16, u = Array.from({ length: RIJEN }, (_, i) => (i * 7 % RIJEN + 0.5) / RIJEN);
  function terug() {
    const w = 10 ** +$('wacht').value, t = Z.terugblik(w), svg = $('p-terug'), b = T.doek(svg, 352), smal = b < 520, l = 8, r = b - 8, X = g => l + g / 5.3 * (r - l), rij = 16, top = 46;
    $('o-wacht').textContent = w < 0.95 ? `${T.rond(w * 1000, 1)} miljoen jaar` : `${T.veel(w * 1e9, 1)} jaar`;
    svg.innerHTML = vak(X(0), top - 6, X(Z.VROEG) - X(0), RIJEN * rij + 8, '#c9f0d2', 6) + tekst(l, 22, smal ? 'leven begint binnen 200 miljoen jaar' : 'groen vlak: leven begint binnen 200 miljoen jaar', { aan: 'start', maat: 15, vet: 600 }) +
      u.map((v, i) => { const s = Z.begin(v, w), y = top + i * rij + 4; return lijn(X(0), y, X(5.3), y, T.LIJN, 3) + lijn(X(s), y, X(s + 4.2), y, T.LEVEN, 6) + stip(X(s + 4.2), y, 6, T.JIJ); }).join('') +
      tekst(l, 328, 'planeet wordt bruikbaar', { aan: 'start', maat: 15 }) + tekst(r, 328, '5,3 miljard jaar later', { aan: 'end', maat: 15 }) + (smal ? '' : '');
    $('terug-leven').textContent = `${T.eenop(Math.log10(t.leven))} planeten`.replace('altijd planeten', 'vrijwel elke planeet'); $('terug-vroeg').textContent = T.procent(t.vroeg);
    $('terug-tekst').textContent = w < 0.15 ? 'Leven ontstaat hier vlot. Bijna overal waar iemand terugkijkt, begon het vroeg, net als bij ons.' : w < 50 ? 'Leven laat al op zich wachten. Toch zien alle terugkijkers een begin in het eerste vijfde deel van de tijd.' : 'Leven is hier een zeldzaam toeval. En nog steeds ziet ongeveer een op de vijf terugkijkers een heel vroeg begin. Wie te laat begon, heeft niemand om terug te kijken.';
  }
  T.volg(['wacht'], terug);

  /* leven of niet? */
  const S = [
    ['Een radiobron die precies elke 1,337 seconde piept.', 0, 'Geen leven. Jocelyn Bell vond dit in 1967 en de groep noemde het voor de grap LGM-1, naar little green men. Het was een pulsar: een ineengestorte ster die ronddraait als een vuurtoren.'],
    ['Donkere vlekken op Mars die elk voorjaar groter worden.', 0, 'Geen leven. Tot in de jaren zestig dachten serieuze onderzoekers aan planten. Het is stof dat door de wind verschuift.'],
    ['Een planeet met veel zuurstof én methaan in de lucht, tegelijk.', 1, 'Leven. De ruimtesonde Galileo mat dit in 1990, bij de aarde. De twee gassen reageren met elkaar en verdwijnen dan. Er moet dus steeds nieuw gas bij komen, en op aarde doet het leven dat.'],
    ['Wormvormige draadjes in een steen van Mars.', 0, 'Waarschijnlijk geen leven. In 1996 dachten onderzoekers dat het versteende bacteriën waren, en president Clinton hield er een toespraak over. Later bleek dat elk kenmerk ook zonder leven kan ontstaan.'],
    ['Een gas dat op aarde vrijwel alleen van plankton komt, in een ijsklomp in de ruimte.', 0, 'Geen leven. Het gas dimethylsulfide werd in 2024 herkend in metingen aan komeet 67P. Het ontstaat dus ook zonder plankton.'],
    ['Marsgrond die gas afgeeft zodra je er voedsel bij druppelt.', 2, 'Onbeslist, al denken de meeste onderzoekers van niet. De Viking-landers zagen dit in 1976. Waarschijnlijk reageerde een agressieve stof in de grond met het voedsel. Een kleine groep houdt vol dat het leven was.']];
  let nu = 0, goed = 0; const klaar = [];
  function kaart() {
    const [t, , uit] = S[nu], g = klaar[nu]; $('sig-nr').textContent = `Signaal ${nu + 1} van ${S.length}`; $('sig-vraag').textContent = t;
    ['sig-ja', 'sig-nee'].forEach((id, i) => { $(id).disabled = g !== undefined; $(id).setAttribute('aria-pressed', g === (i ? 0 : 1)); });
    $('sig-uit').textContent = g === undefined ? 'Kies eerst. Daarna staat hier wat het was.' : uit; $('sig-verder').hidden = g === undefined; $('sig-verder').textContent = nu < S.length - 1 ? 'Volgend signaal' : 'Opnieuw';
    $('sig-rij').innerHTML = S.map((s, i) => `<i class="${klaar[i] === undefined ? '' : s[1] === 2 ? 'half' : klaar[i] === s[1] ? 'goed' : 'mis'}${i === nu ? ' nu' : ''}"></i>`).join('');
    const af = klaar.filter(x => x !== undefined).length === S.length; $('sig-eind').hidden = !af; if (af) $('sig-eind').textContent = `Je had er ${goed} van de 5 goed; het zesde telt niet mee. Van deze signalen wees alleen de combinatie van zuurstof en methaan duidelijk op leven. Die gassen reageren met elkaar, dus zonder steeds nieuwe aanvoer zouden ze verdwijnen.`;
  }
  const kies = k => { if (klaar[nu] !== undefined) return; klaar[nu] = k; if (S[nu][1] === k) goed++; kaart(); };
  $('sig-ja').addEventListener('click', () => kies(1)); $('sig-nee').addEventListener('click', () => kies(0));
  $('sig-verder').addEventListener('click', () => { if (nu === S.length - 1) { nu = 0; goed = 0; klaar.length = 0; } else nu++; kaart(); $('sig-ja').focus({ preventScroll: true }); }); kaart();
})();
