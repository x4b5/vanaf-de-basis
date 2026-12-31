/* De tijdlat, het tablet naast de berg kolen, de gevaren en de afweging aan het eind. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), { f1 } = window.Helder, T = '#10213f', getal = x => x.toLocaleString('nl-NL');

  /* ---- tijdlat ---- */
  const links = [...document.querySelectorAll('.lat a')], haltes = links.map(a => document.querySelector(a.getAttribute('href')));
  function lat() {
    let n = -1; haltes.forEach((h, i) => { if (h.getBoundingClientRect().top < window.innerHeight * 0.4) n = i; });
    links.forEach((a, i) => { a.classList.toggle('hier', i === Math.max(0, n)); a.classList.toggle('geweest', i <= n); if (i === n) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  }
  window.addEventListener('scroll', lat, { passive: true }); lat();

  /* ---- tabletten en kolen, op dezelfde schaal. Eén tablet geeft evenveel warmte als ongeveer 1.000 kilo kolen. ---- */
  const AANTAL = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000];
  function berg() {
    const svg = $('berg'), n = AANTAL[Number($('huizen').value)], M = 21; // punten per meter
    const v = n / 0.85, r = Math.cbrt(v / 0.628), h = r * 0.6, X = 390, G = 330; // kuub los gestorte kolen, in een kegel
    const toon = Math.min(n, 100), kol = Math.min(10, Math.ceil(Math.sqrt(toon)));
    const pil = 128 / Math.max(3, kol), rij = Math.ceil(toon / kol);
    let s = `<rect width="660" height="370" fill="#fff"/><path d="M0 ${G}H660V370H0Z" fill="#e6d9c2"/>`;
    s += `<path d="M${f1(X - r * M)} ${G}Q${f1(X - r * M * 0.35)} ${f1(G - h * M * 0.8)} ${X} ${f1(G - h * M)}Q${f1(X + r * M * 0.4)} ${f1(G - h * M * 0.75)} ${f1(X + r * M)} ${G}Z" fill="#3a3f4b" stroke="${T}" stroke-width="3" stroke-linejoin="round"/>`;
    // een mens van 1,75 meter
    const px = 60; s += `<g transform="translate(${px} ${G})"><circle cy="${-1.6 * M}" r="4.4" fill="#f0b48c" stroke="${T}" stroke-width="1.6"/><path d="M-4 0V-14H-6V-27Q0 -31 6 -27V-14H4V0" fill="#2aa7e8" stroke="${T}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M5 -26L17 -23" stroke="${T}" stroke-width="3" stroke-linecap="round"/></g>`;
    s += `<path d="M${px + 18} ${G - 24}L58 208M${px + 18} ${G - 24}L160 200" stroke="${T}" stroke-width="1.6" stroke-dasharray="4 4"/><circle cx="${px + 18}" cy="${G - 24}" r="2.4" fill="#ff7a1a"/>`;
    s += `<circle cx="110" cy="112" r="100" fill="#fff6ea" stroke="${T}" stroke-width="4"/>`;
    for (let i = 0; i < toon; i++) { const x = 110 + (i % kol - (Math.min(kol, toon) - 1) / 2) * pil, y = 112 + (Math.floor(i / kol) - (rij - 1) / 2) * pil * 1.02, d = pil * 0.36; s += `<path d="M${f1(x - d)} ${f1(y - d)}V${f1(y + d)}A${f1(d)} ${f1(d * 0.4)} 0 0 0 ${f1(x + d)} ${f1(y + d)}V${f1(y - d)}Z" fill="#ff7a1a" stroke="${T}" stroke-width="${f1(Math.max(1, pil / 16))}"/><ellipse cx="${f1(x)}" cy="${f1(y - d)}" rx="${f1(d)}" ry="${f1(d * 0.4)}" fill="#ffc58a" stroke="${T}" stroke-width="${f1(Math.max(1, pil / 16))}"/>`; }
    if (n > 100) s += `<rect x="34" y="184" width="152" height="40" rx="20" fill="${T}"/><text x="110" y="213" text-anchor="middle" style="font-size:26px;font-weight:600;fill:#fff">${n / 100} keer dit</text>`;
    svg.innerHTML = s;
    $('o-huizen').textContent = getal(n) + (n === 1 ? ' huishouden' : ' huishoudens');
    $('berg-tekst').textContent = `Links ${n === 1 ? 'één tablet' : getal(n) + ' tabletten'}, samen ${n < 100 ? n * 10 + ' gram' : getal(n / 100) + ' kilo'}. Rechts ${getal(n)} ton kolen, op dezelfde schaal als de mens.`;
  }
  $('huizen').max = AANTAL.length - 1; $('huizen').addEventListener('input', berg); berg();

  /* ---- doden per TWh, van hoog naar laag ---- */
  const TWH = 96876; // alle kernstroom van 1965 tot en met 2021, de noemer die Our World in Data gebruikt
  const BRON = [['Zon', 0.019], ['Gas', 2.82], ['Kernenergie', 0], ['Kolen', 24.62], ['Wind', 0.035], ['Olie', 18.43], ['Waterkracht', 1.3]];
  function rang(tsj) {
    const rij = BRON.map(([naam, w]) => [naam, naam === 'Kernenergie' ? (tsj + 2314) / TWH : w]).sort((a, b) => b[1] - a[1]);
    $('rang').innerHTML = rij.map(([naam, w]) => `<p class="${naam === 'Kernenergie' ? 'kern' : ''}"><span>${naam}</span><span class="staaf"><i style="width:${f1(w / 24.62 * 72)}%"></i>${w.toLocaleString('nl-NL', { maximumFractionDigits: w < 1 ? 2 : 1 })}</span></p>`).join('');
    const kern = (tsj + 2314) / TWH;
    $('rang-tekst').textContent = tsj < 1000 ? 'Kernenergie komt uit op 0,03 doden per terawattuur. Dat is ongeveer evenveel als wind en zon, en veel minder dan gas, olie en kolen.' : `Kernenergie komt uit op ${kern.toLocaleString('nl-NL', { maximumFractionDigits: 2 })} doden per terawattuur. Dat is meer dan wind en zon, en ongeveer ${Math.round(2.82 / kern)} keer zo weinig als gas.`;
    for (const k of $('tsj').children) k.setAttribute('aria-pressed', Number(k.dataset.n) === tsj);
  }
  $('tsj').addEventListener('click', e => { const k = e.target.closest('button'); if (k) rang(Number(k.dataset.n)); });
  rang(433);

  /* ---- straling: de oppervlakte van elk vierkant is de dosis in millisievert ---- */
  const DOSIS = [['Longfoto', 0.04, 'Eén röntgenfoto van je borst.'], ['Vlucht over de oceaan', 0.04, 'Uit de ruimte komt voortdurend straling. Op tien kilometer hoogte is er minder lucht boven je die haar tegenhoudt. Een vlucht telt ongeveer even zwaar als een longfoto.'], ['Een jaar in Nederland', 2.8, 'De som van bodem, bouwmaterialen, voedsel, kosmische straling en medisch onderzoek. Kerncentrales zorgen voor veel minder dan 1% hiervan.'], ['CT-scan van de buik', 10, 'In één onderzoek meer dan de gemiddelde dosis van drie jaar.'], ['Grens voor een werknemer', 20, 'Het wettelijke maximum per jaar voor wie beroepsmatig met straling werkt. EPZ, de eigenaar van Borssele, houdt gemiddeld 3 aan.'], ['Geëvacueerd bij Tsjernobyl', 30, 'Het gemiddelde van de 115.000 mensen die in 1986 zijn geëvacueerd. De eerste hulpverleners kregen veel meer.']];
  let dosis = 2;
  function straling() {
    const svg = $('dosis'), smal = svg.clientWidth < 560, B = smal ? 360 : 900, K = smal ? 21 : 32; // zijde bij 1 mSv
    let x = 16, y = smal ? 150 : 210, s = '';
    DOSIS.forEach(([naam, d], i) => {
      const z = Math.sqrt(d) * K, b = Math.max(z, 44);
      if (smal && i === 4) { x = 16; y = 300; }
      s += `<g data-i="${i}" role="button" tabindex="0" aria-label="${naam}: ${String(d).replace('.', ',')} millisievert" aria-pressed="${i === dosis}" style="cursor:pointer"><rect x="${x}" y="${y - Math.max(z, 60)}" width="${b}" height="${Math.max(z, 60) + 28}" fill="transparent"/><rect x="${f1(x + (b - z) / 2)}" y="${f1(y - z)}" width="${f1(z)}" height="${f1(z)}" rx="${Math.min(6, z / 6)}" fill="${i === dosis ? '#ff7a1a' : '#ffd9ad'}" stroke="${T}" stroke-width="2.5"/><text x="${f1(x + b / 2)}" y="${y + 21}" text-anchor="middle" style="font-size:17px;font-weight:600">${String(d).replace('.', ',')}</text></g>`;
      x += b + (smal ? 16 : 34);
    });
    svg.setAttribute('viewBox', `0 0 ${B} ${smal ? 330 : 240}`); svg.innerHTML = s;
    $('dosis-tekst').innerHTML = `<b>${DOSIS[dosis][0]}: ${String(DOSIS[dosis][1]).replace('.', ',')} millisievert.</b> ${DOSIS[dosis][2]}`;
  }
  const kies = e => { const k = e.target.closest('[data-i]'); if (k && (e.type === 'click' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); dosis = Number(k.dataset.i); straling(); $('dosis').querySelector(`[data-i="${dosis}"]`).focus(); } };
  $('dosis').addEventListener('click', kies); $('dosis').addEventListener('keydown', kies); window.addEventListener('resize', straling); straling();

  /* ---- wat weegt voor jou ---- */
  const WEEG = {
    klimaat: ['Per kWh komt er over de hele levensduur ongeveer 12 gram CO₂ vrij. Dat is vergelijkbaar met wind.', 'De eerste nieuwe centrale draait op zijn vroegst eind jaren dertig. Zonneparken en windmolens staan er eerder.'],
    geld: ['Een centrale gaat 60 jaar mee of langer. Na aflossing is de stroom goedkoop, en het net heeft minder opslag en reserve nodig.', 'Twee centrales kosten 20 tot 30 miljard euro, zonder rente. In Frankrijk en Engeland viel de bouw veel duurder uit dan beloofd.'],
    zekerheid: ['Een centrale levert ook in een windstille week in januari, en splijtstof is voor jaren op voorraad te leggen.', 'Valt een grote centrale uit, dan verdwijnt in één keer 1,5 gigawatt, ongeveer een tiende van wat Nederland gemiddeld gebruikt. Bovendien moet ook uranium worden ingevoerd.'],
    veiligheid: ['Per hoeveelheid stroom vallen er veel minder doden dan bij kolen, olie of gas.', 'Een zwaar ongeluk is zeldzaam, maar kan een hele streek voor tientallen jaren onbewoonbaar maken.'],
    later: ['Het gevaarlijkste afval neemt weinig ruimte in, ligt op één plek en wordt bewaakt. De CO₂ van kolen en gas verspreidt zich over de hele dampkring, en daar hebben latere generaties ook last van.', 'De stroom is voor ons, het risico van het afval voor honderden generaties erna. Een eindberging heeft Nederland nog niet.']
  };
  $('weeg').addEventListener('click', e => { const k = e.target.closest('button'); if (!k) return; for (const q of $('weeg').children) q.setAttribute('aria-pressed', q === k); toonWeeg(k.dataset.w); });
  const toonWeeg = w => { $('voor').textContent = WEEG[w][0]; $('tegen').textContent = WEEG[w][1]; };
  toonWeeg('klimaat');
})();
