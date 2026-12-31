/* De rekenmodellen in de verdieping. Elk model hoort bij één [data-model] en doet niets als dat niet op de pagina staat.
   De formules staan ook in de tekst ernaast; wat een model weglaat, staat eronder. */
(function () {
  'use strict';
  const T = '#062f38', ROOD = '#c42d20', GROEN = '#14704a', GEEL = '#ffc23d', BLAUW = '#6ad5e1', GRIJS = '#a9c3ca';
  const nl = (n, c = 0) => n.toLocaleString('nl-NL', { maximumFractionDigits: c });
  // twee cijfers die ertoe doen, ook als het getal heel klein is
  const net = (n) => n === 0 ? '0' : nl(n, Math.max(0, 1 - Math.floor(Math.log10(Math.abs(n)))));
  const model = (naam, bouw) => {
    const el = document.querySelector('[data-model=' + naam + ']');
    if (el) bouw((s) => el.querySelector(s), (s) => [...el.querySelectorAll(s)], el);
  };
  const lijn = (d, k = T, b = 2.4, x = '') => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${b}" stroke-linejoin="round" ${x}/>`;
  const zeg = (x, y, t, x2 = '') => `<text x="${x}" y="${y}" ${x2}>${t}</text>`;
  const keuze = ($$, naam, bij) => $$(`[data-${naam}]`).forEach((k) => k.addEventListener('click', () => {
    $$(`[data-${naam}]`).forEach((a) => a.setAttribute('aria-pressed', String(a === k))); bij();
  }));
  const gekozen = ($$, naam) => $$(`[data-${naam}]`).find((k) => k.getAttribute('aria-pressed') === 'true').dataset[naam];
  const JAAR = 31557600;
  const duur = (s) => {
    const r = [[1, 0, 'minder dan een seconde'], [120, 1, 'seconden'], [7200, 60, 'minuten'], [172800, 3600, 'uur'], [2 * JAAR, 86400, 'dagen'], [1e6 * JAAR, JAAR, 'jaar'], [1e9 * JAAR, 1e6 * JAAR, 'miljoen jaar'], [1.38e10 * JAAR, 1e9 * JAAR, 'miljard jaar']].find(([tot]) => s < tot);
    return !r ? 'langer dan de leeftijd van het heelal' : r[1] ? nl(s / r[1], s / r[1] < 10 ? 1 : 0) + ' ' + r[2] : r[2];
  };

  /* ---- inloggen: raadtijd tegen entropie, per hashfunctie ---- */
  model('kraak', ($, $$) => {
    const SNEL = { md5: 219.5e9, ntlm: 340.1e9, bcrypt5: 304.8e3, bcrypt10: 304.8e3 / 32 };
    const toon = () => {
      const H = +$('#kr-bits').value, kaarten = Math.round(10 ** +$('#kr-kaarten').value), r = SNEL[gekozen($$, 'hash')] * kaarten;
      const s = 2 ** (H - 1) / r;
      $('#kr-bits-uit').textContent = H + ' bits'; $('#kr-kaarten-uit').textContent = nl(kaarten);
      const X = (b) => 60 + (b - 10) * 6.6, y = (t) => Math.max(14, Math.min(236, 200 - Math.log10(t) * 7.6));
      let u = [[86400, 'een dag'], [JAAR, 'een jaar'], [1.38e10 * JAAR, 'leeftijd heelal']].map(([t, n]) => lijn(`M60 ${y(t)}H654`, GRIJS, 1.4, 'stroke-dasharray="5 5"') + zeg(66, y(t) + (t === 86400 ? 22 : -5), n)).join('');
      u += lijn('M60 14V236H654') + [20, 40, 60, 80, 100].map((b) => zeg(X(b), 256, b, 'text-anchor="middle"')).join('') + zeg(654, 284, 'rood: jouw keuze. Schaal: bits onvoorspelbaarheid', 'text-anchor="end"');
      for (const k in SNEL) { const f = (b) => 2 ** (b - 1) / (SNEL[k] * kaarten); let d = ''; for (let b = 10; b <= 100; b++) d += (b > 10 ? 'L' : 'M') + X(b).toFixed(1) + ' ' + y(f(b)).toFixed(1); u += lijn(d, k === gekozen($$, 'hash') ? ROOD : BLAUW, k === gekozen($$, 'hash') ? 4 : 2); }
      u += `<circle cx="${X(H)}" cy="${y(s)}" r="7" fill="${GEEL}" stroke="${T}" stroke-width="2.4"/>`;
      $('svg').innerHTML = u;
      $('.antwoord').textContent = `Gemiddeld ${duur(s)} rekenen, bij ${net(r)} pogingen per seconde. ` + (H <= 25 ? 'In dit gebied liggen de meeste wachtwoorden die mensen zelf bedenken.' : s < 100 * JAAR ? 'Hier maakt de hashfunctie van de site het verschil.' : 'Dit duurt zo lang dat kraken geen zin meer heeft.');
    };
    $$('input').forEach((i) => i.addEventListener('input', toon)); keuze($$, 'hash', toon); toon();
  });

  /* ---- inloggen: een hash met en zonder zout ---- */
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  const bytes = (t) => new TextEncoder().encode(t);
  model('hash', ($) => {
    const zout = hex(crypto.getRandomValues(new Uint8Array(4))), zout2 = hex(crypto.getRandomValues(new Uint8Array(4)));
    const toon = async () => {
      const z = $('#ha-zout').checked, a = $('#ha-a').value, b = $('#ha-b').value;
      const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', bytes((z ? zout : '') + a)), crypto.subtle.digest('SHA-256', bytes((z ? zout2 : '') + b))]);
      const p = new Uint8Array(x), q = new Uint8Array(y); let n = 0; p.forEach((v, i) => { for (let d = v ^ q[i]; d; d &= d - 1) n++; });
      $('#ha-uit').innerHTML = `<b>Rij 1${z ? ', zout ' + zout : ''}</b><br>${hex(x)}<br><b>Rij 2${z ? ', zout ' + zout2 : ''}</b><br>${hex(y)}`;
      $('.antwoord').textContent = n ? `${n} van de 256 bits verschillen.` + (a === b ? ' Het wachtwoord is gelijk, maar dat is aan de tabel niet te zien.' : ' Aan de uitkomst is niet te zien hoe sterk de wachtwoorden op elkaar lijken.') : 'De twee rijen zijn gelijk. Wie de tabel steelt, ziet dus welke mensen hetzelfde wachtwoord hebben, en hoeft het maar één keer te raden.';
    };
    ['#ha-a', '#ha-b', '#ha-zout'].forEach((s) => $(s).addEventListener('input', toon)); toon();
  });

  /* ---- inloggen: de code uit de app (RFC 6238) ---- */
  model('totp', ($) => {
    let vast = false;
    const reken = async () => {
      const tijd = vast ? 59 : Math.floor(Date.now() / 1000), stap = Math.floor(tijd / 30);
      const teller = new Uint8Array(8); new DataView(teller.buffer).setUint32(4, stap);
      const sleutel = await crypto.subtle.importKey('raw', bytes('12345678901234567890'), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
      const mac = new Uint8Array(await crypto.subtle.sign('HMAC', sleutel, teller)), o = mac[19] & 15;
      const getal = ((mac[o] & 127) << 24 | mac[o + 1] << 16 | mac[o + 2] << 8 | mac[o + 3]) >>> 0;
      const code = String(getal % 1e6).padStart(6, '0');
      $('#to-uit').innerHTML = `<b>Tijd</b> ${nl(tijd)} seconden sinds 1 januari 1970<br><b>Teller</b> ${nl(stap)}<br><b>HMAC</b> ${hex(mac)}<br><b>Vier bytes vanaf plaats ${o}</b> ${nl(getal)}<br><b>Laatste zes cijfers</b> ${code.slice(0, 3)} ${code.slice(3)}`;
      $('.antwoord').textContent = vast ? `Uitkomst ${code}. De standaard geeft voor dit moment 94287082 met acht cijfers; de laatste zes zijn 287082.` : `Uitkomst ${code}, nog ${30 - tijd % 30} seconden geldig.`;
    };
    $('#to-test').addEventListener('click', () => { vast = !vast; $('#to-test').textContent = vast ? 'Terug naar de klok' : 'Controleer met het testgetal uit de standaard'; reken(); });
    reken(); setInterval(() => { if (!vast && $('#to-uit').offsetParent) reken(); }, 1000);
  });

  /* ---- inloggen: een handtekening met het webadres erin ---- */
  model('zegel', ($, $$) => {
    const ECHT = 'https://proton.me'; let paar;
    const toon = async () => {
      const wijze = { name: 'ECDSA', hash: 'SHA-256' }, geval = gekozen($$, 'geval');
      paar ??= await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
      const vraag = hex(crypto.getRandomValues(new Uint8Array(8))), oud = hex(crypto.getRandomValues(new Uint8Array(8)));
      const bericht = { challenge: geval === 'oud' ? oud : vraag, origin: geval === 'nep' || geval === 'omzet' ? 'https://pr0ton.me' : ECHT };
      const sig = await crypto.subtle.sign(wijze, paar.privateKey, bytes(JSON.stringify(bericht)));
      if (geval === 'omzet') bericht.origin = ECHT; // de nepsite verandert het adres na het tekenen
      const klopt = await crypto.subtle.verify(wijze, paar.publicKey, sig, bytes(JSON.stringify(bericht)));
      const adres = bericht.origin === ECHT, vers = bericht.challenge === vraag, ja = (b) => `<span class="${b ? 'goed' : 'fout'}">${b ? 'ja' : 'nee'}</span>`;
      $('#ze-uit').innerHTML = `<b>De site vroeg</b> ${vraag}<br><b>Ondertekend bericht</b> ${JSON.stringify(bericht)}<br><b>Handtekening</b> ${hex(sig).slice(0, 48)}…<br><b>Klopt de handtekening?</b> ${ja(klopt)}<br><b>Klopt het adres?</b> ${ja(adres)}<br><b>Klopt de uitdaging?</b> ${ja(vers)}`;
      $('.antwoord').textContent = klopt && adres && vers ? 'De site laat je binnen.' : !klopt ? 'Geweigerd. Het bericht is na het tekenen veranderd, en een nieuwe handtekening kan de nepsite niet maken.' : !adres ? 'Geweigerd. De handtekening is echt, maar er staat een ander adres in.' : 'Geweigerd. Deze handtekening hoort bij een eerdere uitdaging.';
    };
    keuze($$, 'geval', toon); toon();
  });

  /* ---- oplichting: hoeveel alarmen zijn echt? ---- */
  model('bayes', ($, $$) => {
    const toon = () => {
      const een = [2, 5, 10, 20, 50, 100, 200, 500, 1000][+$('#ba-zeld').value], t = +$('#ba-raak').value / 100, v = +$('#ba-vals').value / 100;
      $('#ba-zeld-uit').textContent = '1 op ' + nl(een); $('#ba-raak-uit').textContent = nl(t * 100) + '%'; $('#ba-vals-uit').textContent = nl(v * 100, 1) + '%';
      const nep = 1000 / een, raak = nep * t, vals = (1000 - nep) * v, r = Math.round(raak), m = Math.round(nep) - r, f = Math.round(vals);
      let u = ''; for (let i = 0; i < 1000; i++) { const k = i < r ? GROEN : i < r + m ? ROOD : i < r + m + f ? GEEL : '#dfeaed'; u += `<rect x="${(i % 50) * 13}" y="${Math.floor(i / 50) * 13}" width="10" height="10" rx="2" fill="${k}"/>`; }
      $('svg').innerHTML = u;
      const ppv = raak / (raak + vals);
      $('.antwoord').textContent = `Van de duizend berichten zijn er ongeveer ${net(nep)} nep. Je slaat ${nl(raak + vals)} keer alarm, en dat is in ${nl(ppv * 100)}% van de gevallen terecht. Je mist er ${net(nep - raak)}.`;
    };
    $$('input').forEach((i) => i.addEventListener('input', toon)); toon();
  });

  /* ---- oplichting: de afweging van de oplichter (Herley 2012), met twee normale verdelingen als herkenning ---- */
  const erf = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };
  const boven = (x) => (1 - erf(x / Math.SQRT2)) / 2;
  model('herley', ($, $$) => {
    const toon = () => {
      const d = 10 ** -(+$('#he-dicht').value), gc = 10 ** +$('#he-winst').value, D = 2; // D: hoe goed hij kan onderscheiden
      // het optimum: de helling van de kromme is gelijk aan (1-d)/d · C/G
      const helling = (1 - d) / d / gc, grens = Math.log(helling) / D + D / 2, tp = boven(grens - D), fp = boven(grens);
      $('#he-dicht-uit').textContent = '1 op ' + nl(1 / d); $('#he-winst-uit').textContent = nl(gc) + ' keer de kosten';
      const X = (f) => 50 + f * 260, Y = (t) => 250 - t * 230; let p = ''; for (let g = 6; g >= -4; g -= .1) p += (p ? 'L' : 'M') + X(boven(g)).toFixed(1) + ' ' + Y(boven(g - D)).toFixed(1);
      $('svg').innerHTML = lijn('M50 20V250H310') + lijn(`M50 250L310 20`, GRIJS, 1.4, 'stroke-dasharray="5 5"') + lijn(p, ROOD, 3.4) + `<circle cx="${X(fp)}" cy="${Y(tp)}" r="8" fill="${GEEL}" stroke="${T}" stroke-width="2.4"/>`
        + zeg(180, 272, 'deel van de anderen dat hij aanspreekt', 'text-anchor="middle"') + zeg(58, 14, 'deel van de slachtoffers dat hij vindt') + zeg(330, 120, 'Per miljoen mensen', 'class="vet"') + zeg(330, 144, nl(1e6 * d) + ' mogelijke slachtoffers') + zeg(330, 168, net(1e6 * d * tp) + ' daarvan gevonden') + zeg(330, 192, net(1e6 * (1 - d) * fp) + ' vergeefse gesprekken');
      const winst = 1e6 * (d * tp * gc - (1 - d) * fp);
      $('.antwoord').textContent = `Het best kan hij ${net(tp * 100)}% van de mogelijke slachtoffers aanspreken en de rest laten lopen. Opbrengst: ${net(winst)} keer de kosten van één gesprek.`;
    };
    $$('input').forEach((i) => i.addEventListener('input', toon)); toon();
  });

  /* ---- voorkant: wat een steekproef wel en niet zegt ---- */
  model('steekproef', ($, $$) => {
    const toon = () => {
      const n = Math.round(10 ** +$('#st-n').value), p = .103, m = 1.96 * Math.sqrt(p * (1 - p) / n), claim = +$('#st-claim').value * 1000, N = 14.9e6;
      $('#st-n-uit').textContent = nl(n); $('#st-claim-uit').textContent = '€ ' + nl(claim);
      const X = (f) => 40 + Math.max(0, Math.min(.2, f)) * 2900;
      $('svg').innerHTML = lijn('M40 60H620') + [0, 5, 10, 15, 20].map((q) => lijn(`M${X(q / 100)} 54v12`, T, 1.6) + zeg(X(q / 100), 84, q + '%', 'text-anchor="middle"')).join('') + `<rect x="${X(p - m)}" y="34" width="${Math.max(3, X(p + m) - X(p - m))}" height="18" rx="4" fill="${BLAUW}" stroke="${T}" stroke-width="2"/>` + lijn(`M${X(p)} 28V60`, ROOD, 3.4);
      $('.antwoord').textContent = `Marge op het percentage: ${net(m * 100)} procentpunt naar boven en beneden. Vult één deelnemer een schade van € ${nl(claim)} in, dan telt dat in de landelijke schatting mee voor € ${nl(claim / n * N / 1e6, 1)} miljoen.`;
    };
    $$('input').forEach((i) => i.addEventListener('input', toon)); toon();
  });

  /* ---- morgen: de ongelijkheid van Mosca ---- */
  model('mosca', ($, $$) => {
    const toon = () => {
      const [x, y, z] = ['#mo-x', '#mo-y', '#mo-z'].map((s) => +$(s).value); ['x', 'y', 'z'].forEach((k, i) => { $(`#mo-${k}-uit`).textContent = [x, y, z][i] + ' jaar'; });
      const S = (j) => 40 + j * 9.4, laat = x + y - z;
      $('svg').innerHTML = `<rect x="40" y="30" width="${S(y) - 40}" height="34" fill="${GEEL}" stroke="${T}" stroke-width="2"/><rect x="${S(y)}" y="30" width="${S(x + y) - S(y)}" height="34" fill="${BLAUW}" stroke="${T}" stroke-width="2"/><rect x="40" y="84" width="${S(z) - 40}" height="34" fill="#fff" stroke="${T}" stroke-width="2"/>`
        + (laat > 0 ? `<rect x="${S(z)}" y="24" width="${S(x + y) - S(z)}" height="46" fill="none" stroke="${ROOD}" stroke-width="3" stroke-dasharray="7 5"/>` : '') + zeg(44, 16, 'vervangen, daarna geheim houden') + zeg(44, 142, 'tijd tot de computer er is') + [0, 10, 20, 30, 40, 50, 60].map((j) => zeg(S(j), 172, j, 'text-anchor="middle"')).join('');
      $('.antwoord').textContent = laat > 0 ? `Te laat: wat vlak voor het einde van de overstap wordt onderschept, ligt ${laat} jaar te vroeg open.` : `Op tijd, met ${-laat} jaar speling.`;
    };
    $$('input').forEach((i) => i.addEventListener('input', toon)); toon();
  });

  /* ---- storm: versterking via open servers ---- */
  model('versterking', ($, $$) => {
    const toon = () => {
      const n = Math.round(10 ** +$('#ve-n').value), up = +$('#ve-up').value, f = +gekozen($$, 'factor'), g = n * up * f / 1000, lijnen = 10;
      $('#ve-n-uit').textContent = nl(n); $('#ve-up-uit').textContent = up + ' Mbit/s';
      const B = (v) => Math.max(3, Math.min(580, (Math.log10(Math.max(v, .01)) + 2) * 72));
      const staaf = (y, v, k, t) => `<rect x="40" y="${y}" width="${B(v)}" height="26" rx="4" fill="${k}" stroke="${T}" stroke-width="2"/>` + zeg(40, y - 6, t);
      $('svg').innerHTML = staaf(24, n * up / 1000, GEEL, 'wat de aanvaller zelf verstuurt: ' + net(n * up / 1000) + ' Gbit/s') + staaf(80, g, '#ff7564', 'wat bij het doelwit aankomt: ' + net(g) + ' Gbit/s') + staaf(136, lijnen, BLAUW, 'verbinding van het doelwit: 10 Gbit/s');
      const kans = Math.min(1, lijnen / (g + 1));
      $('.antwoord').textContent = kans === 1 ? 'De verbinding kan dit aan. Met gewoon bezoek van 1 Gbit/s erbij komt alles door.' : `De verbinding loopt vol. Van het gewone bezoek komt nog ${net(kans * 100)}% door.`;
    };
    $$('input').forEach((i) => i.addEventListener('input', toon)); keuze($$, 'factor', toon); toon();
  });

  /* ---- waarom saai: hoeveel tijd is een advies waard? ---- */
  model('tijd', ($, $$) => {
    const toon = () => {
      const s = +$('#ti-schade').value, u = +$('#ti-uur').value, per = s / 14.9, min = per / u * 60;
      $('#ti-schade-uit').textContent = '€ ' + nl(s) + ' miljoen per jaar'; $('#ti-uur-uit').textContent = '€ ' + u + ' per uur';
      $('.antwoord').textContent = `Per inwoner is dat € ${nl(per, 2)} per jaar. Een advies dat iedereen meer dan ${nl(min)} minuten per jaar kost, is dan duurder dan alle schade samen. Dat is ${nl(min * 60 / 365, 1)} seconden per dag.`;
    };
    $$('input').forEach((i) => i.addEventListener('input', toon)); toon();
  });
  model('deuren', ($, $$) => {
    const toon = () => {
      const n = +$('#de-n').value, p = +$('#de-p').value / 1000, P = 1 - (1 - p) ** n;
      $('#de-n-uit').textContent = n; $('#de-p-uit').textContent = nl(p * 100, 1) + '%';
      const X = (i) => 46 + i * 3.8, Y = (q) => 190 - q * 170; let d = ''; for (let i = 0; i <= 150; i++) d += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(1 - (1 - p) ** i).toFixed(1);
      $('svg').innerHTML = [0, .5, 1].map((q) => lijn(`M46 ${Y(q)}H616`, GRIJS, 1.2) + zeg(40, Y(q) + 5, q * 100 + '%', 'text-anchor="end"')).join('') + lijn(d, ROOD, 3.4) + `<circle cx="${X(n)}" cy="${Y(P)}" r="8" fill="${GEEL}" stroke="${T}" stroke-width="2.4"/>` + [0, 50, 100, 150].map((i) => zeg(X(i), 210, i, 'text-anchor="middle"')).join('') + zeg(616, 238, 'aantal accounts', 'text-anchor="end"');
      $('.antwoord').textContent = `De kans dat minstens één account in een jaar opengaat, is ${net(P * 100)}%.`;
    };
    $$('input').forEach((i) => i.addEventListener('input', toon)); toon();
  });

  /* ---- onderhoud: hoe lang staat een bekend lek bij jou open? ---- */
  model('venster', ($, $$) => {
    const toon = () => {
      const e = +$('#on-e').value, I = +gekozen($$, 'ritme');
      const open = e < 0 ? I / 2 - e : e < I ? (I - e) ** 2 / (2 * I) : 0;
      $('#on-e-uit').textContent = e === 0 ? 'op de dag van de reparatie' : Math.abs(e) + (Math.abs(e) === 1 ? ' dag ' : ' dagen ') + (e < 0 ? 'ervoor' : 'erna');
      const X = (d) => 90 + d * 2.9;
      $('svg').innerHTML = `<rect x="${X(e)}" y="26" width="${X(e + open) - X(e)}" height="34" fill="#ff7564"/>` + lijn('M40 60H640') + lijn('M90 14V72', GROEN, 3) + zeg(96, 20, 'reparatie beschikbaar') + lijn(`M${X(I / 2)} 26V72`, T, 3) + zeg(Math.min(X(I / 2), 560), 90, 'jij werkt bij (gemiddeld)', X(I / 2) < 200 ? '' : 'text-anchor="middle"');
      $('.antwoord').textContent = `Gemiddeld staat zo’n lek bij jou ${nl(open, 1)} dagen open terwijl er misbruik van wordt gemaakt.`;
    };
    $$('input').forEach((i) => i.addEventListener('input', toon)); keuze($$, 'ritme', toon); toon();
  });

  /* ---- reservekopieën: samen stuk of los van elkaar ---- */
  model('kopieen', ($, $$) => {
    const toon = () => {
      const n = +$('#ko-n').value, b = +$('#ko-b').value / 100, p = .0136, P = n === 1 ? p : b * p + ((1 - b) * p) ** n;
      $('#ko-n-uit').textContent = n; $('#ko-b-uit').textContent = nl(b * 100) + '%';
      const B = (q) => Math.max(3, (Math.log10(q) + 9) * 64);
      $('svg').innerHTML = [['als ze los van elkaar stukgaan', p ** n, '#8fd9b6'], ['met een gedeelde oorzaak erbij', P, '#ff7564']].map(([t, q, k], i) => zeg(40, 20 + i * 56, `${t}: 1 op ${nl(1 / q)}`) + `<rect x="40" y="${28 + i * 56}" width="${B(q)}" height="24" rx="4" fill="${k}" stroke="${T}" stroke-width="2"/>`).join('');
      $('.antwoord').textContent = `Kans om in een jaar alles kwijt te raken: 1 op ${nl(1 / P)}.` + (n > 1 && b > 0 ? ` De gedeelde oorzaak bepaalt ${nl(b * p / P * 100)}% daarvan. ${n > 2 ? 'Nog een exemplaar op dezelfde plek helpt dus bijna niet.' : ''}` : '');
    };
    $$('input').forEach((i) => i.addEventListener('input', toon)); toon();
  });

  /* ---- sleutels: een geheim in drie delen (Shamir 1979), voor het beeld met gewone getallen ---- */
  model('delen', ($, $$) => {
    const toon = () => {
      const s = +$('#sh-s').value, a = 3, aan = $$('[data-deel]').filter((k) => k.getAttribute('aria-pressed') === 'true').map((k) => +k.dataset.deel);
      $('#sh-s-uit').textContent = s;
      const X = (x) => 60 + x * 140, Y = (y) => 230 - y * 6, f = (x) => s + a * x;
      let u = lijn('M60 14V230H620') + [0, 10, 20, 30].map((q) => zeg(52, Y(q) + 5, q, 'text-anchor="end"')).join('');
      if (aan.length === 1) for (let g = 0; g <= 30; g += 5) { const h = (f(aan[0]) - g) / aan[0], e = h < 0 ? Math.min(3.6, -g / h) : h > 0 ? Math.min(3.6, (36 - g) / h) : 3.6; u += lijn(`M${X(0)} ${Y(g)}L${X(e)} ${Y(g + h * e)}`, GRIJS, 1.6, 'stroke-dasharray="6 5"'); }
      if (aan.length > 1) u += lijn(`M${X(0)} ${Y(s)}L${X(3.6)} ${Y(f(3.6))}`, GROEN, 3.6) + `<circle cx="${X(0)}" cy="${Y(s)}" r="9" fill="${GEEL}" stroke="${T}" stroke-width="2.4"/>` + zeg(X(0) + 16, Y(s) - 10, 'het geheim: ' + s, 'class="vet"');
      for (const x of [1, 2, 3]) u += aan.includes(x) ? `<circle cx="${X(x)}" cy="${Y(f(x))}" r="8" fill="${ROOD}" stroke="${T}" stroke-width="2"/>` + zeg(X(x), Y(f(x)) + 26, 'deel ' + x, 'text-anchor="middle"') : zeg(X(x), 250, 'deel ' + x + ' weg', 'text-anchor="middle"');
      $('svg').innerHTML = u;
      $('.antwoord').textContent = aan.length > 1 ? `Door ${aan.length === 2 ? 'twee punten' : 'de punten'} gaat precies één lijn. Die snijdt de as bij ${s}: het geheim is terug.` : aan.length ? 'Door één punt gaan oneindig veel lijnen. Met dit deel alleen kun je dus niet bepalen welke lijn, en welk geheim, het juiste is.' : 'Zonder delen is er niets te zien.';
    };
    $$('[data-deel]').forEach((k) => k.addEventListener('click', () => { k.setAttribute('aria-pressed', String(k.getAttribute('aria-pressed') !== 'true')); toon(); }));
    $('#sh-s').addEventListener('input', toon); toon();
  });
})();
