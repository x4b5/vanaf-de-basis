/* De uitvoeringstekens, en het raden van een liedje van papier. */
(function () {
  'use strict';
  const N = window.Noten, S = window.Schrift, K = window.Klank, { $, f } = S, lied = N.zet(N.JACOB, { s: 31 }), aan = new Set(['zacht', 'staccato']);
  const T = {
    tempo: ['Langzaam', '𝅘𝅥 = 72', 'Tempo: het aantal tellen per minuut. Oude stukken gebruiken Italiaanse woorden, zoals andante, in wandeltempo.'],
    zacht: ['Zacht, dan sterk', '', 'Dynamiek: p is piano, zacht. f is forte, sterk. De piano heet zo omdat hij allebei kan, wat een klavecimbel niet kon.'],
    zwel: ['Aanzwellen', '', 'Een wig die opengaat is een crescendo: geleidelijk sterker.'],
    staccato: ['Kort', '', 'Een punt boven of onder een noot is staccato: speel hem kort. Een punt achter een noot is iets anders, die maakt hem anderhalf keer zo lang.'],
    boog: ['Gebonden', '', 'Een boog over verschillende noten is legato: zonder gaatje ertussen, bij een zanger in één adem.'],
    fermate: ['Wachten', '', 'Een fermate: houd deze noot langer aan dan er staat. Hoeveel langer mag je zelf weten.'],
    herhaal: ['Herhalen', '', 'Twee puntjes voor de slotstreep: speel het nog een keer.']
  };
  $('blad-tekens').innerHTML = Object.entries(T).map(([k, v]) => `<button type="button" data-k="${k}">${v[0]}</button>`).join('');
  function teken(laatst) {
    const el = $('p-blad'), kl = N.KLEUR[0];
    S.schrijf(el, { noten: lied, kruisen: -1 }, { zwart: true, boven: 2.6, onder: 1.6, eind: aan.has('herhaal') ? 'herhaal' : 'eind', extra(p, sp) {
      let s = ''; const onder = q => q.onder + 3.4 * sp, boog = (a, z) => { const y = Math.min(...p.slice(a, z + 1).map(q => q.stok === 'op' ? q.y - 3.8 * sp : q.y - 0.9 * sp), p[a].boven - 0.3 * sp); return `<path d="M${f(p[a].x)} ${f(y)}Q${f((p[a].x + p[z].x) / 2)} ${f(y - 2.2 * sp)} ${f(p[z].x)} ${f(y)}Q${f((p[a].x + p[z].x) / 2)} ${f(y - 1.7 * sp)} ${f(p[a].x)} ${f(y)}Z" fill="${kl}"/>`; };
      if (aan.has('tempo')) s += S.teken('vol', 2, 15, 7, kl) + S.streep(10, 14, 10, 1, 1.4, kl) + `<text x="17" y="19" style="font-size:16px;font-weight:600;fill:${kl}">= 72</text>`;
      if (aan.has('zacht')) s += S.teken('p', p[0].x - 6, onder(p[0]) + 6, sp, kl) + S.teken('ff', p[14].x - 6, onder(p[14]) + 6, sp, kl);
      if (aan.has('zwel')) { const a = p[8], rij = p.slice(8, 14).filter(q => q.rij === a.rij), z = rij[rij.length - 1], y = onder(a) + 2; s += `<path d="M${f(z.x + 8)} ${f(y - 7)}L${f(a.x)} ${f(y)}L${f(z.x + 8)} ${f(y + 7)}" fill="none" stroke="${kl}" stroke-width="2"/>`; }
      if (aan.has('staccato')) for (let i = 0; i < 8; i++) s += `<circle cx="${f(p[i].x)}" cy="${f(p[i].stok === 'op' ? p[i].y + 1.1 * sp : p[i].y - 1.1 * sp)}" r="${f(sp * 0.24)}" fill="${kl}"/>`;
      if (aan.has('boog')) s += boog(14, 19) + boog(20, 25);
      if (aan.has('fermate')) s += S.teken('fermate', p[31].x - 1.21 * sp, p[31].boven - 0.7 * sp, sp, kl); return s; } });
    [...$('blad-tekens').children].forEach(b => b.setAttribute('aria-pressed', aan.has(b.dataset.k)));
    $('blad-tekst').textContent = laatst ? (aan.has(laatst) ? T[laatst][2] : `${T[laatst][0]} staat uit.`) : 'De rode tekens zijn aanwijzingen voor de speler. Klik er een aan voor uitleg.';
  }
  $('blad-tekens').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; aan.has(k) ? aan.delete(k) : aan.add(k); K.stop(); teken(k); }); S.opnieuw(() => teken());
  K.knop($('hoor-blad'), () => {
    const een = K.rij(lied).map((n, i) => { let v = 1, kort = 0.88; if (aan.has('zacht')) v = i < 14 ? 0.35 : 1.35; if (aan.has('zwel') && i > 7 && i < 14) v = (aan.has('zacht') ? 0.35 : 0.6) + (i - 8) * 0.17; if (aan.has('staccato') && i < 8) kort = 0.32; if (aan.has('boog') && i > 13 && i < 26) kort = i === 19 || i === 25 ? 0.8 : 1.06; const lang = aan.has('fermate') && i === 31 ? 3 : 0; return { ...n, v, kort, d: n.d + lang }; }), eind = Math.max(...een.map(n => n.t + n.d));
    const twee = aan.has('herhaal') ? een.map(n => ({ ...n, t: n.t + eind })) : []; return { noten: [...een, ...twee], bpm: aan.has('tempo') ? 72 : 120, bij: i => S.licht($('p-blad'), i < 0 ? -1 : i % 32) };
  });

  const L = N.LIEDJES, GR = { ode: { s: 29 }, kortjakje: { s: 28 }, jarig: { s: 31 }, jacob: { s: 31 } }, VOOR = { ode: 2, kortjakje: 0, jarig: -1, jacob: -1 }; let rij = ['kortjakje', 'jarig', 'ode', 'jacob'], nr = 0, geraden = false;
  const stuk = () => { const k = rij[nr], l = L[k]; return { noten: N.zet(l.noten, GR[k]), kruisen: VOOR[k], maat: l.maat, opmaat: l.opmaat }; };
  const HINT = { ode: 'Kijk naar het begin: twee keer dezelfde noot, dan stap voor stap omhoog en weer terug.', kortjakje: 'Kijk naar het begin: twee gelijke noten, een grote sprong omhoog, weer twee gelijke.', jarig: 'Het begint met twee korte noten vóór de eerste maatstreep, en telt in drieën.', jacob: 'Dit is niet het begin van het lied, maar de tweede helft. Je ziet vier vlotte achtsten in de eerste maat, en een diepe sprong omlaag aan het eind.' };
  const tekenR = () => S.schrijf($('p-raad'), stuk(), { zwart: !geraden });
  function begin() { geraden = false; tekenR(); $('raad-keus').querySelectorAll('button').forEach(b => { b.disabled = false; b.setAttribute('aria-pressed', false); }); $('raad-tekst').textContent = `Liedje ${nr + 1} van ${rij.length}.`; }
  $('raad-keus').innerHTML = ['ode', 'jacob', 'kortjakje', 'jarig'].map(k => `<button type="button" data-k="${k}">${L[k].naam}</button>`).join('');
  $('raad-keus').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || geraden) return; if (b.dataset.k === rij[nr]) { geraden = true; b.setAttribute('aria-pressed', true); tekenR(); $('raad-tekst').textContent = `Klopt: ${L[rij[nr]].naam} (${L[rij[nr]].wie}). Je hebt een melodie van papier gelezen.${rij[nr] === 'jacob' ? ' Het stuk begint hier bij ‘alle klokken luiden’, niet bij de eerste regel.' : ''}`; } else { b.disabled = true; $('raad-tekst').textContent = 'Nee. ' + HINT[rij[nr]]; } });
  $('raad-volgende').addEventListener('click', () => { nr = (nr + 1) % rij.length; K.stop(); begin(); }); begin(); addEventListener('resize', tekenR);
  K.knop($('hoor-raad'), () => ({ noten: K.rij(stuk().noten), bpm: 120, bij: i => S.licht($('p-raad'), i) }));
})();
