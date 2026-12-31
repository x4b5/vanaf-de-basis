/* Slaap, nakomelingen en de verhalen die rondgaan. */
(function () {
  'use strict';
  const { $, K, pad, vak, rond, woord, maat, bij, op, w, nl, ruis, stil, f1, reeks, speel } = window.Teken, M = window.Model;

  /* slaap: dezelfde getekende octopus, bleek in rustige slaap en vol patronen in actieve slaap */
  const cv = $('sl-cv'), laag = document.createElement('canvas'), PAT = [{ patroon: 'gebroken', licht: 38, tint: 85, ruw: 60 }, { patroon: 'egaal', licht: 22, tint: 80, ruw: 20 }, { patroon: 'gespikkeld', licht: 52, tint: 55, ruw: 80 }, { patroon: 'egaal', licht: 62, tint: 90, ruw: 5 }, { patroon: 'gebroken', licht: 60, tint: 40, ruw: 30 }];
  let laatst = '';
  function slaap(vast) {
    const m = w('sl-min'), b = cv.clientWidth; if (!b) return; const h = Math.round(Math.min(330, b * .72)), actief = M.bui(m), start = M.BUIEN.find(x => m >= x && m < x + M.BUI), i = actief ? Math.min(4, Math.floor((m - start) / M.BUI * 5)) : -1, sleutel = b + ':' + i;
    $('o-sl-min').textContent = `${Math.floor(m / 60)} uur ${String(Math.floor(m % 60)).padStart(2, '0')}`;
    if (sleutel !== laatst) { laatst = sleutel; const d = Math.min(2, devicePixelRatio || 1), c = cv.getContext('2d'); cv.width = b * d; cv.height = h * d; cv.style.height = h + 'px'; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#7f95b8'; c.fillRect(0, 0, b, h); c.fillStyle = '#a3b2c6'; c.beginPath(); c.ellipse(b / 2, h * 1.02, b * .8, h * .36, 0, 0, 7); c.fill(); const s = Math.min(b / 440, h / 268); window.Huid.octopus(c, laag, b, h, d, s, (b - 420 * s) / 2, (h - 262 * s) / 2, i < 0 ? { patroon: 'egaal', licht: 92, tint: 12, ruw: 0 } : PAT[i], true); }
    const W = maat($('sl-svg'), 72); if (W) { const x = v => W * v / 240; $('sl-svg').innerHTML = vak(0, 14, W, 26, '#dbe3f0', 6) + M.BUIEN.map(q => vak(x(q), 8, Math.max(4, x(M.BUI)), 38, K.huid, 2)).join('') + pad(`M${f1(x(m))} 2V52`, 'none', 3, K.inkt) + woord(0, 62, 'rustig', 14.5) + woord(W, 62, 'oranje is actief', 14.5, 'text-anchor="end"'); }
    $('sl-tekst').textContent = actief ? 'Actieve slaap. De ogen bewegen, de adem gaat snel en onregelmatig en over de huid trekken dezelfde patronen als overdag. Ruim een minuut later is het voorbij.' : 'Rustige slaap. De octopus ligt plat en is bleek. Een zachte tik merkt hij niet. Om hem te wekken is een stevigere nodig.';
  }
  let stop = null; const uit = () => { if (stop) { stop(); stop = null; $('sl-speel').textContent = 'Naar de volgende actieve slaap'; } };
  $('sl-min').addEventListener('input', () => { uit(); slaap(); });
  $('sl-speel').addEventListener('click', () => { uit(); const nu = w('sl-min'), doel = M.BUIEN.find(x => x > nu + .3) ?? M.BUIEN[0]; $('sl-min').value = doel; $('sl-speel').textContent = 'Slaapt actief'; stop = speel(stil.matches ? 1 : 5000, q => { $('sl-min').value = doel + (stil.matches ? .5 : q * (M.BUI + .1)); slaap(); }, () => { stop = null; $('sl-speel').textContent = 'Naar de volgende actieve slaap'; }); });
  bij(() => { laatst = ''; slaap(); });

  /* nakomelingen: hoeveel van de eieren halen het */
  function eieren() {
    const k = Math.round(10 ** w('e-kans') / 1000) * 1000, n = 200000, W = maat($('e-svg'), 220); $('o-e-kans').textContent = '1 op ' + nl(k); const rij = [100]; for (let i = 0; i < 5; i++) rij.push(M.volgend(rij[i], n, k));
    if (W) { const h = v => Math.min(150, v * .5), b = W / 6; $('e-svg').innerHTML = vak(0, 0, W, 220, '#fff') + pad(`M0 ${184 - h(100)}H${W}`, 'none', 2, '#cfc3cb', 'stroke-dasharray="3 7"') + rij.map((v, i) => vak(i * b + b * .16, 184 - h(v), b * .68, h(v), v > 300 ? K.huidDof : K.huid, 4) + woord(i * b + b / 2, 180 - h(v) - 4, v >= 1e6 ? nl(v / 1e6) + ' mln' : v >= 1e4 ? nl(v / 1000) + 'k' : v < 1 ? '0' : nl(Math.round(v)), W < 480 ? 14.5 : 16, 'text-anchor="middle" class="vet"') + woord(i * b + b / 2, 208, i ? '+' + i : 'nu', 15, 'text-anchor="middle"')).join(''); }
    const f = M.volgend(1, n, k); $('e-tekst').textContent = f > 1.08 ? `Het loopt uit de hand: elke generatie wordt ${nl(f, 1)} keer zo groot. Dat gebeurt in zee niet, dus het moeten er minder zijn.` : f < .93 ? 'Elke generatie krimpt. Met deze kans sterft de soort uit.' : 'In evenwicht. Van 200 duizend eieren worden er dan gemiddeld twee volwassen: één voor elke ouder.';
  }
  op(['e-kans'], eieren);

  /* verhalen: gemeten, half waar of niet aangetoond */
  const OOR = ['Gemeten', 'Half waar', 'Niet aangetoond'];
  const V = [
    ['Een octopus herkent mensen.', 0, 'Acht reuzenoctopussen zagen twee weken lang twee mensen. De een gaf eten, de ander prikte met een stok met borstels. Na die tijd reageerden ze anders op de een dan op de ander. Het waren wel maar acht dieren.'],
    ['De nabootsoctopus speelt vijftien dieren na.', 1, 'Zwemmen als een platvis is goed vastgelegd: bijna vijfhonderd keer in vijf dagen bij één dier. De lijst met koraalduivel, zeeslang en andere dieren rust vooral op wat duikers erin zagen. Of rovers er ook in trappen, is amper onderzocht.'],
    ['Octopussen dromen.', 2, 'De huid en het brein doen in actieve slaap alsof het dier wakker is. Dat is gemeten. Of het daarbij iets beleeft, kan niemand vaststellen. De onderzoekers noemen zelf ook een nuchtere verklaring: de huidpatronen worden geoefend.'],
    ['Een octopus leert door af te kijken.', 1, 'Een proef uit 1992 leek dat te laten zien: wie een ander een rode bal zag kiezen, koos ook rood. Later kwam er kritiek op de opzet. Zelf leren is ruim aangetoond, leren van een ander staat minder vast.'],
    ['Als het water afkoelt, past een octopus zijn eiwitten aan.', 0, 'Een cel maakt eiwitten niet rechtstreeks van het DNA, maar van een kopie ervan. In water van 13 graden veranderde de octopus die kopieën op ruim 13 duizend plekken vaker dan bij 22 graden. Het DNA zelf blijft gelijk. Voor twee eiwitten uit zenuwcellen is laten zien dat ze daardoor echt anders werken.'],
    ['Octopussen komen uit de ruimte.', 2, 'Dat opperden 33 auteurs in 2018, met eitjes die in een komeet zouden zijn meegereisd. Er is geen bewijs voor. Het erfelijk materiaal laat juist zien dat octopussen familie zijn van inktvissen, slakken en mosselen.'],
    ['Octopus Paul kon voetbaluitslagen voorspellen.', 2, `Paul woonde in een Duits aquarium en koos voor een wedstrijd tussen twee bakjes eten, elk met de vlag van een land. In 2008 en 2010 had hij er samen 12 van de 14 goed. Met een munt lukt dat of beter in ${nl(M.kans(14, 12) * 100, 2)} procent van de pogingen. Dat is zeldzaam, maar er waren overal dieren die uitslagen ‘voorspelden’, en alleen het dier met de meeste treffers werd beroemd.`]];
  let nr = 0; const gok = [];
  function verhaal() {
    const [z, goed, uitleg] = V[nr], g = gok[nr]; $('q-teller').textContent = `Verhaal ${nr + 1} van ${V.length}`; $('q-zin').textContent = z;
    $('q-knoppen').innerHTML = OOR.map((o, i) => `<button type="button" data-i="${i}" aria-pressed="${g === i}"${g !== undefined ? ' disabled' : ''}>${o}</button>`).join('');
    $('q-tekst').innerHTML = g === undefined ? 'Kies eerst zelf.' : `<b>${OOR[goed]}.</b> ${uitleg}`; $('q-verder').hidden = g === undefined; $('q-verder').textContent = nr === V.length - 1 ? 'Begin opnieuw' : 'Volgend verhaal';
    const n = gok.filter((x, i) => x === V[i][1]).length; $('q-stand').textContent = gok.length ? `${n} van ${gok.length} zoals wij het beoordelen` : '';
  }
  $('q-knoppen').addEventListener('click', e => { const b = e.target.closest('button'); if (b && gok[nr] === undefined) { gok[nr] = Number(b.dataset.i); verhaal(); $('q-verder').focus({ preventScroll: true }); } });
  $('q-verder').addEventListener('click', () => { if (nr === V.length - 1) { nr = 0; gok.length = 0; } else nr++; verhaal(); }); verhaal();
})();
