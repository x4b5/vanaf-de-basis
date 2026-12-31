/* Het bericht zonder L. Een kleine Enigma zoals de Italiaanse marine had: drie rollen, een spiegel, geen stekkers. De bedrading is die van de Duitse rollen I, II en III met spiegel B,
   want het gaat om de bouwfout, en die zit in elke Enigma met zo'n spiegel. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), svg = $('mav-svg'); if (!svg) return;
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', W = ['EKMFLGDQVZNTOWYHXUSPAIBRCJ', 'AJDKSIRUXBLHWTMCQGZNPYFVOE', 'BDFHJLCPRTXVZNYEIWGAKMUSQO'].map(w => [...w].map(c => A.indexOf(c))), T = [16, 4, 21], SP = [...'YRUHQSLDPXNGOKMIEBFZCWVJAT'].map(c => A.indexOf(c)), m = x => ((x % 26) + 26) % 26;
  const TERUG = W.map(w => w.reduce((o, v, i) => (o[v] = i, o), []));
  function versleutel(t) {
    const p = [0, 0, 0].map(() => Math.floor(Math.random() * 26));
    return t.map(c => { if (p[1] === T[1]) { p[0] = m(p[0] + 1); p[1] = m(p[1] + 1); } else if (p[2] === T[2]) p[1] = m(p[1] + 1); p[2] = m(p[2] + 1);
      let x = c; for (let i = 2; i >= 0; i--) x = m(W[i][m(x + p[i])] - p[i]); x = SP[x]; for (let i = 0; i < 3; i++) x = m(TERUG[i][m(x + p[i])] - p[i]); return x; });
  }
  const ZIN = 'MORGENVROEGVAARTHETKONVOOIMETZESSCHEPENUITNAPELSNAARHETOOSTENDEKRUISERSBLIJVENINDEHAVENWACHTENOPNIEUWEBEVELENVANDESTAFWEERBERICHTVOLGTVANAVONDOMACHTUURBEVESTIGONTVANGSTPERRADIOENMELDALLEWIJZIGINGENDIRECT';
  const N = ZIN.length; let lui = false, letter = 11, keer = 0, brief = [], gok = -1;
  function nieuw(l) { lui = l; gok = -1; if (l) letter = keer++ ? Math.floor(Math.random() * 26) : 11; brief = versleutel(l ? Array(N).fill(letter) : [...ZIN].map(c => A.indexOf(c))); teken(); }
  function teken() {
    const n = Array(26).fill(0); brief.forEach(c => n[c]++); const top = Math.max(...n);
    let h = '<rect width="400" height="196" rx="8" fill="#f6f1de"/>'; n.forEach((v, i) => { const x = 10 + i * 14.7, y = 118 * v / top; h += `<rect x="${x}" y="${142 - y}" width="11.6" height="${y}" fill="#e8743b"/><text x="${x + 5.8}" y="160" text-anchor="middle" style="font-size:14px;font-weight:700">${A[i]}</text>${gok === i ? `<rect x="${x - 2}" y="146" width="15.6" height="19" fill="none" stroke="#1b2333" stroke-width="2.5"/>` : ''}`; });
    h += `<text x="10" y="186" style="font-size:14px">hoe vaak elke letter in het geheim staat</text>`; svg.innerHTML = h;
    $('mav-brief').textContent = brief.map(c => A[c]).join('').match(/.{1,5}/g).join(' ');
    document.querySelectorAll('[data-mav]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.mav === 'lui') === lui));
    $('mav-abc').hidden = !lui; $('mav-abc').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', gok === i));
    $('mav-tekst').textContent = !lui ? `Een gewoon bericht van ${N} letters. De verschillen tussen de balken zijn toeval en zeggen niets over de tekst. Vrijwel altijd komt elke letter van het alfabet wel een paar keer voor.` : gok < 0 ? 'Er is iets raars aan dit bericht. Welke toets hield de afzender steeds ingedrukt?' : gok === letter ? `Ja: ${N} keer de ${A[letter]}. Een Enigma maakt van een ${A[letter]} nooit een ${A[letter]}, dus is dat de enige die ontbreekt. Je kent nu het hele bericht, letter voor letter. Daarmee zijn de draden in de rollen af te leiden.` : `De ${A[gok]} staat er ${n[gok]} keer. Die kan het niet zijn, want een letter wordt nooit zichzelf. Welke staat er nul keer?`;
  }
  [...A].forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.addEventListener('click', () => { gok = i; teken(); }); $('mav-abc').append(b); });
  document.querySelectorAll('[data-mav]').forEach(b => b.addEventListener('click', () => nieuw(b.dataset.mav === 'lui')));
  keer = 0; nieuw(false); keer = 0;
})();
