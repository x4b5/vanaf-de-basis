/* Van ritme naar toon, stuiterbal, hakwerk, en het gezicht in de klankfoto */
(function () {
  'use strict';
  const { $, Proef, keuze, schuif, getal, inkt, raam } = Beeld, R = Reken;

  // ---- slagen per seconde
  let soort = 'vast'; const per = v => 2 * 200 ** (v / 100), s = {};
  const pr = Proef({ foto: $('f-rol'), knop: $('hoor-rol'), maak: () => soort === 'vast' ? R.slagen(per(s.rol.v)) : R.stuiter(s.veer.v / 100), beeld: { lo: 30, hoog: 220, streep: [100, 400, 1600, 6400] }, na: r => { const f = per(s.rol.v);
    $('t-rol').textContent = soort === 'bal' ? `De bal stuitert ${r.t.length} keer in ${getal(r.eind, 1)} seconden. Elke sprong duurt ${s.veer.v}% van de vorige. Aan het eind volgen de tikken elkaar zo snel op dat ze samen een toon worden, die omhoog schiet.` : f < 12 ? 'Losse tikken. Je kunt ze nog net tellen, en je voet kan meedoen.' : f < 30 ? 'Een ratel. Tellen lukt niet meer, maar een toon is het ook nog niet.' : f < 70 ? 'Nu wordt het een lage brom. In de foto trekken de verticale strepen dicht en komen er liggende lijnen voor terug.' : 'Een heldere toon. Het zijn nog steeds dezelfde tikken, alleen hoor je ze niet meer apart.'; } });
  s.rol = schuif('rol', v => getal(per(v), per(v) < 10 ? 1 : 0) + ' per seconde', () => pr.her()); s.veer = schuif('veer', v => v + '%', () => pr.her());
  const kies = k => { soort = k; $('rij-rol').hidden = k !== 'vast'; $('rij-veer').hidden = k === 'vast'; }; keuze($('k-rol'), { vast: 'Gelijkmatige tikken', bal: 'Stuiterende bal' }, k => { kies(k); pr.her(true); }, 'vast'); kies('vast');

  // ---- zestien vakjes
  const MOG = [0, 1, 2, 3, 4, 6, 8, 16, 32], VB = { recht: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], hak: [1, 1, 2, 1, 1, 0, 4, 1, 1, 3, 0, 1, 8, 1, 1, 16], gek: [6, 0, 1, 32, 1, 4, 0, 8, 3, 1, 16, 0, 1, 6, 4, 32] }; let rij = [...VB.hak];
  const vk = $('vakken'); vk.innerHTML = rij.map((_, i) => `<button type="button" data-i="${i}"></button>`).join('');
  const kleur = () => [...vk.children].forEach((b, i) => { const n = rij[i], v = MOG.indexOf(n) / 8; b.textContent = n || '·'; b.style.setProperty('--v', n ? inkt(0.08 + 0.8 * v) : '#fff'); b.style.setProperty('--w', v > 0.55 ? '#fff' : '#261038'); b.setAttribute('aria-label', `Vakje ${i + 1}: ${n} ${n === 1 ? 'slag' : 'slagen'}`); });
  const ph = Proef({ foto: $('f-hak'), knop: $('hoor-hak'), maak: () => R.hakken(rij), beeld: { hoog: 190, bereik: 42 }, bij: p => { const n = p < 0 ? -1 : Math.floor(p * 16); [...vk.children].forEach((b, i) => b.classList.toggle('nu', i === n)); }, na: () => { const m = Math.max(...rij), t = rij.reduce((a, b) => a + b, 0), snel = m * 5; $('t-hak').textContent = m <= 1 ? 'Een kale beat. Eén slag per vakje, zoals een drumcomputer het standaard doet.' : `${t} slagen in 3,2 seconden. In het drukste vakje komen er ${getal(snel)} per seconde${snel >= 30 ? ', en dat hoor je als een toon in plaats van een roffel.' : '. Dat is een roffel.'}`; } });
  vk.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; rij[i] = MOG[(MOG.indexOf(rij[i]) + 1) % MOG.length]; kleur(); ph.her(); });
  $('hak-recht').addEventListener('click', () => { rij = [...VB.recht]; kleur(); ph.her(true); }); $('hak-gek').addEventListener('click', () => { rij = [...VB.gek]; kleur(); ph.her(true); });
  $('hak-dobbel').addEventListener('click', () => { rij = rij.map((_, i) => i % 4 === 0 ? [1, 1, 2, 6][Math.random() * 4 | 0] : MOG[[0, 1, 1, 1, 2, 3, 4, 5, 6, 7, 8][Math.random() * 11 | 0]]); kleur(); ph.her(true); }); kleur();

  // ---- viool: één toon, een orkest
  const TRAP = [0, 2, 4, 5, 7, 9, 11, 12]; $('viool').innerHTML = ['d', 'e', 'fis', 'g', 'a', 'b', 'cis', 'd'].map((n, i) => `<button type="button" data-v="${TRAP[i] - 5}">${n}</button>`).join('');
  const rek = st => { const u = new Float32Array(R.SR * 2), g = R.viool(), a = 0, sn = 2 ** (st / 12); for (let i = 0; i * sn < g.length - 2 && i < u.length; i++) { const p = i * sn, j = p | 0; u[i] = g[a + j] + (p - j) * (g[a + j + 1] - g[a + j]); } return u; };
  const klanken = {}; $('viool').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) Klank.los(klanken[b.dataset.v] || (klanken[b.dataset.v] = rek(+b.dataset.v)), 0.7); });

  // ---- een plaatje horen
  const BR = 96, HO = 72, vel = $('vel'), vg = vel.getContext('2d'); vel.width = BR; vel.height = HO; let beeld = new Float32Array(BR * HO), maakAs = 'log', kijkAs = 'log';
  const zet = (x, y, v = 1) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < BR && y < HO) beeld[y * BR + x] = v; }, stip = (x, y, r, v = 1) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r + 0.5) zet(x + a, y + b, v); };
  const VEL = {
    gezicht() { for (let a = 0; a < 700; a++) { const t = a / 700 * 2 * Math.PI; stip(48 + 26 * Math.cos(t), 36 + 31 * Math.sin(t), 1); } stip(38, 28, 3); stip(58, 28, 3); for (let i = 0; i <= 60; i++) { const t = i / 60; stip(32 + 32 * t, 46 + 11 * Math.sin(t * Math.PI), 1); } for (let i = 0; i < 12; i++) stip(48 - i / 5, 32 + i, 0); for (let i = 0; i < 16; i++) { zet(30 + i, 21 - Math.sin(i / 5) * 2); zet(51 + i, 21 - Math.sin(i / 5) * 2); } },
    spiraal() { for (let i = 0; i < 1500; i++) { const t = i / 1500; stip(48 + 40 * t * Math.cos(t * 22), 36 + 33 * t * Math.sin(t * 22), 0.8); } },
    huis() { for (let x = 26; x <= 70; x++) { stip(x, 66, 1); if (x < 49) { stip(x, 36 - (x - 26) * 1.2, 0); stip(96 - x, 36 - (x - 26) * 1.2, 0); } } for (let y = 36; y <= 66; y++) { stip(28, y, 1); stip(68, y, 1); if (y > 48) { zet(42, y); zet(54, y); } } for (let x = 42; x <= 54; x++) zet(x, 48); },
    leeg() {}
  };
  const vulVel = () => { const d = vg.createImageData(BR, HO); for (let i = 0; i < beeld.length; i++) { const v = beeld[i]; d.data.set(v ? [38, 16, 56, 255] : [255, 253, 248, 255], i * 4); } vg.putImageData(d, 0, 0); };
  const pg = Proef({ foto: $('f-gez'), knop: $('hoor-gez'), maak: () => ({ data: R.beeldklank(beeld, BR, HO, maakAs), beeld: { as: kijkAs, lo: R.LAAG, hi: R.HOOG } }), beeld: { hoog: 230, bereik: 40 }, na: () => { $('t-gez').textContent = !beeld.some(x => x) ? 'Leeg vel, dus stilte. Teken iets met je vinger of muis.' : maakAs === kijkAs ? 'Je tekening is met deze schaal in geluid omgezet, en de foto gebruikt dezelfde schaal. Daarom komt het plaatje terug zoals het was. Mooi klinkt het niet, want de tonen volgen de lijnen van een tekening en geen melodie.' : kijkAs === 'lin' ? 'Het plaatje zit er nog in, maar vervormd: de bovenkant is uitgerekt en de onderkant is platgedrukt op de bodem. Bij een gezicht wordt het voorhoofd een punt en zakt de mond weg. Daarom zag de eerste vinder in 2001 een demon.' : 'Het plaatje komt vervormd terug.'; } });
  const kiesV = keuze($('k-vel'), { gezicht: 'Gezicht', spiraal: 'Spiraal', huis: 'Huis', leeg: 'Leeg vel' }, k => { beeld = new Float32Array(BR * HO); VEL[k](); vulVel(); pg.her(true); }, 'gezicht'); VEL.gezicht(); vulVel();
  keuze($('k-kijk'), { log: 'Per octaaf', lin: 'Per hertz' }, k => { kijkAs = k; pg.her(true); }, 'log');
  let vorig = null; const punt = e => { const r = vel.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * BR, (e.clientY - r.top) / r.height * HO]; };
  vel.addEventListener('pointerdown', e => { vel.setPointerCapture(e.pointerId); vorig = punt(e); stip(...vorig, 1); vulVel(); }); vel.addEventListener('pointermove', e => { if (!vorig) return; const p = punt(e), n = Math.ceil(Math.hypot(p[0] - vorig[0], p[1] - vorig[1])) + 1; for (let i = 0; i <= n; i++) stip(vorig[0] + (p[0] - vorig[0]) * i / n, vorig[1] + (p[1] - vorig[1]) * i / n, 1); vorig = p; vulVel(); }); for (const ev of ['pointerup', 'pointercancel']) vel.addEventListener(ev, () => { if (vorig) { vorig = null; pg.her(true); } });
})();
