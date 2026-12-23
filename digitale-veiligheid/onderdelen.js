/* De onderdelen die op meer pagina's staan: afvinken, huischeck, stap voor stap, spelletjes en zoeken.
   Alles wat iemand invult blijft in de browser. Elk blok doet niets als zijn onderdeel niet op de pagina staat. */
/**
 * Eén laatje in de browser voor alles wat de bezoeker invult.
 * Nooit naar een server. Elke lees- en schrijfactie zit in try/catch:
 * in een privévenster of bij geblokkeerde opslag werkt de site gewoon door.
 */
const SLEUTEL = 'digitale-veiligheid-v1';

const VERSIE = 2;
const LEEG = Object.freeze({ versie: VERSIE, huischeck: {}, lijsten: {}, cijfer: null });

/**
 * Oudere vormen van het laatje omzetten naar de huidige.
 * Versie 1 kende het eigen cijfer nog niet. Wie toen de check deed houdt al zijn
 * antwoorden en vinkjes, en krijgt `cijfer: null`: de vraag bereikt hem gewoon opnieuw.
 */
function migreer(data) {
  return { cijfer: null, ...data, versie: VERSIE };
}

/** Een cijfer is 1 tot en met 10, of niets. Al het andere uit het laatje negeren we. */
function schoonCijfer(waarde) {
  return Number.isInteger(waarde) && waarde >= 1 && waarde <= 10 ? waarde : null;
}

function lees() {
  try {
    const ruw = window.localStorage.getItem(SLEUTEL);
    if (!ruw) return { ...LEEG };
    const data = JSON.parse(ruw);
    return migreer({
      huischeck: { ...(data.huischeck ?? {}) },
      lijsten: { ...(data.lijsten ?? {}) },
      cijfer: schoonCijfer(data.cijfer),
    });
  } catch {
    return { ...LEEG };
  }
}

function schrijf(data) {
  try {
    window.localStorage.setItem(SLEUTEL, JSON.stringify(data));
  } catch {
    /* opslag geblokkeerd: de pagina werkt, alleen onthoudt hij niets */
  }
  window.dispatchEvent(new CustomEvent('veilig:gewijzigd', { detail: data }));
  return data;
}

/** Antwoord op huischeck-vraag `nr` (1..10): true = ja, false = nee. */
function zetAntwoord(nr, waarde) {
  const oud = lees();
  return schrijf({ ...oud, huischeck: { ...oud.huischeck, [nr]: waarde } });
}

/** Het cijfer dat de bezoeker zichzelf vooraf geeft (1..10), of null om het te wissen. */
function zetCijfer(waarde) {
  const oud = lees();
  return schrijf({ ...oud, cijfer: schoonCijfer(waarde) });
}

/** Vinkje in lijst `lijst` bij item `id`. */
function zetVinkje(lijst, id, aan) {
  const oud = lees();
  const items = { ...(oud.lijsten[lijst] ?? {}), [id]: aan };
  return schrijf({ ...oud, lijsten: { ...oud.lijsten, [lijst]: items } });
}

function wisAlles() {
  try {
    window.localStorage.removeItem(SLEUTEL);
  } catch {
    /* niets te wissen */
  }
  window.dispatchEvent(new CustomEvent('veilig:gewijzigd', { detail: { ...LEEG } }));
}

/**
 * Per kamer: staat de deur open, dicht, of weten we het niet?
 * Een vinkje in een lijst is het nieuwste bewijs en wint van een "nee" op de huischeck:
 * wie "nee" zei en daarna de stap afvinkt, heeft de deur dichtgedaan.
 */

/**
 * De volgorde waarin je deuren dichtdoet: eerst de voordeur, dan het tweede slot,
 * dan de kluis, dan de rest. Eén lijst, zodat de huischeck en de voorpagina
 * dezelfde eerstvolgende stap noemen.
 */
const BOUWVOLGORDE = [
  'voordeur',
  'tweede-slot',
  'sleutelkluis',
  'onderhoud',
  'tweede-voordeur',
  'brievenbus',
  'sleutels',
  'tuinhek',
  'brandkast',
  'eigendomsakte',
];

function toestandPerKamer(data) {
  return Object.fromEntries(
    KAMERS.map((k) => {
      const antwoorden = VRAGEN.filter((v) => v.kamer === k.id).map((v) => data.huischeck[v.nr]);
      const vinkjes = Object.entries(LIJSTEN).flatMap(([lijst, l]) =>
        l.items.filter((it) => it.kamer === k.id).map((it) => Boolean(data.lijsten[lijst]?.[it.id])),
      );
      if (vinkjes.includes(true)) return [k.id, 'dicht'];
      // "nee" en "weet ik niet" (null) tellen allebei als open deur, net als in de uitslag
      if (antwoorden.includes(false) || antwoorden.includes(null)) return [k.id, 'open'];
      if (antwoorden.includes(true)) return [k.id, 'dicht'];
      return [k.id, 'onbekend'];
    }),
  );
}

/**
 * Hoe ver ben je? `gedaan` telt de kamers die dicht zijn, `open` die het niet zijn,
 * en `volgende` is de eerste open kamer in de bouwvolgorde — met de stap erbij
 * als er een afvinklijst is die hem dekt. Geeft null terug als er nog niets is ingevuld:
 * wie net binnenkomt hoort geen voortgang te zien die hij niet heeft.
 */
function hoeVer(data) {
  const toestand = toestandPerKamer(data);
  const bekend = BOUWVOLGORDE.filter((id) => toestand[id] !== 'onbekend');
  if (!bekend.length) return null;
  const open = BOUWVOLGORDE.filter((id) => toestand[id] === 'open');
  const volgendeId = open[0];
  const k = volgendeId ? kamer(volgendeId) : null;
  const stap = volgendeId
    ? Object.entries(LIJSTEN).flatMap(([lijst, l]) => l.items.filter((it) => it.kamer === volgendeId).map((it) => ({ lijst, it })))[0]
    : null;
  return {
    gedaan: BOUWVOLGORDE.filter((id) => toestand[id] === 'dicht').length,
    open: open.length,
    totaal: BOUWVOLGORDE.length,
    volgende: k
      ? {
          naam: k.naam,
          wat: k.wat,
          stap: stap?.it.stap ?? k.zin,
          href: stap ? `aan-de-slag.html#${stap.lijst}` : `plattegrond.html#${k.anker}`,
        }
      : null,
  };
}

/**
 * Tekening en legenda wijzen naar elkaar: ga je met de muis of met tab over een plek,
 * dan licht hij op beide plekken op. Gebruikt door de plattegrond (kamers) en het fort (delen).
 */
function koppelLegenda(fig, attribuut) {
  const legendaAttribuut = `${attribuut}-legenda`;
  const kies = (naam, id) => fig.querySelector(`[data-${naam}="${id}"]`);

  const licht = (id, aan) => {
    kies(attribuut, id)?.classList.toggle('licht-op', aan);
    kies(legendaAttribuut, id)?.classList.toggle('licht-op', aan);
    // merkteken op de hele tekening: daarmee kan de css al het andere laten wegzakken,
    // zodat de plek waar je op wijst er echt uitspringt
    fig.classList.toggle('iets-licht-op', aan);
  };

  fig.querySelectorAll(`[data-${attribuut}], [data-${legendaAttribuut}]`).forEach((el) => {
    const id = el.getAttribute(`data-${attribuut}`) ?? el.getAttribute(`data-${legendaAttribuut}`);
    el.addEventListener('mouseenter', () => licht(id, true));
    el.addEventListener('mouseleave', () => licht(id, false));
    el.addEventListener('focusin', () => licht(id, true));
    el.addEventListener('focusout', () => licht(id, false));
  });
}

