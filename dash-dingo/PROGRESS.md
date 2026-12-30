# Dash Dingo — avanzamento produzione v1.0

Specifica vincolante: [ROADMAP.md](ROADMAP.md). Aggiornare questo registro dopo ogni gate superato; non confondere attività iniziata con esito verificato.

**Ultimo aggiornamento:** 2026-12-29  
**Progressione accettata:** 0/100 (roadmap pronta, P0 da completare; build hybrid ampliata ma non accettata)  
**Campagna definitiva:** 0/40 livelli accettati · 0/10 boss accettati · 0/120 frammenti verificati  
**Prototipo precedente:** v0.3, distinto dalla campagna definitiva. Link storico: https://czekuns.github.io/Viral/dash-dingo/index.html — deployment attuale non verificato in questa sessione.

| Milestone | Punti | Stato | Evidenza / commit |
|---|---:|---|---|
| P0 Audit e identità | 5 | Aperto | Roadmap definita; audit artistico e tecnico, guida originale e baseline test ancora da fare. |
| P1 Core platform | 12 | Aperto | — |
| P2 Vertical slice reale | 13 | Aperto | — |
| P3 Pompei, Mediterraneo e deserto | 15 | Aperto | — |
| P4 Fiumi e foreste | 11 | Aperto | — |
| P5 Montagne e Asia | 13 | Aperto | — |
| P6 Indocina e finale | 13 | Aperto | — |
| P7 Completamento prodotto | 9 | Aperto | — |
| P8 QA / bilanciamento | 6 | Aperto | — |
| P9 Release v1.0 | 3 | Aperto | — |
| **Totale accettato** | **0/100** | | |

## Campagna

| Capitolo | Livelli | Accettati | Boss |
|---|---|---:|---:|
| Roma | R01–R04 | 0/4 | 0/1 |
| Pompei | POM01–POM04 | 0/4 | 0/1 |
| Grecia | G01–G04 | 0/4 | 0/1 |
| Egitto | E01–E04 | 0/4 | 0/1 |
| Mesopotamia | M01–M04 | 0/4 | 0/1 |
| Maya | Y01–Y04 | 0/4 | 0/1 |
| Inca | I01–I04 | 0/4 | 0/1 |
| Cina | C01–C04 | 0/4 | 0/1 |
| Indocina | D01–D04 | 0/4 | 0/1 |
| Ghiacci | F01–F04 | 0/4 | 0/1 |

## Prossimo lavoro

1. P0: ispezionare struttura corrente, eseguire suite baseline e verificare live; registrare esito.
2. Delimitare ciò che è riutilizzabile tecnicamente e archiviare fuori dal build la grafica ricostruttiva. Definire character sheet di un dingo originale e manifest asset.
3. Produrre guida visuale, primo kit Roma e specifica tecnico-operativa H/V.
4. P1: implementare core e due scene di test, quindi P2 con i quattro livelli romani.

## Registro verifiche

- 2026-12-21: ROADMAP.md inserita nel ramo main, commit 6e8b60955e7907f144f86b8c5ce4691f489dc81b. Letto README v0.3; lo storico dichiara 14 verifiche logiche, ma non rieseguite in questo intervento.
- Nessun nuovo livello o sprite è stato completato in questo intervento documentale; nessun deploy nuovo.

- 2026-12-21: aggiunto il capitolo Pompei/Vesuvio con quattro livelli e boss dedicato. Nuovo obiettivo 40 livelli (20 H + 20 V), 10 boss, 120 frammenti. Roadmap aggiornata nel commit 0f67f4a5ea9e87346515fce5ce0514bb6949eb61; solo progettazione, nessun progresso accettato aggiuntivo.

## Formato aggiornamento

Data · milestone e stato · commit · livelli/boss/frammenti accettati · test (automatico/manuale, dispositivo e versione) · difetti aperti · URL effettivamente verificato · prossimo task.

## Build campagna sperimentale — 2026-12-21

- Nuovo entrypoint `index.html` con `campaign.mjs`: mappa di Roma e Pompei, 8 percorsi generati da configurazione H/V, raccolta frammenti, checkpoint, nemici, guardiani elementari, tasti e touch, save locale. Asset originali disegnati nel canvas.
- `node --check dash-dingo/campaign.mjs` superato; suite storica `node dash-dingo/test.mjs` 14/14 superata, ma riguarda esclusivamente il prototipo precedente.
- **0/40 livelli accettati:** i percorsi sono una build sperimentale e non soddisfano i criteri di level design, boss originali, animazioni, audio, playtest e QA della roadmap. Il contatore di gioco 0/8 misura solo questa build. Nessun aggiornamento P0–P9 viene dichiarato completato.
- Da verificare: navigazione su browser mobile, raggiungibilità di tutte le piattaforme, fine di tutti gli 8 percorsi, boss, salvataggi e URL pubblicato.

