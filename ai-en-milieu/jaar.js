/* Jouw jaar: AI naast auto, vliegen, rundvlees en douchen. Daaronder de zes veranderingen op schaal. */
(function () {
  'use strict';
  const { $, vak, woord, maat, bij, schuiven, keuzes, knopTik, f1 } = window.Teken, C = window.Cijfers, K = C.KLEUR;
  let stroom = 'datacenter';
  const nl0 = w => C.nl(w, 0);
  const AI = [
    { id: 'j-kort', sleutel: 'kort', naam: 'Korte vragen per dag', min: 0, max: 100, stap: 1, begin: 10, toon: nl0 },
    { id: 'j-denk', sleutel: 'denk', naam: 'Vragen met nadenken per dag', min: 0, max: 50, stap: 1, begin: 2, toon: nl0 },
    { id: 'j-beeld', sleutel: 'beeld', naam: 'Afbeeldingen per week', min: 0, max: 50, stap: 1, begin: 2, toon: nl0 },
    { id: 'j-video', sleutel: 'video', naam: 'Korte video’s per week', min: 0, max: 30, stap: 1, begin: 0, toon: nl0 },
    { id: 'j-agent', sleutel: 'agent', naam: 'Opdrachten aan een agent per werkdag', min: 0, max: 40, stap: 1, begin: 0, toon: nl0 }];
  const LEVEN = [
    { id: 'j-km', sleutel: 'km', naam: 'Kilometers met een benzineauto', min: 0, max: 30000, stap: 500, begin: 8000, toon: nl0 },
    { id: 'j-vlucht', sleutel: 'vlucht', naam: 'Retourvluchten zoals Barcelona', min: 0, max: 8, stap: 1, begin: 1, toon: nl0 },
    { id: 'j-vlees', sleutel: 'vlees', naam: 'Keer rundvlees per week, 100 gram', min: 0, max: 7, stap: 1, begin: 1, toon: nl0 },
    { id: 'j-douche', sleutel: 'douche', naam: 'Minuten warm douchen per dag', min: 0, max: 20, stap: 0.2, begin: 7.4, toon: w => C.nl(w, 1) }];
  const PROFIEL = { nu: { kort: 10, denk: 2, beeld: 2 }, soms: { kort: 1 }, veel: { kort: 40, denk: 15, beeld: 10, video: 2, agent: 1 }, code: { kort: 10, denk: 5, agent: 15 } };

  let leesAI, leesLeven;
  leesAI = schuiven($('s-ai'), AI, () => { zetProfiel(''); teken(); });
  leesLeven = schuiven($('s-leven'), LEVEN, () => teken());
  const zetProfiel = keuzes($('profielen'), [{ id: 'soms', naam: 'Af en toe' }, { id: 'nu', naam: 'Elke dag' }, { id: 'veel', naam: 'Heel veel' }, { id: 'code', naam: 'Programmeren met agents' }], 'nu', id => { AI.forEach(s => { $(s.id).value = PROFIEL[id][s.sleutel] || 0; }); teken(); });
  keuzes($('stroom'), [{ id: 'datacenter', naam: 'Wereldgemiddelde' }, { id: 'nl', naam: 'Nederland' }, { id: 'google', naam: 'Groen ingekocht' }], stroom, id => { stroom = id; teken(); });

  const NAAM = { ai: 'AI', auto: 'Auto', vlucht: 'Vliegen', eten: 'Rundvlees', huis: 'Douchen' };
  function teken() {
    const ai = C.aiJaar(leesAI(), stroom), rest = C.levenJaar(leesLeven()), alles = { ai: ai.kg, ...rest }, som = Object.values(alles).reduce((a, b) => a + b, 0), zonder = som - ai.kg;
    const volgorde = Object.entries(alles).sort((a, b) => b[1] - a[1]);
    $('balken').innerHTML = volgorde.map(([k, kg]) => `<li><span><i style="background:${K[k]}"></i>${NAAM[k]}</span><b>${kg ? C.gewicht(kg) : '0 kilo'}</b></li>`).join('');
    // de hokjes: AI vooraan, de rest op volgorde. Een deel van een hokje is een smaller hokje.
    const svg = $('jaarplaat'), b = svg.clientWidth;
    if (b) {
      const hok = som > 6000 ? 12 : som > 3000 ? 15 : 19, kol = Math.floor((b - 32) / hok); let y = 14, s = '';
      for (const [k, kg] of [['ai', ai.kg], ...volgorde.filter(v => v[0] !== 'ai' && v[1] > 0)]) {
        s += woord(16, y + 14, `${NAAM[k]}`, 15, 'class="vet"'); y += 22;
        const m = kg / 10, vol = Math.floor(m);
        for (let i = 0; i <= vol; i++) { const deel = i < vol ? 1 : m - vol; if (deel > 0.002) s += vak(16 + (i % kol) * hok, y + Math.floor(i / kol) * hok, (hok - 2.5) * deel, hok - 2.5, K[k], 0) + (deel < 1 ? vak(16 + (i % kol) * hok, y + Math.floor(i / kol) * hok, hok - 2.5, hok - 2.5, 'none', 1.2) : ''); }
        y += Math.ceil(Math.max(m, 0.1) / kol) * hok + 10;
      }
      svg.setAttribute('viewBox', `0 0 ${b} ${f1(y + 6)}`); svg.innerHTML = s;
    }
    const pct = ai.kg / C.VOETAFDRUK * 100, km = ai.kg / 0.196;
    $('jaar-tekst').innerHTML = ai.kg === 0 ? 'Je hebt nu geen AI-gebruik ingevuld. Verschuif een schuif bij AI om de uitstoot daarvan te zien.' :
      `Jouw AI kost ${C.nl(ai.kwh)} kWh per jaar en geeft <b>${C.gewicht(ai.kg)} CO₂</b>. Dat is evenveel als ${C.nl(km, km < 10 ? 1 : 0)} kilometer rijden, en ${C.nl(pct, pct < 0.1 ? 3 : 2)} procent van een gemiddelde Nederlandse voetafdruk.` + (zonder > 0 ? (ai.kg > zonder ? ' Het is meer dan autorijden, vliegen, rundvlees en douchen samen.' : ` Autorijden, vliegen, rundvlees en douchen geven samen ${C.grof(zonder / ai.kg)} keer zoveel.`) : '');
  }
  bij(teken);

  /* zes veranderingen */
  const STAP = [
    { id: 'chat', naam: 'Tien korte vragen minder', bij: 'per dag', kg: C.aiJaar({ kort: 10 }).kg, k: 'ai', tekst: 'Tien korte vragen per dag minder' },
    { id: 'agent', naam: 'Vijf agents minder', bij: 'per werkdag', kg: C.aiJaar({ agent: 5 }).kg, k: 'ai', tekst: 'Vijf opdrachten aan een agent minder per werkdag' },
    { id: 'douche', naam: '5 minuten douchen', bij: 'in plaats van 7,4', kg: 2.4 * 365 * 0.4 / 7.4, k: 'huis', tekst: 'Vijf minuten douchen in plaats van 7,4' },
    { id: 'vlees', naam: 'Eén keer minder rundvlees', bij: 'per week', kg: 52 * 2.6, k: 'eten', tekst: 'Eén keer per week 100 gram rundvlees minder' },
    { id: 'auto', naam: '50 km minder rijden', bij: 'per week', kg: 52 * 50 * 0.196, k: 'auto', tekst: 'Vijftig kilometer per week minder rijden met een benzineauto' },
    { id: 'vlucht', naam: 'Eén retour minder', bij: 'per jaar', kg: 427, k: 'vlucht', tekst: 'Eén retour Barcelona per jaar minder' }];
  let stap = 'chat';
  function tekenStap() {
    const svg = $('keuzeplaat'), b = svg.clientWidth; if (!b) return;
    const kol = b < 700 ? 2 : 6, br = (b - 24) / kol, z = Math.min(br - 24, 160), hoog = z + 74; let s = '';
    STAP.forEach((t, i) => { const x = 12 + (i % kol) * br, y = 12 + Math.floor(i / kol) * hoog, a = z * Math.sqrt(t.kg / STAP[4].kg), aan = t.id === stap;
      s += `<g data-kies="${t.id}" role="button" tabindex="0" aria-pressed="${aan}" aria-label="${t.tekst}: ${C.gewicht(t.kg)}" style="cursor:pointer">` + vak(x + 2, y, br - 4, hoog - 8, aan ? '#ffe066' : 'transparent', 0, 8) + vak(x + 12, y + 8 + z - a, a, a, K[t.k], a > 14 ? 2.4 : 0) + woord(x + 12, y + z + 30, KORT[t.id], 15, 'class="vet"') + woord(x + 12, y + z + 50, C.gewicht(t.kg), 15) + '</g>'; });
    svg.setAttribute('viewBox', `0 0 ${b} ${f1(12 + Math.ceil(6 / kol) * hoog)}`); svg.innerHTML = s;
  }
  const KORT = { chat: 'Minder vragen', agent: 'Minder agents', douche: 'Kort douchen', vlees: 'Minder rund', auto: 'Minder rijden', vlucht: 'Minder vliegen' };
  function kiesStap(id) { stap = id; const t = STAP.find(x => x.id === id); $('keuze-tekst').innerHTML = `<b>${t.tekst}</b> scheelt ongeveer ${C.gewicht(t.kg)} CO₂ per jaar.` + (id === 'chat' ? ' Dat is het kleine blauwe stipje.' : ` Dat is ${C.grof(t.kg / STAP[0].kg)} keer zoveel als tien korte vragen per dag minder.`); tekenStap(); }
  knopTik($('keuzeplaat'), kiesStap); kiesStap('chat'); bij(tekenStap);
})();