/* ---- Afvinklijst ---- */
{
  document.querySelectorAll('[data-afvinklijst]').forEach((sectie) => {
    const lijst = sectie.dataset.lijst;
    const totaal = Number(sectie.dataset.totaal);
    const vakjes = Array.from(sectie.querySelectorAll('input[data-item]'));
    function toon() {
      const af = vakjes.filter((v) => v.checked).length;
      const rest = vakjes.filter((v) => !v.checked).reduce((n, v) => n + Number(v.dataset.tijd), 0);
      const tekst = sectie.querySelector('[data-stand-tekst]');
      const tijd = sectie.querySelector('[data-tijd-rest]');
      if (tekst) tekst.textContent = af === totaal ? `Alles gedaan (${totaal} van ${totaal})` : `${af} van ${totaal} gedaan`;
      if (tijd) tijd.textContent = rest > 0 ? ` · nog ${rest} min` : '';
      sectie.classList.toggle('klaar', af === totaal);
      vakjes.forEach((v) => {
        const li = v.closest('li');
        li?.classList.toggle('af', v.checked);
        const status = li?.querySelector('[data-status]');
        if (status) status.textContent = v.checked ? 'Gedaan' : 'Nog doen';
      });
    }
    const bewaard = lees().lijsten[lijst] ?? {};
    vakjes.forEach((v) => {
      v.checked = Boolean(bewaard[v.dataset.item]);
    });
    toon();
    vakjes.forEach((v) =>
      v.addEventListener('change', () => {
        zetVinkje(lijst, v.dataset.item, v.checked);
        toon();
      }),
    );
    window.addEventListener('veilig:gewijzigd', (e) => {
      const data = e.detail;
      const items = data.lijsten?.[lijst] ?? {};
      vakjes.forEach((v) => {
        v.checked = Boolean(items[v.dataset.item]);
      });
      toon();
    });
  });
}

/* ---- Niveau ---- */
{
  function werkBij() {
    document.querySelectorAll('.niveau[data-niveau]').forEach((n) => {
      const items = lees().lijsten[n.dataset.niveau] ?? {};
      const ids = Array.from(n.querySelectorAll('input[data-item]')).map((v) => v.dataset.item);
      const af = ids.filter((id) => items[id]).length;
      const knop = n.querySelector('[data-niveau-knop]');
      const naam = knop.dataset.naam;
      knop.textContent = af === 0 ? `Begin met ${naam} →` : af >= ids.length ? `Bekijk ${naam} nog eens →` : `Ga verder met ${naam} →`;
    });
  }
  werkBij();
  window.addEventListener('veilig:gewijzigd', werkBij);
}

/* ---- Avond ---- */
{
  // welke telefoon je hebt, onthoudt alleen deze browser; zonder opslag zie je gewoon allebei
  const TOESTEL = 'veilig:toestel';
  const leesToestel = () => {
    try {
      return window.localStorage.getItem(TOESTEL) ?? '';
    } catch {
      return '';
    }
  };
  const bewaarToestel = (w) => {
    try {
      window.localStorage.setItem(TOESTEL, w);
    } catch {
      /* geen opslag */
    }
  };
  // net zo: welke maildienst je hebt
  const DIENST = 'veilig:maildienst';
  const leesDienst = () => {
    try {
      return window.localStorage.getItem(DIENST) ?? '';
    } catch {
      return '';
    }
  };
  const bewaarDienst = (w) => {
    try {
      window.localStorage.setItem(DIENST, w);
    } catch {
      /* geen opslag */
    }
  };
  document.querySelectorAll('[data-avond]').forEach((s) => {
    const LIJST = s.dataset.lijst;
    const stappen = Array.from(s.querySelectorAll('[data-stap]'));
    const einde = s.querySelector('[data-einde]');
    const stand = s.querySelector('[data-stand]');
    const totaal = stappen.length;
    let huidig = 0;
    // wat je op deze pagina afvinkt, onthoudt de pagina ook zelf: zonder opslag (privévenster,
    // geblokkeerde site-gegevens) telt het eindscherm dan toch wat je net hebt gedaan
    const hier = {};
    let geenOpslag = false;
    const gedaan = () => lees().lijsten[LIJST] ?? {};
    const isGedaan = (i) => {
      const id = stappen[i].dataset.item;
      return Boolean(gedaan()[id] ?? hier[id]);
    };
    const vink = (i, aan) => {
      const id = stappen[i].dataset.item;
      hier[id] = aan;
      zetVinkje(LIJST, id, aan);
      if (Boolean(gedaan()[id]) !== aan) geenOpslag = true;
    };
    // wat je kiest, bepaalt welke blokken je ziet: je telefoon, en je maildienst.
    // Bij KPN, Ziggo en iCloud vallen de delen van het tweede slot weg (`data-zonder-delen`):
    // daar kijk je eerst na of het kan, en verder niets.
    let toestel = '';
    let dienst = '';
    function toonBlokken() {
      s.querySelectorAll('.toestel').forEach((b) => {
        const stap = b.closest('[data-stap]');
        const zonder = (stap?.dataset.zonderDelen ?? '').split(' ');
        const andereTelefoon = Boolean(toestel && b.dataset.soort && b.dataset.soort !== toestel);
        const geenDelen = b.hasAttribute('data-deel') && Boolean(dienst) && zonder.includes(dienst);
        b.hidden = andereTelefoon || geenDelen;
      });
      s.querySelectorAll('[data-diensten]').forEach((groep) => {
        const blokken = Array.from(groep.querySelectorAll('details[data-dienst]'));
        // een groep met alleen KPN, Ziggo en iCloud valt niet terug: bij Gmail zie je daar dan niets
        const terugval = groep.hasAttribute('data-zonder-terugval') ? undefined : blokken.find((b) => b.dataset.dienst === 'andere');
        const passend = blokken.find((b) => b.dataset.dienst === dienst) ?? terugval;
        blokken.forEach((b) => {
          b.hidden = Boolean(dienst) && b !== passend;
          if (dienst && b === passend) b.open = true;
          // het enige blok, al open: de kop erboven zegt niets nieuws, dus de stappen schuiven op
          b.toggleAttribute('data-alleen', Boolean(dienst) && b === passend);
        });
      });
    }
    // Een keuze die je eerder maakte, klapt in tot één regel met "Wijzig".
    // Zo staat op een telefoon de eerste handeling hoger in beeld.
    function klapIn(blok, dicht) {
      const veld = blok.querySelector('fieldset');
      const regel = blok.querySelector('[data-gekozen]');
      const gekozen = veld.querySelector('input:checked');
      regel.querySelector('[data-gekozen-naam]').textContent = gekozen?.dataset.naam ?? '';
      veld.hidden = dicht;
      regel.hidden = !dicht;
    }
    function koppel(blokken, begin, kies) {
      const radios = blokken.flatMap((b) => Array.from(b.querySelectorAll('input[type=radio]')));
      const zet = (w) =>
        radios.forEach((r) => {
          r.checked = r.value === w;
        });
      zet(begin);
      if (!radios.some((r) => r.checked)) zet('');
      blokken.forEach((b) => klapIn(b, Boolean(begin)));
      radios.forEach((r) =>
        r.addEventListener('change', () => {
          zet(r.value);
          kies(r.value);
          // in de andere stappen klapt de keuze meteen in; hier blijft hij open staan
          const hier = r.closest('.keuze-blok');
          blokken.forEach((b) => {
            if (b !== hier) klapIn(b, Boolean(r.value));
          });
          toonBlokken();
        }),
      );
      blokken.forEach((b) =>
        b.querySelector('[data-wijzig]')?.addEventListener('click', () => {
          klapIn(b, false);
          b.querySelector('input:checked')?.focus();
        }),
      );
    }
    const toestelBlok = s.querySelector('[data-toestelkeuze]')?.closest('.keuze-blok');
    if (toestelBlok) {
      toestel = leesToestel();
      koppel([toestelBlok], toestel, (w) => {
        toestel = w;
        bewaarToestel(w);
      });
    }
    const dienstBlokken = Array.from(s.querySelectorAll('[data-dienstblok]'));
    if (dienstBlokken.length) {
      dienst = leesDienst();
      koppel(dienstBlokken, dienst, (w) => {
        dienst = w;
        bewaarDienst(w);
      });
    }
    toonBlokken();
    function toon(i, focus = true) {
      huidig = Math.max(0, Math.min(i, totaal));
      stappen.forEach((el, n) => {
        el.hidden = n !== huidig;
      });
      einde.hidden = huidig !== totaal;
      const klaar = stappen.filter((_, n) => isGedaan(n)).length;
      if (huidig < totaal) {
        // alleen wat nog open staat, net als in de afvinklijst in Aan de slag;
        // de minuten komen uit data-tijd, niet uit de zichtbare tekst
        const rest = stappen.reduce((n, el, i) => n + (isGedaan(i) ? 0 : Number(el.dataset.tijd)), 0);
        const duur = rest >= 90 ? `${Math.round(rest / 60)} uur` : `${rest} minuten`;
        stand.textContent = `Stap ${huidig + 1} van ${totaal}${rest ? ` · nog ongeveer ${duur}` : ''}`;
        stappen[huidig].querySelector('[data-klaar-zin]').hidden = !isGedaan(huidig);
      } else {
        stand.textContent = `${klaar} van de ${totaal} stappen gedaan`;
        einde.querySelector('[data-einde-kop]').textContent =
          klaar === totaal ? 'Je fort staat' : `Je hebt ${klaar} van de ${totaal} stappen gedaan`;
        einde.querySelector('[data-einde-tekst]').textContent =
          (klaar === totaal ? s.dataset.alles : 'Wat je oversloeg, staat in Aan de slag klaar voor later.') +
          (geenOpslag ? ' Let op: deze browser onthoudt je vinkjes niet. Na het sluiten zijn ze weg.' : '');
      }
      if (focus) {
        (huidig < totaal ? stappen[huidig] : einde).querySelector('h2')?.focus();
        // het adres wijst naar de stap die je ziet, zodat herladen of delen daar weer uitkomt
        const hier = huidig < totaal ? `#${stappen[huidig].id}` : location.pathname + location.search;
        try {
          history.replaceState(null, '', hier);
        } catch {
          /* geen geschiedenis: niet erg */
        }
      }
    }
    stappen.forEach((el, i) => {
      el.querySelector('[data-gedaan]')?.addEventListener('click', () => {
        vink(i, true);
        toon(i + 1);
      });
      // wie te snel "gedaan" klikte, kan het hier terugzetten zonder naar Aan de slag te hoeven
      el.querySelector('[data-toch-niet]')?.addEventListener('click', () => {
        vink(i, false);
        toon(i, false);
      });
      el.querySelector('[data-over]')?.addEventListener('click', () => toon(i + 1));
      el.querySelector('[data-terug]')?.addEventListener('click', () => toon(i - 1));
    });
    einde.querySelector('[data-opnieuw]')?.addEventListener('click', () => toon(0));
    // een link als /een-avond#stap-updates opent precies die stap
    const uitAdres = () => stappen.findIndex((el) => `#${el.id}` === decodeURIComponent(location.hash));
    window.addEventListener('hashchange', () => {
      const n = uitAdres();
      if (n !== -1) toon(n);
    });
    // anders: begin bij de eerste stap die nog niet gedaan is
    const gevraagd = uitAdres();
    const eerste = stappen.findIndex((_, n) => !isGedaan(n));
    // bij het laden geen focus verplaatsen (dat verwart een schermlezer), wel de stap in beeld zetten
    if (gevraagd !== -1) {
      toon(gevraagd, false);
      stappen[gevraagd].scrollIntoView({ block: 'start' });
    } else toon(eerste === -1 ? totaal : eerste, false);
  });
}

