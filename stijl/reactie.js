/* Laat een lezer reageren bij het onderdeel waar hij is. Hoe je het aansluit staat in README.md.
   Er is geen database en deze pagina verstuurt niets. De knop zet een mail klaar in het mailprogramma van de lezer, die hem zelf verstuurt.
   Wie geen mailprogramma heeft, kan de tekst kopiëren. Het adres staat met akkoord van Xavier openbaar op de site (2 januari 2027). */
(function () {
  'use strict';
  const ADRES = 'xbuise@pm.me';
  if (!window.HTMLDialogElement) return;
  const SOORTEN = [['onduidelijk', 'Ik snap dit niet'], ['fout', 'Dit klopt niet'], ['mis', 'Hier mis ik iets'], ['goed', 'Dit werkt goed']];
  const pagina = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop() || 'voorpagina';
  const blad = document.createElement('dialog'); blad.className = 'reactieblad'; blad.setAttribute('aria-labelledby', 'reactiekop');
  blad.innerHTML = `<form novalidate><h2 id="reactiekop" tabindex="-1">Wat wil je kwijt?</h2><p>Over: <b class="waarover"></b></p><p class="reactielet">Je reactie gaat per e-mail naar de maker van deze site. Die ziet dan jouw e-mailadres. Andere lezers zien niets.</p><blockquote hidden></blockquote>
    <fieldset><legend>Kies wat het beste past</legend>${SOORTEN.map(([k, t]) => `<label><input type="radio" name="soort" value="${k}">${t}</label>`).join('')}</fieldset>
    <label class="veld" for="reactietekst">Vertel het in je eigen woorden</label><textarea id="reactietekst" maxlength="1500"></textarea>
    <p class="reactiemelding" role="status"></p>
    <div class="reactierij"><button type="submit">Open in je mailprogramma</button><button type="button" class="kopie">Kopieer de tekst</button><button type="button" class="dicht">Sluit</button></div></form>`;
  document.body.append(blad);
  const vind = s => blad.querySelector(s), form = vind('form'), veld = vind('textarea'), meld = vind('.reactiemelding'); let deel = '', anker = '', citaat = '';
  // onthoud wat de lezer selecteerde voor hij op de knop drukte; op een telefoon verdwijnt de selectie bij het tikken
  let keus = { tekst: '', bij: null }; document.addEventListener('selectionchange', () => { const s = getSelection(), t = s.toString().replace(/\s+/g, ' ').trim(); if (t.length > 2) keus = { tekst: t.slice(0, 400), bij: s.anchorNode?.parentElement, op: Date.now() }; });
  function open(sectie, naam) {
    deel = naam; anker = sectie.id; citaat = keus.bij && sectie.contains(keus.bij) && Date.now() - keus.op < 60000 ? keus.tekst : ''; keus = { tekst: '', bij: null };
    form.reset(); meld.textContent = '';
    vind('.waarover').textContent = naam; vind('blockquote').hidden = !citaat; vind('blockquote').textContent = citaat; blad.showModal(); vind('h2').focus();
  }
  document.querySelectorAll('main > section:not(.eindtoets)').forEach(s => {
    const kop = s.querySelector('h2'); if (!kop || s.hasAttribute('data-geen-reactie')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'reactieknop'; b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 3.5h15v10h-9l-4 3.5v-3.5h-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>Onduidelijk, fout of juist goed? Laat het weten';
    b.addEventListener('click', () => open(s, kop.textContent.trim())); s.append(b);
  });
  vind('.dicht').addEventListener('click', () => blad.close());
  // geeft [onderwerp, inhoud], of niets als er nog iets ontbreekt
  function bericht() {
    const soort = SOORTEN.find(s => s[0] === form.elements.soort.value), tekst = veld.value.trim();
    if (!soort) { meld.textContent = 'Kies eerst een van de vier.'; form.elements.soort[0].focus(); return null; }
    if (!tekst && soort[0] !== 'goed') { meld.textContent = 'Schrijf er kort bij wat je bedoelt.'; veld.focus(); return null; }
    return [`Reactie op ${pagina}: ${deel}`, [soort[1], tekst, citaat && `Het gaat om deze tekst: ‘${citaat}’`, `Onderdeel: ${deel}\n${location.origin}${location.pathname}#${anker}`].filter(Boolean).join('\n\n')];
  }
  form.addEventListener('submit', e => {
    e.preventDefault(); const b = bericht(); if (!b) return;
    location.href = `mailto:${ADRES}?subject=${encodeURIComponent(b[0])}&body=${encodeURIComponent(b[1].replace(/\n/g, '\r\n'))}`;
    meld.textContent = `Je mailprogramma opent met de tekst erin. Druk daar zelf op versturen. Gebeurt er niets? Kopieer dan de tekst en mail hem naar ${ADRES}.`;
  });
  vind('.kopie').addEventListener('click', async () => {
    const b = bericht(); if (!b) return;
    try { await navigator.clipboard.writeText(b.join('\n\n')); meld.textContent = `Gekopieerd. Plak de tekst in een mail aan ${ADRES}.`; }
    catch { meld.textContent = `Kopiëren lukte niet. Mail je reactie naar ${ADRES}.`; }
  });
})();
