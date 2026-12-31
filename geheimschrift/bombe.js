/* Een geraden zin langs het geheimschrift schuiven, en dan echt alle 1.054.560 rolstanden langs. */
(function () {
  'use strict';
  const { $, L, nl, schuif, strook, loop } = T;
  const M = C.naar('AAN ALLE POSTEN WEERBERICHT VOOR DE NOORDZEE WIND UIT HET WESTEN KRACHT ZES ZICHT GOED KONVOOI VERTREKT OM NEGEN UUR'), GOK = C.naar('WEERBERICHT VOOR DE NOORDZEE');
  const G = C.enigma(M, { orde: [3, 0, 2], stand: C.naar('AIR'), stekker: C.stekkers('AV BS CG DL FU HZ IN KM OW RX') });
  const ORDES = []; for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) if (a !== b && b !== c && a !== c) ORDES.push([a, b, c]);
  const botst = p => GOK.reduce((n, c, i) => n + (G[p + i] === c), 0), ROM = ['I', 'II', 'III', 'IV', 'V'], gezien = new Set([0]); let stop = null, bezig = false;
  strook('bo-geheim', C.van(G), 'geheim klein');
  const s = schuif('gokplek', v => 'vanaf letter ' + (v + 1), () => { gezien.add(s.v); afbreken(); toon(); });
  function afbreken() { if (stop) stop(); stop = null; bezig = false; $('bombe').textContent = 'Laat de bombe draaien'; $('bombe-uit').hidden = true; }
  function toon() {
    const p = s.v, n = botst(p);
    $('gokpaar').innerHTML = GOK.map((c, i) => `<span class="paar${G[p + i] === c ? ' fout' : ''}"><b>${L(G[p + i])}</b><i class="vol">${L(c)}</i></span>`).join('');
    $('gokpaar').setAttribute('aria-label', n ? `${n} letters botsen` : 'geen letter botst');
    $('gok-tekst').textContent = n ? `Kan niet: ${n === 1 ? 'één letter zou' : n + ' letters zouden'} zichzelf zijn geworden, en dat doet een Enigma nooit.` : 'Hier botst niets. Deze plek zou kunnen kloppen.';
    $('bombe').disabled = !!n;
    if (gezien.size > 20) { const o = Array.from({ length: 21 }, (_, i) => i).filter(i => !botst(i)).length; $('gok-tekst').textContent += ` Van de 21 plekken blijven er ${o} over.`; }
  }
  $('bombe').addEventListener('click', () => {
    if (bezig) { afbreken(); return; }
    bezig = true; $('bombe').textContent = 'Stop'; const t0 = performance.now(), u = $('bombe-uit'); u.hidden = false; let n = 0;
    $('bo-gelezen').hidden = true;
    const gen = C.bombe(G, GOK, s.v, ORDES), telt = (function* () { for (const r of gen) { n++; yield r; } })();
    const meld = r => { $('bombe-tekst').textContent = `Rolvolgorde ${r.orde.map(i => ROM[i]).join(' ')}: ${nl(n * 17576)} van de ${nl(1054560)} standen bekeken.`; };
    stop = loop(telt, meld, r => {
      bezig = false; stop = null; $('bombe').textContent = 'Laat de bombe draaien'; const sec = nl((performance.now() - t0) / 1000, 1), b = r.raak.sort((x, y) => y.score - x.score)[0];
      if (b && b.score > 18) { const paren = []; b.stekker.forEach((v, i) => { if (v > i) paren.push(L(i) + L(v)); }); $('bombe-tekst').textContent = `Gevonden in ${sec} seconden: rollen ${b.orde.map(i => ROM[i]).join(' ')}, stand ${C.van(b.stand)}, stekkers ${paren.join(' ')}.`; $('bo-gelezen').hidden = false; strook('bo-gelezen', C.van(b.tekst), 'goed klein'); }
      else $('bombe-tekst').textContent = `Alle ${nl(1054560)} standen bekeken in ${sec} seconden. ` + (r.raak.length ? `Er ${r.raak.length === 1 ? 'bleef 1 stand' : `bleven ${r.raak.length} standen`} over, maar die ${r.raak.length === 1 ? 'levert' : 'leveren'} wartaal op.` : 'Geen enkele stand past.') + ' De geraden zin staat dus op de verkeerde plek. Probeer een andere plek waar niets botst.';
    });
  });
  toon();
})();
