/* Het netwerk zoals je het ziet: schrijfblok, twintig cellen, tien antwoorden en het examen. verhaal.js draait aan de knoppen.
   Machine.toonVoorbeeld laat een oefencijfer op het blok zien; Machine.bij('gezien', f) meldt een nieuwe tekening van de lezer. */
(function () {
  'use strict';
  const N = window.Netwerk, $ = id => document.getElementById(id), INKT = '#18245c', VOOR = [239, 106, 26], TEGEN = [47, 91, 224];
  const stap = n => n < 8000 ? 0.03 : n < 12000 ? 0.015 : 0.006; // eerst grote stappen, later kleine
  const blok = $('blok'), pen = blok.getContext('2d', { willReadFrequently: true }), luisteraars = {};
  let net = N.maak(Date.now() % 1e9), kijkt = null, vanJou = false, cel = -1, vorig = null, nu = null, oefen = [], examen = [];

  const bij = (naam, f) => (luisteraars[naam] ||= []).push(f), meld = (naam, ...a) => (luisteraars[naam] || []).forEach(f => f(...a));

  /* ---- tekenen ---- */
  const cellen = Array.from({ length: N.CELLEN }, (_, j) => {
    const k = document.createElement('button'), c = document.createElement('canvas');
    k.type = 'button'; k.setAttribute('aria-label', `Cel ${j + 1}`); k.setAttribute('aria-pressed', 'false');
    c.width = c.height = 14; k.append(c); $('cellen').append(k);
    k.addEventListener('click', () => { cel = cel === j ? -1 : j; teken(); });
    return { k, c: c.getContext('2d') };
  });
  $('antwoord').innerHTML = Array.from({ length: 10 }, (_, k) => `<li><span>${k}</span><i></i></li>`).join('');
  $('staven').innerHTML = Array.from({ length: 10 }, (_, k) => `<div><span><i></i><u></u></span>${k}</div>`).join('');
  const rijen = [...$('antwoord').children], staven = [...$('staven').children];

  // Een sjabloon als plaatje: wit is niets, oranje telt mee, blauw telt tegen.
  function verf(g, w, x, bodem = 0.15) {
    const d = g.createImageData(14, 14);
    let top = bodem;
    for (const v of w) top = Math.max(top, Math.abs(v));
    for (let i = 0; i < N.IN; i++) {
      const s = Math.min(1, Math.abs(w[i]) / top) * (x ? 0.18 + 0.82 * x[i] : 1), k = w[i] > 0 ? VOOR : TEGEN;
      for (let c = 0; c < 3; c++) d.data[i * 4 + c] = 255 + (k[c] - 255) * s;
      d.data[i * 4 + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  }
  // Een cijfer als plaatje: hoe meer inkt, hoe donkerder.
  function inkt(g, x, x0 = 0, y0 = 0) {
    const d = g.createImageData(14, 14);
    for (let i = 0; i < N.IN; i++) { d.data[i * 4] = 24; d.data[i * 4 + 1] = 36; d.data[i * 4 + 2] = 92; d.data[i * 4 + 3] = x[i] * 255; }
    g.putImageData(d, x0, y0);
  }
  const hulp = document.createElement('canvas'); hulp.width = hulp.height = 14;
  const ziet = $('ziet').getContext('2d');

  function draden() {
    const vak = $('binnen').getBoundingClientRect(), p = (e, kant) => { const r = e.getBoundingClientRect(); return [(kant ? r.right : r.left) - vak.left, r.top + r.height / 2 - vak.top]; };
    if (!vak.width) return;
    const [bx, by] = p(blok, 1), hoog = blok.getBoundingClientRect().height, h = net.h, topH = Math.max(0.01, ...h), wint = kijkt ? N.beste(net.uit) : -1;
    let s = '', sterkst = 0.01;
    for (const c of net.V.keys()) sterkst = Math.max(sterkst, Math.abs(net.V[c] * h[c % N.CELLEN]));
    for (let j = 0; j < N.CELLEN; j++) {
      const [x, y] = p(cellen[j].k), aan = kijkt ? h[j] / topH : 0;
      s += `<path d="M${bx} ${by - hoog * 0.4 + hoog * 0.8 * (Math.floor(j / 4) + 0.5) / 5}L${x} ${y}" stroke="${INKT}" stroke-opacity="${(0.12 + aan * 0.5).toFixed(2)}"/>`;
      if (!kijkt || !h[j]) continue;
      const [x1, y1] = p(cellen[j].k, 1);
      for (let k = 0; k < 10; k++) {
        const v = net.V[k * N.CELLEN + j] * h[j] / sterkst, m = Math.abs(v);
        if (m < 0.12) continue;
        const [x2, y2] = p(rijen[k]);
        s += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="rgb(${v > 0 ? VOOR : TEGEN})" stroke-width="${(0.6 + m * 3.4).toFixed(1)}" stroke-opacity="${k === wint ? 0.9 : 0.16}"/>`;
      }
    }
    $('draden').setAttribute('viewBox', `0 0 ${vak.width} ${vak.height}`);
    $('draden').innerHTML = s;
  }

  const getal = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(1).replace('.', ',');
  function teken() {
    if (kijkt) N.kijk(net, kijkt);
    cellen.forEach(({ k, c }, j) => {
      verf(c, net.W.subarray(j * N.IN, j * N.IN + N.IN));
      k.classList.toggle('wakker', !!kijkt && net.h[j] > 0); k.setAttribute('aria-pressed', j === cel);
    });
    const wint = kijkt ? N.beste(net.uit) : -1;
    rijen.forEach((r, k) => { r.classList.toggle('wint', k === wint); r.lastChild.style.transform = `scaleX(${kijkt ? net.uit[k] : 0})`; });
    if (innerWidth > 860) {
      const g = hulp.getContext('2d');
      g.clearRect(0, 0, 14, 14); ziet.clearRect(0, 0, 140, 140); ziet.imageSmoothingEnabled = false;
      if (cel >= 0) verf(g, net.W.subarray(cel * N.IN, cel * N.IN + N.IN), kijkt); else if (kijkt) inkt(g, kijkt);
      ziet.drawImage(hulp, 0, 0, 140, 140);
      let som = 0;
      if (cel >= 0 && kijkt) { som = net.b[cel]; for (let i = 0; i < N.IN; i++) som += net.W[cel * N.IN + i] * kijkt[i]; }
      $('loep-tekst').textContent = cel < 0 ? 'Dit ziet het netwerk: 196 hokjes, elk met een getal voor de hoeveelheid inkt.'
        : !kijkt ? `Cel ${cel + 1}. Inkt op oranje verhoogt de som, inkt op blauw verlaagt haar.`
          : som > 0 ? `Cel ${cel + 1} telt de inkt op oranje op en trekt de inkt op blauw af. De uitkomst is ${getal(som)}. Dat is boven nul, dus de cel geeft dit getal door.` : `Cel ${cel + 1} telt de inkt op oranje op en trekt de inkt op blauw af. De uitkomst is ${getal(som)}. Dat is niet boven nul, dus de cel geeft niets door.`;
    }
    draden();
  }

  function toonExamen() {
    if (!nu) return;
    $('examen-tekst').textContent = `${Math.round(nu.deel * 100)} van de 100 goed. Per cijfer:`;
    staven.forEach((s, k) => {
      const oud = vorig ? vorig.per[k] : null;
      s.querySelector('i').style.transform = `scaleY(${nu.per[k]})`;
      s.classList.toggle('zakt', oud !== null && nu.per[k] < oud - 0.08);
      const u = s.querySelector('u'); u.hidden = oud === null; if (oud !== null) u.style.bottom = `calc(${oud * 100}% - ${oud > 0.5 ? 2 : 0}px)`;
    });
  }
  function neemExamen() { nu = N.examen(net, examen); if (kijkt) N.kijk(net, kijkt); toonExamen(); meld('examen'); return nu; }

  /* ---- schrijven op het blok ---- */
  function lijntjes() { pen.clearRect(0, 0, 280, 280); }
  function wis() { lijntjes(); kijkt = null; vanJou = false; $('hint').hidden = false; $('zegt').textContent = 'Schrijf een cijfer op het blok.'; teken(); }
  function toonVoorbeeld(v) {
    lijntjes(); kijkt = v.x; vanJou = false; $('hint').hidden = true;
    const g = hulp.getContext('2d'); g.clearRect(0, 0, 14, 14); inkt(g, v.x);
    pen.imageSmoothingEnabled = false; pen.drawImage(hulp, 0, 0, 280, 280);
  }
  let punt = null;
  const plek = e => { const r = blok.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 280, (e.clientY - r.top) / r.height * 280]; };
  function haal(e) {
    const q = plek(e);
    pen.strokeStyle = INKT; pen.lineWidth = 20; pen.lineCap = pen.lineJoin = 'round';
    pen.beginPath(); pen.moveTo(...punt); pen.lineTo(q[0] + 0.01, q[1]); pen.stroke(); punt = q;
    lees();
  }
  function lees() {
    kijkt = N.lees(blok); if (!kijkt) return;
    const g = N.kijk(net, kijkt), p = Math.round(net.uit[g] * 100);
    $('zegt').textContent = `Het netwerk leest een ${g} en is daar ${p} procent zeker van.`;
    teken(); meld('gezien', g, p);
  }
  blok.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault(); if (!vanJou) lijntjes();
    meld('pauze'); vanJou = true; $('hint').hidden = true; try { blok.setPointerCapture(e.pointerId); } catch { /* geen vangst nodig */ } punt = plek(e); haal(e);
  });
  blok.addEventListener('pointermove', e => { if (punt) haal(e); });
  for (const t of ['pointerup', 'pointercancel']) blok.addEventListener(t, () => { if (punt) { punt = null; meld('klaar'); } });
  $('wis').addEventListener('click', wis);
  addEventListener('resize', teken);

  const klaar = Promise.all([N.laad('oefen.png'), N.laad('examen.png')]).then(([a, b]) => { oefen = a; examen = b; neemExamen(); });
  teken();

  window.Machine = {
    bij, teken, wis, toonVoorbeeld, neemExamen, verf, inkt, klaar, stap, lees: () => { if (vanJou) lees(); },
    get net() { return net; }, set net(n) { net = n; if (vanJou) lees(); else teken(); },
    get oefen() { return oefen; }, get examen() { return examen; }, get vanJou() { return vanJou; }, get kijkt() { return kijkt; }, get uitslag() { return nu; },
    onthoudVorig(v = nu) { vorig = v; toonExamen(); }
  };
})();
