/* Zonnetijden, berekend met de benadering van Jean Meeus die ook NOAA gebruikt. Alles in minuten na
   middernacht, Nederlandse wintertijd (UTC+1). Zonsopkomst en -ondergang: bovenrand van de zon op de horizon. */
(function (doel) {
  'use strict';
  const rad = Math.PI / 180, sin = x => Math.sin(x * rad), cos = x => Math.cos(x * rad), tan = x => Math.tan(x * rad);

  // stand van de zon: declinatie (graden) en tijdsvereffening (minuten), op een moment in ms UTC
  // anders: { scheef, baan } vervangt de scheve stand (graden) en de langgerektheid van de baan door een zelfgekozen waarde
  function stand(ms, anders = {}) {
    const T = (ms / 86400000 + 2440587.5 - 2451545) / 36525;
    const L = 280.46646 + T * (36000.76983 + T * 0.0003032), M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    const echt = 0.016708634 - T * 0.000042037, e = anders.baan ?? echt;
    const C = e / echt * (sin(M) * (1.914602 - T * 0.004817) + sin(2 * M) * (0.019993 - 0.000101 * T) + sin(3 * M) * 0.000289);
    const om = 125.04 - 1934.136 * T, lengte = L + C - 0.00569 - 0.00478 * sin(om);
    const eps = anders.scheef ?? 23.439291 - 0.0130042 * T + 0.00256 * cos(om), y = tan(eps / 2) ** 2;
    const E = y * sin(2 * L) - 2 * e * sin(M) + 4 * e * y * sin(M) * cos(2 * L) - y * y / 2 * sin(4 * L) - 1.25 * e * e * sin(2 * M);
    return { decl: Math.asin(sin(eps) * sin(lengte)) / rad, vereffening: 4 * E / rad };
  }

  function dag(nacht, plaats, anders) { // nacht = middernacht Nederlandse tijd, in ms UTC
    const reken = kant => {
      let t = 720;
      for (let i = 0; i < 5; i++) {
        const s = stand(nacht + t * 60000, anders);
        const c = cos(90.833) / (cos(plaats.breedte) * cos(s.decl)) - tan(plaats.breedte) * tan(s.decl);
        const boog = Math.acos(Math.max(-1, Math.min(1, c))) / rad; // 0: de zon komt niet op, 180: hij gaat niet onder
        t = 780 - 4 * plaats.lengte - s.vereffening + kant * 4 * boog;
      }
      return t;
    };
    const op = reken(-1), onder = reken(1);
    return { datum: new Date(nacht + 3600000), op, onder, licht: onder - op, midden: (op + onder) / 2 };
  }

  // hoe hoog de zon staat (graden), op t minuten na middernacht; s komt uit stand()
  function hoogte(t, plaats, s) {
    const uur = (t - (780 - 4 * plaats.lengte - s.vereffening)) / 4;
    return Math.asin(sin(plaats.breedte) * sin(s.decl) + cos(plaats.breedte) * cos(s.decl) * cos(uur)) / rad;
  }

  doel.zon = { stand, dag, hoogte };
})(typeof window === 'undefined' ? globalThis : window);
