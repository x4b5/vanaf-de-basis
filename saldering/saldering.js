/* Twee jaarrekeningen naast elkaar. Elke regel hoort bij een blad uitleg; de schuiven op die bladen veranderen de rekening. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const getal = x => Math.round(x).toLocaleString('nl-NL');
  const min = x => Math.round(x) < 0 ? '-' : '';
  const euro = x => min(x) + '€\u00a0' + getal(Math.abs(x));
  const prijs = x => (x < 0 ? '-' : '') + '€\u00a0' + Math.abs(x).toFixed(2).replace('.', ',');
  const cent = x => (x < 0 ? '-' : '') + Math.abs(x) + '\u00a0cent';
  const VELDEN = ['opwek', 'verbruik', 'zelf', 'koop-prijs', 'krijg', 'kosten'];
  const bladen = [...document.querySelectorAll('.blad')], regels = [...document.querySelectorAll('[data-blad]')];

  function bereken({ opwek, verbruik, zelf, koop, krijg, kosten }) {
    const eigen = Math.min(opwek * zelf / 100, verbruik); // meer dan het huis gebruikt, kan niet
    const op = opwek - eigen, af = verbruik - eigen, streep = Math.min(op, af);
    const jaar = (kopen, verkopen) => ({ koop: kopen * koop, verkoop: -verkopen * krijg, kosten: verkopen * kosten, totaal: kopen * koop - verkopen * (krijg - kosten) });
    return { eigen, op, af, streep, met: jaar(af - streep, op - streep), zonder: jaar(af, op) };
  }

  function toon() {
    const [opwek, verbruik, zelf, koop, krijg, kosten] = VELDEN.map(id => Number($(id).value));
    const u = bereken({ opwek, verbruik, zelf, koop, krijg: krijg / 100, kosten: kosten / 100 });
    $('o-opwek').textContent = getal(opwek) + ' kWh';
    $('o-verbruik').textContent = getal(verbruik) + ' kWh';
    $('o-zelf').textContent = zelf + '%';
    $('o-koop-prijs').textContent = prijs(koop);
    $('o-krijg').textContent = cent(krijg); $('o-kosten').textContent = cent(kosten);
    $('s-krijg').textContent = cent(krijg); $('s-kosten').textContent = cent(kosten); $('s-over').textContent = cent(Math.abs(krijg - kosten));
    $('s-woord').textContent = krijg < kosten ? 'moet je bijbetalen' : 'houd je over';

    const zet = (id, a, b) => { $(id + '-26').textContent = a; $(id + '-27').textContent = b; };
    for (const [id, x] of [['r-opwek', opwek], ['r-zelf', u.eigen], ['r-op', u.op], ['r-af', u.af]]) zet(id, getal(x), getal(x));
    zet('r-streep', getal(u.streep), '0');
    for (const k of ['koop', 'verkoop', 'kosten']) zet('r-' + k, euro(u.met[k]), euro(u.zonder[k]));
    zet('r-totaal', euro(u.met.totaal), euro(u.zonder.totaal));

    const meer = u.zonder.totaal - u.met.totaal, over = krijg - kosten;
    const zin = Math.round(meer) > 0 ? `In 2027 betaal je ${euro(meer)} meer.` : Math.round(meer) < 0 ? `In 2027 ben je ${euro(-meer)} goedkoper uit.` : 'In beide jaren betaal je evenveel.';
    $('bon-verschil').textContent = zin;
    $('stand').textContent = `2026: ${euro(u.met.totaal)} · 2027: ${euro(u.zonder.totaal)}`;
    $('uitleg').textContent = u.streep < 0.5 ? 'Er valt niets weg te strepen, dus het einde van salderen maakt hier geen verschil.'
      : `In 2026 streep je ${getal(u.streep)} kWh weg. Vanaf 2027 kan dat niet meer. Je betaalt dan ${prijs(koop)} voor elke kWh die je van het net haalt, en ${over < 0 ? `je moet ${cent(-over)} bijbetalen` : `je houdt ${cent(over)} over`} voor elke kWh die je aan het net levert. ${zin}`;
    $('som-live').textContent = `Met de getallen op de rekening: ${getal(u.streep)} kWh × (${prijs(koop)} − ${prijs(over / 100)}) = ${euro(u.streep * (koop - over / 100))}.`;
    const anders = bereken({ opwek, verbruik, zelf: Math.min(100, zelf + 10), koop, krijg: krijg / 100, kosten: kosten / 100 });
    const a = u.met.totaal - anders.met.totaal, b = u.zonder.totaal - anders.zonder.totaal;
    $('zelf-tekst').textContent = zelf === 100 ? 'Volledig eigen verbruik komt in een gewoon huishouden vrijwel niet voor.' : `Gebruik je nog eens ${Math.min(10, 100 - zelf)} procent van je zonnestroom meteen zelf, dan scheelt dat in 2026 ${euro(a)} en in 2027 ${euro(b)}. ${Math.round(a) === 0 && Math.round(b) > 0 ? 'Met salderen maakt het niet uit wanneer je de stroom gebruikt. Zonder salderen wel.' : ''}`;
  }

  /* ---- Welk blad ligt open? ---- */
  function open(id, erheen) {
    bladen.forEach(b => { b.hidden = b.id !== id; });
    regels.forEach(r => r.setAttribute('aria-pressed', r.dataset.blad === id));
    window.dispatchEvent(new Event('resize')); // tekeningen op een dicht blad hebben nog geen breedte
    if (!erheen) return;
    const kop = $(id).querySelector('h2');
    kop.focus({ preventScroll: true });
    if (!matchMedia('(min-width: 861px)').matches || kop.getBoundingClientRect().top < 0 || kop.getBoundingClientRect().top > innerHeight * .8) $(id).scrollIntoView();
  }
  $('bon').addEventListener('click', e => {
    const r = e.target.closest('[data-blad]'); if (!r) return;
    history.replaceState(null, '', '#' + r.dataset.blad);
    open(r.dataset.blad, true);
  });
  $('terug-bon').addEventListener('click', () => { $('bon').scrollIntoView(); regels.find(r => r.getAttribute('aria-pressed') === 'true').focus({ preventScroll: true }); });
  const volgAdres = () => { const id = location.hash.slice(1); if (bladen.some(b => b.id === id)) { open(id, true); return true; } };
  addEventListener('hashchange', volgAdres);

  addEventListener('load', () => window.dispatchEvent(new Event('resize')));
  $('rechts').addEventListener('input', toon);
  toon();
  if (!volgAdres()) open('streep');
})();
