/* Zijn leven op de kaart: elk moment heeft een plek. Kaart uit kaart.js. */
(function () {
  'use strict';
  const { GEEL, ROOD, INKT, BLEEK, WIT, tekst, lijn, rond, vak, zet, $ } = T, C = 'https://commons.wikimedia.org/wiki/File:', K = 'https://kinginstitute.stanford.edu/';
  // [jaar, plaats op de kaart, kop, leeftijd, tekst, foto, bron]
  const J = [
    ['1929', 'Atlanta', 'Een domineeszoon', '', 'Op 15 januari wordt in Atlanta Michael King geboren. Zijn vader en zijn grootvader van moeders kant zijn dominee van dezelfde kerk, Ebenezer. Het gezin heeft het beter dan veel buren en leeft toch onder dezelfde regels.'],
    ['1934', 'Atlanta', 'Een andere naam', '5 jaar', 'Zijn vader komt terug van een reis naar Duitsland, het land van de kerkhervormer Maarten Luther. Hij verandert zijn eigen naam en die van zijn zoon in Martin Luther King.'],
    ['1935', 'Atlanta', 'Het vriendje aan de overkant', '6 jaar', 'Hij gaat naar school, en zijn witte speelkameraad ook. Het zijn twee verschillende scholen. Kort daarna mogen ze van de ouders van het vriendje niet meer samen spelen.', 'fontein'],
    ['1944', 'Dublin', 'Staan in de bus', '15 jaar', 'In Dublin, Georgia, houdt hij een prijstoespraak over zwarte burgers en de grondwet. Op de terugweg moet hij zijn plaats in de bus afstaan en urenlang staan. Zo boos was hij nog nooit geweest, vertelde hij later.', null, 'king-delivers-negro-and-constitution-oratorical-contest'],
    ['1944', 'Simsbury', 'Een zomer zonder bordjes', '15 jaar', 'Hij plukt tabak in Connecticut om zijn studie te betalen. Verbaasd schrijft hij naar huis dat er voorbij Washington geen scheiding meer is en dat je overal mag zitten. In de herfst begint hij aan Morehouse College, vijftien jaar oud.', null, 'king-papers/documents/martin-luther-king-sr-1'],
    ['1948', 'Chester', 'Gandhi op papier', '19 jaar', 'Op een seminarie bij Philadelphia leest hij filosofen en theologen, en over Gandhi in India. Hij twijfelt of naaste liefde iets kan uitrichten tegen een heel systeem.'],
    ['1953', 'Marion', 'Coretta Scott', '24 jaar', 'In Boston, waar hij aan zijn proefschrift werkt, leert hij Coretta Scott kennen. Zij studeert zang en is al langer actief voor de vrede dan hij. Ze trouwen op 18 juni bij haar ouders in Alabama.', 'coretta', 'king-coretta-scott'],
    ['1954', 'Montgomery', 'Een rustige eerste kerk', '25 jaar', 'Hij wordt dominee van een kerk in Montgomery, op een steenworp van het parlement van Alabama. In datzelfde jaar verklaart het Hooggerechtshof gescheiden scholen in strijd met de grondwet. In de praktijk verandert er bijna niets.'],
    ['1955', 'Montgomery', 'De bussen blijven leeg', '26 jaar', 'Na de arrestatie van Rosa Parks organiseren anderen een boycot. King is nieuw in de stad, heeft nog geen vijanden en kan spreken. Zo wordt hij voorzitter.', 'bus', 'montgomery-bus-boycott'],
    ['1956', 'Montgomery', 'Een bom op de veranda', '27 jaar', 'Eind januari ontploft er een bom bij zijn huis. Coretta en hun baby zijn binnen en blijven ongedeerd. Een boze menigte verzamelt zich, deels gewapend. King vraagt iedereen naar huis te gaan. Zelf heeft hij dan nog wapens in huis.', null, 'king-requests-gun-permit-night-watchman'],
    ['1957', 'Atlanta', 'Een organisatie van dominees', '28 jaar', 'Zuidelijke voorgangers richten de SCLC op, met King als voorzitter. Bayard Rustin, Ella Baker en Stanley Levison bedachten mee. Baker zet het kantoor op en leidt het een tijd, zonder er ooit de vaste baas te mogen zijn.'],
    ['1958', 'New York', 'Een briefopener', '29 jaar', 'Tijdens een signeersessie in Harlem steekt een verwarde vrouw hem in de borst, vlak naast de grote slagader. Hij overleeft het en vraagt om hulp voor haar in plaats van straf.'],
    ['1959', 'India', 'Op bezoek bij Gandhi’s erfgenamen', '30 jaar', 'Vijf weken reizen Coretta en hij door India. Ze spreken mensen die met Gandhi hebben gelopen. King komt terug met het idee dat geweldloosheid geoefend en georganiseerd moet worden.', null, 'india-trip'],
    ['1960', 'Atlanta', 'Eén telefoontje', '31 jaar', 'Studenten gaan in heel het Zuiden aan lunchtafels zitten waar ze niet mogen eten. King doet mee en krijgt vier maanden dwangarbeid, zogenaamd om een oude verkeersboete. Presidentskandidaat Kennedy belt Coretta. Veel zwarte kiezers onthouden dat.', null, 'king-transported-georgia-state-prison-john-f-kennedy-calls-coretta-scott-king-over-jailing'],
    ['1961', 'Albany', 'Een campagne die vastloopt', '32 jaar', 'In Albany, Georgia, gaan honderden mensen de cel in. De politiechef houdt zich keurig. Na maanden is er niets getekend. King noemt het later een les.'],
    ['1963', 'Birmingham', 'Brief uit de cel', '34 jaar', 'In de cel schrijft hij in de kantlijn van een krant zijn beroemdste tekst. In mei lopen duizenden kinderen de straat op, en de hele wereld ziet honden en brandslangen.', null, 'birmingham-campaign'],
    ['1963', 'Washington', 'Een kwart miljoen mensen', '34 jaar', 'Op 28 augustus staat het rond de spiegelvijver vol, voor werk én vrijheid. Achttien dagen later doodt een bom in een kerk in Birmingham vier meisjes. King spreekt op hun begrafenis.', 'mars', 'march-washington-jobs-and-freedom'],
    ['1964', 'Oslo', 'De Nobelprijs', '35 jaar', 'In juli tekent president Johnson de wet tegen rassenscheiding. In december krijgt King de Nobelprijs voor de Vrede. De 54.000 dollar geeft hij weg aan de beweging. Een maand eerder heeft de FBI hem een anonieme brief gestuurd.', null, 'nobel-peace-prize'],
    ['1965', 'Selma', 'Vierenvijftig mijl', '36 jaar', 'In Selma mag vrijwel geen zwarte inwoner stemmen. Na drie pogingen lopen duizenden mensen in vijf dagen naar Montgomery. Op 6 augustus wordt de kieswet getekend.', 'selma', 'selma-montgomery-march'],
    ['1965', 'Amsterdam', 'Eredoctor in Amsterdam', '36 jaar', 'In augustus 1964 sprak hij al op een baptistencongres in de RAI. In oktober 1965 komt hij terug: de Vrije Universiteit maakt hem eredoctor. Uit de Verenigde Staten en Zuid-Afrika komen boze brieven.', null, 'https://vu.nl/nl/verhalen/eredoctor-martin-luther-king-jr'],
    ['1966', 'Chicago', 'Het noorden slaat terug', '37 jaar', 'Hij huurt met zijn gezin een flat in een achterbuurt in Chicago. Bij een mars door een witte wijk raakt een steen hem aan het hoofd. Zoveel haat had hij in het Zuiden nog niet gezien, zegt hij.', null, 'chicago-campaign'],
    ['1967', 'New York', 'Tegen de oorlog', '38 jaar', 'Op 4 april keert hij zich in een kerk in New York tegen de oorlog in Vietnam. Kranten, president en bondgenoten vallen over hem heen. In november kondigt hij een campagne aan van arme mensen van elke kleur.', null, 'encyclopedia/beyond-vietnam'],
    ['1968', 'Memphis', 'Bij de vuilnismannen', '39 jaar', 'Hij steunt een staking van 1.300 vuilnismannen in Memphis. Op 4 april, een jaar na zijn rede over Vietnam, wordt hij op het balkon van zijn motel doodgeschoten.', 'man', 'memphis-sanitation-workers-strike']];
  const F = {
    fontein: [960, 658, 'Een man met hoed drinkt bij een watertank met het bordje Colored. Ernaast hangen bordjes voor gescheiden toiletten.', 'Drinkwater met een bordje, Oklahoma City, 1939. Foto: Russell Lee', '%22Colored%22_drinking_fountain_from_mid-20th_century_with_african-american_drinking.jpg'],
    coretta: [500, 723, 'Portret van Coretta Scott King.', 'Coretta Scott King in 1964. Foto: Herman Hiller', 'Coretta_Scott_King_1964.jpg'],
    bus: [960, 627, 'Een geel-groene stadsbus uit de jaren vijftig in een museum, met Cleveland Ave op het bord.', 'De bus van Rosa Parks, nu in het Henry Ford Museum. Foto: Rmhermen', 'Rosa_Parks_Bus.jpg', 'CC BY-SA 3.0'],
    mars: [960, 1437, 'Een enorme menigte aan weerszijden van een lange vijver, met een hoge obelisk aan het eind.', 'De mars op Washington, 28 augustus 1963. Foto: Warren K. Leffler', 'March_on_Washington_edit.jpg'],
    selma: [500, 334, 'Een rij mensen loopt langs een weg, sommigen met Amerikaanse vlaggen.', 'Onderweg van Selma naar Montgomery, 1965. Foto: Peter Pettus', 'Selma_to_Montgomery_Marches.jpg'],
    man: [960, 1280, 'Beelden van stakers met borden waarop I am a man staat.', 'De staking in Memphis, nagebouwd in het National Civil Rights Museum. Foto: Adam Jones', 'I_Am_a_Man_-_Diorama_of_Memphis_Sanitation_Workers_Strike_-_National_Civil_Rights_Museum_-_Downtown_Memphis_-_Tennessee_-_USA.jpg', 'CC BY-SA 3.0']
  };
  const ver = { India: 'India', Oslo: 'Oslo', Amsterdam: 'Amsterdam' }; let n = 0; const s = $('leven-schuif'); s.max = J.length - 1;
  const teken = zet('levenplaat', b => {
    const y0 = 215, y1 = 850, k = b / 960, h = (y1 - y0) * k, x = v => v * k, y = v => (v - y0) * k, plek = i => ver[J[i][1]] ? [925, 470] : KAART.plek[J[i][1]];
    let u = `<defs><clipPath id="kaartvak"><rect width="${b}" height="${h}" rx="4"/></clipPath></defs><g clip-path="url(#kaartvak)">${vak(0, 0, b, h, '#d6e6ee')}<g transform="scale(${k}) translate(0 ${-y0})"><path d="${KAART.land}" fill="#fff"/><path d="${KAART.zuid}" fill="#e6e2d3"/><path d="${KAART.grens}" fill="none" stroke="#b9b5a6" stroke-width="${1 / k}"/><path d="${KAART.land}" fill="none" stroke="${INKT}" stroke-width="${1.3 / k}"/></g>`;
    u += tekst(x(120), y(745), 'Het Zuiden', { maat: b < 480 ? 14 : 17, vet: 1 });
    for (let i = 1; i <= n; i++) { const a = plek(i - 1), c = plek(i); if (a[0] !== c[0] || a[1] !== c[1]) u += lijn(x(a[0]), y(a[1]), x(c[0]), y(c[1]), i === n ? ROOD : INKT, i === n ? 3.5 : 1.6, i === n ? '' : '2 6'); }
    for (let i = 0; i < n; i++) u += rond(x(plek(i)[0]), y(plek(i)[1]), 4.5, INKT, WIT, 1.5);
    const [px, py] = plek(n).map((v, i) => i ? y(v) : x(v)), naam = ver[J[n][1]] ? 'Naar ' + J[n][1] + ' →' : J[n][1], w = Helder.wijd(naam, 600) * 17 + 20, r = px + w + 24 > b;
    u += rond(px, py, 15, GEEL, INKT, 2) + rond(px, py, 5, INKT, 'none', 0) + vak(r ? px - 22 - w : px + 22, py - 16, w, 32, WIT, 3, INKT, 2) + tekst((r ? px - 22 - w : px + 22) + 10, py + 6, naam, { vet: 1, maat: 17 });
    return { h, s: u + '</g>' };
  });
  function toon() {
    const j = J[n], b = j[6]; s.value = n; $('o-leven').textContent = j[0]; s.setAttribute('aria-valuetext', `${j[0]}, ${j[2]}`);
    $('leven-tekst').innerHTML = `<h3>${j[2]}</h3><p class="leeftijd">${j[0]}, ${j[1]}${j[3] ? ', ' + j[3] : ''}</p><p>${j[4]}${b ? ` <a href="${b.startsWith('http') ? b : K + b}" target="_blank" rel="noopener">Meer hierover</a>` : ''}</p>`;
    $('leven-terug').disabled = !n; $('leven-door').disabled = n === J.length - 1; teken();
    const f = F[j[5]], e = $('leven-foto'); e.hidden = !f; if (f) e.innerHTML = `<img src="foto/${j[5]}.jpg" width="${f[0]}" height="${f[1]}" alt="${f[2]}"><figcaption>${f[3]}, <a href="${C}${f[4]}" target="_blank" rel="noopener">Wikimedia Commons</a>, ${f[5] ? '<a href="https://creativecommons.org/licenses/by-sa/3.0/deed.nl" target="_blank" rel="noopener">CC BY-SA 3.0</a>' : 'publiek domein'}, verkleind.</figcaption>`;
  }
  s.addEventListener('input', () => { n = +s.value; toon(); });
  $('leven-terug').addEventListener('click', () => { n = Math.max(0, n - 1); toon(); }); $('leven-door').addEventListener('click', () => { n = Math.min(J.length - 1, n + 1); toon(); }); toon();
})();
