# Dash Dingo — Build 3D (in preparazione)

Questa cartella ospita la nuova build 3D low-poly cartoon (DD-3D).  
La build baseline resta in `../hybrid/` e non va cancellata prima del confronto.

## Stato

- DD-3D-01: audit completato (`../AUDIT_3D.md`).
- DD-3D-02: architettura completata (`../3D_ARCHITECTURE.md`).
- DD-3D-03: completato.
  - `dash-model.mjs`: modello low-poly procedurale di Dash (1323 vertici, 441 triangoli) in posa di bind, con 12 clip: idle, walk, run, accel, brake, jump_takeoff, jump_loop, jump_land, attack, hurt, fall, victory.
  - `rig.mjs`: scheletro di 12 ossa (root, hips, chest, head, earL, earR, armL, armR, legL, legR, tail1, tail2), pesi e skinning CPU.
  - `viewer.html`: viewer 3D con orbita a 360° (trascina), selezione clip, capsula di collisione e ombra di contatto; usa il renderer WebGL2/Canvas di `../hybrid/engine.mjs` (cel shading a 3 bande + outline).
  - `we.html`: vertical slice WE in 3D reale (DD-3D-04): terreno e rovine da `buildWE`, personaggio 3D di Dash animato (idle/walk/run/jump/attack/hurt), nemici/casse/gemme/totem/checkpoint/traguardo come mesh 3D low-poly, controlli tastiera, fisica con collisione sulle piattaforme, camera laterale obliqua con look-ahead, HUD con FPS. Aprire da server HTTP sulla radice repo.
- `ns.html`: vertical slice NS in profondità (DD-3D-05): strada 3D da `buildNS`, Dash visto da dietro in corsa, strafe, salti, ostacoli/casse/gemme/totem come mesh 3D, colosso 3D in fondo, camera a inseguimento dinamico, HUD con FPS. Aprire da server HTTP sulla radice repo.
- `boss.html`: arena boss 3D (DD-3D-06): arena da `buildBoss`, colosso 3D con 3 fasi e telegraph, rocce, vulnerabilità, attacco, HUD con FPS, touch overlay. Aprire da server HTTP sulla radice repo.
- `actors.mjs`: mesh procedurali low-poly originali per nemici (buildCritter), boss (buildColossus), gemme (buildGem), casse (buildCrate), totem (buildTotem), checkpoint (buildCheckpoint).
  - `editor.html`: mini editor leggero (gira nel browser già installato): orbita 360° e zoom con rotella, scelta clip/tempo, slider per osse (lean, twist, bob, testa, braccia, gambe, coda, orecchie), forma per parte (scala sx/sy/sz e spostamento ox/oy/oz attorno all'osso), modifica dei singoli vertici (clic e trascina con "Modifica vertici"), palette colori, capsula, salva/carica `dash-edits.json`.
  - `tools/export_dash_glb.mjs`: esporta `assets/dash.glb` (glTF 2.0 con skin, 12 ossa, 12 animazioni) e `assets/manifest.json`. Accetta `--edits <file.json>` (applica palette, forma, vertici e posa della clip salvati dall'editor), `--out <file.glb>`, `--manifest <file.json>`.

## Prova

- `node 3d/tests/model.mjs` → PASS (topologia, scheletro, pesi, skinning, 12 clip).
- `node 3d/tools/export_dash_glb.mjs` → rigenera GLB e manifest.
- `node 3d/tools/export_dash_glb.mjs --edits dash-edits.json` → esporta il GLB con le modifiche fatte nell'editor (senza il flag, il GLB resta quello di base).
- `node 3d/tests/glb.mjs` → PASS (struttura GLB, skin, accessor, 12 animazioni).
- `viewer.html` va aperto da un server HTTP sulla radice della repository (es. `python3 -m http.server`).
- Test browser eseguito con WebGL disabilitato (fallback Canvas2D): nessun errore JS, nessuna risorsa 404, screenshot di `run` con capsula e di `jump_takeoff` dopo trascinamento ispezionati.

## Editor esterni
- Blockbench (portatile, in `~/Apps/blockbench/`, lanciatore `blockbench.sh` e scorciatoia sul desktop): editor 3D low-poly che importa/esporta GLB; Non richiede installazione di sistema.
- Blender e Wings3D sono disponibili in apt ma richiedono la password sudo.

## Limiti

- Il modello è procedurale e stilizzato, non ancora rifinito come arte definitiva.
- Il GLB contiene skin e clip, ma il motore non riproduce ancora il GLB: il viewer usa lo stesso rig via skinning CPU.
- WebGL2 con GPU fisica non testato; FPS non misurati.
- Prossimi passi: DD-3D-06 (nemici, casse, totem e boss in 3D definitivi), DD-3D-07 (integrazione e performance), DD-3D-08 (QA su GPU reale).
