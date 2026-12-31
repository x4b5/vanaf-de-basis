/* Eén stukje huid: pigmentzakjes die door spieren worden opengetrokken, en de proef met strepen die een octopus niet ziet. */
(function () {
  'use strict';
  const { $, K, vak, rond, ei, pad, woord, ruis, maat, op, bij, w, f1, reeks, nl } = window.Teken, M = window.Model;
  const SOORT = [['geel', '#f2b632'], ['rood', '#d1462f'], ['bruin', '#4b2420']];
  let onder = 'wit';

  function huid() {
    const t = ['z-geel', 'z-rood', 'z-bruin'].map(w); t.forEach((v, i) => { $('o-' + ['z-geel', 'z-rood', 'z-bruin'][i]).textContent = v + '%'; });
    const W = maat($('z-svg'), b => b < 560 ? 420 : 340); if (!W) return; const smal = W < 560, H = smal ? 420 : 340;
    // links (of boven): een zakje van dichtbij, met zijn spieren
    const cx = smal ? W / 2 : W * .24, cy = smal ? 92 : 170, R = smal ? 74 : Math.min(128, W * .2), q = t[1] / 100, r = R * (.13 + .55 * q);
    let s = vak(0, 0, W, H, '#fff4ec', 0);
    for (let i = 0; i < 16; i++) { const h = i / 16 * 6.283 + .1, a = [cx + Math.cos(h) * r * .92, cy + Math.sin(h) * r * .92], b = [cx + Math.cos(h) * R, cy + Math.sin(h) * R]; s += pad(`M${a.map(f1).join(' ')}L${b.map(f1).join(' ')}`, 'none', 3 + 7 * q, '#e59a86') + pad(`M${f1(cx + Math.cos(h) * R * .96)} ${f1(cy + Math.sin(h) * R * .96)}L${f1(cx + Math.cos(h) * (R + 12))} ${f1(cy + Math.sin(h) * (R + 12))}`, 'none', 3, q > .02 ? K.zenuw : K.zenuwLicht); }
    const punt = i => { const h = i / 32 * 6.283 + .1, k = r * (i % 2 ? .9 : 1.04 + .06 * q); return `${f1(cx + Math.cos(h) * k)} ${f1(cy + Math.sin(h) * k)}`; };
    s += pad('M' + Array.from({ length: 32 }, (_, i) => punt(i)).join('L') + 'Z', q < .3 ? '#8d2517' : '#d1462f', 2, K.inkt);
    // rechts: een veld met zakjes in drie kleuren
    const vx = smal ? 0 : W * .48, vy = smal ? 190 : 0, vb = W - vx, vh = H - vy, d = 27, wit = onder === 'wit' ? '#fbf6ea' : '#7c6a72';
    s += vak(vx, vy, vb, vh, wit); let i = 0; const lagen = ['', '', ''];
    for (let y = vy - 4; y < H + d; y += d * .8) for (let x = vx - 4; x < W + d; x += d) {
      const px = x + (ruis(i) - .5) * 12 + (Math.round(y / d / .8) % 2) * d / 2, py = y + (ruis(i + 400) - .5) * 10, so = Math.floor(ruis(i + 1700) * 3); i++; const rr = 2.2 + 17.5 * Math.sqrt(t[so] / 100) * (.85 + .3 * ruis(i + 80)); lagen[so] += rond(px, py, rr, t[so] < 12 ? (so === 0 ? '#c98a12' : so === 1 ? '#8d2517' : '#2c1212') : SOORT[so][1], so < 2 && t[so] > 12 ? 'opacity=".86"' : '');
    }
    s += `<clipPath id="zveld"><rect x="${f1(vx)}" y="${vy}" width="${f1(vb)}" height="${vh}"/></clipPath><g clip-path="url(#zveld)">${lagen.join('')}</g>`;
    s += smal ? '' : woord(18, H - 16, 'één zakje', 15) + `<rect x="${f1(vx + 12)}" y="${H - 38}" width="118" height="28" rx="14" fill="#fff"/>` + woord(vx + 24, H - 19, 'een stukje huid', 15);
    $('z-svg').innerHTML = s;
    const som = t[0] + t[1] + t[2];
    $('z-tekst').textContent = som < 25 ? (onder === 'wit' ? 'De spieren zijn slap of bijna slap. De zakjes krimpen tot stipjes en de witte laag eronder kaatst al het licht terug: de octopus is bleek.' : 'De zakjes zijn stipjes. Zonder witte laag kaatst de huid weinig licht terug en blijft ze grauw. Wit ontstaat dus niet door pigment, maar door wat eronder ligt.')
      : t[2] > 65 ? 'Het bruin staat wijd open en dekt bijna alles af. Zo wordt een octopus donker.'
        : t[1] > 55 && t[1] > t[0] ? 'Rood overheerst. Elke spier trekt aan zijn kant van het zakje tot het een platte schijf is.'
          : t[0] > 55 && t[0] > t[1] ? 'Geel overheerst. Met wat bruin erbij kom je bij zand uit.' : 'Een mengsel. Van een afstand smelten de stippen samen tot één kleur, net als de punten van een beeldscherm.';
  }
  op(['z-geel', 'z-rood', 'z-bruin'], huid);
  $('z-wit').addEventListener('click', () => { onder = onder === 'wit' ? 'geen' : 'wit'; $('z-wit').setAttribute('aria-pressed', onder === 'wit'); $('z-wit').textContent = onder === 'wit' ? 'Witte laag aan' : 'Witte laag uit'; huid(); });

  // twee kleuren strepen, voor ons oog en door een oog met één pigment
  const BLAUW = [44, 84, 158];
  function strepen() {
    const g = w('s-groen'), groen = [Math.round(g * .5), g, Math.round(g * .16)], W = maat($('s-svg'), 300); $('o-s-groen').textContent = g; if (!W) return;
    const a = M.grijs(BLAUW), b = M.grijs(groen), c = v => `rgb(${v.join(',')})`, n = 8, sb = W / n, naast = Math.abs(a[0] - b[0]);
    $('s-svg').innerHTML = [[0, BLAUW, groen, 'Wat jij ziet'], [152, a, b, 'Wat een octopus ziet']].map(([y, p, q, t]) => reeks(n, i => vak(i * sb, y, sb + .6, 148, c(i % 2 ? q : p))) + vak(10, y + 10, t.length * 8.4 + 14, 30, '#fff', 15) + woord(21, y + 30, t, 15.5, 'class="vet"')).join('');
    $('s-tekst').textContent = naast < 5 ? 'Weg. Voor een oog met één soort lichtcel zijn deze strepen nu één grijs vlak, terwijl jij nog steeds blauw en groen ziet. Dit is hoe je kleurenblindheid bewijst zonder dat het dier iets hoeft te zeggen.' : b[0] < a[0] ? 'De octopus ziet strepen, want het groen is voor hem donkerder dan het blauw. Maak het groen lichter.' : 'Nu is het groen voor hem juist lichter dan het blauw, dus ziet hij weer strepen. Maak het groen iets donkerder.';
  }
  op(['s-groen'], strepen);
})();
