/* Alle geheimschriften van deze pagina en de aanvallen erop. Werkt ook in Node, zonder scherm.
   Letters zijn overal getallen van 0 (A) tot 25 (Z). */
(function (w) {
  'use strict';
  const { letter, drie } = w.TAAL;
  const DRIE = Uint8Array.from(drie, c => parseInt(c, 36)), KANS = letter.map(p => Math.log(Math.max(p, 0.02) / 100));
  const mod = (a, n) => ((a % n) + n) % n;
  const naar = t => Array.from(t.normalize('NFD').toUpperCase().replace(/[^A-Z]/g, ''), c => c.charCodeAt(0) - 65);
  const van = a => Array.from(a, n => String.fromCharCode(65 + n)).join('');
  const loot = n => { // eerlijk loten: zonder de kleine voorkeur die een restdeling geeft
    const b = new Uint32Array(1), grens = Math.floor(2 ** 32 / n) * n; do { crypto.getRandomValues(b); } while (b[0] >= grens); return b[0] % n;
  };
  const schud = n => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = loot(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };

  // versleutelen
  const caesar = (t, k) => t.map(c => mod(c + k, 26));
  const ruil = (t, tabel) => t.map(c => tabel[c]);
  const omkeer = tabel => { const o = []; tabel.forEach((v, i) => { o[v] = i; }); return o; };
  const veel = (t, sleutel, r = 1) => t.map((c, i) => mod(c + r * sleutel[i % sleutel.length], 26));
  // kolommen: schrijf de tekst in rijen onder het trefwoord, lees de kolommen af op alfabetische volgorde van dat woord
  const volgorde = woord => woord.map((c, i) => [c, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[1]);
  const kolommen = (t, orde) => { const uit = []; orde.forEach(k => { for (let i = k; i < t.length; i += orde.length) uit.push(t[i]); }); return uit; };
  const kolommenTerug = (g, orde) => { const uit = new Array(g.length); let p = 0; orde.forEach(k => { for (let i = k; i < g.length; i += orde.length) uit[i] = g[p++]; }); return uit; };

  // lijkt het op Nederlands? Gemiddelde per drietal, ongeveer 6 voor willekeur en ruim 20 voor een gewone zin
  const score = t => { let s = 0; for (let i = 2; i < t.length; i++) s += DRIE[t[i - 2] * 676 + t[i - 1] * 26 + t[i]]; return t.length > 2 ? s / (t.length - 2) : 0; };
  const tel = t => { const n = new Array(26).fill(0); t.forEach(c => n[c]++); return n; };
  const past = (n, k) => { let s = 0; for (let c = 0; c < 26; c++) s += n[(c + k) % 26] * KANS[c]; return s; }; // hoe goed past verschuiving k bij de letterverdeling
  const besteSchuif = t => { const n = tel(t); let b = 0; for (let k = 1; k < 26; k++) if (past(n, k) > past(n, b)) b = k; return b; };
  const samenval = (t, d) => { let n = 0; for (let i = d; i < t.length; i++) n += t[i] === t[i - d]; return n / (t.length - d); };

  // aanvallen. Elke aanval geeft { tekst, score, sleutel }. De trage zijn generatoren, zodat het scherm kan bijblijven.
  function kraakCaesar(g) { let b = null; for (let k = 0; k < 26; k++) { const t = caesar(g, -k), s = score(t); if (!b || s > b.score) b = { tekst: t, score: s, sleutel: k }; } return b; }
  function kraakVeel(g, max = 14) {
    let b = null;
    for (let n = 1; n <= Math.min(max, Math.floor(g.length / 4)); n++) {
      const s = Array.from({ length: n }, (_, i) => besteSchuif(g.filter((_, j) => j % n === i)));
      let t = veel(g, s, -1), sc = score(t);
      for (let beter = true; beter;) { beter = false; for (let i = 0; i < n; i++) for (let k = 0; k < 26; k++) { const o = s[i]; if (k === o) continue; s[i] = k; const u = veel(g, s, -1), v = score(u); if (v > sc) { sc = v; t = u; beter = true; } else s[i] = o; } }
      const eerlijk = sc - 26 * n / g.length; // een langere sleutel past altijd beter, dus daar gaat iets af
      if (!b || eerlijk > b.eerlijk) b = { tekst: t, score: sc, eerlijk, sleutel: s };
    }
    return b;
  }
  function* kraakRuil(g, keren = 40) {
    let b = { score: -1 }; const n = tel(g), opVolgorde = l => l.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0]).map(x => x[1]), gv = opVolgorde(n), nv = opVolgorde(letter), som = g.length - 2;
    const punten = (m) => { let s = 0; for (let i = 2; i < g.length; i++) s += DRIE[m[g[i - 2]] * 676 + m[g[i - 1]] * 26 + m[g[i]]]; return s; };
    for (let r = 0; r < keren; r++) {
      const m = []; gv.forEach((c, i) => { m[c] = nv[i]; });
      if (r) for (let i = 0; i < 6 + r % 14; i++) { const x = loot(26), y = loot(26);[m[x], m[y]] = [m[y], m[x]]; }
      let s = punten(m);
      for (let beter = true; beter;) { beter = false; for (let x = 0; x < 25; x++) for (let y = x + 1; y < 26; y++) { if (!n[x] && !n[y]) continue;[m[x], m[y]] = [m[y], m[x]]; const v = punten(m); if (v > s) { s = v; beter = true; } else[m[x], m[y]] = [m[y], m[x]]; } }
      if (s / som > b.score) b = { tekst: g.map(c => m[c]), score: s / som, sleutel: m.slice() };
      yield b;
    }
  }
  function* kraakKolommen(g, max = 9) {
    let b = { score: -1 };
    for (let n = 2; n <= Math.min(max, g.length >> 1); n++) {
      for (let r = 0; r < (n < 4 ? 4 : 8 * n); r++) {
        let o = schud(n), s = score(kolommenTerug(g, o));
        for (let beter = true; beter;) {
          beter = false;
          const probeer = q => { const v = score(kolommenTerug(g, q)); if (v > s) { s = v; o = q; beter = true; } };
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i === j) continue; const q = o.slice();[q[i], q[j]] = [q[j], q[i]]; probeer(q); const z = o.slice(), [k] = z.splice(i, 1); z.splice(j, 0, k); probeer(z); }
        }
        if (s > b.score) b = { tekst: kolommenTerug(g, o), score: s, sleutel: o };
      }
      yield b;
    }
  }

  // Enigma I, met de echte bedrading. Ringen op A, terugkaatser B.
  const ROL = [['EKMFLGDQVZNTOWYHXUSPAIBRCJ', 'Q'], ['AJDKSIRUXBLHWTMCQGZNPYFVOE', 'E'], ['BDFHJLCPRTXVZNYEIWGAKMUSQO', 'V'], ['ESOVPZJAYQUIRHXLNFTGKDCMWB', 'J'], ['VZBRGITYUPSDNHLXAWMJQOFECK', 'Z']].map(([d, k]) => ({ heen: naar(d), terug: omkeer(naar(d)), kerf: k.charCodeAt(0) - 65 }));
  const KAATS = naar('YRUHQSLDPXNGOKMIEBFZCWVJAT');
  const door = (tabel, c, p) => (tabel[(c + p) % 26] - p + 26) % 26;
  // stap: rechts draait altijd, midden en links bij de kerf, met de dubbelstap van het midden
  const stap = ([l, m, r], orde) => { const km = m === ROL[orde[1]].kerf, kr = r === ROL[orde[2]].kerf; return [km ? (l + 1) % 26 : l, km || kr ? (m + 1) % 26 : m, (r + 1) % 26]; };
  function weg(c, stand, orde, stekker) { // alle punten waar de stroom langs komt
    const p = [c]; let x = stekker[c]; p.push(x);
    for (let i = 2; i >= 0; i--) p.push(x = door(ROL[orde[i]].heen, x, stand[i]));
    p.push(x = KAATS[x]);
    for (let i = 0; i < 3; i++) p.push(x = door(ROL[orde[i]].terug, x, stand[i]));
    p.push(stekker[x]); return p;
  }
  const kaal = Array.from({ length: 26 }, (_, i) => i);
  const stekkers = t => { const s = kaal.slice(); t.split(/\s+/).filter(Boolean).forEach(p => { const [a, b] = naar(p); s[a] = b; s[b] = a; }); return s; };
  function enigma(t, { orde, stand, stekker = kaal }) { let s = stand; return t.map(c => { s = stap(s, orde); return weg(c, s, orde, stekker)[9]; }); }

  /* De aanval van de bombe: gegeven een geraden stuk tekst op een plek, zoek elke beginstand waarbij er stekkers bestaan die kloppen.
     Neem aan dat E aan een letter hangt, volg wat daaruit volgt, en stop zodra een letter twee partners krijgt. */
  function* bombe(geheim, gok, plek, ordes) {
    const n = gok.length, kern = new Uint8Array(17576 * 26), buren = Array.from({ length: 26 }, () => []), raak = [];
    gok.forEach((g, k) => { const c = geheim[plek + k]; buren[g].push([k, c]); buren[c].push([k, g]); });
    const begin = buren.map((b, i) => [b.length, i]).sort((a, b) => b[0] - a[0])[0][1], P = new Int8Array(26), rij = new Int8Array(200);
    for (const orde of ordes) {
      const volg = new Uint16Array(17576);
      for (let l = 0; l < 26; l++) for (let m = 0; m < 26; m++) for (let r = 0; r < 26; r++) {
        const s = l * 676 + m * 26 + r, st = [l, m, r], v = stap(st, orde); volg[s] = v[0] * 676 + v[1] * 26 + v[2];
        for (let c = 0; c < 26; c++) kern[s * 26 + c] = weg(c, st, orde, kaal)[9];
      }
      const plaats = new Uint32Array(n);
      for (let s0 = 0; s0 < 17576; s0++) {
        let s = s0; for (let i = 0; i <= plek; i++) s = volg[s];
        for (let k = 0; k < n; k++) { plaats[k] = s * 26; s = volg[s]; }
        for (let x = 0; x < 26; x++) {
          P.fill(-1); let kop = 0, staart = 0, goed = true;
          const zet = (a, b) => { if (P[a] === b) return true; if (P[a] >= 0 || (P[b] >= 0 && P[b] !== a)) return false; P[a] = b; rij[staart++] = a; if (a !== b) { P[b] = a; rij[staart++] = b; } return true; };
          zet(begin, x);
          while (goed && kop < staart) { const a = rij[kop++], bu = buren[a]; for (let i = 0; i < bu.length; i++) if (!zet(bu[i][1], kern[plaats[bu[i][0]] + P[a]])) { goed = false; break; } }
          if (goed) { const stekker = Array.from(P, (v, i) => v < 0 ? i : v), stand = [Math.floor(s0 / 676), Math.floor(s0 / 26) % 26, s0 % 26], tekst = enigma(geheim, { orde, stand, stekker }); raak.push({ orde, stand, stekker, tekst, score: score(tekst) }); }
        }
      }
      yield { orde, raak };
    }
  }
  const stekkerkeuzes = k => { let f = 1; for (let i = 0; i < 2 * k; i++) f *= 26 - i; for (let i = 1; i <= k; i++) f /= i * 2; return f; };

  w.C = { mod, naar, van, loot, schud, caesar, ruil, omkeer, veel, volgorde, kolommen, kolommenTerug, score, tel, past, besteSchuif, samenval, kraakCaesar, kraakVeel, kraakRuil, kraakKolommen, ROL, KAATS, stap, weg, kaal, stekkers, enigma, bombe, stekkerkeuzes };
})(typeof window === 'undefined' ? globalThis : window);
