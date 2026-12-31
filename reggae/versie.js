/* Eén riddim, zes platen. Alle stemmen zijn voor dezelfde twee akkoorden geschreven en passen dus ook op elkaar. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, LAAG, INKT, doek, vlak, tekst, lijn, riddimbaan, lagen, loop } = window.Teken, T = 76, a = 'Am G', kaal = K.riddim({ s: 'onedrop', t: T, a, b: 'praat' }), akk = a.split(' ').map(K.akkoord);
  const P = [['zanger', 'De zanger', 'zang', 3, 1.1, '#e85aa8', 'een liefdesliedje'], ['deejay', 'De deejay', 'praat', 0, 1.2, '#8a45e0', 'een deejay die over zichzelf opschept'], ['melodica', 'De melodica', 'melodica', 2, .95, '#12a594', 'een instrumentale plaat'], ['blazers', 'De blazers', 'koper', 1, .9, '#ff8a1f', 'een nummer van de huisband'], ['koortje', 'Het koortje', 'fluit', 4, .8, '#4bb8f0', 'een meidengroep'], ['tweede', 'Nog een deejay', 'praat', 2, 1.1, '#2f9e55', 'een deejay die de eerste deejay antwoord geeft']];
  const aanuit = { basis: 1 }; let buf = null, zet = null; P.forEach(p => { p.ns = K.wijs(akk, p[3], p[2]); });
  const maak = () => { if (buf) return; buf = { basis: K.lus(kaal) }; P.forEach(p => { const u = K.lus({ t: T, sw: kaal.sw, d: {}, l: [[p[2], p.ns, p[4]]], kaal: true }); buf[p[0]] = u.map(v => v * .75); }); };
  const st = () => Object.fromEntries(Object.keys(buf).map(k => [k, aanuit[k] ? 1 : 0])), aan = S.hoor('ver-hoor', 'Eén riddim, veel platen', () => { maak(); zet = S.lagen(buf, st()); rol(); });
  function teken() {
    const { c, b, h } = doek($('p-ver')); if (!b) return; const f = aan() ? S.fase() : -1, rh = 34, hoog = P.length * rh; vlak(c, 0, 0, b, hoog, '#fff', 6);
    for (let i = 0; i <= 8; i++) lijn(c, [[b * i / 8, 0], [b * i / 8, hoog]], i % 4 ? '#e6eee9' : INKT, i % 4 ? 1.5 : 2.5);
    P.forEach((p, i) => { const y = i * rh, op = aanuit[p[0]], tn = p.ns.map(n => n[1][0]), l = Math.min(...tn), t = Math.max(...tn); if (i) lijn(c, [[0, y], [b, y]], '#d3e0d8', 1); p.ns.forEach(([s, n, d]) => { const nu = f >= 0 && op && f * 32 >= s && f * 32 < s + d; vlak(c, s / 32 * b + 1, y + 6 + (t > l ? (t - n[0]) / (t - l) : .5) * (rh - 21), Math.max(4, d / 32 * b - 2), 9, op ? p[5] : '#d7ddd9', 4, nu ? 2 : 0); }); });
    if (f >= 0) lijn(c, [[f * b, 0], [f * b, hoog]], INKT, 2.5); riddimbaan(c, 0, hoog + 12, b, h - hoog - 12, lagen(kaal), f, { klein: 1, uit: aanuit.basis ? [] : window.Teken.VOLG });
  }
  const rol = loop(teken, () => aan());
  const zeg = () => { const n = P.filter(p => aanuit[p[0]]); $('ver-tekst').textContent = !aanuit.basis && !n.length ? 'Alles staat uit. Zet de riddim of een stem aan.' : !aanuit.basis ? 'De riddim staat uit. Je hoort nu alleen nog stemmen zonder bas en drums.' : !n.length ? 'Alleen de riddim. Zo stond hij vaak op de B-kant, de achterkant van een plaatje met één liedje per kant.' : n.length === 1 ? `Dit is nu ${n[0][6]}. De begeleiding is dezelfde als net.` : n.length < 4 ? `${n.length} stemmen tegelijk, en ze passen bij elkaar, omdat ze op dezelfde riddim zijn gemaakt. Op een feest draait de selector zulke platen achter elkaar, en het ritme loopt dan gewoon door.` : 'Druk, maar nog steeds geen valse noot. Ze delen allemaal dezelfde akkoorden en dezelfde lengte.'; };
  $('ver-knoppen').innerHTML = `<button type="button" data-k="basis" aria-pressed="true">De riddim</button>` + P.map(p => `<button type="button" data-k="${p[0]}" aria-pressed="false" style="--k:${p[5]}">${p[1]}</button>`).join('');
  $('ver-knoppen').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; aanuit[k] = !aanuit[k]; b.setAttribute('aria-pressed', !!aanuit[k]); if (aan()) zet(k, aanuit[k] ? 1 : 0); zeg(); teken(); });
  addEventListener('resize', teken); zeg(); teken();
})();
