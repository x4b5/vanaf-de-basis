/* De proefjes. Elk blok hieronder hoort bij één halte en gebruikt alleen zijn eigen onderdelen. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const nl = (n, d) => Number(n).toLocaleString('nl-NL', { maximumFractionDigits: d || 0 });
  const kleur = naam => getComputedStyle(document.documentElement).getPropertyValue(naam).trim();
  const stil = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bij = (id, f) => { $(id).addEventListener('input', f); };
  const maak = (tag, klas, tekst) => { const e = document.createElement(tag); if (klas) e.className = klas; if (tekst != null) e.textContent = tekst; return e; };
  const teken = {}; // per blad: opnieuw tekenen zodra het zichtbaar wordt, want een verborgen blad heeft geen breedte
  function doek(c) { // canvas op ware grootte, geeft [pen, breedte, hoogte]
    const b = c.clientWidth, h = c.clientHeight, s = Math.min(2, devicePixelRatio || 1);
    c.width = Math.round(b * s); c.height = Math.round(h * s);
    const g = c.getContext('2d'); g.setTransform(s, 0, 0, s, 0, 0); return [g, b, h];
  }
  // een lampje van pixels: per cijfer een rijtje vierkantjes
  const PEER = (() => {
    const rij = ['.s.....s.....s.', '..s.........s..', '.....ttttt.....', '....tggggggt...', '...tgwwggggdt..', '...tgwgggggdt..', '...tgggggggdt..', 'ss.tgggggggdt.s', '...tggggggdt...', '....tggggdt....', '.s...tgggt...s.', '.....tfffft....', '.....tfffft....', '......tttt.....']; let o = '';
    rij.forEach((r, y) => { for (let x = 0; x < r.length;) { const c = r[x]; let n = 1; while (r[x + n] === c) n++; if (c !== '.') o += '<path class="p-' + c + '" d="M' + x + ' ' + y + 'h' + n + 'v1h-' + n + 'z"/>'; x += n; } });
    return '<svg viewBox="0 0 15 14" shape-rendering="crispEdges" aria-hidden="true">' + o + '</svg>';
  })();
  const lampje = (aan, label, klik) => { const k = maak('button', 'lamp'); k.innerHTML = PEER; k.type = 'button'; k.setAttribute('aria-pressed', String(!!aan)); k.setAttribute('aria-label', label); k.addEventListener('click', klik); return k; };
  const zichtbaarTeken = n => n > 32 && (n < 127 || n > 160) && n !== 173 ? String.fromCharCode(n) : n === 32 ? 'spatie' : '·';

  /* ---- bits: een letter uit het bericht, lampje voor lampje ---- */
  {
    const R = window.REIS; let plek = 0;
    const toon = () => {
      plek = Math.min(plek, R.tekst.length - 1); const n = R.tekst.charCodeAt(plek);
      $('letterbak').replaceChildren(...[...R.tekst].map((c, i) => {
        const k = maak('button', c !== R.typ[i] ? 'anders' : '', c === ' ' ? '␣' : c.charCodeAt(0) > 32 ? zichtbaarTeken(c.charCodeAt(0)) : '·'); k.type = 'button'; k.setAttribute('aria-pressed', String(i === plek));
        k.setAttribute('aria-label', 'Teken ' + (i + 1) + ': ' + zichtbaarTeken(c.charCodeAt(0))); k.addEventListener('click', () => { plek = i; toon(); $('letterbak').children[i].focus(); }); return k;
      }));
      $('byte').replaceChildren(...[7, 6, 5, 4, 3, 2, 1, 0].map(b => {
        const v = maak('div'); v.append(lampje(n >> b & 1, 'Lampje van ' + (1 << b), () => { R.zet(R.tekst.slice(0, plek) + String.fromCharCode(n ^ 1 << b) + R.tekst.slice(plek + 1)); $('byte').children[7 - b].firstChild.focus(); }), maak('div', '', 1 << b)); return v;
      }));
      const delen = [128, 64, 32, 16, 8, 4, 2, 1].filter(v => n & v), oud = R.typ[plek];
      $('b-som').textContent = (delen.length > 1 ? delen.join(' + ') + ' = ' + n : 'Samen ' + n) + '. Dat is ' + (n === 32 ? 'een spatie' : zichtbaarTeken(n) === '·' ? 'een teken dat je niet ziet' : '"' + zichtbaarTeken(n) + '"') + (R.tekst[plek] === oud ? '.' : ', en geen "' + oud + '" meer.');
      $('b-herstel').disabled = R.tekst === R.typ;
    };
    $('b-herstel').addEventListener('click', () => R.zet(R.typ));
    R.luister.push(toon); toon();
    const veel = () => {
      const k = +$('nbits').value, m = Math.pow(2, k);
      $('o-nbits').textContent = k;
      const wat = k < 2 ? 'Genoeg voor ja of nee.' : k < 5 ? 'Nog te weinig voor het alfabet.' : k < 8 ? 'Genoeg voor de 26 letters.' : k < 18 ? 'Genoeg voor alle letters en leestekens van het Nederlands. Voor Chinees kom je er niet mee.' : k < 24 ? 'Genoeg voor elk teken in Unicode.' : k < 32 ? 'Genoeg voor alle kleuren op een gewoon scherm.' : 'Toch te weinig om elk mens op aarde een eigen nummer te geven.';
      $('nbits-tekst').textContent = nl(m) + ' verschillende patronen. ' + wat;
    };
    bij('nbits', veel); veel();
  }

  /* ---- poorten ---- */
  {
    let a = 0, b = 0;
    const toon = () => {
      $('p-a').setAttribute('aria-pressed', String(!!a)); $('p-b').setAttribute('aria-pressed', String(!!b));
      $('p-a').textContent = 'Schakelaar A: ' + (a ? 'aan' : 'uit'); $('p-b').textContent = 'Schakelaar B: ' + (b ? 'aan' : 'uit');
      const x = a ^ b, e = a & b, s = v => v ? ' stroom' : '', l = v => v ? 'aan' : 'uit';
      $('p-teken').innerHTML =
        `<path class="draad${s(a)}" d="M30 40H130M70 40V118H130"/><path class="draad${s(b)}" d="M30 72H130M50 72V146H130"/>` +
        `<path class="draad${s(x)}" d="M230 56H285"/><path class="draad${s(e)}" d="M230 132H285"/>` +
        `<rect class="kast" x="126" y="26" width="108" height="60"/><rect class="kast" x="126" y="102" width="108" height="60"/><rect class="etiket" x="136" y="43" width="88" height="26"/><rect class="etiket" x="156" y="119" width="48" height="26"/>` +
        `<text x="180" y="61" text-anchor="middle">Precies één</text><text x="180" y="137" text-anchor="middle">En</text>` +
        `<rect class="bit ${l(a)}" x="11" y="27" width="26" height="26"/><rect class="bit ${l(b)}" x="11" y="59" width="26" height="26"/><text x="24" y="20" text-anchor="middle">A</text><text x="24" y="104" text-anchor="middle">B</text>` +
        `<rect class="bit ${l(x)}" x="282" y="40" width="32" height="32"/><rect class="bit ${l(e)}" x="282" y="116" width="32" height="32"/><text x="298" y="30" text-anchor="middle">enen</text><text x="298" y="106" text-anchor="middle">tweeën</text>`;
      $('p-tekst').textContent = a + ' + ' + b + ' = ' + e + x + ' in nullen en enen. Dat is gewoon ' + (a + b) + '.';
    };
    $('p-a').addEventListener('click', () => { a ^= 1; toon(); }); $('p-b').addEventListener('click', () => { b ^= 1; toon(); }); toon();
    const POORT = [['En', (p, q) => p & q], ['Of', (p, q) => p | q], ['Precies één', (p, q) => p ^ q]];
    const PUZZEL = [
      ['Een kluis gaat alleen open als alle drie de sleutels A, B en C erin zitten.', (p, q, r) => p & q & r],
      ['Een bel moet gaan bij elk van de drie deurknoppen A, B en C.', (p, q, r) => p | q | r],
      ['De auto piept als deur A of deur B open is, en de motor C draait.', (p, q, r) => (p | q) & r],
      ['Een lamp op de gang heeft drie schakelaars. Wie er ook eentje omzet, de lamp gaat altijd om.', (p, q, r) => p ^ q ^ r],
      ['Het alarm gaat af als raam A en deur B allebei open zijn. Of als iemand op noodknop C drukt.', (p, q, r) => (p & q) | r]
    ]; let u = 0;
    ['u-1', 'u-2'].forEach(i => { POORT.forEach(([n], k) => $(i).append(new Option(n, k))); });
    const puzzel = () => {
      const f = POORT[+$('u-1').value][1], g = POORT[+$('u-2').value][1], bol = v => '<i class="' + (v ? 'aan' : '') + '" role="img" aria-label="' + (v ? 'aan' : 'uit') + '"></i>'; let mis = 0, o = '<tr><th scope="col">A</th><th scope="col">B</th><th scope="col">C</th><th scope="col">Moet zijn</th><th scope="col">Jouw schakeling</th></tr>';
      for (let i = 0; i < 8; i++) { const p = i >> 2 & 1, q = i >> 1 & 1, r = i & 1, wil = PUZZEL[u][1](p, q, r), is = g(f(p, q), r); if (wil !== is) mis++; o += '<tr class="' + (wil !== is ? 'mis' : '') + '"><td>' + [p, q, r, wil].map(bol).join('</td><td>') + '</td><td>' + bol(is) + (wil !== is ? ' fout' : '') + '</td></tr>'; }
      $('u-vraag').innerHTML = '<b>Puzzel ' + (u + 1) + ' van ' + PUZZEL.length + '.</b> ' + PUZZEL[u][0]; $('u-tabel').innerHTML = o;
      $('u-tekst').textContent = mis ? mis + ' van de 8 gevallen kloppen nog niet. Probeer een andere poort.' : 'Gelukt! Alle 8 gevallen kloppen.';
    };
    bij('u-1', puzzel); bij('u-2', puzzel); $('u-1').value = 2; puzzel();
    $('u-verder').addEventListener('click', () => { u = (u + 1) % PUZZEL.length; $('u-1').value = $('u-2').value = 0; if (!u) $('u-1').value = 2; puzzel(); });
    const som = () => {
      const p = +$('o-a').value, q = +$('o-b').value; $('o-oa').textContent = p; $('o-ob').textContent = q;
      const mee = [0]; for (let i = 0; i < 4; i++) mee[i + 1] = (p >> i & 1) + (q >> i & 1) + mee[i] > 1 ? 1 : 0;
      const kol = [4, 3, 2, 1, 0], rij = (klas, naam, f) => '<tr class="' + klas + '"><th scope="row">' + naam + '</th>' + kol.map(i => '<td>' + f(i) + '</td>').join('') + '</tr>';
      $('som').innerHTML = rij('onthoud', 'Onthouden', i => mee[i] ? 1 : '') + rij('', 'Eerste getal', i => i > 3 ? '' : p >> i & 1) + rij('', 'Tweede getal', i => i > 3 ? '' : q >> i & 1) + rij('antwoord', 'Samen', i => p + q >> i & 1);
      const n = mee.filter(Boolean).length;
      $('som-tekst').textContent = p + ' + ' + q + ' = ' + (p + q) + '. ' + (n === 4 ? 'Alle vier de kolommen lopen over. Gelukt!' : n ? 'Er loopt ' + n + ' keer een kolom over.' : 'Er hoeft niets onthouden te worden.');
    };
    bij('o-a', som); bij('o-b', som); som();
  }

  /* ---- processor ---- */
  {
    const NAAM = { haal: 'Haal vakje ', tel: 'Tel erbij: vakje ', bewaar: 'Bewaar in vakje ', spring: 'Spring naar vakje ', stop: 'Stop' };
    const PROG = [[['haal', 7], ['tel', 8], ['bewaar', 9], ['stop'], null, null, null, 7, 1, 0], [['haal', 9], ['tel', 8], ['bewaar', 9], ['spring', 0], null, null, null, null, 1, 0], [null, null, null, null, null, null, null, 5, 3, 0]];
    const eigen = [['haal', 7], ['bewaar', 9], ['stop'], ['stop'], ['stop'], ['stop']];
    let m, pc, hand, klaar, raak;
    const toon = tekst => {
      $('c-geheugen').replaceChildren(...m.map((v, i) => {
        const li = maak('li', i === pc && !klaar ? 'nu' : i === raak ? 'raak' : ''); li.append(maak('small', '', 'vakje ' + i), v == null ? '' : Array.isArray(v) ? NAAM[v[0]] + (v[1] == null ? '' : v[1]) : String(v)); return li;
      }));
      $('c-hand').textContent = hand == null ? 'nog niets' : hand; $('c-stap').disabled = klaar; $('c-tekst').textContent = tekst;
    };
    const begin = () => { const zelf = $('c-prog').value === '2'; $('c-eigen').hidden = !zelf; m = PROG[+$('c-prog').value].slice(); if (zelf) eigen.forEach((v, i) => { m[i] = v; }); pc = 0; hand = null; klaar = false; raak = -1; toon('Het gekleurde vakje is de opdracht die nu aan de beurt is.'); };
    $('c-stap').addEventListener('click', () => {
      if (!Array.isArray(m[pc])) { klaar = true; return toon('Vastgelopen. In vakje ' + pc + ' staat geen opdracht. Zet op tijd een "Stop" neer.'); }
      const [doe, x] = m[pc]; let t; raak = x == null ? -1 : x;
      if ((doe === 'haal' || doe === 'tel') && (m[x] == null || Array.isArray(m[x]))) { klaar = true; t = 'Vastgelopen. In vakje ' + x + ' staat geen getal om mee te rekenen.'; }
      else if (doe !== 'haal' && hand == null && (doe === 'tel' || doe === 'bewaar')) { klaar = true; t = 'Vastgelopen. De processor heeft nog niets in de hand. Begin met "Haal".'; }
      else if (doe === 'haal') { hand = m[x]; pc++; t = 'In vakje ' + x + ' staat ' + hand + '. Dat heeft de processor nu in de hand.'; }
      else if (doe === 'tel') { const o = hand; hand += m[x]; pc++; t = o + ' + ' + m[x] + ' = ' + hand + '.'; }
      else if (doe === 'bewaar') { m[x] = hand; pc++; t = hand + ' ligt nu in vakje ' + x + '.'; }
      else if (doe === 'spring') { pc = x; raak = -1; t = 'Terug naar vakje ' + x + '. Het lijstje begint opnieuw.'; }
      else { klaar = true; t = 'Klaar. Het antwoord ' + m[9] + ' staat in vakje 9.' + ($('c-prog').value !== '2' ? '' : m[9] === 15 ? ' Gelukt! Vermenigvuldigen is dus gewoon vaak optellen.' : ' Het moest 15 zijn. Pas je programma aan en probeer het nog eens.'); }
      toon(t);
    });
    $('c-schrijf').append(...eigen.map((v, i) => {
      const rij = maak('div'), doe = maak('select'), waar = maak('select');
      [['haal', 'Haal'], ['tel', 'Tel erbij'], ['bewaar', 'Bewaar in'], ['spring', 'Spring naar'], ['stop', 'Stop']].forEach(([w, t]) => doe.append(new Option(t, w)));
      for (let k = 0; k < 10; k++) waar.append(new Option('vakje ' + k, k));
      doe.setAttribute('aria-label', 'Opdracht in vakje ' + i); waar.setAttribute('aria-label', 'Welk vakje, bij opdracht ' + i);
      doe.value = v[0]; waar.value = v[1] == null ? 7 : v[1];
      const zet = () => { waar.hidden = doe.value === 'stop'; eigen[i] = doe.value === 'stop' ? ['stop'] : [doe.value, +waar.value]; };
      [doe, waar].forEach(s => s.addEventListener('change', () => { zet(); begin(); })); zet();
      rij.append(maak('span', '', 'Vakje ' + i), doe, waar); return rij;
    }));
    $('c-opnieuw').addEventListener('click', begin); $('c-prog').addEventListener('change', begin); begin();
  }

  /* ---- planner ---- */
  {
    const DUUR = [0.1, 0.2, 0.5, 1, 2, 5, 10, 50, 100, 250], WISSEL = 0.1, WIE = ['Bericht', 'Muziek', 'Klok', 'Update', 'Mail', 'Weer', 'Foto’s', 'Spelletje'];
    const toon = () => {
      const n = +$('s-n').value, d = DUUR[+$('s-d').value], B = $('s-teken').clientWidth, L = B < 480 ? 84 : 120, W = B - L - 8;
      $('o-sn').textContent = n; $('o-sd').textContent = nl(d, 1) + ' ms';
      const wacht = (n - 1) * (d + WISSEL) + WISSEL, weg = WISSEL / (d + WISSEL) * 100;
      if (W) {
        const rij = 26, H = n * rij + 30; $('s-teken').setAttribute('viewBox', '0 0 ' + B + ' ' + H); $('s-teken').style.height = H + 'px';
        let o = '';
        for (let r = 0; r < n; r++) {
          const y = r * rij; o += `<rect class="spoor" x="0" y="${y}" width="${W}" height="18"/>`;
          const px = d / 1000 * W;
          if (px * n < 6) o += `<rect class="beurt" x="0" y="${y}" width="${W}" height="18" opacity="${((1 - weg / 100) * .75 + .1).toFixed(2)}"/>`;
          else for (let t = r * d; t < 1000; t += n * d) o += `<rect class="beurt" x="${(t / 1000 * W).toFixed(1)}" y="${y}" width="${Math.max(1, Math.min(px, W - t / 1000 * W) - 1).toFixed(1)}" height="18"/>`;
        }
        $('s-teken').innerHTML = WIE.slice(0, n).map((w, i) => `<text x="8" y="${i * rij + 19}">${w}</text>`).join('') + `<g transform="translate(${L} 5)">` + o + `<text x="0" y="${H - 12}">0</text><text x="${W}" y="${H - 12}" text-anchor="end">1 seconde</text></g>`;
      }
      $('s-tekst').textContent = 'Een programma wacht ' + nl(wacht, 1) + ' ms op zijn beurt. ' + (wacht > 100 ? 'Dat voel je: het hapert.' : 'Dat merk je niet.') + ' Aan wisselen gaat ' + nl(weg, 1) + ' procent van de tijd verloren' + (weg > 10 ? '. Dat is zonde.' : '.');
    };
    bij('s-n', toon); bij('s-d', toon); toon(); teken.planner = toon;
  }

  /* ---- programma: het potlood ---- */
  {
    let lijn, soort;
    $('t-mee').addEventListener('click', () => { window.REIS.tekening = { lijn, soort }; $('t-mee-tekst').textContent = 'Vastgemaakt aan je bericht. Verander je hem nog, druk dan opnieuw.'; });
    const toon = () => {
      const n = +$('t-n').value, h = +$('t-h').value, als = $('t-als').checked;
      $('o-tn').textContent = n + ' keer'; $('o-th').textContent = h + ' graden';
      $('t-code').textContent = 'herhaal ' + n + ' keer:\n' + (als ? '    als dit een even beurt is:\n        teken streep van 50\n    anders:\n        teken streep van 100\n' : '    teken streep van 100\n') + '    draai ' + h + ' graden';
      let x = 0, y = 0, r = 0; const p = [[0, 0]];
      for (let i = 1; i <= n; i++) { const s = als && i % 2 === 0 ? 50 : 100; x += Math.cos(r) * s; y += Math.sin(r) * s; r += h * Math.PI / 180; p.push([x, y]); }
      const xs = p.map(q => q[0]), ys = p.map(q => q[1]), l = Math.min(...xs), t = Math.min(...ys), b = Math.max(...xs) - l, d = Math.max(...ys) - t;
      const dicht = Math.hypot(x, y) < 0.01;
      if ($('tekening').clientWidth) {
        const [g, W, H] = doek($('tekening')), s = Math.min((W - 40) / Math.max(b, 100), (H - 40) / Math.max(d, 100));
        const px = q => [(W - b * s) / 2 + (q[0] - l) * s, (H - d * s) / 2 + (q[1] - t) * s];
        g.strokeStyle = kleur('--aan'); g.lineWidth = n > 30 ? 1.5 : 3; g.lineJoin = 'miter'; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...px(q))); g.stroke();
        const [ex, ey] = px(p[p.length - 1]); g.fillStyle = kleur('--ti'); g.fillRect(ex - 6, ey - 6, 12, 12);
      }
      lijn = p; soort = !als && n === 4 && h === 90 ? 'vierkant' : !als && n === 5 && h === 144 ? 'ster' : dicht ? 'figuur' : 'krabbel';
      $('t-tekst').textContent = !als && n === 4 && h === 90 ? 'Een vierkant. Gelukt!' : !als && n === 5 && h === 144 ? 'Een ster met vijf punten. Gelukt!' : dicht ? 'Het potlood is precies terug bij het begin.' : 'Het potlood is nog niet terug bij het begin.';
    };
    for (const i of ['t-n', 't-h', 't-als']) bij(i, toon); toon(); teken.programma = toon;
  }

  /* ---- zoeken ---- */
  {
    const NAMEN = 'Aya Bas Bram Carla Daan Dilan Emma Eva Fatima Finn Gijs Hanna Ilse Jan Jip Kees Lotte Maud Mees Milan Noor Olaf Oma Pien Ravi Rosa Sara Teun Vera Wout Yara'.split(' ');
    let doel = NAMEN.indexOf('Oma'), open, l, r, uit;
    const toon = tekst => {
      $('z-kaartjes').replaceChildren(...NAMEN.map((n, i) => {
        const li = maak('li'), k = maak('button', open.has(i) ? i === doel ? 'raak' : 'om' : i < l || i > r ? 'weg' : '', open.has(i) ? n : i + 1); k.type = 'button'; k.disabled = uit || open.has(i);
        k.setAttribute('aria-label', 'Kaartje ' + (i + 1) + (open.has(i) ? ': ' + n : i < l || i > r ? ', kan niet meer' : '')); k.addEventListener('click', () => draai(i)); li.append(k); return li;
      })); $('z-tekst').textContent = tekst;
    };
    const draai = i => {
      open.add(i); const k = open.size, w = NAMEN[doel], keer = k + ' keer';
      if (i === doel) { uit = true; return toon('Daar is ' + w + ', in ' + keer + '. ' + (k <= 5 ? 'Vijf is genoeg voor iedereen, als je steeds het midden pakt.' : 'Met steeds het midden lukt het in hooguit vijf.')); }
      if (i < doel) l = Math.max(l, i + 1); else r = Math.min(r, i - 1); const over = r - l + 1;
      toon(NAMEN[i] + '. ' + w + ' komt ' + (i < doel ? 'erna' : 'ervoor') + '. ' + (over === 1 ? 'Er blijft 1 kaartje over.' : 'Er blijven ' + over + ' kaartjes over.')); $('z-kaartjes').children[Math.floor((l + r) / 2)].firstChild.focus({ preventScroll: true });
    };
    const begin = () => { open = new Set(); l = 0; r = NAMEN.length - 1; uit = false; toon('Zoek ' + NAMEN[doel] + '. Welk kaartje draai je eerst om?'); };
    $('z-nieuw').addEventListener('click', () => { let d; do d = Math.floor(Math.random() * NAMEN.length); while (d === doel); doel = d; begin(); }); begin();
    const N = [10, 100, 1000, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 8e9];
    const lang = () => { const n = N[+$('z-n').value]; $('o-zn').textContent = nl(n); $('z-lang').textContent = nl(n) + ' keer'; $('z-kort').textContent = Math.floor(Math.log2(n)) + 1 + ' keer'; };
    bij('z-n', lang); lang();
  }

  /* ---- sorteren ---- */
  {
    let start, A, B, loopt = 0;
    // elke aanpak levert een lijst momentopnames op, één per vergelijking
    const ruilen = a => { a = a.slice(); const f = []; for (let e = a.length - 1, w = true; w; e--) { w = false; for (let i = 0; i < e; i++) { if (a[i] > a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; w = true; } f.push([a.slice(), i, i + 1]); } } return f; };
    const voegen = a => { a = a.slice(); const f = []; for (let k = 1; k < a.length; k *= 2) for (let l = 0; l + k < a.length; l += 2 * k) { const x = a.slice(l, l + k), y = a.slice(l + k, l + 2 * k); let i = 0, j = 0; while (i < x.length && j < y.length) { a[l + i + j] = x[i] <= y[j] ? x[i++] : y[j++]; const p = l + i + j; const over = [...x.slice(i), ...y.slice(j)]; over.forEach((v, q) => { a[p + q] = v; }); f.push([a.slice(), p - 1, p]); } } return f; };
    const beeld = (id, a, p, q) => { const c = $(id); if (!c.clientWidth) return; const [g, W, H] = doek(c), b = W / a.length, vol = kleur('--aan'), rust = kleur('--rust'); a.forEach((v, i) => { g.fillStyle = i === p || i === q ? vol : rust; const h = v / a.length * H; g.fillRect(i * b, H - h, Math.max(1, b - (b > 4 ? 1.5 : .5)), h); }); };
    const nul = () => { loopt++; beeld('r-a', start, -1, -1); beeld('r-b', start, -1, -1); $('r-ta').textContent = $('r-tb').textContent = '0 vergelijkingen'; $('r-tekst').textContent = ''; $('r-start').disabled = false; };
    const schud = () => { const n = +$('r-n').value; $('o-rn').textContent = n; start = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [start[i], start[j]] = [start[j], start[i]]; } A = ruilen(start); B = voegen(start); nul(); };
    $('r-start').addEventListener('click', () => {
      nul(); $('r-start').disabled = true;
      const ik = loopt, per = Math.max(0.25, A.length / 480); let k = stil() ? A.length : 0;
      const stap = () => {
        if (ik !== loopt) return; k = Math.min(A.length, k + per);
        [['r-a', 'r-ta', A], ['r-b', 'r-tb', B]].forEach(([c, t, f]) => { const i = Math.min(f.length, Math.floor(k)), af = i === f.length; if (i) beeld(c, f[i - 1][0], af ? -1 : f[i - 1][1], af ? -1 : f[i - 1][2]); $(t).textContent = nl(i) + ' vergelijkingen' + (af ? ', klaar' : ''); });
        if (k < A.length) return requestAnimationFrame(stap);
        $('r-start').disabled = false; $('r-tekst').textContent = 'Buren ruilen had ' + nl(A.length / B.length, 1) + ' keer zoveel vergelijkingen nodig.';
      };
      stap();
    });
    $('r-schud').addEventListener('click', schud); bij('r-n', schud); schud(); teken.sorteren = nul;
  }

  /* ---- kluisjes ---- */
  {
    const namen = ['Anna', 'Bram', 'Chaima', 'Daan', 'Emre', 'Fleur', 'Guus', 'Hanna', 'Ibrahim', 'Oma']; let laatst = 'Oma';
    const letters = s => [...s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')].map(c => c.charCodeAt(0) - 96);
    const som = s => letters(s).reduce((a, b) => a + b, 0);
    const toon = () => {
      const n = +$('h-n').value; $('o-hn').textContent = n;
      const kast = Array.from({ length: n }, () => []); namen.forEach(x => kast[som(x) % n].push(x));
      const s = som(laatst), k = s % n;
      $('h-som').textContent = laatst + ': ' + letters(laatst).join(' + ') + ' = ' + s + '. Deel door ' + n + ' en houd ' + k + ' over. Dus kluisje ' + k + '.';
      $('h-kast').replaceChildren(...kast.map((v, i) => { const li = maak('li', i === k ? 'open' : ''); li.append(maak('small', '', 'kluisje ' + i)); v.forEach((x, j) => { if (j) li.append(', '); li.append(maak(x === laatst ? 'mark' : 'span', '', x)); }); return li; }));
      const totaal = kast.reduce((t, v) => t + v.length * (v.length + 1) / 2, 0) / namen.length;
      $('h-tekst').textContent = 'Er liggen ' + namen.length + ' namen. Je kijkt gemiddeld ' + nl(totaal, 1) + ' keer om iemand te vinden. In een gewone lijst is dat ' + nl((namen.length + 1) / 2, 1) + ' keer.';
    };
    $('h-form').addEventListener('submit', e => { e.preventDefault(); const x = $('h-naam').value.trim(); if (!letters(x).length) return; laatst = x; if (!namen.includes(x)) namen.push(x); toon(); });
    bij('h-n', toon); toon();
  }

  /* ---- route ---- */
  {
    const B = 10, H = 8, VAN = 41, NAAR = 38, RIVIER = [5, 15, 25, 35, 45, 55, 75]; let kaart; // 0 weg, 1 druk, 2 zee
    const PRIJS = [1, 4], SOORT = ['vrij', 'druk', 'zee'], vakjes = [];
    const buren = i => [i % B ? i - 1 : -1, i % B < B - 1 ? i + 1 : -1, i - B, i + B].filter(j => j >= 0 && j < B * H);
    const reken = () => {
      const t = Array(B * H).fill(Infinity), uit = Array(B * H).fill(-1), vast = new Set(); t[VAN] = 0;
      for (;;) { let i = -1; t.forEach((v, j) => { if (!vast.has(j) && v < Infinity && (i < 0 || v < t[i])) i = j; }); if (i < 0) break; vast.add(i); if (i === NAAR) break; buren(i).forEach(j => { if (kaart[j] === 2) return; const v = t[i] + PRIJS[kaart[j]]; if (v < t[j]) { t[j] = v; uit[j] = i; } }); }
      const pad = []; if (t[NAAR] < Infinity) for (let i = NAAR; i >= 0; i = uit[i]) pad.push(i);
      return { t, pad, vast };
    };
    const toon = opnieuw => {
      const { t, pad, vast } = reken(), eind = t[NAAR] < Infinity ? t[NAAR] : Math.max(...[...vast].map(i => t[i]));
      $('k-tijd').max = Math.max(1, eind); if (opnieuw) $('k-tijd').value = eind;
      const nu = +$('k-tijd').value, rond = nu >= eind; $('o-kt').textContent = nu + ' tikken';
      vakjes.forEach((k, i) => {
        const punt = i === VAN || i === NAAR, gezien = vast.has(i) && t[i] <= nu;
        k.className = [SOORT[kaart[i]], punt ? 'punt' : '', gezien ? 'gezien' : '', rond && pad.includes(i) ? 'pad' : ''].join(' ');
        k.textContent = i === VAN ? 'A' : i === NAAR ? 'B' : gezien ? t[i] : ''; k.disabled = punt;
        k.setAttribute('aria-label', punt ? (i === VAN ? 'Vertrek' : 'Bestemming') : 'Rij ' + (Math.floor(i / B) + 1) + ', kolom ' + (i % B + 1) + ': ' + SOORT[kaart[i]] + (gezien ? ', ' + t[i] + ' tikken' : ''));
      });
      $('k-tekst').textContent = !pad.length ? 'B is niet te bereiken. De vlek heeft alles gehad waar hij kan komen.' : rond ? 'De snelste weg duurt ' + eind + ' tikken.' : 'De vlek is nog niet bij B. Schuif verder.';
    };
    for (let i = 0; i < B * H; i++) { const k = maak('button'); k.type = 'button'; k.addEventListener('click', () => { kaart[i] = (kaart[i] + 1) % 3; toon(true); }); vakjes.push(k); } $('k-kaart').append(...vakjes);
    const vul = r => { kaart = Array(B * H).fill(0); r.forEach(i => { kaart[i] = 2; }); toon(true); };
    $('k-leeg').addEventListener('click', () => vul([])); $('k-terug').addEventListener('click', () => vul(RIVIER)); bij('k-tijd', () => toon(false)); vul(RIVIER);
  }

  /* ---- internet ---- */
  {
    let STUK, binnen, ronde, verstuurd, bezig = 0;
    const toon = tekst => { $('i-pak').replaceChildren(...STUK.map((s, i) => { const li = maak('li', binnen[i] ? 'binnen' : ronde ? '' : 'klaar'); li.append(maak('small', '', 'nr. ' + (i + 1)), binnen[i] || !ronde ? s.replace(/ /g, '␣') : '?'); return li; })); $('i-tekst').textContent = tekst; };
    const begin = () => { bezig++; STUK = window.REIS.tekst.match(/[^]{1,4}/g); binnen = STUK.map(() => false); ronde = 0; verstuurd = 0; $('i-stuur').disabled = false; $('i-stuur').textContent = 'Verstuur'; toon('Het bericht ligt klaar in ' + STUK.length + ' stukjes.'); };
    $('i-stuur').addEventListener('click', () => {
      const ik = ++bezig, open = STUK.map((_, i) => i).filter(i => !binnen[i]); ronde++; verstuurd += open.length; $('i-stuur').disabled = true;
      const volg = open.slice().sort(() => Math.random() - .5), k = +$('i-v').value / 100;
      const een = () => {
        if (ik !== bezig) return;
        if (volg.length) { const i = volg.pop(); if (Math.random() >= k) binnen[i] = true; toon('Ronde ' + ronde + ': de stukjes zijn onderweg.'); return stil() ? een() : setTimeout(een, 110); }
        const mist = binnen.map((b, i) => b ? 0 : i + 1).filter(Boolean);
        $('i-stuur').disabled = !mist.length; $('i-stuur').textContent = mist.length ? 'Stuur wat mist opnieuw' : 'Compleet';
        toon(mist.length ? 'Nog niet binnen: nummer ' + mist.join(', ') + '.' : 'Compleet na ' + ronde + (ronde === 1 ? ' ronde' : ' rondes') + ' en ' + verstuurd + ' verstuurde stukjes.');
      }; een();
    });
    $('i-opnieuw').addEventListener('click', begin); window.REIS.luister.push(begin); bij('i-v', () => { $('o-iv').textContent = $('i-v').value + ' procent'; }); $('o-iv').textContent = '30 procent'; begin();
  }

  /* ---- database ---- */
  {
    let over, verkocht, gezien, slot, eters;
    const knoppen = [...document.querySelectorAll('#database [data-wie]')];
    const log = t => $('d-log').append(maak('li', '', t));
    const toon = () => {
      $('d-over').textContent = over; $('d-verkocht').textContent = verkocht;
      knoppen.forEach(k => { const w = k.dataset.wie; k.disabled = k.dataset.doe === 'kijk' ? gezien[w] != null : gezien[w] == null || gezien[w] === 'klaar' || gezien[w] === 'wacht'; });
      const af = Object.values(gezien).every(v => v === 'klaar');
      $('d-tafel').replaceChildren(window.TAFEL(eters));
      if (af) window.REIS.stoel = verkocht > 1 ? 'dubbel' : eters[0];
      $('d-tekst').textContent = verkocht > 1 ? 'Mis: jullie komen allebei, en er is maar één stoel. Oma merkt het straks.' : af ? 'Goed gegaan: ' + (eters[0] === 'Jij' ? 'jij hebt' : 'Bram heeft') + ' de stoel, en de ander weet dat het vol is.' : '';
    };
    const kijk = w => { gezien[w] = over; slot = $('d-slot').checked ? w : null; log(w + ' kijkt en ziet: ' + over + ' vrij.' + (slot ? ' De regel zit nu op slot.' : '')); };
    const begin = () => { over = 1; verkocht = 0; eters = []; gezien = { Jij: null, Bram: null }; slot = null; $('d-log').replaceChildren(); toon(); };
    knoppen.forEach(k => k.addEventListener('click', () => {
      const w = k.dataset.wie, ander = w === 'Jij' ? 'Bram' : 'Jij';
      if (k.dataset.doe === 'kijk') { if (slot && slot !== w) { gezien[w] = 'wacht'; log(w + ' wil kijken, maar moet wachten op ' + (slot === 'Jij' ? 'jou' : slot) + '.'); } else kijk(w); }
      else {
        if (gezien[w] > 0) { over = gezien[w] - 1; verkocht++; eters.push(w); log(w + ' schuift' + ' aan. Vrije stoelen: ' + over + '.'); } else log(w + ' wil aanschuiven, maar het is vol.');
        gezien[w] = 'klaar'; if (slot === w) { slot = null; log('Het slot gaat eraf.'); if (gezien[ander] === 'wacht') kijk(ander); }
      }
      toon();
    }));
    $('d-opnieuw').addEventListener('click', begin); $('d-slot').addEventListener('change', begin); begin();
  }

  /* ---- grenzen ---- */
  {
    let zaad = 4;
    const punten = n => { let s = zaad * 7919; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, p = []; for (let i = 0; i < 20; i++) r(); let poging = 0; while (p.length < n) { const q = [16 + r() * 288, 16 + r() * 168]; if (poging++ > 4000 || p.every(o => Math.hypot(o[0] - q[0], o[1] - q[1]) > 26)) p.push(q); } return p; };
    const afst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    function rondje(p) { // begin steeds bij het dichtstbijzijnde adres en haal daarna kruisingen eruit
      const rest = p.slice(1), o = [p[0]]; while (rest.length) { let k = 0; rest.forEach((q, i) => { if (afst(q, o[o.length - 1]) < afst(rest[k], o[o.length - 1])) k = i; }); o.push(rest.splice(k, 1)[0]); }
      for (let beter = true; beter;) { beter = false; for (let i = 0; i < o.length - 1; i++) for (let j = i + 1; j < o.length; j++) { const a = o[i], b = o[i + 1], c = o[j], d = o[(j + 1) % o.length]; if (afst(a, c) + afst(b, d) < afst(a, b) + afst(c, d) - 1e-6) { o.splice(i + 1, j - i, ...o.slice(i + 1, j + 1).reverse()); beter = true; } } }
      return o;
    }
    const groot = n => { if (n < 1e6) return nl(n); const s = [[1e30, 'quintiljoen'], [1e24, 'quadriljoen'], [1e18, 'triljoen'], [1e15, 'biljard'], [1e12, 'biljoen'], [1e9, 'miljard'], [1e6, 'miljoen']].find(q => n >= q[0]); return nl(n / s[0], n / s[0] < 10 ? 1 : 0) + ' ' + s[1]; };
    const tijd = s => s < 0.001 ? 'minder dan een duizendste seconde' : s < 1 ? nl(s, 3) + ' seconde' : s < 120 ? nl(s, 1) + ' seconden' : s < 7200 ? nl(s / 60) + ' minuten' : s < 172800 ? nl(s / 3600) + ' uur' : s < 3.156e7 ? nl(s / 86400) + ' dagen' : groot(s / 3.156e7).replace(/^(\d,\d+)?.*/, (v, d) => v) + ' jaar';
    const toon = () => {
      const n = +$('g-n').value, o = rondje(punten(n)); let r = 1; for (let i = 3; i < n; i++) r *= i; // (n - 1)! / 2
      $('o-gn').textContent = n; $('g-aantal').textContent = groot(r); $('g-tijd').textContent = tijd(r / 1e9);
      $('g-teken').innerHTML = '<path class="ronde" d="M' + o.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z"/>' + o.map(p => `<rect class="stad" x="${(p[0] - 6).toFixed(1)}" y="${(p[1] - 6).toFixed(1)}" width="12" height="12"/>`).join('');
      $('g-tekst').textContent = 'De lijn is een vlotte benadering, in een oogwenk gemaakt. Meestal is die goed, maar je weet niet zeker of het de kortste is.';
    };
    bij('g-n', toon); $('g-nieuw').addEventListener('click', () => { zaad++; toon(); }); toon();
    const reken = () => {
      let n = Math.floor(+$('q-n').value); if (!(n >= 1 && n <= 1e6)) return; const v = [n], eerst = n; while (n !== 1 && v.length < 5000) { n = n % 2 ? 3 * n + 1 : n / 2; v.push(n); }
      const c = $('q-graf'); if (c.clientWidth) { const [g, W, H] = doek(c), top = Math.log(Math.max(...v, 2)); g.strokeStyle = kleur('--aan'); g.lineWidth = 2; g.lineJoin = 'miter'; g.beginPath(); v.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](3 + i / Math.max(1, v.length - 1) * (W - 6), H - 4 - Math.log(q) / top * (H - 8))); g.stroke(); }
      $('q-tekst').textContent = 'Vanaf ' + nl(eerst) + ' ben je na ' + nl(v.length - 1) + ' stappen bij 1. Het hoogste punt was ' + nl(Math.max(...v)) + '.';
    };
    $('q-form').addEventListener('submit', e => { e.preventDefault(); reken(); }); reken(); teken.grenzen = reken;
  }

  // alles staat op één pagina: teken opnieuw zodra de breedte verandert, en als de letters geladen zijn
  const alles = () => Object.values(teken).forEach(f => f());
  let breed = innerWidth;
  window.addEventListener('resize', () => { if (innerWidth !== breed) { breed = innerWidth; alles(); } });
  alles(); window.dispatchEvent(new Event('blad'));
})();
