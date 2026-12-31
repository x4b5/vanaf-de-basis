/* De regel over verzendkosten als echt programma. De code van de lezer draait in een Web Worker, zodat een oneindige lus de pagina niet vastzet.
   Daarna: de bouwstenen, de kortingsvraag, de testbedragen met zes foute versies, en één besluit op vijf plekken. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), euro = n => '€\u00a0' + n.toFixed(2).replace('.', ',').replace(',00', '');
  const goed = b => b >= 50 ? 0 : 4.95;

  /* ---- editor ---- */
  const BEGIN = 'function verzendkosten(bedrag) {\n  if (bedrag > 50) return 0;\n  return 4.95;\n}', MANDEN = [12, 49.99, 50, 50.01, 120];
  const vak = $('code');
  let ronde = 0, werker = null, klok = 0, wacht = 0;
  const FOUTEN = { SyntaxError: 'De computer kan dit niet lezen. Er mist waarschijnlijk een haakje of een teken.', ReferenceError: 'Er staat een naam in die de computer niet kent. Eén letter verschil is genoeg.' };

  function toon(uit, fout) {
    $('bonnen').innerHTML = MANDEN.map((m, i) => {
      const w = uit && uit[i], ok = typeof w === 'number' && Math.abs(w - goed(m)) < 1e-9;
      return `<div class="bon${ok ? '' : ' mis'}" role="listitem">mand ${euro(m)}<b>${typeof w === 'number' && isFinite(w) ? euro(w) : '?'}</b>${ok ? 'klopt' : 'fout'}</div>`;
    }).join('');
    const mis = uit ? MANDEN.filter((m, i) => !(typeof uit[i] === 'number' && Math.abs(uit[i] - goed(m)) < 1e-9)) : [];
    $('code-tekst').textContent = fout || (!mis.length ? 'Alle vijf kloppen. Je hebt net een fout gevonden, verbeterd en gecontroleerd. De rest van deze pagina gaat over hoe je dat blijft doen in een programma van tienduizenden regels.'
      : mis.length === 1 && mis[0] === 50 ? 'Vier kloppen er. De klant met precies € 50 betaalt toch verzendkosten, terwijl de regel “vanaf” zegt.'
        : `${mis.length === 1 ? 'Eén van de vijf bestellingen klopt' : (mis.length === 5 ? 'Alle vijf de' : mis.length + ' van de vijf') + ' bestellingen kloppen'} niet.`);
  }
  function draai() {
    if (werker) werker.terminate();
    clearTimeout(klok);
    const nr = ++ronde, bron = `onmessage=e=>{try{const f=new Function(e.data.code+"\\n;return verzendkosten;")();postMessage({nr:e.data.nr,uit:e.data.manden.map(m=>{const r=f(m);return typeof r==="number"?r:null})})}catch(x){postMessage({nr:e.data.nr,soort:x.name})}}`;
    const adres = URL.createObjectURL(new Blob([bron], { type: 'text/javascript' }));
    werker = new Worker(adres);
    werker.onmessage = e => {
      if (e.data.nr !== ronde) return;
      clearTimeout(klok); werker.terminate(); URL.revokeObjectURL(adres);
      toon(e.data.uit, e.data.soort && (FOUTEN[e.data.soort] || 'Het programma stopt halverwege met een fout.'));
    };
    klok = setTimeout(() => { if (nr === ronde) { werker.terminate(); toon(null, 'Het programma blijft draaien en komt nooit bij een antwoord. Dat heet een oneindige lus.'); } }, 1500);
    werker.postMessage({ nr, code: vak.value, manden: MANDEN });
  }
  vak.value = BEGIN; draai();
  vak.addEventListener('input', () => { clearTimeout(wacht); wacht = setTimeout(draai, 250); });
  $('code-terug').addEventListener('click', () => { vak.value = BEGIN; draai(); });
  $('code-hint').addEventListener('click', () => { $('code-tekst').textContent = '> betekent “meer dan”. Voor “meer dan of gelijk aan” schrijf je >=.'; });

  /* ---- bouwstenen ---- */
  const STENEN = {
    a: 'Een functie: een stukje werk met een naam. Vanaf nu kan de rest van de winkel “verzendkosten” vragen zonder te weten hoe het wordt berekend.',
    b: 'De invoer. “bedrag” is een lege plek die pas bij gebruik een waarde krijgt. Zo werkt dezelfde code voor elke bestelling.',
    c: 'Een voorwaarde. Is ze waar, dan gebeurt wat erachter staat. Hier splitst het programma zich in twee paden, en juist op de splitsing zitten de fouten.',
    d: 'De uitkomst. “return” geeft een antwoord terug en stopt de functie. De regel eronder wordt dan overgeslagen.',
    e: 'Een vaste waarde, midden in de code. Beter is een naam, zoals GRATIS_VANAF. Dan weet de volgende lezer wat 50 betekent.'
  };
  const s = (k, t) => `<button type="button" class="st-${k}" data-steen="${k}" aria-pressed="false">${t}</button>`;
  $('stenen').innerHTML = `${s('a', 'function verzendkosten')}(${s('b', 'bedrag')}) {\n  ${s('c', 'if (bedrag &gt;= ')}${s('e', '50')}${s('c', ')')} ${s('d', 'return 0')};\n  ${s('d', 'return 4.95')};\n}`;
  const kiesSteen = k => { $('stenen').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.steen === k)); $('stenen-tekst').textContent = STENEN[k]; };
  $('stenen').addEventListener('click', e => { const b = e.target.closest('button'); if (b) kiesSteen(b.dataset.steen); });
  kiesSteen('c');

  /* ---- korting ---- */
  const KORTING = {
    ja: 'Daar is iets voor te zeggen, want de klant koos voor € 55 aan spullen. Maar de winkel betaalt nu de korting én de verzending. Staat dat ook zo in de voorwaarden op de site?',
    nee: 'Daar is iets voor te zeggen, want er komt maar € 45 binnen. Maar wie de kortingscode intikt, ziet ineens € 4,95 bij zijn bestelling komen, en haakt misschien af.'
  };
  document.querySelectorAll('[data-korting]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-korting]').forEach(k => k.setAttribute('aria-pressed', k === b));
    $('korting-tekst').textContent = KORTING[b.dataset.korting] + ' De programmeur kan dit niet uit de regel opmaken. De winkel moet dus kiezen en die keuze opschrijven.';
  }));

  /* ---- testbedragen tegen zes foute versies ---- */
  const BEDRAGEN = [10, 40, 49, 49.99, 50, 50.01, 100, 600], MUTANTEN = [
    ['bedrag > 50', 'Precies 50 vergeten', b => b > 50 ? 0 : 4.95],
    ['bedrag >= 49', 'Grens te laag', b => b >= 49 ? 0 : 4.95],
    ['bedrag >= 500', 'Een nul te veel', b => b >= 500 ? 0 : 4.95],
    ['altijd 4.95', 'Verzending is nooit gratis', () => 4.95],
    ['bedrag < 50', 'Omgedraaid', b => b < 50 ? 0 : 4.95],
    ['Math.round(bedrag) >= 50', 'Eerst afgerond', b => Math.round(b) >= 50 ? 0 : 4.95]
  ];
  const gekozen = new Set([10, 100]);
  $('bedragen').innerHTML = BEDRAGEN.map(b => `<button type="button" class="bedrag" data-b="${b}">${euro(b)}</button>`).join('');
  function test() {
    $('bedragen').querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', gekozen.has(+k.dataset.b)));
    let n = 0;
    $('mutanten').innerHTML = MUTANTEN.map(([code, naam, f]) => {
      const door = [...gekozen].sort((a, b) => a - b).find(b => f(b) !== goed(b)), vast = door !== undefined; n += vast;
      return `<div class="mutant${vast ? ' vast' : ''}"><code>${code.replace('<', '&lt;')}</code>${naam}<span>${vast ? '✓ gevangen door ' + euro(door) : '✕ glipt erdoor'}</span></div>`;
    }).join('');
    const laag = [...gekozen].some(b => b < 50), hoog = [...gekozen].some(b => b >= 50), dek = !gekozen.size ? 0 : laag && hoog ? 100 : 67;
    $('test-tekst').textContent = !gekozen.size ? 'Je hebt geen testbedrag gekozen, dus alle zes de fouten glippen erdoor.'
      : `${n} van de 6 gevangen met ${gekozen.size} ${gekozen.size === 1 ? 'test' : 'tests'}. ` + (n === 6 && gekozen.size === 2 ? 'Minder kan niet: één bedrag precies op de grens en één er vlak onder.'
        : n === 6 ? 'Alles gevangen, maar het kan met minder.' : dek === 100 ? 'Alle regels code zijn geraakt, dus de dekking is 100%. Toch zijn er fouten die je niet ziet.' : 'Je test nog maar één van de twee uitkomsten: gratis verzending of € 4,95.');
  }
  $('bedragen').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; const b = +k.dataset.b; gekozen.has(b) ? gekozen.delete(b) : gekozen.add(b); test(); });
  test();

  /* ---- één besluit op vijf plekken ---- */
  const PLEKKEN = ['Winkelwagen', 'Bevestigingsmail', 'App', 'Factuur', 'Klantenservice'];
  let vorm = 'kopie', klaar = 0;
  function ontwerp() {
    document.querySelectorAll('[data-vorm]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vorm === vorm));
    const een = vorm === 'een', om = een ? klaar > 0 : false;
    $('plekken').innerHTML = (een ? `<div class="plekje bron"><b>prijzen.js</b><code>GRATIS_VANAF = ${om ? 60 : 50}</code></div>` : '') +
      PLEKKEN.map((p, i) => { const nieuw = een ? om : i < klaar; return `<div class="plekje${nieuw ? ' nieuw' : !een && klaar ? ' oud' : ''}"><b>${p}</b>Gratis vanaf € ${nieuw ? 60 : 50}</div>`; }).join('');
    const af = een ? om : klaar === 5;
    $('grens-60').disabled = af;
    $('grens-60').textContent = !een && klaar && !af ? 'Zoek de volgende plek' : 'Verander € 50 in € 60';
    $('ontwerp-tekst').textContent = een ? (om ? 'Eén wijziging, en alle vijf plekken volgen. Er is ook maar één plek om te testen.' : 'Alle plekken vragen het getal aan dezelfde functie.')
      : !klaar ? 'Elke plek heeft zijn eigen kopie van de regel.' : !af ? `${klaar} van de 5 aangepast. Zolang je niet klaar bent, spreekt de winkel zichzelf tegen. En hoe weet je dat er geen zesde is?` : 'Je hebt vijf plekken aangepast voor één besluit. Als de grens volgend jaar weer verandert, moet dat opnieuw op alle vijf.';
  }
  document.querySelectorAll('[data-vorm]').forEach(b => b.addEventListener('click', () => { vorm = b.dataset.vorm; klaar = 0; ontwerp(); }));
  $('grens-60').addEventListener('click', () => { klaar++; ontwerp(); });
  ontwerp();
})();
