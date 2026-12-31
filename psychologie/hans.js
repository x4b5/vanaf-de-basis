/* Kluge Hans: het paard tikt, de vraagsteller verraadt het antwoord. Percentages uit Pfungst (1907). */
(function () {
  'use strict';
  const svg = document.getElementById('hans-svg'), keus = document.getElementById('hans-keus'), vraag = document.getElementById('hans-vraag'), uit = document.getElementById('hans-tekst'); if (!svg) return;
  const M = [
    { n: 'Vraagsteller weet het antwoord', p: 98, weet: 1, ziet: 1, t: 'In de echte proef moest Hans het getal tikken dat op een kaart stond. Kende de vraagsteller dat getal, dan had Hans het 98 van de 100 keer goed. Kijk nog eens, maar dan naar de man: bij het goede getal gaat zijn hoofd een stukje omhoog.' },
    { n: 'Vraagsteller weet het niet', p: 8, weet: 0, ziet: 1, t: 'In de echte proef liet de vraagsteller Hans een kaart met een getal zien, zonder er zelf naar te kijken. Hans tikte toen maar 8 van de 100 keer het goede getal. De man kan niets verraden, dus het paard tikt te lang door.' },
    { n: 'Hans kan hem niet zien', p: 6, weet: 1, ziet: 0, t: 'Met kleppen naast zijn ogen had Hans het 6 van de 100 keer goed. Zag hij de man wel, dan was dat in deze reeks 89. De man beweegt zijn hoofd nog steeds, maar Hans ziet het niet.' }];
  const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let m = 0, a = 3, b = 4, tel = 0, op = 0, klok = 0, klaar = false;
  function teken() {
    const k = M[m], weg = (vink, tk) => tk;
    const been = op ? 'M196 172L176 188L190 204' : 'M196 172L194 200L194 226';
    let h = `<rect width="520" height="260" rx="14" fill="#eef1cf"/><path d="M0 228H520V246Q520 260 506 260H14Q0 260 0 246Z" fill="#c9b98a"/>`;
    // paard, kijkt naar rechts
    h += `<g fill="#8a5a38" stroke="#16303a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M44 118Q22 140 26 188" fill="none" stroke-width="9"/><path d="M62 170V226M88 172V226M176 172V226" fill="none" stroke-width="13"/><path d="${been}" fill="none" stroke-width="13"/><path d="M40 134Q44 106 84 108Q130 114 168 104L212 48Q222 32 240 38L282 68Q292 78 282 88Q268 94 248 82L226 124Q216 164 196 176Q120 190 60 178Q38 164 40 134Z"/><path d="M168 104L212 48Q200 56 188 54Q180 78 160 92Z" fill="#16303a"/><path d="M222 38L222 18L236 36Z"/></g><circle cx="246" cy="56" r="4" fill="#16303a"/>`;
    if (!k.ziet) h += `<path d="M236 44L262 50L258 74L234 68Z" fill="#16303a"/>`;
    // vraagsteller
    const kop = k.weet ? tel >= a + b ? 0 : 1 : 1;
    h += `<path d="M396 228L402 150Q404 118 432 118Q460 118 462 150L468 228Z" fill="#2f7f8c" stroke="#16303a" stroke-width="3"/><g transform="translate(428 ${kop ? 96 : 86}) rotate(${kop ? -16 : 0})"><path d="M-24 2Q-26 -30 4 -32Q32 -30 28 0Q26 26 4 28Q-10 28 -14 18L-28 12Z" fill="#f0c9a4" stroke="#16303a" stroke-width="3" stroke-linejoin="round"/><path d="M-30 -20H34L22 -26V-46H-14V-26Z" fill="#16303a"/><circle cx="-12" cy="-4" r="3" fill="#16303a"/></g>`;
    if (k.weet && tel >= a + b) h += `<path d="M484 92v-26m-9 9l9-10l9 10" fill="none" stroke="#b3202c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    h += `<g><rect x="296" y="24" width="86" height="62" rx="12" fill="#fff" stroke="#16303a" stroke-width="3"/><text x="339" y="68" text-anchor="middle" style="font-weight:600;font-size:38px" fill="#16303a">${tel}</text></g><text x="339" y="106" text-anchor="middle" style="font-size:16px" fill="#16303a">tikken</text>`;
    svg.innerHTML = h; keus.querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-pressed', i === m));
  }
  function start(i) {
    clearInterval(klok); m = i; a = 2 + Math.floor(Math.random() * 4); b = 2 + Math.floor(Math.random() * 4); tel = 0; op = 0;
    const goed = a + b, k = M[m], stop = k.weet && k.ziet ? goed : goed + 2 + Math.floor(Math.random() * 4);
    vraag.textContent = `“Hans, hoeveel is ${a} plus ${b}?”`; uit.textContent = 'Hans tikt …';
    const af = () => { uit.textContent = `Hans stopt bij ${stop}. ${stop === goed ? 'Goed!' : 'Fout.'} ${k.t}`; };
    if (stil) { tel = stop; teken(); af(); return; }
    teken(); klok = setInterval(() => { op = !op; if (!op) tel++; teken(); if (tel >= stop && !op) { clearInterval(klok); af(); } }, 230);
  }
  M.forEach((k, i) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = k.n; x.addEventListener('click', () => start(i)); keus.append(x); });
  vraag.textContent = '“Hans, hoeveel is 3 plus 4?”'; uit.textContent = 'Kies een situatie en tel de tikken mee.'; teken(); keus.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', false));
})();
