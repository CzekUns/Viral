# Dash Dingo — Hybrid 3D vertical slice

**Versione sperimentale giocabile**: due livelli 3D con personaggi a sprite, pensati per browser e smartphone. Rispetta la direzione artistica approvata dal progetto: cartoon, esploratori contemporanei, rovine di civiltà antiche. Le risorse illustrate sono importate dalla cartella `../duo/assets/`, senza rigenerare il protagonista.

## Esperienza

- **WE — Le rovine laterali**: piattaforme su terreno 3D reale con salti, quattro creature, attacco, sei gemme, checkpoint, portone monumentale e archi in rovina. Dash è uno sprite animato su un billboard nel mondo 3D. ◀ ▶ corsa, ▲ ▼ leggero spostamento in profondità, ↥ salto, ✦ attacco.
- **NS — Verso il colosso**: strada archeologica tridimensionale, ostacoli a corsie, sette gemme, lanci di massi nella sezione finale, enorme colosso illustrato in fondo al percorso. Dash è uno sprite animato alle spalle del protagonista (o frontale quando torna indietro). ▲/▼ avanza e torna indietro, ◀ ▶ spostamento laterale, ↥ salto.

## Motore

- `engine.mjs`: renderer WebGL2 senza dipendenze esterne, mesh 3D illuminate a bande (toon), quad billboard con atlas PNG, proiezione prospettica, camera a inerzia. Implementa anche una **compatibilità Canvas2D** che proietta le *stesse* geometrie 3D, con qualità e prestazioni inferiori sui dispositivi privi di WebGL2.
- `world.mjs`: geometria dei due livelli, archi in pietra, colonne e capitelli, piattaforme, strada, masse di roccia; definizioni dei tracciati, pickup e ostacoli.
- `game.mjs`: movimento, fisica del salto, collisioni, checkpoint, sprite e camera dinamica. Look-ahead e camera lag WE; inseguimento prospettico e focus progressivo sul colosso NS; micro-scosse sui danni.
- `index.html`: UI touch e tastiera responsive. Nessuna libreria esterna/CDN, nessuna necessità di bundler.

## Prova e test

Aprire da GitHub Pages: `/dash-dingo/hybrid/`. Per lo sviluppo locale, servire la **radice della repository** con un server HTTP, in modo che il codice in `hybrid/` possa leggere gli atlas da `duo/assets/`.

- `node --check dash-dingo/hybrid/*.mjs` (ogni file singolarmente) e `node dash-dingo/hybrid/tests/geometry.mjs`.
- `python dash-dingo/hybrid/tests/smoke.py` usa Playwright Chromium offline, incorporando temporaneamente gli asset in un documento di prova, così non servono connessioni di rete; salva quattro screenshot del rendering di compatibilità Canvas2D. Le immagini non sono screenshot WebGL2 se la GPU non è disponibile in test.

## Stato e limiti

Questa è una **vertical slice**, non una campagna conclusa. Geometria 3D con decorazioni illustrative, ma le texture 3D definitive, il rigging dei boss, l'audio, tutte le meccaniche e il level design della campagna 40 livelli devono essere ancora prodotti e collaudati. Il colosso è per ora uno sprite illustrato in una scena 3D, non un modello 3D. Il WebGL2 usa shader compilati in browser ma non è stato possibile catturarne l'output in questo ambiente di test, perché il Chromium disponibile non espone WebGL. I test di avvio e movimento sono stati eseguiti con il renderer di compatibilità. Non dichiarare superata la QA completa o verificato il deployment esterno prima di una prova reale.
