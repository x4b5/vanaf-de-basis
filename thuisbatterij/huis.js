/* Tekent het opengewerkte huis bovenaan: zon, dak, kamers, batterij in de schuur en de stroom die ertussen loopt. */
(function () {
  'use strict';
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgb = k => `rgb(${k.join(',')})`;
  const NACHT = [[13, 27, 52], [35, 52, 86]], DAG = [[116, 196, 232], [205, 236, 240]], GRIJS = [[150, 170, 180], [205, 214, 216]], SCHEMER = [[72, 84, 140], [246, 170, 120]];

  function lucht(uur, op, onder, grijs) {
    const t = uur + 0.5, dag = grijs ? GRIJS : DAG;
    const d = Math.min(t - op, onder - t); // uren sinds zonsopkomst of tot zonsondergang; negatief is nacht
    if (d <= -1.5) return NACHT;
    if (d <= 0) return [0, 1].map(i => mix(SCHEMER[i], NACHT[i], -d / 1.5));
    if (d < 1.5) return [0, 1].map(i => mix(SCHEMER[i], dag[i], d / 1.5));
    return dag;
  }

  const stroom = (d, klasse, kracht, terug) => kracht < 0.03 ? '' :
    `<path class="baan" d="${d}"/><path class="stroom ${klasse}${terug ? ' terug' : ''}" d="${d}" style="stroke-width:${(4 + Math.min(kracht, 3) * 3).toFixed(1)}"/>`;

  /* q: het uur uit het model; schaal: hoeveel schermpixels één tekeneenheid is, zodat letters overal leesbaar blijven */
  window.tekenHuis = function (svg, { q, uur, grootte, op, onder, grijs, schaal }) {
    const [boven, laag] = lucht(uur, op, onder, grijs);
    const t = (uur + 0.5 - op) / (onder - op), isDag = t > 0 && t < 1, donker = !isDag;
    const zx = 60 + t * 640, zy = 170 - Math.sin(Math.PI * t) * 125;
    const fs = Math.max(15, 14 / schaal), deel = grootte ? q.vol / grootte : 0;
    const licht = donker || t > 0.93 || t < 0.07 ? '#ffe39a' : '#f6efe2';
    const kw = x => x.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const label = (x, y, tekst, anker = 'middle') => {
      const b = tekst.length * fs * 0.56 + fs, x0 = anker === 'middle' ? x - b / 2 : anker === 'start' ? x : x - b;
      return `<g class="label"><rect x="${x0}" y="${y - fs * 1.05}" width="${b}" height="${fs * 1.6}" rx="${fs * 0.4}"/><text x="${x0 + b / 2}" y="${y + fs * 0.1}" text-anchor="middle" style="font-size:${fs}px">${tekst}</text></g>`;
    };
    const sterren = donker ? [[90, 50], [150, 95], [230, 38], [500, 60], [560, 28], [680, 80], [720, 40], [300, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff" opacity=".8"/>`).join('') : '';
    svg.innerHTML = `
      <defs><linearGradient id="lucht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rgb(boven)}"/><stop offset="1" stop-color="${rgb(laag)}"/></linearGradient>
      <clipPath id="rand"><rect width="760" height="440" rx="14"/></clipPath></defs>
      <g clip-path="url(#rand)">
      <rect width="760" height="440" fill="url(#lucht)"/>${sterren}
      ${isDag ? `<circle cx="${zx}" cy="${zy}" r="${grijs ? 24 : 58}" fill="#ffd34d" opacity="${grijs ? 0.45 : 0.25}"/><circle cx="${zx}" cy="${zy}" r="30" fill="${grijs ? '#f0e6c0' : '#ffd34d'}"/>` : ''}
      ${grijs ? [[130, 80], [330, 50], [560, 85]].map(([x, y]) => `<g fill="${donker ? '#46566e' : '#eef1f1'}"><circle cx="${x}" cy="${y}" r="26"/><circle cx="${x + 32}" cy="${y - 12}" r="32"/><circle cx="${x + 66}" cy="${y}" r="24"/><rect x="${x}" y="${y}" width="68" height="25" rx="10"/></g>`).join('') : ''}
      <path d="M0 372H760V440H0Z" fill="#6d5a48"/><path d="M0 366H760V380H0Z" fill="${donker ? '#2f5a45' : '#5fa06a'}"/>

      <path d="M66 366V168M36 192H96M44 216H88" stroke="#3b2f28" stroke-width="7" fill="none"/>
      <path d="M96 192C130 236 160 250 190 252" stroke="#3b2f28" stroke-width="2.5" fill="none"/>

      <path d="M190 212H560V372H190Z" fill="${licht}"/>
      <path d="M176 220 375 76 574 220Z" fill="${donker ? '#d9b98a' : '#ead9bd'}"/>
      <path d="M190 290H560M375 212V372M190 212H560" stroke="#8a6f57" stroke-width="7"/>
      <path d="M190 208V372H560V208" fill="none" stroke="#5a4334" stroke-width="12"/>
      <path d="M160 226 375 70 590 226" fill="none" stroke="#8b3f2c" stroke-width="16" stroke-linejoin="round"/>
      <g transform="translate(176 196) rotate(-36)">${[0, 1, 2, 3].map(i => `<rect x="${i * 53}" y="-14" width="50" height="14" rx="2" fill="#12305c" stroke="#a9c4e8" stroke-width="2"/><path d="M${i * 53 + 17} -14v14M${i * 53 + 33} -14v14" stroke="#a9c4e8" stroke-width="1.5"/>`).join('')}</g>

      <rect x="349" y="140" width="52" height="40" rx="5" fill="#fff" stroke="#5a4334" stroke-width="3"/><path d="M357 160q9-14 18 0t18 0" fill="none" stroke="#0f8a80" stroke-width="3.5"/>
      <g fill="#8aa6c9"><rect x="222" y="262" width="104" height="18" rx="4"/><rect x="222" y="246" width="30" height="18" rx="6" fill="#fff"/><path d="M222 244V286M326 262V286" stroke="#5a4334" stroke-width="5"/></g>
      <rect x="428" y="238" width="44" height="48" rx="4" fill="#fff" stroke="#8a9aa0" stroke-width="3"/><circle cx="450" cy="265" r="13" fill="#cfe4ea" stroke="#8a9aa0" stroke-width="3"/>
      <g fill="#c96f4a"><rect x="232" y="338" width="88" height="28" rx="6"/><rect x="232" y="318" width="88" height="24" rx="8"/></g>
      <rect x="506" y="304" width="36" height="64" rx="4" fill="#e8eef0" stroke="#8a9aa0" stroke-width="3"/><path d="M506 326h36M513 312v8M513 334v12" stroke="#8a9aa0" stroke-width="3"/>
      <rect x="430" y="332" width="66" height="36" fill="#fff" stroke="#8a9aa0" stroke-width="3"/><path d="M440 328h16M470 328h16" stroke="#333" stroke-width="5"/>
      ${[[275, 212], [470, 212], [275, 294], [470, 294]].map(([x, y]) => `<path d="M${x} ${y}v14" stroke="#5a4334" stroke-width="3"/><circle cx="${x}" cy="${y + 20}" r="8" fill="${licht === '#ffe39a' ? '#ffc21f' : '#fff'}" stroke="#5a4334" stroke-width="2"/>`).join('')}

      <path d="M590 262 652 236 730 262V372H590Z" fill="${donker ? '#c9a87a' : '#e5d3b3'}" stroke="#5a4334" stroke-width="8" stroke-linejoin="round"/>
      <path d="M580 264 655 232 740 264" fill="none" stroke="#8b3f2c" stroke-width="12" stroke-linejoin="round"/>
      ${grootte ? `<rect x="630" y="280" width="56" height="82" rx="8" fill="#fff" stroke="#06302f" stroke-width="5"/><rect x="636" y="${286 + 70 * (1 - deel)}" width="44" height="${70 * deel}" rx="3" fill="#0f8a80"/><path d="M636 309h44M636 333h44" stroke="#fff" stroke-width="2.5"/>` : ''}

      <rect x="357" y="316" width="36" height="46" rx="4" fill="#fff" stroke="#5a4334" stroke-width="3"/><circle cx="375" cy="333" r="8" fill="none" stroke="#0f8a80" stroke-width="3"/>
      ${stroom('M284 132 V160 H375 V400', 'geel', q.zon)}
      ${stroom('M375 400 H415 V212 H470', 'donker', q.gebruik)}
      ${stroom('M375 400 H658 V362', 'groen', q.erin)}
      ${stroom('M658 362 V400 H375', 'groen', q.eruit)}
      ${stroom('M66 192 V400 H375', 'rood', q.vanNet)}
      ${stroom('M375 400 H66 V192', 'geel', q.naarNet)}
      ${label(375, 50, `dak ${kw(q.zon)}`)}
      ${label(375, 440 - fs * 0.8, `huis ${kw(q.gebruik)}`)}
      ${label(10, 150, q.naarNet >= 0.05 ? `net krijgt ${kw(q.naarNet)}` : `net geeft ${kw(q.vanNet)}`, 'start')}
      ${label(750, 216, grootte ? `${kw(q.vol)} van ${grootte}` : 'geen batterij', 'end')}
      </g>`;
  };
})();