/* ---- Stappenplan ---- */
{
  document.querySelectorAll('[data-stappenplan]').forEach((plan) => {
    const id = plan.dataset.stappenplan;
    const vakjes = Array.from(plan.querySelectorAll('input[data-stap]'));
    const stand = plan.querySelector('[data-stand]');
    function toon() {
      const af = vakjes.filter((v) => v.checked).length;
      if (stand) stand.textContent = af === vakjes.length ? `Alle ${af} stappen gedaan` : `${af} van ${vakjes.length} stappen gedaan`;
      vakjes.forEach((v) => v.closest('li')?.classList.toggle('af', v.checked));
    }
    const bewaard = lees().lijsten[id] ?? {};
    vakjes.forEach((v) => {
      v.checked = Boolean(bewaard[v.dataset.stap]);
    });
    toon();
    vakjes.forEach((v) =>
      v.addEventListener('change', () => {
        zetVinkje(id, v.dataset.stap, v.checked);
        toon();
      }),
    );
    window.addEventListener('veilig:gewijzigd', (e) => {
      const items = e.detail.lijsten?.[id] ?? {};
      vakjes.forEach((v) => {
        v.checked = Boolean(items[v.dataset.stap]);
      });
      toon();
    });
  });
}

/* ---- Onderhoudsbeurt ---- */
{
  document.querySelectorAll('[data-beurt]').forEach((beurt) => {
    const lijst = beurt.dataset.beurt;
    const stappen = Array.from(beurt.querySelectorAll('[data-beurt-stap]'));
    const vakjes = stappen.map((s) => s.querySelector('input[data-item]'));
    const stand = beurt.querySelector('[data-beurt-stand]');
    const nav = beurt.querySelector('[data-beurt-nav]');
    const terug = beurt.querySelector('[data-beurt-terug]');
    const verder = beurt.querySelector('[data-beurt-verder]');
    const klaar = beurt.querySelector('[data-beurt-klaar]');
    const alles = beurt.querySelector('[data-beurt-alles]');
    const totaal = stappen.length;
    stappen.forEach((s, i) => {
      const plek = s.querySelector('[data-plek]');
      if (plek) plek.textContent = `Stap ${i + 1} van ${totaal}`;
      s.querySelector('h3')?.setAttribute('tabindex', '-1');
    });
    let huidig = 0;
    let allesTonen = false;
    function laadVinkjes(items) {
      vakjes.forEach((v) => {
        v.checked = Boolean(items[v.dataset.item]);
      });
    }
    function toon() {
      const af = vakjes.filter((v) => v.checked).length;
      const rest = stappen.filter((_, i) => !vakjes[i].checked).reduce((n, s) => n + Number(s.dataset.minuten), 0);
      const helemaalAf = af === totaal;
      stand.textContent = helemaalAf
        ? `Alles gedaan (${totaal} van ${totaal})`
        : `${af} van ${totaal} gedaan · nog ongeveer ${rest} minuten`;
      beurt.classList.toggle('af', helemaalAf);
      const eenPerKeer = !helemaalAf && !allesTonen;
      stappen.forEach((s, i) => {
        s.hidden = eenPerKeer && i !== huidig;
      });
      nav.hidden = !eenPerKeer;
      klaar.hidden = !helemaalAf || allesTonen;
      if (helemaalAf && !allesTonen)
        stappen.forEach((s) => {
          s.hidden = true;
        });
      terug.hidden = huidig === 0;
      verder.textContent = huidig === totaal - 1 ? 'Terug naar stap 1' : 'Volgende stap';
    }
    function ga(naar) {
      huidig = (naar + totaal) % totaal;
      toon();
      stappen[huidig].querySelector('h3')?.focus();
    }
    laadVinkjes(lees().lijsten[lijst] ?? {});
    // begin bij de eerste stap die nog niet af is
    const eersteOpen = vakjes.findIndex((v) => !v.checked);
    huidig = eersteOpen === -1 ? 0 : eersteOpen;
    toon();
    // een link naar #stap-… opent precies die stap, ook als hij al is afgevinkt
    function volgHash() {
      const doel = decodeURIComponent(location.hash.slice(1));
      const i = stappen.findIndex((s) => s.id === doel);
      if (i === -1) return;
      allesTonen = vakjes.every((v) => v.checked);
      huidig = i;
      toon();
      stappen[i].scrollIntoView();
      stappen[i].querySelector('h3')?.focus({ preventScroll: true });
    }
    volgHash();
    window.addEventListener('hashchange', volgHash);
    terug.addEventListener('click', () => ga(huidig - 1));
    verder.addEventListener('click', () => ga(huidig + 1));
    alles.addEventListener('click', () => {
      allesTonen = true;
      toon();
      stappen[0].querySelector('h3')?.focus();
    });
    vakjes.forEach((v) =>
      v.addEventListener('change', () => {
        zetVinkje(lijst, v.dataset.item, v.checked);
        toon();
      }),
    );
    window.addEventListener('veilig:gewijzigd', (e) => {
      laadVinkjes(e.detail.lijsten?.[lijst] ?? {});
      toon();
    });
  });
}

