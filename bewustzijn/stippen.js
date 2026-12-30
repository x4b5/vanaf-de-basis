/* De drie gele stippen (blindheid door beweging) en de blinde vlek. */
(function () {
  'use strict';
  const { $, INK, VOL, BLEEK, svg, lijn, stip, opnieuw } = window.Teken;
  const doek = $('stippen'), c = doek.getContext('2d'), start = $('stip-start'), weg = $('weg'), tekst = $('stip-tekst');
  const DUUR = 40000; let hoek = 0, loopt = false, begin = 0, vorig = 0, in0 = 0, totaal = 0, keren = 0;
  function teken() {
    const B = doek.clientWidth, d = devicePixelRatio || 1; if (doek.width !== Math.round(B * d)) { doek.width = Math.round(B * d); doek.height = Math.round(doek.clientHeight * d); }
    const H = doek.clientHeight, m = Math.min(B, H), stap = m / 8.5, a = stap * 0.24;
    c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#14143a'; c.fillRect(0, 0, B, H);
    c.save(); c.translate(B / 2, H / 2); c.rotate(hoek); c.strokeStyle = '#5577ff'; c.lineWidth = Math.max(2, m / 170); c.beginPath();
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = i * stap, y = j * stap; if (!i && !j) continue; c.moveTo(x - a, y); c.lineTo(x + a, y); c.moveTo(x, y - a); c.lineTo(x, y + a); }
    c.stroke(); c.restore();
    c.fillStyle = '#ffe14d'; [[0, -1], [-0.87, 0.5], [0.87, 0.5]].forEach(([x, y]) => { c.beginPath(); c.arc(B / 2 + x * m * 0.27, H / 2 + y * m * 0.27, Math.max(4, m / 85), 0, 7); c.fill(); });
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(B / 2, H / 2, Math.max(3.5, m / 110), 0, 7); c.fill();
  }
  const los = () => { if (in0) { totaal += performance.now() - in0; in0 = 0; weg.setAttribute('aria-pressed', 'false'); } };
  function klaar(af) {
    loopt = false; los(); weg.disabled = true; start.textContent = 'Nog een keer';
    if (!af) { tekst.textContent = 'Gestopt. De stippen staan er nog precies zoals eerst.'; return; }
    const p = Math.round(totaal / DUUR * 100); window.Bewaar.zet('stippen', p);
    tekst.textContent = p < 1 ? 'Bij jou verdween er niets. Dat komt voor, vooral als je ogen heen en weer gaan. Probeer het nog eens en kijk alleen naar de witte stip.'
      : `Jij miste ${p} procent van de tijd minstens één stip, verdeeld over ${keren} ${keren === 1 ? 'keer' : 'keren'}. Op het scherm is geen enkele stip weggeweest.`;
  }
  function stap(t) {
    if (!loopt) return; if (doek.getBoundingClientRect().bottom < 0) return klaar(false);
    hoek += Math.min(50, t - vorig) / 1000 * 1.3; vorig = t; teken();
    if (t - begin > DUUR) return klaar(true); requestAnimationFrame(stap);
  }
  start.addEventListener('click', () => {
    if (loopt) return klaar(false);
    loopt = true; totaal = 0; keren = 0; in0 = 0; begin = vorig = performance.now(); weg.disabled = false; start.textContent = 'Stop';
    tekst.textContent = 'Kijk 40 seconden alleen naar de witte stip. Houd de knop ingedrukt zolang er een gele stip weg is.'; weg.focus({ preventScroll: true }); requestAnimationFrame(stap);
  });
  const op = () => { if (loopt && !in0) { in0 = performance.now(); keren++; weg.setAttribute('aria-pressed', 'true'); } };
  weg.addEventListener('pointerdown', e => { weg.setPointerCapture(e.pointerId); op(); }); ['pointerup', 'pointercancel', 'blur'].forEach(n => weg.addEventListener(n, los));
  weg.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) op(); } }); weg.addEventListener('keyup', los); weg.addEventListener('contextmenu', e => e.preventDefault());
  opnieuw(teken);

  let streep = false;
  opnieuw(() => {
    const el = $('p-vlek'), h = 200, B = svg(el, h), kx = Math.min(B - 26, B / 2 + 190), sx = Math.max(30, B / 2 - 190), y = h / 2;
    el.innerHTML = `<rect width="${B}" height="${h}" fill="${BLEEK}"/>` + (streep ? lijn(`M0 ${y}H${sx - 15}M${sx + 15} ${y}H${kx - 34}`, INK, 7, 'style="stroke-linecap:butt"') : '') + stip(sx, y, 11, VOL) + lijn(`M${kx - 10} ${y}h20M${kx} ${y - 10}v20`, INK, 4);
  });
  $('vlek-streep').addEventListener('click', e => { streep = !streep; e.currentTarget.setAttribute('aria-pressed', streep); dispatchEvent(new Event('resize')); $('vlek-tekst').textContent = streep ? 'Zoek de plek weer op waar de stip verdwijnt. Wat zie je daar nu: een gat, of een streep die doorloopt? In het echt zit er een onderbreking in, op de plek van de stip.' : 'De stip verdwijnt ongeveer als je oog vier keer zo ver van het scherm is als de stip van het kruis.'; });
})();
