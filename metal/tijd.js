/* Zet de gebeurtenissen uit gebeurd.js in hun tijdvak: <div class="lijst" data-vak="een">. */
(function () {
  'use strict';
  const S = window.Speler.bij, VLAG = '<svg class="vlag" viewBox="0 0 21 14" role="img" aria-label="Nederlands"><path fill="#c8102e" d="M0 0h21v5H0z"/><path fill="#fff" d="M0 5h21v4H0z"/><path fill="#1e4785" d="M0 9h21v5H0z"/></svg>';
  document.querySelectorAll('.lijst[data-vak]').forEach(el => {
    el.innerHTML = window.GEBEURD[el.dataset.vak].map(([wanneer, wie, wat, waarom, stijl, meer = {}]) => `<article class="feit"><button type="button" class="patchknop" data-stijl="${stijl}" aria-pressed="false" aria-label="Hoor de riff als ${S[stijl].naam}">${window.Patch.svg(S[stijl])}</button><div><p class="wanneer">${wanneer}${meer.nl ? ' ' + VLAG : ''}</p><h4>${wie}</h4><p class="wat">${wat}</p><p>${waarom}</p></div></article>`).join('');
  });
})();
