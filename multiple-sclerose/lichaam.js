/* Het lichaam: links het hoofd van opzij, opengewerkt, en rechts de hele persoon. Links zie je waar de plek zit, rechts waar je het merkt.
   Tekenstijl: een anatomische les. Huid en kleren zijn bleek, elk onderdeel van het zenuwstelsel heeft één volle kleur, rood is altijd een ontsteking.
   window.Lichaam.maak(vak, opties) zet zo'n tekening in een vak. opties.zoek is het antwoord op een zoekvraag, opties.meer laat je meer plekken tegelijk kiezen. */
(function () {
  'use strict';
  const { bordje, reeks, f1 } = window.Helder;
  const INKT = '#2e1a47', ROOD = '#e3264a', HUID = '#ffe2c9', HUID2 = '#f9cba6';
  const pad = (d, vul = 'none', dik = 0, lijn = INKT, extra = '') => `<path d="${d}" fill="${vul}" stroke="${dik ? lijn : 'none'}" stroke-width="${dik}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const rond = (x, y, r, vul, dik = 0, lijn = INKT) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${vul}" stroke="${dik ? lijn : 'none'}" stroke-width="${dik}"/>`;

  /* spot: midden van de ontsteking. bij: plek van het cijfer, klein: plek op een telefoon. voel: waar het in de rechter figuur oplicht. */
  const PLEKKEN = {
    oogzenuw: { n: 1, naam: 'Oogzenuw', kleur: '#ffcf33', spot: [222, 262], bij: [40, 180], klein: [40, 172], voel: ['oog'],
      merk: 'Wazig zien met één oog, alsof er een vlek voor zit. Kleuren worden fletser en je oog doet pijn als je opzij kijkt.' },
    hersenen: { n: 2, naam: 'Grote hersenen', kleur: '#f8b3c4', spot: [300, 138], bij: [116, 44], klein: [96, 48], voel: ['hoofd'],
      merk: 'Soms niets. Soms denk je trager, zoek je naar woorden of ben je snel moe. Een arm of been kan ook zwakker worden.' },
    kleine: { n: 3, naam: 'Kleine hersenen', kleur: '#c4a2f2', spot: [432, 356], bij: [560, 420], klein: [560, 420], links: true, voel: ['handen', 'benen'],
      merk: 'Je handen trillen als je iets wilt pakken en je loopt alsof je op een boot staat.' },
    hersenstam: { n: 4, naam: 'Hersenstam', kleur: '#57c5b6', spot: [346, 372], bij: [178, 412], klein: [178, 412], voel: ['gezicht'],
      merk: 'Je ziet alles dubbel, je bent duizelig of praten en slikken gaan moeilijker.' },
    ruggenmerg: { n: 5, naam: 'Ruggenmerg', kleur: '#58a6f5', spot: [354, 540], bij: [178, 552], klein: [150, 552], voel: ['benen', 'buik'],
      merk: 'Tintelingen of een doof gevoel in je benen, minder kracht, of je moet ineens heel nodig plassen.' }
  };
  const ONTSTEKING = (x, y, r = 17) => `<g class="ontsteking" transform="translate(${x} ${y})"><circle r="${r * 1.75}" fill="${ROOD}" opacity=".25" class="gloed"/>` +
    pad(reeks(9, i => { const h = i / 9 * 6.283, s = r * (i % 2 ? .82 : 1.12); return `${i ? 'L' : 'M'}${f1(Math.cos(h) * s)} ${f1(Math.sin(h) * s)}`; }) + 'Z', ROOD, 3, '#fff') + '</g>';

  function hoofd(aan, smal, maat) {
    const K = id => PLEKKEN[id].kleur, deel = (id, d) => `<g class="deel${aan.includes(id) ? ' aan' : ''}" data-plek="${id}">${d}</g>`;
    let s = pad('M300 24C186 24 112 88 104 170C102 196 106 208 98 230C94 246 88 254 78 276C70 294 56 306 57 318C58 330 76 331 87 334C90 344 80 350 80 361C80 370 90 373 90 380C86 387 85 396 90 406C93 417 87 426 92 442C99 464 126 470 162 465C192 461 212 456 226 451C236 492 232 548 206 640H470C446 570 444 500 474 430C522 370 544 300 534 220C520 98 418 24 300 24Z', HUID);
    s += pad('M300 24C186 24 118 84 106 158C150 118 178 96 214 92C340 60 470 110 480 250C484 330 474 380 474 430C522 370 544 300 534 220C520 98 418 24 300 24Z', '#6b4632');
    // schedel met de hersenen erin
    s += pad('M132 206C126 110 206 50 312 50C430 50 512 122 512 224C512 290 500 356 462 398C430 420 396 408 376 412L330 402C326 366 296 344 246 340C190 340 136 290 132 206Z', '#fff', 7, '#f1dcc2');
    // wervels
    s += reeks(5, i => pad(`M${380 + i * 2} ${436 + i * 42}h34q12 0 12 11v9q0 11 -12 11h-34Z`, '#fff', 2.5, '#d8b893'));
    s += deel('hersenen', pad('M152 196C150 112 222 68 312 68C422 68 494 134 494 222C494 270 470 300 436 308C402 314 372 300 342 302C304 306 282 330 242 322C208 314 204 288 182 272C158 254 152 226 152 196Z', K('hersenen'), 3) +
      pad('M186 160q24 -10 34 14M214 112q20 18 6 40M262 84q-8 26 18 36M322 82q18 16 4 36t16 30M384 92q-14 22 8 36M438 128q-26 8 -20 30M472 190q-26 -8 -34 14M470 250q-22 -14 -36 2M402 278q-8 -22 14 -32M186 224q22 -12 36 6M262 300q-10 -22 10 -30M344 280q-4 -18 14 -26', 'none', 4, '#e487a0') +
      pad('M262 204C268 168 316 156 360 170C402 184 418 214 400 234C392 214 368 200 336 200C308 200 298 214 286 224C274 230 258 224 262 204Z', '#fff3f6', 2.5, '#e487a0'));
    s += deel('kleine', pad('M372 340C376 312 420 306 452 318C484 330 484 372 460 390C432 408 388 398 376 376Z', K('kleine'), 3) + pad('M382 346q40 -18 92 0M378 362q46 -10 100 0M386 380q36 0 80 -2', 'none', 3, '#9a72d8'));
    s += deel('hersenstam', pad('M316 302C308 330 314 350 324 372C332 394 338 414 338 436H370C370 412 376 384 376 352C376 326 372 310 362 300Z', K('hersenstam'), 3) + pad('M316 334q28 10 60 2M324 372q24 8 50 0', 'none', 3, '#2d9184'));
    s += deel('ruggenmerg', pad('M338 436H370V640H338Z', K('ruggenmerg'), 3) + pad(reeks(5, i => `M338 ${462 + i * 40}q-34 8 -52 28`), 'none', 5, '#58a6f5') + pad('M354 444V640', 'none', 2.5, '#2473c4'));
    // het oog en de oogzenuw
    s += deel('oogzenuw', pad('M160 236C200 244 232 268 262 282S306 296 330 306', 'none', 19, INKT) + pad('M160 236C200 244 232 268 262 282S306 296 330 306', 'none', 13, K('oogzenuw')) + rond(136, 230, 27, '#fff', 3) + pad('M113 217q-9 13 0 27q8 -13 0 -27Z', '#7fc4ea', 3) + rond(112, 230, 3.5, INKT));
    s += pad('M94 194q16 -12 36 -6', 'none', 6, '#6b4632') + pad('M88 378q18 4 30 -2', 'none', 4, '#d98b78');
    s += aan.map(id => ONTSTEKING(...PLEKKEN[id].spot)).join('');
    s += Object.entries(PLEKKEN).map(([id, p]) => { const [x, y] = smal ? p.klein : p.bij, [a, b] = p.spot; return `<g role="button" tabindex="0" data-plek="${id}" aria-pressed="${aan.includes(id)}" aria-label="${p.naam}">` + bordje({ x, y, n: p.n, naam: smal ? '' : p.naam, naar: [a, b], maat, aan: aan.includes(id), links: p.links }) + '</g>'; }).join('');
    return s;
  }

  function persoon(aan) {
    const voel = new Set(aan.flatMap(id => PLEKKEN[id].voel)), D = 'M150 112V300';
    const gloei = (naam, d, dik) => voel.has(naam) ? `<g class="voel">${pad(d, 'none', dik, ROOD, 'opacity=".3"')}${pad(d, 'none', 5, ROOD, 'stroke-dasharray="1 11"')}</g>` : '';
    let s = pad('M118 146L84 236L70 316M182 146L216 236L230 316', 'none', 32, '#ffc58c') + pad('M71 312L66 334M229 312L234 334', 'none', 24, HUID);
    s += pad('M130 300L124 412L120 516M170 300L176 412L180 516', 'none', 44, '#bcd2f0') + pad('M118 536h-16M182 536h16', 'none', 24, '#5b6f92');
    s += pad('M112 126Q150 110 188 126Q200 132 196 160L190 316H110L104 160Q100 132 112 126Z', '#ffc58c') + pad('M136 84h28v32q-14 12 -28 0Z', HUID2);
    s += pad('M106 62C102 22 126 8 150 8S198 22 194 62C196 84 196 98 188 104H112C104 98 104 84 106 62Z', '#6b4632') + pad('M118 60Q118 30 150 30T182 60Q182 98 150 100Q118 98 118 60Z', HUID) + pad('M117 56Q134 48 142 30Q160 50 183 56Q182 22 150 20T117 56Z', '#6b4632');
    s += rond(137, 63, 3.6, INKT) + rond(163, 63, 3.6, INKT) + pad('M141 81q9 6 18 0', 'none', 3, '#c9705f');
    // de bedrading
    s += pad(D + 'M150 134L118 152L84 236L68 322M150 134L182 152L216 236L232 322M150 300L130 326L124 412L118 524M150 300L170 326L176 412L182 524', 'none', 3.5, '#2473c4') + pad(D, 'none', 8, '#58a6f5');
    s += voel.has('oog') ? `<g class="voel">${rond(163, 63, 13, ROOD, 0)}${rond(163, 63, 4, '#fff')}</g>` : '';
    s += gloei('hoofd', 'M128 36Q150 22 172 36', 26) + gloei('gezicht', 'M137 63H163M142 82H158', 20) + gloei('handen', 'M70 316L66 336M230 316L234 336', 30) + gloei('buik', 'M136 292H164', 30) + gloei('benen', 'M130 330L124 412L118 524M170 330L176 412L182 524', 32);
    return s;
  }

  /* Kijk mee: hetzelfde tafeltje, zoals je het met die plek beleeft. */
  const KOP = '#ff9d45';
  const kopje = x => pad(`M${x} 96h64v34q0 26 -26 26h-12q-26 0 -26 -26Z`, KOP, 3) + pad(`M${x + 64} 106q24 -2 22 16t-26 18`, 'none', 7, INKT) + pad(`M${x + 18} 82q-8 -10 0 -20t0 -20M${x + 44} 82q-8 -10 0 -20t0 -20`, 'none', 4, '#b9a7c9');
  const tafel = '<rect width="320" height="200" fill="#e6f3fb"/>' + pad('M0 156H320V200H0Z', '#f1c48f');
  const krant = pad('M34 84L120 72L128 150L42 160Z', '#fff', 3) + `<text x="46" y="106" transform="rotate(-8 46 106)" style="font:400 14px var(--titel)">NIEUWS</text>` + pad('M50 122l66 -9M51 134l66 -9M53 146l50 -7', 'none', 3, '#8b7f98');
  const uid = (() => { let i = 0; return () => 'w' + ++i; })();
  const wolk = (t, x, y) => `<text x="${x}" y="${y}" style="font:600 18px var(--tekst)">${t}</text>`;
  const SCENES = {
    '': () => tafel + krant + kopje(196),
    oogzenuw: sterkte => { const w = uid(), k = sterkte ?? 1; return `<defs><filter id="${w}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${f1(6 * k)}"/><feColorMatrix type="saturate" values="${f1(1 - .72 * k)}"/></filter><radialGradient id="${w}v"><stop offset="0" stop-color="#6f6a78" stop-opacity="${f1(.85 * k)}"/><stop offset=".5" stop-color="#6f6a78" stop-opacity="${f1(.55 * k)}"/><stop offset="1" stop-color="#6f6a78" stop-opacity="0"/></radialGradient></defs><g filter="url(#${w})">${tafel + krant + kopje(196)}</g><ellipse cx="165" cy="105" rx="120" ry="82" fill="url(#${w}v)"/>`; },
    hersenstam: () => `${tafel}<g opacity=".62">${krant + kopje(180)}</g><g opacity=".62" transform="translate(30 -16)">${krant + kopje(180)}</g>`,
    kleine: () => tafel + kopje(222) + pad('M20 60L70 82L108 96', 'none', 26, HUID2) + pad('M108 96l22 -4M108 98l24 6M106 100l18 14', 'none', 9, HUID2) + pad('M134 98q8 -34 18 -4t16 14t10 -34t14 30t14 -8', 'none', 5, ROOD) + pad('M134 98H220', 'none', 3, INKT, 'stroke-dasharray="2 9"'),
    hersenen: () => tafel + pad('M34 30H286Q300 30 300 44V108Q300 122 286 122H120L92 150V122H34Q20 122 20 108V44Q20 30 34 30Z', '#fff', 3) + wolk('Ik zou nog even de …', 40, 64) + wolk('hoe heet het … dinges …', 40, 94),
    ruggenmerg: () => '<rect width="320" height="200" fill="#e6f3fb"/>' + pad('M0 150H320V200H0Z', '#f1c48f') + pad('M92 0V104M212 0V104', 'none', 54, '#bcd2f0') + pad('M66 104h54v16q0 6 -6 8l-52 22q-34 8 -34 -8q0 -8 22 -18ZM186 104h54v16q0 6 -6 8l-52 22q-34 8 -34 -8q0 -8 22 -18Z', HUID, 3) + `<g fill="${ROOD}">` + reeks(34, i => { const v = i % 2 * 120, a = (i * 37) % 80, b = (i * 53) % 30; return `<circle cx="${34 + v + a}" cy="${f1(146 - a * .32 + b * .3)}" r="3.4"/>`; }) + '</g>'
  };

  function maak(vak, opties = {}) {
    let aan = opties.begin || [], geprobeerd = [];
    vak.classList.add('lichaam');
    vak.innerHTML = `<figure class="waar"><h3>Hier zit de plek</h3><svg class="hoofd" viewBox="0 0 600 640" role="group" aria-label="Een opengewerkt hoofd van opzij, met de hersenen, de oogzenuw en het ruggenmerg."></svg></figure>
      <figure class="voelt"><h3>Hier merk je het</h3><svg class="persoon" viewBox="30 0 240 556" role="img" aria-label="De hele persoon, met de zenuwen naar armen en benen."></svg></figure>
      <div class="kijk">${opties.vraag ? `<div class="vraag">${opties.vraag}</div>` : ''}<figure><h3>Kijk mee</h3><svg class="scene" viewBox="0 0 320 200" role="img" aria-label="Hoe het voor iemand met deze plek kan zijn."></svg></figure><div class="uitleg" aria-live="polite"></div></div>`;
    const $ = k => vak.querySelector(k);
    function teken() {
      const focus = vak.contains(document.activeElement) && document.activeElement.dataset.plek, w = $('.hoofd').clientWidth || 500, smal = w < 430;
      $('.hoofd').innerHTML = hoofd(aan, smal, Math.max(17, 15 / (w / 600)));
      $('.persoon').innerHTML = persoon(aan);
      const laatst = aan[aan.length - 1] || '', p = PLEKKEN[laatst];
      $('.scene').innerHTML = SCENES[laatst]();
      let t = '';
      if (!p) t = `<p>${opties.leeg || 'Tik op een onderdeel van het hoofd.'}</p>`;
      else if (opties.zoek && (laatst === opties.zoek || !opties.klaar)) t = laatst === opties.zoek ? `<p class="goed">Gevonden: ${p.naam.toLowerCase()}</p><p>${opties.goed}</p>` : `<p class="mis">${p.naam}: nee</p><p>Dan merk je iets anders: ${p.merk[0].toLowerCase() + p.merk.slice(1)}</p>`;
      else t = `<p class="goed">${p.naam}</p><p>${p.merk}</p>`;
      $('.uitleg').innerHTML = t;
      if (focus) vak.querySelector(`[role=button][data-plek=${focus}]`)?.focus();
      opties.na?.(aan);
    }
    function kies(id) {
      if (opties.meer) aan = aan.includes(id) ? aan.filter(a => a !== id) : [...aan, id];
      else aan = [id];
      teken();
      // is de zoekvraag opgelost, dan mag je de andere plekken vrij verkennen
      if (id === opties.zoek) { opties.klaar = true; vak.classList.add('klaar'); }
    }
    $('.hoofd').addEventListener('click', e => { const g = e.target.closest('[data-plek]'); if (g) kies(g.dataset.plek); });
    $('.hoofd').addEventListener('keydown', e => { const g = e.target.closest('[role=button]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); kies(g.dataset.plek); } });
    window.addEventListener('resize', teken);
    teken();
    return { aan: () => aan };
  }
  window.Lichaam = { maak, PLEKKEN, SCENES, pad, rond, INKT, ROOD };
})();
