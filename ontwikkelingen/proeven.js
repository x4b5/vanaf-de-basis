/* De proefjes in de panden. Een tekening wordt pas gemaakt als je binnen bent, want daarvoor heeft ze nog geen breedte. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { pad, vak, rond, blok, licht, INKT, KLEUR } = window.Teken, { f1, reeks } = window.Helder;
  const komma = x => String(x).replace('.', ',');
  const doek = (id, h) => { const svg = $(id), w = svg.clientWidth || 600; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.style.height = h + 'px'; return [svg, w]; };

  // Groei van AI-klussen, in uren mensenwerk. Maanden geteld vanaf november 2026.
  const GEMETEN = [[-21, 1], [-12, 5.3], [0, 40]], TWIJFEL = [13, 2645], EIND = 25; // 25 = december 2028
  const LIJNEN = [[1, '1 uur'], [8, '1 dag'], [40, '1 week'], [170, '1 maand'], [2000, '1 jaar'], [20000, '10 jaar']];

  function duur(uren) {
    const rond = (n, een, meer) => { const r = n < 10 ? Math.round(n * 2) / 2 : Math.round(n); return komma(r) + ' ' + (r === 1 ? een : meer); };
    return uren < 170 ? rond(uren / 40, 'werkweek', 'werkweken') : uren < 2000 ? rond(uren / 170, 'maand werk', 'maanden werk') : rond(uren / 2000, 'jaar werk', 'jaar werk');
  }

  function tekenGroei() {
    const dubbel = Number($('dubbel').value), houdt = Number($('houdt').value);
    $('o-dubbel').textContent = komma(dubbel) + ' maanden';
    $('o-houdt').textContent = houdt === EIND ? 'tot eind 2028' : houdt === 0 ? 'niet meer' : houdt === 1 ? '1 maand' : houdt + ' maanden';
    const top = 40 * 2 ** (houdt / dubbel);
    $('groei-tekst').textContent = `Eind 2028 voltooit AI dan in de helft van de gevallen een taak van ongeveer ${duur(top)} voor een mens.` + (top > 200000 ? ' Zo ver doortrekken zegt eigenlijk niets meer.' : '');

    const svg = $('groei'), w = svg.clientWidth, h = 300, l = 82, r = 14, max = 60000;
    const x = m => l + (m + 22) / (EIND + 22) * (w - l - r);
    const y = u => h - 30 - Math.log(Math.min(u, max) / .7) / Math.log(max / .7) * (h - 44);
    const lijn = p => 'M' + p.map(([m, u]) => x(m).toFixed(1) + ' ' + y(u).toFixed(1)).join('L');
    // boven de rand van de grafiek kappen we de lijn af waar hij de rand raakt
    const knik = Math.min(houdt, dubbel * Math.log2(max / 40));
    svg.innerHTML =
      LIJNEN.map(([u, t]) => `<path class="rooster" d="M${l} ${y(u)}H${w - r}"/><text x="${l - 8}" y="${y(u) + 5}" text-anchor="end">${t}</text>`).join('') +
      [[-22, 'jan 2025', 'start'], [0, 'nov 2026', 'middle'], [EIND, 'dec 2028', 'end']].map(([m, t, a]) => `<text class="stil" x="${x(m)}" y="${h - 6}" text-anchor="${a}">${t}</text>`).join('') +
      `<path class="onder" d="${lijn([[0, 40], [knik, top], [EIND, top]])}L${x(EIND)} ${h - 30}L${x(-21)} ${h - 30}L${x(-21)} ${y(1)}L${x(-12)} ${y(5.3)}Z"/>` +
      `<path class="twijfel" d="M${x(0)} ${y(TWIJFEL[0])}V${y(TWIJFEL[1])}M${x(0) - 6} ${y(TWIJFEL[0])}h12M${x(0) - 6} ${y(TWIJFEL[1])}h12"/>` +
      `<path class="gemeten" d="${lijn(GEMETEN)}"/>` +
      `<path class="verwacht" d="${lijn([[0, 40], [knik, top], [EIND, top]])}"/>` +
      GEMETEN.map(([m, u]) => `<circle class="punt" cx="${x(m)}" cy="${y(u)}" r="6"/>`).join('') +
      `<circle class="eind" cx="${x(EIND)}" cy="${y(top)}" r="6"/>` +
      `<text class="vet" x="${x(-12) + 4}" y="${y(5.3) + 22}">gemeten</text>`;
  }

  // Wie wint: het geheim (overstap plus geheimhouding) of de quantumcomputer?
  function tekenSlot() {
    const v = Object.fromEntries(['geheim', 'overstap', 'komst'].map(id => [id, Number($(id).value)]));
    for (const id in v) {
      $('o-' + id).textContent = v[id] + ' jaar';
      $('race').querySelector('.b-' + id).style.setProperty('--jaren', v[id]);
    }
    const teLaat = v.overstap + v.geheim - v.komst;
    const gat = v.overstap - v.komst; // het oude slot breekt al terwijl het nog in gebruik is
    $('slot-tekst').classList.toggle('laat', teLaat > 0 || gat > 0);
    // wat al met het nieuwe slot is bewaard, blijft veilig; het gaat om wat vlak voor de overstap nog met het oude slot werd verstuurd
    $('slot-tekst').textContent = gat > 0
      ? `Te laat. De oude versleuteling breekt ${gat} jaar voordat de overstap klaar is.`
      : teLaat > 0
      ? `Te laat. Wat je vlak voor de overstap verstuurt, kan ${teLaat} jaar te vroeg worden gelezen.`
      : 'Op tijd. Als de oude versleuteling breekt, hoeft niets wat ermee is beveiligd nog geheim te zijn.';
  }

  // CBS, elektriciteit geleverd aan datacenters, 2017 tot en met 2025
  $('staven').innerHTML = [1.5, 2.1, 2.4, 2.8, 3.3, 4.0, 4.2, 4.6, 5.0]
    .map((p, k) => `<li><b>${komma(p.toFixed(1))}</b><i style="--deel:${p}"></i><span><span class="eeuw">20</span>${17 + k}</span></li>`).join('');


  /* Trafohuis: een wijk van uur tot uur. De auto's schuiven mee met de schuif, de rest niet. */
  const BASIS = [22, 20, 19, 19, 20, 24, 34, 42, 38, 34, 33, 35, 37, 35, 35, 38, 48, 60, 64, 60, 54, 46, 36, 27], AUTO = 34, GRENS = 80;
  function tekenFile() {
    const van = +$('laden').value, uur = van % 24, [svg, w] = doek('file', 270), b = (w - 62) / 24, y = v => 226 - v * 1.95;
    const laadt = h => (h - uur + 24) % 24 < 4, over = BASIS.filter((v, h) => v + (laadt(h) ? AUTO : 0) > GRENS).length;
    svg.innerHTML = BASIS.map((v, h) => { const x = 50 + h * b, a = laadt(h) ? AUTO : 0, vol = v + a > GRENS; return vak(x + 1.5, y(v), b - 3, 226 - y(v), '#ffd58a') + (a ? vak(x + 1.5, y(v + a), b - 3, a * 1.95, vol ? '#d9381b' : '#2bb673') : ''); }).join('') +
      pad(`M44 ${y(GRENS)}H${w - 8}`, 'none', 4, INKT, 'stroke-dasharray="10 7"') + `<text x="50" y="${y(GRENS) - 10}" class="vet">meer kan het net niet aan</text>` + [0, 6, 12, 18].map(h => `<text x="${50 + (h + .5) * b}" y="250" text-anchor="middle">${h} uur</text>`).join('');
    $('o-laden').textContent = uur + ' uur';
    $('file-tekst').textContent = over ? `${over} uur lang vraagt de wijk meer dan het net aankan. Laat de auto’s later op de avond of ’s nachts laden, dan is er wel genoeg ruimte.` : 'De wijk blijft de hele dag onder de grens. Ze gebruikt evenveel stroom als wanneer iedereen om 18 uur begint te laden, alleen op andere uren.';
  }

  /* Apotheek: gemiddeld 13,6 procent eraf, en na het stoppen in 18 maanden terug */
  function tekenStop() {
    const stop = +$('stoppen').value, [svg, w] = doek('gewicht', 270), gew = m => 100 - 13.6 * Math.min(1, m / 15) ** .75, laag = gew(stop), na = m => m <= stop ? gew(m) : Math.min(100, laag + (100 - laag) * (m - stop) / 18);
    const x = m => 58 + m / 60 * (w - 74), y = g => 40 + (100 - g) * 11.5, d = (a, b) => 'M' + reeks(b - a + 1, i => `${i ? 'L' : ''}${f1(x(a + i))} ${f1(y(na(a + i)))}`);
    svg.innerHTML = vak(x(0), 20, x(stop) - x(0), 200, '#ffe3ef', 8) + [100, 95, 90, 85].map(g => pad(`M58 ${y(g)}H${w - 12}`, 'none', 1.5, '#eadfda') + `<text x="50" y="${y(g) + 5}" text-anchor="end">${g}%</text>`).join('') + pad(d(0, stop), 'none', 7, KLEUR.afslanken) + pad(d(stop, 60), 'none', 6, '#d9381b', 'stroke-dasharray="12 9"') + rond(x(stop), y(laag), 9, '#ffffff', 5, INKT) +
      `<text x="${x(0) + 8}" y="212">met medicijn</text>` + (w < 480 ? [0, 12, 36, 60] : [0, 12, 24, 36, 48, 60]).map(m => `<text x="${m === 60 ? w - 12 : x(m)}" y="252" text-anchor="${m === 60 ? 'end' : 'middle'}">${m ? m / 12 + ' jaar' : 'start'}</text>`).join('');
    $('o-stoppen').textContent = stop + ' maanden';
    $('stop-tekst').textContent = `Iemand van 100 kilo weegt bij het stoppen ongeveer ${Math.round(laag)} kilo. Anderhalf jaar later is dat gemiddeld weer 100.`;
  }

  /* Stadhuis: alles laten zien, of alleen het antwoord */
  let pas = 'kopie';
  function tekenPas() {
    const [svg, w] = doek('pas', 280), app = pas === 'app', smal = w < 520, k = Math.min(1, w / (smal ? 480 : 640)), px = smal ? 175 : 300, g = smal ? 'groot smal' : 'groot', REGELS = ['Naam', 'Geboortedatum', 'Geboorteplaats', 'Nummer', 'Pasfoto'];
    svg.innerHTML = `<g transform="translate(${smal ? 0 : (w - 640) / 2} ${(280 - 280 * k) / 2}) scale(${f1(k * 100) / 100})">` + `<g transform="translate(${smal ? -38 : 0} 0)">` + blok(40, 40, 116, 210, 18, '#5b3b30') + vak(48, 50, 100, 188, '#fff6ef', 6) + (app ? vak(58, 66, 80, 54, KLEUR.portemonnee, 6) + rond(78, 86, 9, '#ffffff') + pad('M64 108q14 -18 28 0Z', '#ffffff') + vak(58, 132, 80, 34, '#2bb673', 6) + pad('M84 149l9 9l17 -18', 'none', 6, '#ffffff') : vak(58, 66, 80, 112, '#7a2530', 6) + rond(98, 108, 17, 'none', 4, '#ffd58a') + pad('M78 146h40M84 158h28', 'none', 4, '#ffd58a')) + '</g>' +
      pad(`${smal ? 'M126 146h34' : 'M192 146H262'}m-14 -12l14 12l-14 12`, 'none', 8, INKT) + `<g transform="translate(${px - 300} 0)">` + blok(300, 34, 290, 216, 14, '#ffe3cf') + `<text x="320" y="68" class="${g}">De winkel ziet</text>` + (app ? vak(320, 96, 250, 92, '#2bb673', 12) + '<text x="445" y="152" text-anchor="middle" class="wit">Ja, boven de 18</text>' : REGELS.map((t, i) => vak(320, 82 + i * 32, 250, 27, '#ffffff', 6) + `<text x="332" y="${102 + i * 32}" class="${g}">${t}</text>` + pad(`M508 ${96 + i * 32}h50`, 'none', 7, '#d9381b')).join('')) + '</g></g>';
    document.querySelectorAll('[data-pas]').forEach(b => b.setAttribute('aria-pressed', b.dataset.pas === pas));
    $('pas-tekst').textContent = app ? 'De winkel krijgt één antwoord, en dat is alles wat hij nodig heeft.' : 'De winkel hoefde alleen te weten of je 18 jaar of ouder bent. Als deze gegevens uitlekken, kan iemand anders zich voor jou uitgeven.';
  }
  document.querySelectorAll('[data-pas]').forEach(b => b.addEventListener('click', () => { pas = b.dataset.pas; tekenPas(); }));

  /* Kiosk: wet, planning of schatting? */
  const KOPPEN = [
    ['Salderen stopt op 1 januari', 'vast', 'Dit staat in de wet.'],
    ['In 2029 betalen we met de digitale euro', 'plan', 'Er ligt een voorlopig akkoord en een planning. De invoering in 2029 heet daarin “mogelijk”.'],
    ['AI voltooit in 2028 taken van jaren werk', 'gok', 'Dan moet de groei van nu zo doorgaan. Dat is een lijn die iemand doortrekt.'],
    ['Strenge regels voor AI bij sollicitaties vanaf december 2027', 'vast', 'Het staat in de wet. Wel is het al een keer uitgesteld, dus ook een wet kan veranderen.'],
    ['Wachtrij voor stroom in Utrecht voorbij in 2035', 'gok', 'Dit is een verwachting van de gemeente. Eerder ging die uit van 2029, dus ze kan opnieuw verschuiven.'],
    ['Energie en zorg gebruiken in 2030 nieuwe versleuteling', 'plan', 'Dit is de Europese planning. De landen moeten het nog uitvoeren.']];
  const STEMPEL = { vast: 'Wet', plan: 'Planning', gok: 'Schatting' }, keuze = {};
  function krant() {
    $('kranten').innerHTML = KOPPEN.map(([kop, goed, uitleg], i) => { const k = keuze[i]; return `<div class="krant ${k ? goed : ''}"><h4>${kop}</h4><div class="kies" role="group" aria-label="Stempel">${Object.entries(STEMPEL).map(([s, t]) => `<button type="button" data-kop="${i}" data-stempel="${s}" aria-pressed="${k === s}">${t}</button>`).join('')}</div>${k ? `<p><b>${k === goed ? 'Dat klopt.' : `Nee, dit is een ${STEMPEL[goed].toLowerCase()}.`}</b> ${uitleg}</p>` : ''}</div>`; }).join('');
    const n = Object.keys(keuze).length, g = Object.entries(keuze).filter(([i, k]) => KOPPEN[i][1] === k).length;
    $('krant-tekst').textContent = n === KOPPEN.length ? `${g} van de 6 goed ingedeeld. Bij elk bericht over de toekomst kun je jezelf twee vragen stellen: wie zegt het, en is het al ergens vastgelegd?` : '';
  }
  $('kranten').addEventListener('click', e => { const b = e.target.closest('[data-kop]'); if (!b) return; keuze[b.dataset.kop] = b.dataset.stempel; krant(); $('kranten').querySelector(`[data-kop="${b.dataset.kop}"][data-stempel="${b.dataset.stempel}"]`).focus(); });

  const PAND = { ai: tekenGroei, stroom: tekenFile, afslanken: tekenStop, quantum: () => { tekenSlot(); window.Koelkast.teken(); }, portemonnee: tekenPas, kiosk: krant };
  let nu = '';
  ['dubbel', 'houdt'].forEach(id => $(id).addEventListener('input', tekenGroei));
  ['geheim', 'overstap', 'komst'].forEach(id => $(id).addEventListener('input', tekenSlot));
  $('laden').addEventListener('input', tekenFile); $('stoppen').addEventListener('input', tekenStop);
  addEventListener('resize', () => { if (PAND[nu]) PAND[nu](); });
  window.Proeven = { binnen: id => { nu = id; if (PAND[id]) PAND[id](); } };
})();
