/* Twee manieren van tellen naast elkaar: de oude meter met één schijf die ook terug kan draaien, en een meter met twee losse tellers.
   De dag is bedacht: overdag gaat er 10 kWh het net op, in de ochtend en avond komt er 10 kWh af. */
(function () {
  'use strict';
  const { f1, reeks } = window.Helder, { KLEUR, pad, vak, rond, strook, knip } = window.Papier;
  const $ = id => document.getElementById(id), KOOP = 0.3, VERKOOP = 0.03, BEGIN = 4210;
  // kWh per uur van het net (boven nul) of naar het net (onder nul)
  const UUR = [.2, .2, .2, .2, .2, .3, .7, .8, .2, -.7, -1.3, -1.8, -2, -1.8, -1.3, -.8, -.3, 1, 1.7, 1.6, 1.3, .8, .4, .2];
  let klok = null;

  const tellen = u => UUR.slice(0, u).reduce((t, v) => ({ af: t.af + Math.max(0, v), op: t.op + Math.max(0, -v) }), { af: 0, op: 0 });
  const cijfers = (x, y, n, kleur, maat) => { // één decimaal, het laatste vakje in kleur
    const t = n.toFixed(1).replace('.', '').padStart(5, '0');
    return knip(vak(x - 6, y - 6, 5 * 34 + 8, 52, '#33454d', 6)) + [...t].map((c, i) => vak(x + i * 34, y, 30, 40, i === 4 ? kleur : '#fff', 3) + `<text x="${x + i * 34 + 15}" y="${y + 20}" dy=".35em" text-anchor="middle" class="tel${i === 4 ? ' laatste' : ''}">${c}</text>`).join('');
  };
  const pijl = (x, y, kant, kleur) => pad(`M${x} ${y - 14}l${26 * kant} 14l${-26 * kant} 14Z`, kleur);
  const naam = (x, y, t, maat, vet) => `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${f1(maat)}px;font-weight:${vet ? 600 : 400}">${t}</text>`;

  function teken() {
    const svg = $('meter'), u = Number($('meter-uur').value), { af, op } = tellen(u), nu = u ? UUR[u - 1] : 0, netto = af - op;
    const kwh = n => n.toLocaleString('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '\u00a0kWh', euro = n => (n < -.004 ? '-' : '') + '€\u00a0' + Math.abs(n).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    $('o-meter-uur').textContent = u + ' uur';
    $('meter-tekst').textContent = u === 0 ? 'Middernacht. Beide meters staan aan het begin van de dag.'
      : u === 24 ? `De dag is om. Er ging ${kwh(op)} het net op en er kwam ${kwh(af)} af. De oude meter staat weer waar hij begon: ${euro(netto * KOOP)}. De nieuwe meter telt beide richtingen apart. Zonder salderen kost deze dag dan ${euro(af * KOOP - op * VERKOOP)}, bij 30 cent per kWh voor kopen en 3 cent voor verkopen.`
      : nu < 0 ? 'De opwek is groter dan het verbruik. De schijf van de oude meter draait terug. Op de nieuwe meter loopt alleen de teller voor verkopen.' : 'Het huis gebruikt meer dan het dak levert. De schijf van de oude meter draait vooruit. Op de nieuwe meter loopt alleen de teller voor kopen.';
    if (!svg.clientWidth) return;
    const smal = svg.clientWidth < 480, B = smal ? 440 : 720, H = smal ? 640 : 350, maat = Math.max(17, 15 * B / svg.clientWidth);
    const kast = (x, y, titel) => knip(vak(x, y, 300, 262, '#fff', 14)) + knip(vak(x + 14, y + 14, 272, 234, '#dbe7e3', 9)) + naam(x + 150, y + 290, titel, maat, true);
    const [ax, ay, bx, by] = smal ? [70, 14, 70, 334] : [36, 20, 384, 20];
    let s = vak(0, 0, B, H, '#fff6da');
    // de oude meter: telwerk en schijf
    s += kast(ax, ay, 'Oude meter: één teller') + cijfers(ax + 68, ay + 44, BEGIN + netto, KLEUR.eigen, maat);
    const hoek = -(netto * 170) % 360, cx = ax + 150, cy = ay + 164;
    s += knip(`<ellipse cx="${cx}" cy="${cy}" rx="104" ry="26" fill="#8fa6b2"/>`) + `<ellipse cx="${cx}" cy="${cy - 5}" rx="104" ry="26" fill="#cfdde3"/>` +
      reeks(8, i => { const h = (hoek + i * 45) * Math.PI / 180; return `<path d="M${f1(cx + Math.cos(h) * 40)} ${f1(cy - 5 + Math.sin(h) * 10)}L${f1(cx + Math.cos(h) * 96)} ${f1(cy - 5 + Math.sin(h) * 24)}" stroke="${i ? '#8fa6b2' : KLEUR.net}" stroke-width="${i ? 3 : 10}" stroke-linecap="round"/>`; }) + rond(cx, cy - 5, 7, KLEUR.staal);
    if (nu) s += pijl(cx + (nu < 0 ? -30 : 30), ay + 216, nu < 0 ? -1 : 1, nu < 0 ? '#f0a000' : KLEUR.net) + strook(`M${cx + (nu < 0 ? 40 : -40)} ${ay + 216}H${cx + (nu < 0 ? -26 : 26)}`, nu < 0 ? '#f0a000' : KLEUR.net, 8);
    // de nieuwe: twee tellers die nooit teruglopen
    s += kast(bx, by, 'Nieuwe meter: twee tellers');
    [['kopen', af, KLEUR.net, nu > 0, 48], ['verkopen', op, '#f0a000', nu < 0, 152]].forEach(([t, n, k, aan, y]) => { s += cijfers(bx + 68, by + y + 16, n, k, maat) + `<text x="${bx + 68}" y="${by + y}" style="font-size:${f1(maat)}px;font-weight:600">${t}</text>` + (aan ? pijl(bx + 30, by + y + 36, 1, k) : ''); });
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`);
    svg.innerHTML = s;
  }
  function speel(aan) {
    clearInterval(klok); klok = null;
    $('meter-speel').textContent = aan ? 'Stop' : 'Doorloop de dag';
    if (!aan) return;
    if ($('meter-uur').value === '24') $('meter-uur').value = 0;
    klok = setInterval(() => { $('meter-uur').value = Number($('meter-uur').value) + 1; teken(); if ($('meter-uur').value === '24') speel(false); }, 450);
  }
  $('meter-speel').addEventListener('click', () => speel(!klok));
  $('meter-uur').addEventListener('input', () => { speel(false); teken(); });
  addEventListener('resize', teken);
  teken();
})();
