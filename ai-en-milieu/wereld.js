/* Alle AI samen op schaal, het gat in de rekening, de verdeling per persoon en de grafiek van het CBS. */
(function () {
  'use strict';
  const { $, vak, pad, woord, maat, bij, schuiven, keuzes, knopTik, f1 } = window.Teken, C = window.Cijfers, K = C.KLEUR, W = C.WERELD;
  let gekozen = 'ai';
  const jaar = () => Number($('jaartal').value);
  // vaste groei per jaar tussen de twee cijfers van het IEA, met gelijkblijvende CO2 per kWh
  const twh = ([a, b]) => a * (b / a) ** ((jaar() - 2025) / 5), mt = v => twh(v) * C.STROOM.datacenter;
  const DEEL = [
    { id: 'vee', naam: 'Runderen', kleur: K.eten, mt: () => W.vee, tekst: () => 'Runderen, voor vlees en melk, geven ongeveer 3,8 miljard ton per jaar. Dat komt vooral door methaan, het verbouwen van voer en ontbossing. Dit cijfer gaat over 2015.' },
    { id: 'vliegen', naam: 'Vliegen', kleur: K.vlucht, mt: () => W.vliegen, tekst: () => 'De luchtvaart stootte in 2024 ongeveer 953 miljoen ton CO₂ uit. Condensstrepen en stikstofoxiden hoog in de lucht verwarmen extra. Die zitten hier niet in.' },
    { id: 'dc', naam: 'Alle datacenters', kleur: '#9aa4ff', mt: () => mt(W.dc), tekst: () => `Alle datacenters samen, dus ook voor websites, video en opslag: ${jaar() === 2025 ? '' : 'naar verwachting '}${C.nl(twh(W.dc), 0)} terawattuur in ${jaar()}.` },
    { id: 'nederland', naam: 'Heel Nederland', kleur: K.land, mt: () => W.nederland, tekst: () => 'Alles wat er in 2025 op Nederlandse bodem werd uitgestoten: industrie, verkeer, stroom, landbouw en gebouwen.' },
    { id: 'ai', naam: 'AI', kleur: K.ai, mt: () => mt(W.ai), tekst: () => `De datacenters die vooral voor AI draaien: ${jaar() === 2025 ? 'naar schatting' : 'naar verwachting'} ${C.nl(twh(W.ai), 0)} terawattuur in ${jaar()}.` }];
  function teken() {
    $('o-jaartal').textContent = jaar();
    const svg = $('wereldplaat'), b = maat(svg, w => Math.min(w - 32, 560) + 32); if (!b) return;
    const L = Math.min(b - 32, 560), x0 = b > 900 ? 16 : (b - L) / 2, y0 = 16, zij = m => L * Math.sqrt(m / W.totaal), z = Object.fromEntries(DEEL.map(d => [d.id, zij(d.mt())]));
    // plaats binnen het grote vierkant, van onderen af
    const bo = y0 + L - 14, x = { vee: x0 + 14 }; x.vliegen = x.vee + z.vee + 14; x.dc = x.vliegen + z.vliegen + 14; x.nederland = x.dc + z.dc + 14; x.ai = x.nederland + z.nederland + 14;
    let s = vak(x0, y0, L, L, K.rest, 3) + woord(x0 + 16, y0 + 32, 'Alle uitstoot van de wereld', 16, 'class="vet"') + woord(x0 + 16, y0 + 54, '58,4 miljard ton per jaar', 15);
    for (const d of DEEL) { const a = z[d.id], aan = d.id === gekozen;
      s += `<g data-kies="${d.id}" role="button" tabindex="0" aria-pressed="${aan}" aria-label="${d.naam}" style="cursor:pointer">` + (aan ? vak(x[d.id] - 5, bo - a - 5, a + 10, a + 10, '#ffe066', 0) : '') + vak(x[d.id], bo - a, a, a, d.kleur, a > 14 ? 2 : 0) + vak(x[d.id] - 6, bo - Math.max(a, 34), Math.max(a, 26) + 10, Math.max(a, 34) + 8, 'transparent', 0) + '</g>'; }
    const g = DEEL.find(d => d.id === gekozen), gx = x[g.id] + z[g.id] / 2, ty = bo - z.vee - 46, ankx = Math.min(Math.max(gx, x0 + 70), x0 + L - 70);
    s += pad(`M${f1(ankx)} ${f1(ty + 10)}L${f1(gx)} ${f1(bo - z[g.id] - 6)}`, 'none', 2) + woord(ankx, ty, g.naam, 16, 'class="vet" text-anchor="middle"');
    for (const id of ['vee', 'vliegen']) if (id !== gekozen && b > 500) s += woord(x[id], bo - z[id] - 10, DEEL.find(d => d.id === id).naam, 15);
    if (b > 900) { // vergroting van de hoek ernaast
      const vx = x0 + L + 60, vb = b - vx - 16, hoek = z.dc + z.nederland + z.ai + 28, v = Math.min((vb - 40) / hoek, 420 / Math.max(z.dc, z.nederland)); let px = vx + 20; const grond = y0 + L - 60;
      s += vak(vx, y0, vb, L, '#fff', 2.4, 10) + woord(vx + 20, y0 + 32, `De drie kleinste, ${C.nl(v * v, 0)} keer vergroot`, 16, 'class="vet"');
      for (const id of ['dc', 'nederland', 'ai']) { const d = DEEL.find(q => q.id === id), a = z[id] * v; s += `<g data-kies="${id}" style="cursor:pointer">` + vak(px, grond - a, a, a, d.kleur, id === gekozen ? 5 : 2.4) + woord(px, grond + 22, d.naam, 15, 'class="vet"') + woord(px, grond + 42, C.nl(d.mt(), 0) + ' miljoen ton', 14.5) + '</g>'; px += Math.max(a, id === 'ai' ? 0 : 130) + 14 * Math.min(v, 1.6); }
    }
    svg.innerHTML = s;
    const p = g.mt() / W.totaal * 100;
    $('wereld-tekst').innerHTML = `<b>${g.naam}: ${g.mt() >= 1000 ? C.nl(g.mt() / 1000, 1) + ' miljard' : C.nl(g.mt(), 0) + ' miljoen'} ton, ongeveer ${C.nl(p, p < 1 ? 2 : 1)} procent.</b> ${g.tekst()}${jaar() > 2025 && ['ai', 'dc'].includes(g.id) ? ' De uitstoot per kilowattuur is hier gelijk gehouden. Wordt de stroom schoner, dan valt ze lager uit. Alleen de vierkanten van AI en van alle datacenters groeien mee met de schuif, de andere blijven gelijk.' : ''}`;
  }
  const kies = id => { gekozen = id; zet(id); teken(); }, zet = keuzes($('wereld-knoppen'), DEEL, gekozen, id => kies(id));
  knopTik($('wereldplaat'), kies); $('jaartal').addEventListener('input', teken); bij(teken);

  /* het gat */
  const lees = schuiven($('s-gat'), [
    { id: 'g-aantal', sleutel: 'mld', naam: 'Berichten per dag', min: 0, max: 50, stap: 0.5, begin: 2.5, toon: w => C.nl(w, 1) + ' miljard' },
    { id: 'g-wh', sleutel: 'wh', naam: 'Gemiddeld per bericht', min: 0.3, max: 5, stap: 0.02, begin: 0.34, toon: w => C.nl(w, 2) + ' Wh' },
    { id: 'g-train', sleutel: 'train', naam: 'Grote trainingen, zoals Grok 4', min: 0, max: 60, stap: 1, begin: 1, toon: w => C.nl(w, 0) }], () => tekenGat());
  function tekenGat() {
    const { mld, wh, train } = lees(), chat = mld * 365 * wh / 1000, leer = train * 0.31, vol = Math.min(155, chat + leer), svg = $('gatplaat'), b = svg.clientWidth;
    if (b) {
      const kol = b < 700 ? 16 : 31, hok = Math.min((b - 32) / kol, 34), x0 = (b - kol * hok) / 2; let s = '';
      for (let i = 0; i < 155; i++) {
        const x = x0 + (i % kol) * hok, y = 16 + Math.floor(i / kol) * hok, z = hok - 4, a = Math.min(1, Math.max(0, chat - i)), t = Math.min(1, Math.max(0, chat + leer - i));
        s += vak(x, y, z, z, '#fff', 0) + (t > a ? vak(x, y, z * t, z, K.auto, 0) : '') + (a > 0 ? vak(x, y, z * a, z, K.ai, 0) : '') + vak(x, y, z, z, 'none', 1.4);
      }
      const y = 16 + Math.ceil(155 / kol) * hok + 12; s += vak(16, y, 15, 15, K.ai, 1.4) + woord(38, y + 13, 'berichten') + vak(130, y, 15, 15, K.auto, 1.4) + woord(152, y + 13, 'training') + vak(230, y, 15, 15, '#fff', 1.4) + woord(252, y + 13, 'onbekend');
      svg.setAttribute('viewBox', `0 0 ${b} ${f1(y + 28)}`); svg.innerHTML = s;
    }
    const p = (chat + leer) / 155 * 100;
    $('gat-tekst').innerHTML = `Berichten: <b>${C.nl(chat, 1)} terawattuur</b>. Training: <b>${C.nl(leer, 1)} terawattuur</b>. ` + `Samen verklaart dat ${C.nl(p, 1)} procent. Van de overige ${C.nl(155 - vol, 0)} terawattuur weten we niet precies waar die heen gaat.`;
  }
  bij(tekenGat);

  const DEELDOOR = { wereld: ['iedereen op aarde', C.MENSEN], gebruik: ['alle wekelijkse gebruikers van ChatGPT', C.GEBRUIKERS] };
  function verdeel(id) {
    const [naam, n] = DEELDOOR[id], kwh = 155e9 / n, kg = kwh * C.STROOM.datacenter;
    $('verdeel-tekst').innerHTML = `Verdeeld over ${naam} (${C.nl(n / 1e9, 1)} miljard mensen) is het ${C.nl(kwh, 0)} kWh en <b>${C.nl(kg)} kilo CO₂ per persoon per jaar</b>. Dat is ${C.nl(kg / C.VOETAFDRUK * 100, 1)} procent van een Nederlandse voetafdruk, en evenveel als ${C.nl(kg / 0.196, 0)} kilometer rijden.` + (id === 'gebruik' ? ' Deze uitkomst is waarschijnlijk te hoog, want ook AI van bedrijven en andere diensten telt hier mee voor deze groep.' : ' Voor Nederlanders is deze uitkomst waarschijnlijk te laag, want wij gebruiken meer AI dan gemiddeld in de wereld.');
  }
  keuzes($('verdeel'), [{ id: 'wereld', naam: 'Over iedereen op aarde' }, { id: 'gebruik', naam: 'Over de gebruikers van ChatGPT' }], 'wereld', verdeel); verdeel('wereld');

  bij(function cbs() {
    const svg = $('cbs'), b = maat(svg, 230); if (!b) return; const br = b / C.CBS.length;
    svg.innerHTML = `<style>#cbs text{fill:var(--inkt)}</style>` + C.CBS.map(([j, p], i) => { const h = p * 30; return vak(i * br + 3, 195 - h, br - 6, h, i === 8 ? '#9aa4ff' : '#c8cdff', 2, 0, 'var(--inkt)') + woord(i * br + br / 2, 187 - h, p.toFixed(1).replace('.', ','), 14.5, 'text-anchor="middle" class="vet"') + woord(i * br + br / 2, 215, '’' + String(j).slice(2), 14.5, 'text-anchor="middle"'); }).join('');
  });
})();
