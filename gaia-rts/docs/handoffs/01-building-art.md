# 01 — Grafica degli edifici costruibili
## Obiettivo e decisioni
Creare case coerenti con l'architettura FFIX, prima Burmecia, poi altre città. La prospettiva conta più della decorazione: inizialmente le case ImageGen sembravano appoggiate fuori asse sulla griglia. Il metodo sperimentato è blockout geometrico -> elaborazione artistica ImageGen -> verifica su griglia autentica -> integrazione. Non usare una scacchiera inventata dal generatore per convalidare l'allineamento.

Si è poi scelto di adattare la camera a isometria classica. Il passaggio iniziale a 1×1 è stato superato dall'approvazione utente di case da 2×2 tile; non ripristinarlo.

## Asset e codice attivi
- `assets/buildings/burmecia-atlas-12.webp`: 1024×960, trasparente, 4 colonne × 3 righe, celle 256×320. Dodici varianti `burmecia-01` … `burmecia-12`; selezione ciclica durante la costruzione.
- `house-sprites.js`: `loadHouseAtlas`, `houseVariant`, `makeHouseSprite`, `applyHouseTexture`; fallback regionale Alexandria/Lindblum/Burmecia se il nuovo atlante non si carica.
- `HOUSE_FOOTPRINT=2`; `houseSpriteWidth(tile,cells)=tile*cells*Math.SQRT2*.96`. Il metadata storico `oneTile` descrive la normalizzazione grafica, non l'attuale occupazione: width 256/232, height 320/232, anchorY=(8+232/(2√3))/320.
- Il pivot è il centro del basamento, non la punta inferiore del rettangolo PNG. Texture SRGB e filtri LinearFilter; larghezza e altezza seguono il rapporto del canvas.
- Shader sprite: correzione della profondità view-space per la parte bassa, `max(0,-rotatedPosition.y)*sqrt(2)+.012`, con depthTest attivo, per evitare che il terreno tagli il basamento. Non alterare la posizione proiettata.
- `authentic.html`: confronto 12 case su lotti reali 2×2; `village-builder.js`: posa e skin.
- `assets/buildings/prototypes/burmecia-grid-v01.webp` e README sono riferimenti storici della camera precedente, non asset attivo.

## Istruzioni future
1. Renderizzare un blockout con la camera corrente (handoff 02) e footprint esatto. Dare a ImageGen il blockout e riferimenti FFIX, chiedendo solo rifinitura, silhouette e assi invariati; usare tetti curvi, pietra scolpita e blu/viola per Burmecia.
2. Generare varianti isolate su alpha, senza testi o sfondi; controllare base e contatto con tile. Il tetto può sporgere visivamente in altezza, il footprint non deve invadere il terreno adiacente.
3. Sovrapporre gli sprite ritagliati alla vera schermata, senza ridisegnare la griglia. Normalizzare pivot/scala, verificare edifici adiacenti e occlusione con personaggi, poi importare in gioco.
4. Per nuove città non riutilizzare indiscriminatamente il design di Burmecia. Conservare file originali e verificare diritti prima di pubblicare derivati.

## Test e stato
`tests/house-sprites.test.mjs`, `tests/house-preview-layout.test.mjs`, `tests/village-builder.test.mjs`. Commit rilevanti: 6061774e531c (blockout), 6ac56a7ef06b (atlante), c5c3e3dd49f4 (2×2 e clipping). Dodici case integrate; non tutte singolarmente approvate sul dispositivo. Magazzini/caserme restano prototipi geometrici: non confonderli con i nuovi sprite né con le miniature 3D.

## Lindblum V01
- Nuovo atlante `assets/buildings/lindblum-atlas-12.webp`, 1024×960, celle 256×320, alpha ripulita e punta inferiore normalizzata. Identità pietra calda, rame verde e meccanica.
- Le prime tre celle sono abitazioni cicliche da 2×2; le altre nove sono edifici speciali, per ora visibili nell'anteprima dedicata su lotti reali 2×2. Non sostituiscono ancora magazzini/caserme geometrici, che hanno footprint diversi. Verifica visiva Android e allineamento effettivo ancora necessari.
- Menu: Confronta 12 edifici Lindblum. La camera, i personaggi e la griglia non sono stati modificati.

## Treno V01
- Atlante `assets/buildings/treno-atlas-12.webp`, 1024×960, celle 256×320, alpha, edifici normalizzati a 232 px di larghezza e punta inferiore y=312. Pietra scura, ardesia, rame, tende bordeaux.
- Prime quattro celle in rotazione come abitazioni 2×2; tutte le dodici nel confronto Treno. Restanti edifici non ancora collegati a tipi produttivi. Verifica visiva su griglia autentica ancora da completare.

## Villaggio dei Maghi Neri V02
- Atlante `assets/buildings/blackmage-atlas-12.webp`, 1024×960, celle 256×320; palafitte approvate, scalette, porticati, paglia e legno. Alpha ripulita e bordi inferiori normalizzati; pivot standard approssimato sui pali a terra, verifica in-game necessaria.
- Prime tre abitazioni cicliche 2×2; nove edifici speciali in anteprima dedicata. Stile selezionabile manualmente: nessuna nuova città madre o modifica allo spawn di Vivi. Camera, griglia e personaggi invariati.
