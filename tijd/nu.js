/* Een kaart van ruimte en tijd: naar rechts is ver weg, omhoog is later, licht loopt onder 45 graden. De nu-lijn van wie beweegt helt. */
(function () {
  'use strict';
  const { K, $, rustig, f1, pad, streep, rond, vak, tekst, doek, getal, rondaf, loop, opnieuw } = window.T, M = window.Model;
  // plaats en tijd in lichtseconden en seconden; 4 is een bericht dat van 1 vertrekt en trager dan licht reist
  const G = [{ n: 1, naam: 'Linkerlamp flitst', x: -3, t: 0, k: K.geel }, { n: 2, naam: 'Rechterlamp flitst', x: 3, t: 0, k: K.geel }, { n: 3, naam: 'Bericht van links komt aan', x: -0.6, t: 3.2, k: K.groen }];
  let nu = -4, stil = false;
  const b = () => +$('nu-v').value / 100, eigen = g => g.t - b() * g.x;
  function teken() {
    const el = $('p-nu'), h = 380, w = doek(el, h), s = Math.min(52, (w - 24) / 9), X = x => w / 2 + x * s, Y = t => 236 - t * s, v = b();
    let u = pad(`M${X(-3)} ${Y(0)}L${f1(X(-3 + 4.5))} ${f1(Y(4.5))}M${X(-3)} ${Y(0)}L${f1(X(-7.5))} ${f1(Y(4.5))}M${X(3)} ${Y(0)}L${f1(X(-1.5))} ${f1(Y(4.5))}M${X(3)} ${Y(0)}L${f1(X(7.5))} ${f1(Y(4.5))}`, 'none', 3, '#f1cf6a', 'stroke-dasharray="2 8" stroke-linecap="round"');
    u += streep(X(-3), Y(0), X(-0.6), Y(3.2), 5, K.groen);
    const y0 = nu, xm = w / 2 / s; u += streep(X(-xm), Y(y0 - v * xm), X(xm), Y(y0 + v * xm), 14, K.geel, 'opacity=".55"') + streep(X(-xm), Y(y0 - v * xm), X(xm), Y(y0 + v * xm), 4, '#c98a00');
    // jouw weg door de kaart
    u += streep(X(-4.5 * v), Y(-4.5), X(4.5 * v), Y(4.5), 5, K.rood);
    const tm = nu / (1 - v * v); u += rond(X(v * tm), Y(tm), 11, K.rood, 4, K.wit);
    G.forEach(g => { const aan = eigen(g) <= nu + 1e-9; u += rond(X(g.x), Y(g.t), aan ? 19 : 15, aan ? g.k : K.wit, 5) + tekst(X(g.x), Y(g.t) + 6, g.n, { vet: 600, maat: 17, kleur: aan && g.k === K.groen ? '#fff' : '' }); });
    u += streep(16, h - 16, 16, h - 70, 4) + pad(`M8 ${h - 66}L16 ${h - 84}L24 ${h - 66}Z`, K.inkt) + tekst(32, h - 58, 'later', { aan: 'start', maat: 15 }) + streep(16, h - 16, 74, h - 16, 4) + pad(`M70 ${h - 24}L88 ${h - 16}L70 ${h - 8}Z`, K.inkt) + tekst(94, h - 11, 'plaats', { aan: 'start', maat: 15 });
    const hel = nu + v * xm; u += tekst(w - 10, Math.max(20, Math.min(h - 40, Y(hel) - 14 - (v > 0 ? 0 : 6))), 'jouw nu', { aan: 'end', vet: 600 });
    u += tekst(X(4.2 * v) + 12, 20, 'jij', { aan: 'start', vet: 600 });
    el.innerHTML = u;
  }
  function zeg() {
    const v = b(), a = eigen(G[0]), c = eigen(G[1]); $('o-nu-v').textContent = v === 0 ? 'je staat stil' : `${Math.abs(Math.round(v * 100))}% van de lichtsnelheid, naar ${v > 0 ? 'rechts' : 'links'}`;
    $('nu-tekst').textContent = v === 0 ? 'Je staat stil, midden tussen de lampen. Die staan 1,8 miljoen kilometer uit elkaar, een afstand waar licht 6 seconden over doet. Voor jou flitsen 1 en 2 tegelijk. Geef jezelf snelheid en kijk wat er met de gele lijn gebeurt.'
      : `Voor jou flitst ${c < a ? 'de rechterlamp' : 'de linkerlamp'} eerst, en de andere pas ${getal(Math.abs(a - c) / Math.sqrt(1 - v * v), 1)} seconden later. Bericht 3 komt altijd na flits 1, hoe hard je ook gaat: dat is oorzaak en gevolg.`;
  }
  const start = () => { nu = rustig ? 0 : -2.6; stil = false; teken(); };
  $('nu-v').addEventListener('input', () => { zeg(); if (stil || rustig) { nu = 0; } teken(); }); $('nu-loop').addEventListener('click', start);
  zeg(); start(); addEventListener('resize', teken);
  if (!rustig) loop($('p-nu'), dt => { if (stil) return; nu += dt * 1.1; if (nu > 6) { stil = true; nu = 0; } teken(); });

  /* ---- wandelen naar Andromeda ---- */
  function wandel() {
    const kmu = +$('loop-v').value, d = M.nuSchuif(kmu / 3.6, 2.5e6), el = $('p-andromeda'), h = 190, w = doek(el, h);
    $('o-loop-v').textContent = kmu === 0 ? 'niet, je staat stil' : `${Math.abs(kmu)} km/u, ${kmu > 0 ? 'ernaartoe' : 'ervandaan'}`;
    const kx = w * 0.72, sch = Math.min(5.2, w * 0.24 / 26), px = 56, r = kmu >= 0 ? 1 : -1;
    let s = streep(0, 158, w * 0.36, 158, 6) + `<g transform="translate(${px} 0) scale(${r} 1)">` + rond(0, 62, 14, K.rood) + streep(0, 78, 0, 116, 15, K.rood) + streep(0, 114, kmu ? 15 : 5, 155, 8, K.rood) + streep(0, 114, kmu ? -13 : -5, 155, 8, K.rood) + streep(0, 84, kmu ? 17 : 6, 108, 6, K.rood) + '</g>';
    s += pad(`M${f1(px + 34)} 96L${f1(kx - Math.min(100, w * 0.2) - 12)} 84`, 'none', 4, K.geel, 'stroke-dasharray="3 9" stroke-linecap="round"');
    s += `<g transform="rotate(-18 ${f1(kx)} 60)">` + `<ellipse cx="${f1(kx)}" cy="60" rx="${f1(Math.min(100, w * 0.2))}" ry="24" fill="#c9d6f5"/><ellipse cx="${f1(kx)}" cy="60" rx="${f1(Math.min(60, w * 0.12))}" ry="13" fill="#e9d9b8"/>` + rond(kx, 60, 8, '#fff6dc') + '</g>';
    s += streep(kx - 27 * sch, 134, Math.min(w - 6, kx + 27 * sch), 134, 5, K.grijs) + streep(kx, 122, kx, 146, 4) + tekst(kx, 172, 'wie stilstaat', { maat: 14.5 });
    if (kmu) s += streep(kx, 134, kx + d * sch, 134, 9, K.geel) + rond(kx + d * sch, 134, 9, K.geel, 4) + tekst(Math.max(60, Math.min(w - 46, kx + d * sch)), 116, `${rondaf(Math.abs(d))} dagen`, { vet: 600 });
    el.innerHTML = s;
    $('loop-tekst').textContent = kmu === 0 ? 'Je staat stil. Jouw ‘nu’ bij Andromeda is hetzelfde moment als voor ieder ander die stilstaat.' : `Jouw nu bij Andromeda ligt ${rondaf(Math.abs(d))} dagen ${kmu > 0 ? 'later' : 'eerder'} dan voor iemand die stilstaat. Draai je om, en het springt ${rondaf(2 * Math.abs(d))} dagen ${kmu > 0 ? 'terug' : 'vooruit'}.`;
  }
  $('loop-v').addEventListener('input', wandel); opnieuw(wandel);
})();
