/* Drie metingen: de wisselende reactietijd (nagebootst), de weegschaal van nu en later (nagebootst) en de twee groepen (echte effectgroottes). */
(function () {
  'use strict';
  const { K, $, f1, nl, tekst, tafereel, arm, recht, honderd, SOORTEN, doek, keuze, schuif, opnieuw } = T, { reactietijden, gem, nuWaard, paren, bult, GEMETEN } = Model;

  /* 1. reactietijden */
  {
    const svg = $('p-reactie'), staart = schuif('staart', v => v <= 60 ? 'evenveel als zonder ADHD' : v < 150 ? 'iets meer' : v < 230 ? 'meer' : 'veel meer', () => teken()), kwart = l => { const s = [...l].sort((a, b) => a - b); return [gem(s.slice(0, 10)), gem(s.slice(-10))]; };
    function teken() {
      const n = 40, groepen = [['Zonder ADHD', K.blauw, reactietijden(n, 60, 11)], ['Met ADHD', K.oranje, reactietijden(n, staart.v, 11)]], rij = 272, B = doek(svg, rij * 2 + 6), s = 0.118, x0 = B < 480 ? 44 : 60, b = B - x0 - 14, d = b / n, t = tafereel({ dx: 5, dy: 8 }); let los = '';
      groepen.forEach(([naam, kleur, l], g) => {
        const y0 = g * rij + 34; los += tekst(x0, y0 - 12, naam, { aan: 'start', vet: 600 });
        [500, 1000].forEach(ms => { los += `<path d="${recht(x0, y0 + ms * s, x0 + b, y0 + ms * s)}" stroke="#a9a294" stroke-width="1.2" stroke-dasharray="3 5"/>` + tekst(x0 - 8, y0 + ms * s + 5, ms === 500 ? '½ s' : '1 s', { aan: 'end', maat: 15 }); });
        t.draad(recht(x0, y0, x0 + b, y0), 3);
        l.forEach((ms, i) => { const y = y0 + Math.min(2000, ms) * s, r = Math.min(8.5, d * 0.62); t.draad(recht(x0 + (i + 0.5) * d, y0, x0 + (i + 0.5) * d, y - r), 1.2).plaat({ x: x0 + (i + 0.5) * d, y, r, kleur, vorm: SOORTEN[i % 4] }); });
      });
      svg.innerHTML = los + t.uit(); const [a, c] = kwart(groepen[0][2]), [e, h] = kwart(groepen[1][2]), r = v => nl(Math.round(v / 10) * 10);
      $('reactie-tekst').textContent = staart.v <= 60 ? `Nu zijn de twee rijen gelijk: de tien snelste keren duren gemiddeld ${r(a)} milliseconden, de tien traagste ${r(c)}.`
        : `De tien snelste keren schelen weinig: ${r(a)} en ${r(e)} milliseconden. De tien traagste schelen ${staart.v < 110 ? 'nu nog niet veel' : 'veel'}: ${r(c)} en ${r(h)}.${staart.v < 110 ? '' : ' Wie alleen naar het gemiddelde kijkt, noemt de onderste persoon traag. In werkelijkheid is die persoon wisselend.'}`;
    }
    opnieuw(teken);
  }

  /* 2. nu of later */
  {
    const svg = $('p-wacht'), weken = schuif('weken', v => v === 0 ? 'meteen' : v === 1 ? 'over 1 week' : `over ${v} weken`, () => teken()), WIE = [['Wachten valt mee', 0.025], ['Wachten valt zwaar', 0.12]];
    function teken() {
      const smal = svg.clientWidth < 520, h = 262, B = doek(svg, smal ? h * 2 : h), t = tafereel(); let los = ''; const uit = [];
      WIE.forEach(([naam, k], i) => {
        const cx = smal ? B / 2 : B * (0.25 + i * 0.5), y0 = smal ? i * h : 0, w = nuWaard(20, weken.v, k), a = Math.max(-0.3, Math.min(0.3, (w - 10) * 0.032)), L = Math.min(118, B * (smal ? 0.3 : 0.17)), py = y0 + 72, lx = cx - L * Math.cos(a), rx = cx + L * Math.cos(a), ly = py + 22 - L * Math.sin(a), ry = py + 22 + L * Math.sin(a); uit.push(w > 10);
        t.draad(recht(cx, y0 + 30, cx, py + 4), 2).draad(arm(lx, ly, rx, ry, 0.15), 3.6);
        t.draad(recht(lx, ly, lx, ly + 30), 1.6).plaat({ x: lx, y: ly + 30 + 30, r: 30, kleur: K.geel, vorm: 'schijf' }); const r = 30 * Math.sqrt(w / 10); t.draad(recht(rx, ry, rx, ry + 20), 1.6).plaat({ x: rx, y: ry + 20 + r, r, kleur: K.turkoois, vorm: 'schijf' });
        los += tekst(cx, y0 + 20, naam, { vet: 600 }) + tekst(lx, ly + 65, '€ 10', { vet: 600 }) + tekst(rx, ry + 25 + r, '€ 20', { vet: 600, kleur: '#fff', maat: Math.min(16, Math.max(11, r * 0.62)) }) + tekst(cx, y0 + h - 12, w > 10 ? (weken.v ? 'wacht op € 20' : 'kiest € 20') : 'neemt nu € 10');
      });
      svg.innerHTML = t.uit() + los;
      $('wacht-tekst').textContent = !+$('weken').value ? 'Zonder wachten kiezen ze allebei twintig euro.' : uit[0] && uit[1] ? 'Allebei kiezen ze het grote bedrag. De wachttijd is daarvoor nog kort genoeg.' : uit[0] ? 'Nu kiezen ze verschillend. Voor de rechter persoon voelt twintig euro op deze afstand als minder dan tien euro nu. Die weet best dat twintig meer is.' : 'Nu nemen ze allebei de tien euro. Bij iedereen komt er een punt waarop tien euro nu aantrekkelijker is. De een bereikt dat al na ruim 8 weken, de ander pas na 40 weken.';
      if (smal) $('wacht-tekst').textContent = $('wacht-tekst').textContent.replace('rechter', 'onderste');
    }
    opnieuw(teken);
  }

  /* 3. twee groepen, en honderd paren */
  {
    const svg = $('p-groepen'), WAT = {
      lengte: { d: GEMETEN.lengte, a: 'vrouwen', b: 'mannen', ka: K.paars, kb: K.turkoois, as: 'langer', t: n => `Nederlandse mannen van negentien zijn gemiddeld 13,6 centimeter langer dan vrouwen van die leeftijd. Kies je honderd keer een willekeurige man en vrouw, dan is ongeveer ${n} keer de man het langst. Dit is een groot verschil, waarmee je de andere drie kunt vergelijken.` },
      reactie: { d: GEMETEN.reactie, a: 'zonder ADHD', b: 'met ADHD', as: 'wisselender', t: n => `Dit is een van de duidelijkste verschillen die er gemeten zijn, en toch: in ongeveer ${n} van de honderd paren is het kind met ADHD het wisselendst, in de andere ${100 - n} het kind zonder.` },
      wachten: { d: GEMETEN.wachten, a: 'zonder ADHD', b: 'met ADHD', as: 'kiest vaker voor nu', t: n => `In ongeveer ${n} van de honderd paren kiest de persoon met ADHD vaker voor het kleine bedrag nu. In de andere ${100 - n} doet de ander dat.` },
      amygdala: { d: GEMETEN.amygdala, a: 'zonder ADHD', b: 'met ADHD', as: 'kleinere amygdala', t: n => `De amygdala is een kern diep in de hersenen die meewerkt aan emotie. Van alle diepe kernen verschilde deze het meest. Toch is hij maar in ongeveer ${n} van de honderd paren kleiner bij de persoon met ADHD. Een munt opgooien geeft er 50.` }
    }; let nu = 'lengte';
    function teken() {
      const w = WAT[nu], ka = w.ka || K.blauw, kb = w.kb || K.oranje, n = Math.round(paren(w.d) * 100), bw = svg.clientWidth, smal = bw < 620, gb = smal ? bw : Math.min(300, bw * 0.4), cb = smal ? bw : bw - gb - 36, kol = smal ? 20 : 10, g = honderd(smal ? 0 : bw - gb, smal ? 268 : 34, gb, kol, i => i < n ? kb : ka), H = smal ? 268 + g.h + 10 : Math.max(300, 34 + g.h + 8), B = doek(svg, H);
      const u = cb / 7.6, mx = cb / 2, y1 = 214, hh = 146, heuvel = m => 'M' + Array.from({ length: 61 }, (_, i) => { const z = -3.6 + i * 0.12; return `${f1(mx + (z + m) * u * 0.92)} ${f1(y1 - bult(z) * hh)}`; }).join('L') + 'Z', t = tafereel({ dx: 5, dy: 8 });
      t.vorm(heuvel(-w.d / 2), ka, '', 'opacity=".85"').vorm(heuvel(w.d / 2), kb, '', 'opacity=".78"');
      const top = m => mx + m * u * 0.92, wijd = w.d > 1;
      svg.innerHTML = t.uit() + `<path d="${recht(0, y1, cb, y1)}" stroke="${K.inkt}" stroke-width="3"/>` + tekst(wijd ? top(-w.d / 2) : top(-w.d / 2) - 8, y1 - hh - 14, w.a, { vet: 600, aan: wijd ? 'middle' : 'end', kleur: T.toon(ka, -0.15) }) + tekst(wijd ? top(w.d / 2) : top(w.d / 2) + 8, y1 - hh - 14, w.b, { vet: 600, aan: wijd ? 'middle' : 'start', kleur: T.toon(kb, -0.3) }) + tekst(cb - 2, y1 + 24, w.as + ' →', { aan: 'end', maat: 15 }) + tekst(smal ? 0 : bw - gb, smal ? 258 : 22, 'Honderd paren', { aan: 'start', vet: 600 }) + g.svg;
      $('groepen-tekst').textContent = w.t(n);
    }
    let klaar = false; keuze($('groepen-keus'), { lengte: 'Ter vergelijking: lengte', reactie: 'Wisselende reactietijd', wachten: 'Kiezen voor nu', amygdala: 'Grootte van de amygdala' }, 'lengte', k => { nu = k; if (klaar) teken(); }); klaar = true; opnieuw(teken);
  }
})();
