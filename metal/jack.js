/* Het spijkerjack in de kop: alle patches op volgorde van jaar. Klikken laat de riff in die stijl horen; één knop speelt ze achter elkaar. */
(function () {
  'use strict';
  const { $, stil } = window.Ger, Sp = window.Speler, S = window.STIJLEN, P = window.Patch, svg = $('jack'); let vast = '';
  const D = '#7ba0cf', D2 = '#6389bb', D3 = '#94b4dd', N = '#f2b85c';
  const rij = [...S.keys()].sort((a, b) => S[a].jaar - S[b].jaar);
  function bouw() {
    const klein = svg.clientWidth < 640, B = klein ? 390 : 1180, H = klein ? 560 : 610; if (vast === B) return kleur(); vast = B;
    svg.setAttribute('viewBox', `0 0 ${B} ${H}`); const m = B / 2, w = klein ? 183 : 490, sch = klein ? 26 : 70;
    const steek = d => `<path d="${d}" fill="none" stroke="${N}" stroke-width="2.4" stroke-dasharray="8 6"/>`;
    const rug = `M${m - w * 0.36} 26Q${m} 66 ${m + w * 0.36} 26L${m + w * 0.86} 58Q${m + w * 0.8} 150 ${m + w} 210L${m + w - 8} ${H}H${m - w + 8}L${m - w} 210Q${m - w * 0.8} 150 ${m - w * 0.86} 58Z`;
    let s = `<path d="${rug}" fill="${D}"/><path d="M${m - w * 0.86} 58Q${m - w * 0.8} 150 ${m - w} 210l${sch * 0.5} 6Q${m - w * 0.72} 150 ${m - w * 0.79} 54ZM${m + w * 0.86} 58Q${m + w * 0.8} 150 ${m + w} 210l${-sch * 0.5} 6Q${m + w * 0.72} 150 ${m + w * 0.79} 54Z" fill="${D2}"/>`;
    s += `<path d="M${m - w * 0.40} 10Q${m} 44 ${m + w * 0.40} 10L${m + w * 0.5} 44Q${m} 104 ${m - w * 0.5} 44Z" fill="${D3}" stroke="${D2}" stroke-width="2"/>` + steek(`M${m - w * 0.46} 40Q${m} 94 ${m + w * 0.46} 40`);
    s += `<path d="M${m - w * 0.55} 210L${m - w * 0.42} ${H}M${m + w * 0.55} 210L${m + w * 0.42} ${H}" stroke="${D2}" stroke-width="5"/>` + steek(`M${m - w * 0.55 + 7} 210L${m - w * 0.42 + 7} ${H}`) + steek(`M${m + w * 0.55 - 7} 210L${m + w * 0.42 - 7} ${H}`) + `<path d="M${m - w} ${H - 26}H${m + w}V${H}H${m - w}Z" fill="${D3}"/>` + steek(`M${m - w + 8} ${H - 19}H${m + w - 8}`);
    // rijen patches: boven smaller, want daar zitten de armsgaten
    const per = klein ? [5, 6, 6, 5, 6, 5] : [7, 8, 9, 9], maat = klein ? 55 : 100, stapY = klein ? 73 : 119, y0 = klein ? 88 : 78, r = i => ((i * 37) % 11 - 5) * 0.9; let i = 0;
    per.forEach((n, k) => { const breed = klein ? (n === 6 ? 334 : 300) : [700, 870, 930, 930][k]; for (let j = 0; j < n && i < rij.length; j++, i++) { const st = S[rij[i]], x = m - breed / 2 + breed * (j + 0.5) / n, y = y0 + k * stapY + maat / 2; s += `<g class="op-jack" data-stijl="${st.id}" role="button" tabindex="0" aria-label="${st.naam}, ${st.jaar}" transform="translate(${x} ${y}) rotate(${r(i)})"><g transform="scale(${maat / 104}) translate(-50 -50)">${P.teken(st)}</g></g>`; } });
    svg.innerHTML = s; kleur();
  }
  function kleur() { svg.querySelectorAll('[data-stijl]').forEach(g => { const aan = !!(Sp.nu && Sp.nu.sleutel === g.dataset.stijl); g.classList.toggle('aan', aan); g.setAttribute('aria-pressed', aan); g.classList.toggle('gehoord', Sp.gehoord.has(g.dataset.stijl)); }); }
  svg.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const g = e.target.closest('[data-stijl]'); if (g) { e.preventDefault(); Sp.wissel(g.dataset.stijl); } });
  let reis = null; const knop = $('jack-alles');
  const verder = async i => { if (reis === null) return; if (i >= rij.length) { klaar(); Sp.stop(); return; } const id = S[rij[i]].id; if (!await Sp.stijl(id)) return; reis = { i, id, t: setTimeout(() => verder(i + 1), Math.max(4600, Math.min(9000, Sp.duur * 1000)) - 60) }; };
  const klaar = () => { if (reis) clearTimeout(reis.t); reis = null; knop.textContent = 'Speel zestig jaar achter elkaar'; knop.classList.remove('klinkt'); };
  knop.addEventListener('click', () => { if (reis) { klaar(); Sp.stop(); return; } reis = { i: -1 }; knop.textContent = 'Stop'; knop.classList.add('klinkt'); verder(0); });
  // wie tussendoor zelf iets kiest, stopt de reis
  Sp.op(() => { if (reis && reis.id && (!Sp.nu || (Sp.nu.sleutel !== reis.id && Sp.nu.sleutel !== (S[rij[reis.i + 1]] || {}).id))) klaar(); kleur(); const s = Sp.nu && Sp.nu.id && Sp.bij[Sp.nu.id], t = $('jack-tekst'); t.innerHTML = s ? `<b>${s.jaar}, ${s.naam}.</b> ${s.hoor}` : Sp.gehoord.size ? `Je hebt ${Sp.gehoord.size} van de ${S.length} patches gehoord.` : 'Klik op een patch. Elke patch speelt dezelfde acht tonen, in een andere stijl.'; });
  let was = 0; addEventListener('resize', () => { if (svg.clientWidth !== was) { was = svg.clientWidth; bouw(); } }); bouw();
})();