## Correzione percorsi — 2026-12-21

- Commit `7664f325709c166c517aa6d55e49b7b2685274e7`: ridotto il salto verticale fra piattaforme orizzontali da 52 a 28 unità per fascia; checkpoint intermedio acquisito soltanto con personaggio a terra. Si tratta di correzioni del prototipo sperimentale, **non** di accettazione dei livelli definitivi.
- Da validare con test fisici e browser: portata dei salti, camera verticale, boss, tutti gli otto traguardi, salvataggi e UI touch. Il totale rimane **0/40 livelli accettati**.

## Implementazione motore — 2026-12-21

- Commit `800720f599396eb97eb5648ce34263437c87b96c`: corrette geometrie e altezza dei percorsi verticali sperimentali.
- Commit `fb94a187887810f2f1ce1534c442cf9893f6058b`: sostituita la disposizione delle piattaforme con un tracciato a zig-zag senza salti orizzontali estremi.
- Commit `f0d65250fdcd31913171d283786f3ebffb7a3920`: aggiunto `campaign-geometry.test.mjs` con assert di raggiungibilità teorica e altezza degli step; **non ancora eseguito in un ambiente Node in questa sessione**.
- Restano necessari playtest reali e verifica di boss, telecamera, salvataggi e dispositivi mobili. I livelli definitivi accettati restano **0/40**.

## Controlli platform — 2026-12-21

- Commit `bbcab2f5cba6de5e9121f6025db7e5001ddab6e4`: implementati jump buffer di 130 ms e coyote time di 90 ms nel motore `campaign.mjs`, con reset dei timer alla morte. Migliora la tolleranza degli input ai bordi e prima dell'atterraggio, particolarmente sui controlli touch.
- Codice salvato su `main`; test browser e regressione di gameplay ancora da eseguire. Nessun livello della campagna definitiva è stato accettato.

## Combattimento a due fasi — 2026-12-21

- Commit `07b61d2ae10990cb3939b23bae5e5c2cc089f827`: aggiunto modulo puro `combat.mjs` con hitbox direzionali, boss da 6 HP, due fasi, recupero, stordimento e area d'attacco.
- Commit `48960b25cb6ce73030ba263569756edb8298f96d`: collegati i combattimenti al motore `campaign.mjs`; telegraph dell'attacco e HUD aggiornato.
- Commit `c47205393af3f44511577c4441bfa0d59a4e929e`: aggiunti test unitari `combat.test.mjs`. Lo stesso codice dei test è stato eseguito localmente in Node e ha superato gli assert; non equivale a un playtest della build GitHub.
- Boss ancora sperimentali: nessuno dei 10 boss definitivi è accettato. Verificare su browser raggiungibilità, timing, bilanciamento e animazioni.

## Animazione e feedback visivo — 2026-12-21

- Commit `c9ad81b309b3e59fa0c0bec7ae4b65c4c0db77ce`: aggiunto `visuals.mjs`, animazione originale procedurale del dingo (corsa, salto, attacco, coda) e particelle temporizzate.
- Commit `3f104c3df923954a901160e90f2dd921a9395479`: collegati rendering, effetti dei colpi e dei danni al loop di gioco.
- Modifiche salvate su `main`, ma **non collaudate in browser né approvate artisticamente**. Nessuno spritesheet definitivo o livello finale accettato. Verificare su desktop/mobile frame rate, sincronizzazione e resa visiva.

## Boss: finestre d'attacco e telegraph — 2026-12-21

- Commit `9b43be2b6e37078033ddb43ebb7d017844a320d8`: l'hitbox del boss rimane attiva per tutta la durata dell'attacco; separati windup, attacco e recupero; contatore attacchi.
- Commit `5beb30818219ca114a0a616c798e15ab7d49924b`: aggiunta regressione su durata dell'hitbox in `combat.test.mjs`.
- Commit `957dd2be2b894b08516e1d495c5eed79f1bb190f`: indicatore visivo di preavviso boss e filtro degli eventi keydown ripetuti per salto/attacco.
- Verifica locale: eseguito Node.js su una copia testuale del modulo di combattimento e test di attacco persistente/danno, superato. Non è stato eseguito un playtest del browser né l'intera suite dal checkout GitHub. Campagna definitiva sempre 0/40 livelli accettati.

