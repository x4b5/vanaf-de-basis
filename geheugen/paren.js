/* De rode draad: tien woordparen die je bovenaan leert, halverwege voor de helft terugvindt en voor de helft herleest, en aan het eind
   (en bij een volgend bezoek) allemaal probeert op te halen. */
(function () {
  'use strict';
  const T = window.Teken, M = window.Model, B = window.Bewaar, { $ } = T;
  const PAREN = [['anker', 'taart'], ['gieter', 'kapitein'], ['sneeuw', 'hamer'], ['piano', 'mosterd'], ['kasteel', 'zeep'], ['tijger', 'envelop'], ['ladder', 'citroen'], ['bril', 'rivier'], ['klok', 'cactus'], ['trein', 'honing']];
  const RECHTS = [4, 0, 7, 2, 9, 5, 1, 8, 3, 6]; // plek van elk tweede woord, zodat de draden kruisen
  const UUR = 3600e3, st = () => B.get('paren') || null;
  const zet = x => B.zet('paren', { ...st(), ...x });

  /* het weefsel: links de eerste woorden, rechts de tweede */
  function weefsel(el, staten, { woorden = false, nu = -1 } = {}) {
    const smal = el.getBoundingClientRect().width < 520, rij = smal ? 25 : 28, b = T.svg(el, rij * 10 + 14), y = i => 20 + i * rij, rand = woorden ? (smal ? 78 : 110) : 14; let t = '';
    PAREN.forEach((p, i) => { if (i !== nu && staten[i]) t += T.draad([rand, y(i)], [b - rand, y(RECHTS[i])], staten[i], smal ? 5 : 6); });
    if (nu >= 0) t += T.draad([rand, y(nu)], [b - rand, y(RECHTS[nu])], 'nu', 7);
    PAREN.forEach((p, i) => { t += T.knoop(rand, y(i), 8) + T.knoop(b - rand, y(RECHTS[i]), 8); if (woorden) t += T.zeg(p[0], rand - 15, y(i) + 5, { anker: 'end' }) + T.zeg(p[1], b - rand + 15, y(RECHTS[i]) + 5); });
    el.innerHTML = t;
  }

  /* één voor één vragen. lijst: nummers van paren. klaar(goed) krijgt een object nummer -> goed of fout */
  function vraag(doos, lijst, { terug = false, klaar }) {
    const orde = T.schud(lijst), goed = {}; let n = 0;
    doos.innerHTML = `<form class="vraag"><label class="opdracht"><span class="tel"></span><span class="stam"></span><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Het tweede woord"></label><div class="rij"><button type="submit" class="doe">Dit is het</button><button type="button" class="weg">Weet ik niet meer</button></div><p class="nagekeken" aria-live="polite"></p></form>`;
    const form = doos.firstChild, inp = form.querySelector('input'), stam = form.querySelector('.stam'), tel = form.querySelector('.tel'), na = form.querySelector('.nagekeken');
    const stel = () => { tel.textContent = `${n + 1} van ${orde.length}`; stam.textContent = `${PAREN[orde[n]][0]} –`; inp.value = ''; if (n) inp.focus({ preventScroll: true }); };
    const geef = a => { const i = orde[n], ok = M.klopt(a, PAREN[i][1]); goed[i] = ok; if (terug) na.innerHTML = ok ? `Klopt: ${PAREN[i][0]} – <b>${PAREN[i][1]}</b>.` : `Het was ${PAREN[i][0]} – <b>${PAREN[i][1]}</b>.`; if (++n < orde.length) stel(); else { form.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); klaar(goed); } };
    form.addEventListener('submit', e => { e.preventDefault(); if (inp.value.trim()) geef(inp.value); else inp.focus(); });
    form.querySelector('.weg').addEventListener('click', () => geef(''));
    stel(); inp.focus({ preventScroll: true });
  }
  const geleden = ms => { const u = ms / UUR; return u < 1.5 ? ms < 90e3 ? "een minuut" : `${Math.round(ms / 60e3)} minuten` : u < 36 ? `${Math.round(u)} uur` : `${Math.round(u / 24)} dagen`; };

  /* ---- bovenaan: leren, of bij een later bezoek opnieuw ophalen ---- */
  const el = $('p-paren'), doos = $('paren-doos'), knop = $('paren-start'), tekst = $('paren-tekst'); let nu = -1, bezig = false;
  const tekenKop = () => { const s = st(), laatst = s && (s.later?.at(-1) || s.eind); weefsel(el, PAREN.map((_, i) => bezig ? (i < nu ? 'stil' : null) : laatst ? (laatst.goed[i] ? 'vast' : 'kwijt') : 'stil'), { nu, woorden: false }); };
  async function leer() {
    knop.disabled = true; bezig = true; doos.innerHTML = '<p class="scherm" id="paren-scherm" aria-live="off"></p>'; tekst.textContent = 'Kijk alleen. Je hoeft nog niets te doen.';
    for (nu = 0; nu < 10; nu++) { tekenKop(); $('paren-scherm').textContent = PAREN[nu].join(' – '); await T.pauze(3500); }
    nu = -1; bezig = false; doos.innerHTML = ''; const ophaal = T.schud([...Array(10).keys()]).slice(0, 5);
    B.zet('paren', { t0: Date.now(), ophaal }); tekenKop(); tekst.textContent = 'Dat waren ze. Schrijf niets op en lees verder. Halverwege en aan het eind vraag ik ze terug.'; knop.textContent = 'Begin opnieuw'; knop.disabled = false; mid(); eind();
  }
  function kop() {
    const s = st();
    if (s?.eind && Date.now() - (s.later?.at(-1)?.t || s.eind.t) > 4 * UUR) {
      tekst.textContent = `Je bent hier eerder geweest. ${geleden(Date.now() - s.t0)} geleden leerde je tien woordparen. Aan het eind wist je er ${Object.values(s.eind.goed).filter(Boolean).length}. Hoeveel hangen er nu nog?`;
      knop.textContent = 'Haal ze opnieuw op';
    } else if (s) { tekst.textContent = s.eind ? 'Je hebt deze tien paren geleerd en opgehaald. Kom morgen of volgende week terug, dan vraag ik ze nog eens.' : 'Je hebt de tien paren gezien. Lees verder, ik vraag ze straks terug.'; knop.textContent = 'Begin opnieuw'; }
    else tekst.textContent = 'Tien paren, elk drieënhalve seconde. Samen duurt het ruim een halve minuut.';
    tekenKop();
  }
  knop.addEventListener('click', () => {
    if (knop.textContent !== 'Haal ze opnieuw op') return leer();
    knop.disabled = true; vraag(doos, [...Array(10).keys()], { klaar: goed => { const s = st(); zet({ later: [...(s.later || []), { t: Date.now(), goed }] }); knop.disabled = false; doos.innerHTML = ''; const n = Object.values(goed).filter(Boolean).length; tekst.textContent = `${n} van de tien goed. Een rode draad is een paar dat je nog weet, een grijze een paar dat je kwijt bent.`; knop.textContent = 'Begin opnieuw'; tekenKop(); uitslag(); } });
  });

  /* ---- halverwege: vijf ophalen, vijf herlezen ---- */
  const mdoos = $('mid-doos'), mtekst = $('mid-tekst');
  function mid() {
    const s = st(); mdoos.innerHTML = '';
    if (!s) { mtekst.innerHTML = 'Je hebt de tien paren bovenaan overgeslagen. <a href="#begin">Leer ze alsnog</a>, het kost een minuut, en kom dan hier terug.'; return; }
    if (s.mid) { const n = Object.values(s.mid).filter(Boolean).length; mtekst.textContent = `Je haalde er ${n} van de vijf zelf op en herlas de andere vijf. Welke groep beter blijft hangen, zie je aan het eind.`; return; }
    mtekst.textContent = `Je leerde ze ${geleden(Date.now() - s.t0)} geleden. Vijf ervan haal je nu zelf op. De andere vijf krijg je gewoon nog eens te zien.`;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'doe'; b.textContent = 'Begin'; mdoos.append(b);
    b.addEventListener('click', () => vraag(mdoos, s.ophaal, { terug: true, klaar: async goed => {
      await T.pauze(1800); const lees = [...Array(10).keys()].filter(i => !s.ophaal.includes(i)); mdoos.innerHTML = '<p class="scherm"></p>'; mtekst.textContent = 'Nu de andere vijf. Alleen lezen.';
      await T.pauze(700); for (const i of T.schud(lees)) await T.toon(mdoos.firstChild, [PAREN[i].join(' – ')], 4000, 250);
      zet({ mid: goed }); mid();
    } }));
  }

  /* ---- aan het eind: alle tien ---- */
  const edoos = $('eind-doos'), etekst = $('eind-tekst'), esvg = $('p-eind');
  function eind() {
    const s = st(); edoos.innerHTML = ''; esvg.toggleAttribute('hidden', !s?.eind);
    if (!s) { etekst.innerHTML = 'Je hebt de tien paren bovenaan overgeslagen. <a href="#begin">Leer ze alsnog</a>.'; return; }
    if (s.eind) return uitslag();
    etekst.textContent = s.mid ? 'Tien paren, zonder hulp.' : 'Tien paren, zonder hulp. Je hebt de ronde halverwege overgeslagen, dus er valt straks niets te vergelijken.';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'doe'; b.textContent = 'Haal ze op'; edoos.append(b);
    b.addEventListener('click', () => vraag(edoos, [...Array(10).keys()], { klaar: goed => { zet({ eind: { t: Date.now(), goed } }); edoos.innerHTML = ''; esvg.removeAttribute('hidden'); uitslag(); kop(); } }));
  }
  function uitslag() {
    const s = st(); if (!s?.eind) return; const l = s.later?.at(-1) || s.eind, som = lijst => lijst.filter(i => l.goed[i]).length;
    weefsel(esvg, PAREN.map((_, i) => l.goed[i] ? 'vast' : 'kwijt'), { woorden: true });
    const tot = som([...Array(10).keys()]); let t = `Na ${geleden(l.t - s.t0)} weet je er nog ${tot} van de tien. Een rode draad is een paar dat je nog weet, een grijze een paar dat je kwijt bent.`;
    if (s.mid) { const a = som(s.ophaal), h = tot - a; t += ` Van de vijf die je halverwege zelf ophaalde ${a}, van de vijf die je herlas ${h}. ` + (l === s.eind ? 'Zo kort na het leren scheelt dat vaak weinig. Het verschil hoort pas na dagen te komen. Kom over een paar dagen terug, dan staat de vraag bovenaan klaar.' : a > h ? 'Dat past bij het onderzoek: wat je zelf ophaalt, blijft beter hangen dan wat je herleest.' : 'In het onderzoek bleef juist beter hangen wat mensen zelf hadden opgehaald. Met vijf woorden per groep kan jouw uitkomst makkelijk toeval zijn.'); }
    etekst.textContent = t;
  }
  T.opnieuw(tekenKop); kop(); mid(); eind(); T.opnieuw(uitslag);
  window.Paren = { st, geleden };
})();
