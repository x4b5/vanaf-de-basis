/* Het zoekveld op de voorpagina. Er is geen lijst met zoekwoorden om bij te houden: zodra iemand gaat zoeken, leest dit bestand de pagina's zelf.
   Een nieuwe deur doet dus vanzelf mee. Twee dingen mag je op een deur zetten (<section class="deur">):
   data-zoek   woorden die mensen intikken maar die niet op de pagina staan, gescheiden door komma's
   data-lees   wat er nog meer gelezen moet worden, vanaf de map van de pagina, gescheiden door spaties: een .js met teksten erin, of een pagina
               eronder. Achter een # staat het onderdeel waar een treffer naartoe leidt, zoals tijdperken.js#geschiedenis.
               Bij tijdperken.js#vak-* wordt elk tijdvak apart gelezen en leidt een treffer naar #vak-<id van het tijdvak>. */
(function () {
  'use strict';
  const veld = document.getElementById('zoek'), lijst = document.getElementById('zoek-uit'), stand = document.getElementById('zoek-stand');
  const MEEST = 8;
  const plat = t => t.normalize('NFD').replace(/[\u0300-\u036f\u00ad]/g, '').toLowerCase();
  const los = t => ' ' + plat(t).replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
  const schoon = t => t.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();

  // de tekst van een element, met een spatie waar twee opgemaakte stukjes anders aan elkaar plakken (een cijfer voor een kop bijvoorbeeld)
  const tekstVan = e => {
    let t = '';
    const loop = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    while (loop.nextNode()) { const n = loop.currentNode.data; t += (/[\p{Ll}\d.?!]$/u.test(t) && /^\p{Lu}/u.test(n) ? ' ' : '') + n; }
    return schoon(t);
  };

  // een stuk is een onderdeel van een pagina: waar het staat, hoe het heet en welke alinea's erin staan
  const stuk = (url, kop) => ({ url, kop, kopLos: los(kop), regels: [] });
  const zet = (s, t) => { t = schoon(t); if (t) s.regels.push({ t, l: los(t) }); };

  const themas = [...document.querySelectorAll('.deur')].map(deur => {
    const knop = deur.querySelector('.knop'), naam = schoon(deur.querySelector('h2').textContent), basis = new URL(knop.getAttribute('href'), location.href).href;
    const kaart = stuk(basis, '');
    deur.querySelectorAll('.idee, .vragen li').forEach(e => zet(kaart, e.textContent));
    const paginas = new Set([basis]);
    deur.querySelectorAll('.vragen a').forEach(a => paginas.add(a.href.split('#')[0]));
    (deur.dataset.lees || '').split(' ').filter(Boolean).forEach(p => paginas.add(new URL(p, basis).href));
    return { id: deur.dataset.onderwerp, naam, naamLos: los(naam), extra: los(deur.dataset.zoek || ''), url: basis, idee: schoon(deur.querySelector('.idee').textContent), stukken: [kaart], paginas };
  });

  function leesPagina(thema, url, html) {
    const doc = new DOMParser().parseFromString(html, 'text/html'), per = new Map();
    const titel = schoon((doc.querySelector('h1') || {}).textContent || '');
    doc.querySelectorAll('script, style, svg, math, nav').forEach(e => e.remove());
    doc.querySelectorAll('h1, h2, h3, h4, p, li, dt, dd, td, th, figcaption, summary, label').forEach(e => {
      if (e.querySelector('p, li')) return;
      const vak = e.closest('section[id], article[id], details[id], section[data-view]'), id = vak ? vak.id || vak.dataset.view : '';
      if (!per.has(id)) {
        const kop = vak && vak.querySelector('h2, h3, summary'), naam = vak && vak.dataset.title || kop && tekstVan(kop).replace(/^\d+\.? (?=\p{Lu})/u, '');
        per.set(id, stuk(id ? url + '#' + id : url, naam || (url === thema.url ? '' : titel)));
      }
      zet(per.get(id), tekstVan(e));
    });
    per.forEach(s => { s.bron = /^bronnen|verder lezen/i.test(s.kop); thema.stukken.push(s); });
  }
  // alleen de teksten uit een .js: alles tussen aanhalingstekens dat op taal lijkt
  function leesTeksten(thema, url, js) {
    const [bestand, anker] = url.split('#');
    if (anker && anker.endsWith('*')) { // elk tijdvak begint met { id: 'naam', van: ... of { id: 'naam', deel: ...
      const delen = js.split(/^ {4}\{ id: '([\w-]+)', (?=van:|deel:)/m);
      for (let i = 1; i < delen.length; i += 2) leesTeksten(thema, bestand + '#' + anker.replace('*', delen[i]), delen[i + 1]);
      return;
    }
    const s = stuk(anker ? new URL('./#' + anker, bestand).href : thema.url, '');
    js = js.replace(/\/\*[^]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');
    for (const m of js.matchAll(/'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"|`((?:\\.|[^`\\])*)`/g)) {
      const t = (m[1] || m[2] || m[3] || '').replace(/\$\{[^}]*\}|<[^>]*>/g, ' ').replace(/\\(.)/g, '$1');
      if (/\p{L}{3}/u.test(t) && (/\s\p{L}{2}/u.test(t) || /^\p{Lu}/u.test(t))) zet(s, t);
    }
    thema.stukken.push(s);
  }

  // lezen gebeurt één keer, pas als iemand het zoekveld gebruikt, met zes tegelijk
  let klaar = 0, totaal = 0, gestart = false;
  function lees() {
    if (gestart) return;
    gestart = true;
    const rij = themas.flatMap(t => [...t.paginas].map(p => [t, p]));
    totaal = rij.length;
    const volgende = async () => {
      while (rij.length) {
        const [thema, url] = rij.shift();
        try {
          let r = await fetch(url).catch(() => 0);
          // mislukt? wacht even en probeer het nog een keer
          for (let keer = 1; keer < 3 && !(r && (r.ok || r.status === 404)); keer++) { await new Promise(k => setTimeout(k, 800 * keer)); r = await fetch(url).catch(() => 0); }
          if (r && r.ok) (/\.js(#|$)/.test(url) ? leesTeksten : leesPagina)(thema, url, await r.text());
        } catch (e) { /* geen verbinding met deze pagina: dan zoekt hij in wat er wel is */ }
        klaar++;
        if (veld.value.trim() && (klaar % 8 === 0 || klaar === totaal)) toon();
      }
    };
    for (let i = 0; i < 6; i++) volgende();
  }

  // 1 als een woord zo begint, een half als het er middenin staat (batterij in thuisbatterij), anders 0
  const raak = (tekst, w) => w.length < 3 ? (tekst.includes(' ' + w + ' ') ? 1 : 0) : tekst.includes(' ' + w) ? 1 : w.length > 3 && tekst.includes(w) ? 0.5 : 0;

  function zoek(vraag) {
    const woorden = los(vraag).trim().split(' ').filter(Boolean);
    if (!woorden.length || (woorden.length === 1 && woorden[0].length < 2)) return null;
    const uit = [];
    for (const t of themas) {
      const gezien = woorden.map(w => Math.max(raak(t.naamLos, w), raak(t.extra, w)));
      let samenhang = woorden.every((w, i) => gezien[i]), punten = woorden.reduce((a, w) => a + 100 * raak(t.naamLos, w) + 40 * raak(t.extra, w), 0), beste = null, top = 0;
      for (const s of t.stukken) {
        let p = 0, regel = null, regelP = 0;
        const hier = woorden.map(w => raak(s.kopLos, w));
        for (const r of s.regels) {
          const h = woorden.map(w => raak(r.l, w)), som = h.reduce((a, b) => a + b, 0);
          if (!som) continue;
          if (woorden.every((w, i) => h[i] || raak(s.kopLos, w) || raak(t.naamLos, w))) samenhang = true;
          h.forEach((x, i) => { hier[i] = Math.max(hier[i], x); });
          p += som;
          // liever een regel met alle woorden, en liever een zin dan een los woord
          const q = som * 10 + (r.t.length > 40 ? 1 : 0);
          if (q > regelP) { regelP = q; regel = r; }
        }
        hier.forEach((x, i) => { gezien[i] = Math.max(gezien[i], x); });
        const samen = hier.reduce((a, b) => a + b, 0) / woorden.length;
        const score = (Math.min(p, 12) + 25 * woorden.reduce((a, w) => a + raak(s.kopLos, w), 0) / woorden.length) * samen * samen * (s.bron ? 0.2 : 1);
        if (score > top) { top = score; beste = { s, regel }; }
      }
      if (gezien.every(Boolean)) uit.push({ t, samenhang, punten: punten + top, beste, opNaam: woorden.every(w => raak(t.naamLos, w)) });
    }
    // staan alle woorden ergens bij elkaar, dan vallen pagina's af waar ze los van elkaar voorkomen
    const bijeen = uit.filter(u => u.samenhang);
    return { woorden, uit: (bijeen.length ? bijeen : uit).sort((a, b) => b.punten - a.punten) };
  }

  // een stukje zin rond het eerste gevonden woord, met de gevonden woorden gemarkeerd
  function zin(tekst, woorden) {
    const p = document.createElement('p'), kaal = [...tekst].map(c => plat(c)[0] || ' ').join(''), letters = [...tekst];
    const plekken = woorden.flatMap(w => { const r = []; for (let i = kaal.indexOf(w); i >= 0; i = kaal.indexOf(w, i + 1)) if (w.length > 3 || !/[\p{L}\p{N}]/u.test(kaal[i - 1] || ' ')) r.push([i, i + w.length]); return r; }).sort((a, b) => a[0] - b[0]);
    let van = plekken.length ? Math.max(0, plekken[0][0] - 60) : 0;
    if (van) { const s = kaal.indexOf(' ', van); van = s >= 0 && s < plekken[0][0] ? s + 1 : van; }
    let tot = Math.min(letters.length, van + 170);
    if (tot < letters.length) { const s = kaal.lastIndexOf(' ', tot); if (s > van) tot = s; }
    p.append(van ? '… ' : '');
    let i = van;
    for (const [a, b] of plekken) {
      if (a < i || b > tot) continue;
      const m = document.createElement('mark');
      m.textContent = letters.slice(a, b).join('');
      p.append(letters.slice(i, a).join(''), m);
      i = b;
    }
    p.append(letters.slice(i, tot).join('') + (tot < letters.length ? ' …' : ''));
    return p;
  }

  function toon() {
    const r = zoek(veld.value), bezig = gestart && klaar < totaal;
    document.body.classList.toggle('zoekt', !!r);
    lijst.replaceChildren();
    if (!r) { stand.textContent = ''; return; }
    for (const { t, beste, opNaam } of r.uit.slice(0, MEEST)) {
      const li = document.createElement('li'), a = document.createElement('a'), naam = document.createElement('strong');
      li.dataset.onderwerp = t.id;
      naam.textContent = t.naam;
      a.append(naam);
      const deel = !opNaam && beste && beste.s;
      a.href = deel ? beste.s.url : t.url;
      if (deel && deel.kop) { const k = document.createElement('span'); k.textContent = deel.kop; a.append(k); }
      a.append(!opNaam && beste && beste.regel ? zin(beste.regel.t, r.woorden) : zin(t.idee, r.woorden));
      li.append(a);
      lijst.append(li);
    }
    const n = r.uit.length;
    stand.textContent = n ? (n === 1 ? '1 onderwerp gevonden' : n > MEEST ? `${n} onderwerpen gevonden, dit zijn de beste ${MEEST}` : `${n} onderwerpen gevonden`) + (bezig ? ', ik zoek nog verder…' : '.')
      : bezig ? 'Zoeken…' : 'Niets gevonden. Probeer een ander of een korter woord.';
  }

  veld.addEventListener('focus', lees);
  veld.addEventListener('input', () => { lees(); toon(); history.replaceState({ zoek: veld.value }, ''); });
  veld.addEventListener('keydown', e => { if (e.key === 'Escape') { veld.value = ''; toon(); history.replaceState({ zoek: '' }, ''); } });
  veld.form.addEventListener('submit', e => { e.preventDefault(); const eerste = lijst.querySelector('a'); if (eerste) location.href = eerste.href; });
  // kom je terug met de knop Vorige, dan staat je zoekwoord er nog
  window.addEventListener('pageshow', () => { if (!veld.value && history.state) veld.value = history.state.zoek || ''; if (veld.value.trim()) { lees(); toon(); } });
})();
