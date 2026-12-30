/* Rekent uit welke foto een camera van het tafereel maakt. Eén verborgen WebGL-doek doet het werk voor alle beelden op de pagina.
   Onscherpte: c = f² / (N (s - f)) · |d - s| / d, de dunne lens. Beweging: snelheid maal sluitertijd. Helderheid: EV = log2(N² / t).
   Ruis: het aantal elektronen per beeldpunt, met de spreiding van losse deeltjes (de wortel) plus 2,5 elektron uitleesruis. */
(function () {
  'use strict';
  const T = window.Tafereel, F = 50, SENSOR = 36, KMH = 18; // lens en sensorbreedte in mm, snelheid van de fietser
  const LICHT = { zon: { ev: 15, tint: [1.06, 1, 0.9] }, bewolkt: { ev: 12, tint: [0.97, 1, 1.05] }, schemer: { ev: 8, tint: [0.92, 0.96, 1.16] }, avond: { ev: 5, tint: [0.72, 0.86, 1.32] } };
  const LAMP = 7.2, VOL = 50000; // EV van de lampen; elektronen in een vol beeldpunt bij ISO 100

  // onscherptevlek op de sensor in mm, voor iets op d meter als je scherpstelt op s meter
  const vlek = (N, s, d, f = F) => f * f / (N * (s * 1000 - f)) * Math.abs(d - s) / d * 1000 / 1000;
  const evStand = (N, t, iso = 100) => Math.log2(N * N / t) - Math.log2(iso / 100);
  // afwijking in stops: 0 is goed belicht, min is te donker
  const afwijking = o => LICHT[o.licht].ev - evStand(o.N, o.t, o.iso);
  // fietser: weg op de sensor in delen van de beeldbreedte
  const veeg = (t, d = 5) => KMH / 3.6 * t * F / (d * 1000) * 1000 / SENSOR;
  // trillen uit de hand: ongeveer 1,5 mm per seconde op de sensor (0,03 mm bij 1/50), na een halve seconde groeit het trager
  const trilling = (t, statief) => statief ? 0 : 1.5 / SENSOR * (t < 0.5 ? t : 0.5 * Math.sqrt(t / 0.5));

  const KOP = '#version 300 es\n', PUNT = KOP + 'in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p, 0., 1.); }';
  const STUK = KOP + `precision highp float; precision highp sampler2D;
  in vec2 v; out vec4 uit;
  uniform sampler2D lucht, gevels, gevelsL, grond, draad, draadL, fiets, fietsL, tulp;
  uniform float r[5], maak, lamp, schud, weg, plek, vol, korrel, zaad, brand, N, bladen, gelijk; uniform vec3 tint; uniform vec2 maat;
  const float G = 2.39996323, AS = 1.5;
  float h(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float normaal(vec2 p){ return sqrt(-2.*log(max(1e-5, h(p))))*cos(6.2831853*h(p+71.7)); }
  // plek j van n in de lensopening: rond als hij helemaal open is, daarna een zevenhoek van lamellen
  vec2 opening(float j, float n){ float a = j*G, q = sqrt((j+.5)/n), s = 6.2831853/7.; float k = mix(1., cos(s*.5)/cos(mod(a, s)-s*.5), bladen); return vec2(cos(a), sin(a)*AS)*q*k; }
  vec2 tril(float u){ return schud*vec2(u+.25*sin(u*9.), AS*(.6*sin(u*5.+1.)-.5+.3*u)); }
  float trap(float straal, float n){ return max(0., log2(max(1., straal*1536.*1.7725/sqrt(n)))); }
  // één laag: gemiddelde over de lensopening en over de sluitertijd
  void laag(sampler2D a, sampler2D b, bool licht, float straal, inout vec3 k, float fel){
    float n = clamp(ceil((straal+schud)*1536.*2.2), 1., 80.), m = trap(straal+schud*.4, n); vec4 s = vec4(0.); vec3 l = vec3(0.);
    for (float j = 0.; j < n; j++){ float u = fract(j*.61803+.5)-.5; vec2 q = v + opening(j, n)*straal + tril(u); s += textureLod(a, q, m); if (licht) l += textureLod(b, q, m).rgb; }
    s /= n; l /= n; k = k*(1.-s.a) + s.rgb*tint*maak + l*lamp*fel; }
  void main(){
    vec3 k = vec3(0.); float n;
    { float s = r[4]; n = clamp(ceil(s*1536.), 1., 24.); vec3 q = vec3(0.); for (float j = 0.; j < n; j++) q += textureLod(lucht, clamp(v+opening(j, n)*s+tril(fract(j*.618)-.5), .001, .999), trap(s, n)).rgb; k = q/n*maak*mix(vec3(1.), tint, .35)*1.25; }
    laag(gevels, gevelsL, true, r[3], k, 1.);
    { float d = 1.2*1.38889/max(.002, v.y/AS-.33333), s = gelijk > .5 ? r[3] : brand*abs(d-plek)/d*.5; n = clamp(ceil((s+schud)*1536.*1.6), 1., 48.); vec4 q = vec4(0.); for (float j = 0.; j < n; j++) q += textureLod(grond, v+opening(j, n)*s+tril(fract(j*.618)-.5), trap(s+schud*.4, n)); q /= n; k = k*(1.-q.a)+q.rgb*tint*maak; }
    laag(draad, draadL, true, r[2], k, 6.);
    { // de fietser rijdt tijdens de belichting; wat buiten beeld valt, telt wel mee in de tijd
      float bereik = min(weg, 2.6), deel = weg > 0. ? bereik/weg : 1.; n = clamp(ceil((r[1]+schud)*1536.*2.2+bereik*420.), 1., 200.); float m = max(trap(r[1], n), max(0., log2(max(1., bereik*1536./n))-.3)); vec4 s = vec4(0.); vec3 l = vec3(0.);
      float ruit = h(gl_FragCoord.xy)*min(1., bereik*6.);
      for (float j = 0.; j < n; j++){ float u = (j+.5*(1.-ruit)+ruit*.99)/n-.5; vec2 q = v + opening(mod(j*37., n), n)*r[1] + tril(u) - vec2(u*bereik, 0.); s += textureLod(fiets, q, m); l += textureLod(fietsL, q, m).rgb; }
      s *= deel/n; l *= deel/n; k = k*(1.-s.a) + s.rgb*tint*maak + l*lamp*36.; }
    laag(tulp, tulp, false, r[0], k, 0.);
    if (vol > 0.) { vec2 c = floor(gl_FragCoord.xy/korrel)+zaad; vec3 e = min(k, vec3(8.))*vol; e += sqrt(e+6.25)*vec3(normaal(c), normaal(c+19.3), normaal(c+53.1)); k = max(vec3(0.), e/vol); }
    k = mix(k, 1.-exp(-(k-.7)/.3)*.3, step(.7, k)); // de laatste halve stop loopt zacht naar wit
    uit = vec4(mix(k*12.92, 1.055*pow(max(k, 1e-5), vec3(1./2.4))-.055, step(.0031308, k)), 1.); }`;

  const doek = document.createElement('canvas'); let gl = null, U = {}, tex = {}, klaar = false;
  function begin() {
    gl = doek.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true }); if (!gl) return false;
    const p = gl.createProgram(); for (const [s, b] of [[gl.VERTEX_SHADER, PUNT], [gl.FRAGMENT_SHADER, STUK]]) { const x = gl.createShader(s); gl.shaderSource(x, b); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['r', 'maak', 'lamp', 'schud', 'weg', 'plek', 'vol', 'korrel', 'zaad', 'brand', 'bladen', 'gelijk', 'tint', 'maat'].forEach(n => { U[n] = gl.getUniformLocation(p, n); });
    const [g, gL] = T.gevels(), [d, dL] = T.lampjes(), [f, fL] = T.fietser(); tex = {}; let i = 1;
    const zet = (naam, beeld, plek) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + plek); gl.bindTexture(gl.TEXTURE_2D, t); vul(beeld); for (const [q, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, w); gl.uniform1i(gl.getUniformLocation(p, naam), plek); return t; };
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    Object.entries({ gevels: g, gevelsL: gL, grond: T.grond(), draad: d, draadL: dL, fiets: f, fietsL: fL, tulp: T.tulpen() }).forEach(([n, b]) => zet(n, b, i++));
    gl.uniform1i(gl.getUniformLocation(p, 'lucht'), 0); for (const n of Object.keys(LICHT)) tex[n] = zet('lucht', T.lucht(n), 0); return true;
  }
  function vul(beeld) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, beeld); gl.generateMipmap(gl.TEXTURE_2D); }
  try { klaar = begin(); } catch (e) { console.warn(e); }
  if (!klaar) document.documentElement.classList.add('geen-gl');
  const later = new Set(); doek.addEventListener('webglcontextlost', e => { e.preventDefault(); klaar = false; }); doek.addEventListener('webglcontextrestored', () => { try { klaar = begin(); later.forEach(f => f()); } catch (e) { console.warn(e); } });

  // een beeld dat nog ver buiten het scherm staat, wordt pas berekend als de lezer in de buurt komt
  const wacht = new Map(), RAND = 300, dichtbij = c => { const r = c.getBoundingClientRect(); return r.bottom > -RAND && r.top < innerHeight + RAND; };
  const kijker = 'IntersectionObserver' in window && new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; kijker.unobserve(e.target); const o = wacht.get(e.target); if (o) foto(e.target, o); }), { rootMargin: RAND - 20 + 'px' });

  /* foto(doek, o): o = { N, t, iso, scherp (m), licht, statief, ruis, schaal }. gat: overal dezelfde vlek, in delen van de beeldbreedte */
  function foto(naar, o) {
    if (!klaar) return false; if (kijker && naar.isConnected && !dichtbij(naar)) { wacht.set(naar, o); kijker.observe(naar); return true; } wacht.delete(naar); const br = Math.round((o.breed || naar.clientWidth * Math.min(1.6, devicePixelRatio || 1)) * (o.schaal || 1)); if (br < 8) return false; const ho = Math.round(br / 1.5), L = LICHT[o.licht], A = T.AFSTAND, st = evStand(o.N, o.t, o.iso);
    if (doek.width !== br || doek.height !== ho) { doek.width = br; doek.height = ho; } gl.viewport(0, 0, br, ho); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[o.licht]);
    const s = o.scherp || 1.5, R = d => o.gat != null ? o.gat / 2 : vlek(o.N, s, d) / SENSOR / 2;
    gl.uniform1fv(U.r, [A.tulpen, A.fietser, A.lampjes, A.gevels, A.lucht].map(R)); gl.uniform1f(U.brand, vlek(o.N, s, 1e9) / SENSOR); gl.uniform1f(U.gelijk, o.gat != null ? 1 : 0); gl.uniform1f(U.plek, s);
    gl.uniform1f(U.maak, 2 ** (L.ev - st)); gl.uniform1f(U.lamp, 14 * 2 ** (LAMP - 4 - st)); gl.uniform3fv(U.tint, L.tint); gl.uniform1f(U.schud, trilling(o.t, o.statief)); gl.uniform1f(U.weg, o.stil ? 0 : veeg(o.t));
    gl.uniform1f(U.vol, o.ruis === false ? 0 : VOL * 100 / o.iso); gl.uniform1f(U.korrel, Math.max(1, br / 900)); gl.uniform1f(U.zaad, o.zaad || 3); gl.uniform1f(U.bladen, o.gat != null ? 0 : Math.min(1, Math.max(0, Math.log2(o.N / 1.4) / 1.5))); gl.uniform2f(U.maat, br, ho);
    gl.drawArrays(gl.TRIANGLES, 0, 3); if (naar.width !== br || naar.height !== ho) { naar.width = br; naar.height = ho; }
    const c = naar.getContext('2d'); c.save(); if (o.omgekeerd) { c.translate(br, ho); c.rotate(Math.PI); } c.drawImage(doek, 0, 0); c.restore(); return true;
  }

  // schuifstanden in hele stops, met de namen die op een camera staan
  const N_ = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16], T_ = ['1/4000', '1/2000', '1/1000', '1/500', '1/250', '1/125', '1/60', '1/30', '1/15', '1/8', '1/4', '1/2', '1', '2', '4', '8', '15', '30'], I_ = [100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600];
  const $ = id => document.getElementById(id), nl = (n, d = 0) => Number(n).toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d });
  window.Foto = { foto, vlek, veeg, trilling, afwijking, evStand, LICHT, SENSOR, VOL, later, $, nl, klaar: () => klaar,
    N: i => Math.SQRT2 ** (i + 1), nNaam: i => 'f/' + String(N_[i]).replace('.', ','), t: i => 2 ** (i - 12), tNaam: i => T_[i] + ' s', iso: i => I_[i], N_, T_, I_ };
})();
