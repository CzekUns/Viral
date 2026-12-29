# DASH DINGO — TODO PRIORITARIA · MIGRAZIONE A 3D VERO

**Data decisione:** 29 dicembre 2026  
**Priorità:** P0 / BLOCCANTE per nuovi livelli e rifiniture 2D  
**Destinatario operativo:** @simoneapps (agente locale; ultimo commit `3ff66f9`)  
**Stato:** DA FARE — decisione confermata dall'utente, **nessuna migrazione dichiarata completata**.

## Decisione del committente

> Il gioco attuale è ancora molto distante dalla sensazione di un platform 3D d'avventura alla Crash Bandicoot; soprattutto gli asset 2D e i personaggi come billboard non raggiungono il risultato. È preferibile passare a un **3D reale low-poly**, purché mantenga **feel cartoon, outline marcate e telecamera dinamica**.

Questa decisione **sostituisce** la precedente scelta «ambienti 3D + personaggi sprite 2D» come soluzione grafica finale. I 14 sprite e il Character Lab rimangono **reference / archivio tecnico**, non l'output finale obbligatorio. Anche l'arena boss, i nemici e gli elementi scenici vanno portati progressivamente in 3D. Il prototipo `hybrid/` rimane giocabile come baseline e non va cancellato prima del confronto.

**Vincoli di stile:** low-poly **curato**, non cubettato, senza effetto Minecraft, primitive nude o SVG poveri; modelli dalle silhouette arrotondate e intenzionali, UV e texture dipinte con colori compatti, ombre toon a 2–3 bande e outline scure coerenti. Preservare l'identità di un **dingo esploratore originale** e lo spirito cartoon delle reference approvate, senza copiare asset/personaggi proprietari. **Ambientazione contemporanea tra rovine archeologiche**, non città antiche abitate; Roma, Pompei e poi gli altri mondi restano in roadmap.

## Ordine vincolante di esecuzione per SimoneApp

- [ ] **DD-3D-01 — Audit tecnico e baseline.** Inventaria `hybrid/{engine,game,world,character,boss}.mjs`, asset, dipendenze, controller WE/NS/boss, test, FPS mobile e problemi visuali. Registra screenshot della build attuale (PC landscape e Android portrait/landscape) e test riproducibili. Metti per iscritto cosa riusare: collisioni, logica boss, salvataggi, level design, controlli, camera; non riscrivere tutto inutilmente.
- [ ] **DD-3D-02 — Architettura e pipeline asset.** Scegli e documenta un unico percorso Web 3D con supporto GLB/glTF 2.0 (estensione del renderer attuale oppure Three.js, solo se motivato da qualità/manutenibilità/performance), niente CDN obbligatoria se si vuole giocare offline. Definisci Blender → GLB/GLTF → materiali toon + outline → caricamento da repo, convenzioni unità/metri, pivot al piede, LOD, UV, atlanti e formati WebP/PNG. Conserva file sorgente e licenze/provenienza degli asset; non introdurre fotografie o modelli importati senza diritti.
- [ ] **DD-3D-03 — Dash 3D definitivo (prima priorità visiva).** Crea un modello originale low-poly **volumetrico**, testa/cappello/zaino/coda coerenti con la silhouette approvata, topology pulita e **rig scheletrico**. Clip almeno: idle, camminata, corsa, accelerazione, frenata, salto (takeoff/loop/land), attacco, danno, caduta, vittoria; corsa frontale, posteriore e laterale resa dallo **stesso modello**. Niente billboard-personaggio per la build finale. Includi viewer di confronto a 360° con outline/cel shading, collision capsule e ombra di contatto.
- [ ] **DD-3D-04 — Vertical slice WE in 3D reale.** Rifai `R01` come scenario con vere mesh 3D (pavimento, altezze, archi crollati, vegetazione, ponti, rovine, oggetti). Gameplay dominante ovest↔est ma **camera prospettica laterale obliqua**, parallasse reale, look-ahead, smoothing, dolly/zoom discreto, focus su salti e ostacoli. Rendere misurabili atterraggi e collisioni sul terreno; no piattaforme fluttuanti o mesh monolitiche senza texture.
- [ ] **DD-3D-05 — Vertical slice NS in profondità.** Mantieni il concetto «Dash corre **verso il colosso** all'orizzonte» (ispirazione di camera, non copia dei livelli di Hercules): strada percorribile in 3D, sprite rimossi dal protagonista, Dash visto da dietro/di fronte durante ritorno, strafe/sterzata, salti, ostacoli e rocce con volume e scala prospettica; camera a inseguimento dinamico tipo platform 3D anni '90, senza clipping e senza perdere leggibilità.
- [ ] **DD-3D-06 — Nemici, casse, totem e boss.** Sostituisci gradualmente billboard principali con mesh 3D toon + animazioni credibili; casse e totem devono sembrare oggetti veri, il colosso deve avere volume/rig/telegraph nelle 3 fasi già implementate. Riusa la **logica** di `boss.mjs`, collezionabili e savegame. Non alterare progressi salvati o spostare hitbox durante le animazioni.
- [ ] **DD-3D-07 — Integrazione e performance.** Mantieni supporto tastiera + touch multipunto, schermi portrait/landscape, scene non vuote se WebGL non disponibile (fallback o messaggio compatibilità esplicito), shader toon + outline regolabili, texture filtri e luci adatte anche a telefoni medi, caching degli asset. Traccia FPS e memoria; prepara test e confronto prima/dopo.
- [ ] **DD-3D-08 — QA, revisione e rollout.** Testa su **browser WebGL2 reale con GPU**, desktop e smartphone Android; screenshot e breve clip dai due livelli e arena boss; verifica attraversamento completo WE e NS, sconfitta boss, morte/respawn, salvataggi/reload, salti e controlli. Solo dopo passaggio QA marca la vertical slice accettabile, aggiorna `PROGRESS.md` e promuovi il nuovo renderer a entrypoint del progetto.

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
