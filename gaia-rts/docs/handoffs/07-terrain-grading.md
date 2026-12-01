# 07 — Appiattimento reale e biomi
## Problema risolto
L'utente vedeva 122 tile, poi circa 243/237 dopo un'espansione. Alzare soltanto la tolleranza verticale non risolveva: il filtro dei pixel della texture chiamava gran parte del prato foresta o roccia. L'audit sul GLB autentico Lindblum (griglia di 1.089 campioni) trovava 327 pianura, 413 foresta, 108 roccia, 2 neve, 239 non disponibili; nessuna terrazza da 64,48,32,16. Il test corretto trova 821 pianura, 15 foresta, 12 roccia, 2 neve, 239 non disponibili. Risultato: 4.094/4.096 celle edificabili, spawn percorribile e raggiungibile. Questi sono numeri dell'audit, non un nuovo screenshot Android approvato.

## Implementazione e parametri
- `terrain-grading.js`: TERRACE_SIZES=[64,48,32,16], GRADE_MAX_DELTA=8, BLEND=6, MAX_GRADABLE_SLOPE=58°, MAX_ALTITUDE_FROM_START=9, distanza centro max 6.3, maschera .24. Le vecchie tolleranze .9 e 2.4 non sono correnti.
- `gradingTerrainSample`: classifica RGB a slope=0; se foresta/roccia cerca almeno 2 campioni pianura entro raggi .48/.96/1.44 e differenza quota ≤2.4. Non è un layer GIS autentico, può includere veri tratti di bosco/roccia marginali. Mantiene esclusi mare, acqua, spiaggia, neve, aree troppo ripide e geometrie protette tramite blocked.
- `chooseVillageTerrace`: punteggio da superficie connessa stimata, distanza e quota; quota mediana, maschera sfumata. `gradeTriangle` divide triangoli su linee condivise, interpola UV e modifica Y con raccordi; non è una piattaforma sovrapposta.
- `authentic.html::prepareVillageTerrain`: protegge impronte Object-material e corsi d'acqua; sostituisce geometria Terrain in RAM conservando quella originale, ricostruisce indice superficie, verifica il lotto effettivo. Accetta ≥50% e nucleo valido, altrimenti ripristina e tenta dimensione inferiore. `classifiedGradedTerrain` ammette prato/roccia/foresta contestuale solo nel core realmente livellato (peso e mask ≥.999, quota entro .035, slope ≤22°). Fuori core resta classificazione originaria.
- `terrain-zoning.js` usa colore, slope e materiale. Non allentare indiscriminatamente classificazione globale. Gli originali GLB rimangono invariati su disco. Ripristino alla nuova partita.

## Procedura per interventi futuri
1. Riprodurre da nuova partita e registrare tile effettivi, città, quota, log della terrazza (no eligible site / validation rejected / spawn rejected).
2. Eseguire `python3 gaia-rts/tests/verify-original-foundation.py` dalla root: estrae RAW UV dal GLB dello ZIP starter e chiama `scripts/audit-actual-grading.mjs` con triangoli, texture e ostacoli reali Lindblum. Non invertire V con trimesh. Confrontare righe REAL_GRADING.
3. Aggiungere prove su Alexandria/Burmecia/Treno prima di generalizzare il risultato. Misurare tempi e numero di triangoli su Android; il rimodellamento e i cache possono pesare all'avvio.
4. Conservare montagne importanti, coste, oggetti originali e foreste omogenee. Se una zona fallisce, capire se è filtro, geometria o spawn prima di aumentare parametri. Se l'utente chiede solo appiattimento, non toccare camera, footprint o costi.
5. In futuro separare dati logici dei biomi dalla texture estetica prima di rimasterizzare erba/rocce. Non usare nuovi colori HD per classificare il terreno.

Commit 73db9f5a9ee3, 5a200755a87d, 14b177afc24c, 49b2653445e8, 71c082bddecb, 1c6f75f111dc. Baseline: [log QA](https://github.com/CzekUns/Viral/actions/runs/46758346811), 97/97. Test `terrain-grading.test.mjs`, `terrain-zoning.test.mjs`, `village-builder.test.mjs`. Limite: audit reale solo Lindblum, replica Node della superficie, non esecuzione completa browser; attualmente è diagnostico, non impone un minimo di 4.094 con assert.
