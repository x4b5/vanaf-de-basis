/* Schrijft alle tekst van een pagina naar het scherm, ook wat pas na een klik of schuif verschijnt. Voor de proeflezer.
   Gebruik, vanuit de hoofdmap: node .claude/proeflezer/tekst.js shackleton */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const map = (process.argv[2] || '').replace(/^\/|\/$/g, ''), wortel = path.resolve(__dirname, '../..');
const SOORT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
if (!map || !fs.existsSync(path.join(wortel, map, 'index.html'))) { console.error('Geef de map van een pagina, bijvoorbeeld: shackleton'); process.exit(1); }
const server = http.createServer((q, r) => {
  let f = path.join(wortel, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (f.endsWith(path.sep)) f += 'index.html';
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': SOORT[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
server.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  await p.goto(`http://127.0.0.1:${server.address().port}/${map}/`, { waitUntil: 'load' }); await p.waitForTimeout(400);
  console.log(await p.evaluate(async () => {
    const wacht = ms => new Promise(r => setTimeout(r, ms)), schoon = t => t.replace(/[ \t]+/g, ' ').trim(), uit = [];
    document.querySelectorAll('details').forEach(d => { d.open = true; }); await wacht(100);
    for (const d of [document.querySelector('header'), ...document.querySelectorAll('main > section, main > footer, body > footer')].filter(Boolean)) {
      uit.push('\n\n######## ONDERDEEL ########\n' + schoon(d.innerText)); const gezien = new Set(schoon(d.innerText).split('\n').map(schoon));
      const nieuw = wat => { const r = [...d.innerText.split('\n'), ...[...d.querySelectorAll('svg text')].map(t => t.textContent)].map(schoon).filter(x => x && !gezien.has(x)); r.forEach(x => gezien.add(x)); if (r.length) uit.push(`  [na ${wat}]\n  ` + r.join('\n  ')); };
      const tekeningen = [...d.querySelectorAll('svg')].map(s => [...s.querySelectorAll('text')].map(t => t.textContent).join(' | ')).filter(Boolean); if (tekeningen.length) uit.push('  [woorden in de tekeningen] ' + tekeningen.join(' // ')); d.querySelectorAll('svg text').forEach(t => gezien.add(schoon(t.textContent)));
      if (d.id === 'eindtoets') { uit.push(JSON.stringify(window.EINDTOETS?.vragen, null, 1)); continue; }
      for (const s of d.querySelectorAll('input[type=range]')) for (let i = 0; i <= 10; i++) { s.value = +s.min + (s.max - s.min) * i / 10; s.dispatchEvent(new Event('input', { bubbles: true })); await wacht(15); nieuw(`schuif op ${s.value}`); }
      for (let ronde = 0; ronde < 3; ronde++) for (let i = 0; i < 120; i++) { const k = [...d.querySelectorAll('button:not(.reactieknop, #alles-open)')].filter(x => !x.disabled && x.offsetParent)[i]; if (!k) break; const naam = schoon(k.innerText); k.click(); await wacht(20); nieuw(`knop ‘${naam}’`);
        // een knop als Volgende: doorklikken zolang er iets nieuws komt
        for (let n = 0; n < 12 && /^(volgende|verder|klaar)/i.test(naam); n++) { const v = [...d.querySelectorAll('button')].find(x => /^(volgende|verder)/i.test(schoon(x.innerText)) && !x.disabled && x.offsetParent) || d.querySelector('#waar-kies button:not(:disabled)'); if (!v) break; v.click(); await wacht(20); nieuw(`doorklikken ${n + 2}`); } }
    }
    return uit.join('\n');
  }));
  await b.close(); server.close();
});
