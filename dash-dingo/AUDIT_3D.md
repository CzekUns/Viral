# Dash Dingo — audit tecnico baseline (DD-3D-01)

Data: 2026-12-29. Ambito: build attiva `dash-dingo/hybrid/` più codice storico. Nessuna migrazione 3D nuova in questo passaggio.

## 1. File e responsabilità (hybrid)
- `engine.mjs` (159 righe): renderer WebGL2 nativo + fallback Canvas2D. Mesh procedurali con toon a 3 bande e outline baricentrico. Sprite billboard da atlas PNG. Camera prospettica.
- `world.mjs` (79 righe): geometria procedurale WE, NS, arena boss; segmenti, gemme, nemici, casse, totem, ostacoli.
- `game.mjs` (145 righe): stato, input tastiera/touch, fisica WE/NS/boss, camera, rendering, HUD, salvataggio.
- `character.mjs` (67 righe): animatore sprite da atlas approvato, squash/stretch, bob, lean.
- `boss.mjs` (45 righe): state machine pura boss 3 fasi.
- `index.html`: UI responsive, controlli touch, overlay menu, pulsanti WE/NS/boss.
- `tests/`: `geometry.mjs`, `boss.mjs`, `character.mjs`, `ink.mjs`, `smoke.py`, `webgl-contract.py`, `character-lab-smoke.py`.

## 2. Codice storico rilevante
- `campaign.mjs`, `combat.mjs`, `visuals.mjs`, `scenery.mjs`, `logic.mjs`: prototipo Atlante 2D/2.5D.
- `duo/`: percorsi WE/NS con atlas illustrati e fondali raster.
- `assets/`: raster archeologici e texture; `hybrid/assets/hero-ink.png` derivato dall'atlante approvato.

## 3. Dipendenze runtime
- Nessuna CDN o libreria esterna. Solo browser APIs (WebGL2, Canvas2D, localStorage, Pointer Events).
- Strumenti di sviluppo: Node.js per test sintattici/unitari; Python + Playwright per smoke test (ambiente `/tmp/dashvenv`, non parte del prodotto).
- Nessun bundler.

## 4. Controller e stato
- Input: tastiera (WASD/frecce, Spazio, X) + touch multipoint tramite `data-key`.
- Stato WE: posizione, velocità, checkpoint, nemici, casse, totem, gemme, HP, scudo.
- Stato NS: distanza, corsia, salti, ostacoli, massi, casse, totem, gemme.
- Stato boss: HP, fase, stato, massi, arena.
- Salvataggio: `localStorage` chiave `dash-hybrid-campaign-v1`, versione 1.

## 5. Test baseline eseguiti (2026-12-29)
- `node --check hybrid/*.mjs`: PASS.
- `node hybrid/tests/geometry.mjs`: PASS.
- `node hybrid/tests/boss.mjs`: PASS.
- `node hybrid/tests/character.mjs`: PASS.
- `node hybrid/tests/ink.mjs`: PASS.
- `node test.mjs`: 14/14 PASS.
- `node combat.test.mjs`: PASS.
- `node campaign-geometry.test.mjs`: PASS.
- `python hybrid/tests/smoke.py`: PASS su Chromium headless, landscape e portrait, backend software; WE, NS e boss si avviano e il personaggio si muove; nessun errore JS.
- `python hybrid/tests/webgl-contract.py`: da rieseguire se si modifica il renderer; non è GPU reale.

## 6. Problemi visivi noti (motivazione migrazione)
- Dash è un billboard da atlas PNG, non un mesh 3D volumetrico.
- Nemici, casse, totem, massi e colosso sono sprite 2D in scena 3D.
- Ambienti sono mesh procedurali low-poly ma senza texture dipinte definitive e senza asset GLB.
- Nessun rig, clip di animazione, ombra dinamica avanzata.
- Colosso è sprite illustrato, non modello 3D.
- Outline implementato solo nel shader WebGL2; fallback Canvas è più povero.
- WebGL2 su GPU fisica non è stato collaudato in questo ambiente.

## 7. Prestazioni
- FPS reale non misurato su hardware mobile.
- Lo smoke test usa `--disable-webgl --disable-webgl2`, quindi misura solo il fallback Canvas2D.
- Nessun benchmark memoria/draw call su telefono.

## 8. Riutilizzo previsto per la migrazione 3D
- Riutilizzare: logica boss (`boss.mjs`), collisioni e regole WE/NS, salvataggio, input, camera come riferimento, level design, HUD, test deterministici.
- Adattare: renderer (mesh statiche esistenti possono restare come base, ma servono mesh animate e caricamento GLB).
- Sostituire: sprite billboards del protagonista, nemici, casse, totem, boss e fondali raster con mesh 3D low-poly toon.
- Archiviare fuori dal build: grafica ricostruttiva e asset raster non finali, come da roadmap.

## 9. Decisione tecnica proposta (DD-3D-02)
- Mantenere il renderer WebGL2 nativo attuale per evitare dipendenze CDN e preservare il fallback.
- Aggiungere un caricatore GLB/glTF 2.0 minimale e una pipeline Blender -> GLB con materiali toon + outline.
- Conservare file sorgente e manifest licenze.
- Non introdurre fotografie o modelli importati senza diritti.

## 10. Prossimo passo
- DD-3D-02: definire architettura e convenzioni.
- DD-3D-03: modello 3D originale di Dash con rig e clip minime.
- Solo dopo DD-3D-03/04/05 validare il vertical slice WE/NS.
