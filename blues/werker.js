/* Rekent muziek uit buiten beeld, zodat de pagina niet hapert. */
importScripts('klank.js?v=1', 'stijlen.js?v=1');
onmessage = ({ data: { n, id, stuk } }) => { const r = Klank.render(stuk || Stijlen.stuk(id)); postMessage({ n, r }, Object.values(r.sporen).map(x => x.buffer)); };
