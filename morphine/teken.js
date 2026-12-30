/* Gereedschap voor alle proeven op deze pagina. Tekenstijl: gezeefdrukte clubposter, vlakke kleuren onder een spot.
   Elke muzikant heeft overal dezelfde kleur: bas blauw, saxofoon messing, drums rood, stem paars. Grijs is de gitaar die er niet is. */
(function () {
  'use strict';
  const INKT = '#12183a', KLEUR = { bas: '#2f62d9', sax: '#e3a21a', drums: '#d63f4c', stem: '#7d4bc0', gitaar: '#7b8592' }, $ = id => document.getElementById(id);
  const getal = (n, d = 0) => n.toLocaleString('nl-NL', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  const NAMEN = ['c', 'cis', 'd', 'es', 'e', 'f', 'fis', 'g', 'as', 'a', 'bes', 'b'], naam = m => NAMEN[((Math.round(m) % 12) + 12) % 12];
  const doek = el => { const s = Math.min(2, devicePixelRatio || 1), b = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(b * s) || el.height !== Math.round(h * s)) { el.width = Math.round(b * s); el.height = Math.round(h * s); } const c = el.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); c.clearRect(0, 0, b, h); c.lineJoin = c.lineCap = 'round'; return { c, b, h }; };
  const tekst = (c, t, x, y, kleur = INKT, kant = 'left', vet) => { c.fillStyle = kleur; c.textAlign = kant; c.font = `${vet ? 600 : 400} 15px Inter, sans-serif`; c.fillText(t, x, y); c.textAlign = 'left'; };
  // een rij knoppen waarvan er één gekozen is
  function keuze(el, namen, kies, begin) {
    el.innerHTML = Object.entries(namen).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
    const zet = k => [...el.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k)));
    el.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { zet(b.dataset.k); kies(b.dataset.k); } }); zet(begin); return zet;
  }
  const teken = f => { addEventListener('resize', f); f(); };
  window.Teken = { INKT, KLEUR, $, getal, naam, doek, tekst, keuze, teken };
})();
