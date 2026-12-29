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

## Cartoon Ink Pass — 23 dicembre 2026

- **Outline vere sulle mesh 3D WebGL2:** ogni vertice geometrico contiene coordinate baricentriche e flag delle facce visibili; il fragment shader usa `fwidth()` per tracciare linee scure di spessore stabile sullo schermo. Le diagonali artificiali che triangolano i quadrilateri non vengono disegnate. I poligoni superiori delle rocce evitano le linee radiali.
- **Cel shading rafforzato:** tre bande d'illuminazione calibrate sullo stile cartoon; il renderer di compatibilità Canvas2D utilizza gli stessi bordi voluti anziché un wireframe completo.
- **Contatto personaggio–terreno:** ombra morbida proiettata sul piano orizzontale sotto Dash, sia WE sia NS. Intensità ridotta durante i salti; non sostituisce nessuno sprite già approvato.
- **Telecamera:** piccolo feedback visivo agli atterraggi pesanti nel livello WE e maggiore risposta al salto NS, mantenendo lo smorzamento già presente.
- Test: `node tests/geometry.mjs`, `node tests/ink.mjs`, `python tests/smoke.py` su Chromium landscape/portrait (fallback Canvas) e `python tests/webgl-contract.py` (contesto WebGL simulato). **La compilazione degli shader e la qualità su GPU fisica restano da verificare su un browser WebGL2 reale.**

## Character Polish — 23 dicembre 2026

- `character.mjs` contiene un **controller grafico indipendente dalla fisica** che decide frame WE/NS, corsa legata al tempo, piccolo bob, squash/stretch da salto e atterraggio, lean quando si cambia corsia e pulsazione del danno. La hitbox e la velocità del personaggio **non cambiano**.
- `assets/hero-ink.png` deriva **esclusivamente** dalle 14 pose approvate in `../duo/assets/hero-atlas.png`: contorno esterno di 1 px e rimozione delle linee orizzontali di riferimento sotto le pose laterali, senza ridisegnare Dash. Il generatore riproducibile è `tools/build_hero_ink.py` (Pillow + NumPy).
- `engine.mjs` supporta ora il parametro opzionale `lean` per i billboard, con rotazione applicata anche nel fallback Canvas. Le proporzioni di ogni posa rispettano il rapporto altezza/larghezza effettivo del ritaglio PNG.
- `character-lab.html` permette di ispezionare e confrontare il protagonista, fermo, corsa, salto, attacco, danno, fronte/retro su desktop e smartphone senza caricare il livello.
- Test: `node tests/character.mjs`, `python tests/character-lab-smoke.py`, oltre alla geometria, agli shader contract e allo smoke gameplay esistenti.

**Limitazioni:** gli sprite side-on di corsa sono solo 2 e le pose N/S sono 4 per direzione; le deformazioni sono leggere, non generano nuove illustrazioni. Per passare da prototipo a animazione finale servono più fotogrammi originali coerenti e QA WebGL2 reale.

## Campagna a 3 capitoli — 28 dicembre 2026

- **Casse e totem:** 8 casse nel percorso WE e 6 nel percorso NS, costruite con l’asset illustrato già approvato `gate-door`; si rompono con l’attacco e assegnano un reperto, alcune rilasciano uno scudo totem (`totem-small`). I totem fluttuanti danno uno scudo che assorbe un colpo.
- **Arena del guardiano:** terzo percorso giocabile, sbloccato completando WE e NS. Boss originale a 3 fasi derivato dal colosso illustrato già approvato: lancia 2, 3 e 4 massi (`boulder.png`), si inclina in avvertimento e diventa vulnerabile per una finestra dopo ogni raffica. `boss.mjs` contiene la logica pura; `index.html` aggiunge il pulsante 03 e il riepilogo dei capitoli.
- **Salvataggio campagna:** localStorage `dash-hybrid-campaign-v1` ricorda i tre capitoli completati. Non cancella progressi esistenti di altri build.
- **Copyright:** nessun personaggio, logo, musica, dialogo o livello di Crash Bandicoot è usato o copiato. Il protagonista è il dingo esploratore originale del progetto, il boss è il guardiano di roccia originale, casse/totem/massi sono meccaniche generiche e artwork già approvato dal progetto. Il gioco resta un platform d’avventura archeologica originale.
- **Verifiche eseguite:** `node hybrid/tests/boss.mjs`, `geometry.mjs`, `character.mjs`, `ink.mjs`, `node --check` sui moduli; `smoke.py` in Chromium headless (landscape 1000×650 e portrait 390×844, fallback Canvas2D): avvio WE/NS, movimento, sblocco dell’arena, avvio boss, movimento e salto senza errori JS. Screenshot generati: `boss-landscape.png`, `boss-portrait.png`, `we-*.png`, `ns-*.png`.
- **Limiti:** il salvataggio è locale al browser; il rendering WebGL2 non è stato collaudato su GPU fisica in questa sessione; il test smoke usa il fallback Canvas2D. La campagna definitiva della roadmap resta **0/40 livelli accettati**.