/* ---- Momenten ---- */
{
  // het anker wijst naar de kop; de lijst met stappen staat daarna, als eerste [data-beurt]
  function lijstNa(anker) {
    let el = document.getElementById(decodeURIComponent(anker))?.nextElementSibling;
    while (el && !el.matches('[data-beurt]') && !el.matches('h2')) el = el.nextElementSibling;
    return el?.matches('[data-beurt]') ? el : null;
  }
  function toon() {
    const data = lees();
    document.querySelectorAll('[data-moment-stand]').forEach((stand) => {
      const beurt = lijstNa(stand.dataset.momentStand);
      if (!beurt) return;
      const ids = Array.from(beurt.querySelectorAll('input[data-item]')).map((v) => v.dataset.item);
      const vinkjes = data.lijsten[beurt.dataset.beurt] ?? {};
      const af = ids.filter((id) => vinkjes[id]).length;
      stand.textContent = af === ids.length ? 'Gedaan' : af === 0 ? 'Nog niet gedaan' : `${af} van ${ids.length} gedaan`;
      stand.dataset.af = af === ids.length ? '1' : '';
    });
  }
  toon();
  window.addEventListener('veilig:gewijzigd', toon);
}

/* ---- Huischeck ---- */
{
  /** De handeling die de deur van deze vraag dichtdoet, met de pagina waar je hem doet. */
  function stapVan(v) {
    const x = v;
    const noot = x.noot ? { tekst: x.noot, link: x.nootLink } : undefined;
    const s = v.stap;
    if (s.lijst && s.id) {
      const items = LIJSTEN[s.lijst].items;
      const i = items.findIndex((it) => it.id === s.id);
      const pagina = STAPPAGINA[s.lijst];
      return {
        tekst: items[i].stap,
        // de stap-id na het hekje: zo wijst de link naar precies deze stap
        href: `${pagina.href}#${s.id}`,
        waar: pagina.naam,
        nummer: i + 1,
        tijd: items[i].tijd,
        vinkje: { lijst: s.lijst, id: s.id },
        noot,
      };
    }
    return { tekst: s.tekst, href: s.href, waar: s.pagina, vinkje: s.vinkje, noot };
  }
  /** Onder een stap alleen hoe lang hij duurt: de link zelf brengt je naar de uitleg. */
  const tijdZin = (s) => (s.tijd ? `Ongeveer ${s.tijd} minuten.` : '');
  /** De noot bij een stap: een gewone zin, met eventueel een link terug naar de vraag. */
  function vulNoot(p, noot) {
    p.hidden = !noot;
    if (!noot) return;
    p.replaceChildren(document.createTextNode(noot.tekst));
    if (noot.link) p.append(' ', Object.assign(document.createElement('a'), { href: noot.link.href, textContent: noot.link.tekst }));
  }
  const vraagBij = (el) => VRAGEN.find((x) => x.nr === Number(el.dataset.vraag));
  const maak = (tag, klasse = '', tekst = '') => Object.assign(document.createElement(tag), { className: klasse, textContent: tekst });
  const sectie = document.querySelector('[data-huischeck]');
  if (sectie) {
    const $ = (sel) => sectie.querySelector(sel);
    const kindSchakel = $('[data-kind]');
    const gokBlok = $('[data-gok]');
    const cijferKnoppen = Array.from(sectie.querySelectorAll('input[name=eigen-cijfer]'));
    const vragen = Array.from(sectie.querySelectorAll('[data-vraag]'));
    const groepen = Array.from(sectie.querySelectorAll('[data-groep]'));
    // alleen de radio's van de tien vragen: de cijferknoppen hebben hun eigen laatje
    const radios = Array.from(sectie.querySelectorAll('.vragen input[type=radio]'));
    function vulIn(data = lees()) {
      cijferKnoppen.forEach((k) => {
        k.checked = data.cijfer === Number(k.value);
      });
      radios.forEach((r) => {
        const a = data.huischeck[r.name.slice(1)];
        r.checked = (a === true && r.value === 'ja') || (a === false && r.value === 'nee') || (a === null && r.value === 'weet-niet');
      });
    }
    function toon() {
      const kind = kindSchakel.checked;
      const actief = vragen.filter((v) => !kind || v.dataset.kindVraag === '1');
      vragen.forEach((v) => {
        v.hidden = !actief.includes(v);
      });
      groepen.forEach((g) => {
        g.hidden = !actief.some((v) => g.contains(v));
      });
      const totaal = actief.length;
      const antwoord = (v) => sectie.querySelector(`input[name=v${v.dataset.vraag}]:checked`)?.value;
      const beantwoord = actief.filter((v) => antwoord(v)).length;
      const ja = actief.filter((v) => antwoord(v) === 'ja').length;
      const schaal = totaal === 10 ? ja : Math.round((ja / totaal) * 10);
      const klaar = beantwoord === totaal;
      const teGaan = totaal - beantwoord;
      // voortgang boven de vragen, en onder de vragen een link naar de eerste open vraag
      $('[data-voortgang]').textContent = klaar
        ? `${beantwoord} van ${totaal} beantwoord. Je uitslag staat hieronder.`
        : `${beantwoord} van ${totaal} beantwoord`;
      const rest = $('[data-rest]');
      rest.hidden = klaar;
      const eersteOpen = actief.find((v) => !antwoord(v));
      if (eersteOpen) {
        rest.replaceChildren(
          document.createTextNode(`Nog ${teGaan} ${teGaan === 1 ? 'vraag' : 'vragen'} te gaan. `),
          Object.assign(maak('a', '', `Ga naar vraag ${eersteOpen.dataset.vraag}`), { href: `#vraag-${eersteOpen.dataset.vraag}` }),
        );
      }
      $('[data-klaar]').hidden = !klaar;
      // de vergelijking met je eigen cijfer komt pas na de uitslag, en hoort niet bij
      // de kindvariant: het cijfer gaat over jouw huis, niet over dat van het kind
      gokBlok.hidden = !klaar || kind;
      // de open deuren, in de volgorde waarin je ze dichtdoet
      const volgorde = (v) => BOUWVOLGORDE.indexOf(vraagBij(v).kamer);
      const open = actief.filter((v) => antwoord(v) && antwoord(v) !== 'ja').sort((a, b) => volgorde(a) - volgorde(b));
      const dicht = actief.filter((v) => antwoord(v) === 'ja').sort((a, b) => volgorde(a) - volgorde(b));
      $('[data-score]').textContent = String(ja);
      $('[data-score-van]').textContent = `van de ${totaal}`;
      $('[data-score-tekst]').textContent = `${totaal === 1 ? 'deur' : 'deuren'} ${ja === 1 ? 'zit' : 'zitten'} dicht`;
      const vul = $('[data-meter-vul]');
      vul.style.width = `${(ja / totaal) * 100}%`;
      vul.dataset.toestand = ja / totaal >= 0.8 ? 'dicht' : 'open';
      // een afgevinkte stap doet de deur dicht, ook als je eerder "nee" zei
      const bewaard = lees().lijsten;
      const isGedaan = (s) => Boolean(s.vinkje && bewaard[s.vinkje.lijst]?.[s.vinkje.id]);
      const nogOpen = open.filter((v) => !isGedaan(stapVan(vraagBij(v))));
      const b = band(nogOpen.map((v) => vraagBij(v).nr));
      sectie.querySelectorAll('[data-band]').forEach((el) => {
        el.hidden = !klaar || el.dataset.band !== b.id;
      });
      // de spiegel: jouw gok naast je uitslag
      const eigenCijfer = lees().cijfer;
      const sp = klaar && !kind && eigenCijfer !== null ? spiegel(eigenCijfer - schaal) : null;
      $('[data-spiegel]').hidden = !sp;
      // wie al een cijfer koos, ziet de vergelijking meteen, ook na herladen
      if (sp) gokBlok.open = true;
      if (sp) {
        $('[data-spiegel-eigen]').textContent = String(eigenCijfer);
        $('[data-spiegel-deuren]').textContent = String(schaal);
      }
      sectie.querySelectorAll('[data-spiegel-duiding]').forEach((el) => {
        el.hidden = !sp || SPIEGELS[Number(el.dataset.spiegelDuiding)] !== sp;
      });
      // de takenlijst: per open deur één stap, met een vinkje als die stap in een afvinklijst staat
      $('[data-open-lijst]').replaceChildren(
        ...open.map((v) => {
          const vraag = vraagBij(v);
          const s = stapVan(vraag);
          const gedaan = isGedaan(s);
          const li = maak('li', 'taak');
          li.dataset.toestand = gedaan ? 'gedaan' : 'open';
          const kop = maak('p', 'taak-kop');
          kop.append(Object.assign(maak('a', '', s.tekst), { href: s.href }));
          // het label zegt wat je antwoordde, niet wat je moet doen: een tag is geen knop
          const status = gedaan
            ? ['gedaan', 'Gedaan']
            : antwoord(v) === 'nee'
              ? ['open', 'Je antwoord: nee']
              : ['weet', 'Je antwoord: weet ik niet'];
          const tag = maak('span', `tag ${status[0]}`, status[1]);
          li.append(kop, tag);
          if (s.tijd) li.append(maak('p', 'taak-hint', tijdZin(s)));
          if (s.noot) {
            const p = maak('p', 'taak-noot');
            vulNoot(p, s.noot);
            li.append(p);
          }
          if (s.vinkje) {
            const label = maak('label', 'bouwstap');
            const vak = Object.assign(maak('input'), { type: 'checkbox', checked: gedaan });
            vak.dataset.bouw = `${s.vinkje.lijst}:${s.vinkje.id}`;
            label.append(vak, maak('span', '', 'Ik heb dit gedaan'));
            li.append(label);
          }
          return li;
        }),
      );
      $('[data-alle-deuren-tekst]').textContent = `Toon alle ${open.length} ${open.length === 1 ? 'stap' : 'stappen'}`;
      $('[data-open-deuren]').hidden = !klaar || !open.length;
      $('[data-dicht-lijst]').replaceChildren(
        ...dicht.map((v) => {
          return maak('li', '', vraagBij(v).dicht);
        }),
      );
      $('[data-dichte-deuren]').hidden = !klaar || !dicht.length;
      // één stap om nu te doen: de eerste open deur die nog niet is afgevinkt
      const eerste = nogOpen.length ? stapVan(vraagBij(nogOpen[0])) : undefined;
      $('[data-eerste]').hidden = !klaar || !eerste;
      $('[data-alles-dicht]').hidden = !klaar || Boolean(eerste);
      if (eerste) {
        $('[data-eerste-kop]').textContent = eerste.tekst;
        $('[data-eerste-tijd]').textContent = eerste.tijd ? `Dit kost ongeveer ${eerste.tijd} minuten.` : '';
        $('[data-eerste-uitleg]').textContent = `Pak je telefoon erbij. De uitleg staat op de pagina "${eerste.waar}".`;
        $('[data-eerste-link]').href = eerste.href;
        vulNoot($('[data-eerste-noot]'), eerste.noot);
      }
      // Eén zin voor de schermlezer. Het hele uitslagblok voorlezen bij elke
      // klik is te veel; dit is wat je op dat moment wilt weten.
      // Zeg er ook bij dat de kindmodus vragen weglaat; anders verdwijnen er
      // zes vragen uit de pagina zonder dat iemand hoort waarom.
      const kindZin = kind ? 'Vier vragen, samen met een kind. ' : '';
      $('[data-melding]').textContent =
        kindZin +
        (klaar
          ? `Klaar. ${ja} van de ${totaal} deuren ${ja === 1 ? 'zit' : 'zitten'} dicht.${sp ? ` Je gaf jezelf een ${eigenCijfer}. ${sp.kop}.` : ''} ${b.kop}.${eerste ? ` Je eerste stap: ${eerste.tekst}.` : ''} Je uitslag staat onder de vragen.`
          : `${beantwoord} van de ${totaal} beantwoord. Nog ${teGaan} ${teGaan === 1 ? 'vraag' : 'vragen'} te gaan.`);
    }
    // afvinken in de takenlijst is hetzelfde vinkje als in Aan de slag
    $('[data-open-lijst]').addEventListener('change', (e) => {
      const vak = e.target;
      if (!vak.dataset.bouw) return;
      const [l, id] = vak.dataset.bouw.split(':');
      const naam = vak.closest('.taak')?.querySelector('.taak-kop')?.textContent ?? '';
      zetVinkje(l, id, vak.checked);
      // hardop bevestigen wat er veranderd is; zichtbaar staat er dan "Gedaan"
      $('[data-vink-melding]').textContent = vak.checked ? `Gedaan: ${naam}.` : `Weer open: ${naam}.`;
    });
    vulIn();
    toon();
    radios.forEach((r) =>
      r.addEventListener('change', () => {
        zetAntwoord(r.name.slice(1), r.value === 'ja' ? true : r.value === 'nee' ? false : null);
        toon();
      }),
    );
    cijferKnoppen.forEach((k) =>
      k.addEventListener('change', () => {
        zetCijfer(Number(k.value));
        toon();
      }),
    );
    kindSchakel.addEventListener('change', toon);
    window.addEventListener('veilig:gewijzigd', (e) => {
      // een vinkje in de takenlijst bouwt de lijst opnieuw op; zet de focus terug op hetzelfde vinkje
      const bouw = document.activeElement?.dataset?.bouw;
      vulIn(e.detail);
      toon();
      if (bouw) sectie.querySelector(`input[data-bouw="${bouw}"]`)?.focus();
    });
  }
}

