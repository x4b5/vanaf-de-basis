/* De pan met vuur eronder. Het rekenwerk staat in panmodel.js. */
(function () {
  'use strict';
  const { $, canvas, loop, rustig, nl, dobbel } = window.Boor, m = window.Pan.maak(3), el = $('p-pan'), dob = dobbel(5);
  const st = Array.from({ length: 130 }, () => [dob() * m.L, dob()]); let warm = 0; const beeld = document.createElement('canvas'); beeld.width = m.B; beeld.height = m.H + 1; const bc = beeld.getContext('2d'), im = bc.createImageData(m.B, m.H + 1);
  const KL = [[86, 140, 214], [176, 206, 238], [255, 240, 214], [255, 170, 84], [222, 60, 62]];
  const kleur = t => { const p = Math.max(0, Math.min(.9999, t)) * 4, i = Math.floor(p), f = p - i; return KL[i].map((q, n) => q + (KL[i + 1][n] - q) * f); };
  function verf() {
    const { c, b, h } = canvas(el), rand = 14, H = h - 34; const T = m.T(); for (let j = 0; j <= m.H; j++) for (let i = 0; i < m.B; i++) { const q = kleur(warm > 0 ? T[m.H - j][i] : 0.12 + T[m.H - j][i] * .1), n = (j * m.B + i) * 4; im.data[n] = q[0]; im.data[n + 1] = q[1]; im.data[n + 2] = q[2]; im.data[n + 3] = 255; }
    bc.putImageData(im, 0, 0); c.clearRect(0, 0, b, h); c.imageSmoothingEnabled = true; c.drawImage(beeld, rand, 6, b - 2 * rand, H);
    c.fillStyle = '#2a1420'; st.forEach(([x, y]) => { c.beginPath(); c.arc(rand + x / m.L * (b - 2 * rand), 6 + (1 - y) * H, 2.4, 0, 7); c.fill(); });
    c.lineWidth = 6; c.strokeStyle = '#2a1420'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(rand - 3, 2); c.lineTo(rand - 3, H + 9); c.lineTo(b - rand + 3, H + 9); c.lineTo(b - rand + 3, 2); c.stroke();
    const n = Math.round((b - 60) / 34); for (let i = 0; i < n; i++) { const x = 30 + (i + .5) * (b - 60) / n, v = Math.min(18, warm * 3.4) * (rustig ? 1 : .85 + .15 * Math.sin(performance.now() / 90 + i * 2)); if (v < 1) continue; c.fillStyle = '#ff8a2b'; c.beginPath(); c.moveTo(x - 6, h); c.quadraticCurveTo(x - 7, h - v * .7, x, h - v); c.quadraticCurveTo(x + 7, h - v * .7, x + 6, h); c.fill(); }
  }
  let klok = 0;
  function reken(k) { for (let i = 0; i < k; i++) m.stap(); const dt = k * window.Pan.DT * .55; st.forEach(p => { const [u, w] = m.snel(p[0], p[1]); p[0] = ((p[0] + u * dt) % m.L + m.L) % m.L; p[1] = Math.max(.02, Math.min(.98, p[1] + w * dt)); }); }
  function zeg() {
    const k = m.sterk(), nu = m.nu(), rol = k > 1; $('pan-stand').textContent = warm === 0 ? (rol ? 'stroming dooft uit' : 'stil') : rol ? 'rollen' : k > .05 ? 'er begint iets te draaien' : 'stil, warmte kruipt omhoog';
    $('pan-nu').textContent = warm === 0 ? 'geen' : `${nl(nu * warm, 1)}`;
    $('pan-tekst').textContent = warm === 0 ? 'Het vuur is uit. Zonder toevoer van energie verdwijnen de rollen vanzelf en wordt alles even lauw.' : !rol ? (warm < .97 ? 'Er gaat warmte doorheen, maar de vloeistof ligt stil. Draai het vuur hoger.' : warm < 1.05 ? 'Dit is precies de drempel. Een toevallige rimpel dooft niet uit, maar groeit ook niet. Draai iets hoger.' : warm < 1.6 ? 'Net boven de drempel groeit een toevallige rimpel heel langzaam uit. Dat kan een halve minuut duren. Wacht, of draai het vuur hoger.' : 'De drempel is voorbij. De rollen komen op gang.') : 'Niemand roert. Toch bewegen miljarden moleculen nu samen in vaste rollen. Zo komt er meer warmte door dan zonder stroming. Zet het vuur uit en kijk wat er overblijft.';
  }
  const zet = () => { const was = warm; warm = +$('vuur').value / 10; m.r = warm; if (warm > was) m.schud(); $('o-vuur').textContent = warm ? `stand ${nl(warm, 1)}` : 'uit'; if (rustig) { reken(1500); verf(); } zeg(); };
  $('vuur').addEventListener('input', zet); $('vuur-uit').addEventListener('click', () => { $('vuur').value = 0; zet(); }); addEventListener('resize', verf); zet(); verf();
  if (!rustig) loop(el, () => { reken(11); verf(); if (++klok % 20 === 0) zeg(); });
})();
