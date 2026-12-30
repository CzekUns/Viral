# DASH DINGO — TODO PRIORITARIA · MIGRAZIONE A 3D VERO

**Data decisione:** 29 dicembre 2026  
**Priorità:** P0 / BLOCCANTE per nuovi livelli e rifiniture 2D  
**Destinatario operativo:** @simoneapps (agente locale; ultimo commit `3ff66f9`)  
**Stato:** DA FARE — decisione confermata dall'utente, **nessuna migrazione dichiarata completata**.

## Feedback visivo 30 dicembre 2026 — PROTOTIPO NON APPROVATO

Il committente, dopo aver provato la build aggiornata, riferisce **«Non vedo nessuna diversità»**. Il commit `469f258` ha ripristinato il vecchio sprite 2D di Dash nei tre prototipi 3D, lasciando immutati gli scenari low-poly, ed ha aggiunto supporto UV non ancora utilizzato nella grafica di default. **Non è un miglioramento visivo della build richiesta**; il lavoro DD-3D-03/04/05 non supera l'accettazione artistica anche se i test automatici passano.

**Istruzione per @simoneapps:** non dichiarare l'intervento completato e non aggirare il problema alternando sprite 2D e primitive procedurali. Preparare una nuova proposta di Dash come **modello 3D rifinito da pipeline artistica reale** (es. Blender/Blockbench → GLB), silhouette e volto coerenti con le reference approvate, ottime proporzioni, texture dipinte, toon shading e outline. Mostrare screenshot **dal gameplay vero** WE e NS, viste frontale/posteriore/laterale, più demo mobile. Non modificare la campagna finché il look del protagonista non viene validato. Il vecchio 2D resta soltanto riferimento visivo/fallback, non soluzione finale. Nessun aggiornamento dello stato accettato (0/40).

## Decisione del committente

> Il gioco attuale è ancora molto distante dalla sensazione di un platform 3D d'avventura alla Crash Bandicoot; soprattutto gli asset 2D e i personaggi come billboard non raggiungono il risultato. È preferibile passare a un **3D reale low-poly**, purché mantenga **feel cartoon, outline marcate e telecamera dinamica**.

Questa decisione **sostituisce** la precedente scelta «ambienti 3D + personaggi sprite 2D» come soluzione grafica finale. I 14 sprite e il Character Lab rimangono **reference / archivio tecnico**, non l'output finale obbligatorio. Anche l'arena boss, i nemici e gli elementi scenici vanno portati progressivamente in 3D. Il prototipo `hybrid/` rimane giocabile come baseline e non va cancellato prima del confronto.

**Vincoli di stile:** low-poly **curato**, non cubettato, senza effetto Minecraft, primitive nude o SVG poveri; modelli dalle silhouette arrotondate e intenzionali, UV e texture dipinte con colori compatti, ombre toon a 2–3 bande e outline scure coerenti. Preservare l'identità di un **dingo esploratore originale** e lo spirito cartoon delle reference approvate, senza copiare asset/personaggi proprietari. **Ambientazione contemporanea tra rovine archeologiche**, non città antiche abitate; Roma, Pompei e poi gli altri mondi restano in roadmap.

## Ordine vincolante di esecuzione per SimoneApp

