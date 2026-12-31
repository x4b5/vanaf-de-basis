/* Eén ritme uit een goedkoop keyboard, op elk tempo. Het patroon is voor deze pagina bedacht en is niet dat van de MT-40. */
(function () {
  'use strict';
  const S = window.Speler, K = window.Klank, { $, doek, lagen, riddimbaan, loop } = window.Teken; let t = 152, a = 'C', prater = false;
  const r = () => K.riddim({ s: 'digitaal', t, a, b: 'acht', w: prater ? ['praat', 1, 1.2] : null }), aan = S.hoor('dig-hoor', 'Het ritme uit het keyboard', () => { S.lus(K.lus(r())); rol(); }), ververs = S.straks(() => { if (aan()) S.lus(K.lus(r())); });
  const teken = () => { const { c, b, h } = doek($('p-dig')); if (b) riddimbaan(c, 0, 0, b, h, lagen(r()), aan() ? S.fase() : -1); }, rol = loop(teken, () => aan());
  const bij = () => { $('o-dig').textContent = `${t} per minuut`; $('dig-tekst').textContent = t > 135 ? 'Rock-’n-roll uit een doosje. Zo bedoelde de fabriek zo’n ritme.' : t > 104 ? 'Tussenin. Het lijkt nu op een popliedje uit 1982.' : t >= 74 ? 'Nu klinkt het als reggae: de bastonen krijgen tijd om na te dreunen en je hoort de korte akkoorden duidelijk op ‘en’. De noten zijn hetzelfde gebleven.' : 'Te langzaam. De noten hangen niet meer aan elkaar.'; document.querySelectorAll('[data-toets]').forEach(b => b.setAttribute('aria-pressed', b.dataset.toets === a)); ververs(); teken(); };
  $('dig-tempo').addEventListener('input', e => { t = +e.target.value; bij(); }); document.querySelectorAll('[data-toets]').forEach(b => b.addEventListener('click', () => { a = b.dataset.toets; if (!aan()) S.tik(K.los('digbas', K.grond(K.akkoord(a)), .4), .9); bij(); })); $('dig-prater').addEventListener('change', e => { prater = e.target.checked; bij(); }); addEventListener('resize', teken); bij();
})();