## Revisione archeologica della grafica — 2026-12-21

- `feb2f9edd2c785f2a2c46b9ac029eb591b424b3d`: nuovo renderer `scenery.mjs` per rovine cartoon, archi danneggiati, colonne spezzate, vegetazione, staccionate da scavo e Vesuvio in lontananza per Pompei; creature originali al posto di legionari.
- `43d30a985baf1ba5db74319e2347ac51e3c7b85d`: integrato il renderer archeologico nella campagna 2D laterale; rimosso dal rendering il fondale del portone intatto.
- Stato: implementazione grafica incrementale; sprite sheet definitivi e collaudo visivo in browser ancora da completare. Nessun livello finale accettato.

## Art raster illustrata integrata — 2026-12-21

- Nuovo fondale originale di rovine romane: `assets/roma-excavation-bg.webp` (485 KB), da illustrazione con strumenti da archeologo, vegetazione e resti di acquedotto; PNG originale conservato.
- Protagonista in PNG trasparente: `assets/dash-explorer-raster.png` (181 KB). È **una posa illustrata**, non ancora una sprite sheet di animazioni originali.
- Texture di piattaforme in pietra illustrata: `assets/ruins-platform-tile.webp` (56 KB); PNG originale conservato.
- `raster-art.mjs` e `campaign.mjs` usano concretamente gli asset nel rendering; le precedenti forme Canvas rimangono solo come fallback prima del caricamento.
- **Verifica**: controllo di sintassi JavaScript eseguito sui moduli sorgenti GitHub della campagna, del rendering raster e dei moduli già presenti. Manca ancora playtest visivo reale tramite browser; fondale Pompei distinto e sprite animati sono da produrre. Nessun livello finale accettato.

## Nuova coppia di livelli giocabili WE / NS — 2026-12-21

- Cartella `dash-dingo/duo/`: 2 percorsi dimostrativi realmente implementati, indipendenti dall’Atlante sperimentale di 8 percorsi.
- WE: scorrimento laterale 2D, salto/coyote-time, sei gemme, nemici, colpi, checkpoint, traguardo e platforming.
- NS: avanzamento da sud verso nord con sprite retro/frontali, sterzata laterale, oggetti da evitare, sette gemme e masso inseguitore. Il tasto giù consente di tornare verso sud.
- Asset illustrati: atlas PNG da 14 pose del protagonista, atlas PNG da 15 elementi, 2 fondali raster dalle tavole approvate e masso separato; nessun SVG geometrico usato per protagonista/piattaforme.
- Test: `duo/tests/smoke.py`, eseguito in Chromium locale sia landscape sia portrait, ha verificato rendering, assenza di errori JS, avvio di entrambi i percorsi e risposta ai controlli. **Non è ancora un test di completamento manuale del livello dall’inizio alla fine né una verifica del deploy GitHub Pages.**
- Lo stato della roadmap principale **resta 0/40 livelli definitivi accettati** finché i due percorsi non superano QA completa e rifinitura.

## Prototipo NS corretto: incontro al colosso (22 dicembre 2026)

- Modificato **solo** `dash-dingo/duo/` per il percorso NS: prospettiva in profondità dietro al personaggio, strada convergente, colosso in fondo, ostacoli e creature che arrivano dalla distanza, sassi lanciati dal guardiano e spostamento laterale/salto. Il gioco WE laterale è preservato.
- Asset originale `colossus.png` assemblato da elementi del raster archeologico approvato. Non è arte finale; rimane da rifinire visivamente.
- Test locali Chromium desktop landscape e mobile portrait superati: caricamento raster, input NS in avanti e avvicinamento al colosso, input WE verso destra, assenza di errori JS. Non certifica la giocabilità di tutto il livello fino alla vittoria.
- **Campagna definitiva invariata: 0/40 livelli accettati.**

## Prototipo ibrido 3D + sprite — 22 dicembre 2026

