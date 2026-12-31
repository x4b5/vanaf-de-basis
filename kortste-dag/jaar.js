/* Het lint is het jaar. Waar het lint staat, bepaalt welke dag je ziet, welke zon er schijnt en welk verhaal erbij hoort. Dag 0 is 1 december 2026. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { pad, zon, verloop } = window.Teken, { f1 } = window.Helder;
  const LAATST = 395, BREED = 9, HOOG = 112, VOORUIT = 117, ACHTERUIT = 334; // op dag 117 gaat de klok vooruit, op dag 334 terug
  const PLEKKEN = {
    groningen: { naam: 'Groningen', breedte: 53.219, lengte: 6.567, land: 'nl' }, utrecht: { naam: 'Utrecht', breedte: 52.091, lengte: 5.122, land: 'nl' }, maastricht: { naam: 'Maastricht', breedte: 50.851, lengte: 5.691, land: 'nl' },
    noordkaap: { naam: 'Noordkaap', breedte: 71.17, lengte: 25.78, land: 'noord' }, libreville: { naam: 'Libreville', breedte: .39, lengte: 9.45, land: 'evenaar', vast: true } // Gabon: dezelfde wintertijd als wij, geen zomertijd
  };
  const TUSSENDOOR = [
    [0, 'De zon staat laag en de middagen zijn kort. De zon gaat elke dag nog iets eerder onder, maar rond 13 december houdt dat op.'],
    [38, 'De zon gaat al weken steeds later onder, en komt nu ook elke ochtend eerder op. Daardoor komt er aan beide kanten van de dag licht bij.'],
    [78, 'Er komt elke dag ongeveer vier minuten licht bij. De zon klimt ook elke middag wat hoger. Vergelijk zijn baan met die van 21 december.'],
    [122, 'De avonden worden nog steeds langer. Er komt alleen elke dag iets minder licht bij dan de dag ervoor, omdat de langste dag nadert.'],
    [209, 'De langste dag is voorbij. Het verschil is nog klein: er gaat per dag minder dan een minuut licht af.'],
    [222, 'De avonden worden korter, eerst langzaam en dan steeds sneller. Ook de baan van de zon zakt weer.'],
    [301, 'Het licht gaat er snel af. Sleep de zon in de tekening bovenaan naar zeven uur in de avond en blader dag voor dag door oktober. Dan zie je vanaf welke dag de zon op dat tijdstip al onder is.'],
    [339, 'De dagen worden nog korter, maar steeds langzamer. In december gaat de zon opnieuw al later onder terwijl hij ’s ochtends ook nog later opkomt.']];

  const nacht = i => Date.UTC(2026, 11, 1 + i) - 36e5;
  const verhalen = [...document.querySelectorAll('[data-dag]')].map(el => ({ el, dag: +el.dataset.dag, van: +el.dataset.van, tot: +el.dataset.tot }));
  let plaats = 'utrecht', plek = PLEKKEN.utrecht, zomertijd = true, dagen = [], dag = -1, wijze = 'onder', vast = 720, reis = 0, huidig = null;

  const extra = i => zomertijd && !plek.vast && i >= VOORUIT && i < ACHTERUIT ? 60 : 0;
  const klok = m => { const t = ((Math.round(m) % 1440) + 1440) % 1440; return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const duur = m => { const t = Math.round(m); return Math.floor(t / 60) + ' uur ' + (t % 60 ? t % 60 + ' min' : ''); };
  const datum = (i, vorm = { day: 'numeric', month: 'long' }) => new Date(nacht(i) + 36e5).toLocaleDateString('nl-NL', { ...vorm, timeZone: 'UTC' });
  const verschil = (s, meer, minder) => { const a = Math.abs(Math.round(s)); return a < 1 ? 'gelijk aan gisteren' : `${a < 90 ? a + ' s' : f1(a / 60).toLocaleString('nl-NL') + ' min'} ${s > 0 ? meer : minder}`; };
  const lengte = d => d.licht < 1 ? 0 : d.licht > 1439 ? 1440 : d.licht;

  /* ---- het lint ---- */
  function tekenLint() {
    const B = (LAATST + 1) * BREED, y = m => HOOG - Math.max(0, Math.min(1440, m)) / 1440 * HOOG, xm = i => (i + .5) * BREED;
    const rand = s => { let d = ''; for (let i = 0; i <= LAATST; i++) d += `${i ? 'L' : 'M'}${i * BREED} ${f1(y(dagen[i][s] + extra(i)))}H${(i + 1) * BREED}`; return d; };
    const boven = rand('onder'), onder = []; for (let i = LAATST; i >= 0; i--) onder.push(`L${(i + 1) * BREED} ${f1(y(dagen[i].op + extra(i)))}H${i * BREED}`);
    let maanden = '';
    for (let m = 0; m < 13; m++) { const i = Math.round((Date.UTC(2026, 11 + m, 1) - Date.UTC(2026, 11, 1)) / 864e5); maanden += `<path class="maand" d="M${i * BREED} 0V${HOOG}"/><text x="${i * BREED + 10}" y="${HOOG - 7}">${datum(i, m === 1 ? { month: 'long', year: 'numeric' } : { month: 'long' })}</text>`; }
    $('rol').style.width = B + 'px';
    $('rol').innerHTML = `<svg width="${B}" height="${HOOG}" viewBox="0 0 ${B} ${HOOG}" aria-hidden="true"><defs>${verloop('v-nacht', [['#4a60b8', 0], ['#7f90dd', .3], ['#7f90dd', .7], ['#4a60b8', 1]])}</defs><rect width="${B}" height="${HOOG}" fill="url(#v-nacht)"/>` +
      [[26, '#a98fd6'], [13, '#ff9a7a']].map(([b, k]) => pad(boven, 'none', b, k, 'stroke-opacity=".6"') + pad('M' + onder.join('').slice(1), 'none', b, k, 'stroke-opacity=".6"')).join('') +
      `<path fill="#ffe28a" d="${boven}${onder.join('')}Z"/>${maanden}</svg>` +
      verhalen.map(v => `<button type="button" tabindex="-1" class="blaadje" data-ga="${v.dag}" style="left:${xm(v.dag)}px" aria-label="${datum(v.dag)}">${datum(v.dag, { day: 'numeric' })}</button>`).join('');
  }
  function tekenNaald() {
    const svg = $('naald'), w = svg.clientWidth, d = dagen[dag], y = m => HOOG - Math.max(0, Math.min(1440, m + extra(dag))) / 1440 * HOOG;
    svg.innerHTML = `<path d="M${w / 2} 0V${HOOG}" stroke="#fff" stroke-width="7"/><path d="M${w / 2} 0V${HOOG}" stroke="#1a1d52" stroke-width="3"/>` + (lengte(d) % 1440 ? zon(w / 2, y(d.onder), 8) + zon(w / 2, y(d.op), 8) : '');
  }

  /* ---- alles bij de gekozen dag ---- */
  const tijd = () => { const d = dagen[dag]; return wijze === 'vast' ? vast - extra(dag) : wijze === 'midden' ? d.midden : wijze === 'onder' ? d.onder - 6 : d.op + 6; };
  function toneel() {
    const t = tijd(), scheef = window.Proeven.scheef();
    window.Toneel.teken($('toneel'), { dag, nacht: nacht(dag), plek, extra: extra(dag), t, anders: scheef === null ? {} : { scheef }, klok: klok(t + extra(dag)), schaduw: [[nacht(202), '21 juni'], [nacht(20), '21 december']] });
    $('tijd').value = Math.round(t + extra(dag)); $('tijd').setAttribute('aria-valuetext', klok(t + extra(dag)));
  }
  function toon() {
    const d = dagen[dag], g = dagen[Math.max(0, dag - 1)], e = extra(dag), pool = lengte(d) === 0 ? 'niet op' : lengte(d) === 1440 ? 'altijd op' : '';
    const sprong = dag > 0 ? (e - extra(dag - 1)) * 60 : 0;
    $('datum').textContent = datum(dag, { day: 'numeric', month: 'long', year: 'numeric' });
    $('op').textContent = pool || klok(d.op + e); $('onder').textContent = pool || klok(d.onder + e); $('duur').textContent = duur(lengte(d));
    $('op-dag').textContent = pool ? '' : sprong ? (sprong > 0 ? 'klok een uur vooruit' : 'klok een uur terug') : verschil((d.op - g.op) * 60 + sprong, 'later', 'eerder'); $('onder-dag').textContent = pool ? '' : sprong ? (sprong > 0 ? 'klok een uur vooruit' : 'klok een uur terug') : verschil((d.onder - g.onder) * 60 + sprong, 'later', 'eerder');
    $('duur-dag').textContent = pool ? '' : verschil((lengte(d) - lengte(g)) * 60, 'langer', 'korter');
    $('lint').setAttribute('aria-valuenow', dag); $('lint').setAttribute('aria-valuetext', datum(dag));
    $('rol').querySelectorAll('.blaadje').forEach(b => b.classList.toggle('hier', +b.dataset.ga === dag));
    toneel(); tekenNaald();
    if (!reis) vertel();
  }
  function vertel() {
    const v = verhalen.find(v => dag >= v.van && dag <= v.tot) || null, el = v ? v.el : $('onderweg');
    if (el !== huidig) {
      if (huidig) huidig.classList.remove('open');
      el.classList.add('open'); huidig = el;
      window.Proeven.vergeet();
      if (v) wijze = el.dataset.zon; else if (wijze !== 'vast') wijze = 'midden';
      toneel();
    }
    if (!v) {
      const top = dag < 202 && dag > 20, n = lengte(dagen[dag]) - lengte(dagen[top ? 20 : 202]), per = (lengte(dagen[dag]) - lengte(dagen[Math.max(0, dag - 1)])) * 60;
      $('onderweg-kop').textContent = datum(dag, { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase());
      $('onderweg-licht').textContent = dag < 20 ? '' : `Sinds de ${top ? 'kortste' : 'langste'} dag is er ${duur(Math.abs(n)).trim()} licht ${n >= 0 ? 'bijgekomen' : 'afgegaan'}.` + (Math.abs(Math.round(per)) >= 1 ? ` Op deze dag is het ${verschil(per, 'langer', 'korter')} licht dan de dag ervoor.` : '');
      $('onderweg-tekst').textContent = (plek.land === 'nl' ? '' : 'In Nederland geldt voor deze tijd van het jaar: ') + TUSSENDOOR.filter(([i]) => i <= dag).pop()[1];
    }
    const vorige = verhalen.filter(x => x.tot < dag && x !== v).pop(), volgende = verhalen.find(x => x.van > dag);
    [['vorige', vorige, '← '], ['volgende', volgende, '→ ']].forEach(([id, x, pijl]) => { $(id).hidden = !x; if (x) { $(id).dataset.ga = x.dag; $(id).innerHTML = `${id === 'vorige' ? pijl : ''}${datum(x.dag)}${id === 'volgende' ? ' →' : ''}`; } });
    window.Proeven.dag(dag);
  }

  /* ---- bewegen ---- */
  const rust = matchMedia('(prefers-reduced-motion: reduce)');
  function zet(i) { i = Math.max(0, Math.min(LAATST, i)); $('lint').scrollLeft = i * BREED + 1; if (i !== dag) { dag = i; toon(); } }
  function ga(i) {
    cancelAnimationFrame(reis); reis = 0; i = Math.max(0, Math.min(LAATST, i));
    const van = dag, ver = Math.abs(i - van), lang = Math.min(2200, 350 + ver * 14); let begin = 0;
    if (ver < 2 || rust.matches) { zet(i); return vertel(); }
    const stap = nu => {
      begin = begin || nu; const p = Math.min(1, (nu - begin) / lang), q = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      if (p < 1) { zet(Math.round(van + (i - van) * q)); reis = requestAnimationFrame(stap); } else { reis = 0; zet(i); vertel(); }
    };
    reis = requestAnimationFrame(stap);
  }
  const lint = $('lint');
  lint.addEventListener('scroll', () => { if (reis) return; const i = Math.max(0, Math.min(LAATST, Math.floor(lint.scrollLeft / BREED))); if (i !== dag) { dag = i; toon(); } });
  const los = () => { if (reis) { cancelAnimationFrame(reis); reis = 0; vertel(); } };
  let greep = null, gesleept = false;
  lint.addEventListener('pointerdown', e => { los(); gesleept = false; if (e.pointerType === 'mouse') greep = { x: e.clientX, s: lint.scrollLeft }; });
  addEventListener('pointermove', e => { if (!greep) return; if (Math.abs(e.clientX - greep.x) > 4) gesleept = true; lint.scrollLeft = greep.s - (e.clientX - greep.x); });
  addEventListener('pointerup', () => { greep = null; });
  lint.addEventListener('wheel', los, { passive: true });
  lint.addEventListener('keydown', e => {
    const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 30, PageDown: -30 }[e.key];
    if (s) { e.preventDefault(); los(); zet(dag + s); }
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-ga]'); if (b && !gesleept) ga(+b.dataset.ga); gesleept = false; });
  $('terug').addEventListener('click', () => { los(); zet(dag - 1); }); $('verder').addEventListener('click', () => { los(); zet(dag + 1); });
  const nu = new Date(), vandaag = Math.round((Date.UTC(nu.getFullYear(), nu.getMonth(), nu.getDate()) - Date.UTC(2026, 11, 1)) / 864e5);
  if (vandaag >= 0 && vandaag <= LAATST) $('vandaag').dataset.ga = vandaag; else $('vandaag').hidden = true;

  /* de zon slepen: links is ochtend, rechts is avond */
  const kiesTijd = m => { wijze = 'vast'; vast = Math.max(0, Math.min(1439, m)); toneel(); };
  let sleept = false; const wijs = e => { const r = $('toneel').getBoundingClientRect(); kiesTijd((e.clientX - r.left) / r.width * 1440); };
  $('toneel').addEventListener('pointerdown', e => { sleept = true; $('toneel').setPointerCapture(e.pointerId); wijs(e); });
  $('toneel').addEventListener('pointermove', e => { if (sleept) wijs(e); });
  ['pointerup', 'pointercancel'].forEach(s => $('toneel').addEventListener(s, () => { sleept = false; }));
  $('tijd').addEventListener('input', e => kiesTijd(+e.target.value));

  function kiesPlaats(naam) { plaats = naam; plek = PLEKKEN[naam]; $('plaats').value = naam; reken(); }
  function reken() { dagen = Array.from({ length: LAATST + 1 }, (_, i) => window.zon.dag(nacht(i), plek)); tekenLint(); if (dag >= 0) toon(); }
  $('plaats').addEventListener('change', e => kiesPlaats(e.target.value));
  document.querySelectorAll('[data-plaats]').forEach(b => b.addEventListener('click', () => kiesPlaats(b.dataset.plaats)));

  window.Jaar = {
    PLEKKEN, nacht, datum, klok, duur, lengte, ga, toneel, 
    dagen: () => dagen, plek: () => plek, dag: () => dag, zomertijd: () => zomertijd,
    zetZomertijd: aan => { zomertijd = aan; tekenLint(); toon(); }
  };
  /* kortste-dag/#waarom opent meteen de goede dag */
  const uitAdres = () => { const el = location.hash && document.getElementById(location.hash.slice(1)); return el && el.dataset.dag ? +el.dataset.dag : -1; };
  addEventListener('hashchange', () => { if (uitAdres() >= 0) { scrollTo(0, 0); ga(uitAdres()); } });
  reken(); zet(uitAdres() >= 0 ? uitAdres() : 7);
  if (uitAdres() >= 0) addEventListener('load', () => scrollTo(0, 0));
  let breed = innerWidth; addEventListener('resize', () => { if (innerWidth !== breed) { breed = innerWidth; zet(dag); toon(); } });
  document.fonts.ready.then(toon);
})();
