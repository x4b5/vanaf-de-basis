/* Het tweede deel: verantwoordelijkheid verdelen, de weegschaal, en de eindstand die jouw antwoorden naast elkaar legt. */
(function () {
  'use strict';
  const D = window.Denk, { INKT, LICHT, CHIP, HUID, WIT, vlek, streep, vak, rond, tekst, WEZENS } = window.Teken;
  const $ = id => document.getElementById(id);

  /* ---------- schuld ---------- */
  const FEITEN = [['tijd', 'De arts had tien seconden per foto'], ['wist', 'De maker wist van de fout'], ['leert', 'Het programma leerde na levering door']];
  const feit = { tijd: false, wist: false, leert: false };
  const buste = (jas, haar, extra = '') => vlek('M10 120V96q0 -24 26 -24h48q26 0 26 24v24Z', jas) + rond(60, 42, 27, HUID) + vlek('M33 42q0 -32 27 -32t27 32q-10 -14 -27 -14t-27 14Z', haar) + extra;
  const WIE = [
    { id: 'arts', naam: 'De arts', svg: buste(WIT, '#5a2d18', streep('M44 74v18q0 12 14 12t14 -12V74', CHIP, 5) + rond(58, 106, 6, CHIP)), zegt: () => feit.tijd ? '‘Met tien seconden per foto is een eigen oordeel niet mogelijk.’' : '‘Het programma presteerde maandenlang goed. Vertrouwen was redelijk.’' },
    { id: 'huis', naam: 'Het ziekenhuis', svg: vak(14, 26, 92, 94, WIT, 4) + vak(48, 4, 24, 30, WIT, 3) + vlek('M56 8h8v7h7v8h-7v7h-8v-7h-7v-8h7Z', '#e2364f') + [24, 52, 80].map(x => vak(x, 46, 16, 16, '#6fc7e8', 2) + vak(x, 70, 16, 16, '#6fc7e8', 2)).join('') + vak(50, 96, 20, 24, INKT, 2), zegt: () => feit.tijd ? '‘Zonder dit tempo krijgen andere patiënten helemaal geen onderzoek.’' : '‘Het programma was goedgekeurd en volgens de regels ingevoerd.’' },
    { id: 'maker', naam: 'De maker', svg: buste('#8d5bb0', '#2e2230', vak(36, 92, 48, 28, INKT, 4) + vak(41, 97, 38, 19, '#d9fff8', 2)), zegt: () => feit.wist ? '‘De beperking stond in de handleiding, op bladzijde 212.’' : feit.leert ? '‘Bij levering maakte het deze fout niet. Dit is later aangeleerd.’' : '‘Geen enkel systeem is foutloos. De foutkans hebben we gemeld.’' },
    { id: 'ai', naam: 'Het programma', svg: vak(12, 14, 96, 78, INKT, 10) + vak(21, 23, 78, 60, '#d9fff8', 4) + streep('M34 70h52M34 58h34M34 46h44M34 34h20', CHIP, 5) + vak(48, 92, 24, 14, INKT) + vak(30, 106, 60, 12, INKT, 6), zegt: () => 'Uitvoer: geen afwijking, zekerheid 96 procent. Het programma kan geen verweer voeren.' }
  ];
  const blok = D.schuld = { arts: 0, huis: 0, maker: 0, ai: 0 };
  const over = () => 10 - WIE.reduce((s, w) => s + blok[w.id], 0), stapel = n => '<i></i>'.repeat(n);
  $('feiten').innerHTML = FEITEN.map(([id, t]) => `<button type="button" data-f="${id}" aria-pressed="false">${t}</button>`).join('');
  $('beklaagden').innerHTML = WIE.map(w => `<section data-w="${w.id}"><svg viewBox="0 0 120 120" aria-hidden="true">${w.svg}</svg><h3>${w.naam}</h3><p class="zegt" aria-live="polite"></p><div class="blokken" aria-hidden="true"></div><div class="tel"><button type="button" data-d="-1" aria-label="Eén punt minder voor: ${w.naam}">−</button><output>0</output><button type="button" data-d="1" aria-label="Eén punt meer voor: ${w.naam}">+</button></div></section>`).join('');
  function toonSchuld() {
    const o = over();
    WIE.forEach(w => { const s = $('beklaagden').querySelector(`[data-w=${w.id}]`), k = s.querySelectorAll('[data-d]'); s.querySelector('.zegt').textContent = w.zegt(); s.querySelector('.blokken').innerHTML = stapel(blok[w.id]); s.querySelector('output').textContent = blok[w.id]; k[0].disabled = !blok[w.id]; k[1].disabled = !o; });
    $('over').textContent = o; $('over-blok').innerHTML = stapel(o);
    const top = WIE.reduce((a, w) => blok[w.id] > blok[a.id] ? w : a, WIE[0]), gelijk = WIE.filter(w => blok[w.id] === blok[top.id]).length > 1;
    let t = 'Verdeel de punten met plus en min. Je mag ook punten onverdeeld laten.';
    if (o < 10) t = o ? `${o === 1 ? 'Er is nog 1 punt' : `Er zijn nog ${o} punten`} over. Laat je die liggen, dan zeg je dat een deel van deze schade niemands verantwoordelijkheid is.` : `Alles is verdeeld${gelijk ? ', zonder één duidelijk zwaartepunt' : `, met het zwaartepunt bij ${top.naam.toLowerCase()}`}. Verander een feit en ga na of je verdeling dan nog klopt.`;
    if (blok.ai >= 5 && !gelijk) t = 'Je legt het zwaartepunt bij het programma. Een verwijt veronderstelt iemand die redenen begrijpt en anders had kunnen handelen. Wie dat aan een programma toeschrijft, schrijft het meer toe dan rekenwerk.';
    else if (feit.wist && !blok.maker && o < 10) t = 'De maker kende de fout en draagt bij jou niets. Kennis vooraf geldt meestal juist als reden voor verwijt.';
    else if (feit.leert && blok.maker >= 5) t = 'Je houdt de maker verantwoordelijk voor wat het programma later leerde. Dan telt voor jou het in omloop brengen van een onvoorspelbaar systeem, niet de controle over deze ene fout.';
    $('schuld-tekst').textContent = t;
  }
  $('feiten').addEventListener('click', e => { const k = e.target.closest('[data-f]'); if (!k) return; feit[k.dataset.f] = !feit[k.dataset.f]; k.setAttribute('aria-pressed', feit[k.dataset.f]); toonSchuld(); });
  $('beklaagden').addEventListener('click', e => { const k = e.target.closest('[data-d]'); if (!k) return; blok[k.closest('[data-w]').dataset.w] += Number(k.dataset.d); toonSchuld(); stand(); });

  /* ---------- weegschaal ---------- */
  const GEVAL = [['Een chatbot uitzetten', 3, 6, 1, 'chatbot'], ['Een hommel doodslaan', 40, 6, 1, 'hommel'], ['Een hond in de vorst laten staan', 98, 8, 1, 'hond'], ['Nooit meer een AI uitzetten', 3, 6, 9, 'chatbot']];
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
      `<path d="M${punt(1).join(' ')}L${punt(-1).join(' ')}" stroke="${INKT}" stroke-width="10" stroke-linecap="round"/>` + rond(bx, by, 13, LICHT) + schaaltje(punt(1), '#c2256b', 4 + links * 8, 'verwacht leed') + schaaltje(punt(-1), CHIP, 4 + moeite * 8, 'prijs');
    const wat = links > moeite + .15 ? 'Het verwachte leed weegt zwaarder. Voorzichtigheid is redelijk, ook zonder zekerheid.' : links < moeite - .15 ? 'De prijs weegt zwaarder. Je aanvaardt het risico dat je je vergist.' : 'Het verwachte leed en de prijs zijn bijna even zwaar. Met deze weegschaal alleen kom je er hier dus niet uit.';
    $('drempel').textContent = kwaad ? `Met jouw waarden: ${String(kans / 100).replace('.', ',')} × ${kwaad} = ${links.toFixed(2).replace('.', ',')}, tegenover een prijs van ${moeite}. Voorzichtigheid loont vanaf een kans van ${moeite > kwaad ? 'meer dan 100 procent, dus nooit' : Math.round(moeite / kwaad * 100) + ' procent'}.` : 'Zonder leed valt er niets te vermijden.';
    $('schaal-tekst').textContent = wat + (kans > 0 && kans <= 10 && links > moeite + .15 ? ' Ook een kleine kans kan dus de doorslag geven.' : '') + (kans === 0 ? ' Een kans van precies nul betekent dat geen enkel bewijs je nog kan overtuigen.' : '');
  }
  D.groep($('gevallen'), 'g', i => { geval = Number(i); const g = GEVAL[geval]; $('kans').value = g[1]; $('kwaad').value = g[2]; $('moeite').value = g[3]; toonSchaal(); });
  ['kans', 'kwaad', 'moeite'].forEach(id => $(id).addEventListener('input', toonSchaal));

  /* ---------- de eindstand ---------- */
  const lijst = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1];
  function stand() {
    const nu = D.rij, r = D.redenen, aan = WEZENS.filter(w => nu[w.id] && !w.vast), h = [], bots = [];
    const anders = D.begin ? WEZENS.filter(w => D.begin[w.id] !== nu[w.id]) : [];
    h.push(`<p>Volgens jou is er ervaring bij ${aan.length ? lijst(aan.map(w => w.hij)) + ', en bij jezelf' : 'niemand behalve jezelf'}. ${anders.length ? `Sinds het eerste argument veranderde je oordeel over ${lijst(anders.map(w => w.hij))}.` : D.begin ? 'Dat is hetzelfde als aan het begin.' : 'Je hebt nog geen argument getoetst. Dat kan <a href="#redenen">hierboven</a>.'}</p>`);
    const groepen = [['houdt', 'Houdt stand'], ['wankelt', 'Verzwakt'], ['valt', 'Verworpen']].map(([k, n]) => [n, Object.keys(r).filter(x => r[x] === k)]).filter(g => g[1].length);
    if (groepen.length) h.push('<dl>' + groepen.map(([n, ids]) => `<dt>${n}</dt><dd>${ids.map(i => D.NAMEN[i]).join('<br>')}</dd>`).join('') + '</dl>');
    if (nu.thermostaat && !nu.hommel) bots.push('Een thermostaat ervaart volgens jou iets en een hommel niet. Beide reageren op hun omgeving, maar de hommel doet dat veel rijker. Welk kenmerk geeft de doorslag?');
    if (nu.chatbot && !nu.hond) bots.push('De chatbot wel en de hond niet: dan weegt taal voor jou zwaarder dan een lichaam met pijnzenuwen.');
    if (r.praat === 'houdt' && !nu.chatbot) bots.push('Je aanvaardt dat menselijk praten bewijst dat er iemand is, maar je schrijft de chatbot geen ervaring toe.');
    if (r.praat === 'houdt' && nu.baby) bots.push('Je vindt dat praten als een mens bewijst dat er iemand is, maar een baby praat niet en ervaart volgens jou toch iets. Dat kan samengaan, maar dan mag je uit níét praten niet afleiden dat er niemand is.');
    if (r.chips === 'houdt' && D.ruil === 'blijft') bots.push('Bij volledige vervanging door chips blijft de ervaring volgens jou bestaan. Tegelijk stel je dat ervaring hersenen vereist. Die twee sluiten elkaar uit.');
    if (r.binnen === 'houdt' && nu.buur) bots.push('Volgens jou houdt het argument stand dat iets geen gevoel heeft als je dat binnenin niet kunt vinden. In de hersenen van je buurvrouw is ook geen gevoel te vinden, maar haar schrijf je wel ervaring toe.');
    const zonder = WEZENS.filter(w => ['steen', 'thermostaat', 'boom', 'chatbot'].includes(w.id) && nu[w.id]);
    if (r.chips === 'houdt' && zonder.length) bots.push(`Ervaring vereist volgens jou hersenen. Toch schrijf je ook ervaring toe aan ${lijst(zonder.map(w => w.hij))}, en daar zitten geen hersenen in.`);
    if (r.binnen === 'houdt' && nu.chatbot) bots.push('Je aanvaardt dat er in een chatbot geen gevoel zit, omdat er binnenin alleen rekenwerk te vinden is. Toch schrijf je de chatbot ervaring toe. Die twee oordelen sluiten elkaar uit.');
    if (D.schuld.ai && !nu.chatbot) bots.push(`Je gaf het programma ${D.schuld.ai === 1 ? '1 punt' : D.schuld.ai + ' punten'} verantwoordelijkheid, terwijl een chatbot volgens jou niets ervaart. Dan moet verantwoordelijkheid zonder ervaring mogelijk zijn.`);
    if (!nu.chatbot && Object.keys(r).length === 5 && Object.values(r).every(v => v === 'valt')) bots.push('Je verwerpt alle vijf de argumenten en houdt toch vol dat de chatbot niets ervaart. Dat kan juist zijn, maar het rust dan op een argument dat hier niet staat.');
    h.push(bots.length ? `<h3>Spanningen in je standpunt</h3><ul>${bots.slice(0, 3).map(b => `<li>${b}</li>`).join('')}</ul><p>Je kunt zo’n spanning oplossen door één van beide oordelen te herzien, of door een onderscheid te noemen dat ze verenigbaar maakt. Dat werk is een groot deel van de filosofie.</p>` : '<p>Tussen deze antwoorden vindt de pagina geen tegenspraak. Samenhang is nodig voor een goed standpunt, maar niet voldoende: ook een samenhangend geheel kan onjuist zijn.</p>');
    $('stand').innerHTML = h.join('');
  }
  D.maakRij($('rij2'), () => {});
  window.addEventListener('rij', stand); window.addEventListener('oordeel', stand); window.addEventListener('resize', toonSchaal);
  toonSchuld(); toonSchaal(); window.dispatchEvent(new Event('rij'));
})();