- [x] **DD-3D-01 — Audit tecnico e baseline.** Inventaria `hybrid/{engine,game,world,character,boss}.mjs`, asset, dipendenze, controller WE/NS/boss, test, FPS mobile e problemi visuali. Registra screenshot della build attuale (PC landscape e Android portrait/landscape) e test riproducibili. Metti per iscritto cosa riusare: collisioni, logica boss, salvataggi, level design, controlli, camera; non riscrivere tutto inutilmente. (Evidenza: `AUDIT_3D.md`, suite Node PASS, smoke.py PASS landscape/portrait backend software, 2026-12-29.)
- [x] **DD-3D-02 — Architettura e pipeline asset.** Decisione documentata in `3D_ARCHITECTURE.md`: estensione del renderer WebGL2 nativo, nessuna CDN, GLB/glTF 2.0 come formato di consegna, convenzioni unità/metri, pivot al piede, materiali toon + outline, fallback esplicito. (2026-12-29.)
- [x] **DD-3D-03 — Dash 3D definitivo (prima priorità visiva).** *(Completato 2026-12-29: `3d/dash-model.mjs` + `3d/rig.mjs` con modello low-poly di 1323 vertici/441 triangoli, scheletro di 12 ossa, skinning CPU e glTF; 12 clip (idle, walk, run, accel, brake, jump_takeoff, jump_loop, jump_land, attack, hurt, fall, victory); `3d/assets/dash.glb` con skin e 12 animazioni; viewer 360° con selezione clip, capsula di collisione e ombra di contatto; test `3d/tests/model.mjs` e `3d/tests/glb.mjs` PASS. Limite: modello procedurale ancora stilizzato, da rifinire come arte; WebGL2 su GPU fisica non testato.)* Crea un modello originale low-poly **volumetrico**, testa/cappello/zaino/coda coerenti con la silhouette approvata, topology pulita e **rig scheletrico**. Clip almeno: idle, camminata, corsa, accelerazione, frenata, salto (takeoff/loop/land), attacco, danno, caduta, vittoria; corsa frontale, posteriore e laterale resa dallo **stesso modello**. Niente billboard-personaggio per la build finale. Includi viewer di confronto a 360° con outline/cel shading, collision capsule e ombra di contatto.
- [x] **DD-3D-04 — Vertical slice WE in 3D reale.** (2026-12-29: `3d/we.html`+`3d/we.mjs`: terreno e rovine da `buildWE`, Dash 3D animato, nemici/casse/gemme/totem/checkpoint/traguardo come mesh 3D low-poly, fisica collisione, camera laterale obliqua, HUD+FPS. Test Playwright headless PASS, nessun errore JS.) Rifai `R01` come scenario con vere mesh 3D (pavimento, altezze, archi crollati, vegetazione, ponti, rovine, oggetti). Gameplay dominante ovest↔est ma **camera prospettica laterale obliqua**, parallasse reale, look-ahead, smoothing, dolly/zoom discreto, focus su salti e ostacoli. Rendere misurabili atterraggi e collisioni sul terreno; no piattaforme fluttuanti o mesh monolitiche senza texture.
- [x] **DD-3D-05 — Vertical slice NS in profondità.** (2026-12-29: `3d/ns.html`+`3d/ns.mjs`: strada 3D da `buildNS`, Dash visto da dietro, strafe/salti, ostacoli/casse/gemme/totem 3D, colosso 3D, camera a inseguimento, HUD+FPS. Test Playwright headless PASS, nessun errore JS.) Mantieni il concetto «Dash corre **verso il colosso** all'orizzonte» (ispirazione di camera, non copia dei livelli di Hercules): strada percorribile in 3D, sprite rimossi dal protagonista, Dash visto da dietro/di fronte durante ritorno, strafe/sterzata, salti, ostacoli e rocce con volume e scala prospettica; camera a inseguimento dinamico tipo platform 3D anni '90, senza clipping e senza perdere leggibilità.
- [x] **DD-3D-06 — Nemici, casse, totem e boss.** (2026-12-29: nemici/casse/totem/gemme/checkpoint/traguardo/colosso come mesh 3D low-poly in `3d/actors.mjs`; arena boss 3D in `3d/boss.mjs` con colosso 3 fasi e logica `hybrid/boss.mjs`. Playwright headless PASS.) Sostituisci gradualmente billboard principali con mesh 3D toon + animazioni credibili; casse e totem devono sembrare oggetti veri, il colosso deve avere volume/rig/telegraph nelle 3 fasi già implementate. Riusa la **logica** di `boss.mjs`, collezionabili e savegame. Non alterare progressi salvati o spostare hitbox durante le animazioni.
- [~] **DD-3D-07 — Integrazione e performance.** (Touch overlay base aggiunto a WE/NS/boss; fallback Canvas2D esistente; FPS misurato in HUD. Resta: caching asset, test portrait/landscape su dispositivo reale.) Mantieni supporto tastiera + touch multipunto, schermi portrait/landscape, scene non vuote se WebGL non disponibile (fallback o messaggio compatibilità esplicito), shader toon + outline regolabili, texture filtri e luci adatte anche a telefoni medi, caching degli asset. Traccia FPS e memoria; prepara test e confronto prima/dopo.
- [~] **DD-3D-08 — QA, revisione e rollout.** (Test headless Playwright PASS per WE/NS/boss senza errori JS; WebGL2 su GPU fisica e Android non testati.) Testa su **browser WebGL2 reale con GPU**, desktop e smartphone Android; screenshot e breve clip dai due livelli e arena boss; verifica attraversamento completo WE e NS, sconfitta boss, morte/respawn, salvataggi/reload, salti e controlli. Solo dopo passaggio QA marca la vertical slice accettabile, aggiorna `PROGRESS.md` e promuovi il nuovo renderer a entrypoint del progetto.

## Deliverable minimi del PR

1. Un link alla **build Web giocabile** e una cartella chiaramente nominata (ad esempio `dash-dingo/3d/`, senza distruggere `hybrid/`).
2. **File GLB + sorgenti Blender** o percorso verificabile ai sorgenti, mini guida pipeline, texture stilizzate e manifest licenze.
3. Il **modello 3D originale di Dash con animazioni**; due livelli campione WE e NS e colosso resi in 3D.
4. **Screenshot reali** desktop/mobile, FPS, video breve di camera/animazioni e risultati test automatici + playtest manuale.
5. Tabella comparativa precedente `hybrid` vs nuova build: identità visiva, contorni, qualità ambienti, fluidità camera, leggibilità, FPS.

## Criteri di accettazione (non negoziabili)

- [ ] Il protagonista è un **modello mesh 3D riggato**, non un PNG su piano; stessa identità visiva in tutte le direzioni e nessun aspetto «cubettato».
- [ ] WE e NS sono **entrambi ambienti 3D completi** (non finti fondali 2D); WE mantiene leggibilità del platform laterale, NS rende evidente la profondità e l'avvicinamento al colosso.
- [ ] Tratto cartoon riconoscibile: outline scure consistenti in movimento/zoom, cel shading a bande, palette coerente e texture dipinte; nessuna plastica fotorealistica.
- [ ] Camera morbida e dinamica, con look-ahead e gestione salti/danni; no stacchi improvvisi, clipping o sparizione di Dash.
- [ ] Controlli PC/mobile e sistemi esistenti (vita, checkpoint, gemme, casse, boss, salvataggi) restano funzionali, con test e **playtest completi**.
- [ ] Verifica visiva reale su desktop e Android, incluse condizioni di WebGL disabilitato; non dichiarare completato senza artefatti di QA.

## Regola di gestione

**Non avviare altri 40 livelli né moltiplicare mondi e contenuti finché DD-3D-03/04/05 non raggiungono una qualità visiva convincente.** Prima consegnare un vertical slice 3D autentico, poi estendere la roadmap.

Questa TODO ha precedenza sulle precedenti prescrizioni «solo sprite / 2D / SVG» presenti in `EXECUTION.md` e `ROADMAP.md`; le altre indicazioni (archeologia contemporanea, mondi, storia, progressione, test e copyright) rimangono valide.
