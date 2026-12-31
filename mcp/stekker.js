/* De zijlijn van de reis: een doorgesneden USB-C-stekker, met bij elk onderdeel de tegenhanger in MCP. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { pad, vak, rond, LIJN } = window.Teken, { bordje } = window.Helder;

  const DELEN = [
    { id: 'huls', naam: 'Metalen rand', stekker: 'De vorm ligt vast. Daarom past elke USB-C-stekker in elke USB-C-aansluiting, van welk merk ook.', mcp: 'Het protocol: de afspraken over hoe app en server met elkaar praten.', x: 120, y: 34, naar: [150, 99] },
    { id: 'contact', naam: 'Contactjes', stekker: 'Elk contactje heeft een eigen taak, zoals stroom, geluid of beeld.', mcp: 'Tools, resources en prompts: handelingen, gegevens en vaste opdrachten die een server aanbiedt.', x: 120, y: 348, naar: [170, 250] },
    { id: 'print', naam: 'Printplaatje', stekker: 'Verbindt de contactjes met de draden. Soms vertelt een chip wat de kabel aankan.', mcp: 'De MCP-server: vertaalt een vraag van de AI naar de taal van één dienst.', x: 500, y: 372, naar: [500, 246] },
    { id: 'draad', naam: 'Draden', stekker: 'Vervoeren stroom en gegevens naar het apparaat aan de andere kant.', mcp: 'De verbinding met de dienst zelf, zoals je mail of je agenda.', x: 850, y: 330, naar: [850, 205] },
    { id: 'mantel', naam: 'Omhulsel', stekker: 'Schermt de spanning en de contacten af.', mcp: 'De rechten: jij bepaalt waar de AI wel en niet bij mag.', x: 500, y: 14, naar: [470, 58] },
  ];
  let deel = 'print';
  function tekenStekker() {
    const svg = $('stekker'), smal = svg.clientWidth < 640, B = smal ? 930 : 1010, maat = Math.max(18, 14.5 / ((svg.clientWidth || B) / B));
    const g = (id, inhoud) => `<g class="deel${id === deel ? ' aan' : ''}" data-id="${id}">${inhoud}</g>`;
    const rij = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
    // omhulsel: dik rubber, doorgezaagd, met ribbels voor de grip
    const mantel = rij(9, i => vak(372 + i * 22, 36, 11, 12, '#008a58', 2.4, 3) + vak(372 + i * 22, 332, 11, 12, '#008a58', 2.4, 3))
      + pad('M330 44H600Q660 44 690 92L724 128H1020V252H724L690 288Q660 336 600 336H330Q300 336 300 306V74Q300 44 330 44Z', LIJN.mcp, 3)
      + pad('M322 306H592Q632 306 660 268L704 230H1020V244H722L684 280Q656 327 600 327H330Q316 327 314 320Z', '#008a58', 0)
      + pad('M322 74H592Q632 74 660 112L704 150H1020V230H704L660 268Q632 306 592 306H322Z', '#eafff5', 3);
    const KLEUR = ['#e5432f', '#1c7be0', '#ffffff', '#00a86b', '#ffc21a', '#8a4fe0'];
    const draden = pad('M704 151H1020V161H708ZM704 229H1020V219H708Z', '#c3d3cf', 1.6) + rij(6, i => {
      const y1 = 126 + i * 25.6, y2 = 166 + i * 9.6, d = `M528 ${y1}C620 ${y1} 640 ${y2} 716 ${y2}H1020`;
      return pad(d, 'none', 11) + pad(d, 'none', 7, KLEUR[i]);
    });
    const huls = pad('M80 90Q34 90 34 136V244Q34 290 80 290H356V90Z', '#aebfca', 3) + pad('M44 250Q50 280 82 281H354V272H88Q58 272 54 238Z', '#7f95a3', 0) + pad('M88 108Q54 108 54 142V238Q54 272 88 272H356V108Z', '#f4f9fb', 3) + pad('M60 128Q68 98 96 98H330', 'none', 5, '#e6eff4');
    const print = vak(288, 110, 256, 160, '#1c7be0', 3, 6)
      + rij(8, i => { const y = 128 + i * 17.6, m = 156 + i * 9.4; return pad(`M300 ${y}H352L382 ${m}H400`, 'none', 3.2, '#a9d3ff'); })
      + rij(6, i => { const y = 126 + i * 25.6, m = 160 + i * 12; return pad(`M462 ${m}H480L506 ${y}H526`, 'none', 3.2, '#a9d3ff'); })
      + rij(6, i => rond(528, 126 + i * 25.6, 7, '#ffd84a', 2.4)) + vak(402, 150, 62, 78, '#12313f', 3, 5) + rond(414, 163, 4, '#ffffff', 0) + pad('M418 180h30M418 192h30M418 204h20', 'none', 3, '#6fa3b8')
      + [[330, 256], [364, 256], [420, 122], [452, 122]].map(([x, y]) => vak(x, y - 6, 20, 11, '#ffd84a', 2, 2) + vak(x + 6, y - 6, 8, 11, '#ffffff', 0)).join('');
    const contact = vak(100, 116, 206, 148, '#33525e', 3, 10) + rij(8, i => vak(122, 122.5 + i * 17.6, 182, 11, '#ffc21a', 2, 4) + pad(`M130 ${126 + i * 17.6}h150`, 'none', 2.4, '#fff0b5'));
    svg.setAttribute('viewBox', `${smal ? 14 : 0} ${smal ? -14 : -12} ${B} ${smal ? 416 : 406}`);
    svg.innerHTML = g('mantel', mantel) + g('draad', draden) + g('huls', huls) + g('print', print) + g('contact', contact) +
      DELEN.map((d, i) => `<g data-id="${d.id}">${bordje({ x: d.x, y: d.y, n: i + 1, naam: smal ? '' : d.naam, naar: d.naar, maat, aan: d.id === deel })}</g>`).join('');
    const d = DELEN.find(x => x.id === deel);
    $('st-naam').textContent = d.naam; $('st-stekker').textContent = d.stekker; $('st-mcp').textContent = d.mcp;
    document.querySelectorAll('#st-knoppen button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === deel));
  }
  DELEN.forEach((d, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.id = d.id; b.innerHTML = `<b>${i + 1}</b>${d.naam}`;
    b.addEventListener('click', () => { deel = d.id; tekenStekker(); });
    $('st-knoppen').append(b);
  });
  $('stekker').addEventListener('click', e => { const g = e.target.closest('[data-id]'); if (g) { deel = g.dataset.id; tekenStekker(); } });

  $('zijlijn').addEventListener('click', () => { $('stekkervak').showModal(); tekenStekker(); });
  $('sluit').addEventListener('click', () => $('stekkervak').close());
  addEventListener('resize', () => { if ($('stekkervak').open) tekenStekker(); });
})();