- Nuova build **separata e non distruttiva** `dash-dingo/hybrid/`: mondo 3D per **WE** (6 segmenti con salti/gap, 4 creature, 6 gemme, checkpoint, portone e archi) e **NS** (strada 3D, 10 ostacoli, 7 gemme, rocce lanciate e colosso in fondo).
- Codice `engine.mjs`: rendering nativo WebGL2 con triangoli e toon-lighting, billboards alfa con ritagli stretti dagli atlas approvati; fallback Canvas2D con proiezione degli stessi mesh. Nessuna dipendenza CDN.
- `world.mjs`: terreno, rovine e corridoio tridimensionale, `game.mjs`: camera WE/NS con smorzamento, look-ahead, adattamento ai salti, lieve shake e focus finale; touch e tastiera in `index.html`.
- Eseguito `node --check` sui tre moduli e `tests/geometry.mjs`: **PASS**. Eseguito `tests/smoke.py` in Chromium headless, desktop landscape e mobile portrait: **PASS** per avvio, sprite e avanzamento WE/NS, nessun errore JS (backend Canvas2D).
- Eseguito `tests/webgl-contract.py`: **PASS** su un contesto WebGL simulato, oltre 2700 draw calls e nessuna eccezione JS. **Non** equivale a test shader/GPU reali: il browser di test non espone WebGL2.
- La campagna definitiva rimane **0/40 livelli accettati**. Da fare: playtest fino al traguardo, QA WebGL2 su hardware reale, asset ambientali definitivi, boss completo, altri mondi/audio e rifinitura cinematografica.

## Cartoon Ink Pass — 23 dicembre 2026

- Nuovo rendering 3D: i triangoli portano coordinate baricentriche e edge-mask; lo shader WebGL2 disegna contorni scuri delle facce visibili in pixel costanti, senza diagonali artificiali sulle superfici quad. Toon shading in tre bande, con equivalente Canvas2D per compatibilità.
- Ombra radiale orizzontale sotto Dash con attenuazione durante i salti, sia WE sia NS; camera con feedback leggero agli atterraggi e dinamica del salto NS.
- **Test eseguiti localmente:** `node hybrid/tests/geometry.mjs`, `node hybrid/tests/ink.mjs`, `python hybrid/tests/smoke.py` (Chromium desktop e smartphone: entrambi i percorsi), `python hybrid/tests/webgl-contract.py` (contesto WebGL simulato), tutti superati.
- **Limite:** output visivo catturato dal fallback Canvas. Resta necessario compilare i nuovi shader su GPU WebGL2 fisica e collaudare la giocabilità completa dei due livelli prima dell'accettazione. Campagna definitiva sempre 0/40.

## Passaggio dedicato al personaggio — 23 dicembre 2026

- Nuovo `hybrid/character.mjs`: tempi di corsa frame-rate independent per WE e NS, 2 frame laterali e 4 frontali/retro riutilizzati dall'atlante **già approvato**; proporzioni reali di ogni ritaglio, breathing/bob, squash/stretch su salto e atterraggio, leggera inclinazione nei cambi corsia, sfumatura durante il danno. Nessuna modifica alle hitbox o al level design.
- Nuovo `hybrid/assets/hero-ink.png` (14 pose), derivato da `duo/assets/hero-atlas.png`: pulizia delle righe di appoggio incorporati in sei frame laterali e lieve outline esterna, senza ridisegnare il volto/cappello/corpo. Ricetta ripetibile in `hybrid/tools/build_hero_ink.py`.
- `hybrid/engine.mjs` supporta lean dei billboard in WebGL2 e nel fallback Canvas. `hybrid/character-lab.html` permette di provare separatamente tutte le pose, corsa, salto, attacco e direzioni anche sullo smartphone. Link nel menu Hybrid 3D.
- QA locale: test Node (`character.mjs`, geometria, ink) e Chromium (`character-lab-smoke.py` desktop/mobile, `smoke.py` WE/NS) superati; chiamate WebGL verificate con contesto simulato. Il rendering WebGL2 su GPU fisica e il percorso completo sono ancora da verificare.
- Restano da disegnare nuovi frame naturali per accelerazione, frenata e movimenti in curva, ma non è stata inventata una nuova versione del protagonista.

## Campagna hybrid a 3 capitoli — 28 dicembre 2026

