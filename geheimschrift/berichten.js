/* Het slot op je berichten: wat de server ziet (echt AES), en wat een dief met een gestolen sleutel kan lezen. */
(function () {
  'use strict';
  const { $, L, nl, schuif, zet, vak, tekst, SLEUTEL, INKT, KLAAR, ORANJE } = T, S = window.crypto && crypto.subtle, enc = new TextEncoder();
  const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join(' ');
  let sleutel = null, beurt = 0;
  async function versleutel() {
    const t = $('app-in').value, n = ++beurt; $('app-tel').textContent = nl(enc.encode(t).length + 28);
    if (!S) { $('app-bytes').textContent = 'Deze browser laat versleutelen alleen toe op een beveiligde pagina (https).'; return; }
    sleutel = sleutel || await S.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12)), g = await S.encrypt({ name: 'AES-GCM', iv }, sleutel, enc.encode(t)); if (n === beurt) $('app-bytes').textContent = hex(iv) + ' ' + hex(g);
  }
  $('app-in').addEventListener('input', versleutel); versleutel();

  const B = [['a', 'Ben je vrijdag thuis?'], ['b', 'Ja, vanaf zeven uur.'], ['a', 'Dan breng ik de papieren langs.'], ['b', 'Neem ook je legitimatie mee.'], ['b', 'De bel doet het niet.'], ['a', 'Ik bel je wel als ik er ben.'], ['b', 'De poort links staat open.'], ['a', 'Hoe laat moet je weer weg?'], ['b', 'Om negen uur.'], ['a', 'Prima, dat halen we.']];
  let slot = 'vast'; const KRABBEL = B.map(([, t]) => Array.from({ length: Math.min(26, t.length) }, () => '0123456789abcdef'[C.loot(16)]).join(''));
  // vast: een sleutel voor alles. ratel: elke sleutel volgt uit de vorige, oude weg. dubbel: bij elk antwoord ook een nieuw sleutelpaar.
  function leesbaar(i, n) {
    if (slot === 'vast') return true; if (i < n) return false; if (slot === 'ratel') return true;
    for (let j = n, antwoord = false; j <= i; j++) { if (B[j][0] === 'b') antwoord = true; else if (antwoord) return false; } return true;
  }
  const s = schuif('dief', v => v === 0 ? 'vóór het eerste bericht' : `na bericht ${v}`, () => toon());
  function toon() {
    const n = s.v; let h = '', open = 0;
    B.forEach(([w, t], i) => { if (i === n) h += '<li class="dief">Hier steelt iemand de sleutels van Anna</li>'; const o = leesbaar(i, n); open += o; h += `<li class="${w}${o ? '' : ' dicht'}"><small>${w === 'a' ? 'Anna' : 'Bram'}, bericht ${i + 1}</small>${o ? t : KRABBEL[i]}</li>`; });
    $('chat').innerHTML = h;
    $('dief-tekst').textContent = `De dief leest ${open} van de 10 berichten. ` + { vast: 'Alle berichten hebben dezelfde sleutel, dus wie die steelt, leest alles, ook berichten van jaren geleden.', ratel: 'De oude sleutels zijn gewist, dus berichten van vóór de diefstal kan hij niet lezen. Elke nieuwe sleutel wordt uit de vorige berekend, dus alles daarna kan hij wel lezen.', dubbel: 'Zodra Bram heeft geantwoord en Anna weer iets stuurt, gebruiken ze een sleutel die de dief niet kent, en kan hij niet verder meelezen.' }[slot];
  }
  T.keuze('slot', v => { slot = v; toon(); }); toon();

  // verdieping: een letter anders, de helft van de bits anders
  let anders = false, bits = null, k2 = null, aantal = 0;
  const teken = zet('lawineplaat', b => { const st = Math.min(28, (b - 24) / 16); let u = ''; for (let i = 0; i < 128; i++) { const x = (b - 16 * st) / 2 + i % 16 * st, y = 12 + Math.floor(i / 16) * st, v = bits && bits[i]; u += vak(x + 1.5, y + 1.5, st - 3, st - 3, v ? ORANJE : T.WIT, 2, 1); } return { h: 24 + 8 * st, s: u }; });
  async function lawine() {
    if (!S) return; k2 = k2 || await S.generateKey({ name: 'AES-CBC', length: 128 }, false, ['encrypt']);
    const blok = async t => { const r = new Uint8Array(await S.encrypt({ name: 'AES-CBC', iv: new Uint8Array(16) }, k2, enc.encode(t.padEnd(16).slice(0, 16)))).slice(0, 16); return Array.from({ length: 128 }, (_, i) => r[i >> 3] >> (7 - i % 8) & 1); };
    const p = await blok('morgen om negen'), q = await blok('morgen om negem'); bits = anders ? p.map((x, i) => x ^ q[i]) : p; aantal = bits.reduce((x, y) => x + y); teken();
    $('lawine-tekst').textContent = anders ? `Oranje is nu elk bit dat omklapte: ${aantal} van de 128. Rond de 64 is wat je bij kop of munt verwacht.` : 'Dit zijn de 128 bits van ‘morgen om negen’, versleuteld met een sleutel die je browser net heeft geloot. Oranje is nu een 1 en wit een 0.';
  }
  $('lawine').addEventListener('click', () => { anders = !anders; $('lawine').textContent = anders ? 'Terug naar het eerste blok' : 'Verander de laatste letter'; lawine(); }); lawine();
})();
