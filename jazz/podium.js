/* De kop: dezelfde twaalf maten in twintig stijlen. De schuif kiest de stijl, een klik op een instrument zet het stil. */
(function () {
  'use strict';
  const { $, rol, tik, teken } = window.Teken, I = window.Instrument, S = window.Stijlen, K = window.Klank;
  const NAAM = { solo: 'melodie', twee: 'tegenstem', drie: 'tegenstem', akk: 'akkoorden', bas: 'bas', slag: 'ritme' }, bus = k => k === 'drie' ? 'twee' : k;
  const el = $('podium'), R = rol($('p-rol')), sch = $('stijl'); let nu = 7, stuk, rolEl = {}, vorige = {}, zaad = 1;
  sch.max = S.STIJL.length - 1; sch.value = nu;
  function groepen(b) { const uit = []; for (const [k, i] of Object.entries(b)) { const g = uit.find(x => x.i === i && i !== 'gitaar'); if (g) g.rollen.push(k); else uit.push({ i, rollen: [k] }); } return uit; }
  function podium() {
    const s = S.STIJL[nu], g = groepen(s.bezet), n = g.length; el.style.setProperty('--n', n); el.dataset.n = n;
    el.innerHTML = g.map(({ i, rollen }) => `<button type="button" class="speler" data-rollen="${rollen.join(' ')}" aria-pressed="${!rollen.some(k => K.stil.has(bus(k)))}"><svg viewBox="-8 -8 216 216" aria-hidden="true">${I.teken(i, rollen[0])}</svg><b>${I.NAMEN[i]}</b><span>${[...new Set(rollen.map(k => NAAM[k]))].join(', ')}</span></button>`).join('');
    rolEl = {}; el.querySelectorAll('.speler').forEach(b => b.dataset.rollen.split(' ').forEach(k => { rolEl[k] = b.querySelector('svg'); }));
  }
  function laat() {
    const s = S.STIJL[nu]; stuk = S.schrijf(s.id, zaad); podium(); $('stijl-jaar').textContent = s.jaar; $('stijl-naam').textContent = s.naam; $('stijl-waar').textContent = s.waar; $('stijl-hoor').textContent = s.hoor; sch.setAttribute('aria-valuetext', `${s.jaar}, ${s.naam}`); R.zet({ noten: stuk.noten, sch: window.Leer.rooster[s.sch] });
  }
  const begin = af => { vorige = {}; K.speel({ blok: n => { if (n) { zaad++; const v = S.schrijf(S.STIJL[nu].id, zaad); volgend = v; return v; } return stuk; }, bij: (t, n) => { if (n > 0 && volgend && stuk !== volgend) { stuk = volgend; vorige = {}; R.zet({ noten: stuk.noten }); } R.tel(t); if (t < 0) return; for (const x of stuk.noten) { if (x.t > t) break; if (x.t > (vorige[x.rol] ?? -1) && t - x.t < .2) { vorige[x.rol] = x.t; tik(rolEl[x.rol], x.rol === 'slag' ? .6 : 1); } } }, weg: af }); }; let volgend = null;
  K.knop($('hoor-stijl'), begin);
  const kies = (n, spelen) => { const liep = $('hoor-stijl').classList.contains('klinkt'); nu = Math.max(0, Math.min(S.STIJL.length - 1, n)); sch.value = nu; if (liep) K.stop(); volgend = null; laat(); if (liep || spelen) $('hoor-stijl').click(); };
  let wacht = 0; sch.addEventListener('input', () => { const liep = $('hoor-stijl').classList.contains('klinkt'); if (liep) K.stop(); nu = +sch.value; volgend = null; laat(); if (liep || wacht) { clearTimeout(wacht); wacht = setTimeout(() => { wacht = 0; $('hoor-stijl').click(); }, 220); } });
  $('vorige').addEventListener('click', () => kies(nu - 1)); $('volgende').addEventListener('click', () => kies(nu + 1));
  el.addEventListener('click', e => { const b = e.target.closest('.speler'); if (!b) return; const uit = b.getAttribute('aria-pressed') === 'true'; b.setAttribute('aria-pressed', !uit); b.dataset.rollen.split(' ').forEach(k => K.demp(bus(k), uit)); });
  teken(() => {}); laat();
  window.Podium = { kies: id => kies(S.STIJL.findIndex(s => s.id === id), true) };
})();
