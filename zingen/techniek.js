/* Voorbij de gewone stem: valse stemplooien erbij, en twee tonen tegelijk met boventoonzang. */
(function () {
  'use strict';
  const T = window.Teken, R = window.Reken, K = window.Klank, { $, C } = T;
  const HZ = 98; let s = null, fase = 0, vorige = 0, zicht = false, raf = 0; const sub = () => $('vals').value / 100, rom = () => $('rommel').value / 100;
  const st = () => ({ sub: sub() * 0.95, rommel: rom() * 0.8, steil: 0.95 - 0.15 * sub(), F: [T.mix(600, 430, sub()), T.mix(1100, 820, sub()), 2400, 3200, 4200], v: 0.22 });
  function teken() { const o = Math.max(0, Math.sin(2 * Math.PI * fase)) * 22, dr = Math.sin(Math.PI * fase) * 7 * sub(), w = rom() * 6 * Math.sin(fase * 23); $('p-rand').setAttribute('viewBox', '0 30 420 370'); $('p-rand').innerHTML = window.Keel.vanvoren({ x: [1 + o + w, 1 + o * 0.9, 1 + o - w, 1 + o * 0.9], vals: sub(), valsx: sub() > 0.25 ? Math.max(0, dr) : 0, lucht: 0.7, rommel: rom(), zak: 8 * sub() }); }
  function tekst() { const a = sub(), r = rom(); $('o-vals').textContent = a < 0.1 ? 'opzij' : a < 0.55 ? 'dichterbij' : 'trillen mee'; $('o-rommel').textContent = r < 0.1 ? 'regelmatig' : r < 0.5 ? 'rauw' : 'chaos'; $('rand-tekst').textContent = r > 0.5 ? 'De trilling is de regelmaat kwijt. Er is nauwelijks nog een toon: dit is de kant van grunten en schreeuwen in metal.' : a > 0.55 ? 'De valse stemplooien slaan nu één keer mee op elke twee slagen van de echte. Het patroon herhaalt zich half zo vaak, 49 keer per seconde. Je hoort een toon die een octaaf lager lijkt. Zo klinkt kargyraa uit Toeva en het zingen van sommige Tibetaanse monniken.' : a > 0.1 || r > 0.1 ? 'Een randje. Veel rockzangers en soulzangers zingen hier: de toon blijft, maar er zit gruis in.' : 'Gewoon zingen op 98 hertz. De valse stemplooien staan opzij en doen niets.'; }
  function lus(t) { if (!zicht) { raf = 0; return; } fase += Math.min(50, t - (vorige || t)) / 1000 * 0.9; vorige = t; teken(); raf = requestAnimationFrame(lus); } new IntersectionObserver(e => { zicht = e[0].isIntersecting; vorige = 0; if (zicht && !raf && !T.stil) raf = requestAnimationFrame(lus); }).observe($('p-rand'));
  ['vals', 'rommel'].forEach(i => $(i).addEventListener('input', () => { zetVoor(-1); tekst(); teken(); s?.zet(st()); }));
  const VOOR = [['Gewoon', 0, 0], ['Gruis', 30, 22], ['Kargyraa', 100, 4], ['Grunt', 90, 85]], zetVoor = T.keuze($('rand-voor'), VOOR.map(v => v[0]), i => { $('vals').value = VOOR[i][1]; $('rommel').value = VOOR[i][2]; tekst(); teken(); if (s) s.zet(st()); else $('hoor-rand').click(); }, 0);
  K.knop($('hoor-rand'), () => ({ zet(nul, bus) { s = K.stem(bus, { t: nul, hz: HZ, ...st() }); }, weg() { s?.stop(); s = null; } })); T.opnieuw(() => { tekst(); teken(); });

  // --- boventoonzang: een lage bromtoon van 150 hertz, waar de samengevoegde resonanties 2 en 3 een boventoon uit tillen ---
  const BR = 150, TOON = [6, 8, 9, 10, 12]; let n = 0, z = null, speelt = -1;
  const Fo = k => k ? [380, k * BR - 14, k * BR + 14, 3400, 4500] : K.vorm('oe'), Bo = k => k ? [90, 28, 28, 200, 220] : K.B;
  function boven() { T.spectrum($('p-boven'), { hz: BR, steil: 0.8, F: Fo(n), B: Bo(n), h: 230, max: 3000, laag: -46, hoog: 40, kleur: k => k === n ? '#0b6470' : k === 1 ? C.echt : '#ec9a90', over: (X, Y) => n ? T.zeg(`fluittoon, ${T.getal(n * BR)} hertz`, R.klem(X(n * BR), 90, X(3000) - 90), 14, { anker: 'middle', vet: 1 }) : '' }); [...$('boven-toon').children].forEach((k, i) => k.setAttribute('aria-pressed', [0, ...TOON][i] === n)); }
  const zetN = k => { n = k; boven(); z?.zet({ F: Fo(k), B: Bo(k) }); $('boven-tekst').textContent = k ? `Je hoort nu twee tonen: de brom op 150 hertz en daarboven een fluit op ${T.getal(k * BR)}. Die fluit is de ${k}e boventoon. Hij zat al in de brom, en is alleen harder gezet.` : 'De bromtoon met een gewone oe. Alle boventonen zijn er al, maar geen ervan valt op.'; };
  $('boven-toon').innerHTML = [0, ...TOON].map(k => `<button type="button" data-n="${k}">${k ? k + '×' : 'alleen brom'}</button>`).join('');
  $('boven-toon').addEventListener('click', e => { const k = e.target.closest('[data-n]'); if (!k) return; zetN(+k.dataset.n); if (!z) $('hoor-boven').click(); });
  const stem = (nul, bus) => K.stem(bus, { t: nul, hz: BR, steil: 0.8, F: Fo(n), B: Bo(n), v: 0.035, adem: 0.003, schud: 3 });
  K.knop($('hoor-boven'), () => ({ zet(nul, bus) { z = stem(nul, bus); }, weg() { z?.stop(); z = null; } }));
  const WIJS = [[8, 1], [9, 1], [10, 2], [12, 1], [10, 1], [9, 2], [8, 1], [9, 1], [10, 1], [9, 1], [8, 2], [6, 2], [8, 1], [10, 1], [12, 3], [10, 1], [9, 1], [8, 3]], TEL = 0.3; let b = 0; const wis = WIJS.map(([k, d]) => { const q = [b, k]; b += d * TEL; return q; });
  K.knop($('hoor-wijs'), () => ({ duur: b + 1, zet(nul, bus) { n = 8; z = stem(nul, bus); }, bij(t) { const i = wis.filter(([q]) => q <= t).length - 1; if (i >= 0 && i !== speelt) { speelt = i; zetN(wis[i][1]); } }, weg() { z?.stop(); z = null; speelt = -1; } })); T.opnieuw(boven); zetN(0);
})();
