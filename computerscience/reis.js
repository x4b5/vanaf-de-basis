/* De reis: wat je onderweg verandert (je bericht, je tekening, de stoel) gaat mee en komt bij oma terug.
   Bouwt ook de wegkaart, de balk bovenaan en de platen, en onthoudt bij welke haltes je bent geweest. */
(function () {
  'use strict';
  const OPSLAG = 'computerscience-vanaf-de-basis-v1';
  const $ = id => document.getElementById(id);
  const maak = (tag, klas, tekst) => { const e = document.createElement(tag); if (klas) e.className = klas; if (tekst != null) e.textContent = tekst; return e; };
  const stil = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // De lampjes kennen alleen tekens tot en met 255. Rechte aanhalingstekens in plaats van kromme, en de rest valt weg.
  const schoon = t => t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s/g, ' ').replace(/[^\x20-\xff]/g, '');

  /* typ: wat je zelf schreef. tekst: wat er na je lampjes van over is, en dus verstuurd wordt. */
  const REIS = window.REIS = { typ: schoon($('woord').value) || 'Dag oma', tekst: '', tekening: null, stoel: null, luister: [], zet(t) { REIS.tekst = t; REIS.luister.forEach(f => f()); } };
  REIS.tekst = REIS.typ;
  const teller = () => { $('s-teller').textContent = $('woord').value.length + ' van 40 tekens'; };
  $('woord').addEventListener('input', () => { teller(); const t = schoon($('woord').value); if (t.trim()) { REIS.typ = t; REIS.zet(t); } });
  teller();
  $('s-form').addEventListener('submit', e => {
    e.preventDefault(); if (!schoon($('woord').value).trim()) return $('woord').focus();
    $('s-gesprek').querySelectorAll('.naar').forEach(x => x.remove());
    $('s-gesprek').append(maak('p', 'bel naar', REIS.typ), maak('p', 'naar status', 'Onderweg. De tijd staat stil.'));
    setTimeout(() => { $('kaart').scrollIntoView({ behavior: stil() ? 'auto' : 'smooth' }); $('kaart-kop').tabIndex = -1; $('kaart-kop').focus({ preventScroll: true }); }, stil() ? 0 : 700);
  });

  /* ---- platen ---- */
  document.querySelectorAll('[data-plaat]').forEach(f => f.append(window.PLAATJE(f.dataset.plaat, 7), maak('figcaption', '', window.BIJSCHRIFT[f.dataset.plaat])));
  document.querySelectorAll('[data-tegel]').forEach(f => f.append(window.TEGELPLAAT(+f.dataset.tegel, 10)));

  /* ---- wegkaart en balk ---- */
  const haltes = [...document.querySelectorAll('article.halte')], ids = haltes.map(h => h.id);
  let stand = { quiz: {} };
  try { const s = JSON.parse(localStorage.getItem(OPSLAG)); if (s && s.quiz) stand = s; } catch (e) { /* opslag uit: alles werkt, alleen onthouden we niets */ }
  const bewaar = () => { try { localStorage.setItem(OPSLAG, JSON.stringify(stand)); } catch (e) { /* idem */ } };
  // De voorpagina telt een halte als af bij drie vinkjes per id, zie ../voortgang.js.
  const geweest = id => [0, 1, 2].every(i => stand.quiz[id + ':' + i]);
  document.querySelectorAll('.plek').forEach((p, n) => {
    const vak = maak('div', 'weg'), kop = maak('a', 'weg-kop', p.querySelector('h2').textContent), ol = maak('ol'); kop.href = '#' + p.id;
    for (let e = p.nextElementSibling; e && !e.matches('.plek'); e = e.nextElementSibling) if (e.matches('article.halte')) {
      const li = maak('li'), a = maak('a', '', e.dataset.naam); a.href = '#' + e.id; a.dataset.halte = e.id; li.append(a); ol.append(li);
    }
    vak.append(window.TEGELPLAAT(n, 8), kop, ol); $('wegkaart').append(vak);
  });
  haltes.forEach(h => { const li = maak('li'), a = maak('a'); a.href = '#' + h.id; a.dataset.halte = h.id; a.title = h.dataset.naam; a.setAttribute('aria-label', h.dataset.naam); li.append(a); $('b-haltes').append(li); });
  const kleur = () => document.querySelectorAll('[data-halte]').forEach(a => a.classList.toggle('af', geweest(a.dataset.halte)));
  kleur();

  let nu = null, wacht = 0;
  function kijk() {
    wacht = 0; const lijn = innerHeight * 0.45; let hier = null;
    haltes.forEach(h => {
      const r = h.getBoundingClientRect(); if (r.top <= lijn && r.bottom > lijn) hier = h;
      if (hier === h && r.bottom < innerHeight * 1.15 && !geweest(h.id)) { [0, 1, 2].forEach(i => { stand.quiz[h.id + ':' + i] = true; }); bewaar(); kleur(); }
    });
    $('balk').classList.toggle('reist', scrollY > innerHeight * 0.6);
    if (hier === nu) return; nu = hier;
    $('b-nu').textContent = hier ? hier.dataset.naam : 'De route';
    $('b-haltes').querySelectorAll('a').forEach(a => { if (hier && a.dataset.halte === hier.id) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
    if (hier) { stand.laatst = hier.id; bewaar(); }
  }
  addEventListener('scroll', () => { if (!wacht) wacht = requestAnimationFrame(kijk); }, { passive: true });
  addEventListener('blad', kijk);

  /* ---- bij oma ---- */
  function tekening({ lijn }) {
    const c = maak('canvas', 'meegestuurd'); c.width = c.height = 320; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Jouw tekening');
    const g = c.getContext('2d'), xs = lijn.map(q => q[0]), ys = lijn.map(q => q[1]), l = Math.min(...xs), t = Math.min(...ys), b = Math.max(...xs) - l, h = Math.max(...ys) - t, s = 270 / Math.max(b, h, 1);
    g.fillStyle = '#fff'; g.fillRect(0, 0, 320, 320); g.strokeStyle = '#ff4f98'; g.lineWidth = 5; g.beginPath();
    lijn.forEach((q, i) => g[i ? 'lineTo' : 'moveTo']((320 - b * s) / 2 + (q[0] - l) * s, (320 - h * s) / 2 + (q[1] - t) * s)); g.stroke(); return c;
  }
  function antwoord() {
    const uit = [], anders = [...REIS.tekst].filter((c, i) => c !== REIS.typ[i]).length;
    uit.push(anders ? 'Er staat een rare letter in je bericht. Heb jij aan de lampjes gezeten?' : 'Je bericht is heel aangekomen, letter voor letter!');
    if (REIS.tekening) uit.push({ ster: 'Wat een mooie ster!', vierkant: 'Dank je voor het vierkant. Is dat een koekje?', figuur: 'Wat een prachtig figuur, die komt op de koelkast.', krabbel: 'Wat een lieve krabbel. Is hij al af?' }[REIS.tekening.soort]);
    uit.push(REIS.stoel === 'dubbel' ? 'Maar nu komen jij én Bram, en ik heb maar één stoel. Hoe kan dat nou?' : REIS.stoel === 'Jij' ? 'Er staat een stoel voor je klaar.' : REIS.stoel === 'Bram' ? 'Bram had de laatste stoel. Kom jij dan maandag?' : 'Kom je zondag? Er is nog één stoel.');
    return uit;
  }
  let loopt = 0;
  $('a-loop').addEventListener('click', () => {
    const ik = ++loopt, vlug = stil(), na = (f, ms) => setTimeout(() => { if (ik === loopt) f(); }, vlug ? 0 : ms), g = $('a-gesprek');
    $('a-lijst').replaceChildren(); g.replaceChildren(maak('p', 'leeg', 'Tik, tik, tik.')); $('oma-telefoon').classList.remove('ping'); $('a-loop').disabled = true;
    const stappen = haltes.slice(0, -1); stappen.forEach((h, i) => na(() => $('a-lijst').append(maak('li', '', h.dataset.naam)), 160 * i));
    const t = 160 * stappen.length + 200;
    na(() => { $('oma-telefoon').classList.add('ping'); g.replaceChildren(maak('p', 'bel van', REIS.tekst)); if (REIS.tekening) g.append(tekening(REIS.tekening)); }, t);
    antwoord().forEach((z, i, a) => na(() => { g.append(maak('p', 'bel naar', z)); if (i === a.length - 1) { $('a-loop').disabled = false; $('a-loop').textContent = 'Nog een keer'; } }, t + 900 * (i + 1)));
  });
})();
