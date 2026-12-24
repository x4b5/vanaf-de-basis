/* Het rekenwerk achter de verdieping, zonder tekeningen: Git-objecten met echte SHA-1-nummers, de kortste diff volgens Myers,
   samenvoegen met een gezamenlijke basis en de kans op twee gelijke nummers. verhaal.js en verdieping.js gebruiken het via window.Model. */
(function () {
  'use strict';
  const bytes = t => new TextEncoder().encode(t);
  const plak = (...delen) => { const uit = new Uint8Array(delen.reduce((n, d) => n + d.length, 0)); let i = 0; for (const d of delen) { uit.set(d, i); i += d.length; } return uit; };
  const vanHex = h => Uint8Array.from(h.match(/../g), p => parseInt(p, 16));

  // SHA-1 volgens FIPS 180-4; geeft 40 hexadecimale cijfers
  function sha1(invoer) {
    const n = invoer.length, blok = new Uint8Array(((n + 8 >> 6) + 1) * 64), zicht = new DataView(blok.buffer), rol = (x, k) => x << k | x >>> 32 - k;
    blok.set(invoer); blok[n] = 0x80; zicht.setUint32(blok.length - 8, Math.floor(n / 2 ** 29)); zicht.setUint32(blok.length - 4, n << 3);
    const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0], w = new Int32Array(80);
    for (let p = 0; p < blok.length; p += 64) {
      for (let i = 0; i < 80; i++) w[i] = i < 16 ? zicht.getInt32(p + i * 4) : rol(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      let [a, b, c, d, e] = h;
      for (let i = 0; i < 80; i++) {
        const [f, k] = i < 20 ? [b & c | ~b & d, 0x5a827999] : i < 40 ? [b ^ c ^ d, 0x6ed9eba1] : i < 60 ? [b & c | b & d | c & d, 0x8f1bbcdc] : [b ^ c ^ d, 0xca62c1d6];
        const t = rol(a, 5) + f + e + k + w[i] | 0;
        e = d; d = c; c = rol(b, 30); b = a; a = t;
      }
      [a, b, c, d, e].forEach((x, i) => { h[i] = h[i] + x | 0; });
    }
    return h.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }

  // een object is: soort, lengte in bytes, een nulbyte en dan de inhoud
  const object = (soort, inhoud) => sha1(plak(bytes(`${soort} ${inhoud.length}\0`), inhoud));
  const blob = tekst => object('blob', bytes(tekst));
  const tree = blobNr => object('tree', plak(bytes('100644 verslag.md\0'), vanHex(blobNr)));
  const WIE = { jij: 'Jij <jij@example.org>', anna: 'Anna <anna@example.org>' };
  const commitTekst = (treeNr, ouders, van, tijd, bericht) => [`tree ${treeNr}`, ...ouders.map(o => `parent ${o}`), `author ${WIE[van]} ${tijd} +0100`, `committer ${WIE[van]} ${tijd} +0100`, '', bericht, ''].join('\n');
  /* Een hele geschiedenis: elke versie is { tekst, bericht, van, tijd, ouders }, ouders zijn plaatsen eerder in de lijst. */
  function geschiedenis(versies) {
    const uit = [];
    for (const v of versies) {
      const b = blob(v.tekst), t = tree(b), inhoud = commitTekst(t, v.ouders.map(o => uit[o].commit), v.van, v.tijd, v.bericht);
      uit.push({ blob: b, tree: t, inhoud, commit: object('commit', bytes(inhoud)) });
    }
    return uit;
  }
  const bitsAnders = (a, b) => [...a].reduce((n, c, i) => n + (parseInt(c, 16) ^ parseInt(b[i], 16)).toString(2).replaceAll('0', '').length, 0);

  /* De kortste reeks weghalen en toevoegen, volgens Myers (1986). golven[d] geeft per diagonaal k = x - y het verste punt met d stappen. */
  function diff(a, b) {
    const N = a.length, M = b.length, golven = [];
    let v = { 1: 0 };
    for (let d = 0; ; d++) {
      const nieuw = {};
      for (let k = -d; k <= d; k += 2) {
        let x = k === -d || k !== d && (v[k - 1] ?? -1) < (v[k + 1] ?? -1) ? v[k + 1] : v[k - 1] + 1, y = x - k;
        while (x < N && y < M && a[x] === b[y]) { x++; y++; }
        nieuw[k] = x;
      }
      golven.push(nieuw); v = { ...nieuw };
      if (nieuw[N - M] >= N) break;
    }
    // terug van rechtsonder naar linksboven
    const stappen = [];
    let x = N, y = M;
    for (let d = golven.length - 1; d >= 0; d--) {
      const k = x - y, w = golven[d - 1] || { 1: 0 }, omlaag = k === -d || k !== d && (w[k - 1] ?? -1) < (w[k + 1] ?? -1), x0 = omlaag ? w[k + 1] : w[k - 1], y0 = x0 - (omlaag ? k + 1 : k - 1);
      while (x > Math.max(x0, 0) && y > Math.max(y0, 0) && a[x - 1] === b[y - 1]) { x--; y--; stappen.unshift(['=', a[x], x, y]); }
      if (d) { stappen.unshift(omlaag ? ['+', b[y0], x0, y0] : ['-', a[x0], x0, y0]); x = x0; y = y0; }
    }
    return { golven, stappen, D: golven.length - 1, L: stappen.filter(s => s[0] === '=').length };
  }

  /* Samenvoegen met een basis, regel voor regel bij evenveel regels. null betekent: conflict. */
  const drieweg = (basis, jij, anna) => basis.map((b, i) => jij[i] === anna[i] || anna[i] === b ? jij[i] : jij[i] === b ? anna[i] : null);

  /* Kans dat minstens twee van n nummers met k hexadecimale cijfers gelijk zijn (verjaardagsprobleem). */
  const botskans = (n, k) => -Math.expm1(-n * (n - 1) / 2 / 16 ** k);
  const halfBij = k => Math.sqrt(2 * Math.LN2 * 16 ** k);

  /* Alles wat je vanaf een commit bereikt door de ouders te volgen, de commit zelf erbij. */
  function bereik(ouders, start) { const gezien = new Set(), rij = [start]; while (rij.length) { const c = rij.pop(); if (!gezien.has(c)) { gezien.add(c); rij.push(...ouders[c]); } } return gezien; }

  window.Model = { sha1, bytes, blob, geschiedenis, bitsAnders, diff, drieweg, botskans, halfBij, bereik };
})();
