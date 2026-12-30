/* Wat de lezer over zichzelf heeft gemeten, bij elkaar. */
(function () {
  'use strict';
  const { $, getal } = window.Teken;
  const R = [
    ['tel', 'De witte letters', '#begin', v => `${v[1] === 0 ? 'Precies goed geteld' : `${v[1]} ernaast`}, en het kruis ${v[0] ? 'gezien' : 'gemist'}.`],
    ['zoek', 'Zoeken', '#zoeken', v => `Per extra vorm ${getal(v.h[0])} ms op kleur, ${getal(v.h[1])} ms op de combinatie.`],
    ['pijl', 'De pijl', '#richten', v => `${v[0]} ms als de pijl klopte, ${v[1]} ms als hij niet klopte.`],
    ['feest', 'De tweede tekst', '#feest', v => `${v[0]} van de 4 woorden herkend, ${v[1]} onterecht gekozen.`],
    ['wissel', 'Om en om', '#tegelijk', v => `Wisselen kostte ${getal(v[1] - v[0])} ms per cijfer.`],
    ['dwaal', 'Niet bij de 3', '#dwalen', v => `${v.mis} van de 8 keer toch gedrukt.`],
    ['gesprek', 'Het gesprek', '#geven', v => `${v[0]} van de 4 keer bleef de aandacht bij haar.`]
  ];
  const toon = () => { $('uitslag').innerHTML = R.map(([k, n, a, f]) => { const v = window.Bewaar.get(k); return `<li><b><a href="${a}">${n}</a></b><span${v === undefined ? ' class="leeg"' : ''}>${v === undefined ? 'Nog niet gedaan' : f(v)}</span></li>`; }).join(''); };
  addEventListener('gemeten', toon); toon(); $('wis').addEventListener('click', () => { window.Bewaar.wis(); dispatchEvent(new Event('resize')); });
})();
