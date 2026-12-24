/* Het tweede deel: schuld verdelen, de weegschaal, en de eindstand die jouw antwoorden naast elkaar legt. */
(function () {
  'use strict';
  const D = window.Denk, { INKT, LICHT, CHIP, HUID, WIT, vlek, streep, vak, rond, tekst, WEZENS } = window.Teken;
  const $ = id => document.getElementById(id);

  /* ---------- schuld ---------- */
  const FEITEN = [['tijd', 'De arts had tien seconden per foto'], ['wist', 'De maker wist van de fout'], ['leert', 'Het programma leerde na de levering zelf door']];
  const feit = { tijd: false, wist: false, leert: false };
  const buste = (jas, haar, extra = '') => vlek('M10 120V96q0 -24 26 -24h48q26 0 26 24v24Z', jas) + rond(60, 42, 27, HUID) + vlek('M33 42q0 -32 27 -32t27 32q-10 -14 -27 -14t-27 14Z', haar) + rond(52, 44, 3, INKT) + rond(69, 44, 3, INKT) + streep('M53 56h14', INKT, 3) + extra;
  const WIE = [
    { id: 'arts', naam: 'De arts', svg: buste(WIT, '#5a2d18', streep('M44 74v18q0 12 14 12t14 -12V74', CHIP, 5) + rond(58, 106, 6, CHIP)), zegt: () => feit.tijd ? '‘Tien seconden per foto. Hoe had ik het moeten zien?’' : '‘Het programma had het duizend keer goed. Ik vertrouwde erop.’' },
    { id: 'huis', naam: 'Het ziekenhuis', svg: vak(14, 26, 92, 94, WIT, 4) + vak(48, 4, 24, 30, WIT, 3) + vlek('M56 8h8v7h7v8h-7v7h-8v-7h-7v-8h7Z', '#e2364f') + [24, 52, 80].map(x => vak(x, 46, 16, 16, '#6fc7e8', 2) + vak(x, 70, 16, 16, '#6fc7e8', 2)).join('') + vak(50, 96, 20, 24, INKT, 2), zegt: () => feit.tijd ? '‘De wachtlijst is lang. Anders hielpen we mensen helemaal niet.’' : '‘Het programma was goedgekeurd. Wij volgden de regels.’' },
    { id: 'maker', naam: 'De maker', svg: buste('#8d5bb0', '#2e2230', vak(36, 92, 48, 28, INKT, 4) + vak(41, 97, 38, 19, '#d9fff8', 2)), zegt: () => feit.wist ? '‘Het stond in de handleiding. Op bladzijde 212.’' : feit.leert ? '‘Toen wij het leverden, deed het dit niet. Het heeft dit bij jullie geleerd.’' : '‘Niemand kan voorspellen wat het bij elke foto doet. Wij ook niet.’' },
    { id: 'ai', naam: 'Het programma', svg: vak(12, 14, 96, 78, INKT, 10) + vak(21, 23, 78, 60, '#d9fff8', 4) + streep('M46 34q-14 10 -12 34q12 6 14 -8ZM74 34q14 10 12 34q-12 6 -14 -8Z', CHIP, 5) + vak(48, 92, 24, 14, INKT) + vak(30, 106, 60, 12, INKT, 6), zegt: () => blok.ai ? '‘Fout gevonden. Volgende foto.’ Schaamt het zich? Kun je het straffen?' : '‘Niets te zien. Zekerheid: 96 procent.’' }
  ];
  const blok = D.schuld = { arts: 0, huis: 0, maker: 0, ai: 0 };
  const over = () => 10 - WIE.reduce((s, w) => s + blok[w.id], 0), stapel = n => '<i></i>'.repeat(n);
  $('feiten').innerHTML = FEITEN.map(([id, t]) => `<button type="button" data-f="${id}" aria-pressed="false">${t}</button>`).join('');
  $('beklaagden').innerHTML = WIE.map(w => `<section data-w="${w.id}"><svg viewBox="0 0 120 120" aria-hidden="true">${w.svg}</svg><h3>${w.naam}</h3><p class="zegt" aria-live="polite"></p><div class="blokken" aria-hidden="true"></div><div class="tel"><button type="button" data-d="-1" aria-label="Eén blok minder voor: ${w.naam}">−</button><output>0</output><button type="button" data-d="1" aria-label="Eén blok meer voor: ${w.naam}">+</button></div></section>`).join('');
  function toonSchuld() {
    const o = over();
    WIE.forEach(w => { const s = $('beklaagden').querySelector(`[data-w=${w.id}]`), k = s.querySelectorAll('[data-d]'); s.querySelector('.zegt').textContent = w.zegt(); s.querySelector('.blokken').innerHTML = stapel(blok[w.id]); s.querySelector('output').textContent = blok[w.id]; k[0].disabled = !blok[w.id]; k[1].disabled = !o; });
    $('over').textContent = o; $('over-blok').innerHTML = stapel(o);
    const top = WIE.reduce((a, w) => blok[w.id] > blok[a.id] ? w : a, WIE[0]);
    let t = 'Geef met plus en min iedereen zijn deel. Je mag ook blokken laten liggen.';
    if (o < 10) t = o ? `${o === 1 ? 'Er ligt nog 1 blok' : `Er liggen nog ${o} blokken`}. Hoort dat bij iemand, of had niemand dit kunnen voorkomen?` : `Alles is verdeeld. Het meeste ligt bij ${top.naam.toLowerCase()}. Verander nu een feit: verschuift je oordeel mee?`;
    if (blok.ai >= 5) t = 'Je legt het meeste bij het programma. Maar schuld past bij iemand die het anders had kunnen doen en dat snapt. Zie je dat in een programma, dan had je bij de rij hierboven misschien ook het licht aan moeten doen.';
    else if (feit.wist && !blok.maker && o < 10) t = 'De maker wist ervan en krijgt van jou niets. Maakt weten dan niet uit?';
    else if (feit.leert && blok.maker >= 5) t = 'Je houdt de maker verantwoordelijk voor iets wat het programma later leerde. Zoals een ouder voor een kind. Tot welke leeftijd?';
    $('schuld-tekst').textContent = t;
  }
  $('feiten').addEventListener('click', e => { const k = e.target.closest('[data-f]'); if (!k) return; feit[k.dataset.f] = !feit[k.dataset.f]; k.setAttribute('aria-pressed', feit[k.dataset.f]); toonSchuld(); });
  $('beklaagden').addEventListener('click', e => { const k = e.target.closest('[data-d]'); if (!k) return; blok[k.closest('[data-w]').dataset.w] += Number(k.dataset.d); toonSchuld(); stand(); });

  /* ---------- weegschaal ---------- */
  const GEVAL = [['Een chatbot uitzetten', 3, 6, 1, 'chatbot'], ['Een hommel doodslaan', 40, 6, 1, 'hommel'], ['Een hond buiten laten in de vorst', 98, 8, 1, 'hond'], ['Nooit meer AI uitzetten', 3, 6, 9, 'chatbot']];
  let geval = 0;
  $('gevallen').innerHTML = GEVAL.map((g, i) => `<button type="button" data-g="${i}" aria-pressed="${!i}">${g[0]}</button>`).join('');
  function toonSchaal() {
    const kans = Number($('kans').value), kwaad = Number($('kwaad').value), moeite = Number($('moeite').value), links = kans / 100 * kwaad, scheef = Math.max(-1, Math.min(1, (links - moeite) / 4));
    $('o-kans').textContent = kans + '%'; $('o-kwaad').textContent = kwaad + ' van 10'; $('o-moeite').textContent = moeite + ' van 10';
    const m = window.innerWidth <= 700 ? 24 : 17, a = scheef * 15 * Math.PI / 180, arm = 185, bx = 280, by = 82;
    const punt = z => [bx - z * arm * Math.cos(a), by + z * arm * Math.sin(a)];
    const schaaltje = ([x, y], kl, h, naam) => streep(`M${x} ${y}l-52 106M${x} ${y}l52 106`, INKT, 3) + vak(x - 6 - 28, y + 106 - h, 68, h, kl, 4) + vlek(`M${x - 66} ${y + 104}h132q-8 32 -66 32t-66 -32Z`, INKT) + tekst(x, y + 136 + m * 1.1, naam, m, 'text-anchor="middle" font-weight="600"');
    const wezen = WEZENS.find(w => w.id === GEVAL[geval][4]);
    $('schaal').innerHTML = vak(0, 0, 560, 330, '#ffe3bd', 14) + vlek('M272 70h16v220h-16Z', INKT) + vak(214, 286, 132, 14, INKT, 7) + `<g class="${kans >= 50 ? 'aan' : ''}" transform="translate(237 196) scale(.66)">${rond(65, 90, 82, '#ffd09a')}${wezen.svg}</g>` +
      `<path d="M${punt(1).join(' ')}L${punt(-1).join(' ')}" stroke="${INKT}" stroke-width="10" stroke-linecap="round"/>` + rond(bx, by, 13, LICHT) + schaaltje(punt(1), '#c2256b', 4 + links * 8, 'risico') + schaaltje(punt(-1), CHIP, 4 + moeite * 8, 'moeite');
    const wat = links > moeite + .15 ? 'Het risico weegt zwaarder. Wees voorzichtig, ook al weet je het niet zeker.' : links < moeite - .15 ? 'De moeite weegt zwaarder. Je neemt het risico dat je je vergist.' : 'Precies in balans. Nu moet je echt kiezen.';
    $('schaal-tekst').textContent = wat + (kans > 0 && kans <= 10 && links > moeite ? ' Een kleine kans kan dus toch de doorslag geven.' : '') + (kans === 0 ? ' Je bent volkomen zeker dat er niemand is. Hoe weet je dat?' : '');
  }
  D.groep($('gevallen'), 'g', i => { geval = Number(i); const g = GEVAL[geval]; $('kans').value = g[1]; $('kwaad').value = g[2]; $('moeite').value = g[3]; toonSchaal(); });
  ['kans', 'kwaad', 'moeite'].forEach(id => $(id).addEventListener('input', toonSchaal));

  /* ---------- de eindstand ---------- */
  const lijst = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1];
  function stand() {
    const nu = D.rij, r = D.redenen, aan = WEZENS.filter(w => nu[w.id] && !w.vast), h = [], bots = [];
    const anders = D.begin ? WEZENS.filter(w => D.begin[w.id] !== nu[w.id]) : [];
    h.push(`<p>Het licht brandt bij ${aan.length ? lijst(aan.map(w => w.hij)) + ', en bij jou' : 'niemand behalve jou'}. ${anders.length ? `Sinds je eerste reden veranderde je van gedachten over ${lijst(anders.map(w => w.hij))}.` : D.begin ? 'Dat is nog zoals je begon.' : 'Je hebt nog geen reden getest. Dat kan <a href="#redenen">hierboven</a>.'}</p>`);
    const groepen = [['houdt', 'Bleef staan'], ['wankelt', 'Wankelt'], ['valt', 'Losgelaten']].map(([k, n]) => [n, Object.keys(r).filter(x => r[x] === k)]).filter(g => g[1].length);
    if (groepen.length) h.push('<dl>' + groepen.map(([n, ids]) => `<dt>${n}</dt><dd>${ids.map(i => D.NAMEN[i]).join('<br>')}</dd>`).join('') + '</dl>');
    if (nu.thermostaat && !nu.hommel) bots.push('Een thermostaat maakt volgens jou iets mee, en een hommel niet. Wat heeft een thermostaat dat een hommel mist?');
    if (nu.chatbot && !nu.hond) bots.push('De chatbot wel en de hond niet: telt praten voor jou zwaarder dan een lijf dat pijn kan krijgen?');
    if (r.praat === 'houdt' && !nu.chatbot) bots.push('Je houdt vast aan ‘hij praat als een mens, dus is er iemand’. Toch staat de chatbot uit.');
    if (r.praat === 'houdt' && nu.baby) bots.push('Een baby praat niet en staat toch aan. Praten is dus niet het hele verhaal.');
    if (r.chips === 'houdt' && D.ruil === 'blijft') bots.push('In een hoofd vol chips blijft het licht volgens jou aan. Toch vind je dat chips niet kunnen voelen. Dat kan niet allebei.');
    if (r.binnen === 'houdt' && nu.buur) bots.push('In de chatbot zie je geen gevoel, dus is het er niet. In het hoofd van je buurvrouw zie je het ook niet.');
    if (r.chips === 'houdt' && nu.boom) bots.push('Voelen doe je met hersenen, zeg je. Een boom heeft geen hersenen en staat aan.');
    if (D.schuld.ai && !nu.chatbot) bots.push(`Je gaf een programma ${D.schuld.ai === 1 ? '1 blok' : D.schuld.ai + ' blokken'} schuld. Kan iets schuld hebben als er niemand thuis is?`);
    if (!nu.chatbot && Object.keys(r).length === 5 && Object.values(r).every(v => v === 'valt')) bots.push('Je liet alle vijf de redenen los, en de chatbot staat nog steeds uit. Dat mag. Maar welke zesde reden heb je dan?');
    h.push(bots.length ? `<h3>Hier botst iets</h3><ul>${bots.slice(0, 3).map(b => `<li>${b}</li>`).join('')}</ul><p>Dat is geen fout. Zoeken waar je eigen gedachten botsen, en er dan één loslaten: dat ís filosofie.</p>` : '<p>Je antwoorden spreken elkaar niet tegen, voor zover deze pagina dat kan zien. Zoek nu iemand die het anders ziet en vraag naar de reden.</p>');
    $('stand').innerHTML = h.join('');
  }
  D.maakRij($('rij2'), () => {});
  window.addEventListener('rij', stand); window.addEventListener('oordeel', stand); window.addEventListener('resize', toonSchaal);
  toonSchuld(); toonSchaal(); window.dispatchEvent(new Event('rij'));
})();
