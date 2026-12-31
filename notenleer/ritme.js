/* Een maat vullen, het ritme meetikken, maatsoorten, en een ritme dat een toon wordt. */
(function () {
  'use strict';
  const N = window.Noten, S = window.Schrift, K = window.Klank, { $, f, getal } = S;
  const W = { heel: [4, 'hele'], half: [2, 'halve'], kwart: [1, 'kwart'], acht: [0.5, 'achtste'], rust: [1, 'kwartrust'], rust8: [0.5, 'achtste rust'] }; let maat = ['kwart', 'acht', 'acht'];
  const som = () => maat.reduce((a, k) => a + W[k][0], 0);
  $('waarden').innerHTML = Object.entries(W).map(([k, [d, n]]) => { const sp = 8, t = { heel: 'heel', half: 'half', kwart: 'vol', acht: 'vol', rust: 'rust', rust8: 'rust8' }[k]; return `<button type="button" data-w="${k}"><svg viewBox="0 0 26 40" aria-hidden="true">` + (k.startsWith('rust') ? S.teken(t, 8, 20, sp + 2) : S.teken(t, 5, 32, sp + 1) + (k === 'heel' ? '' : S.streep(15, 31, 15, 5, 1.6)) + (k === 'acht' ? S.teken('vlagop', 15, 5, 7.5) : '')) + `</svg><span>${n}<small>${getal(d, d % 1 ? 1 : 0)} ${d === 1 || d < 1 ? 'tel' : 'tellen'}</small></span></button>`; }).join('');
  const noten = () => maat.map(k => k.startsWith('rust') ? { rust: true, d: W[k][0], s: 34, m: 0 } : { ...N.noot(34, 0, W[k][0]) });
  function teken() {
    const v = som(), el = $('p-maat'), b0 = el.clientWidth;
    if (maat.length) S.schrijf(el, { noten: noten() }, { perRij: 1, zwart: true, sp: 13, eind: ' ', boven: 0.2 }); else { const b = S.svg(el, 110); el.innerHTML = S.lijnen(0, b, 26, 13) + S.begin(0, 26, 13, { maat: [4, 4] })[0]; }
    const b = Math.max(280, Math.round(b0)), h = +el.getAttribute('viewBox').split(' ')[3], cel = b / 8; let s = '', x = 0; el.setAttribute('viewBox', `0 0 ${b} ${h + 62}`); el.style.height = h + 62 + 'px';
    for (let i = 0; i < 8; i++) s += `<rect x="${f(i * cel + 1)}" y="${h + 8}" width="${f(cel - 2)}" height="28" fill="#f2e1e8"/>` + (i % 2 ? '' : S.zeg(i / 2 + 1, (i + 1) * cel, h + 56, 15));
    maat.forEach((k, i) => { const w = W[k][0] * 2 * cel; s += `<rect class="noot" data-i="${i}" x="${f(x + 2)}" y="${h + 8}" width="${f(w - 4)}" height="28" rx="5" fill="${k.startsWith('rust') ? '#fff' : N.KLEUR[[0, 1, 3, 5, 6, 4, 2, 0][i % 8]]}" stroke="${S.INKT}" stroke-width="1.5"/>`; x += w; }); el.insertAdjacentHTML('beforeend', s);
    $('waarden').querySelectorAll('[data-w]').forEach(q => { q.disabled = W[q.dataset.w][0] + v > 4; }); $('maat-terug').disabled = !maat.length; $('hoor-maat').disabled = !maat.length;
    $('maat-tekst').textContent = v === 4 ? 'De maat is vol: vier tellen. Hij herhaalt zich tot je stopt, en je kunt hem intussen veranderen.' : `Nog ${getal(4 - v, (4 - v) % 1 ? 1 : 0)} ${4 - v <= 1 ? 'tel' : 'tellen'} over. Wat niet past, kun je niet kiezen.`;
  }
  $('waarden').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b && !b.disabled) { maat.push(b.dataset.w); teken(); } });
  $('maat-terug').addEventListener('click', () => { maat.pop(); teken(); if (!maat.length) K.stop(); });
  $('maat-gok').addEventListener('click', () => { maat = []; while (som() < 4) { const k = ['half', 'kwart', 'kwart', 'acht', 'acht', 'rust', 'rust8'][Math.floor(Math.random() * 7)]; if (som() + W[k][0] > 4) continue; maat.push(k); if (k === 'acht' && som() % 1 && som() < 4) maat.push('acht'); } teken(); });
  S.opnieuw(teken);
  K.knop($('hoor-maat'), () => ({ noten: [...K.rij(noten()).map(n => ({ ...n, m: n.rust ? 'stil' : 71 })), ...[0, 1, 2, 3].map(t => ({ t, d: 0.1, m: t ? 'tik' : 'TIK' }))].filter(n => n.m !== 'stil'), bpm: 92, eind: 4, lus: true, bij: (i, tel) => { let t = 0, w = -1; maat.forEach((k, j) => { if (tel >= t && tel < t + W[k][0]) w = j; t += W[k][0]; }); S.licht($('p-maat'), w); } }));

  /* meetikken: vier maten, elke regel van het lied één keer */
  const RIT = [0, 8, 14, 26].flatMap((a, i) => N.JACOB.slice(a, a + [4, 3, 6, 3][i])), rit = RIT.map(([, d, w]) => ({ ...N.noot(34, 0, d), w })), T = K.rij(rit).map(n => n.t), BPM = 88; let tikken = [], klok = null;
  function tekenTik() {
    const el = $('p-tik'), p = S.schrijf(el, { noten: rit }, { namen: 'tekst', zwart: true, perRij: el.clientWidth < 700 ? 2 : 4, boven: 0.2, onder: 1.6 }), rijen = Math.max(...p.map(q => q.rij)) + 1; let s = '';
    // plek op de lijn: tussen twee noten evenredig met de tijd
    const X = t => { let i = T.findIndex((v, k) => t < (T[k + 1] ?? 99)); i = Math.max(0, i); const a = p[i], c = p[i + 1]; return [c && c.rij === a.rij ? a.x + (c.x - a.x) * (t - T[i]) / (T[i + 1] - T[i]) : a.x + (t - T[i]) * 26, a.rij, a.onder]; };
    for (const t of tikken) { const [x, , y] = X(t), i = T.reduce((b, v, k) => Math.abs(v - t) < Math.abs(T[b] - t) ? k : b, 0), ok = Math.abs(t - T[i]) * 60 / BPM < 0.07; s += `<path d="M${f(x)} ${f(y + 25)}l7 13h-14Z" fill="${ok ? N.KLEUR[3] : N.KLEUR[0]}"/>`; } el.insertAdjacentHTML('beforeend', s); return rijen;
  }
  S.opnieuw(tekenTik);
  function uitslag() {
    if (!klok) return; klok = null; const ms = t => t * 60000 / BPM, vrij = [...tikken], af = []; let gemist = 0;
    T.forEach(v => { let b = -1; vrij.forEach((t, k) => { if (Math.abs(ms(t - v)) < 200 && (b < 0 || Math.abs(t - v) < Math.abs(vrij[b] - v))) b = k; }); if (b < 0) gemist++; else af.push(ms(vrij.splice(b, 1)[0] - v)); });
    tekenTik(); if (af.length < 4) { $('tik-tekst').textContent = 'Te weinig tikken geteld om iets te zeggen. Probeer het nog eens en tik elke lettergreep.'; return; }
    const gem = af.reduce((a, b) => a + b, 0) / af.length, spr = Math.sqrt(af.reduce((a, b) => a + (b - gem) ** 2, 0) / af.length);
    $('tik-tekst').textContent = `${af.length} van de ${T.length} noten geraakt${vrij.length ? `, ${vrij.length} ${vrij.length === 1 ? 'tik' : 'tikken'} te veel` : ''}. Je zat gemiddeld ${getal(Math.abs(gem))} milliseconden ${gem < 0 ? 'te vroeg' : 'te laat'}. Je tikken weken gemiddeld zo’n ${getal(spr)} milliseconden af van je eigen gemiddelde. ${spr < 35 ? 'Dat is heel gelijkmatig.' : spr < 70 ? 'Dat is een normaal menselijk ritme.' : 'De achtsten bij ‘alle klokken’ zijn meestal het lastigst.'} Mensen zonder training tikken bij een vaste tikker gemiddeld zo’n 50 milliseconden te vroeg. Je toestel voegt zelf ook wat vertraging toe.`;
  }
  K.knop($('tik-start'), () => ({ noten: Array.from({ length: 20 }, (_, t) => ({ t, d: 0.1, m: t % 4 ? 'tik' : 'TIK' })), bpm: BPM, eind: 20.6, bij: (i, tel) => { if (tel === -1) return uitslag(); if (!klok) { klok = { nul: performance.now() - tel * 60000 / BPM }; tikken = []; tekenTik(); $('tik-tekst').textContent = 'Luister naar de vier tellen.'; } const n = tel - 4; S.licht($('p-tik'), n < 0 ? -1 : T.findLastIndex(t => t <= n)); if (n > -0.5 && n < 0 && $('tik-tekst').textContent !== 'Nu.') $('tik-tekst').textContent = 'Nu.'; } }));
  const tik = () => { if (!klok) { $('tik-tekst').textContent = 'Druk eerst op Begin.'; return; } const t = (performance.now() - klok.nul) * BPM / 60000 - 4; if (t > -0.6 && t < 16.4) tikken.push(t); };
  $('tik').addEventListener('pointerdown', e => { e.preventDefault(); tik(); }); addEventListener('keydown', e => { if (e.code === 'Space' && klok && !e.repeat) { e.preventDefault(); tik(); } });
  $('tik').addEventListener('click', e => { if (e.detail === 0 && !klok) tik(); });
  $('tik-tekst').textContent = 'Een groen driehoekje is raak, rood zit er meer dan 70 milliseconden naast.';

  const MS = { '2/4': [2, [0], 'Dit is de maat van een mars. Bij elke linkerstap valt de klemtoon.'], '3/4': [3, [0], 'Een wals. De klemtoon valt telkens op de andere voet.'], '4/4': [4, [0, 2], 'De meeste popmuziek, en Vader Jacob. De derde tel krijgt een lichtere klemtoon.'], '6/8': [6, [0, 3], 'Zes achtsten in twee groepen van drie. Het wiegt, zoals een slaapliedje.'], '5/4': [5, [0, 3], 'Een groep van drie en een groep van twee. In het begin raak je makkelijk de tel kwijt, daarna went het. Een bekend voorbeeld is ‘Take Five’, een jazznummer van het Dave Brubeck Quartet uit 1959.'], '7/8': [7, [0, 2, 4], 'Twee, twee en drie. Gewoon in dansmuziek van de Balkan.'] }; let ms = '3/4', klem = new Set([0]);
  function tellen() { const n = MS[ms][0]; $('tellen').innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" data-t="${i}" aria-pressed="${klem.has(i)}">${i + 1}</button>`).join(''); const eigen = [...klem].sort().join() !== MS[ms][1].join(), zes = ms === '6/8' && [...klem].sort().join() === '0,2,4'; $('soort-tekst').textContent = zes ? 'Drie groepen van twee. Dat zijn evenveel achtsten, maar nu hoor je een 3/4. De klemtoon maakt het verschil, niet het aantal.' : eigen ? 'Een eigen verdeling. Hoor je waar de maat nu lijkt te beginnen?' : MS[ms][2]; $('o-tempo').textContent = $('tempo').value + ' tikken per minuut'; }
  S.keuze($('soort'), Object.fromEntries(Object.keys(MS).map(k => [k, k])), k => { ms = k; klem = new Set(MS[k][1]); tellen(); }, ms); tellen(); $('tempo').addEventListener('input', tellen);
  $('tellen').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = +b.dataset.t; klem.has(t) ? klem.delete(t) : klem.add(t); tellen(); $('tellen').children[t].focus(); });
  K.knop($('hoor-soort'), () => { const n = MS[ms][0]; return { noten: Array.from({ length: n }, (_, t) => klem.has(t) ? [{ t, d: 0.5, m: 'TIK' }, { t, d: 0.8, m: t ? 55 : 48, v: t ? 0.7 : 1 }] : [{ t, d: 0.5, m: 'tik' }]).flat(), bpm: +$('tempo').value, eind: n, lus: true, bij: (i, tel) => [...$('tellen').children].forEach((b, k) => b.classList.toggle('nu', tel >= 0 && k === Math.floor(tel))) }; });

  // van tikken naar toon: 1 tot 220 per seconde
  let paar; const snelheid = () => 220 ** ($('snel').value / 100);
  function snel() { const v = snelheid(), el = $('p-snel'), b = S.svg(el, 104), pp = Math.max(3, 200 / Math.max(1, v) ** 0.72); let s = ''; [[1.5, 26, N.KLEUR[0]], [1, 74, N.KLEUR[5]]].forEach(([k, y, kl]) => { for (let x = 8; x < b; x += pp / k) s += `<path d="M${f(x)} ${y - 18}v36" stroke="${kl}" stroke-width="${f(Math.min(5, pp / 3))}"/>`; }); el.innerHTML = s; $('o-snel').textContent = `${getal(v, v < 10 ? 1 : 0)} per seconde`; if (paar) paar.forEach((o, i) => o.frequency.setTargetAtTime(v * (i ? 1.5 : 1), o.context.currentTime, 0.02));
    $('snel-tekst').textContent = v < 8 ? 'Je hoort losse tikken: drie tegen twee.' : v < 18 ? 'De tikken lopen in elkaar over tot geratel.' : v < 45 ? 'Dit is het grensgebied. Je hoort een diepe brom en nog net de afzonderlijke tikken.' : `Een toon van ${getal(v)} hertz, met een kwint erboven. Er is niets veranderd behalve de snelheid.`; }
  $('snel').addEventListener('input', snel); S.opnieuw(snel);
  K.houd($('hoor-snel'), (ctx, bus) => { const h = ctx.createBiquadFilter(), l = ctx.createBiquadFilter(), g = ctx.createGain(); h.type = 'highpass'; h.frequency.value = 60; l.type = 'lowpass'; l.frequency.value = 3500; g.gain.value = 0.16; h.connect(l).connect(g).connect(bus); return paar = [1, 1.5].map(k => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = snelheid() * k; o.connect(h); o.start(); return o; }); });
})();
