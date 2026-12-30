/* Alle rekenwerk van de pagina, zonder browser: in Node na te rekenen met require('./model.js').Model. */
(function (doel) {
  'use strict';
  /* Gevoeligheid van een lichtcel met één pigment (Govardovskii e.a. 2000, alfaband van vitamine A1).
     De piek van vier kustoctopussen ligt bij 484 tot 488 nanometer (Chung en Marshall 2016). */
  const PIEK = 485;
  function gevoel(nm, piek = PIEK) {
    const x = piek / nm, a = .8795 + .0459 * Math.exp(-((piek - 300) ** 2) / 11940);
    return 1 / (Math.exp(69.7 * (a - x)) + Math.exp(28 * (.922 - x)) + Math.exp(-14.9 * (1.104 - x)) + .674);
  }
  // een beeldscherm maakt kleur met drie lampjes; dit zijn gangbare pieken, elk scherm wijkt iets af
  const LAMP = [612, 535, 460], S = LAMP.map(n => gevoel(n)), SOM = S[0] + S[1] + S[2];
  const lineair = v => (v / 255 <= .04045 ? v / 255 / 12.92 : ((v / 255 + .055) / 1.055) ** 2.4);
  const scherm = v => Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055));
  // hoe licht een kleur is voor de octopus, van 0 tot 1
  const licht = c => c.reduce((t, v, i) => t + lineair(v) * S[i], 0) / SOM;
  const grijs = c => { const g = scherm(licht(c)); return [g, g, g]; };

  // zenuwcellen in miljoenen (tellingen van Young uit 1963, zoals Carls-Diamante ze in 2022 aanhaalt; ogen: midden van 120 tot 180, afgerond)
  const CELLEN = { midden: 45, ogen: 150, armen: 350 };

  // kans op minstens g goed van n bij kop of munt
  function kans(n, g) { let t = 0, c = 1; for (let i = 0; i <= n; i++) { if (i >= g) t += c; c = c * (n - i) / (i + 1); } return t / 2 ** n; }

  // gat en hoofd (afstand tussen de ogen) in millimeter; de proef ging tot 5 millimeter smaller dan het hoofd
  const gat = (g, hoofd = 25) => g >= hoofd ? 'drie' : g >= hoofd - 5 ? 'vier' : 'onbekend';

  // slaap: ongeveer eens per uur ruim een minuut actieve slaap (Pophale e.a. 2023); de precieze minuten zijn gekozen
  const BUIEN = [52, 111, 173, 232], BUI = 1.25;
  const bui = m => BUIEN.some(b => m >= b && m < b + BUI);

  // volgende generatie: helft vrouwtjes, elk legt een aantal eieren, en 1 op de k wordt volwassen
  const volgend = (dieren, eieren, k) => dieren / 2 * eieren / k;

  doel.Model = { PIEK, gevoel, licht, grijs, CELLEN, kans, gat, BUIEN, BUI, bui, volgend };
})(typeof window === 'undefined' ? module.exports : window);
