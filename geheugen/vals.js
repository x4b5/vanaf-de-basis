/* Valse herinneringen: twee woordenlijsten met een lokwoord dat er nooit bij stond, en de vraag van Loftus en Palmer. */
(function () {
  'use strict';
  const T = window.Teken, B = window.Bewaar, { $ } = T;
  const LIJST = [{ lok: 'slaap', w: ['bed', 'rust', 'wakker', 'moe', 'droom', 'wekker', 'snurken', 'deken', 'dutje', 'kussen', 'geeuwen', 'nacht'] }, { lok: 'naald', w: ['draad', 'speld', 'naaien', 'scherp', 'punt', 'prik', 'vingerhoed', 'hooiberg', 'doorn', 'injectie', 'spuit', 'breien'] }];
  const VRAGEN = [['bed', 1], ['slaap', 2], ['snurken', 1], ['fornuis', 0], ['wakker', 1], ['ladder', 0], ['naald', 2], ['punt', 1], ['doorn', 1], ['wolk', 0], ['draad', 1], ['gitaar', 0]];
  const s = $('vals-scherm'), knop = $('vals-knop'), ja = $('vals-ja'), nee = $('vals-nee'), tekst = $('vals-tekst'), el = $('p-vals'); let orde = [], i = 0, zei = {}, klaar = false; s.textContent = '…';
  function teken() {
    el.toggleAttribute('hidden', !klaar); if (!klaar) return; const b = T.svg(el, 236), groep = [['Stond erbij', 1, 'vast'], ['Hoort erbij, stond er niet', 2, 'zelf'], ['Stond er niet', 0, 'zelf']]; let t = '', y = 18;
    groep.forEach(([n, g, st]) => { const w = VRAGEN.filter(v => v[1] === g), stap = (b - 20) / 6; t += T.zeg(n, 0, y, { vet: 1 }); w.forEach(([v], k) => { const x = 12 + k * stap, op = zei[v]; t += T.draad([x, y + 22], [x + stap * 0.7, y + 22], op ? st : 'kwijt', 6) + T.knoop(x, y + 22, 7) + T.zeg(v, x - 6, y + 48, { maat: b < 480 ? 11.5 : 14 }); }); y += 80; }); el.innerHTML = t;
  }
  const vraag = () => { s.textContent = orde[i][0]; tekst.textContent = `${i + 1} van 12. Stond dit woord in een van de lijsten?`; };
  const kies = a => { zei[orde[i][0]] = a; if (++i < 12) return vraag(); ja.disabled = nee.disabled = true; knop.disabled = false; knop.textContent = 'Opnieuw'; s.textContent = '…'; klaar = true; teken();
    const lok = ['slaap', 'naald'].filter(w => zei[w]), goed = VRAGEN.filter(v => v[1] === 1 && zei[v[0]]).length; B.zet('lok', lok.length); tekst.innerHTML = `${lok.length ? `Je herkende <b>${lok.join(' en ')}</b>. ${lok.length > 1 ? 'Die stonden' : 'Dat woord stond'} er niet bij.` : 'Je trapte er niet in: <b>slaap</b> en <b>naald</b> stonden er niet bij. Dat lukt niet iedereen, zeker niet zonder waarschuwing.'} Van de woorden die er wel stonden, herkende je er ${goed} van de 6. In de tekening is een rode draad een woord dat je terecht herkende, een blauwe een woord dat er niet stond maar volgens jou wel, en een grijze een woord waarbij je nee zei.`; };
  ja.addEventListener('click', () => kies(true)); nee.addEventListener('click', () => kies(false));
  knop.addEventListener('click', async () => { knop.disabled = true; klaar = false; teken(); zei = {}; i = 0; orde = T.schud(VRAGEN); for (const [n, l] of LIJST.entries()) { tekst.textContent = `Lijst ${n + 1} van 2. Lees elk woord rustig.`; await T.pauze(700); await T.toon(s, l.w, 1300, 200); } tekst.textContent = 'Even wachten.'; await T.pauze(2500); ja.disabled = nee.disabled = false; vraag(); });
  T.opnieuw(teken);

  /* ---- hetzelfde filmpje, een ander werkwoord ---- */
  const W = [['Raakten elkaar', 'contacted', 31.8], ['Botsten', 'hit', 34], ['Bonkten tegen elkaar', 'bumped', 38.1], ['Knalden op elkaar', 'smashed', 40.5]], a = $('p-auto'); let k = 3; const KM = 1.609;
  const auto = () => { const b = T.svg(a, 150), v = W[k][2] * KM, x0 = 10, x1 = b - 10, x = q => x0 + (x1 - x0) * (q - 40) / 35, wagen = (x, r, kl) => `<g transform="translate(${T.f(x)} 64) scale(${r} 1)">${T.vlak('M0 0h-70q-8 0 -8 -10v-12q0 -8 12 -9l10 -17h32l14 17q10 1 10 10Z', kl, T.INK, 2.5)}${T.stip(-18, 0, 9, T.INK)}${T.stip(-58, 0, 9, T.INK)}</g>`; const m = b / 2;
    a.innerHTML = wagen(m - 6, 1, '#bfe3f0') + wagen(m + 6, -1, '#ffe0b8') + (k > 1 ? T.lijn(`M${m} 6v14M${m - 22} 10l8 12M${m + 22} 10l-8 12`, T.ROOD, 4) : '') + T.lijn(`M${x0} 108H${x1}`, '#9aa8b5', 2) + [40, 50, 60, 70].map(q => T.lijn(`M${x(q)} 102v12`, '#9aa8b5', 2) + T.zeg(`${q}`, x(q), 134, { anker: q === 40 ? 'start' : 'middle', maat: 13 })).join('') + T.zeg('km/u', x1, 134, { anker: 'end', maat: 13 }) + T.stip(x(v), 108, 10, T.GEEL, T.INK, 2.5) + T.zeg(T.getal(v), x(v) + 15, 98, { vet: 1, maat: 17 });
    $('auto-tekst').textContent = `“Hoe hard reden de auto’s ongeveer toen ze ${['elkaar raakten', 'botsten', 'tegen elkaar bonkten', 'op elkaar knalden'][k]}?” Gemiddeld antwoord: ${T.getal(v)} kilometer per uur. De filmpjes waren voor iedereen gelijk.`; };
  T.keuze($('auto-keus'), W.map(w => w[0]), i2 => { k = i2; auto(); }, 3); T.opnieuw(auto);
})();
