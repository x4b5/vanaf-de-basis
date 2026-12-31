/* De concertzaal bovenaan. Rij 0 zit vooraan, jij zit op rij 4 (de vijfde). Het rekenwerk staat in model.js. */
(function () {
  'use strict';
  const { K, $, rustig, pad, streep, rond, vak, tekst, doek, tik, opnieuw } = T, N = 8, JIJ = 4, svg = $('zaal');
  let staat = Array(N).fill(false), bezig = 0, gezien = false;
  const telt = () => staat.filter(Boolean).length;

  function teken() {
    const smal = svg.clientWidth < 620, H = smal ? 260 : 340, b = doek(svg, H), vloer = H - 44, podium = smal ? 74 : Math.min(230, b * 0.19), stap = (b - podium - (smal ? 22 : 60)) / N, s = Math.min(stap * 1.5, smal ? 62 : 118);
    const X = i => podium + (smal ? 6 : 30) + stap * (i + 0.5), kop = i => vloer - (staat[i] ? s * 1.42 : s * 0.98);
    let u = vak(0, 0, b, H, '#eef7e4') + vak(0, vloer, b, H - vloer, '#cbb8d2');
    // podium met zanger
    u += vak(0, vloer - s * 0.5, podium, s * 0.5 + 44, '#7b4a8c') + pad(`M${podium * 0.5 - s * 0.7} 0h${s * 1.4}L${podium * 0.5 + s * 0.95} ${vloer - s * 0.5}h${-s * 1.9}Z`, '#fff3b8');
    const zx = podium * 0.5, zy = vloer - s * 0.5; u += pad(`M${zx - s * 0.2} ${zy}L${zx - s * 0.16} ${zy - s * 0.62}h${s * 0.32}L${zx + s * 0.2} ${zy}Z`, '#7b4a8c') + rond(zx, zy - s * 0.8, s * 0.17, '#7b4a8c') + streep(zx + s * 0.12, zy - s * 0.5, zx + s * 0.36, zy - s * 0.72, s * 0.09, '#7b4a8c') + rond(zx + s * 0.38, zy - s * 0.76, s * 0.07, K.inkt);
    // jouw blik
    const z = M.zicht(staat, JIJ), ex = X(JIJ) - s * 0.12, ey = kop(JIJ) + s * 0.15, doel = [zx + s * 0.2, zy - s * 0.8];
    const wie = z ? -1 : staat.slice(0, JIJ).lastIndexOf(true), tot = z ? doel : [X(wie) + s * 0.2, kop(wie) + s * 0.2];
    // de mensen
    staat.forEach((st, i) => {
      const x = X(i), y = vloer, k = kop(i), kl = st ? K.rood : K.blauw, jij = i === JIJ, l = jij ? 3 : 0, zz = M.zicht(staat, i);
      let g = vak(x + s * 0.1, y - s * 0.72, s * 0.12, s * 0.72, '#b79fc0', 3) + vak(x - s * 0.26, y - s * 0.36, s * 0.46, s * 0.1, '#b79fc0', 3);
      g += st ? pad(`M${x} ${k + s * 0.26}L${x + s * 0.27} ${y}H${x - s * 0.27}Z`, kl, l) : pad(`M${x - s * 0.24} ${y - s * 0.34}V${k + s * 0.52}A${s * 0.21} ${s * 0.21} 0 0 1 ${x + s * 0.18} ${k + s * 0.52}V${y - s * 0.34}ZM${x - s * 0.24} ${y - s * 0.38}H${x - s * 0.36}V${y}H${x - s * 0.24}Z`, kl, l);
      g += rond(x, k + s * 0.17, s * 0.16, jij ? K.geel : kl, l);
      // onder de vloer: ziet deze persoon iets?
      const oy = vloer + 21, r = smal ? 6.5 : 8; g += pad(`M${x - r * 1.7} ${oy}Q${x} ${oy - r * 1.8} ${x + r * 1.7} ${oy}Q${x} ${oy + r * 1.8} ${x - r * 1.7} ${oy}Z`, zz ? K.wit : '#a994b2', 2) + (zz ? rond(x, oy, r * 0.55, K.inkt) : streep(x - r * 1.5, oy + r, x + r * 1.5, oy - r, 2.5));
      u += `<g class="tik" tabindex="0" role="button" data-rij="${i}" aria-pressed="${st}" aria-label="${jij ? 'Jij' : 'Persoon'} op rij ${i + 1}, ${st ? 'staat' : 'zit'}, ${zz ? 'ziet het podium' : 'ziet niets'}">${vak(x - stap / 2, 30, stap, H - 32, 'transparent')}${g}${jij ? tekst(x, Math.max(20, k - 14), 'jij', { vet: 600, maat: smal ? 16 : 18 }) : ''}</g>`;
    });
    u += streep(ex, ey, tot[0], tot[1], 3, z ? K.inkt : K.rood, `stroke-dasharray="${z ? '2 7' : ''}" pointer-events="none"`) + (z ? '' : streep(tot[0] - 7, tot[1] - 7, tot[0] + 7, tot[1] + 7, 4, K.rood) + streep(tot[0] + 7, tot[1] - 7, tot[0] - 7, tot[1] + 7, 4, K.rood));
    svg.innerHTML = u; vertel();
  }

  function vertel() {
    const n = telt(), z = M.zicht(staat, JIJ), ik = staat[JIJ]; let t;
    if (!n) t = gezien ? 'Iedereen zit weer. Je ziet precies zoveel als toen iedereen stond, en niemand heeft zere benen.' : 'Iedereen zit en iedereen ziet het podium. Tik op iemand om die te laten opstaan, of begin met jezelf.';
    else if (staat.every((s, i) => s || !i || i === JIJ)) { gezien = true; t = ik ? 'Bijna de hele zaal staat. Jij ziet niet meer dan toen iedereen zat, en je benen worden moe. Wat gebeurt er als jij weer gaat zitten?' : 'Jij zit weer, en je ziet alleen ruggen. De rest blijft staan. In je eentje stoppen helpt niet.'; }
    else if (ik) t = z === 2 ? 'Jij ziet nu meer dan daarnet. Wie achter jou blijft zitten, ziet alleen ruggen. Daarom staan zij straks ook op.' : 'Je staat en je ziet het podium weer, maar niet beter dan toen iedereen zat.';
    else t = z ? 'Voor jou verandert er nog niets. Wie achter een staande persoon zit, ziet niets meer.' : 'Er staat iemand voor je. Zolang jij zit, zie je niets meer. Sta je ook op, dan zie je het podium weer, maar wie achter jou zit niet.';
    $('zaal-tekst').textContent = t; $('zaal-op').textContent = ik ? 'Ga zitten' : 'Sta op'; $('zaal-loop').disabled = !n || n >= N - 1;
  }
  const stop = () => clearTimeout(bezig), wissel = i => { stop(); staat[i] = !staat[i]; teken(); };
  /* steeds staat de voorste die er nu beter van wordt op; vooraan is er niets te winnen */
  function loop() { stop(); const i = staat.findIndex((s, i) => i && !s && !M.zicht(staat, i)), j = i > 0 ? i : staat.findLastIndex((s, i) => i && !s); if (j < 0) return; staat[j] = true; teken(); if (staat.slice(1).some(s => !s)) { if (rustig) loop(); else bezig = setTimeout(loop, 380); } }
  tik(svg, 'rij', i => wissel(+i));
  $('zaal-op').addEventListener('click', () => wissel(JIJ)); $('zaal-loop').addEventListener('click', loop);
  $('zaal-zit').addEventListener('click', () => { stop(); if (telt() > 3) gezien = true; staat.fill(false); teken(); });
  opnieuw(teken);
})();