/* ---- Plattegrond ---- */
{
  document.querySelectorAll('[data-plattegrond]').forEach((fig) => {
    function kleur(data = lees()) {
      const toestand = toestandPerKamer(data);
      fig.querySelectorAll('[data-kamer]').forEach((el) => {
        el.dataset.toestand = toestand[el.dataset.kamer];
      });
      fig.querySelectorAll('[data-kamer-legenda]').forEach((el) => {
        el.dataset.toestand = toestand[el.dataset.kamerLegenda];
      });
    }
    kleur();
    window.addEventListener('veilig:gewijzigd', (e) => kleur(e.detail));
    koppelLegenda(fig, 'kamer');
  });
}

/* ---- AlleKamers ---- */
{
  // op een smal scherm vult de lijst anders het hele eerste scherm, en staat je e-mail
  // pas onder de vouw; zonder JavaScript blijft hij gewoon open (net als de inhoudsopgave)
  if (window.matchMedia('(max-width: 40rem)').matches) {
    document.querySelector('[data-onderwerpen]')?.removeAttribute('open');
    // ook de volgorde: "begin bij je e-mail" blijft staan, en je e-mail zelf past dan in het eerste scherm
    document.querySelector('[data-volgorde-uitklap]')?.removeAttribute('open');
  }
  document.querySelectorAll('[data-alle-kamers]').forEach((houder) => {
    const knop = houder.querySelector('[data-alle-knop]');
    const kamers = Array.from(document.querySelectorAll('details[data-kamer-uitleg]'));
    if (!kamers.length) return;
    houder.hidden = false;
    function stand() {
      const alles = kamers.every((d) => d.open);
      knop.textContent = alles ? 'Alle plekken dichtklappen' : 'Alle plekken openklappen';
      knop.setAttribute('aria-expanded', String(alles));
    }
    knop.addEventListener('click', () => {
      const open = !kamers.every((d) => d.open);
      kamers.forEach((d) => {
        d.open = open;
      });
      stand();
    });
    kamers.forEach((d) => d.addEventListener('toggle', stand));
    stand();
  });
}

