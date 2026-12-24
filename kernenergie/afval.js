/* Halte 6: verplaats het afval in de tijd, en kijk net zo ver terug. Links het afval, rechts wat er zo lang geleden was. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { f1 } = window.Helder, svg = $('diep'), T = '#10213f';
  const pad = (d, vul = 'none', dik = 3) => `<path d="${d}" fill="${vul}" stroke="${T}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const rond = (x, y, r, vul, dik = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${vul}" stroke="${T}" stroke-width="${dik}"/>`;
  // elk tafereel past in een vlak van 400 bij 250, met de grond op 220
  const TOEN = {
    nu: rond(200, 40, 40, '#ffd23f') + pad('M60 220V140h70v80M270 220V120h80v100', '#fff') + pad('M78 160h14v16h-14ZM104 160h14v16h-14ZM290 140h16v18h-16ZM318 140h16v18h-16ZM290 174h16v18h-16ZM318 174h16v18h-16Z', '#bfe6fb', 2),
    beeldbuis: pad('M110 90h180v112H110Z', '#c98f5a') + pad('M126 104h112v84H126Z', '#bfe6fb') + rond(264, 122, 9, '#fff') + rond(264, 152, 9, '#fff') + pad('M200 90l-38 -52M200 90l38 -52M140 202v18M260 202v18'),
    auto: pad('M82 172q0 -22 26 -22h34l18 -46h92v46h44q22 0 22 22v14H82Z', '#ef4b32') + pad('M154 150l14 -34h30v34ZM210 116h30v34h-30Z', '#bfe6fb') + rond(128, 192, 28, '#fff') + rond(270, 192, 28, '#fff') + rond(128, 192, 8, T) + rond(270, 192, 8, T),
    kasteel: pad('M96 220V96h16v14h14V96h16v14h14V96h16v40h56V96h16v14h14V96h16v14h14V96h16v124Z', '#cfd6e0') + pad('M182 220v-38q0 -20 18 -20t18 20v38Z', '#8b5a34') + pad('M134 96V48l34 12l-34 12M266 96V48l34 12l-34 12', '#ef4b32'),
    tempel: pad('M96 104L200 52L304 104Z', '#fff') + pad('M104 104h192v14H104ZM92 206h216v14H92Z', '#fff') + [118, 156, 194, 232, 270].map(x => pad(`M${x} 118h14v88h-14Z`, '#f3e3c3')).join(''),
    hunebed: pad('M84 220q-6 -58 22 -70t34 70ZM174 220q0 -62 28 -66t26 66ZM260 220q0 -66 30 -70t30 70Z', '#aeb7c4') + pad('M66 150q8 -42 72 -46q50 -4 62 20q22 -26 74 -16q66 8 66 40q-60 22 -138 12q-84 6 -136 -10Z', '#cfd6e0'),
    mammoet: pad('M96 220v-62q-4 -66 62 -78q30 -30 68 -6q44 2 62 44q18 30 10 60q-2 20 12 22q-26 14 -34 -14v34h-32v-40h-72v40H140v-34l-12 -6v40Z', '#a86a3d') + pad('M262 158q42 40 76 2', 'none', 7) + `<path d="M262 158q42 40 76 2" fill="none" stroke="#fff" stroke-width="3"/>` + rond(262, 118, 4, T),
    vuistbijl: pad('M200 44q56 60 50 116q-4 44 -50 44t-50 -44q-6 -56 50 -116Z', '#8d99aa') + pad('M200 44l-14 52l22 30l-26 34l20 44M186 96l-26 20M208 126l36 -8M182 160l-28 6M202 180l34 -8', 'none', 2.4)
  };
  const HALTES = [
    { j: 0, naam: 'vandaag', toen: 'nu', nu: 'De splijtstof komt na ongeveer vijf jaar uit de reactor. Wie er onbeschermd naast staat, krijgt binnen korte tijd een dodelijke dosis. Hij gaat direct onder water.', kijk: 'Het beginpunt.' },
    { j: 40, naam: '40 jaar', toen: 'beeldbuis', nu: 'Er is nog ongeveer een duizendste van de straling over. Het afval ligt nu in een oranje gebouw van COVRA in Nieuwdorp, vlak bij Borssele. Om de twintig jaar wordt dat gebouw lichter geverfd, omdat het afval afkoelt.', kijk: '40 jaar terug was de ramp in Tsjernobyl net gebeurd, in 1986. Bijna niemand had een computer thuis.' },
    { j: 100, naam: '100 jaar', toen: 'auto', nu: 'Het gebouw is wit geworden en het afval geeft nauwelijks nog warmte. Volgens de planning gaat het nu naar een berging diep onder de grond. Een locatie daarvoor is nog niet gekozen.', kijk: '100 jaar terug reden de eerste auto\'s door de straat. Niemand wist nog dat je een atoom kunt splijten. Dat ontdekte men eind 1938.' },
    { j: 1000, naam: '1.000 jaar', toen: 'kasteel', nu: 'De sterkste stralers zijn vervallen. Wat overblijft straalt zwakker maar zeer lang, en is vooral gevaarlijk als je het binnenkrijgt.', kijk: '1.000 jaar terug waren dit de eerste stenen burchten. Vrijwel geen instelling uit die tijd bestaat nog.' },
    { j: 2000, naam: '2.000 jaar', toen: 'tempel', nu: 'Beton en staal zijn waarschijnlijk vergaan. Vanaf hier moet de klei of het zout de stoffen vasthouden. Zulke lagen liggen al miljoenen jaren onverstoord.', kijk: '2.000 jaar terug lag de grens van het Romeinse Rijk langs de Rijn.' },
    { j: 5000, naam: '5.000 jaar', toen: 'hunebed', nu: 'Afval na opwerking, zoals het Nederlandse, is ongeveer terug op het niveau van het erts waar het uit kwam. Bronnen noemen daarvoor 1.000 tot 10.000 jaar.', kijk: '5.000 jaar terug bouwden mensen in Drenthe hunebedden. Van hun taal is niets overgeleverd.' },
    { j: 20000, naam: '20.000 jaar', toen: 'mammoet', nu: 'Een waarschuwing moet langer leesbaar blijven dan enige taal ooit deed. Of je de plek beter markeert of laat vergeten, is een serieus onderzoeksveld.', kijk: '20.000 jaar terug was het koudste deel van de laatste ijstijd. De Noordzee lag droog.' },
    { j: 100000, naam: '100.000 jaar', toen: 'vuistbijl', nu: 'Zo lang moet hele, niet opgewerkte splijtstof afgesloten blijven. Finland bergt die ruim 400 meter diep in graniet.', kijk: '100.000 jaar terug leefden hier neanderthalers.' }
  ];
  function teken() {
    const i = Number($('jaren').value), h = HALTES[i], smal = svg.clientWidth < 620, B = smal ? 440 : 940, H = smal ? 840 : 480, onder = i > 2;
    const verf = ['#ff8c1a', '#ffb268', '#ffffff'][Math.min(i, 2)];
    let s = `<rect width="${B}" height="${H}" fill="#fff"/>`;
    const lagen = [['#c9e3b4', 0, 14], ['#e8d3a4', 14, 74], ['#d9bd83', 88, 74], ['#9fb0a4', 162, 100], ['#8a8f9e', 262, 60]];
    s += `<g><rect width="440" height="160" fill="#dff1fb"/>` + lagen.map(([k, y, d]) => `<rect y="${158 + y}" width="440" height="${d}" fill="${k}"/>`).join('');
    s += pad('M70 158V62H250V158ZM250 158V96H310V158Z', verf) + `<text x="160" y="98" text-anchor="middle" style="font-size:20px;font-weight:600">COVRA</text>`;
    s += pad('M366 158V376', 'none', 18) + `<path d="M366 158V370" stroke="#fff" stroke-width="10"/>` + `<path d="M120 370H370" stroke="${T}" stroke-width="22"/><path d="M124 370H372" stroke="#fff" stroke-width="14" ${onder ? '' : 'stroke-dasharray="8 8"'}/>`;
    s += `<text x="12" y="336" style="font-size:18px;font-weight:600">klei, ongeveer 500 meter diep</text>`;
    const px = onder ? 200 : 160, py = onder ? 370 : 138, g = [34, 22, 14, 11, 10, 9, 8, 7][i];
    s += `<circle cx="${px}" cy="${py}" r="${g}" fill="#ff7a1a" opacity=".35"/><circle cx="${px}" cy="${py}" r="${f1(g * 0.65)}" fill="#ffd23f" opacity=".7"/><rect x="${px - 6}" y="${py - 8}" width="12" height="16" rx="3" fill="#ff7a1a" stroke="${T}" stroke-width="2.4"/>`;
    s += `<text x="12" y="30" style="font-size:20px;font-weight:700">Over ${h.j ? h.naam : '0 jaar'}</text></g>`;
    s += `<g transform="translate(${smal ? '20 440' : '480 60'})"><rect x="-20" y="${smal ? -20 : -60}" width="${smal ? 440 : 480}" height="${smal ? 420 : 480}" fill="#fff0dc"/><text y="${smal ? 12 : -28}" x="-6" style="font-size:20px;font-weight:700">${h.j ? h.naam + ' geleden' : 'Nu'}</text><path d="M-20 ${smal ? 300 : 320}H460V${smal ? 400 : 420}H-20Z" fill="#c9e3b4"/><g transform="translate(${smal ? 0 : 20} ${smal ? 80 : 100})">${TOEN[h.toen]}</g></g>`;
    if (smal) s = s.replace('translate(20 440)', 'translate(20 460)');
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`); svg.innerHTML = s;
    $('o-jaren').textContent = h.naam; $('jaren').setAttribute('aria-valuetext', h.naam); $('straks').textContent = h.nu; $('toen').textContent = h.kijk;
  }
  $('jaren').max = HALTES.length - 1;
  $('jaren').addEventListener('input', teken);
  let oud = 0; window.addEventListener('resize', () => { if (svg.clientWidth !== oud) { oud = svg.clientWidth; teken(); } });
  teken();
})();
