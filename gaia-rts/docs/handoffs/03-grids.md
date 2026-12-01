# 03 — Griglia globale e griglia dei villaggi
## Contratto
`city-builder.js::CITY_TILE=.12`; `world-grid.js::WORLD_GRID_ORIGIN={x:0,z:0}`. Una sola griglia logica mondiale: snapVillageOrigin, gridCell, villageCellWorld. Non introdurre una seconda origine o un reticolo sollevato.
`installWorldGrid` modifica lo shader dei materiali (coordinate XZ world, non UV) e sfuma l'opacità con lo zoom. Massimo linee mondo .145. Alternanza scacchiera: una cella trasparente, l'altra grigio leggerissimo (.32 × opacità, massimo 4,64%). `setVillage` crea DataTexture di proprietà dalle maschere dei distretti, esclude il checker dalle celle possedute e aumenta la visibilità delle linee città.
`village-builder.js::cloneFoot`: mesh di tint drappeggiata sui quattro angoli del terreno effettivo, polygonOffset; tinta verde per base e giallo per espansioni. Nessuna griglia LineSegments duplicata. Non costruire una mesh per ogni cella: utilizzare una geometria aggregata per distretto.

## Istruzioni e verifiche
Controllare le linee condivise a ogni zoom, su terreno piano e inclinato, al confine tra due distretti e su coordinate negative. La maschera delle celle appartiene al villaggio, la geometria del terreno alla mappa. Conservare la differenza cromatica tra mondo e città. Smaltire texture/materiali quando cambia la sessione. Test: `tests/world-grid.test.mjs`, `tests/village-builder.test.mjs`. Commit 5f67932f85b1 e 6ac56a7ef06b. Visivamente l'allineamento è migliorato; resta un controllo di eventuali z-fighting su Android.