/* ---- Kamer ---- */
{
  const kamers = Array.from(document.querySelectorAll('details[data-kamer-uitleg]'));
  const WOORD = { open: 'Staat open', dicht: 'Op slot' };
  /**
   * Een link naar een kamer (van het fort, het woordenboek of de kaart) klapt hem open.
   * Een link naar een keuze erin (#google-account) klapt ook die keuze open.
   */
  function openVanuitAdres() {
    const id = decodeURIComponent(location.hash.slice(1));
    const doel = id ? document.getElementById(id) : null;
    const kamer = doel?.closest('details[data-kamer-uitleg]');
    if (!doel || !kamer) return;
    kamer.open = true;
    if (doel instanceof HTMLDetailsElement) doel.open = true;
    doel.scrollIntoView({ block: 'start' });
  }
  function kleur(data = lees()) {
    const toestand = toestandPerKamer(data);
    kamers.forEach((d) => {
      const t = toestand[d.dataset.kamerUitleg];
      d.dataset.toestand = t;
      d.querySelector('[data-toestand-tekst]').textContent = WOORD[t] ?? '';
    });
  }
  if (kamers.length) {
    openVanuitAdres();
    window.addEventListener('hashchange', openVanuitAdres);
    kleur();
    window.addEventListener('veilig:gewijzigd', (e) => kleur(e.detail));
    // op papier bestaat geen uitklapper: alles open, en daarna terug zoals het was
    let waren = [];
    window.addEventListener('beforeprint', () => {
      waren = kamers.map((d) => d.open);
      kamers.forEach((d) => {
        d.open = true;
      });
    });
    window.addEventListener('afterprint', () => {
      kamers.forEach((d, i) => {
        d.open = waren[i] ?? false;
      });
    });
  }
}

/* ---- HuisEnFort ---- */
{
  document.querySelectorAll('[data-huis-en-fort]').forEach((fig) => {
    // de zin zoals hij bij het laden op de pagina stond, om na een wis naar terug te keren
    const beginZin = Array.from(fig.querySelector('[data-fort-stand]').childNodes).map((n) => n.cloneNode(true));
    function kleur(data = lees()) {
      const toestand = toestandPerDeel(toestandPerKamer(data));
      fig.querySelectorAll('[data-deel]').forEach((el) => {
        el.dataset.toestand = toestand[el.dataset.deel];
      });
      fig.querySelectorAll('[data-deel-legenda]').forEach((el) => {
        el.dataset.toestand = toestand[el.dataset.deelLegenda];
      });
      const staat = Object.values(toestand).filter((t) => t === 'dicht').length;
      const wankelt = Object.values(toestand).filter((t) => t === 'open').length;
      const stand = fig.querySelector('[data-fort-stand]');
      const totaal = FORTDELEN.length;
      // niets ingevuld (of net gewist): de uitnodigende beginzin terug, niet de oude stand
      if (staat === 0 && wankelt === 0) {
        stand.replaceChildren(...beginZin.map((n) => n.cloneNode(true)));
        return;
      }
      stand.textContent =
        staat === totaal
          ? `Alle ${totaal} delen van je fort staan. Help nu iemand anders met de zijne.`
          : `${staat} van de ${totaal} delen van je fort staan${wankelt ? `, ${wankelt} ${wankelt === 1 ? 'wankelt' : 'wankelen'} nog` : ''}.`;
    }
    kleur();
    window.addEventListener('veilig:gewijzigd', (e) => kleur(e.detail));
    koppelLegenda(fig, 'deel');
  });
}

/* ---- Trede ---- */
{
  /** Een link naar een trede (uit het overzicht, de trede-check of een andere pagina) klapt hem open. */
  function openDoel() {
    const id = decodeURIComponent(location.hash.slice(1));
    const doel = id ? document.getElementById(id) : null;
    if (!doel) return;
    for (let d = doel.closest('details'); d; d = d.parentElement?.closest('details') ?? null) d.open = true;
    doel.scrollIntoView();
  }
  addEventListener('hashchange', openDoel);
  openDoel();
  // De ResizeObserver onderaan ziet een tekening in een dichte trede niet; zet de
  // --krimp (hoeveel kleiner de tekening getekend wordt) hier zelf, en opnieuw bij openen
  // en bij een andere schermbreedte, zodat de tekst in de tekening leesbaar blijft.
  function krimp() {
    document.querySelectorAll('[data-trede] svg[viewBox]').forEach((svg) => {
      const breedte = svg.getBoundingClientRect().width;
      if (breedte) svg.style.setProperty('--krimp', String(svg.viewBox.baseVal.width / breedte));
    });
  }
  krimp();
  addEventListener('resize', krimp);
  document.querySelectorAll('[data-trede], [data-trede] details').forEach((d) => d.addEventListener('toggle', krimp));
  // een link naar de trede waar je al bent, geeft geen hashchange: dan zelf openklappen
  document.addEventListener('click', (e) => {
    const a = e.target?.closest?.('a[href^="#trede-"]');
    if (a && a.getAttribute('href') === location.hash) openDoel();
  });
}

/* ---- TredeCheck ---- */
{
  /** de vier antwoorden op vraag 1, elk met de trede die ze waard zijn */
  const START = { zelfde: 1, eigen: 2, kluis: 3, passkey: 6 };
  document.querySelectorAll('[data-tredecheck]').forEach((s) => {
    const kies = (naam) => s.querySelector(`input[name="tc-${naam}"]:checked`)?.value;
    function trede() {
      const ww = kies('ww'),
        stap = kies('stap'),
        nood = kies('nood');
      if (!ww || !stap || !nood) return null;
      // wie het niet weet, krijgt geen trede toegewezen die misschien niet klopt
      if (ww === 'weetniet' || stap === 'weetniet') return { t: 0, ww, stap, nood };
      let t = START[ww];
      if (stap === 'sms') t = Math.max(t, 4);
      if (stap === 'app') t = Math.max(t, 5);
      if (stap === 'passkey') t = Math.max(t, 6);
      if (stap === 'sleutel') t = Math.max(t, 7);
      if (t >= 6 && nood === 'ja') t = 8;
      return { t, ww, stap, nood };
    }
    function advies({ t, ww }) {
      if (t === 0)
        return {
          tekst:
            'Dat weten veel mensen niet, en dat is niet erg. In Ik heb één avond geef je je mail een nieuw wachtwoord en een tweede slot. Daarna weet je het zeker.',
          naar: 'een-avond.html',
          naarTekst: 'Naar Ik heb één avond',
        };
      if (t <= 2)
        return {
          tekst: 'Begin bij een wachtwoordmanager en een tweede slot op je e-mail. Dat is niveau 1, in één avond.',
          naar: 'een-avond.html',
          naarTekst: 'Naar Ik heb één avond',
        };
      if (t === 3)
        return {
          tekst: 'De kluis staat. Zet nu een tweede slot op je e-mail: een code uit een app, of beter een passkey.',
          naar: 'een-avond.html',
          naarTekst: 'Zo zet je het tweede slot aan',
        };
      if (t === 4)
        return {
          tekst: 'Wissel de sms-code om voor een app of een passkey. Dat kost vijf minuten per account.',
          naar: 'een-weekend.html',
          naarTekst: 'Naar Ik heb een weekend',
        };
      if (t === 5)
        return ww === 'kluis'
          ? {
              tekst: 'Sterk. Een passkey maakt het nog phishing-bestendig: zet hem aan waar je e-mail het aanbiedt.',
              naar: '#trede-6',
              naarTekst: 'Lees over de passkey',
            }
          : {
              tekst: 'Zet je wachtwoorden in een kluis en zet daarna een passkey aan.',
              naar: 'een-avond.html',
              naarTekst: 'Naar Ik heb één avond',
            };
      if (t === 6 || t === 7)
        return {
          tekst:
            'Bijna bovenaan. Alleen: raak je je toestel kwijt, dan sta je buiten. Schrijf je herstelcodes op papier en leg ze in je noodpakket.',
          naar: 'een-weekend.html',
          naarTekst: 'Herstelcodes op papier',
        };
      return {
        tekst: 'Bovenaan de ladder. Help nu iemand anders met de zijne.',
        naar: 'mensen-om-je-heen.html',
        naarTekst: 'Iemand anders helpen',
      };
    }
    // wie lager staat en geen herstelcodes heeft, hoort dat ook te horen:
    // anders stel je drie vragen en doe je met de derde niets
    function noodzin(nood, t) {
      return nood === 'nee' && t <= 5
        ? ' Let op: raak je vandaag je telefoon kwijt, dan kom je er niet meer in. Schrijf je herstelcodes op papier.'
        : '';
    }
    function toon() {
      const r = trede();
      const uit = s.querySelector('[data-uitslag]');
      uit.hidden = !r;
      if (!r) return;
      const onbekend = r.t === 0;
      s.querySelector('[data-bol]').textContent = onbekend ? '?' : String(r.t).padStart(2, '0');
      s.querySelector('[data-titel]').textContent = onbekend ? 'Nog niet zeker' : tredeInfo(r.t).titel;
      const a = advies(r);
      s.querySelector('[data-advies]').textContent = a.tekst + (onbekend ? '' : noodzin(r.nood, r.t));
      const link = s.querySelector('[data-link]');
      link.hidden = onbekend;
      link.setAttribute('href', `#trede-${r.t}`);
      const volgende = s.querySelector('[data-volgende]');
      volgende.hidden = onbekend || r.t >= 8;
      volgende.setAttribute('href', `#trede-${Math.min(r.t + 1, 8)}`);
      const stap = s.querySelector('[data-stap]');
      stap.setAttribute('href', a.naar);
      stap.textContent = a.naarTekst + ' →';
    }
    s.querySelectorAll('input').forEach((i) => i.addEventListener('change', toon));
  });
}

