/* Je eigen tijdgevoel: hoe lang ben je hier al, wachten zonder klok, de volgorde van druk en flits, en de jaren.
   Niets wordt bewaard of verstuurd. */
(function () {
  'use strict';
  const { K, $, f1, pad, streep, rond, vak, tekst, doek, getal, rondaf, duur, groep, opnieuw } = window.T;

  /* ---- hoe lang ben je hier al? ---- alleen de tijd dat de pagina echt in beeld was */
  let hier = 0, sinds = document.hidden ? 0 : performance.now();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (sinds) hier += performance.now() - sinds; sinds = 0; } else sinds = performance.now(); });
  const minuten = () => (hier + (sinds ? performance.now() - sinds : 0)) / 60000;
  const minuut = m => m < 1 ? `${Math.round(m * 60)} seconden` : m < 10 ? `${getal(m, 1)} minuten` : `${Math.round(m)} minuten`;
  const schat = () => { $('o-hier').textContent = `${$('hier').value} ${$('hier').value === '1' ? 'minuut' : 'minuten'}`; };
  $('hier').addEventListener('input', schat); schat(); let echt = 0, gok = 0;
  function tekenHier() { if (!echt) return; const el = $('p-hier'), b = doek(el, 150), top = Math.max(echt, gok, 0.1), v = b - 28; el.innerHTML = [[34, gok, K.paars, 'Jouw schatting'], [108, echt, K.inkt, 'De klok']].map(([y, m, k, n]) => tekst(14, y - 9, n, { aan: 'start', vet: 600 }) + tekst(b - 14, y - 9, minuut(m), { aan: 'end', vet: 600 }) + vak(14, y, v, 26, K.bleek) + vak(14, y, Math.max(3, v * m / top), 26, k)).join(''); }
  $('hier-klaar').addEventListener('click', () => {
    echt = minuten(); gok = +$('hier').value; $('p-hier').removeAttribute('hidden'); $('hier').disabled = $('hier-klaar').disabled = true; tekenHier(); const q = gok / echt;
    $('hier-tekst').textContent = `${q > 1.15 ? 'Je dacht dat het langer was.' : q < 0.87 ? 'Je dacht dat het korter was.' : 'Je zat er dichtbij.'} Je wist niet dat deze vraag kwam, dus moest je de duur achteraf maken uit wat je nog weet. Dat gaat anders dan wachten met de klok in je achterhoofd, zoals in de volgende proef.`;
  });
  addEventListener('resize', tekenHier);

  /* ---- wachten zonder klok ---- */
  let doel = 10, start = 0, afl = false, tik = 0, zevens = 0; const pogingen = [];
  const KLEUR = () => afl ? K.oranje : K.paars;
  function wachtTekening() {
    const el = $('p-wacht'), smal = el.clientWidth < 520, b = doek(el, 176), x0 = smal ? 44 : 112, x1 = b - 16, X = p => x0 + (Math.max(-60, Math.min(60, p)) + 60) / 120 * (x1 - x0), rij = { 3: 34, 10: 74, 30: 114 };
    let s = [-50, -25, 0, 25, 50].map(p => streep(X(p), 12, X(p), 136, p ? 1.5 : 4, p ? K.grijs : K.inkt) + tekst(X(p), 156, p ? `${p > 0 ? '+' : '−'}${Math.abs(p)}%` : 'raak', { maat: 14.5 })).join('') + tekst(x0, 173, 'te vroeg', { aan: 'start', maat: 14.5 }) + tekst(x1, 173, 'te laat', { aan: 'end', maat: 14.5 });
    Object.entries(rij).forEach(([d, y]) => { s += tekst(x0 - 10, y + 6, smal ? `${d} s` : `${d} seconden`, { aan: 'end', maat: 15 }); });
    pogingen.forEach((p, i) => { const x = X(p.pct), y = rij[p.doel] + (i % 3 - 1) * 5; s += p.afl ? vak(x - 8, y - 8, 16, 16, K.oranje, 0, 3) : rond(x, y, 9, K.paars, 3); }); el.innerHTML = s;
  }
  function wachtTekst(l) {
    const zelfde = pogingen.filter(p => p.doel === l.doel && p.afl === l.afl), gem = zelfde.reduce((s, p) => s + p.pct, 0) / zelfde.length;
    let z = `Je drukte na ${getal(l.s, 1)} seconden: ${Math.abs(l.pct) < 1 ? 'precies goed' : `${Math.round(Math.abs(l.pct))}% te ${l.pct > 0 ? 'laat' : 'vroeg'}`}.`;
    if (l.afl) z += ` Er ${zevens === 1 ? 'kwam één zeven' : `kwamen ${zevens} zevens`} langs.`;
    if (zelfde.length > 2) { const sd = Math.sqrt(zelfde.reduce((s, p) => s + (p.pct - gem) ** 2, 0) / (zelfde.length - 1)); z += ` Na ${zelfde.length} pogingen zit je gemiddeld ${Math.round(Math.abs(gem))}% te ${gem > 0 ? 'laat' : 'vroeg'}, met een spreiding van ${Math.round(sd)}%.`; }
    const ander = pogingen.filter(p => p.afl !== l.afl); if (ander.length) { const g2 = ander.reduce((s, p) => s + p.pct, 0) / ander.length, zelf = pogingen.filter(p => p.afl === l.afl), g1 = zelf.reduce((s, p) => s + p.pct, 0) / zelf.length, verschil = l.afl ? g1 - g2 : g2 - g1; z += ` Met afleiding druk je gemiddeld ${Math.round(Math.abs(verschil))}% ${verschil > 0 ? 'later' : 'eerder'} dan zonder.`; }
    $('wacht-tekst').textContent = z;
  }
  const knop = $('wacht'), klaarzetten = () => { $('wacht-tekst').textContent = afl ? `Tel de zevens die langskomen, en druk als je denkt dat er ${doel} seconden om zijn.` : `Druk op start en druk weer na ${doel} seconden, zonder te tellen.`; };
  function stop() { clearInterval(tik); start = 0; knop.textContent = 'Start'; knop.classList.remove('bezig'); document.querySelectorAll('#wacht-duur button').forEach(b => { b.disabled = false; }); }
  knop.addEventListener('click', () => {
    if (!start) { start = performance.now(); knop.classList.add('bezig'); knop.textContent = 'Nu!'; $('wacht-tekst').textContent = afl ? 'Tel de zevens.' : 'De tijd loopt.'; document.querySelectorAll('#wacht-duur button').forEach(b => { b.disabled = true; }); zevens = 0; if (afl) { const v = () => { const c = Math.random() < 0.3 ? 7 : [1, 2, 3, 4, 5, 6, 8, 9][Math.floor(Math.random() * 8)]; if (c === 7) zevens++; knop.innerHTML = `<small>druk als het zover is</small>${c}`; }; v(); tik = setInterval(() => { knop.innerHTML = '<small>druk als het zover is</small>&nbsp;'; setTimeout(() => { if (start) v(); }, 120); }, 700); } return; }
    const s = (performance.now() - start) / 1000; if (s < 0.4) return; stop(); const l = { doel, afl, s, pct: (s / doel - 1) * 100 }; pogingen.push(l); wachtTekening(); wachtTekst(l);
  });
  groep([...document.querySelectorAll('[data-s]')], b => { doel = +b.dataset.s; klaarzetten(); });
  $('wacht-afleiding').addEventListener('click', e => { afl = !afl; e.currentTarget.setAttribute('aria-pressed', afl); klaarzetten(); });
  klaarzetten(); opnieuw(wachtTekening);

  /* ---- druk en flits ---- twintig keer 135 milliseconden vertraging, daarna één keer zonder */
  const AANTAL = 20, WACHT = 135; let druk = 0, vraag = false; const licht = $('flits-licht');
  const flits = () => { licht.classList.add('aan'); setTimeout(() => licht.classList.remove('aan'), 70); };
  const flitsTekst = () => { $('flits-tekst').textContent = druk === 0 ? 'Druk in een rustig tempo, ongeveer één keer per seconde.' : `Nog ${AANTAL - druk} keer. Blijf in hetzelfde tempo.`; };
  const doeDruk = () => { if (vraag) return; if (druk < AANTAL) { druk++; setTimeout(flits, WACHT); if (druk < AANTAL) flitsTekst(); else $('flits-tekst').textContent = 'En nog een keer, in hetzelfde tempo.'; } else { flits(); vraag = true; $('flits').disabled = true; $('flits-keus').hidden = false; $('flits-tekst').textContent = 'Wat zag je bij deze laatste keer?'; } };
  $('flits').addEventListener('pointerdown', doeDruk); $('flits').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); doeDruk(); } });
  document.querySelectorAll('[data-flits]').forEach(b => b.addEventListener('click', () => {
    $('flits-tekst').textContent = b.dataset.flits === 'voor' ? 'Dat kan niet, want jouw druk veroorzaakte de flits. Hij kwam deze keer alleen meteen, zonder de vertraging van de vorige twintig. Je hersenen hadden die vertraging er al afgetrokken, en dan lijkt een gewone flits te vroeg.' : 'Dat klopt. Deze keer kwam de flits meteen, zonder de vertraging van de vorige twintig. Veel mensen zien hem dan vóór hun druk, omdat hun hersenen de vertraging al hadden afgetrokken. Het lukt niet bij iedereen en niet op elk scherm. Probeer het gerust nog eens.';
    vraag = false; druk = 0; $('flits').disabled = false; $('flits-keus').hidden = true;
  }));
  flitsTekst();

  /* ---- de rekensom van de jaren ---- elk jaar telt als 1 gedeeld door je leeftijd; vanaf het vijfde jaar, want eerder heb je nauwelijks herinneringen */
  const VAN = 5;
  function leven() {
    const l = +$('leeftijd').value, el = $('p-leven'), b = doek(el, 150), x0 = 10, vol = b - 20, som = Math.log(l / VAN), X = j => x0 + Math.log(j / VAN) / som * vol, helft = Math.sqrt(l * VAN);
    $('o-leeftijd').textContent = `${l} jaar`; let s = '';
    for (let j = VAN; j < l; j++) s += vak(X(j), 44, Math.max(0.6, X(j + 1) - X(j) - 1.5), 56, j + 0.5 < helft ? K.paars : '#b995f5');
    s += streep(X(helft), 30, X(helft), 112, 5) + tekst(X(helft), 22, `de helft: ${Math.round(helft)} jaar`, { vet: 600 }) + tekst(x0, 126, `${VAN} jaar`, { aan: 'start' }) + tekst(b - 10, 126, `${l} jaar`, { aan: 'end' }); el.innerHTML = s;
    $('leven-tekst').textContent = `Elk blokje is een levensjaar. Volgens de som was je gevoelsmatig op de helft toen je ${Math.round(helft)} was, gerekend vanaf je vijfde. Het afgelopen jaar telt nog maar voor ${getal(100 / l, 1)} procent.`;
  }
  $('leeftijd').addEventListener('input', leven); opnieuw(leven);
  function honderd() { const el = $('p-honderd'), w = el.clientWidth, kol = w < 520 ? 20 : 25, z = Math.min(30, (w - 8) / kol), b = doek(el, z * 100 / kol + 4); let s = ''; for (let i = 0; i < 100; i++) s += vak((b - kol * z) / 2 + (i % kol) * z + 2, 2 + Math.floor(i / kol) * z + 2, z - 4, z - 4, i < 4 ? K.paars : i < 14 ? K.oranje : '#e3dcf3', 2); el.innerHTML = s; }
  opnieuw(honderd);
})();
