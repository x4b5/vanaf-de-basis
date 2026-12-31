/* De vergeetkromme (eerst gokken, dan kijken), de test tegen herlezen, en een planner voor vier leermomenten. */
(function () {
  'use strict';
  const T = window.Teken, M = window.Model, B = window.Bewaar, { $ } = T;

  /* ---- gok de kromme van Ebbinghaus ---- */
  const el = $('p-kromme'), gok = $('gok'), tekst = $('gok-tekst'); let open = false;
  const uren = [[1 / 3, '20 min'], [1, '1 uur'], [9, '9 uur'], [24, '1 dag'], [48, '2 dagen'], [144, '6 dagen'], [744, '31 dagen']];
  function kromme() {
    const h = 300, b = T.svg(el, h), smal = b < 560, x0 = 44, x1 = b - 14, y = p => 26 + (1 - p) * (h - 72), x = u => x0 + (x1 - x0) * Math.min(1, u / 744), g = +gok.value / 100; let t = [0, 0.25, 0.5, 0.75, 1].map(p => T.lijn(`M${x0} ${T.f(y(p))}H${x1}`, '#dbe5e5', 1.2) + T.zeg(`${p * 100}%`, x0 - 7, y(p) + 5, { anker: 'end', maat: 13 })).join('');
    [0, 7, 14, 21, 31].forEach(d => { t += T.zeg(d ? `dag ${d}` : 'nu', x(d * 24), h - 24, { anker: d === 31 ? 'end' : d ? 'middle' : 'start', maat: 13 }); });
    t += T.zeg('bespaarde leertijd', x0, 14, { vet: 1 });
    if (open) {
      const p = [[x(0), y(1)]]; for (let i = 0; i <= 240; i++) { const u = 0.03 * (744 / 0.03) ** (i / 240); p.push([x(u), y(M.ebbinghaus(u))]); } t += T.wol(T.kromme(p), 7);
      M.BESPARING.forEach(([u, e, d]) => { t += T.stip(x(u), y(d), 6, '#fff', T.INK, 2.5) + T.stip(x(u), y(e), 6.5, T.INK, '#fff', 1.5); });
      const kx = smal ? x1 - 140 : x1 - 250; t += T.stip(kx, 46, 6.5, T.INK) + T.zeg('Ebbinghaus, 1885', kx + 14, 51) + T.stip(kx, 70, 6, '#fff', T.INK, 2.5) + T.zeg('Joeri Dros, 2012', kx + 14, 75);
    }
    t += T.lijn(`M${T.f(x(24))} ${T.f(y(g))}V${y(0)}`, T.INK, 1.5, 'stroke-dasharray="4 4"') + T.stip(x(24), y(g), 10, T.GEEL, T.INK, 2.5) + T.zeg(smal && open ? 'jouw gok' : `jouw gok na één dag: ${Math.round(g * 100)}%`, x(24) + 16, y(g) + (open ? -12 : 5), { vet: 1, maat: 14 });
    el.innerHTML = t; $('o-gok').textContent = `${gok.value}%`;
  }
  gok.addEventListener('input', () => { if (open) { open = false; tekst.textContent = 'Zet hem waar je denkt en kijk opnieuw.'; } kromme(); });
  $('gok-knop').addEventListener('click', () => { open = true; kromme(); const g = +gok.value, v = g - 34; B.zet('gok', g); tekst.textContent = `Ebbinghaus bespaarde na één dag 34 procent van de leertijd. ${Math.abs(v) <= 6 ? 'Goed gegokt.' : v > 0 ? 'Je schatte het te rooskleurig in.' : 'Je was somberder dan nodig.'} Het grootste verlies valt in het eerste uur. Wat er na een dag nog is, blijft daarna vrij lang hangen.`; });
  T.opnieuw(kromme);

  /* ---- zelf ophalen of herlezen (Roediger en Karpicke 2006, proef 1) ---- */
  const D = [['na 5 minuten', 81, 75], ['na 2 dagen', 54, 68], ['na een week', 42, 56]], r = $('p-ophaal'); let k = 0;
  const ophaal = () => { const b = T.svg(r, 122), [, l, z] = D[k], w = b - 150; r.innerHTML = [['Herlezen', l, T.GRIJS], ['Ophalen', z, T.ROOD]].map(([n, p, kl], i) => T.zeg(n, 0, 38 + i * 48, { vet: 1 }) + T.balk(88, 18 + i * 48, w, 30, '#edf2f2', 6) + T.balk(88, 18 + i * 48, w * p / 100, 30, kl, 6) + T.zeg(`${p}%`, 96 + w * p / 100, 39 + i * 48, { vet: 1 })).join(''); $('ophaal-tekst').textContent = k ? 'Wie de tekst zelf had opgeschreven uit het hoofd, wist nu meer. Toch hadden juist de herlezers vooraf verwacht dat ze veel zouden onthouden.' : 'Vlak na het leren wist de groep die herlas het meest. Daardoor denken veel mensen dat herlezen de beste manier is. Kies een later moment en het beeld draait om.'; };
  T.keuze($('ophaal-keus'), D.map(d => d[0]), i => { k = i; ophaal(); }, 0); T.opnieuw(ophaal);

  /* ---- plan vier leermomenten ---- */
  const p = $('p-plan'), toets = $('toets'), pt = $('plan-tekst'); let dagen = [0, 0, 0, 0];
  const strook = $('plan-strook'), LAATST = 29;
  function plan() {
    const TD = +toets.value, h = 274, b = T.svg(p, h), x0 = 44, x1 = b - 14, y = q => 26 + (1 - q) * (h - 80), x = d => x0 + (x1 - x0) * d / TD, s = M.sporen(M.momenten(dagen)), kans = u => M.kans(M.sterkte(s, u * M.DAG)); let t = [0, 0.5, 1].map(q => T.lijn(`M${x0} ${T.f(y(q))}H${x1}`, '#dbe5e5', 1.2) + T.zeg(`${q * 100}%`, x0 - 7, y(q) + 5, { anker: 'end', maat: 13 })).join('');
    const pt1 = []; for (let i = 0; i <= 420; i++) { const u = i / 420 * (TD + 0.04); pt1.push([x(Math.min(u, TD)), y(kans(u))]); } t += T.lijn(T.kromme(pt1), T.ROOD, 4);
    [...new Set(dagen)].forEach(d => { t += T.knoop(x(d), y(0), 9) + (dagen.filter(q => q === d).length > 1 ? T.zeg(`${dagen.filter(q => q === d).length}×`, x(d) + 13, y(0) + 20, { vet: 1 }) : ''); });
    const e = M.onthouden(dagen, TD); t += T.stip(x1, y(e), 10, T.GEEL, T.INK, 2.5) + T.zeg(`${T.getal(e * 100)}%`, x1 - 16, y(e) - 12, { anker: 'end', vet: 1, maat: 18 }) + T.zeg('kans dat je het weet', x0, 14, { vet: 1 }) + T.zeg('begin', x0, h - 12, { maat: 13 }) + T.zeg(`toets, dag ${TD}`, x1, h - 12, { anker: 'end', maat: 13 }); p.innerHTML = t;
    $('o-toets').textContent = `over ${TD} dagen`;
    [...strook.children].forEach((c, i) => { const n = dagen.filter(q => q === i).length; c.setAttribute('aria-pressed', n > 0); c.innerHTML = n > 1 ? `${n}×` : i + 1; c.setAttribute('aria-label', `Dag ${i + 1}, ${n} leermomenten`); c.disabled = i >= TD; });
    const blok = M.onthouden([0, 0, 0, 0], TD); pt.textContent = dagen.length < 4 ? `Nog ${4 - dagen.length} ${dagen.length === 3 ? 'leermoment' : 'leermomenten'} te plaatsen.` : new Set(dagen).size === 1 ? `Alles op één dag: ${T.getal(e * 100)} procent kans dat je een woord nog weet. Nog vaker herhalen helpt hier weinig, spreiden wel.` : `Met deze vier leermomenten heb je ${T.getal(e * 100)} procent kans dat je een woord bij de toets nog weet. Alle vier op de eerste dag zou ${T.getal(blok * 100)} procent geven.${dagen.at(-1) >= TD - 2 ? ' Een deel van de winst komt doordat je vlak voor de toets nog leerde. Schuif de toets eens verder weg.' : ''}`;
  }
  for (let i = 0; i <= LAATST; i++) { const c = document.createElement('button'); c.type = 'button'; c.addEventListener('click', () => { if (dagen.includes(i) && new Set(dagen).size > 0 && dagen.length === 4) dagen = dagen.filter(q => q !== i); else { if (dagen.length >= 4) dagen.shift(); dagen.push(i); } dagen.sort((a, z) => a - z); plan(); }); strook.append(c); }
  const VOOR = [['Alles vandaag', [0, 0, 0, 0]], ['Elke dag', [0, 1, 2, 3]], ['Steeds verder uit elkaar', [0, 2, 6, 14]]], vk = $('plan-voor');
  VOOR.forEach(([n, d]) => { const c = document.createElement('button'); c.type = 'button'; c.textContent = n; c.addEventListener('click', () => { dagen = [...d]; if (+toets.value <= d.at(-1)) toets.value = 30; plan(); }); vk.append(c); });
  toets.addEventListener('input', () => { dagen = dagen.filter(d => d < +toets.value); plan(); }); T.opnieuw(plan);
})();
