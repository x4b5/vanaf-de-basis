/* Rekent de lagen van een stijl uit buiten de pagina om, zodat scrollen soepel blijft. */
importScripts('klank.js?v=1');
onmessage = ({ data: { nr, stijl, laag, tempo, sr } }) => { const [L, R] = self.Klank.laag(stijl, laag, tempo, sr); postMessage({ nr, L, R }, [L.buffer, R.buffer]); };
