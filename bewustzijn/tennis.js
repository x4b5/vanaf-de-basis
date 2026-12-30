/* Ja is tennissen, nee is door je huis lopen. Zes gespeelde patiënten in de scanner. */
(function () {
  'use strict';
  const { $, INK, VOL, BLEEK, svg, zeg, lijn, balk, stip, kromme, opnieuw, getal, schud } = window.Teken, M = window.Model;
  const tekst = $('tennis-tekst'), min = $('tennis-min'), knoppen = [...document.querySelectorAll('[data-lees]')], volg = $('tennis-volg');
  let lijst = [], nr = -1, data = null, zaad = 1, toont = false, goed = 0;
  const VRAGEN = ['Heb je een broer?', 'Heet je vader Thomas?', 'Ben je weleens in Amerika geweest?', 'Heb je zussen?', 'Is het nu avond?', 'Heb je pijn?'];
  const maak = () => { data = M.scan(lijst[nr].waar, +min.value, M.toeval(zaad), 1, 1.5); };
  function plaat() {
    const el = $('p-tennis'), h = 290, B = svg(el, h); $('o-tennis-min').textContent = min.value + (min.value === '1' ? ' minuut' : ' minuten');
    if (!data) { el.innerHTML = balk(0, 0, B, h, '#fff') + zeg('Hier komt de scan', B / 2, h / 2, { anker: 'middle', maat: 17 }); return; }
    const N = data.bewegen.length, rij = (v, y, naam) => { const X = i => i / (N - 1) * (B - 4) + 2, Y = q => y + 62 - q * 26; let s = ''; for (let i = 0; i < N; i += 20) s += balk(X(i), y + 8, X(Math.min(N - 1, i + 10)) - X(i), 104, BLEEK); return s + zeg(naam, 0, y, { vet: 1 }) + lijn(kromme(v.map((q, i) => [X(i), Math.max(y + 8, Math.min(y + 114, Y(q)))])), INK, 2.2); };
    el.innerHTML = rij(data.bewegen, 16, 'Bewegingsgebied (tennis: ja)') + rij(data.plek, 156, 'Plekgebied (door je huis lopen: nee)');
  }
  function volgende() {
    if (nr === 5) { lijst = []; nr = -1; }
    if (!lijst.length) { lijst = schud(['ja', 'ja', 'nee', 'nee', 'stil', 'weg']).map((waar, i) => ({ waar, vraag: VRAGEN[i] })); goed = 0; }
    nr++; zaad = Math.floor(Math.random() * 1e6); maak(); toont = false; knoppen.forEach(k => { k.disabled = false; k.setAttribute('aria-pressed', 'false'); }); volg.disabled = true; min.disabled = false;
    tekst.textContent = `Patiënt ${nr + 1} van 6. De vraag: “${lijst[nr].vraag}” In de gele stukken klinkt “denk”, daartussen “rust”. Wat lees jij?`; plaat();
  }
  volg.addEventListener('click', volgende); min.addEventListener('input', () => { if (nr >= 0 && !toont) maak(); plaat(); });
  knoppen.forEach(k => k.addEventListener('click', () => {
    if (nr < 0 || toont) return; toont = true; k.setAttribute('aria-pressed', 'true'); knoppen.forEach(b => { b.disabled = true; }); volg.disabled = false; min.disabled = true;
    const w = lijst[nr].waar, l = k.dataset.lees, a = M.verschil(data.bewegen), b = M.verschil(data.plek), ok = l === w || (l === 'geen' && (w === 'stil' || w === 'weg')); if (ok) goed++;
    tekst.textContent = (w === 'ja' || w === 'nee' ? (ok ? `Goed gelezen: deze patiënt dacht “${w}”.` : l === 'geen' ? `Deze patiënt antwoordde “${w}”, maar jij zag het niet. Met meer minuten steekt het signaal beter boven de ruis uit.` : `Mis: deze patiënt dacht “${w}”. Je las een antwoord in de ruis.`)
      : (ok ? 'Er was inderdaad geen antwoord. ' : 'Je las een antwoord in de ruis: er was er geen. ') + (w === 'stil' ? 'Deze patiënt is op andere momenten wel bij bewustzijn, maar sliep tijdens de scan. Dat kun je hier niet zien.' : 'Deze patiënt maakte niets mee. Dat kun je hier niet zien, want slapen geeft hetzelfde plaatje.')) + ` (Meetwaarde: tennis ${getal(a, 1)}, huis ${getal(b, 1)}; boven de 3 is toeval onwaarschijnlijk.)`;
    if (nr === 5) { tekst.textContent += ` Je las er ${goed} van de 6 goed.`; volg.textContent = 'Zes nieuwe patiënten'; window.Bewaar.zet('tennis', goed); } else volg.textContent = 'Volgende patiënt';
  }));
  opnieuw(plaat);
})();
