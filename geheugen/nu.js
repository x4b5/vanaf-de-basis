/* Werkgeheugen: een groeiende rij cijfers, twaalf letters in goede en slechte stukken, en gekleurde knopen (veranderde er een?). */
(function () {
  'use strict';
  const T = window.Teken, M = window.Model, B = window.Bewaar, { $ } = T;

  /* ---- cijferrij ---- */
  const scherm = $('span-scherm'), inp = $('span-in'), knop = $('span-knop'), tekst = $('span-tekst'), beeld = $('p-span'); let n = 4, fout = 0, best = 0, rij = '', fase = 'klaar';
  const teken = () => { const b = T.svg(beeld, 62), k = 12, s = (b - 24) / (k - 1); let t = ''; for (let i = 0; i < k; i++) { if (i < k - 1) t += T.draad([12 + i * s, 20], [12 + (i + 1) * s, 20], i + 1 < best ? 'vast' : 'stil', 6); } for (let i = 0; i < k; i++) t += T.knoop(12 + i * s, 20, i < best ? 10 : 7, i < best ? T.INK : '#b9c7c9') + T.zeg(i + 1, 12 + i * s, 50, { anker: 'middle', vet: i + 1 === best }); beeld.innerHTML = t; };
  async function ronde() {
    fase = 'toon'; knop.disabled = true; inp.disabled = true; inp.value = ''; tekst.textContent = `${n} cijfers. Kijk.`;
    rij = ''; while (rij.length < n) { const c = String(Math.floor(Math.random() * 10)); if (c !== rij.at(-1)) rij += c; }
    await T.pauze(500); await T.toon(scherm, [...rij], 700, 200); scherm.textContent = '?'; inp.disabled = false; inp.focus({ preventScroll: true }); fase = 'typ'; knop.disabled = false; knop.textContent = 'Nakijken'; tekst.textContent = 'Typ ze in dezelfde volgorde.';
  }
  function kijkna() {
    const ok = inp.value.replace(/\D/g, '') === rij; scherm.textContent = rij; inp.disabled = true; fase = 'klaar';
    if (ok) { best = Math.max(best, n); n++; fout = 0; } else fout++;
    if (fout >= 2 || n > 12) { const u = best; tekst.textContent = u ? `Jouw rij is ${u} cijfers lang. ${u < 5 ? 'Dat is aan de korte kant. Even afgeleid zijn is al genoeg om een cijfer te missen.' : u <= 9 ? 'De meeste volwassenen komen tussen de vijf en negen uit.' : 'Dat is lang. Waarschijnlijk maakte je groepjes, en dat is precies de truc hieronder.'}` : 'Dat ging mis. Probeer het nog eens als het rustig is.'; if (u) B.zet('span', u); n = 4; fout = 0; knop.textContent = 'Opnieuw'; }
    else { tekst.textContent = ok ? 'Klopt. Nu een langer rijtje.' : 'Niet goed. Je krijgt nog één kans met dit aantal.'; knop.textContent = 'Volgende rij'; }
    teken();
  }
  const stap = () => fase === 'typ' ? kijkna() : (n === 4 && !fout && (best = 0), ronde());
  $('span-form').addEventListener('submit', e => { e.preventDefault(); if (fase !== 'toon') stap(); });
  best = B.get('span') || 0; T.opnieuw(teken); scherm.textContent = '…';

  /* ---- twaalf letters, twee keer ---- */
  const RONDES = [{ toon: 'NO SBT WK LMA PK', goed: 'NOSBTWKLMAPK' }, { toon: 'VVV CAO GFT PVC', goed: 'VVVCAOGFTPVC' }]; let r = 0; const punten = [];
  const ls = $('brok-scherm'), li = $('brok-in'), lk = $('brok-knop'), lt = $('brok-tekst'); let lf = 'klaar'; ls.textContent = '…';
  $('brok-form').addEventListener('submit', async e => {
    e.preventDefault(); if (lf === 'toon') return;
    if (lf === 'typ') {
      punten[r] = M.rij(li.value, RONDES[r].goed); li.disabled = true; ls.textContent = RONDES[r].toon; lf = 'klaar';
      if (r === 0) { lt.textContent = `${punten[0]} van de 12 in de goede volgorde. Nu twaalf andere letters.`; r = 1; lk.textContent = 'Tweede rij'; }
      else { lt.innerHTML = `Eerst ${punten[0]}, nu ${punten[1]} van de 12. ${punten[1] > punten[0] ? 'Het zijn evenveel letters, even lang getoond.' : 'Bij de meeste mensen gaat de tweede rij beter.'} De tweede rij was opgeknipt in afkortingen die je al kende: vier stukken in plaats van twaalf. De eerste rij bestond ook uit afkortingen, <b>NOS BTW KLM APK</b>, maar dan verkeerd geknipt.`; B.zet('brok', punten); r = 0; lk.textContent = 'Opnieuw'; }
      return;
    }
    lf = 'toon'; lk.disabled = true; li.disabled = true; li.value = ''; lt.textContent = 'Kijk, vier seconden.'; ls.textContent = RONDES[r].toon; await T.pauze(4000); ls.textContent = '?'; await T.pauze(1500);
    li.disabled = false; li.focus({ preventScroll: true }); lk.disabled = false; lk.textContent = 'Nakijken'; lt.textContent = 'Typ wat je nog weet.'; lf = 'typ';
  });

  /* ---- veranderde er een knoop? (Luck en Vogel) ---- */
  const kl = ['#d42a48', '#3568d4', '#ffcf4a', '#2f9e6b', '#8a4bc9', '#f08a34', '#1b2240'], ks = $('p-kleur'), kt = $('kleur-tekst'), kb = $('kleur-knop'), ja = $('kleur-ja'), nee = $('kleur-nee'); let proef = [], i = 0, tel, vakjes = [], wacht = false;
  const zetKleur = lijst => { const b = T.svg(ks, 210); ks.innerHTML = T.balk(0, 0, b, 210, '#edf6f3', 10) + (lijst || []).map(v => T.stip(v.x * b, v.y * 210, 15, v.k)).join('') + (lijst ? '' : T.zeg('+', b / 2, 112, { anker: 'middle', maat: 26 })); };
  async function kleurRonde() {
    const p = proef[i]; ja.disabled = nee.disabled = true; kt.textContent = `${i + 1} van ${proef.length}`; zetKleur(null); await T.pauze(600);
    const plek = T.schud(Array.from({ length: 15 }, (_, j) => j)).slice(0, p.N); vakjes = plek.map(j => ({ x: 0.12 + (j % 5) * 0.19, y: 0.2 + Math.floor(j / 5) * 0.3, k: kl[Math.floor(Math.random() * kl.length)] }));
    zetKleur(vakjes); await T.pauze(350); zetKleur(null); await T.pauze(900);
    if (p.anders) { const v = vakjes[Math.floor(Math.random() * p.N)]; v.k = T.schud(kl.filter(c => c !== v.k))[0]; }
    zetKleur(vakjes); ja.disabled = nee.disabled = false; wacht = true;
  }
  const kies = zei => { if (!wacht) return; wacht = false; const p = proef[i], c = tel[p.N]; if (p.anders) { c.na++; c.h += zei; } else { c.ng++; c.f += zei; } if (++i < proef.length) return kleurRonde(); ja.disabled = nee.disabled = true; kb.disabled = false; const K = N => M.cowanK(N, tel[N].h / tel[N].na, tel[N].f / tel[N].ng); kt.textContent = `Van vier rondjes onthield je er ongeveer ${T.getal(K(4), 1)}, van acht rondjes ongeveer ${T.getal(K(8), 1)}. Dat is de K uit de formule hieronder. In onderzoek blijft K bij jongvolwassenen rond de drie à vier steken, ook als ze er acht te zien krijgen. Twintig rondes is weinig, dus jouw getal is een ruwe schatting.`; };
  ja.addEventListener('click', () => kies(1)); nee.addEventListener('click', () => kies(0));
  kb.addEventListener('click', () => { proef = T.schud([4, 8].flatMap(N => [0, 1].flatMap(a => Array.from({ length: 5 }, () => ({ N, anders: a }))))); i = 0; tel = { 4: { h: 0, f: 0, na: 0, ng: 0 }, 8: { h: 0, f: 0, na: 0, ng: 0 } }; kb.disabled = true; kleurRonde(); });
  T.opnieuw(() => zetKleur(vakjes.length ? vakjes : null));
})();
