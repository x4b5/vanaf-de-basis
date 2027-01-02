/* De boorkern: acht lagen onder een ding. Schuif naar beneden en de boor legt laag na laag bloot. */
(function () {
  'use strict';
  const { INKT, LAGEN, $, tekst, vak, stip, lijn, regels, doek, dobbel, schuif, keuze } = window.Boor;
  const ICOON = {
    koffie: '<path d="M-46-52h80v34a26 26 0 0 1-26 26h-28a26 26 0 0 1-26-26z" fill="#fff" stroke="#2a1420" stroke-width="4"/><path d="M34-42h10a13 13 0 0 1 0 26H34" fill="none" stroke="#2a1420" stroke-width="4"/><ellipse cx="-6" cy="-52" rx="40" ry="8" fill="#5b3420" stroke="#2a1420" stroke-width="4"/><path d="M-20-70q-8-9 0-18t0-16M6-70q-8-9 0-18t0-16" fill="none" stroke="#a08d98" stroke-width="4" stroke-linecap="round"/>',
    boterham: '<path d="M-44 6v-52a26 22 0 0 1 14-40h60a26 22 0 0 1 14 40V6z" fill="#f3d9a4" stroke="#8a5320" stroke-width="7" stroke-linejoin="round"/><g fill="#c99c58"><circle cx="-18" cy="-52" r="5"/><circle cx="14" cy="-60" r="4"/><circle cx="24" cy="-28" r="5"/><circle cx="-8" cy="-22" r="4"/><circle cx="-26" cy="-14" r="3"/><circle cx="6" cy="-38" r="3"/></g>',
    telefoon: '<rect x="-30" y="-100" width="60" height="108" rx="11" fill="#2a1420"/><rect x="-24" y="-92" width="48" height="90" rx="4" fill="#bfe3ff"/><g><rect x="-17" y="-84" width="13" height="13" rx="3" fill="#ff8a2b"/><rect x="4" y="-84" width="13" height="13" rx="3" fill="#3f9d4f"/><rect x="-17" y="-64" width="13" height="13" rx="3" fill="#7d3cc4"/><rect x="4" y="-64" width="13" height="13" rx="3" fill="#d8334a"/></g>',
    ring: '<circle cx="0" cy="-28" r="32" fill="none" stroke="#2a1420" stroke-width="19"/><circle cx="0" cy="-28" r="32" fill="none" stroke="#f0b429" stroke-width="12"/><path d="M-26-46a32 32 0 0 1 20-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
    jij: '<circle cx="0" cy="-80" r="20" fill="#ffd9b8" stroke="#2a1420" stroke-width="4"/><path d="M-38 6v-24a30 30 0 0 1 30-30h16a30 30 0 0 1 30 30V6z" fill="#ffd23f" stroke="#2a1420" stroke-width="4"/>',
    eigen: '<path d="M-42-54L0-74l42 20V-8L0 12l-42-20z" fill="#fff" stroke="#2a1420" stroke-width="4" stroke-linejoin="round"/><path d="M-42-54L0-34l42-20M0-34v46" fill="none" stroke="#2a1420" stroke-width="4" stroke-linejoin="round"/>'
  };
  /* tekent een kern. lagen: [null, [kop, uitleg]|null × 8], diep: hoeveel lagen er al bloot liggen, aan: gekozen laag */
  function teken(svg, lagen, { diep = 8, aan = 0, icoon = 'eigen', leeg = false } = {}) {
    const B0 = svg.clientWidth, smal = B0 < 560, h = smal ? 58 : 54, top = 134, b = doek(svg, top + 8 * h + 34), kb = smal ? 78 : 150, x = smal ? 10 : Math.max(10, Math.min(200, b * .22, b - 545)), rond = smal ? 9 : 14, tx = x + kb + (smal ? 22 : 40), ruim = b - tx - 8;
    let s = `<g transform="translate(${x + kb / 2} ${top - 6})">${ICOON[icoon]}</g>`;
    for (let k = 8; k >= 1; k--) {
      const y = top + (8 - k) * h, L = LAGEN[k], open = 8 - k < diep, heb = lagen[k], kl = open ? (heb ? L.kleur : '#fff') : '#e6dfe6', dob = dobbel(k * 77);
      s += `<g data-laag="${open ? k : 0}" ${open ? 'style="cursor:pointer"' : ''}>`;
      const vorm = `M${x} ${y}v${h}a${kb / 2} ${rond} 0 0 0 ${kb} 0v${-h}a${kb / 2} ${rond} 0 0 1 ${-kb} 0z`;
      s += `<path d="${vorm}" fill="${kl}" ${open && !heb ? 'stroke="#8d7a86" stroke-width="2" stroke-dasharray="6 6"' : `stroke="${INKT}" stroke-width="${aan === k ? 4 : 1.5}"`}/>`;
      if (open && heb) { for (let i = 0; i < 16; i++) { const px = x + 10 + dob() * (kb - 20), py = y + 16 + dob() * (h - 14); s += stip(px, py, 1.5 + dob() * 3, dob() > .5 ? '#ffffff66' : '#2a142033'); } s += vak(x + 6, y + rond * .7, 7, h - 2, '#ffffff55') + vak(x + kb - 16, y + rond * .7, 16, h - 2, '#2a142022'); }
      if (open) {
        const my = y + h / 2 + 8; if (aan === k) s += vak(tx - 12, y + 6, b - tx + 10, h - 4, '#fff', `rx="10" stroke="${INKT}" stroke-width="2"`);
        s += lijn([[x + kb + 4, my], [tx - 14, my]], INKT, 2);
        const r = heb ? regels(heb[0], ruim, 16, 600).slice(0, 2) : [leeg ? 'nog niets gekozen' : 'niet nodig voor dit ding'];
        const op = smal || r.length > 1 ? [L.naam] : [`${L.naam}, ${L.toen}`];
        const y0 = my - (r.length * 19 + 17) / 2 + 13; s += tekst(tx, y0, op[0], { maat: 14.5 }); r.forEach((q, i) => { s += tekst(tx, y0 + 19 * (i + 1), q, { vet: heb ? 600 : 400 }); });
      }
      s += '</g>';
    }
    const by = top + diep * h; s += `<g>${lijn([[x - 6, by + 4], [x + kb + 6, by + 4]], INKT, 5)}</g>`;
    svg.innerHTML = s;
  }
  window.Kern = { teken };

  let ding = 'koffie', gekozen = 8;
  const beeld = () => {
    const diep = +$('diep').value, D = window.DINGEN[ding]; gekozen = Math.max(gekozen, 9 - diep); const L = LAGEN[gekozen], heb = D.lagen[gekozen];
    teken($('p-kern'), D.lagen, { diep, aan: gekozen, icoon: ding });
    $('o-diep').textContent = LAGEN[9 - diep].toen;
    $('kern-kop').textContent = `${L.naam}: ${heb ? heb[0].charAt(0).toLowerCase() + heb[0].slice(1) : 'niet nodig'}`;
    $('kern-uit').textContent = heb ? heb[1] : ding === 'ring' && gekozen === 5 ? 'Goud ontstaat en verzamelt zich zonder dat er leven aan te pas komt. De mensen die er een ring van maken en hem dragen, horen bij de lagen erboven.' : 'Een ring kun je met de hand maken. Dat deden mensen al duizenden jaren voor er fabrieken waren.';
    $('kern-vak').style.borderColor = L.kleur;
  };
  keuze('dingen', Object.entries(window.DINGEN).map(([k, d]) => [k, d.naam]), ding, k => { ding = k; beeld(); });
  $('diep').addEventListener('input', () => { gekozen = 9 - +$('diep').value; });
  $('p-kern').addEventListener('click', e => { const g = e.target.closest('[data-laag]'); if (g && +g.dataset.laag) { gekozen = +g.dataset.laag; beeld(); } });
  schuif('diep', beeld);

  // onderaan de pagina: een eigen ding, uit materialen opgebouwd
  const S = window.STOFFEN, aan = new Set();
  const VAST = [null, ['Waterstof om sterren van te maken', 'Zonder de waterstof van de oerknal waren er geen sterren gekomen, en dus ook geen andere atomen.'], ['De sterren die de atomen maakten', 'Alles op aarde wat geen waterstof of helium is, komt uit een ster of uit wat een ster achterliet.'], ['Atomen uit dode sterren', 'Koolstof, zuurstof en bijna alle andere atomen in je ding zijn in en door sterren gemaakt.'], ['Een planeet om op te staan', 'Het ding en jij hebben allebei een bodem nodig, en stoffen die in de aardkorst bij elkaar zijn gekomen.'], null, null, null, null];
  function eigen() {
    const l = VAST.slice(), naam = ($('zelf-naam').value.trim() || 'jouw ding').slice(0, 40);
    for (let k = 1; k <= 8; k++) { const t = [...aan].filter(m => S[m][k]).map(m => S[m][k]), n = [...aan].filter(m => S[m][k]).map(m => S[m].naam); if (t.length) l[k] = [n.length > 1 ? `Nodig voor ${n.length} van je stoffen` : `Nodig voor: ${n[0]}`, t.join(' ')]; }
    if (!aan.size) l[1] = l[2] = l[3] = l[4] = null;
    teken($('p-zelf'), l, { diep: 8, leeg: !aan.size });
    const ul = $('zelf-uit'); ul.replaceChildren();
    if (!aan.size) { const p = document.createElement('p'); p.textContent = 'Vink aan waar je ding van gemaakt is. Dan vult de kern zich.'; ul.append(p); return; }
    const n = l.filter(Boolean).length, p = document.createElement('p'); p.className = 'uitkomst'; p.textContent = `Voor ${naam} zijn ${n} van de 8 lagen nodig. De jongste laag is: ${LAGEN[l.reduce((a, q, i) => q ? i : a, 0)].naam.toLowerCase()}.`; ul.append(p);
    for (let k = 8; k >= 1; k--) if (l[k] && l[k][1]) { const q = document.createElement('p'), b = document.createElement('b'); b.textContent = LAGEN[k].naam + '. '; q.append(b, l[k][1]); q.style.borderLeft = `8px solid ${LAGEN[k].kleur}`; ul.append(q); }
  }
  $('stoffen').innerHTML = Object.entries(S).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false">${v.naam}</button>`).join('');
  $('stoffen').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; aan.has(k) ? aan.delete(k) : aan.add(k); b.setAttribute('aria-pressed', aan.has(k)); eigen(); });
  schuif('zelf-naam', eigen);
})();
