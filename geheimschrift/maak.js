/* De werkbank: een eigen geheimschrift, en een kraker die niet weet welke soort je koos. Alles blijft in de browser. */
(function () {
  'use strict';
  const { $, L, nl, loop } = T, S = window.crypto && crypto.subtle, enc = new TextEncoder();
  const LIJST = ['geheim', 'welkom', 'wachtwoord', '123456', '12345678', 'qwerty', 'password', 'admin', 'welkom01', 'welkom123', 'hallo', 'sleutel', 'voetbal', 'ajax', 'feyenoord', 'psv', 'liefde', 'lente', 'zomer', 'herfst', 'winter', 'amsterdam', 'nederland', 'test', 'abc123'];
  let soort = 'caesar', richting = 'heen', laatste = null, stop = null;
  // woord tot alfabet: eerst de letters van het trefwoord, dan de rest
  const alfabet = w => { const r = [...new Set(w)]; for (let i = 0; i < 26; i++) if (!r.includes(i)) r.push(i); return r; };
  const zonderDubbel = w => w.length > 1 ? w : [...w, 1];
  const UITLEG = {
    caesar: 'De eerste letter van je trefwoord bepaalt de draai: een B schuift één plek, een C twee. Met een A verandert er niets.', ruil: 'Je trefwoord komt vooraan in het geheime alfabet, de rest vult aan.', tref: 'Elke letter van je trefwoord is een eigen draai.', kolom: 'De tekst gaat in rijen onder je trefwoord en wordt per kolom afgelezen. Geen letter verandert, alleen de volgorde.',
    beide: 'Eerst het trefwoord, daarna nog een keer in kolommen.', eenmalig: 'De sleutel wordt geloot en is even lang als je bericht. Bewaar hem: hij verschijnt in het vak ‘Trefwoord’.', aes: 'AES met 256 bits, het slot dat ook browsers en berichtenapps gebruiken. Je browser bewerkt je trefwoord eerst 600.000 keer. Daardoor kost elke poging om het te raden veel rekentijd.'
  };
  const b64 = b => btoa(String.fromCharCode(...b)), ub64 = t => Uint8Array.from(atob(t.replace(/\s/g, '')), c => c.charCodeAt(0));
  const aesSleutel = async (w, zout, ronden = 600000) => S.deriveKey({ name: 'PBKDF2', salt: zout, iterations: ronden, hash: 'SHA-256' }, await S.importKey('raw', enc.encode(w), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const aesOpen = async (t, w) => { const d = ub64(t); return new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv: d.slice(16, 28) }, await aesSleutel(w, d.slice(0, 16)), d.slice(28))); };
  const groepjes = a => C.van(a).replace(/(.{5})(?=.)/g, '$1 ');
  function knopStand() { $('mk-kraak').disabled = !(laatste && richting === 'heen'); }
  function wis(t = '') { laatste = null; if (stop) stop(); stop = null; $('mk-uit').textContent = t; $('mk-verslag').innerHTML = ''; $('mk-kopie').disabled = !t; knopStand(); }
  async function maak() {
    const ruw = $('mk-tekst').value, w = $('mk-sleutel').value.trim(), heen = richting === 'heen'; let k = C.naar(w), t = C.naar(ruw); wis();
    const fout = m => { $('mk-tekst2').textContent = m; };
    if (!ruw.trim()) return fout('Typ eerst een bericht.');
    if (soort === 'aes') {
      if (!S) return fout('Deze browser laat versleutelen alleen toe op een beveiligde pagina (https).'); if (!w) return fout('Kies eerst een trefwoord.');
      fout('Even rekenen.');
      try {
        if (heen) { const zout = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), g = await S.encrypt({ name: 'AES-GCM', iv }, await aesSleutel(w, zout), enc.encode(ruw)), u = b64(Uint8Array.from([...zout, ...iv, ...new Uint8Array(g)])); wis(u); laatste = { soort, w, uit: u, ruw }; }
        else wis(await aesOpen(ruw, w));
        fout(heen ? UITLEG.aes : 'Geopend.');
      } catch (e) { fout('Dit slot gaat niet open. Het trefwoord klopt niet, of er is een teken van het bericht veranderd.'); }
      knopStand(); return;
    }
    if (!t.length) return fout('Er staan geen letters in je bericht.');
    if (soort === 'eenmalig' && heen) { k = t.map(() => C.loot(26)); $('mk-sleutel').value = C.van(k); }
    if (!k.length) return fout('Kies eerst een trefwoord met letters.');
    if (soort === 'eenmalig' && k.length < t.length) return fout('Deze sleutel is te kort. Een eenmalige sleutel is even lang als het bericht.');
    const orde = C.volgorde(zonderDubbel(k)), r = heen ? 1 : -1;
    const g = { caesar: () => C.caesar(t, r * k[0]), ruil: () => C.ruil(t, heen ? alfabet(k) : C.omkeer(alfabet(k))), tref: () => C.veel(t, k, r), eenmalig: () => C.veel(t, k, r), kolom: () => heen ? C.kolommen(t, orde) : C.kolommenTerug(t, orde), beide: () => heen ? C.kolommen(C.veel(t, k), orde) : C.veel(C.kolommenTerug(t, orde), k, -1) }[soort]();
    wis(groepjes(g)); if (heen) laatste = { soort, w, g, t }; knopStand();
    $('mk-tekst2').textContent = heen ? UITLEG[soort] + ' Spaties en leestekens vallen weg.' : 'Terugvertaald. De spaties moet je er zelf bij denken.';
  }
  T.keuze('mk', v => { soort = v; $('mk-tekst2').textContent = UITLEG[v]; wis(); });
  T.keuze('richting', v => { richting = v; $('mk-label').textContent = v === 'heen' ? 'Je bericht' : 'Het geheimschrift dat je kreeg'; $('mk-doe').textContent = v === 'heen' ? 'Versleutel' : 'Ontcijfer'; $('mk-uit').classList.toggle('leesbaar', v === 'terug'); if (v === 'terug' && $('mk-uit').textContent) $('mk-tekst').value = $('mk-uit').textContent; wis(); });
  ['mk-tekst', 'mk-sleutel'].forEach(i => $(i).addEventListener('input', () => wis()));
  $('mk-doe').addEventListener('click', maak);
  $('mk-kopie').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('mk-uit').textContent); $('mk-tekst2').textContent = 'Gekopieerd. Stuur de sleutel via een andere weg dan het bericht.'; } catch (e) { $('mk-tekst2').textContent = 'Kopiëren mag hier niet. Selecteer de tekst zelf.'; } });

  const regel = (kop, t, code) => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = kop; li.append(b, t); if (code) { const c = document.createElement('code'); c.textContent = ' ' + code; li.append(c); } $('mk-verslag').append(li); return li; };
  const oordeel = t => { $('mk-tekst2').textContent = t; };
  async function kraakAes(m) {
    const li = regel('Trefwoorden raden', ''); let dood = false; stop = () => { dood = true; };
    for (let i = 0; i < LIJST.length; i++) { if (dood) return; li.lastChild.textContent = ` ${LIJST[i]}`; li.append(''); try { const t = await aesOpen(m.uit, LIJST[i]); if (dood) return; li.remove(); regel('Open', `Het trefwoord was ${LIJST[i]}.`, t.slice(0, 200)); oordeel('Gekraakt, zonder aan het slot zelf te komen. Je trefwoord stond in zijn lijstje van 25 veelgebruikte woorden.'); return; } catch (e) { /* verkeerd trefwoord, volgende */ } }
    if (dood) return; li.lastChild.remove(); regel('Niets gevonden', `${LIJST.length} bekende trefwoorden geprobeerd. Alle sleutels langsgaan kan niet: dat zijn er een 1 met 77 nullen.`); oordeel(`Niet gekraakt. Het slot houdt het, dus alles hangt nu aan je trefwoord. ${m.w.length < 12 ? `Met ${m.w.length} tekens is dat kort: een echte aanvaller heeft een veel langere lijst.` : 'Een lang trefwoord dat nergens op een lijst staat is wat je nodig hebt.'}`);
  }
  $('mk-kraak').addEventListener('click', () => {
    if (!laatste) return; if (stop) stop(); stop = null; $('mk-verslag').innerHTML = ''; const m = laatste; oordeel('De kraker is bezig. Hij weet niet welke soort je koos.');
    if (m.soort === 'aes') { oordeel('De kraker herkent AES en probeert nu bekende trefwoorden.'); kraakAes(m); return; }
    const g = m.g, uit = [], van = r => C.van(r.tekst.slice(0, 90)), klaar = (naam, r, t0) => { uit.push([naam, r]); regel(naam, `beste poging na ${nl((performance.now() - t0) / 1000, 2)} seconden:`, van(r)); };
    const t1 = performance.now(); klaar('Alle 25 draaiingen', C.kraakCaesar(g), t1);
    const t2 = performance.now(); if (g.length >= 8) klaar('Trefwoord zoeken en per plek tellen', C.kraakVeel(g), t2);
    const t3 = performance.now(); stop = loop(C.kraakRuil(g), () => {}, r => {
      klaar('Letters tellen en ruilen', r, t3); const t4 = performance.now();
      const eind = q => {
        if (q && q.tekst) klaar('Kolommen terugschuiven', q, t4); stop = null;
        const raak = uit.map(([n, r]) => [n, r.tekst.filter((c, i) => c === m.t[i]).length / m.t.length]).sort((a, b) => b[1] - a[1])[0], p = Math.round(100 * raak[1]), top = uit.slice().sort((a, b) => b[1].score - a[1].score)[0];
        const kort = m.t.length < 40 ? ` Je bericht is met ${m.t.length} letters ook kort. Probeer hetzelfde eens met een lange tekst.` : '';
        oordeel(raak[1] > 0.9 ? `Gekraakt: ‘${raak[0].toLowerCase()}’ haalde ${p}% van je letters goed terug.` : raak[1] > 0.4 ? `Half gekraakt: ${p}% van de letters klopt. De rest leest een mens er vaak zo bij.` : m.soort === 'eenmalig' ? `Niet gekraakt, en dat lukt ook nooit. ${top[1].score > 17 ? 'Wat hierboven op Nederlands lijkt, is toeval.' : 'Er is niets om te tellen.'}` : `Niet gekraakt door deze kraker.${kort || (m.soort === 'beide' ? ' Hij kent maar één laag tegelijk. In de Eerste Wereldoorlog werd zo’n dubbele laag wel gebroken, met meer berichten en meer tijd.' : m.soort === 'kolom' ? ' Hij probeert hooguit negen kolommen. Een langer trefwoord geeft er meer.' : m.soort === 'ruil' ? ' De letters in je tekst komen waarschijnlijk te anders voor dan in gewoon Nederlands.' : ' Bij een lang trefwoord blijven er per plek te weinig letters over om te tellen.')}`);
      };
      if (g.length >= 6) stop = loop(C.kraakKolommen(g), () => {}, eind); else eind(null);
    });
  });
  $('mk-tekst2').textContent = UITLEG.caesar; $('mk-kopie').disabled = true; knopStand();

  // slot: aantallen sleutels op een schaal van machten van tien
  T.zet('sleutelplaat', b => {
    const R = [['Caesar', Math.log10(25), 'te kraken sinds de 9e eeuw', 1], ['Enigma', Math.log10(1.5896e20), 'te kraken sinds 1932', 1], ['Letterruil', Math.log10(4.03e26), 'te kraken sinds de 9e eeuw', 1], ['AES-256', 77.06, 'geen bruikbare aanval bekend', 0]], smal = b < 560, x0 = 14, w = b - 28, h = 74; let s = '';
    R.forEach(([n, p, t, o], i) => { const y = 12 + i * h; s += T.tekst(x0, y + 16, `${n}: ${i === 0 ? '25 sleutels' : i === 1 ? '1,6 × 10²⁰' : i === 2 ? '4 × 10²⁶' : '1,2 × 10⁷⁷'}`, { vet: true, maat: smal ? 15 : 17 }) + T.vak(x0, y + 24, w, 24, T.WIT, 4) + T.vak(x0, y + 24, Math.max(6, w * p / 78), 24, o ? T.GOED : T.GEHEIM, 4, 1.5) + T.tekst(b - 34, y + 41, t, { anker: 'end', maat: 14 }); });
    return { h: 12 + 4 * h, s };
  });
})();
