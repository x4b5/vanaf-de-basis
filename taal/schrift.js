/* De puzzel van Grotefend: twee echte inschriften uit Persepolis, van Darius (DPa) en Xerxes (XPe), teken voor teken.
   Spelling volgens Livius. In DPa is het laatste deel (‘die dit paleis bouwde’) weggelaten tot het einde. */
(function () {
  'use strict';
  const { $, teken } = T;
  const W = { // woord: [tekens, betekenis]
    dar: ['d a r y v u sh', 'Darius'], kon: ['x sh a y th i y', 'koning'], groot: ['v z r k', 'groot'], konn: ['x sh a y th i y a n a m', 'van de koningen'], land: ['d h y u n a m', 'van de landen'],
    hys: ['vi i sh t a s p h y a', 'van Hystaspes'], zoon: ['p u ss', 'zoon'], ach: ['h x a m n i sh i y', 'uit het huis van Achaemenes'], die: ['h y', 'die'], dit: ['i m m', 'dit'], pal: ['t c r m', 'paleis'], bouw: ['a ku u n u sh', 'bouwde'],
    xer: ['x sh y a r sh a', 'Xerxes'], darv: ['d a r y v h u sh', 'van Darius'], konv: ['x sh a y th i y h y a', 'van koning']
  };
  const TEKST = { A: ['dar', 'kon', 'groot', 'kon', 'konn', 'kon', 'land', 'hys', 'zoon', 'ach', 'die', 'dit', 'pal', 'bouw'], B: ['xer', 'kon', 'groot', 'kon', 'konn', 'darv', 'konv', 'zoon', 'ach'] };
  const KL = { d: 'd', a: 'a', r: 'r', y: 'j', v: 'w', u: 'oe', sh: 'sj', x: 'ch', th: 'th', i: 'i', vi: 'wi', t: 't', s: 's', p: 'p', h: 'h', m: 'm', n: 'n', z: 'z', k: 'k', ku: 'koe', ss: 'ts', c: 'tsj' };
  let stap = 1, bekend = {}, gekozen = null;
  const KING = ['kon', 'konn', 'konv'], VOL = Object.keys(KL).length;
  const tegel = (k, extra = '') => `<button type="button" class="tegel${bekend[k] ? ' bekend' : ''}${gekozen === k ? ' gekozen' : ''}${extra}" data-t="${k}" aria-label="${k === 'deel' ? 'scheef streepje' : bekend[k] ? 'teken voor ' + bekend[k] : 'teken ' + (Object.keys(KL).indexOf(k) + 1)}">${teken('pers', k, 38)}<span>${bekend[k] || (stap < 4 ? '' : '·')}</span></button>`;
  const rol = w => stap < 3 ? '' : KING.includes(w) ? ' koning' : ['dar', 'darv'].includes(w) ? ' x' : w === 'xer' ? ' y' : w === 'hys' ? ' z' : '';
  function regel(r) {
    const ws = TEKST[r].slice(0, stap > 6 ? 99 : 10);
    if (stap === 1) return ws.map((w, i) => (i ? tegel('deel') : '') + W[w][0].split(' ').map(k => tegel(k)).join('')).join('');
    return ws.map((w, i) => `<span class="woord${rol(w)}" data-w="${w}"${stap === 2 ? ` tabindex="0" role="button" aria-label="woord ${i + 1}"` : ''}>${W[w][0].split(' ').map(k => tegel(k)).join('')}${betekenis(w) ? `<em>${betekenis(w)}</em>` : ''}</span>`).join('');
  }
  function betekenis(w) {
    if (stap > 6) return W[w][1]; if (stap > 2 && KING.includes(w)) return 'koning'; if (stap > 2 && w === 'zoon') return 'zoon?';
    if (stap === 3) return { dar: 'naam X', darv: 'naam X', xer: 'naam Y', hys: 'naam Z' }[w] || ''; if (stap > 3) return { dar: 'Darius', darv: 'Darius', xer: 'Xerxes', hys: 'Hystaspes' }[w] || ''; return '';
  }
  // --- de opdracht per stap
  const FAM = { cyrus: ['Cambyses, Cyrus, Cambyses', 'Grootvader en kleinzoon heten hier hetzelfde. In de tekst beginnen de namen Z en Y met verschillende tekens. En Cambyses de oudere was zelf ook koning. Deze familie valt af.'], art: ['Darius, Xerxes, Artaxerxes', 'Drie verschillende namen, dat klopt. Maar de grootvader was hier koning, en achter naam Z staat het woord koning niet. Deze familie valt af.'], dar: ['Hystaspes, Darius, Xerxes', ''] };
  const OPDRACHT = {
    1: ['Vind de spatie', 'Je weet niets, ook niet welke taal dit is. Wel kun je tellen. Eén teken staat steeds tussen de woorden. Tik een teken aan om te zien waar het nog meer voorkomt.'],
    2: ['Vind het woord ‘koning’', 'Boven een paleisdeur staat vermoedelijk wie de baas was. Latere Perzische koningen schreven: ‘die-en-die, grote koning, koning der koningen, zoon van…’. Welk woord zou dan het vaakst voorkomen? Tik het aan.'],
    3: ['Zoek de familie', 'Naam X opent de eerste tekst en komt terug in de tweede, met ‘koning’ erachter. Dus: Y is de zoon van koning X. En X is de zoon van Z, maar achter Z ontbreekt ‘koning’. Welke Perzische familie past daarop? De volgorde is grootvader, vader, zoon.'],
    4: ['Geef de tekens een klank', 'X is Darius. De Perzen zelf zeiden ongeveer Darajawoesj. Leg de klanken op volgorde op de zeven tekens van zijn naam.'],
    5: ['De proef op de som', 'Kijk naar de eerste naam in de tweede tekst. Dat moet Xerxes zijn. Zes van de zeven tekens hebben al een klank, en die heb jij daar niet neergelegd: ze komen uit de naam Darius. Welke klank mist er vooraan?'],
    6: ['Lees de grootvader', 'De naam Hystaspes klonk in oude Perzische teksten als Wisjtaspa. Leg de vijf klanken die nog missen op volgorde neer.'],
    7: ['Je kunt het lezen', '']
  };
  const REEKS = { 4: ['d a r y v u sh', 'dar'], 5: ['x', 'xer'], 6: ['vi i t s p', 'hys'] };
  function opdracht() {
    const [kop, t] = OPDRACHT[stap]; let k = '';
    if (stap === 3) k = Object.entries(FAM).map(([id, f]) => `<button type="button" data-fam="${id}">${f[0]}</button>`).join('');
    if (REEKS[stap]) { const alle = stap === 5 ? ['p', 'x', 't', 'm'] : [...new Set(REEKS[stap][0].split(' '))].sort((a, b) => KL[a] < KL[b] ? -1 : 1); k = alle.filter(x => !bekend[x]).map(x => `<button type="button" class="klank" data-kl="${x}">${KL[x]}</button>`).join(''); }
    if (stap === 7) k = '<button type="button" data-weer="1">Begin opnieuw</button>';
    $('sch-kop').textContent = stap < 7 ? `Stap ${stap} van 6. ${kop}` : kop; $('sch-doe').textContent = stap === 7 ? 'De laatste paar klanken en het slot van de eerste tekst zijn aangevuld met wat geleerden na Grotefend vonden. Er staat: Darius, de grote koning, koning der koningen, koning der landen, zoon van Hystaspes, uit het huis van Achaemenes, de stamvader van de familie, die dit paleis bouwde. ‘Die’ slaat op Darius. Tik een woord aan om het uitgesproken te zien.' : t; $('sch-knop').innerHTML = k;
  }
  const zeg = t => { $('sch-zeg').textContent = t; };
  function volgende() { // het teken dat nu een klank nodig heeft
    if (!REEKS[stap]) return null; return REEKS[stap][0].split(' ').find(k => !bekend[k]) || null;
  }
  function toon() {
    gekozen = REEKS[stap] ? volgende() : gekozen; $('sch-a').innerHTML = regel('A'); $('sch-b').innerHTML = regel('B'); opdracht();
    $('sch-stand').textContent = `${Object.keys(bekend).length} van de ${VOL} tekens hebben een klank`; $('schrift').dataset.stap = stap;
  }
  const verder = t => { stap++; gekozen = null; toon(); zeg(t); };
  const tel = k => ['A', 'B'].reduce((s, r) => s + TEKST[r].slice(0, 10).reduce((n, w) => n + W[w][0].split(' ').filter(x => x === k).length, 0), 0);
  function kiesTegel(k) {
    if (stap === 1) { gekozen = k; toon(); if (k === 'deel') { gekozen = null; verder('Dat is het. Het scheve streepje komt 17 keer voor, nooit twee keer achter elkaar, en verdeelt de tekst in stukken van gewone lengte. De tekst is nu in woorden geknipt.'); } else zeg(`Dit teken komt ${tel(k)} keer voor. ${tel(k) > 9 ? 'Vaak genoeg, maar het staat soms bijna naast zichzelf en dan weer heel ver weg. Een spatie valt regelmatiger.' : 'Voor een spatie is dat te weinig.'}`); return; }
    if (stap === 7) return; if (REEKS[stap]) zeg('Kies hieronder een klank voor het gemarkeerde teken.');
  }
  function kiesWoord(w) {
    if (stap === 7) { zeg(`${W[w][0].split(' ').map(k => KL[k]).join('-')}: ${W[w][1]}.` + (KING.includes(w) ? ' Zeg het hardop en je hoort het moderne woord sjah.' : '')); return; }
    if (stap !== 2) return;
    if (KING.includes(w)) verder('Acht keer hetzelfde begin, soms met een staartje erachter. Dat past bij ‘koning’, ‘koning der koningen’ en ‘van koning’. De groene woorden zijn nu koningen.');
    else zeg(w === 'groot' || w === 'zoon' || w === 'ach' ? 'Dit woord staat in elke tekst één keer, op ongeveer dezelfde plek. Het hoort dus bij de vaste formule, maar ‘koning’ moet vaker voorkomen.' : w === 'dar' || w === 'darv' ? 'Dit woord opent de eerste tekst en komt in de tweede bijna gelijk terug. Onthoud het. ‘Koning’ komt vaker voor.' : 'Dit woord komt maar één keer voor. Zoek een begin dat je steeds opnieuw ziet.');
  }
  $('schrift').addEventListener('click', e => {
    const b = e.target.closest('button'), w = e.target.closest('.woord');
    if (b && b.dataset.fam) { const f = b.dataset.fam; if (f === 'dar') verder('Alles klopt. Hystaspes was geen koning, zijn zoon Darius greep de macht, en diens zoon was Xerxes. Je hebt drie namen gelezen zonder één klank te kennen.'); else zeg(FAM[f][1]); return; }
    if (b && b.dataset.kl) {
      const k = b.dataset.kl, nodig = volgende(); if (k !== nodig) { zeg(`‘${KL[k]}’ past hier niet. ${stap === 4 ? 'Zeg de naam langzaam: da-ra-ja-woe-sj.' : stap === 5 ? 'In het Grieks werd dit een X. Het lijkt op de ch van lachen.' : 'Zeg de naam langzaam: wi-i-sj-ta-s-pa. De sj en de a staan er al.'}`); return; }
      bekend[k] = KL[k]; if (!volgende()) { if (stap === 4) verder('Zeven tekens gelezen. Kijk wat er in de rest van de tekst gebeurt: overal vallen dezelfde klanken op hun plek.'); else if (stap === 5) verder('Ch-sj-j-a-r-sj-a, met een korte a ertussen Chsjajarsja, in het Grieks Xerxes. Dat is geen toeval meer. Met een verkeerde gok bij Darius had hier onzin gestaan.'); else { stap = 7; Object.assign(bekend, KL); gekozen = null; toon(); zeg('Tik een woord aan.'); } } else { toon(); zeg('Goed. Dat teken is nu overal ingevuld.'); }
      return;
    }
    if (b && b.dataset.weer) { stap = 1; bekend = {}; gekozen = null; toon(); zeg('Tik een teken aan.'); return; }
    if (w && (stap === 2 || stap === 7)) { kiesWoord(w.dataset.w); return; }
    if (b && b.dataset.t) kiesTegel(b.dataset.t);
  });
  $('schrift').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('woord')) { e.preventDefault(); kiesWoord(e.target.dataset.w); } });
  toon(); zeg('Tik een teken aan.');
})();
