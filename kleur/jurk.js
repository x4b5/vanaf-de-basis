/* De jurk bovenaan: twee keer precies dezelfde twee kleuren, in twee soorten licht. Een eigen tekening, niet de foto uit 2015. */
(function () {
  'use strict';
  const { vak, pad, rond, tekst, lijn, zet, $, nl, reeks } = T;
  const STOF = '#8a9bc6', KANT = '#735f3f';
  // paspop met jurk, in een vak van 200 bij 380
  function jurk(stof, kant, hout, been) {
    const vorm = 'M62 52C70 62 84 68 100 68S130 62 138 52L160 62C156 92 148 112 146 138C144 160 156 190 160 224L164 306C142 316 58 316 36 306L40 224C44 190 56 160 54 138C52 112 44 92 40 62Z', id = 'j' + stof.slice(1) + hout.slice(1);
    const band = (y, h) => `<path d="M20 ${y}C60 ${y + 12} 140 ${y + 12} 180 ${y}V${y + h}C140 ${y + h + 12} 60 ${y + h + 12} 20 ${y + h}Z" fill="${kant}"/>` + reeks(16, i => `<circle cx="${28 + i * 10}" cy="${y + h + 9 - Math.abs(i - 7.5) * 1.1}" r="5" fill="${kant}"/>`).join('');
    return `<clipPath id="${id}"><path d="${vorm}"/></clipPath>` + pad('M100 312V366M66 372C80 362 120 362 134 372', 'none', `stroke="${been}" stroke-width="7" stroke-linecap="round"`) +
      pad('M88 18H112V50C124 56 140 56 150 62L100 76L50 62C60 56 76 56 88 50Z', hout) + rond(100, 15, 12, hout) + pad(vorm, stof) +
      `<g clip-path="url(#${id})">` + band(82, 9) + band(122, 12) + band(170, 13) + band(218, 14) + band(266, 15) + '</g>' +
      pad('M62 52C70 62 84 68 100 68S130 62 138 52L160 62C158 78 155 90 152 100C128 84 108 82 100 74C92 82 72 84 48 100C45 90 42 78 40 62Z', stof) + pad('M100 72C94 84 74 86 49 102M100 72C106 84 126 86 151 102M62 52C70 62 84 68 100 68S130 62 138 52', 'none', `stroke="${kant}" stroke-width="6" stroke-linecap="round"`);
  }
  window.Jurk = { teken: jurk, STOF, KANT };

  let los = false, hoofd;
  hoofd = zet('jurkplaat', b => {
    const smal = b < 620, h = smal ? 330 : 440, m = b / 2, s = Math.min((m - 16) / 200, (h - 24) / 384), x1 = m / 2 - 100 * s, x2 = m + m / 2 - 100 * s, y = h - 380 * s - 6;
    let t = '';
    if (!los) {
      // links: volle zon door het raam, rechts: schaduw met de zon ver weg
      t += vak(0, 0, m, h, '#ffe28a') + vak(0, h * 0.8, m, h * 0.2, '#f2b544') + pad(`M0 0H${m * 0.42}L${m} ${h * 0.8}H${m * 0.34}Z`, '#fff3bd') + rond(m * 0.13, h * 0.14, m * 0.09, '#ffffff');
      t += vak(m, 0, m, h, '#1f2a52') + vak(m, h * 0.8, m, h * 0.2, '#161e40') + vak(b - m * 0.25, h * 0.07, m * 0.19, h * 0.34, '#55679f') + pad(`M${b - m * 0.155} ${h * 0.07}V${h * 0.41}M${b - m * 0.25} ${h * 0.24}h${m * 0.19}`, 'none', 'stroke="#1f2a52" stroke-width="4"');
      t += `<g transform="translate(${x1} ${y}) scale(${s})">${jurk(STOF, KANT, '#f6c766', '#b97a1c')}</g><g transform="translate(${x2} ${y}) scale(${s})">${jurk(STOF, KANT, '#33406e', '#0e1430')}</g>`;
      t = `<clipPath id="jk"><rect width="${b}" height="${h}" rx="14"/></clipPath><g clip-path="url(#jk)">${t}</g>`;
    } else {
      t += `<g transform="translate(${x1} ${y}) scale(${s})">${jurk(STOF, KANT, '#d0d0d0', '#a8a8a8')}</g><g transform="translate(${x2} ${y}) scale(${s})">${jurk(STOF, KANT, '#d0d0d0', '#a8a8a8')}</g>`;
      const strook = (rand, y0, d, k) => vak(x1 + (100 + rand) * s, y + y0 * s, x2 - x1 - 2 * rand * s, d * s, k); t += strook(42, 148, 18, STOF) + strook(54, 220, 14, KANT);
    }
    return { h, s: t };
  });
  $('los').addEventListener('click', e => {
    los = !los; e.currentTarget.setAttribute('aria-pressed', los); e.currentTarget.textContent = los ? 'Zet het licht terug' : 'Haal het licht weg'; hoofd();
    $('jurk-tekst').textContent = los ? 'De twee jurken hebben exact dezelfde blauwgrijze en bruine verf. De stroken lopen ononderbroken door van de ene naar de andere.' : 'Zelfde verf, ander licht eromheen. De linker lijkt voor de meesten donkerder en blauwer, de rechter lichter, richting wit met goud.';
  });

  // wat zag jij in 2015?
  const ANTW = [['blauw', 'Blauw met zwart', 57, '#3d53b5'], ['wit', 'Wit met goud', 30, '#d9a441'], ['bruin', 'Blauw met bruin', 11, '#7d5a44'], ['anders', 'Iets anders', 2, '#8d8d8d']]; let mijn = '';
  const staven = zet('enquete', b => {
    let y = 18, s = ''; const x = b < 480 ? 132 : 170, br = b - x - 78;
    ANTW.forEach(([id, naam, p, k]) => { s += tekst(x - 12, y + 20, naam, { anker: 'end', vet: id === mijn }) + vak(x, y, br * p / 57, 28, k, 4) + tekst(x + br * p / 57 + 10, y + 20, p + '%' + (id === mijn ? ' jij' : ''), { vet: 1 }); y += 40; });
    return { h: y + 6, s };
  });
  document.querySelectorAll('[data-zag]').forEach(k => k.addEventListener('click', () => {
    mijn = k.dataset.zag; document.querySelectorAll('[data-zag]').forEach(a => a.setAttribute('aria-pressed', a === k)); staven(); const a = ANTW.find(r => r[0] === mijn);
    Uitslag.jurk = a[1].toLowerCase(); dispatchEvent(new Event('uitslag'));
    $('zag-tekst').textContent = `Met jou zagen ${a[2]} van elke 100 ondervraagden het zo.` + (mijn === 'blauw' ? ' De winkel gaf jullie gelijk: de echte jurk is blauw met zwart kant.' : ' De echte jurk is blauw met zwart kant, maar op de foto staan andere kleuren dan in de winkel.');
  }));
})();
