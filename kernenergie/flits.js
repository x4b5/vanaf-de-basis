/* Halte 1: een stukje reactor van dichtbij. Neutronen vliegen rechtdoor, worden in water langzaam, en breken dan pas een atoom.
   Een regelstaaf slikt ze op. De kansen zijn vergroot, zodat een klein stukje kern laat zien wat er in een echte kern statistisch gebeurt. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), doek = $('kern'), g = doek.getContext('2d'), f1 = window.Helder.f1;
  let B = 1000, H = 520, atomen = [], staafX = [], deeltjes = [], flitsen = [], spoor = [], warmte = 0, geteld = 0, laatst = 0, bak = 0, ooit = false, zichtbaar = false;
  const MAX = 420, VAKKEN = 150;
  let LAAG = 26, HOOG = 60, TOP = 130; // de groene band en de bovenkant van de lijn, in splijtingen per seconde; kleiner op een kleiner bord
  const stil = window.matchMedia('(prefers-reduced-motion: reduce)');

  function bouw() {
    const smal = doek.clientWidth < 520;
    B = smal ? 560 : 1000; H = smal ? 600 : 520;
    const d = Math.min(2, window.devicePixelRatio || 1);
    doek.width = B * d; doek.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    const n = smal ? 4 : 7, stap = B / n;
    LAAG = 26 * n / 7; HOOG = 60 * n / 7; TOP = 130 * n / 7;
    atomen = []; staafX = [];
    for (let i = 0; i < n; i++) {
      const x = stap * (i + 0.5);
      if (i) staafX.push(stap * i);
      for (let r = 0; r < 11; r++) for (let k = 0; k < 2; k++) atomen.push({ x: x - 15 + k * 30, y: 28 + r * (H - 56) / 10, stuk: 0 });
    }
    deeltjes = [];
  }
  const los = (x, y, snel = true) => { const h = Math.random() * Math.PI * 2; deeltjes.push({ x, y, h, snel }); };

  function stap(dt) {
    const diep = Number($('regel').value) / 100 * H, water = $('water').checked, blijft = [];
    const rem = water ? 7.5 * Math.max(0.15, 1 - warmte / TOP) : 0; // heet water remt minder: daardoor tempert een reactor zichzelf
    for (const p of deeltjes) { // nieuwe neutronen komen achteraan in deze rij en doen meteen mee
      const v = p.snel ? 420 : 190;
      p.x += Math.cos(p.h) * v * dt; p.y += Math.sin(p.h) * v * dt;
      if (p.x < 0 || p.x > B) { p.h = Math.PI - p.h; p.x = Math.max(0, Math.min(B, p.x)); }
      if (p.y < 0 || p.y > H) { p.h = -p.h; p.y = Math.max(0, Math.min(H, p.y)); }
      if (p.snel && Math.random() < rem * dt) { p.snel = false; p.h += (Math.random() - 0.5) * 2.4; }
      if (p.y < diep && staafX.some(x => Math.abs(p.x - x) < 9)) continue;                 // opgeslokt door een regelstaaf
      if (Math.random() < (p.snel ? 0.55 : 0.36) * dt) continue;                             // gevangen of weggelekt
      let weg = false;
      for (const a of atomen) {
        if (a.stuk > 0 || Math.abs(a.x - p.x) > 11 || Math.abs(a.y - p.y) > 11) continue;
        if (Math.random() < (p.snel ? 0.12 : 9) * dt) {
          weg = true; geteld++; a.stuk = 0.9;
          flitsen.push({ x: a.x, y: a.y, t: 0 });
          const erbij = Math.random() < 0.45 ? 3 : 2;
          if (deeltjes.length < MAX) for (let i = 0; i < erbij; i++) los(a.x, a.y);
        }
        break;
      }
      if (!weg) blijft.push(p);
    }
    deeltjes = blijft;
    for (const a of atomen) if (a.stuk > 0) a.stuk -= dt;
    flitsen = flitsen.filter(f => (f.t += dt) < 0.35);
  }

  function teken() {
    const water = $('water').checked, diep = Number($('regel').value) / 100 * H;
    g.fillStyle = water ? '#cdeefd' : '#f1f2f5'; g.fillRect(0, 0, B, H);
    const n = staafX.length + 1, breed = B / n;
    for (let i = 0; i < n; i++) { g.fillStyle = '#ffd9ad'; g.strokeStyle = '#10213f'; g.lineWidth = 2; g.beginPath(); g.roundRect(breed * (i + 0.5) - 33, 6, 66, H - 12, 10); g.fill(); g.stroke(); }
    for (const x of staafX) { g.fillStyle = '#10213f'; g.beginPath(); g.roundRect(x - 8, -10, 16, diep + 10, 6); g.fill(); }
    for (const a of atomen) { g.beginPath(); g.arc(a.x, a.y, 10, 0, 7); g.fillStyle = a.stuk > 0 ? '#e7cfb5' : '#ff7a1a'; g.fill(); g.lineWidth = 2; g.strokeStyle = a.stuk > 0 ? '#b99b7c' : '#10213f'; g.stroke(); }
    for (const f of flitsen) { g.globalAlpha = 1 - f.t / 0.35; g.fillStyle = '#fff3a8'; g.beginPath(); g.arc(f.x, f.y, 12 + f.t * 70, 0, 7); g.fill(); g.globalAlpha = 1; }
    for (const p of deeltjes) { g.beginPath(); g.arc(p.x, p.y, 5.5, 0, 7); g.fillStyle = p.snel ? '#d31f3c' : '#1666d8'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.stroke(); }
  }

  function grafiek() {
    const s = $('verloop'), b = s.clientWidth || 600, h = 110, y = w => h - 6 - Math.min(1, w / TOP) * (h - 14);
    s.setAttribute('viewBox', `0 0 ${b} ${h}`);
    s.innerHTML = `<rect width="${b}" height="${h}" fill="#fff"/><rect y="${f1(y(HOOG))}" width="${b}" height="${f1(y(LAAG) - y(HOOG))}" fill="#bdebc4"/><text x="8" y="${f1(y(HOOG) + 17)}" style="font-size:15px;font-weight:600">stabiel</text>` +
      `<polyline points="${spoor.map((w, i) => f1(i / VAKKEN * b) + ',' + f1(y(w))).join(' ')}" fill="none" stroke="#e2570a" stroke-width="4" stroke-linejoin="round"/>`;
  }
  let zin = '';
  function zeg() {
    const n = deeltjes.length, water = $('water').checked, in_ = Number($('regel').value);
    let t;
    if (!ooit) t = 'De reactor staat stil. Voeg neutronen toe met de knop, of klik op een kern.';
    else if (!water && warmte < LAAG) t = 'Zonder water worden de neutronen niet afgeremd. Ze splijten dan zelden een kern en de reactie dooft.';
    else if (n === 0) t = in_ > 55 ? 'De reactie is gedoofd. De staven nemen meer neutronen op dan er bij komen.' : 'De reactie is gedoofd. Bij zo weinig neutronen kan dat toeval zijn. Voeg er nog een paar toe.';
    else if (warmte > HOOG) t = 'De reactie loopt op. Het water wordt heter en remt de neutronen minder af. Daardoor splijten er minder kernen en tempert de reactie zichzelf een beetje.';
    else if (warmte >= LAAG) t = 'Ongeveer stabiel: elke splijting veroorzaakt gemiddeld één volgende. Zo werkt een kerncentrale op vast vermogen.';
    else t = 'De reactie is zwak. Trek de staven iets verder omhoog.';
    if (t !== zin) $('kern-tekst').textContent = zin = t;
  }

  let tik = 0;
  function lus(nu) {
    if (!zichtbaar) return;
    const dt = Math.min(0.05, (nu - laatst) / 1000 || 0); laatst = nu;
    const rest = dt / 2; stap(rest); stap(rest);
    bak += dt; tik += dt;
    warmte += (geteld / Math.max(dt, 0.001) - warmte) * Math.min(1, dt * 1.6); geteld = 0;
    if (tik > 0.2) { tik = 0; spoor.push(warmte); if (spoor.length > VAKKEN) spoor.shift(); grafiek(); zeg(); }
    teken();
    requestAnimationFrame(lus);
  }
  function schiet(x, y) { ooit = true; for (let i = 0; i < 3; i++) los(x, y, !$('water').checked); if (stil.matches) teken(); }
  doek.addEventListener('pointerdown', e => { const r = doek.getBoundingClientRect(); schiet((e.clientX - r.left) / r.width * B, (e.clientY - r.top) / r.height * H); });
  $('schiet').addEventListener('click', () => schiet(B / 2 + 10, H * 0.8));
  const lees = () => { $('o-regel').textContent = $('regel').value + '% erin'; teken(); };
  $('regel').addEventListener('input', lees); $('water').addEventListener('change', lees);
  let oudB = 0; window.addEventListener('resize', () => { if (doek.clientWidth !== oudB) { oudB = doek.clientWidth; bouw(); teken(); grafiek(); } });
  new IntersectionObserver(([e]) => { const aan = e.isIntersecting; if (aan && !zichtbaar) { zichtbaar = true; laatst = performance.now(); requestAnimationFrame(lus); } zichtbaar = aan; }).observe(doek);
  bouw(); lees(); grafiek(); zeg();
})();