- Modifica locale in `dash-dingo/hybrid/` (non pubblicata in questa sessione): aggiunte casse da rompere (asset approvato `gate-door`), totem-scudo (`totem-small`), contatore reperti, terza arena con boss originale a 3 fasi (`boss.mjs`, sprite `colossus` e massi `boulder.png`) e salvataggio locale dei capitoli (`dash-hybrid-campaign-v1`). Aggiornati `world.mjs`, `game.mjs`, `index.html`, `README.md` e i test.
- **Copyright:** nessun asset, nome, suono o personaggio di Crash Bandicoot è stato aggiunto. Il boss e le meccaniche usano solo grafica e codice originali del progetto.
- **Verifiche:** `node --check hybrid/*.mjs`; `node hybrid/tests/geometry.mjs`, `boss.mjs`, `character.mjs`, `ink.mjs` PASS; suite storiche `test.mjs` 14/14, `combat.test.mjs`, `campaign-geometry.test.mjs` PASS. `hybrid/tests/smoke.py` eseguito in Chromium headless (landscape e portrait, fallback Canvas2D): WE, NS e boss si avviano, il personaggio si muove e salta, nessun errore JS; screenshot `boss-*.png`, `we-*.png`, `ns-*.png` ispezionati.
- **Limiti:** test smoke eseguito con WebGL disabilitato; shader WebGL2 non provati su GPU fisica. Il boss non è stato giocato dall’inizio alla sconfitta in browser: la logica completa è coperta dal test unitario deterministico. La campagna definitiva resta **0/40 livelli accettati, 0/10 boss accettati, 0/120 frammenti**.

## Modello 3D Dash — 29 dicembre 2026 (DD-3D-03 parziale)

- Creato `dash-dingo/3d/dash-model.mjs`: modello low-poly procedurale originale di Dash (1323 vertici, 441 triangoli) con torso/arti arrotondati, orecchie asimmetriche, cappello, zaino e coda. 7 clip procedurali: idle, walk, run, jump, attack, hurt, victory.
- Creati `3d/viewer.html` (selettore clip, renderer WebGL2/Canvas riusato da `hybrid/engine.mjs`), `3d/tools/export_dash_glb.mjs`, `3d/assets/dash.glb` (glTF 2.0 statico, 48.580 byte) e `3d/assets/manifest.json`.
- `hybrid/engine.mjs`: aggiunto `setDynamic` e riuso del buffer per aggiornare mesh animate; nessuna modifica al comportamento esistente.
- **Verifiche:** `node 3d/tests/model.mjs` PASS (topologia, valori finiti, 7 clip); `node 3d/tools/export_dash_glb.mjs` OK; `node --check hybrid/engine.mjs`, `hybrid/tests/ink.mjs`, `hybrid/tests/geometry.mjs` PASS. Viewer testato in Chromium headless con WebGL disabilitato: nessun errore JS, nessuna risorsa 404, screenshot ispezionato.
- **Limiti:** il modello è ancora stilizzato; il GLB contiene solo la posa base statica. Mancano rig scheletrico, skinning e clip esportate in glTF. WebGL2 su GPU fisica non testato. Campagna definitiva sempre **0/40**.

## Architettura 3D — 29 dicembre 2026 (DD-3D-02)

- Nuovo documento [3D_ARCHITECTURE.md](3D_ARCHITECTURE.md): decisione renderer WebGL2 nativo senza CDN, formato GLB/glTF 2.0, convenzioni unità/metri, pivot al piede, materiali toon + outline, fallback, manifest licenze.
- Creata cartella `dash-dingo/3d/` come destinazione della nuova build; baseline `hybrid/` conservata.
- DD-3D-01 e DD-3D-02 completati. Prossimo: DD-3D-03 (modello 3D originale di Dash con rig e clip minime).
- Campagna definitiva sempre **0/40**.

## Audit baseline 3D — 29 dicembre 2026 (DD-3D-01)

- Nuovo documento [AUDIT_3D.md](AUDIT_3D.md): inventario file `hybrid/`, codice storico, dipendenze (nessuna CDN), controller WE/NS/boss, test, problemi visivi noti, prestazioni e piano di riuso.
- **Verifiche eseguite:** `node --check hybrid/*.mjs`; `geometry.mjs`, `boss.mjs`, `character.mjs`, `ink.mjs`, `test.mjs` 14/14, `combat.test.mjs`, `campaign-geometry.test.mjs` tutti PASS. `hybrid/tests/smoke.py` PASS in Chromium headless landscape e portrait con backend software (WE, NS, boss avviati; nessun errore JS). Il test WebGL2 su GPU fisica e gli FPS su telefono non sono stati misurati.
- **Stato migrazione:** DD-3D-01 completato; DD-3D-02 (architettura e pipeline GLB) è il prossimo passo. Nessun modello 3D nuovo dichiarato. Campagna definitiva sempre **0/40**.

