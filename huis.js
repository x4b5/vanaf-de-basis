/* Het opengewerkte huis op de voorpagina. Nieuw onderwerp erbij? Zet een regel in PLEKKEN:
   x en y zijn de plek in de tekening van 1200 bij 640; de kleur komt van .kleur-<id> in style.css. */
const PLEKKEN = [
  { id: 'saldering', x: 446, y: 134, naam: 'Zonnepanelen', vraag: 'Waarom mocht je je stroom gratis terughalen?', onderwerp: 'saldering', url: 'saldering/' },
  { id: 'batterij', x: 182, y: 424, naam: 'Batterij in de schuur', vraag: 'Waarom is hij in de zomer te klein en in de winter leeg?', onderwerp: 'de thuisbatterij', url: 'thuisbatterij/' },
  { id: 'ai', x: 484, y: 270, naam: 'Computer', vraag: 'Wat doe je als je de regels niet kunt opschrijven?', onderwerp: 'AI', url: 'https://x4b5.github.io/ai-vanaf-de-basis/' },
  { id: 'cs', x: 640, y: 244, naam: 'Lamp', vraag: 'Hoe kan een schakelaar optellen?', onderwerp: 'computer science', url: 'computerscience/' },
  { id: 'dag', x: 716, y: 256, naam: 'Slaapkamerraam', vraag: 'Waarom blijft het na de kortste dag ’s ochtends nog donker?', onderwerp: 'de kortste dag', url: 'kortste-dag/' },
  { id: 'economie', x: 462, y: 436, naam: 'Spaarpot', vraag: 'Waar komt nieuw geld vandaan?', onderwerp: 'economie', url: 'https://x4b5.github.io/economie-vanaf-de-basis/' },
  { id: 'toepassen', x: 542, y: 452, naam: 'Briefje op de koelkast', vraag: 'Hoe werk je een nieuwe collega in die Claude heet?', onderwerp: 'werken met Claude', url: 'ai-toepassen/' },
  { id: 'mcp', x: 690, y: 462, naam: 'Telefoon aan de lader', vraag: 'Hoe komt AI met één stekker bij al je apps?', onderwerp: 'MCP', url: 'mcp/' },
  { id: 'straks', x: 1052, y: 262, naam: 'Hoogspanningsmast', vraag: 'Waarom sta je in de rij voor stroom?', onderwerp: 'wat eraan komt', url: 'ontwikkelingen/' },
  { id: 'git', x: 565, y: 160, naam: 'Dozen op zolder', vraag: 'Hoe haal je een oude versie terug?', onderwerp: 'Git en GitHub', url: 'git/' },
  { id: 'veilig', x: 815, y: 506, naam: 'Slot op de voordeur', vraag: 'Elk account is een deur. Welke staan er bij jou open?', onderwerp: 'digitale veiligheid', url: 'digitale-veiligheid/' },
];

const huis = document.getElementById('huis');
const uur = document.getElementById('uur');
const kaart = document.getElementById('huis-kaart');
const NS = 'http://www.w3.org/2000/svg';

/* zonsopkomst en zonsondergang in Utrecht op 21 december, in uren */
const OP = 8.77, ONDER = 16.5;
const tijd = u => String(Math.floor(u)).padStart(2, '0') + ':' + String(Math.round((u % 1) * 60)).padStart(2, '0');
const meng = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ') + ')';

function toonUur() {
  const u = Number(uur.value);
  /* licht loopt van 0 (nacht) naar 1 (midden op de dag); gloed is het oranje rond op- en ondergang */
  const licht = Math.max(0, Math.min(1, Math.min(u - (OP - .8), ONDER + .8 - u) / 1.8));
  const gloed = Math.max(0, 1 - Math.min(Math.abs(u - OP), Math.abs(u - ONDER)) / 1.3);
  const deel = (u - OP) / (ONDER - OP);
  const zonOp = deel > 0 && deel < 1;
  const s = huis.style;
  s.setProperty('--lucht', meng([20, 23, 58], [143, 205, 240], licht));
  s.setProperty('--horizon', meng(licht > .05 ? [92, 92, 150] : [38, 42, 99], gloed > .05 ? [255, 176, 120] : [222, 241, 250], Math.max(licht, gloed)));
  s.setProperty('--nacht', (1 - licht).toFixed(2));
  s.setProperty('--lamp', licht > .75 ? 0 : 1);
  const zon = huis.querySelector('#zon');
  zon.setAttribute('cx', 90 + deel * 1020);
  zon.setAttribute('cy', 420 - Math.sin(Math.PI * deel) * 300);
  zon.style.opacity = zonOp ? 1 : 0;
  huis.querySelector('#maan').style.opacity = 1 - licht;
  huis.classList.toggle('levert', zonOp && licht > .5);
  huis.classList.toggle('vraagt', !(zonOp && licht > .5));
  document.getElementById('o-uur').textContent = tijd(u);
  document.getElementById('huis-tekst').textContent =
    zonOp && licht > .5 ? 'De panelen leveren. Wat je over hebt, stroomt naar buiten.'
      : u < OP ? 'De zon is nog niet op. Alle stroom komt van het net.'
        : u > ONDER ? 'De zon is onder, om half vijf al. Alle stroom komt weer van het net.'
          : 'De zon staat laag. De panelen doen nog bijna niets.';
}

function kies(p) {
  huis.querySelectorAll('.plek').forEach(k => k.setAttribute('aria-pressed', k.dataset.id === p.id));
  kaart.className = 'huis-kaart kleur-' + p.id;
  kaart.innerHTML = '<p class="hk-naam"></p><p class="hk-vraag"></p><a class="knop"></a>';
  kaart.querySelector('.hk-naam').textContent = p.naam;
  kaart.querySelector('.hk-vraag').textContent = p.vraag;
  const a = kaart.querySelector('a');
  a.href = p.url;
  a.textContent = 'Naar ' + p.onderwerp;
}

PLEKKEN.forEach(p => {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('class', 'plek kleur-' + p.id);
  g.setAttribute('transform', `translate(${p.x} ${p.y})`);
  g.setAttribute('role', 'button');
  g.setAttribute('tabindex', '0');
  g.setAttribute('aria-label', p.naam + ': ' + p.onderwerp);
  g.dataset.id = p.id;
  g.innerHTML = '<circle class="raak" r="46"/><circle class="golf" r="20"/><circle class="stip" r="17"/><path class="plus" d="M-7 0H7M0 -7V7"/>';
  g.addEventListener('click', () => kies(p));
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kies(p); } });
  huis.append(g);
});
uur.addEventListener('input', toonUur);
toonUur();
kies(PLEKKEN[0]);
/* op een telefoon is de tekening breder dan het scherm: begin bij het huis zelf */
const rand = huis.parentElement;
rand.scrollLeft = (rand.scrollWidth - rand.clientWidth) * .42;
