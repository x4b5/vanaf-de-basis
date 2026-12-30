/* Alle cijfers van deze pagina op één plek, met de bron erbij. De links staan onderaan index.html.
   Verandert er hier iets, kijk dan ook de lopende tekst in index.html na. Zonder browser te gebruiken: node -e "require('./cijfers.js')" */
(function (wereld) {
  'use strict';
  // kg CO2 per kWh. datacenter: gemiddelde van alle datacenters, afgeleid van het IEA (De Vries-Gao, 2025). nl: stroommix 2026
  // (CO2emissiefactoren.nl). google: na aftrek van ingekochte groene stroom (Google, 2025).
  const STROOM = { datacenter: 0.396, nl: 0.192, google: 0.094 };

  // Wh per taak: mediaan, laagste en hoogste schatting (TokWatt, tabel 4, 2026). Zonder training en zonder het maken van de chips.
  const TAKEN = [
    { id: 'kort', naam: 'Kort antwoord', los: 'kort antwoord', veel: 'korte antwoorden', wh: 0.34, van: 0.16, tot: 0.99, uitleg: 'Een gewone vraag met een antwoord van een paar alinea’s. Vijf onafhankelijke schattingen liggen dicht bij elkaar.' },
    { id: 'lang', naam: 'Lang antwoord', los: 'lang antwoord', veel: 'lange antwoorden', wh: 2.3, van: 0.97, tot: 3.2, uitleg: 'Bijna zeven keer zoveel als een kort antwoord. Het model berekent elk stukje tekst apart, dus de lengte telt.' },
    { id: 'denk', naam: 'Eerst nadenken', los: 'antwoord met nadenken', veel: 'antwoorden met nadenken', wh: 4.7, van: 1.1, tot: 34, uitleg: 'Het model schrijft eerst een lange tussenredenering die je vaak niet ziet. Die tekst kost evenveel als zichtbare tekst.' },
    { id: 'beeld', naam: 'Afbeelding', los: 'afbeelding', veel: 'afbeeldingen', wh: 1.2, van: 0.63, tot: 13, uitleg: 'Eén afbeelding kost ongeveer drie tot vier korte antwoorden. Een hogere resolutie telt zwaar mee.' },
    { id: 'video', naam: 'Korte video', los: 'korte video', veel: 'korte video’s', wh: 124, van: 4.3, tot: 944, uitleg: 'Een paar seconden video is een grote sprong: honderden korte antwoorden. De spreiding is enorm, want lengte en resolutie tellen dubbel mee.' },
    { id: 'agent', naam: 'Opdracht aan een agent', los: 'opdracht aan een agent', veel: 'opdrachten aan een agent', wh: 150, van: 60, tot: 290, uitleg: 'Een agent werkt zelfstandig door en leest bij elke stap alles opnieuw. Eén opdracht is al snel tientallen rondes. Dit cijfer komt uit het logboek van één gebruiker en is dus onzeker.' },
    { id: 'sessie', naam: 'Programmeersessie', los: 'programmeersessie', veel: 'programmeersessies', wh: 321, van: 41, tot: 1200, uitleg: 'Een werksessie met een agent die code schrijft. Wie dat de hele dag doet, komt volgens dezelfde studie op ruim 2.000 wattuur per dag.' },
  ];

  // kg CO2 per keer. kleur: hoort bij het soort uitstoot en is overal op de pagina gelijk
  const DINGEN = [
    { id: 'thee', naam: 'Kop thee', de: 'één kop thee', kg: 0.0054, kleur: 'huis', som: 'Een kwart liter water koken kost ongeveer 0,028 kWh. Met Nederlandse stroom is dat ruim 5 gram CO₂.' },
    { id: 'tv', naam: 'Uur streamen', de: 'een uur video kijken', kg: 0.0148, kleur: 'huis', som: 'Ongeveer 0,077 kWh per uur volgens het IEA (cijfer uit 2019), vooral voor het scherm.' },
    { id: 'douche', naam: 'Douche', de: 'één douche', kg: 0.4, kleur: 'huis', som: 'De gemiddelde Nederlandse douche duurt 7,4 minuten en gebruikt 55 liter. Dat water met gas verwarmen kost ongeveer 2 kWh aan gas.' },
    { id: 'auto', naam: '10 km rijden', de: '10 kilometer rijden', kg: 1.96, kleur: 'auto', som: 'Een gemiddelde benzineauto stoot 196 gram CO₂ per kilometer uit, inclusief het maken van de benzine.' },
    { id: 'vlees', naam: 'Hamburger', de: 'één hamburger', kg: 2.6, kleur: 'eten', som: '100 gram rundvlees. Een bereide hamburger komt volgens het RIVM op 26 kilo CO₂ per kilo, vooral door methaan van koeien en door veevoer.' },
    { id: 'vlucht', naam: 'Retour Barcelona', de: 'één retour naar Barcelona', kg: 427, kleur: 'vlucht', som: 'Twee keer ongeveer 1.240 kilometer, met 172 gram CO₂ per reiziger per kilometer.' },
  ];
  const KLEUR = { ai: '#3a4cff', huis: '#ffc93c', auto: '#ff8a3d', eten: '#d8434e', vlucht: '#35b5c9', rest: '#cdb9a6', land: '#6fae5c' };

  // De wereld, in miljoen ton CO2 (of CO2-equivalent) per jaar
  const WERELD = { totaal: 58400, vee: 3800, vliegen: 953, nederland: 144.7, dc: [485, 950], ai: [155, 465] };
  const VOETAFDRUK = 8500, MENSEN = 8.2e9, GEBRUIKERS = 1.2e9;
  // aandeel van datacenters in het Nederlandse stroomverbruik, in procenten (CBS, november 2026; 2025 is voorlopig)
  const CBS = [[2017, 1.5], [2018, 2.1], [2019, 2.4], [2020, 2.8], [2021, 3.3], [2022, 4.0], [2023, 4.2], [2024, 4.6], [2025, 5.0]];

  const kgPerTaak = (id, stroom = 'datacenter') => TAKEN.find(t => t.id === id).wh / 1000 * STROOM[stroom];
  /* Een jaar AI. dag: per dag, week: per week, werkdag: 230 dagen per jaar */
  function aiJaar({ kort = 0, denk = 0, beeld = 0, video = 0, agent = 0 }, stroom = 'datacenter') {
    const wh = id => TAKEN.find(t => t.id === id).wh;
    const kwh = (kort * 365 * wh('kort') + denk * 365 * wh('denk') + beeld * 52 * wh('beeld') + video * 52 * wh('video') + agent * 230 * wh('agent')) / 1000;
    return { kwh, kg: kwh * STROOM[stroom] };
  }
  const levenJaar = ({ km = 0, vlucht = 0, vlees = 0, douche = 0 }) => ({ auto: km * 0.196, vlucht: vlucht * 427, eten: vlees * 52 * 2.6, huis: douche * 365 * 0.4 / 7.4 });

  // Nederlandse notatie: hele getallen boven de 10, daaronder één of twee cijfers
  const nl = (n, d) => { const a = Math.abs(n); return n.toLocaleString('nl-NL', { maximumFractionDigits: d ?? (a >= 10 ? 0 : a >= 1 ? 1 : a >= 0.1 ? 2 : 3) }); };
  const grof = n => { if (n < 20) return nl(n); const m = 10 ** (Math.floor(Math.log10(n)) - 1); const r = Math.round(n / m) * m; return r >= 1e6 ? nl(r / 1e6, 1) + ' miljoen' : nl(r, 0); };
  const gewicht = kg => kg >= 1000 ? nl(kg / 1000, 1) + ' ton' : kg >= 1 ? nl(kg) + ' kilo' : (kg >= 0.02 ? grof(kg * 1000) : nl(kg * 1000)) + ' gram';

  const uit = { STROOM, TAKEN, DINGEN, KLEUR, WERELD, VOETAFDRUK, MENSEN, GEBRUIKERS, CBS, kgPerTaak, aiJaar, levenJaar, nl, grof, gewicht };
  if (typeof module !== 'undefined') module.exports = uit; else wereld.Cijfers = uit;
})(typeof window === 'undefined' ? globalThis : window);
