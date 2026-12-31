/* De concertzaal bovenaan. Rij 0 zit vooraan, jij zit op rij 4 (de vijfde). Het rekenwerk staat in model.js. */
(function () {
  'use strict';
  const { K, $, rustig, pad, streep, rond, vak, tekst, doek, tik, opnieuw, verf, schaduw, bol, vouw, ruit } = T, N = 8, JIJ = 4, svg = $('zaal');
  let staat = Array(N).fill(false), bezig = 0, gezien = false;
  const telt = () => staat.filter(Boolean).length;

  function teken() {
    const smal = svg.clientWidth < 620, H = smal ? 260 : 340, b = doek(svg, H), vloer = H - 44, podium = smal ? 74 : Math.min(230, b * 0.19), stap = (b - podium - (smal ? 22 : 60)) / N, s = Math.min(stap * 1.5, smal ? 62 : 118);
    const X = i => podium + (smal ? 6 : 30) + stap * (i + 0.5), kop = i => vloer - (staat[i] ? s * 1.42 : s * 0.98);
    const pb = podium, py = vloer - s * 0.5, plooi = Math.max(5, Math.round(pb / 13));
    let u = vak(0, 0, b, H, 'url(#v-wand)') + rond(pb + (b - pb) * 0.56, vloer - s * 0.35, Math.min((b - pb) * 0.42, H * 0.62), '#dcefc6') + rond(pb + (b - pb) * 0.56, vloer - s * 0.35, Math.min((b - pb) * 0.31, H * 0.46), '#c6e4a4');
    // het gordijn, in plooien
    for (let i = 0; i < plooi; i++) u += pad(`M${pb * i / plooi} 0H${pb * (i + 1) / plooi + 0.5}V${py + 2}H${pb * i / plooi}Z`, verf('r', '#8a4fa0'));
    u += pad(`M${pb * 0.5 - s * 0.16} 0h${s * 0.32}L${pb * 0.5 + s * 0.62} ${py + 4}h${-s * 1.24}Z`, '#ffe27a', 0, '', 'opacity=".82"');
    // de vloer: bovenkant en voorkant
    u += vak(0, vloer - 5, b, 9, '#f0cd9d') + vak(0, vloer + 3, b, H - vloer, 'url(#v-plank)');
    // het podium als blok, met de zanger erop
    u += pad(`M0 ${py}H${pb}l7 -5H0Z`, '#d9b6e4') + pad(`M${pb} ${py}l7 -5V${H - 4}L${pb} ${H}Z`, '#4d2460') + vak(0, py, pb, H - py, '#7b4a8c') + vak(0, py, pb, 5, '#a56fb8');
    const zx = pb * 0.5, zy = py; u += schaduw(zx + s * 0.08, zy + 1, s * 0.4, s * 0.07) + pad(`M${zx - s * 0.22} ${zy}C${zx - s * 0.1} ${zy - s * 0.2} ${zx - s * 0.2} ${zy - s * 0.4} ${zx - s * 0.14} ${zy - s * 0.6}Q${zx} ${zy - s * 0.7} ${zx + s * 0.14} ${zy - s * 0.6}C${zx + s * 0.2} ${zy - s * 0.4} ${zx + s * 0.1} ${zy - s * 0.2} ${zx + s * 0.22} ${zy}Z`, verf('r', '#4f9a2c')) + bol(zx, zy - s * 0.8, s * 0.17, '#4f9a2c') + streep(zx + s * 0.1, zy - s * 0.5, zx + s * 0.34, zy - s * 0.7, s * 0.09, '#3f7d23') + bol(zx + s * 0.38, zy - s * 0.76, s * 0.08, '#5a4a63');
    // jouw blik
    const z = M.zicht(staat, JIJ), ex = X(JIJ) - s * 0.12, ey = kop(JIJ) + s * 0.15, doel = [zx + s * 0.2, zy - s * 0.8];
    const wie = z ? -1 : staat.slice(0, JIJ).lastIndexOf(true), tot = z ? doel : [X(wie) + s * 0.2, kop(wie) + s * 0.2];
    // de mensen
    staat.forEach((st, i) => {
      const x = X(i), y = vloer, k = kop(i), kl = st ? K.rood : K.blauw, jij = i === JIJ, zz = M.zicht(staat, i);
      let g = schaduw(x, y + 1, s * 0.46, s * 0.07) + vak(x + s * 0.1, y - s * 0.72, s * 0.12, s * 0.72, verf('r', '#d39a5e'), 3) + vak(x - s * 0.26, y - s * 0.36, s * 0.46, s * 0.1, verf('g', '#d39a5e'), 3);
      g += st ? vouw([x, k + s * 0.24], [x - s * 0.28, y - s * 0.02], [x + s * 0.07, y + s * 0.03], [x + s * 0.27, y - s * 0.02], kl) + ruit(x, k + s * 0.17, s * 0.175, jij ? K.geel : kl)
        : vak(x - s * 0.37, y - s * 0.4, s * 0.15, s * 0.4, verf('r', kl), s * 0.05) + pad(`M${x - s * 0.35} ${y - s * 0.32}Q${x - s * 0.36} ${y - s * 0.44} ${x - s * 0.24} ${y - s * 0.44}V${k + s * 0.52}A${s * 0.21} ${s * 0.21} 0 0 1 ${x + s * 0.18} ${k + s * 0.52}V${y - s * 0.32}Z`, verf('r', kl)) + bol(x, k + s * 0.17, s * 0.165, jij ? K.geel : kl);
      // onder de vloer: ziet deze persoon iets?
      const oy = vloer + 21, r = smal ? 6.5 : 8; g += pad(`M${x - r * 1.7} ${oy}Q${x} ${oy - r * 1.8} ${x + r * 1.7} ${oy}Q${x} ${oy + r * 1.8} ${x - r * 1.7} ${oy}Z`, zz ? K.wit : '#b98a5a', 2) + (zz ? rond(x, oy, r * 0.55, K.inkt) : streep(x - r * 1.5, oy + r, x + r * 1.5, oy - r, 2.5));
      u += `<g class="tik" tabindex="0" role="button" data-rij="${i}" aria-pressed="${st}" aria-label="${jij ? 'Jij' : 'Persoon'} op rij ${i + 1}, ${st ? 'staat' : 'zit'}, ${zz ? 'ziet het podium' : 'ziet niets'}">${vak(x - stap / 2, 30, stap, H - 32, 'transparent')}${g}${jij ? tekst(x, Math.max(20, k - 14), 'jij', { vet: 600, maat: smal ? 16 : 18 }) : ''}</g>`;
    });
    u += streep(ex, ey, tot[0], tot[1], 3, z ? K.inkt : K.rood, `stroke-dasharray="${z ? '2 7' : ''}" pointer-events="none"`) + (z ? '' : streep(tot[0] - 7, tot[1] - 7, tot[0] + 7, tot[1] + 7, 4, K.rood) + streep(tot[0] + 7, tot[1] - 7, tot[0] - 7, tot[1] + 7, 4, K.rood));
    svg.innerHTML = u; vertel();
  }

  function vertel() {
    const n = telt(), z = M.zicht(staat, JIJ), ik = staat[JIJ], voor = staat.slice(0, JIJ).some(Boolean), blind = staat.filter((s, i) => !M.zicht(staat, i)).length; let t;
    const ruststaat = staat.every((s, i) => i === JIJ || M.zicht(staat, i));
    if (!n) t = gezien ? 'Iedereen zit weer. Je ziet precies zoveel als toen de mensen stonden, en niemand heeft zere benen.' : 'Iedereen zit en iedereen ziet het podium. Tik op iemand vooraan om die te laten opstaan.';
    else if (ik && voor) { if (ruststaat) gezien = true; t = ruststaat ? 'Alle mensen achter de eerste staander staan nu ook. Niemand ziet meer dan toen iedereen zat, en jullie benen worden moe. Wat gebeurt er als jij weer gaat zitten?' : 'Je staat en je ziet het podium weer, maar niet beter dan toen iedereen zat. Wie nog achter een staande persoon zit, ziet niets.'; }
    else if (ik) t = blind ? 'Jij staat, bijvoorbeeld omdat je wilt dansen. Wie voor je zit, heeft daar geen last van en blijft zitten. Wie achter je zit, ziet nu niets meer. Druk op ‘Laat iedereen kiezen’ om te zien wat zij doen.' : 'De mensen achter je staan nu ook, omdat ze anders alleen jouw rug zien. De mensen voor je hebben nergens last van en blijven zitten. Laat ook eens iemand vooraan opstaan. Dan heeft bijna de hele zaal er last van.';
    else if (voor) t = gezien && ruststaat ? 'Jij zit weer, en je ziet alleen ruggen. De rest blijft staan. In je eentje stoppen helpt niet.' : 'Er staat iemand voor je. Zolang jij zit, zie je niets meer. Sta je ook op, dan zie je het podium weer, maar wie achter jou zit niet.';
    else t = blind ? 'Voor jou verandert er niets, want er staat niemand voor je. Wie achter een staande persoon zit, ziet niets meer.' : 'Voor jou verandert er niets, want er staat niemand voor je. Iedereen ziet nu het podium, ook wie achteraan staat.';
    $('zaal-tekst').textContent = t; $('zaal-op').textContent = ik ? 'Ga zitten' : 'Sta op'; $('zaal-loop').disabled = !blind;
  }
  const stop = () => clearTimeout(bezig), wissel = i => { stop(); staat[i] = !staat[i]; teken(); };
  /* steeds staat de voorste op die niets ziet; wie wel iets ziet, heeft geen reden om op te staan */
  function loop() { stop(); const j = staat.findIndex((s, i) => !s && M.zouStaan(staat, i)); if (j < 0) return; staat[j] = true; teken(); if (staat.some((s, i) => !s && M.zouStaan(staat, i))) { if (rustig) loop(); else bezig = setTimeout(loop, 380); } }
  tik(svg, 'rij', i => wissel(+i));
  $('zaal-op').addEventListener('click', () => wissel(JIJ)); $('zaal-loop').addEventListener('click', loop);
  $('zaal-zit').addEventListener('click', () => { stop(); if (telt() > 3) gezien = true; staat.fill(false); teken(); });
  opnieuw(teken);
})();
