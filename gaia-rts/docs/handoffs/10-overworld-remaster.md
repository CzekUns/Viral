# 10 — Handoff per remaster grafico dell'Overworld (prossimo lavoro)
Stato: brief preparato in chat, NON implementato qui. Obiettivo: ridurre pixellatura delle vere miniature 3D originali a zoom RTS, poi eventualmente erba, rocce e ambiente. Non modificare case costruibili, che appartengono all'handoff 01.

## Fase 1: miniature
1. Audit modello GLB, mesh Object-material, atlas e UV raw; leggere game-setup.js (ORIGINAL_CITY_MINIATURES), authentic.html, tests/verify-original-foundation.py e scripts/convert_overworld_collada.py / convert_overworld_blender.py. Identificare tutte le parti del modello originale e proteggere gli altri oggetti che condividono il materiale.
2. Prototipo Lindblum. Render originale e nuovo con identica camera isometrica, luce e zoom. Migliorare texture (upscale, ricostruzione dettagli, ImageGen solo se utile, ritocco manuale). Non generare un edificio sostitutivo né una semplice immagine non utilizzabile nel motore.
3. Applicare texture HD alle mesh originali preservando UV, silhouette, geometria, proporzioni, posizione, palette e stile FFIX. Se si cambia atlas, dimostrare corretta rimappatura di tutte le regioni e assenza di bleed. Conservare originali e derivati distinti, prevedere fallback.
4. Presentare prima/dopo per approvazione, poi estendere alle altre città. Integrare solo asset autorizzati e validati. Ottimizzare dimensioni, mipmap, filtri, memoria GPU e caricamento smartphone. Nessuna pubblicazione di nuovi asset protetti senza verifica dei diritti.
5. Non modificare camera, unità, spawn, griglie, terreno, gameplay, UI, bounds di città o posizioni. Verificare regressioni sugli stessi test, soprattutto audit GLB e spawn.

Direzione artistica: remaster fedele FFIX, pietra, mattoni, finestre, tetti e decorazioni leggibili, niente fantasy generico/cartoon plastica. Conservare l'identità di ogni città. Una vista stilizzata generata non è prova di compatibilità con il modello 3D.

## Fase 2: solo dopo approvazione delle miniature
Erba, rocce, montagne, foreste, coste, acqua, sentieri e altri elementi. ATTENZIONE: `getSurface`, `terrainAt`, `gradingTerrainSample` campionano la texture originale per la classificazione; separare prima i dati logici (texture/mappa originale di riferimento) dal nuovo materiale visivo. Mantenere UV raw, quote e conteggio tile. Il test reale Lindblum ha 4.094/4.096 celle: non perderle per un cambio estetico. Concordare una sola area prototipo prima di procedere.
