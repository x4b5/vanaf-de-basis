/* Kern: welk blad je ziet (via het adres, zoals #zoeken), de inhoudsopgave, de toetsen en je voortgang. */
(function () {
  'use strict';
  const OPSLAG = 'computerscience-vanaf-de-basis-v1';
  const bladen = [...document.querySelectorAll('.blad')];
  const hoofdstukken = bladen.filter(b => b.classList.contains('hoofdstuk'));
  const ids = hoofdstukken.map(b => b.id);
  const maak = (tag, klas, tekst) => { const e = document.createElement(tag); if (klas) e.className = klas; if (tekst != null) e.textContent = tekst; return e; };

  let stand = { quiz: {} };
  try { const s = JSON.parse(localStorage.getItem(OPSLAG)); if (s && s.quiz) stand = s; } catch (e) { /* opslag uit: alles werkt, alleen onthouden we niets */ }
  const bewaar = () => { try { localStorage.setItem(OPSLAG, JSON.stringify(stand)); } catch (e) { /* idem */ } };
  const af = id => window.TOETS[id].every((_, i) => stand.quiz[id + ':' + i]);

  // inhoudsopgave op de startpagina
  const tegels = {};
  hoofdstukken.forEach((b, i) => {
    const li = maak('li'), a = maak('a');
    a.href = '#' + b.id;
    a.append(window.PLAATJE(b.id, 4), maak('b', '', i + 1 + '. ' + b.dataset.naam), maak('span', '', b.dataset.kort), maak('small', 'klaar', 'Toets goed'));
    li.append(a);
    document.querySelector('.inhoud[data-deel="' + b.dataset.deel + '"]').append(li);
    tegels[b.id] = li;
  });

  // kop, vergelijking, toets en volgende knop van elk hoofdstuk
  hoofdstukken.forEach((b, i) => {
    const kop = b.querySelector('.kop .kolom');
    const nav = maak('nav', 'balk');
    nav.setAttribute('aria-label', 'Site');
    const alle = maak('a', '', '← Alle onderwerpen'), inhoud = maak('a', '', 'Inhoud');
    alle.href = '../'; inhoud.href = '#start';
    nav.append(alle, inhoud);
    kop.prepend(nav);
    b.querySelector('h1').before(maak('p', 'hoofdnr', 'Hoofdstuk ' + (i + 1) + ' van ' + ids.length));

    // de plaat naast de titel: het voorwerp uit de vergelijking
    const plaat = maak('figure', 'plaat');
    plaat.append(window.PLAATJE(b.id, 7), maak('figcaption', '', window.BIJSCHRIFT[b.id]));
    b.querySelector('.opening').append(plaat);

    const toets = b.querySelector('.toets');
    toets.append(maak('h2', '', 'Overhoor jezelf'));
    window.TOETS[b.id].forEach((q, j) => {
      const vraag = maak('fieldset', 'vraag');
      vraag.append(maak('legend', '', q.v));
      const uit = maak('p', 'uitleg');
      uit.setAttribute('aria-live', 'polite');
      q.o.forEach((tekst, k) => {
        const knop = maak('button', '', tekst);
        knop.type = 'button';
        knop.addEventListener('click', () => {
          vraag.querySelectorAll('button').forEach(x => x.classList.remove('goed', 'fout'));
          const goed = k === q.g;
          knop.classList.add(goed ? 'goed' : 'fout');
          uit.textContent = goed ? 'Goed. ' + q.u : 'Dit is het niet. Probeer een ander antwoord.';
          if (goed) { stand.quiz[b.id + ':' + j] = true; bewaar(); toonVoortgang(); }
        });
        vraag.append(knop);
      });
      vraag.append(uit);
      toets.append(vraag);
    });

    const verder = maak('nav', 'verder');
    verder.setAttribute('aria-label', 'Hoofdstukken');
    const link = (naar, tekst, klas) => { const a = maak('a', klas, tekst); a.href = '#' + naar; verder.append(a); };
    if (i) link(ids[i - 1], '← ' + hoofdstukken[i - 1].dataset.naam, 'knop'); else link('start', '← Inhoud', 'knop');
    if (i < ids.length - 1) link(ids[i + 1], 'Verder: ' + hoofdstukken[i + 1].dataset.naam + ' →', 'knop hoofd'); else link('start', 'Terug naar de inhoud', 'knop hoofd');
    b.querySelector('main').append(verder);
  });

  function toonVoortgang() {
    ids.forEach(id => tegels[id].classList.toggle('af', af(id)));
    if (!ids.includes(stand.laatst)) return;
    const knop = document.getElementById('begin');
    knop.href = '#' + stand.laatst;
    knop.textContent = 'Verder met ' + document.getElementById(stand.laatst).dataset.naam.toLowerCase();
  }

  let eerste = true;
  function toon() {
    const id = location.hash.slice(1);
    const blad = bladen.find(b => b.id === id) || bladen[0];
    bladen.forEach(b => { b.hidden = b !== blad; });
    if (ids.includes(blad.id)) { stand.laatst = blad.id; bewaar(); }
    document.title = (blad.dataset.naam ? blad.dataset.naam + ' · ' : '') + 'Computer science vanaf de basis';
    toonVoortgang();
    if (!eerste || id) window.scrollTo(0, 0);
    if (!eerste) { const h = blad.querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
    eerste = false;
    window.dispatchEvent(new CustomEvent('blad', { detail: blad.id }));
  }
  window.addEventListener('hashchange', toon);
  window.TOON = toon;
})();