/* ---- Nepbericht ---- */
{
  document.querySelectorAll('[data-nepbericht]').forEach((fig) => {
    const totaal = Number(fig.dataset.totaal);
    const teller = fig.querySelector('[data-teller]');
    const les = fig.querySelector('[data-les]');
    const alles = fig.querySelector('[data-alles]');
    const gevonden = new Set();
    // met JavaScript beginnen we dicht: eerst zoeken, dan lezen
    fig.classList.add('speelt');
    fig.querySelectorAll('[data-uitleg]').forEach((li) => {
      li.hidden = true;
    });
    les.hidden = true;
    function vind(vlag) {
      gevonden.add(vlag);
      fig.querySelectorAll(`[data-vlag="${vlag}"]`).forEach((el) => {
        el.classList.add('gevonden');
        el.setAttribute('aria-expanded', 'true');
      });
      fig.querySelector(`[data-uitleg="${vlag}"]`).hidden = false;
      const klaar = gevonden.size === totaal;
      teller.textContent = klaar
        ? `Alle ${totaal} gevonden. Zo herken je hem de volgende keer ook.`
        : `${gevonden.size} van de ${totaal} gevonden.`;
      les.hidden = !klaar;
      alles.hidden = klaar;
    }
    fig.querySelector('[data-scherm]').addEventListener('click', (e) => {
      const knop = e.target.closest('[data-vlag]');
      if (knop) {
        vind(knop.dataset.vlag);
        return;
      }
      if (gevonden.size < totaal)
        teller.textContent = `Daar zit het niet. ${gevonden.size} van de ${totaal} gevonden. Let op haast, links en geld.`;
    });
    // een stukje zin als knop: Enter en spatie doen hetzelfde als tikken
    fig.querySelectorAll('[data-vlag]').forEach((el) =>
      el.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        vind(el.dataset.vlag);
      }),
    );
    alles.addEventListener('click', () => {
      fig.querySelectorAll('[data-uitleg]').forEach((li) => vind(li.dataset.uitleg));
    });
  });
}

/* ---- Inbraakspel ---- */
{
  document.querySelectorAll('[data-inbraakspel]').forEach((fig) => {
    const s = JSON.parse(fig.querySelector('[data-gegevens]').textContent);
    const gesprek = fig.querySelector('[data-gesprek]');
    const vraag = fig.querySelector('[data-vraag]');
    const keuzes = fig.querySelector('[data-keuzes]');
    const uitkomst = fig.querySelector('[data-uitkomst]');
    const tegenhouden = fig.querySelector('[data-tegenhouden]');
    const opnieuw = fig.querySelector('[data-opnieuw]');
    // met JavaScript speel je; de uitgeschreven route is dan niet meer nodig
    fig.querySelector('[data-spel]').hidden = false;
    fig.querySelector('[data-uitgeschreven]').hidden = true;
    function bubbel(wie, tekst) {
      const p = document.createElement('p');
      p.className = `bubbel ${wie}`;
      p.textContent = tekst;
      gesprek.append(p);
    }
    function toonStap(id) {
      const stap = s.stappen[id];
      vraag.textContent = stap.vraag;
      keuzes.replaceChildren(
        ...stap.keuzes.map((k) => {
          const knop = document.createElement('button');
          knop.type = 'button';
          knop.className = 'knop licht keuze';
          knop.textContent = k.jij;
          knop.addEventListener('click', () => kies(k));
          return knop;
        }),
      );
    }
    function kies(k) {
      bubbel('jij', k.jij);
      bubbel('ria', k.ria);
      const einde = s.eindes[k.naar];
      if (!einde) {
        toonStap(k.naar);
        keuzes.querySelector('button').focus();
        return;
      }
      vraag.textContent = '';
      keuzes.replaceChildren();
      uitkomst.dataset.uitkomst = einde.binnen ? 'binnen' : 'mislukt';
      uitkomst.querySelector('[data-uitslag]').textContent = einde.binnen ? 'Binnen.' : 'Mislukt. Ria’s fort hield stand.';
      uitkomst.querySelector('[data-uitkomst-tekst]').textContent = einde.tekst;
      uitkomst.hidden = false;
      tegenhouden.hidden = false;
      opnieuw.hidden = false;
      uitkomst.focus();
    }
    function begin() {
      gesprek.replaceChildren();
      uitkomst.hidden = true;
      uitkomst.dataset.uitkomst = '';
      tegenhouden.hidden = true;
      opnieuw.hidden = true;
      toonStap(s.start);
    }
    opnieuw.querySelector('button').addEventListener('click', () => {
      begin();
      keuzes.querySelector('button').focus();
    });
    begin();
  });
}

/* ---- Vraagje ---- */
{
  document.querySelectorAll('[data-vraagje]').forEach((s) => {
    const uit = s.querySelector('[data-antwoord]');
    s.querySelectorAll('input').forEach((i) =>
      i.addEventListener('change', () => {
        const goed = i.dataset.goed === '1';
        s.dataset.beantwoord = '1';
        uit.hidden = false;
        uit.dataset.goed = goed ? '1' : '0';
        uit.textContent = `${goed ? 'Klopt.' : 'Net niet.'} ${i.dataset.uitleg}`;
        // het juiste antwoord aanwijzen, ook als de lezer ernaast zat
        s.querySelectorAll('.optie').forEach((l) => {
          const vak = l.querySelector('input');
          l.dataset.rol = vak.dataset.goed === '1' ? 'goed' : vak.checked ? 'mis' : '';
        });
      }),
    );
  });
}

