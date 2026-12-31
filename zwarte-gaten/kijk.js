/* Het venster bovenaan. De videokaart volgt voor elk beeldpunt een lichtstraal terug in de tijd, met de vergelijking van Schwarzschild.
   Eenheid: de horizonstraal is 1. In die eenheid is x'' = -1,5 h² x / |x|⁵ precies de baan van licht (h is het impulsmoment).
   De toeschouwer hangt stil op afstand r0. Zijn eigen meetlat en klok zitten in de beginrichting: 1/√(1 - 1/r0). */
(function () {
  'use strict';
  const { $, nu, bij, rondaf, getal, lengte, keuze } = window.Gat, el = $('kijk');
  const stand = { azimut: 0.4, schijf: true, raster: true, om: false };
  const SCHADUW = `precision highp float;
  uniform vec2 maat; uniform float r0, hoek, azi, schijf, raster, om, beeld, cel; float nevel = 0., wit = 0.;
  float ruis(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float zacht(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(ruis(i), ruis(i+vec2(1,0)), f.x), mix(ruis(i+vec2(0,1)), ruis(i+vec2(1,1)), f.x), f.y); }
  vec3 hemel(vec3 d, float px){
    float b = asin(clamp(d.y, -1., 1.)), l = atan(d.x, d.z) + azi;
    vec3 k = mix(vec3(.16,.23,.66), vec3(.30,.42,.93), .5 + .5*d.y);
    vec3 n = normalize(vec3(.35,.86,-.36)); vec3 q = vec3(sin(l)*cos(b), sin(b), cos(l)*cos(b));
    float m = exp(-pow(dot(q, n)/.2, 2.)); float w = zacht(vec2(atan(q.x,q.z)*7., q.y*9.))*.6 + zacht(vec2(atan(q.x,q.z)*19., q.y*23.))*.4;
    nevel = m*(.25+.95*w);
    for (int i = 0; i < 2; i++){ float s = i == 0 ? 26. : 60.; vec2 g = vec2(l*s*.955, b*s); vec2 c = floor(g); float h = ruis(c + float(i)*17.); if (h > (i==0 ? .93 : .9)) { vec2 v = (fract(g)-.5-.3*(vec2(ruis(c+3.), ruis(c+7.))-.5)); v.x *= cos(b); float str = (i==0 ? .15 : .16); wit = max(wit, step(length(v), str*(i==0 ? .8 : .55))); } }
    if (raster > .5) { float st = 3.14159265/12.; vec2 a = abs(fract(vec2(l, b)/st - .5) - .5)*st; a.x *= cos(b); float dik = max(.0045, px*1.1); float lijn = min(a.x, a.y); wit = max(wit, .5*(1.-smoothstep(dik*.7, dik*1.3, lijn))*smoothstep(1.5,1.35,abs(b))); }
    return k; }
  vec4 gloed(vec3 p, vec3 v, float e){
    float r = length(p); if (r < 3. || r > 12.) return vec4(0);
    float om_ = sqrt(.5/(r*r*r)); vec3 L = -cross(p, v); // het licht loopt andersom dan wij het volgen
    float g = min(2.2, sqrt(1.-1.5/r)/(e*(1.-om_*L.y)));
    float t = pow(3./r, .75)*pow(max(0., 1.-sqrt(3./r)+.04), .25)*1.55;
    float f = atan(p.x, p.z), band = .72 + .28*zacht(vec2(r*5.5, f*1.2 + 9./sqrt(r))) ; 
    float licht = pow(t*g, 3.2)*band*2.3; float warm = clamp(t*g, 0., 1.6);
    vec3 k = mix(vec3(.86,.16,.05), vec3(1.,.52,.0), smoothstep(.25,.75,warm)); k = mix(k, vec3(1.,.86,.42), smoothstep(.7,1.15,warm)); k = mix(k, vec3(1.,.99,.93), smoothstep(1.1,1.5,warm));
    float dek = smoothstep(3.,3.25,r)*smoothstep(12.,9.,r)*clamp(.5+licht, 0., .97);
    return vec4(k*clamp(.5+licht*.55, .45, 1.12), dek); }
  void main(){
    vec2 s = (gl_FragCoord.xy*2. - maat)/min(maat.y, maat.x*1.0)*beeld;
    vec3 rad = vec3(0., sin(hoek), cos(hoek)), zij = vec3(1.,0.,0.), op = cross(rad, zij); 
    float f0 = 1.-1./r0; vec3 kijk = om > .5 ? rad : -rad; float kant = om > .5 ? -1. : 1.;
    vec3 d = normalize(kijk + s.x*zij*kant + s.y*op); float cr = dot(d, rad); vec3 dw = d - cr*rad;
    vec3 x = rad*r0, v = cr*rad + dw/sqrt(f0); // E = 1
    vec3 h = cross(x, v); float h2 = dot(h, h); vec3 kleur = vec3(0); float over = 1.; bool weg = false; float ver = max(40., r0*1.6);
    for (int i = 0; i < 340; i++){
      float r = length(x); if (r < 1.004) break; if (r > ver && dot(x, v) > 0.) { weg = true; break; }
      float dt = clamp(.075*r, .012, 2.) ; if (r < 2.4) dt = min(dt, .045); if (r0 < 1.6 && r < r0*1.02) dt = min(dt, .02);
      vec3 a = -1.5*h2*x/(r*r*r*r*r), y = x + v*dt + .5*a*dt*dt; float q = length(y); vec3 a2 = -1.5*h2*y/(q*q*q*q*q), w = v + .5*(a+a2)*dt;
      if (schijf > .5 && x.y*y.y < 0.) { float u = x.y/(x.y-y.y); vec4 g = gloed(mix(x, y, u), mix(v, w, u), sqrt(f0)); kleur += over*g.rgb*g.a; over *= 1.-g.a; }
      x = y; v = w; }
    vec3 nd = normalize(v);
    float px = 2.*beeld/min(maat.x, maat.y);
    // zeefdruk: elke kleur is een inkt, de overgang tussen twee inkten bestaat uit stippen
    vec2 c1 = mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/cel, c2 = mat2(.9659,.2588,-.2588,.9659)*gl_FragCoord.xy/cel;
    float s1 = .5 - .25*(cos(6.2832*c1.x)+cos(6.2832*c1.y)), s2 = .5 - .25*(cos(6.2832*c2.x)+cos(6.2832*c2.y));
    vec3 inkt = vec3(.06,.05,.17), blauw = vec3(.18,.27,.80), licht = vec3(.40,.53,.98), roze = vec3(1.,.52,.74), papier = vec3(1.,.953,.855);
    vec3 grond = inkt;
    if (weg) { hemel(nd, px); grond = mix(blauw, licht, step(s1, .12 + .5*(.5+.5*nd.y))); grond = mix(grond, roze, step(s2, nevel*1.15)); grond = mix(grond, papier, wit > .8 ? 1. : wit*1.5); }
    float dek = 1. - over; vec3 druk = grond;
    if (dek > .02) { float l = dot(kleur, vec3(.42,.5,.08))/dek, t = clamp((l-.13)/.78, 0., 1.)*4., n = floor(t + .08 + .84*s1);
      vec3 vuur = n < .5 ? vec3(.62,.07,.20) : n < 1.5 ? vec3(.90,.20,.14) : n < 2.5 ? vec3(1.,.52,.04) : n < 3.5 ? vec3(1.,.79,.26) : papier;
      druk = mix(grond, vuur, step(s2, dek*1.12 - .04)); }
    float spik = step(.9965, ruis(floor(gl_FragCoord.xy/cel*2.2))); gl_FragColor = vec4(mix(druk, papier, spik*.55*step(.1, length(druk - inkt))), 1.); }`;

  let gl = null, plek = {}, wacht = 0, straks = 0;
  function begin() {
    gl = el.getContext('webgl', { antialias: false, preserveDrawingBuffer: true }); if (!gl) return false;
    const maak = (soort, bron) => { const s = gl.createShader(soort); gl.shaderSource(s, bron); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram(); gl.attachShader(p, maak(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }')); gl.attachShader(p, maak(gl.FRAGMENT_SHADER, SCHADUW)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('koppelen mislukt'); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['maat', 'r0', 'hoek', 'azi', 'schijf', 'raster', 'om', 'beeld', 'cel'].forEach(n => { plek[n] = gl.getUniformLocation(p, n); }); return true;
  }
  let ok = false; try { ok = begin(); } catch (e) { console.warn(e); }
  if (!ok) { document.body.classList.add('geen-gl'); }
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); }); el.addEventListener('webglcontextrestored', () => { try { ok = begin(); vraag(); } catch (e) { console.warn(e); } });

  // 0 is ver weg (40 horizonstralen), 1000 is vlak boven de horizon (1,02)
  const afstand = () => 1 + 39 * (0.02 / 39) ** (+$('kijk-r').value / 1000);
  function teken(schaal) {
    wacht = 0; if (!ok || gl.isContextLost()) return; const b = Math.round(el.clientWidth * schaal), h = Math.round(el.clientHeight * schaal); if (!b) return;
    if (el.width !== b || el.height !== h) { el.width = b; el.height = h; } gl.viewport(0, 0, b, h);
    gl.uniform2f(plek.maat, b, h); gl.uniform1f(plek.cel, 5.5 * schaal); gl.uniform1f(plek.r0, afstand()); gl.uniform1f(plek.hoek, Math.max(0.6, +$('kijk-h').value) * Math.PI / 180); gl.uniform1f(plek.azi, stand.azimut);
    gl.uniform1f(plek.schijf, +stand.schijf); gl.uniform1f(plek.raster, +stand.raster); gl.uniform1f(plek.om, +stand.om); gl.uniform1f(plek.beeld, stand.om ? 1.1 : 0.5); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const scherp = () => Math.min(1.5, devicePixelRatio || 1);
  /* tijdens het schuiven grof, daarna scherp */
  function vraag(snel) { zeg(); clearTimeout(straks); if (snel) { if (!wacht) wacht = requestAnimationFrame(() => teken(0.6)); straks = setTimeout(() => teken(scherp()), 180); } else { cancelAnimationFrame(wacht); wacht = requestAnimationFrame(() => teken(scherp())); } }
  function zeg() {
    const r = afstand(), g = nu(), sin = Math.min(1, 1.5 * Math.sqrt(3) / r * Math.sqrt(1 - 1 / r)), a = r >= 1.5 ? Math.asin(sin) : Math.PI - Math.asin(sin), deel = (1 - Math.cos(a)) / 2 * 100;
    $('o-kijk-r').textContent = `${rondaf(r, 3)} horizonstralen`; $('o-kijk-h').textContent = `${$('kijk-h').value} graden`;
    const zwart = `Het gat vult ${deel < 1 ? 'minder dan 1 procent' : `${getal(deel)} procent`} van alles om je heen.`;
    $('kijk-tekst').textContent = `Je hangt ${lengte((r - 1) * g.rs)} boven de horizon. ${zwart} ` + (r > 3 && (stand.om || !stand.schijf) ? '' : r > 12 ? 'De boog boven het gat is de achterkant van de schijf: het licht daarvan buigt eroverheen.' : r > 3 ? 'Je hangt nu boven de schijf, die om je heen doorloopt.' : r > 1.5 ? 'Zo dichtbij kun je niet meer veilig rondjes draaien. Alleen met een motor aan blijf je hier hangen.' : stand.om ? 'Het gat buigt al het licht naar je toe. Daardoor zie je de hele sterrenhemel samengeperst in één cirkel boven je.' : 'Recht voor je is alles zwart. Kijk eens naar buiten.');
  }
  ['kijk-r', 'kijk-h'].forEach(i => $(i).addEventListener('input', () => vraag(true)));
  document.querySelectorAll('[data-kijk]').forEach(k => k.addEventListener('click', () => { const n = k.dataset.kijk; stand[n] = !stand[n]; k.setAttribute('aria-pressed', stand[n]); vraag(); }));
  let pak = null; el.addEventListener('pointerdown', e => { pak = [e.clientX, stand.azimut]; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (!pak) return; stand.azimut = pak[1] + (e.clientX - pak[0]) * 0.004; vraag(true); }); ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, () => { pak = null; }));
  addEventListener('resize', () => vraag()); bij(zeg); vraag();
})();
