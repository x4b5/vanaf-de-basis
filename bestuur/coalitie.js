/* Zelf een coalitie vormen, en in de verdieping: wie heeft hoeveel macht. */
(function () {
  'use strict';
  const { $, nl, zaal, biljet, op, altijd, breed, zet, t, INKT, ROOD, LIJN, VEL } = Teken, tk = op('tk'), ek = op('ek');
  const aan = new Set(), regels = Data.FRACTIES.filter(f => f.tk).map(f => ({ ...f, bij: `${f.tk} | ${f.ek}` }));
  const lijst = namen => namen.length < 2 ? namen.join('') : namen.slice(0, -1).join(', ') + ' en ' + namen.at(-1);
  function tekst(a, b) {
    const mee = Data.FRACTIES.filter(f => aan.has(f.id)), n = mee.length, dik = mee.filter(f => a - f.tk >= 76);
    if (!n) return 'Klik op een fractie of op een zetel. Bij elke naam staan eerst de zetels in de Tweede Kamer, dan die in de Eerste.';
    if (n === 3 && mee.every(f => f.kabinet)) return 'Dit is het kabinet dat er zit: 66 van de 150 zetels in de Tweede Kamer en 22 van de 75 in de Eerste. Het moet dus voor elke wet elders steun halen.';
    if (a < 76) return `Nog ${76 - a} ${76 - a === 1 ? 'zetel' : 'zetels'} te gaan in de Tweede Kamer. Je kunt ook stoppen en regeren zonder meerderheid, zoals nu gebeurt.`;
    if (b < 38) return `Je hebt een meerderheid in de Tweede Kamer, en komt in de Eerste Kamer ${38 - b} ${38 - b === 1 ? 'zetel' : 'zetels'} tekort. Een wet kan daar dus nog stranden.`;
    if (a >= 100 && b >= 50) return `Tweederde in beide Kamers. Met deze ${n} fracties kun je zelfs de Grondwet wijzigen, als ze het over de tekst eens worden.`;
    return `Een meerderheid in beide Kamers, met ${n} fracties aan tafel. ` + (dik.length ? `${lijst(dik.map(f => f.naam))} ${dik.length > 1 ? 'kunnen elk' : 'kan'} gemist worden in de Tweede Kamer.` : 'Geen enkele partij kan worden gemist: stapt er één uit, dan is de meerderheid in de Tweede Kamer weg.');
  }
  function alles() {
    const a = zaal($('zaal-tk'), tk, aan, 76), b = zaal($('zaal-ek'), ek, aan, 38);
    biljet($('biljet'), regels, aan, wissel); $('coalitie-tekst').textContent = tekst(a, b);
  }
  const wissel = id => { const f = Data.FRACTIES.find(x => x.id === id); if (!f.tk) return; const v = document.activeElement?.closest('#biljet') && id; aan.has(id) ? aan.delete(id) : aan.add(id); alles(); if (v) $('biljet').querySelector(`[data-fractie="${id}"]`).focus(); };
  ['zaal-tk', 'zaal-ek'].forEach(z => $(z).addEventListener('click', e => { const g = e.target.closest('[data-fractie]'); if (g) wissel(g.dataset.fractie); }));
  $('nu').addEventListener('click', () => { aan.clear(); Data.FRACTIES.forEach(f => f.kabinet && aan.add(f.id)); alles(); });
  $('leeg').addEventListener('click', () => { aan.clear(); alles(); });
  altijd(alles);

  // machtsindex: aandeel in de zetels naast aandeel in de beslissende stemmen
  const m = Reken.macht(tk.map(f => f.n), 76);
  $('m-win').textContent = nl(m.win); $('m-alles').textContent = nl(m.alles); $('m-krap').textContent = nl(m.krap);
  altijd(() => {
    const el = $('machtplaat'), w = breed(el), l = 112, rij = 30, max = 20, sch = (w - l - 58) / max; let s = `<rect width="${w}" height="${tk.length * rij + 44}" rx="12" fill="${VEL}"/>`;
    tk.forEach((f, i) => { const y = 14 + i * rij, z = f.n / 1.5, p = 100 * m.aandeel[i]; s += t(l - 8, y + 16, f.kort || f.naam, { a: 'end', m: 14 }) + `<rect x="${l}" y="${y + 2}" width="${z * sch}" height="9" fill="#fff" stroke="${LIJN}"/><rect x="${l}" y="${y + 12}" width="${p * sch}" height="10" fill="${ROOD}"/>` + t(l + Math.max(z, p) * sch + 6, y + 17, nl(p, 1) + '%', { a: 'start', m: 14, v: 1 }); });
    zet(el, w, tk.length * rij + 44, s + t(l, tk.length * rij + 32, w < 420 ? 'wit: zetels, rood: macht (in %)' : 'wit: deel van de zetels, rood: deel van de macht', { a: 'start', m: 14 }));
  });
})();