/* ---- Quiz ---- */
{
  document.querySelectorAll('[data-quiz]').forEach((q) => {
    const totaal = q.querySelectorAll('[data-vraagje]').length;
    const score = q.querySelector('[data-quiz-score]');
    // de score verschijnt pas als alle vragen beantwoord zijn; eerder is hij
    // alleen een tussenstand die niets zegt
    q.addEventListener('change', () => {
      const gekozen = [...q.querySelectorAll('[data-vraagje] input:checked')];
      if (gekozen.length < totaal) return;
      const goed = gekozen.filter((i) => i.dataset.goed === '1').length;
      score.hidden = false;
      score.dataset.alles = goed === totaal ? '1' : '0';
      score.textContent =
        `${goed} van de ${totaal} goed. ` +
        (goed === totaal ? 'Dit hoofdstuk zit erin.' : 'Lees de uitleg bij wat je miste; dat is het stuk dat blijft hangen.');
    });
  });
}

/* ---- Grafiek ---- */
{
  // De balken vullen pas als de grafiek in beeld komt; bij het laden zou dat
  // al voorbij zijn voordat de lezer er is. Zonder JavaScript of bij 'minder
  // beweging' blijft de klasse weg en staan de balken meteen vol.
  const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!rustig && 'IntersectionObserver' in window) {
    const kijker = new IntersectionObserver(
      (treffers) => {
        for (const t of treffers) {
          if (!t.isIntersecting) continue;
          t.target.classList.remove('wacht');
          kijker.unobserve(t.target);
        }
      },
      { threshold: 0.4 },
    );
    for (const g of document.querySelectorAll('.grafiek')) {
      g.classList.add('wacht');
      kijker.observe(g);
    }
  }
}

/* ---- Woordenboek ---- */
{
  document.querySelectorAll('[data-woordenboek]').forEach((wb) => {
    const veld = wb.querySelector('[data-zoek]');
    const stand = wb.querySelector('[data-stand]');
    const lijf = wb.querySelector('tbody');
    const knoppen = Array.from(wb.querySelectorAll('[data-sorteer]'));
    const rijen = Array.from(wb.querySelectorAll('tbody tr'));
    // De lijst staat alfabetisch in de data; die volgorde is de A-Z-stand.
    const alfabetisch = rijen.slice();
    const opNiveau = rijen.slice().sort((a, b) => Number(a.dataset.niveau) - Number(b.dataset.niveau));
    function sorteer(hoe) {
      const volgorde = hoe === 'niveau' ? opNiveau : alfabetisch;
      volgorde.forEach((r) => lijf.appendChild(r));
      wb.classList.toggle('op-niveau', hoe === 'niveau');
      knoppen.forEach((k) => k.setAttribute('aria-pressed', String(k.dataset.sorteer === hoe)));
    }
    function filter() {
      const q = veld.value.trim().toLowerCase();
      let n = 0;
      rijen.forEach((r) => {
        const past = !q || r.textContent.toLowerCase().includes(q);
        r.hidden = !past;
        if (past) n += 1;
      });
      stand.textContent = !q
        ? `${rijen.length} woorden`
        : n === 0
          ? 'Niets gevonden. Probeer een ander woord.'
          : `${n} van ${rijen.length} woorden`;
    }
    knoppen.forEach((k) => k.addEventListener('click', () => sorteer(k.dataset.sorteer)));
    veld.addEventListener('input', filter);
    filter();
  });
}

/* ---- Bronnen ---- */
{
  document.querySelectorAll('[data-bronnen]').forEach((blok) => {
    const veld = blok.querySelector('[data-zoek]');
    const keuze = blok.querySelector('[data-hoofdstuk]');
    const alleenOpen = blok.querySelector('[data-open]');
    const stand = blok.querySelector('[data-stand]');
    const groepen = Array.from(blok.querySelectorAll('[data-groep]'));
    const alles = blok.querySelector('[data-alles]');
    let gefilterd = false;
    const items = Array.from(blok.querySelectorAll('[data-item]'));
    const totaal = items.length;
    function filter() {
      const q = veld.value.trim().toLowerCase();
      const slug = keuze.value;
      const open = alleenOpen.checked;
      let n = 0;
      groepen.forEach((g) => {
        let zichtbaar = 0;
        g.querySelectorAll('[data-item]').forEach((li) => {
          const past =
            (!q || li.textContent.toLowerCase().includes(q)) &&
            (!slug || g.dataset.groep === slug) &&
            (!open || li.dataset.status === 'nog-koppelen');
          li.hidden = !past;
          if (past) zichtbaar += 1;
        });
        g.hidden = zichtbaar === 0;
        n += zichtbaar;
      });
      const niets = !q && !slug && !open;
      // wie zoekt, ziet meteen wat past; wie het zoekvak leegmaakt, krijgt de dichte lijst terug
      if (!niets)
        groepen.forEach((g) => {
          g.open = !g.hidden;
        });
      else if (gefilterd)
        groepen.forEach((g) => {
          g.open = false;
        });
      gefilterd = !niets;
      stand.textContent = niets
        ? `${totaal} feiten met een bron`
        : n === 0
          ? 'Niets gevonden. Probeer een ander woord of een ander hoofdstuk.'
          : `${n} van ${totaal} feiten`;
    }
    function knop() {
      const allesOpen = groepen.every((g) => g.hidden || g.open);
      alles.textContent = allesOpen ? 'Alles dichtklappen' : 'Alles openklappen';
      alles.setAttribute('aria-expanded', String(allesOpen));
    }
    alles.addEventListener('click', () => {
      const openen = alles.getAttribute('aria-expanded') !== 'true';
      groepen.forEach((g) => {
        g.open = openen;
      });
      knop();
    });
    groepen.forEach((g) => g.addEventListener('toggle', knop));
    // een link naar /bronnen#krijg-je-je-geld-terug klapt dat hoofdstuk open
    function openDoel() {
      const doel = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      const groep = doel?.closest('[data-groep]');
      if (groep && blok.contains(groep)) {
        groep.open = true;
        doel.scrollIntoView();
      }
    }
    addEventListener('hashchange', openDoel);
    veld.addEventListener('input', filter);
    keuze.addEventListener('change', filter);
    alleenOpen.addEventListener('change', filter);
    filter();
    openDoel();
  });
}

/* ---- Elke pagina ---- */
{
  // een brede tabel scrolt in zijn eigen bak; op een telefoon stapelen de rijen, met de kolomkop erbij
  document.querySelectorAll('main table').forEach((t) => {
    const koppen = Array.from(t.querySelectorAll('thead th'), (th) => th.textContent.trim());
    if (koppen.length >= 3 && !t.closest('[data-woordenboek]')) {
      t.classList.add('tabel-stapel');
      t.querySelectorAll('tbody tr').forEach((rij) =>
        rij.querySelectorAll('td').forEach((cel, i) => {
          cel.dataset.label = koppen[i] ?? '';
        }),
      );
    }
    if (t.parentElement.classList.contains('tabel-scroll')) return;
    const bak = Object.assign(document.createElement('div'), { className: 'tabel-scroll', tabIndex: 0 });
    bak.setAttribute('role', 'region');
    bak.setAttribute('aria-label', 'Tabel, zijwaarts te scrollen');
    t.replaceWith(bak);
    bak.append(t);
  });

  // op een smal scherm vult de inhoudsopgave anders het hele eerste scherm
  if (matchMedia('(max-width: 40rem)').matches) document.querySelector('[data-inhoud]')?.removeAttribute('open');

  // tekst in een tekening krimpt mee op een telefoon; --krimp zet hem terug op een leesbare maat
  const meet = new ResizeObserver((regels) =>
    regels.forEach(({ target }) => {
      const breedte = target.getBoundingClientRect().width;
      if (breedte) target.style.setProperty('--krimp', String(target.viewBox.baseVal.width / breedte));
    }),
  );
  document.querySelectorAll('main svg[viewBox]').forEach((svg) => {
    if (svg.matches('[data-snede]') || svg.querySelector('text, [data-lagen], [data-treden]')) meet.observe(svg);
  });

  // alles wissen wat deze browser over dit onderwerp onthoudt
  document.querySelector('[data-wis]')?.addEventListener('click', (e) => {
    wisAlles();
    e.currentTarget.textContent = 'Gewist';
    setTimeout(() => location.reload(), 600);
  });
}