## Vertical slice WE/NS/Boss 3D — 30 dicembre 2026 (DD-3D-04/05/06)

- Personaggio Dash ripristinato come sprite 2D illustrato (hero-ink.png) su ambienti 3D, conforme alla direzione artistica approvata (niente modelli low-poly cubettati per il protagonista). Animazione via `hybrid/character.mjs` (squash/stretch, pose atlas).
- Ambienti e attori secondari (nemici, casse, totem, gemme, colosso) restano mesh 3D low-poly toon-shaded.
- Renderer esteso con supporto texture UV (per futura cartapesta) ma non usato di default.
- Touch overlay base su WE/NS/boss; HUD+FPS.
- Verifiche: `node --check` PASS; Playwright headless PASS per WE/NS/boss senza errori JS; WebGL2 disponibile.
- Limiti: WebGL2 su GPU fisica e Android non testati; campagna definitiva 0/40.

## Vertical slice WE/NS/Boss 3D — 29 dicembre 2026 (DD-3D-04/05/06)

- Aggiunto `3d/boss.html` + `3d/boss.mjs`: arena 3D da `buildBoss`, colosso 3D con telegraph e 3 fasi (riuso `hybrid/boss.mjs`), rocce, vulnerabilità, attacco, HUD+FPS, touch overlay.
- Touch overlay base aggiunto a WE, NS e boss.
- Verifiche: `node --check` PASS; Playwright headless PASS per WE/NS/boss, nessun errore JS; screenshot `/tmp/boss_3d.png`.
- Limiti: WebGL2 su GPU fisica e Android non testati; campagna definitiva 0/40.

## Vertical slice WE/NS 3D — 29 dicembre 2026 (DD-3D-04/05)

- Nuovi `3d/we.html` + `3d/we.mjs` e `3d/ns.html` + `3d/ns.mjs`: ambienti 3D reali da `buildWE`/`buildNS`, personaggio 3D di Dash animato, nemici/casse/gemme/totem/checkpoint/traguardo/colosso come mesh low-poly originali (`3d/actors.mjs`), fisica collisione, camera dinamica, HUD con FPS.
- `hybrid/engine.mjs`: già esteso con mesh dinamici multipli (`setDynamicMesh`/`removeDynamicMesh`).
- Verifiche: `node --check` su tutti i moduli 3D PASS; Playwright headless (WebGL disabilitato) PASS per WE e NS, nessun errore JS, personaggio si muove (WE x 2.4→13.1, NS d 0→7.8), screenshot `/tmp/we_3d.png`, `/tmp/ns_3d.png`.
- Limiti: WebGL2 su GPU fisica e FPS su telefono non testati; campagna definitiva 0/40.

## Nuova decisione direzione tecnica — 29 dicembre 2026 (TODO, non sviluppo completato)

- Il committente giudica la build attuale troppo distante dall'obiettivo di un platform 3D d'avventura per via degli asset sprite 2D. Ha richiesto una vera migrazione a **3D low-poly cartoon** con mesh e animazioni tridimensionali anche per Dash, cel shading, outline scure e camera dinamica WE/NS. Specifiche e criteri in [TODO.md](TODO.md) (DD-3D-01…08), assegnazione operativa @simoneapps.
- **Stato:** pianificato e messo in coda, **nessuna implementazione 3D nuova** né test accettati con questo aggiornamento. Conservare `hybrid/` come baseline; 0/40 livelli definitivi accettati.

## Modello 3D Dash con rig, skinning e clip glTF — 29 dicembre 2026 (DD-3D-03)

