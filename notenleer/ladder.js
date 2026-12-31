/* Vader Jacob verplaatsen, de kwintencirkel en de modi. */
(function () {
  'use strict';
  const N = window.Noten, S = window.Schrift, K = window.Klank, { $, f } = S;
  let start = 3, alt = Array(7).fill(0), gewezen = -1;
  // de grondtoon ligt tussen g onder de balk en fis1, zodat alles op de balk past
  const grond = () => ({ s: start >= 4 ? 21 + start : 28 + start }), GOED = () => Array.from({ length: 7 }, (_, g) => N.trap(g, grond()).alt);
  const m = g => { const k = N.rest(g, 7); return N.wit(grond().s + g) + alt[k]; };
  const lied = () => N.JACOB.map(([g, d, w]) => ({ s: grond().s + g, alt: alt[N.rest(g, 7)], m: m(g), d, w }));
  function teken() {
    const goed = GOED(), stap = Array.from({ length: 7 }, (_, g) => m(g + 1) - m(g)), wil = [2, 2, 1, 2, 2, 2, 1];
    $('tonen').innerHTML = Array.from({ length: 7 }, (_, g) => { const l = N.letter(grond().s + g); return `<div class="toon${gewezen === g ? ' wijs' : ''}" style="--n:${N.KLEUR[l]}"><b>${N.naam(l, alt[g])}</b>${g ? [[1, '♯', 'kruis'], [0, '♮', 'gewoon'], [-1, '♭', 'mol']].map(([a, t, n]) => `<button type="button" data-g="${g}" data-a="${a}" aria-pressed="${alt[g] === a}" aria-label="${N.LETTERS[l]} ${n}">${t}</button>`).join('') : '<span>begin</span>'}</div>`; }).join('') + `<div class="toon" style="--n:${N.KLEUR[start]}"><b>${N.LETTERS[start]}</b><span>einde</span></div>` +
      '<div class="stappen">' + stap.map((h, i) => `<span class="${h === wil[i] ? 'ok' : 'nok'}">${h === 1 ? 'half' : h === 2 ? 'heel' : h === 3 ? 'anderhalf' : h === 0 ? 'geen' : h < 0 ? 'terug' : String(h / 2).replace('.', ',')}</span>`).join('') + '</div>';
    const aan = {}; for (let g = 0; g <= 7; g++) { const l = N.letter(grond().s + g), x = m(g); aan[x] = { kleur: N.KLEUR[l], tekst: N.naam(l, alt[g % 7]) }; }
    const van = N.wit(grond().s); S.klavier($('p-klavier'), { van: [1, 3, 6, 8, 10].includes(N.rest(van, 12)) ? van - 1 : van, tot: van + 12, aan, h: 120 });
    S.schrijf($('p-verplaats'), { noten: lied().slice(0, 32) }, { namen: 'tekst', perRij: $('p-verplaats').clientWidth > 540 ? 4 : 2 });
    const fout = alt.filter((a, g) => a !== goed[g]).length, n = N.kruisen(N.letter(grond().s)), naam = N.naam(N.letter(grond().s)) + ' groot';
    $('verplaats-tekst').textContent = fout ? `${fout === 1 ? 'Nog één toon klopt' : `Nog ${fout} tonen kloppen`} niet. Het recept onder de tonen moet zijn: heel, heel, half, heel, heel, heel, half.` + (alt[6] !== goed[6] && fout === 1 ? ' De zevende toon komt in dit lied niet voor, dus je hoort de fout niet. Je ziet hem wel in de rij.' : '') : `Klopt. Dit is ${naam}, met ${n === 0 ? 'alleen witte toetsen' : n > 0 ? `${n} ${n === 1 ? 'kruis' : 'kruisen'}` : `${-n} mol`}.`;
    $('hint').disabled = !fout;
  }
  S.keuze($('start'), { 0: 'C', 1: 'D', 2: 'E', 3: 'F', 4: 'G', 5: 'A', 6: 'B' }, k => { start = +k; alt = Array(7).fill(0); gewezen = -1; K.stop(); teken(); }, start);
  $('tonen').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const g = +b.dataset.g; alt[g] = +b.dataset.a; gewezen = -1; teken(); K.een(m(g), 0.5); $('tonen').querySelector(`[data-g="${g}"][data-a="${alt[g]}"]`).focus(); });
  $('hint').addEventListener('click', () => { const goed = GOED(); gewezen = alt.findIndex((a, g) => a !== goed[g]); teken(); });
  S.opnieuw(teken); K.knop($('hoor-verplaats'), () => ({ noten: K.rij(lied()), bpm: 126, bij: i => S.licht($('p-verplaats'), i) }));

  // de kring: [letter, alt] met de klok mee, en de mineurtoonsoort met dezelfde tekens
  const KRING = [[0, 0], [4, 0], [1, 0], [5, 0], [2, 0], [6, 0], [3, 1], [1, -1], [5, -1], [2, -1], [6, -1], [3, 0]]; let plek = 1;
  const ladder = () => { const [l, a] = KRING[plek], g = { s: (l >= 4 ? 21 : 28) + l, alt: a }; return Array.from({ length: 8 }, (_, i) => N.trap(i, g)); };
  const klein = k => { const [l, a] = KRING[k], t = N.trap(-2, { s: 28 + l, alt: a }); return N.naam(N.letter(t.s), t.alt).toLowerCase(); };
  function cirkel() {
    const el = $('p-cirkel'), b = Math.min(400, S.svg(el, 10)); el.setAttribute('viewBox', '0 0 400 400'); el.style.height = b + 'px'; let s = '', laatst = '';
    KRING.forEach(([l, a], k) => { const p = (h, r) => `${f(200 + Math.sin(h) * r)} ${f(200 - Math.cos(h) * r)}`, h = k * Math.PI / 6, d = Math.PI / 12, n = N.kruisen(l, a), aan = k === plek;
      let g = `<g class="punt" data-k="${k}" role="button" tabindex="0" aria-label="${N.naam(l, a)} groot"><path d="M${p(h - d, 194)}A194 194 0 0 1 ${p(h + d, 194)}L${p(h + d, 92)}A92 92 0 0 0 ${p(h - d, 92)}Z" fill="${N.KLEUR[l]}" stroke="#fff" stroke-width="3" ${aan ? `style="stroke:${S.INKT};stroke-width:7"` : ''}/>`;
      const [x, y] = p(h, 158).split(' '), [u, v] = p(h, 118).split(' '); g += `<text x="${x}" y="${y}" dy=".35em" text-anchor="middle" style="font-size:25px;fill:#fff;font-weight:700">${N.naam(l, a)}</text><text x="${u}" y="${v}" dy=".35em" text-anchor="middle" style="font-size:18px;fill:#fff;font-weight:600">${n ? Math.abs(n) + (n > 0 ? '♯' : '♭') : '0'}</text></g>`; if (aan) laatst = g; else s += g; });
    const [l, a] = KRING[plek]; el.innerHTML = s + laatst + `<text x="200" y="194" text-anchor="middle" style="font-size:30px;font-weight:700">${N.naam(l, a)}</text><text x="200" y="222" text-anchor="middle" style="font-size:18px">of ${klein(plek)} klein</text>`;
    const n = N.kruisen(l, a); S.schrijf($('p-cirkelbalk'), { noten: ladder(), kruisen: n }, { namen: 'noot', perRij: 2, sp: 11 });
    $('cirkel-tekst').textContent = `${N.naam(l, a)} groot heeft ${n === 0 ? 'geen voortekens' : `${Math.abs(n)} ${n > 0 ? (n === 1 ? 'kruis' : 'kruisen') : n === -1 ? 'mol' : 'mollen'}`}. De toonsoort ${klein(plek)} klein gebruikt dezelfde zeven tonen.`;
  }
  const kies = e => { const g = e.target.closest('[data-k]'); if (g) { plek = +g.dataset.k; K.stop(); cirkel(); $('p-cirkel').querySelector(`[data-k="${plek}"]`).focus({ preventScroll: true }); } };
  $('p-cirkel').addEventListener('click', kies); $('p-cirkel').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kies(e); } });
  S.opnieuw(cirkel); K.knop($('hoor-cirkel'), () => ({ noten: K.rij(ladder()), bpm: 170, bij: i => S.licht($('p-cirkelbalk'), i) }));

  const MODI = { majeur: ['Ionisch', 'Dit is gewoon majeur, op de witte toetsen vanaf C.'], dorisch: ['Dorisch', 'Mineur met een hoge zesde trap. Op de witte toetsen vanaf D. Bekend van ‘Scarborough Fair’.'], frygisch: ['Frygisch', 'Begint met een halve toon. Op de witte toetsen vanaf E. Je hoort hem veel in flamenco.'], lydisch: ['Lydisch', 'Majeur met een hoge vierde trap. Op de witte toetsen vanaf F. Geliefd in filmmuziek voor iets wonderlijks.'], mixolydisch: ['Mixolydisch', 'Majeur met een lage zevende trap. Op de witte toetsen vanaf G. Vader Jacob gebruikt die zevende niet, dus het lied klinkt precies als majeur.'], mineur: ['Aeolisch', 'Dit is natuurlijk mineur, op de witte toetsen vanaf A.'], lokrisch: ['Lokrisch', 'Op de witte toetsen vanaf B. De vijfde trap is te laag, dus er is geen kwint om op te rusten. Daarom gebruikt bijna niemand hem.'] }; let mo = 'dorisch';
  const mlied = () => N.zet(N.JACOB, { s: 28 }, N.LADDER[mo]);
  function modus() { S.schrijf($('p-modus'), { noten: Array.from({ length: 8 }, (_, g) => N.trap(g, { s: 28 }, N.LADDER[mo])) }, { namen: 'noot', perRij: 2, sp: 12 }); $('modus-tekst').textContent = MODI[mo][1]; }
  S.keuze($('modus'), Object.fromEntries(Object.entries(MODI).map(([k, v]) => [k, v[0]])), k => { mo = k; K.stop(); modus(); }, mo); S.opnieuw(modus); K.knop($('hoor-modus'), () => ({ noten: K.rij(mlied()), bpm: 126 }));
})();
