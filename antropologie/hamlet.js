/* Hamlet bij de Tiv, naar Laura Bohannan, Shakespeare in the Bush (Natural History, 1966). De antwoorden van de oudsten zijn ingekort en vertaald. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), svg = $('ham-svg'); if (!svg) return;
  const R = [
    ['De dode koning verschijnt ’s nachts aan zijn zoon Hamlet.', ['Dat was hij niet: doden lopen niet', 'Een geest. Griezelig, maar het kan', 'Hij wil begraven worden'], 0, '‘Onmogelijk.’ Een dode kan niet lopen. Het was een teken, gestuurd door een heks.', 'geest', 'voorteken van een heks'],
    ['Zijn moeder trouwt binnen een maand met de broer van de dode.', ['Schandalig snel', 'Goed gedaan van die broer', 'Ze had moeten vluchten'], 1, '‘Hij deed er goed aan.’ De jongere broer trouwt met de weduwe en zorgt voor de kinderen. Zo hoort het.', 'schande', 'plicht'],
    ['Hamlet wil zijn vader wreken en zijn oom doden.', ['Dapper: hij zoekt recht', 'Hij moet het in het geheim doen', 'Dat mag nooit: de oom is zijn oudere'], 2, 'Geen man mag geweld gebruiken tegen een oudere verwant. Hamlet had de leeftijdsgenoten van zijn vader moeten vragen.', 'recht zoeken', 'misdaad'],
    ['Polonius, de raadsheer van de nieuwe koning, luistert Hamlet af van achter een gordijn. Hamlet hoort iets en steekt hem dood.', ['Arme Polonius', 'Dom van Polonius: hij had moeten roepen', 'Hamlet moet de familie betalen'], 1, 'Elk kind weet dat je roept: ‘Ik ben het!’ Bohannan had van het gordijn een kleed gemaakt, en ritselen achter een kleed klinkt voor een jager als wild.', 'moord', 'jachtongeluk'],
    ['Ophelia, de dochter van Polonius en de geliefde van Hamlet, wordt gek en verdrinkt.', ['Door hekserij', 'Van verdriet', 'Door een ongeluk'], 0, 'Alleen hekserij maakt iemand gek, en alleen heksen laten mensen verdrinken. Water zelf doet niemand kwaad, dat drink je.', 'verdriet', 'hekserij']];
  let i = 0, gekozen = -1, goed = 0;
  // een vuur met luisteraars; wie het met jou oneens is, steekt een arm op
  function vuur() {
    const op = gekozen >= 0; let h = '<rect width="400" height="250" rx="12" fill="#1f2344"/><path d="M0 206Q200 184 400 206V250H0Z" fill="#7c4a3a"/><path d="M0 40H400" stroke="#1f2344"/>';
    for (let k = 0; k < 26; k++) h += `<path d="M${(k * 53) % 400} ${8 + (k * 31) % 46}v7" stroke="#8f9bd0" stroke-width="1.5" opacity=".7"/>`;
    const mens = (x, y, s, kl, arm) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-34" r="10" fill="#5b3524"/><path d="M-15 8Q-15 -22 0 -22T15 8Z" fill="${kl}"/>${arm ? '<path d="M11 -14L24 -38" stroke="#5b3524" stroke-width="6" stroke-linecap="round"/>' : ''}</g>`;
    [[42, '#dba4ae'], [92, '#ffd84a'], [142, '#0b7f8c'], [262, '#e8743b'], [312, '#dba4ae'], [360, '#ffd84a']].forEach(([x, kl], k) => { h += mens(x, 202 - (k % 2) * 5, 1, kl, op && k !== 2 && gekozen !== R[i][2]); });
    h += `<g transform="translate(202 206)"><path d="M-20 4L18 -4M-18 -4L20 4" stroke="#3d2418" stroke-width="6" stroke-linecap="round"/><path d="M-13 -2Q-16 -22 -3 -38Q-2 -24 6 -30Q16 -16 12 -2Z" fill="#f08a2b"/><path d="M-6 -2Q-8 -14 1 -22Q8 -12 6 -2Z" fill="#ffd84a"/></g>`;
    if (op) h += `<rect x="16" y="66" width="174" height="62" rx="10" fill="#fff"/><rect x="210" y="66" width="174" height="62" rx="10" fill="#ffd84a"/><text x="28" y="88" style="font-size:14px;fill:#1f2344">Bij Shakespeare</text><text x="28" y="112" style="font-size:16px;font-weight:600;fill:#1f2344">${R[i][4]}</text><text x="222" y="88" style="font-size:14px;fill:#1f2344">Bij de Tiv</text><text x="222" y="112" style="font-size:${R[i][5].length > 18 ? 14 : 16}px;font-weight:600;fill:#1f2344">${R[i][5]}</text>`;
    svg.innerHTML = h;
  }
  function toon() {
    vuur(); $('ham-zin').textContent = `${i + 1} van 5. ${R[i][0]}`;
    const k = $('ham-kies'); k.innerHTML = '';
    R[i][1].forEach((t, j) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', gekozen === j); b.disabled = gekozen >= 0 && gekozen !== j; b.addEventListener('click', () => { if (gekozen >= 0) return; gekozen = j; if (j === R[i][2]) goed++; toon(); $('ham-verder').focus({ preventScroll: true }); }); k.append(b); });
    const v = $('ham-verder'); v.hidden = gekozen < 0; v.textContent = i < 4 ? 'Vertel verder' : 'Begin opnieuw';
    $('ham-tekst').textContent = gekozen < 0 ? 'Wat zeggen de oudsten, denk je?' : (gekozen === R[i][2] ? 'Klopt. ' : 'Zij zagen het anders. ') + R[i][3] + (i === 4 ? ` Je voorspelde er ${goed} van de 5.` : '');
  }
  $('ham-verder').addEventListener('click', () => { gekozen = -1; if (++i > 4) { i = 0; goed = 0; } toon(); const b = $('ham-kies').querySelector('button'); if (b) b.focus({ preventScroll: true }); });
  toon();
})();
