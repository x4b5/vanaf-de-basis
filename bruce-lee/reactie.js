/* Twee proeven op tijd. 1: hoe snel reageer je, en vanaf welke afstand heb je daar iets aan? 2: het gebroken ritme. */
(function () {
  'use strict';
  const { GEEL, ROOD, INKT, GRIJS, WATER, WIT, BLEEK, HOUDING, nl, tekst, lijn, vak, rond, pad, mens, zet, $ } = T;
  // 1. de ander doet een stap (2,5 m/s) en stoot; de stoot zelf duurt .11 s over een halve meter, net als in het model bij de stoot van dichtbij
  const STOOT = .11, ARM = .6, STAP = 2.5, komt = d => STOOT + Math.max(0, d - ARM) / STAP;
  let fase = 'rust', t0 = 0, klok = 0, r = 0, tijden = []; const afstand = T.schuif('meter', v => `${nl(v, 1)} meter`, () => toon());
  const mid = () => { const s = [...tijden].sort((p, q) => p - q), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 250; };
  const teken = zet('reactieplaat', b => {
    const smal = b < 600, h = 360, y = 210, H = 170, px = H / 1.72, gat = afstand.v * px, x1 = b / 2 - gat / 2, x2 = b / 2 + gat / 2, los = fase === 'nu';
    let s = vak(0, y, b, h - y, BLEEK);
    s += mens(x1 - 40, y, H, 'klaar', { vul: GEEL, streep: 1, kop: '#f0c9a0', vuist: '#f0c9a0' }) + mens(x2 + 40, y, H, los ? 'stoot' : 'klaar', { zij: -1, vul: los ? ROOD : GRIJS });
    s += lijn(x1, y + 12, x2, y + 12, INKT, 2.5) + lijn(x1, y + 6, x1, y + 18, INKT, 2.5) + lijn(x2, y + 6, x2, y + 18, INKT, 2.5);
    const m = mid() / 1000, T1 = komt(afstand.v), l = smal ? 16 : 150, br = b - l - 20, sx = br / .95, y1 = 254, y2 = 312, naam = (t, yy) => tekst(16, smal ? yy - 5 : yy + 16, t, { vet: 1 });
    s += naam('De aanval', y1) + vak(l, y1, T1 * sx, 22, GRIJS, 3, INKT, 2) + naam('Jij', y2) + vak(l, y2, m * sx, 22, WATER, 3, INKT, 2) + vak(l + m * sx, y2, STOOT * sx, 22, GEEL, 3, INKT, 2);
    s += lijn(l + T1 * sx, y1 - 4, l + T1 * sx, y2 + 30, ROOD, 3) + (m * sx > 70 ? tekst(l + 8, y2 + 16, 'zien', { maat: 14.5 }) : '');
    return { h, s };
  });
  const knop = $('reactie-knop'), zeg = $('reactie-tekst');
  function toon() {
    teken(); if (fase !== 'rust') return; const m = mid() / 1000, op = m + STOOT <= komt(afstand.v), veilig = ARM + m * STAP;
    if (!tijden.length) { zeg.textContent = 'Druk op Klaar. Zodra de ander rood wordt en toestoot, druk je opnieuw. Tot je dat doet, rekent de tekening met 250 milliseconden.'; return; }
    zeg.textContent = `${r ? `Dat was ${r} milliseconden. ` : ''}Je middelste tijd over ${tijden.length} ${tijden.length === 1 ? 'poging' : 'pogingen'} is ${Math.round(m * 1000)} milliseconden. ${op ? 'Op deze afstand ben je op tijd.' : 'Op deze afstand ben je te laat, hoe goed je techniek ook is.'} Jouw grens ligt bij ${nl(veilig, 1)} meter.`;
  }
  const druk = () => {
    if (fase === 'wacht') { clearTimeout(klok); fase = 'rust'; knop.textContent = 'Klaar'; r = 0; toon(); zeg.textContent = 'Te vroeg: er kwam nog niets. In een gevecht kan de ander daar gebruik van maken, door te doen alsof hij slaat. Probeer het nog eens.'; return; }
    if (fase === 'nu') { r = Math.round(performance.now() - t0); fase = 'rust'; knop.textContent = 'Nog een keer'; if (r > 90) tijden.push(r); toon(); return; }
    fase = 'wacht'; knop.textContent = 'Wacht op rood'; zeg.textContent = 'Kijk naar de ander.'; teken();
    klok = setTimeout(() => { fase = 'nu'; teken(); knop.textContent = 'Nu!'; requestAnimationFrame(() => { t0 = performance.now(); }); t0 = performance.now(); }, 1300 + Math.random() * 2400);
  };
  const tik = (el, f) => { el.addEventListener('pointerdown', e => { e.preventDefault(); el.focus({ preventScroll: true }); f(); }); el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); f(); } }); el.addEventListener('keyup', e => { if (e.key === ' ') e.preventDefault(); }); el.addEventListener('click', e => { if (e.detail === 0 && !e.pointerType) f(); }); };
  tik(knop, druk); toon();

  // 2. zeven slagen in de maat, behalve de zesde: die komt een halve tel later
  const TEL = 620, SLAG = [0, 1, 2, 3, 4, 5.5, 6.5].map(k => 1500 + k * TEL), N = SLAG.length;
  let start = -1, tikken = [], raf = 0, klaar = false, laatst = -1; const rk = $('ritme-knop'), rz = $('ritme-tekst');
  const plaat = zet('ritmeplaat', b => {
    const h = 210, l = 34, br = b - 2 * l, nu = start < 0 ? -1 : performance.now() - start; let s = '';
    const x = i => l + (i + .5) * br / N, sc = Math.min(.18, br / N / 2 / 320);
    s += tekst(16, 26, klaar ? 'Streep: de slag. Stip: jouw blok, links is te vroeg.' : 'Blok elke slag precies als hij rood wordt', { vet: 1, maat: b < 480 ? 14.5 : 16 });
    SLAG.forEach((t, i) => {
      const raak = nu >= t - 20 && nu < t + 150, is = nu > t; s += lijn(x(i), 56, x(i), 168, klaar && i === 5 ? ROOD : INKT, klaar ? 4 : 2);
      if (!klaar) s += rond(x(i), 112, raak ? Math.min(30, br / N / 2 - 3) : 13, raak ? ROOD : is ? GRIJS : WIT, INKT, 3);
      s += tekst(x(i), 194, i + 1, { anker: 'middle', vet: klaar && i === 5 });
      if (klaar && tikken[i] != null) { const dx = Math.max(-br / N / 2, Math.min(br / N / 2, tikken[i] * sc)); s += rond(x(i) + dx, 112, 10, Math.abs(tikken[i]) < 110 ? WATER : GEEL, INKT, 2.5); }
    });
    return { h, s };
  });
  function einde() {
    start = -1; klaar = true; rk.textContent = 'Nog een keer'; plaat();
    const maat = [1, 2, 3, 4].filter(i => tikken[i] != null).map(i => Math.abs(tikken[i])), gem = maat.length ? Math.round(maat.reduce((p, q) => p + q, 0) / maat.length) : 0, z = tikken[5];
    rz.textContent = !maat.length ? 'Je hebt bijna niets geblokt. Druk bij elke slag een keer op de knop.' : `In de maat zat je er gemiddeld ${gem} milliseconden naast. ` + (z == null ? 'De zesde slag miste je helemaal: die kwam een halve tel later dan je verwachtte.' : z < -110 ? `Bij de zesde was je ${Math.round(-z)} milliseconden te vroeg. Je blokte een slag die er nog niet was, en kon de echte slag daarna niet meer tegenhouden.` : z > 110 ? `Bij de zesde was je ${Math.round(z)} milliseconden te laat. Je moest wachten tot je hem zag, en dan ben je gewoon aan het reageren.` : 'De zesde had je ook. Je keek dus, in plaats van mee te tellen.');
  }
  function beeld() { if (start < 0) return; plaat(); if (performance.now() - start > SLAG[N - 1] + 700) { einde(); return; } raf = requestAnimationFrame(beeld); }
  tik(rk, () => {
    if (start < 0) { if (klaar && performance.now() - laatst < 900) return; klaar = false; tikken = []; start = performance.now(); rk.textContent = 'Blok'; rz.textContent = 'Daar komen ze.'; beeld(); return; }
    laatst = performance.now(); const nu = laatst - start; let i = 0; SLAG.forEach((t, k) => { if (Math.abs(nu - t) < Math.abs(nu - SLAG[i])) i = k; });
    if (nu < SLAG[0] - 500) return; // een halve tel te vroeg telt bij de zesde slag mee, ook al ligt de tik even dicht bij de vijfde
    if (tikken[i] != null && i === 4 && tikken[5] == null) i = 5; if (tikken[i] == null) tikken[i] = nu - SLAG[i];
  });
})();
