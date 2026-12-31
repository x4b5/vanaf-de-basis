/* De straat. Elke gebeurtenis is een verdieping: massief als het vaststaat, doorschijnend als het gepland is, een stippellijn als het een schatting is.
   Alle datums staan in SPOREN; de bronnen staan in de panden zelf. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const { pad, vak, rond, blok, licht, diep, KLEUR, MODEL, INKT } = window.Teken, { bordje, wijd, f1 } = window.Helder;

  // t: moment als jaartal met breuk, tot: einde van een periode, soort: vast, plan of gok
  const SPOREN = [
    { naam: 'AI', id: 'ai', items: [
      { t: 2026.92, soort: 'vast', tekst: 'Vanaf 2 december moeten ook AI-systemen die al op de markt waren, laten merken dat hun tekst of beeld door AI is gemaakt.' },
      { t: 2027.45, soort: 'gok', tekst: 'Rond juli haalt AI taken van 200 uur, als de groei van nu zo doorgaat.' },
      { t: 2027.92, soort: 'vast', tekst: 'Vanaf 2 december gelden strenge regels voor AI die meebeslist over mensen.' },
      { t: 2028.58, soort: 'vast', tekst: 'Vanaf 2 augustus gelden die regels ook voor AI in producten, zoals machines.' }] },
    { naam: 'Stroomnet', id: 'stroom', items: [
      { t: 2026.5, soort: 'vast', tekst: 'Sinds 1 juli staan huizen en bedrijven in één wachtrij voor het stroomnet.' },
      { t: 2030.5, soort: 'gok', tekst: 'Datacenters gebruiken wereldwijd twee keer zoveel stroom als in 2025.' },
      { t: 2033.1, tot: 2035.9, soort: 'gok', tekst: 'Ergens tussen 2033 en 2035 is de wachtrij in Utrecht opgelost, verwacht de gemeente.' }] },
    { naam: 'Batterijen', id: 'batterijen', items: [
      { t: 2027.05, soort: 'vast', tekst: 'Op 1 januari stopt salderen. Zonnestroom zelf bewaren levert dan meer op.' },
      { t: 2027.6, soort: 'gok', tekst: 'Batterijen worden weer goedkoper, na een stijging in 2026.' }] },
    { naam: 'Afslankmedicijnen', id: 'afslanken', items: [
      { t: 2026.39, soort: 'vast', tekst: 'In mei kreeg Wegovy als pil een positief oordeel van het Europees Geneesmiddelenbureau. Tot dan toe was dit afslankmiddel er alleen als prik.' },
      { t: 2027.5, soort: 'plan', tekst: 'Het Zorginstituut werkt weer aan zijn advies of afslankmedicijnen vergoed moeten worden. Wanneer dat klaar is, is nog niet bekend.' }] },
    { naam: 'Nieuwe versleuteling', id: 'quantum', items: [
      { t: 2026.92, soort: 'plan', tekst: 'Eind 2026 moeten alle EU-landen zijn begonnen met de overstap op versleuteling die bestand is tegen quantumcomputers.' },
      { t: 2030.92, soort: 'plan', tekst: 'Eind 2030 gebruiken vitale diensten, zoals energie en zorg, de nieuwe versleuteling.' },
      { t: 2035.85, soort: 'plan', tekst: 'Eind 2035 is overal de nieuwe versleuteling in gebruik.' }] },
    { naam: 'Digitale portemonnee en euro', id: 'portemonnee', items: [
      { t: 2026.92, soort: 'vast', tekst: 'Eind 2026 moet elk EU-land een digitale portemonnee aanbieden, een app voor je identiteitsgegevens. Nederland haalt dat niet.' },
      { t: 2027.4, soort: 'plan', tekst: 'Vóór de zomer mag iedereen reageren op de Nederlandse wet voor de portemonnee.' },
      { t: 2027.87, soort: 'plan', tekst: 'De Europese Centrale Bank begint een proef met de digitale euro.' },
      { t: 2028.5, soort: 'plan', tekst: 'Inloggen bij de overheid kan met de digitale portemonnee, is het streven.' },
      { t: 2029.5, soort: 'plan', tekst: 'De digitale euro wordt mogelijk ingevoerd.' }] }
  ];
  const SOORT = { vast: 'staat vast', plan: 'gepland', gok: 'schatting' };
  const PANDEN = [...SPOREN.map(s => s.id), 'kiosk', 'net-niet'], KORT = ['AI', 'Stroom', 'Batterijen', 'Afslanken', 'Quantum', 'Digitaal geld', 'Kiosk', 'Bouwput'];
  let open = '';

  /* een verdieping van 112 breed; (x, y) is linksonder op de voorkant */
  const B = 112, D = 40, V = 27;
  function verdieping(x, y, k, soort, nieuw) {
    const t = y - V, vorm = `M${x} ${t}l${D * .7} ${-D * .45}h${B}v${V}l${-D * .7} ${D * .45}h${-B}ZM${x} ${t}h${B}v${V}M${x + B} ${t}l${D * .7} ${-D * .45}`;
    const ramen = kleur => [0, 1, 2, 3].map(i => vak(x + 11 + i * 25, t + 7, 15, 13, kleur, 2)).join('');
    const rand = nieuw ? pad(vorm, 'none', 9, '#ffe27a') : '';
    if (soort === 'vast') return rand + blok(x, t, B, V, D, k) + ramen(licht(k, .72));
    if (soort === 'plan') return rand + `<g opacity=".5">${blok(x, t, B, V, D, licht(k, .25))}</g>` + pad(vorm, 'none', 1.6, k) + ramen('#ffffff');
    return rand + pad(vorm, 'rgb(255 255 255 / .55)', 2.6, INKT, 'stroke-dasharray="1 6"');
  }
  /* de begane grond, voor elk pand anders */
  const VOET = {
    ai: (x, y, k) => vak(x + 8, y - 44, 62, 34, '#dff3ff', 3) + pad(`M${x + 29} ${y - 44}v34M${x + 50} ${y - 44}v34`, 'none', 2.5, diep(k)) + vak(x + 79, y - 46, 24, 46, diep(k), 2) + rond(x + 97, y - 22, 2.4, '#ffe27a'),
    stroom: (x, y, k) => vak(x + 10, y - 46, 40, 46, diep(k, .4), 2) + pad(`M${x + 30} ${y - 46}v46M${x + 15} ${y - 36}h10M${x + 35} ${y - 36}h10M${x + 15} ${y - 28}h10M${x + 35} ${y - 28}h10`, 'none', 2.5, licht(k)) + pad(`M${x + 82} ${y - 48}l19 33h-38Z`, '#ffe27a', 3, INKT) + pad(`M${x + 84} ${y - 38}l-6 11h7l-3 9`, 'none', 3, INKT),
    batterijen: (x, y, k) => vak(x + 12, y - 42, 34, 24, '#dff3ff', 2) + pad(`M${x + 29} ${y - 42}v24`, 'none', 2.5, '#ffffff') + vak(x + 56, y - 46, 23, 46, '#ffffff', 2) + rond(x + 74, y - 22, 2.4, INKT) + vak(x + 86, y - 34, 17, 30, '#ffffff', 3) + vak(x + 89, y - 18, 11, 11, '#ffab1a', 1),
    afslanken: (x, y, k) => vak(x + 9, y - 42, 56, 30, '#ffffff', 3) + rond(x + 24, y - 21, 7, '#7ed08c') + vak(x + 38, y - 33, 9, 18, '#4b9bf0', 2) + vak(x + 51, y - 27, 9, 12, '#ffc933', 2) + vak(x + 77, y - 46, 25, 46, diep(k), 2) + pad(`M${x + 89.5} ${y - 38}v14M${x + 82.5} ${y - 31}h14`, 'none', 5, '#ffffff'),
    quantum: (x, y, k) => [8, 32, 72, 96].map(p => vak(x + p, y - 48, 9, 48, '#eaf3ff', 1)).join('') + vak(x + 46, y - 42, 21, 42, diep(k, .45), 2) + rond(x + 56, y - 22, 6, '#ffe27a'),
    portemonnee: (x, y, k) => pad(`M${x + 38} ${y}v-28a18 18 0 0 1 36 0v28Z`, diep(k, .45)) + vak(x + 9, y - 42, 18, 26, '#fff6ef', 8) + vak(x + 85, y - 42, 18, 26, '#fff6ef', 8) + pad(`M${x + 30} ${y}h52v-5h-52Z`, '#ffffff'),
  };

  function pand(i, x, y, jaar) {
    const id = PANDEN[i], spoor = SPOREN[i];
    if (!spoor) return id === 'kiosk' ? `<g transform="translate(${x + 56} ${y})">${MODEL.kiosk()}</g>` : `<g transform="translate(${x + 56} ${y})">${MODEL.bouwput()}</g>`;
    const k = KLEUR[id], er = spoor.items.filter(e => Math.floor(e.t) <= jaar);
    let s = blok(x, y - 54, B, 54, D, k) + VOET[id](x, y, k) + pad(`M${x - 4} ${y - 54}h${B + 8}`, 'none', 5, diep(k)), t = y - 54;
    er.forEach(e => { s += verdieping(x, t, k, e.soort, Math.floor(e.t) === jaar); t -= V; });
    return s + `<g transform="translate(${x + 68} ${t - 4}) scale(.62)">${MODEL[id]()}</g>`;
  }

  const boom = (x, y) => vak(x - 3, y - 26, 6, 26, '#a8704f') + rond(x, y - 38, 17, '#7ec86a') + rond(x + 6, y - 43, 10, '#9bdb84');
  const auto = (x, y, k) => pad(`M${x} ${y - 6}v-13h13l10 -13h30l12 13h11v13Z`, k) + pad(`M${x + 17} ${y - 19}l8 -9h10v9ZM${x + 39} ${y - 19}v-9h12l8 9Z`, '#e9f6ff') + rond(x + 17, y - 5, 8, INKT) + rond(x + 58, y - 5, 8, INKT) + rond(x + 17, y - 5, 3, '#ffffff') + rond(x + 58, y - 5, 3, '#ffffff');

  function tekenStraat() {
    const svg = $('straat'), w = svg.clientWidth || 1200, smal = w < 760, per = smal ? 3 : 8, stap = smal ? 184 : 182, W = smal ? 560 : Math.max(1500, 0), rijen = Math.ceil(8 / per), RH = smal ? 408 : 460, jaar = +$('jaar').value, mist = (jaar - 2026) / 9;
    const maat = Math.max(16, 15 / (w / W)), links = (W - per * stap) / 2 + 14; let s = `<defs><linearGradient id="v-lucht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9c7"/><stop offset="1" stop-color="#fff6ef"/></linearGradient><filter id="waas" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="26"/></filter></defs>`;
    for (let r = 0; r < rijen; r++) {
      const laag = smal && r === rijen - 1 ? 130 : 0, y = r * RH + RH - 92 - laag, n = Math.min(per, 8 - r * per);
      s += `<rect y="${r * RH}" width="${W}" height="${RH + 1}" fill="url(#v-lucht)"/>`;
      /* verre huizen, dan de stoep en de weg */
      for (let i = 0; i < W / 74; i++) { const h = 60 + (i * 53 + r * 31) % 74; s += vak(i * 74, y - 26 - h, 66, h, '#ffcdb8', 3); }
      s += pad(`M0 ${y - 26}H${W}V${y + 12}H0Z`, '#f3d3bf') + pad(`M0 ${y + 12}H${W}v8H0Z`, '#dba98f') + pad(`M0 ${y + 20}H${W}V${(r + 1) * RH - laag}H0Z`, '#8b7d86') + pad(`M10 ${y + 32}H${W}`, 'none', 3.5, '#ffffff', 'stroke-dasharray="26 22"');
      for (let c = 0; c < n; c++) {
        const i = r * per + c, x = links + c * stap; if (!smal && c) s += boom(x - 18, y + 8);
        s += `<g class="huis${PANDEN[i] === open ? ' aan' : ''}" data-pand="${PANDEN[i]}">${pad(`M${x - 6} ${y - 40}h${B + D}v44h${-B - D}Z`, 'transparent')}${pand(i, x, y + 2, jaar)}</g>`;
      }
      /* mist: hoe verder weg, hoe minder je ziet */
      if (mist) s += `<g filter="url(#waas)" opacity="${f1(mist * .85)}" pointer-events="none">${[.08, .38, .7, .97].map((p, i) => `<ellipse cx="${W * p}" cy="${y - 250 + (i % 2) * 60}" rx="${W * .2}" ry="46" fill="#ffffff"/><ellipse cx="${W * (p + .12)}" cy="${y - 26}" rx="${W * .16}" ry="17" fill="#ffffff"/>`).join('')}</g>`;
      if (!smal) s += auto(links + 1.5 * stap + 20, y + 86, '#2f86e8') + auto(links + 5.5 * stap + 20, y + 86, '#ffab1a');
      for (let c = 0; c < n; c++) {
        const i = r * per + c, naam = KORT[i], b = wijd(naam, 600) * maat + maat * 2.9, mid = links + c * stap + B / 2 + 10;
        s += `<g data-pand="${PANDEN[i]}">${bordje({ x: Math.max(maat * 1.2, mid - b / 2 + maat * .9), y: y + (smal ? 56 : 44), n: i + 1, naam, maat, aan: PANDEN[i] === open })}</g>`;
      }
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${rijen * RH - (smal ? 130 : 0)}`);
    svg.innerHTML = s;
  }

  function kiesJaar(jaar) {
    $('jaar').value = jaar; $('o-jaar').textContent = jaar;
    const alle = SPOREN.flatMap(spoor => spoor.items.map(e => ({ ...e, spoor }))), er = alle.filter(e => Math.floor(e.t) <= jaar), n = k => er.filter(e => e.soort === k).length;
    const nieuw = er.filter(e => Math.floor(e.t) === jaar || (e.tot && jaar <= Math.floor(e.tot)));
    $('telling').textContent = `Tot en met ${jaar} telt de straat ${er.length} verdiepingen: ${n('vast')} vast, ${n('plan')} gepland en ${n('gok')} geschat.` + (jaar >= 2029 ? ' Alles wat hier na 2028 bij komt, is gepland of geschat.' : '');
    $('gebeurt').innerHTML = nieuw.length ? nieuw.map(e => `<li><i class="teken ${e.soort}"></i><span><a href="#${e.spoor.id}">${e.spoor.naam}</a> (${SOORT[e.soort]}). ${e.tekst}</span></li>`).join('')
      : '<li><i></i><span>Dit jaar komt er niets bij. Dat betekent niet dat er niets gebeurt. Voor verre jaren bestaan nog weinig plannen.</span></li>';
    tekenStraat();
  }

  /* naar binnen: het pand opengesneden, met het verste jaar bovenin en de twijfel in de kelder */
  function binnen(id, scrol) {
    open = PANDEN.includes(id) ? id : ''; const el = open && $(open);
    document.querySelectorAll('.pand').forEach(p => p.classList.toggle('open', p === el));
    $('binnen').classList.toggle('bezoek', !!el);
    if (el) {
      const v = PANDEN[(PANDEN.indexOf(open) + 1) % PANDEN.length]; $('volgend-pand').dataset.pand = v; $('volgend-pand').textContent = `Volgend pand: ${$(v).querySelector('.adres').textContent.toLowerCase()} →`;
      window.Proeven.binnen(open);
      if (scrol) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    tekenStraat();
  }
  SPOREN.forEach(s => {
    document.querySelector(`[data-van="${s.id}"]`).innerHTML = s.items.slice().reverse().map(e => `<li class="${e.soort}"><b>${Math.floor(e.t)}${e.tot ? ' tot ' + Math.floor(e.tot) : ''}</b><p>${e.tekst}</p><i>${SOORT[e.soort]}</i></li>`).join('');
  });
  document.querySelectorAll('[data-model]').forEach(m => { m.innerHTML = MODEL[m.dataset.model](); });

  $('jaar').addEventListener('input', e => kiesJaar(+e.target.value));
  document.addEventListener('click', e => { const p = e.target.closest('[data-pand]'); if (p) { if (location.hash === '#' + p.dataset.pand) binnen(p.dataset.pand, true); else location.hash = p.dataset.pand; } });
  $('terug-straat').addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  addEventListener('hashchange', () => binnen(location.hash.slice(1), true));
  addEventListener('resize', tekenStraat);
  window.Straat = { SOORT };
  addEventListener('DOMContentLoaded', () => { kiesJaar(+$('jaar').value); binnen(location.hash.slice(1), !!location.hash); });
})();