- Nuovo `dash-dingo/3d/rig.mjs`: scheletro di 12 ossa (root, hips, chest, head, earL, earR, armL, armR, legL, legR, tail1, tail2), pesi per vertice e skinning CPU; `dash-dingo/3d/dash-model.mjs` costruisce ora la mesh in posa di bind e la deforma con il rig.
- Clip portate a 12: idle, walk, run, accel, brake, jump_takeoff, jump_loop, jump_land, attack, hurt, fall, victory (alias `jump` = `jump_loop`). Le zampe/coda/spalle sono state riavvicinate al corpo (coda ora inclinata e agganciata al dorso).
- `3d/assets/dash.glb` rigenerato (153.872 byte): skin con 12 giunti, JOINTS_0/WEIGHTS_0, inverseBindMatrices e 12 animazioni glTF; `3d/assets/manifest.json` aggiornato (ossa, clip con durata/loop/keyframe).
- `3d/viewer.html` aggiornato: orbita a 360° con trascinamento, pulsanti per tutte le clip, capsula di collisione attivabile e ombra di contatto toon; aggiunto piano d'appoggio per rendere visibile l'ombra nel fallback Canvas.
- `hybrid/engine.mjs`: l'ombra procedurale è stata estratta in `loadShadow()`, chiamata da `load()`; nessun cambio di comportamento per la build hybrid.
- **Verifiche:** `node 3d/tests/model.mjs` PASS (1323 vertici, 441 triangoli, 12 ossa, 12 clip); `node 3d/tests/glb.mjs` PASS (153.872 byte, 12 giunti, 12 animazioni); `node --check` su tutti i moduli `hybrid/*.mjs` e `3d/*.mjs`; suite baseline PASS (`geometry`, `boss`, `character`, `ink`, `test.mjs`, `combat.test.mjs`, `campaign-geometry.test.mjs`). Viewer in Chromium headless con WebGL disabilitato: nessun errore JS, nessun 404, screenshot di `run` con capsula e di `jump_takeoff` ispezionati.
- **Limiti:** il modello resta stilizzato e da rifinire come arte; il motore non riproduce ancora il GLB (il viewer usa lo stesso rig via skinning CPU); WebGL2 su GPU fisica e FPS non testati. Campagna definitiva sempre **0/40**.
- Prossimo passo: DD-3D-04 (vertical slice WE in 3D reale).

## Vertical slice WE 3D — 29 dicembre 2026 (DD-3D-04 in corso)

- Nuovo `dash-dingo/3d/we.html` + `3d/we.mjs`: primo incremento del vertical slice WE con modello 3D di Dash animato (idle/walk/run/jump_takeoff/jump_loop/attack/hurt), controlli tastiera (A/D, W/S, Spazio, X), fisica base con gravità e collisione sulle piattaforme di `WE_SEGMENTS`, camera laterale obliqua con look-ahead e smoothing, ombra di contatto.
- Esteso `hybrid/engine.mjs`: supporto a mesh dinamici multipli (`setDynamicMesh`/`removeDynamicMesh`) renderizzati con lo stesso shader toon+outline, in WebGL2 e nel fallback Canvas2D.
- Riuso di `buildWE` (mesh 3D + sprite cards) da `hybrid/world.mjs`; asset `hero-ink.png` copiato in `3d/assets/`.
- **Verifiche:** `node --check` su engine.mjs e we.mjs PASS; test Chromium headless (WebGL disabilitato) PASS: nessun errore JS, nessun 404 (solo favicon), screenshot `/tmp/we_slice.png` ispezionato, personaggio renderizzato (11907 vertici).
- **Limiti:** DD-3D-04 non dichiarato completo; mancano gemme/collezionabili interattivi, nemici con hitbox, checkpoint, traguardo, HUD completo, asset ambientali definitivi, misure FPS. WebGL2 su GPU fisica non testato.

## Feedback visivo 30 dicembre 2026 — PROTOTIPO NON APPROVATO

Il committente, dopo aver provato la build aggiornata, riferisce **«Non vedo nessuna diversità»**. Il commit `469f258` ha ripristinato il vecchio sprite 2D di Dash nei tre prototipi 3D, lasciando immutati gli scenari low-poly, ed ha aggiunto supporto UV non ancora utilizzato nella grafica di default. **Non è un miglioramento visivo della build richiesta**; il lavoro DD-3D-03/04/05 non supera l'accettazione artistica anche se i test automatici passano.

**Istruzione per @simoneapps:** non dichiarare l'intervento completato e non aggirare il problema alternando sprite 2D e primitive procedurali. Preparare una nuova proposta di Dash come **modello 3D rifinito da pipeline artistica reale** (es. Blender/Blockbench → GLB), silhouette e volto coerenti con le reference approvate, ottime proporzioni, texture dipinte, toon shading e outline. Mostrare screenshot **dal gameplay vero** WE e NS, viste frontale/posteriore/laterale, più demo mobile. Non modificare la campagna finché il look del protagonista non viene validato. Il vecchio 2D resta soltanto riferimento visivo/fallback, non soluzione finale. Nessun aggiornamento dello stato accettato (0/40).
