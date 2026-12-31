/* De kop: dezelfde melodie in drie lagen. Eerst alleen lucht, dan alleen de stemplooien, dan met keel en mond erbij. */
(function () {
  'use strict';
  const T = window.Teken, K = window.Klank, R = window.Reken, { $ } = T, V = R.KLINKER;
  // Vader Jacob, met per noot een klinker
  const LIED = [[57, 1, 'aa'], [59, 1, 'e'], [61, 1, 'aa'], [57, 1, 'o'], [57, 1, 'aa'], [59, 1, 'e'], [61, 1, 'aa'], [57, 1, 'o'], [61, 1, 'ee'], [62, 1, 'ee'], [64, 2, 'oe'], [61, 1, 'ee'], [62, 1, 'ee'], [64, 2, 'oe']].map(([m, d, k]) => [m - 7, d, k === 'o' ? 'oo' : k]), TEL = 0.42;
  const LAAG = [['Alleen lucht', 'Uitgeademde lucht die nergens tegenaan loopt. Je hoort geruis en geen toon. Zo adem je de hele dag.'], ['Met stemplooien', 'Twee plooien hakken de lucht in stootjes. Er is nu een melodie, maar het klinkt als een zoemer. Dit is wat er onder in je keel werkelijk gebeurt.'], ['Met keel en mond', 'De stemplooien maken dezelfde zoemer als bij ‘Met stemplooien’. Die gaat nu door je keel en mond, een buis van ongeveer 17 centimeter, en dat maakt er een stem met klinkers van.']];
  let laag = 0, noot = -1; const st = T.glijder({ f1: 475, f2: 1500 }, teken);
  function teken() { const el = $('p-kop'); el.setAttribute('viewBox', '36 60 440 520'); el.innerHTML = window.Keel.hoofd({ ...st.nu, gloed: laag === 2 && noot >= 0, stil: laag === 0 || noot < 0, lucht: noot >= 0 }) + (noot >= 0 ? T.pijl(272, 572, 0, -46) + (laag ? T.lijn('M252 494q10 -7 20 0t20 0', '#e8402a', 4) : '') : '') + (noot >= 0 && laag === 2 ? [0, 1, 2].map(i => T.lijn(`M${62 - i * 9} ${214 - i * 9}q-10 ${24 + i * 9} 0 ${48 + i * 18}`, T.C.echt, 4)).join('') : ''); }
  function zingen() {
    let begin = []; let t = 0; LIED.forEach(([, d]) => { begin.push(t); t += d * TEL; });
    return { zet(nul, bus) {
      if (laag === 0) { K.speel(bus, geruis(), 44100, { t: nul, v: 0.5, F: K.vorm('e') }); return 2.6; }
      const s = K.stem(bus, { t: nul, v: laag === 1 ? 0.13 : 0.26, kaal: laag === 1, steil: laag === 1 ? 0.9 : 1.05, vib: 0.12, adem: 0.012 });
      return K.zing(s, LIED.map(([m, d, k]) => [m, d, laag === 2 ? { F: K.vorm(k) } : {}]), TEL, nul) + 0.3;
    }, bij(s) { const i = begin.findLastIndex ? begin.findLastIndex(b => b <= s) : begin.filter(b => b <= s).length - 1; if (i !== noot) { noot = Math.max(0, i); if (laag === 2) st.naar({ f1: V[LIED[noot][2]][0], f2: V[LIED[noot][2]][1] }, 110); else teken(); } }, weg() { noot = -1; if (laag === 2) st.naar({ f1: 475, f2: 1500 }); else teken(); } };
  }
  function geruis() { const n = 44100 * 2.5, x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * 0.3 * Math.sin(Math.PI * i / n); return x; }
  const zegt = () => { $('kop-tekst').textContent = LAAG[laag][1]; };
  const zetten = T.keuze($('kop-keuze'), LAAG.map(l => l[0]), i => { K.stop(); laag = i; zegt(); teken(); $('hoor-kop').click(); }, 0);
  K.knop($('hoor-kop'), zingen); zegt(); teken();
})();
