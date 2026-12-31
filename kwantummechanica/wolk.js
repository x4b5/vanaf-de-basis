/* Waar vind je het elektron van waterstof? Elke stip is een meting aan een nieuw atoom, geloot uit |ψ|² in een plak door het midden.
   Afstanden in bohrstralen (0,0529 nm). Formules: de exacte oplossingen van de vergelijking van Schrödinger voor waterstof. */
(function () {
  'use strict';
  const { $, K, vlak, getal, keuze, lus, rustig, bijMaat } = window.Kw, el = $('p-wolk');
  const T = { // straal van het beeld, |ψ|² (niet genormeerd), grootste waarde, tekst
    '1s': [5.2, (x, z) => Math.exp(-2 * Math.hypot(x, z)), 1, 'De laagste toestand: een bol zonder rand. De kans is het grootst in het midden en neemt naar buiten steeds verder af.'],
    '2s': [12, (x, z) => { const r = Math.hypot(x, z); return (2 - r) ** 2 * Math.exp(-r); }, 4, 'Een kern met een schil eromheen. Op de lege ring daartussen vind je het elektron nooit, maar wel aan beide kanten ervan. Een balletje zou door die ring heen moeten, een golf hoeft dat niet.'],
    '2p': [11, (x, z) => z * z * Math.exp(-Math.hypot(x, z)), .5413, 'Twee wolken en een leeg vlak ertussen. Vraag niet hoe het elektron van boven naar beneden komt: het is geen balletje met een baan.'],
    '3d': [24, (x, z) => { const r2 = x * x + z * z; return (3 * z * z - r2) ** 2 * Math.exp(-2 * Math.sqrt(r2) / 3); }, 95, 'Hoe meer energie, hoe meer patroon. De vorm van zulke wolken bepaalt welke atomen aan elkaar passen, en dus de hele scheikunde.']}; let wat = '1s', stip = [], loopt = false;
  const trek = () => { const [R, f, top] = T[wat]; for (;;) { const x = (Math.random() * 2 - 1) * R, z = (Math.random() * 2 - 1) * R; if (Math.random() * top < f(x, z)) return [x / R, z / R]; } };
  function teken() {
    const [p, B, H] = vlak(el, b => Math.min(b, 460)), S = Math.min(B, H) / 2, R = T[wat][0], cx = B / 2, cy = H / 2; p.fillStyle = K.scherm; p.fillRect(0, 0, B, H);
    p.fillStyle = K.stip; const r = stip.length > 2500 ? 1.3 : stip.length > 400 ? 1.8 : 3; p.globalAlpha = stip.length > 2500 ? .7 : .9; stip.forEach(([x, z]) => { p.beginPath(); p.arc(cx + x * S, cy - z * S, r, 0, 7); p.fill(); }); p.globalAlpha = 1;
    p.fillStyle = K.inkt; p.beginPath(); p.arc(cx, cy, 4, 0, 7); p.fill(); p.font = '600 14px Inter, sans-serif'; p.textBaseline = 'alphabetic'; p.textAlign = 'left'; const maat = wat === '1s' ? .1 : wat === '3d' ? .5 : .2, w = maat / .0529177 / R * S; p.fillRect(14, H - 20, w, 4); p.fillText(`${getal(maat, 1)} nanometer`, 14, H - 28);
    if (!stip.length) { p.textAlign = 'center'; p.fillText('de kern', cx, cy + 24); }
    $('wolk-n').textContent = getal(stip.length); $('wolk-tekst').textContent = stip.length < 300 ? 'Meet eerst een paar honderd atomen en raad welke vorm er ontstaat.' : T[wat][3];
  }
  const vraag = lus(el, () => { if (!loopt) return false; for (let i = 0; i < 25; i++) stip.push(trek()); if (stip.length >= 5000) loopt = false; teken(); return loopt; });
  keuze($('wolk-wat'), 'wolk', w => { wat = w; stip = []; loopt = false; if (rustig()) for (let i = 0; i < 2000; i++) stip.push(trek()); teken(); })('1s');
  $('wolk-een').addEventListener('click', () => { loopt = false; stip.push(trek()); teken(); }); $('wolk-veel').addEventListener('click', () => { if (rustig()) { for (let i = 0; i < 2500; i++) stip.push(trek()); return teken(); } if (stip.length >= 5000) stip = []; loopt = true; vraag(); });
  bijMaat(teken);
})();
