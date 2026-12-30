/* Opening: het schijfje van Caesar. De binnenste ring draait, de brief eronder draait mee. */
(function () {
  'use strict';
  const { $, L, zet, tekst, lijn, rond, strook, schuif, KLAAR, GEHEIM, SLEUTEL, GOED, INKT, WIT } = T;
  const BRIEF = 'WIE ZESENTWINTIG KEER WIL DRAAIEN LEEST ALLES', K = 11;
  const metSpatie = (t, k) => Array.from(t, c => c === ' ' ? c : L(C.mod(c.charCodeAt(0) - 65 + k, 26))).join('');
  const geheim = metSpatie(BRIEF, K); let gehaald = false;
  strook('brief', geheim, 'geheim');
  const s = schuif('draai', v => v === 0 ? 'niet gedraaid' : v + (v === 1 ? ' plek' : ' plekken'), () => teken());
  const teken = zet('schijfplaat', b => {
    const h = b, c = b / 2, R = b / 2 - 4, r1 = R * 0.76, r2 = R * 0.52, m = Math.max(13, b * 0.047), goed = s.v === K;
    let u = rond(c, c, R, GEHEIM) + rond(c, c, r1, goed ? GOED : KLAAR) + rond(c, c, r2, WIT);
    for (let i = 0; i < 26; i++) {
      const a = 2 * Math.PI * i / 26 - Math.PI / 2, p = (r, d = 0) => [c + Math.cos(a + d) * r, c + Math.sin(a + d) * r], h2 = Math.PI / 26;
      u += lijn(...p(r2, h2), ...p(R, h2), INKT, 1.2);
      const [x, y] = p((R + r1) / 2), [v, w] = p((r1 + r2) / 2);
      u += tekst(x, y + m * 0.36, L(i), { anker: 'middle', maat: m, vet: true, mono: true }) + tekst(v, w + m * 0.36, L(C.mod(i - s.v, 26)), { anker: 'middle', maat: m, vet: true, mono: true });
    }
    u += tekst(c, c - 4, 'sleutel', { anker: 'middle', maat: 15 }) + tekst(c, c + 32, String(s.v), { anker: 'middle', maat: 36, vet: true, mono: true });
    strook('gelezen', metSpatie(geheim, -s.v), goed ? 'goed' : 'klaar');
    if (goed) gehaald = true;
    $('schijf-tekst').textContent = goed ? 'Gekraakt. De sleutel is 11: elke letter is elf plekken doorgeschoven.' : gehaald ? 'Zo is het weer onleesbaar. Je hebt hem al gevonden bij 11.' : 'Buiten staat de letter in de brief, binnen de letter die er bedoeld is. Draai tot de onderste strook Nederlands wordt.';
    return { h, s: u };
  }, null);
})();
