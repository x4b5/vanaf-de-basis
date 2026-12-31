/* Doorsnede van een camera met de weg van het licht. De vlek op de sensor is uitgerekend; de tekening overdrijft de afstanden. */
(function () {
  'use strict';
  const F = window.Foto, { $, nl } = F, { bordje, f1 } = window.Helder, INK = '#1d1f26', GLAS = '#bfe6f5', PAARS = '#5b3fd6', ORANJE = '#e2491d', GROEN = '#0a8f5a', GEEL = '#ffcf2e';
  const DEEL = [['Lens', 'Een stapel glazen, meestal vijf tot twintig. Samen buigen ze licht uit één punt weer naar één punt. Bij het scherpstellen schuift een deel van het glas.'], ['Diafragma', 'Dunne lamellen die een gat openlaten. Ze bepalen hoe breed de lichtbundel is, en daarmee hoeveel licht erdoor komt en hoe snel iets onscherp wordt.'], ['Sluiter', 'Twee gordijnen vlak voor de sensor. Het eerste gaat open, het tweede volgt en sluit af. Veel camera’s en alle telefoons doen dit inmiddels elektronisch.'], ['Sensor', 'Een plak silicium met tientallen miljoenen putjes. Licht slaat er elektronen los, en die worden na afloop geteld.'], ['Processor', 'Maakt van de getallen een foto: kleuren invullen, ruis verminderen, contrast kiezen. Ook dat is een keuze, van de fabrikant.'], ['Zoeker', 'Een klein scherm met het beeld van de sensor. In een spiegelreflexcamera keek je via een spiegel en een prisma echt door de lens.']];
  const BRON = { tulpen: [1.5, 232, 'de tulpen'], fietser: [5, 140, 'de fietser'], gevels: [40, 52, 'de gevels'] }; let bron = 'gevels', deel = 1;
  function toon() {
    const svg = $('p-snee'), b = svg.clientWidth; if (!b) return; const s = b / 1000, smal = b < 640, maat = Math.max(16, 14.5 / s), N = F.N(+$('snee-n').value), sch = [1.5, 5, 40][+$('snee-s').value], [d, ox] = BRON[bron], Y = 270;
    const h = 74 * 1.414 / N + 2, xf = 800 + 150 * (1 / d - 1 / sch), vr = h * 0.92 * Math.abs(xf - 800) / (xf - 590), p = (...q) => 'M' + q.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L'), voor = Math.min(86, h * 1.22), eind = 800, t = xf < 800 ? -1 : 1;
    svg.setAttribute('viewBox', smal ? '0 -30 1000 560' : '0 0 1000 470'); let u = '';
    // huis van de camera
    u += `<path d="M640 128H700L724 82H842L862 128H912Q930 128 930 146V396Q930 414 912 414H640Z" fill="#e4eaec" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M660 148H910V394H660Z" fill="#f8fafa"/>`;
    u += `<rect x="742" y="94" width="86" height="34" rx="5" fill="#cfd8db"/><rect x="752" y="100" width="12" height="22" fill="#4f9fd8"/><path d="M786 98q10 13 0 26q-10-13 0-26" fill="${GLAS}" stroke="${INK}" stroke-width="2"/><rect x="828" y="92" width="26" height="36" rx="5" fill="${INK}"/><rect x="914" y="168" width="16" height="170" rx="4" fill="#4f9fd8" stroke="${INK}" stroke-width="3"/><rect x="668" y="112" width="34" height="16" rx="4" fill="${ORANJE}"/>`;
    // lensbuis
    u += `<path d="M330 158H470V170H646V370H470V382H330Z" fill="#e4eaec" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M336 180H646V360H336Z" fill="#fff"/><path d="M350 151H452M350 389H452" stroke="${INK}" stroke-width="10" stroke-dasharray="6 5"/>`;
    // licht
    const boven = [[ox, Y], [372, Y - voor], [440, Y - h * 1.08], [490, Y - h], [590, Y - h * 0.92]], onder = boven.map(([x, y]) => [x, 2 * Y - y]), naar = xf < 800 ? [[xf, Y], [800, Y + vr]] : [[800, Y - vr]], naar2 = naar.map(([x, y]) => [x, 2 * Y - y]);
    u += `<path d="${p(...boven, ...naar)}L${[...naar2].reverse().concat([...onder].reverse()).map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z" fill="${GEEL}" fill-opacity=".62"/><path d="${p(...boven, ...naar)}${p(...onder, ...naar2)}" fill="none" stroke="#c98a00" stroke-width="2.5"/>`;
    // glas
    const g = (x, b1, b2, hh) => `<path d="M${x - 9} ${Y - hh}Q${x - 9 - b1} ${Y} ${x - 9} ${Y + hh}H${x + 9}Q${x + 9 + b2} ${Y} ${x + 9} ${Y - hh}Z" fill="${GLAS}" fill-opacity=".78" stroke="#2f7fa3" stroke-width="3"/>`;
    u += g(372, 26, 12, 88) + g(430, 14, -18, 78) + g(546, -14, 14, 72) + g(590, 12, 26, 70);
    // diafragma, sluiter, sensor
    u += `<path d="M482 182H498V${f1(Y - h)}L490 ${f1(Y - h + 3)}L482 ${f1(Y - h)}ZM482 358H498V${f1(Y + h)}L490 ${f1(Y + h - 3)}L482 ${f1(Y + h)}Z" fill="${PAARS}" stroke="${INK}" stroke-width="2"/>`;
    u += `<path d="M768 166V196M768 344V374" stroke="${ORANJE}" stroke-width="9"/><path d="M768 160V380" stroke="${ORANJE}" stroke-width="2" stroke-dasharray="4 6"/><rect x="800" y="182" width="13" height="176" fill="${GROEN}" stroke="${INK}" stroke-width="2.5"/><path d="M813 270H846" stroke="${INK}" stroke-width="3"/><rect x="846" y="236" width="42" height="68" rx="4" fill="#38505a"/><path d="M846 250h-6M846 262h-6M846 278h-6M846 290h-6M888 250h6M888 262h6M888 278h6M888 290h6" stroke="#38505a" stroke-width="4"/>`;
    u += `<path d="M800 ${f1(Y - Math.max(3, vr))}V${f1(Y + Math.max(3, vr))}" stroke="${GEEL}" stroke-width="10"/>`;
    // de drie bronnen op de as
    u += `<path d="M20 ${Y}H318" stroke="#aaa79f" stroke-width="2" stroke-dasharray="3 7"/>`; const uit = k => k === bron ? 1 : 0.42;
    u += `<g opacity="${uit('gevels')}"><path d="M26 336V292L52 268L78 292V336Z" fill="#b45a43"/><path d="M44 336V314H60V336Z" fill="#fff"/></g><g opacity="${uit('fietser')}" fill="none" stroke="#e8a51e" stroke-width="6"><circle cx="118" cy="322" r="14"/><circle cx="160" cy="322" r="14"/><path d="M118 322L134 296H152L160 322M138 322L134 296M134 292L144 274"/><circle cx="147" cy="266" r="5" fill="#e8a51e"/></g><g opacity="${uit('tulpen')}"><path d="M232 340V276" stroke="#4f8a3d" stroke-width="6"/><path d="M232 332Q214 322 212 300Q228 306 232 332" fill="#69a550"/><path d="M218 254L225 264L232 250L239 264L246 254V272Q244 288 232 288Q220 288 218 272Z" fill="#e23b4e"/></g><circle cx="${ox}" cy="${Y}" r="7" fill="${GEEL}" stroke="${INK}" stroke-width="2.5"/>`;
    const punt = [[372, 110, [372, 190]], [490, 128, [490, 190]], [768, smal ? 480 : 440, [768, 372]], [806, smal ? 24 : 40, [806, 184]], [867, smal ? 480 : 444, [867, 302]], [smal ? 920 : 880, smal ? 40 : 62, [840, 96]]];
    punt[2][0] = 720; u += DEEL.map(([naam], i) => bordje({ x: punt[i][0], y: punt[i][1], n: i + 1, naam: smal ? '' : naam, naar: punt[i][2], maat, aan: i === deel, links: !smal && (i === 0 || i === 2 || i === 3) })).join('');
    svg.innerHTML = u;
    // de vlek naast een haar
    const v = F.vlek(N, sch, d), z = $('p-vlek'), k = 150; z.innerHTML = `<rect width="300" height="180" fill="#fff"/><rect x="0" y="0" width="300" height="180" fill="#f1efeb"/><rect x="236" y="0" width="${f1(0.07 * k)}" height="180" fill="#7a5238"/><circle cx="120" cy="90" r="${f1(Math.max(1.1, v * k / 2))}" fill="${GEEL}" stroke="#c98a00" stroke-width="1.5"/><text x="254" y="100" style="font-size:15px">haar</text>`;
    $('o-snee-n').textContent = F.nNaam(+$('snee-n').value); $('o-snee-s').textContent = ['tulpen, 1,5 m', 'fietser, 5 m', 'gevels, 40 m'][+$('snee-s').value];
    const px = v / 0.006; $('snee-tekst').textContent = v < 0.004 ? `Het licht van één punt op ${BRON[bron][2]} komt op één plek samen, precies op de sensor. Dat is scherp.` : `Het licht van één punt op ${BRON[bron][2]} komt ${xf < 800 ? 'voor' : 'achter'} de sensor samen. Op de sensor is het een vlek van ${v < 0.1 ? nl(v, 3) : nl(v, 2)} millimeter, ${nl(px)} beeldpunten (pixels) breed. ${v < 0.03 ? 'Op een gewone afdruk zie je dat nog als scherp.' : 'Dat zie je als onscherp.'}`;
    document.querySelectorAll('[data-bron]').forEach(k => k.setAttribute('aria-pressed', k.dataset.bron === bron)); document.querySelectorAll('#snee-lijst button').forEach((k, i) => k.setAttribute('aria-pressed', i === deel)); $('snee-deel').textContent = `${DEEL[deel][0]}. ${DEEL[deel][1]}`;
  }
  $('snee-lijst').innerHTML = DEEL.map(([n], i) => `<button type="button" data-cijfer="${i + 1}"><b>${i + 1}</b>${n}</button>`).join('');
  document.querySelector('#snee').addEventListener('click', e => { const c = e.target.closest('[data-cijfer]'), k = e.target.closest('[data-bron]'); if (c) deel = c.dataset.cijfer - 1; if (k) bron = k.dataset.bron; if (c || k) toon(); });
  ['snee-n', 'snee-s'].forEach(i => $(i).addEventListener('input', toon)); addEventListener('resize', toon); toon();
})();
