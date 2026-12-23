# Direzione artistica — reference originali del cartone
Fonte verificata: Google Drive `Dash_Dingo_frames_video1.zip`, README e contact sheet `scenes_grid.jpg` (21 dicembre 2026).
Non usare ricerche immagini generiche come sostituti delle reference.

## Osservazioni supportate dai fotogrammi
- Cancello: portone di legno alto, cornice di pietra con motivi geometrici, sentiero color terra, fogliame verde laterale; protagonista piccolo in basso rispetto all'architettura.
- Scalinata: grande scala di pietra in diagonale, alberi rossi/arancio stilizzati, cielo blu; vista laterale a tre quarti.
- Sezione TV/canyon: toni arancio-marrone e vegetazione tropicale, dettaglio limitato dalla ripresa del televisore.
- Le inquadrature alternano una vista quasi frontale del cancello e una vista obliqua della salita: non sono tutte a scorrimento orizzontale.
- La grafica è da animazione televisiva: campiture di colore nette, silhouette leggibili, contorni marcati, volumi semplificati e proporzioni caricaturali.

## Decisioni di produzione
1. Identità grafica originale ispirata ai tratti generali dei fotogrammi, senza ricalcare personaggi o riprodurre frame protetti.
2. **Formato confermato dall'utente: platform 2D laterale**. Camera orizzontale/verticale secondo i livelli, senza obbligo di navigazione 2.5D. Riprendere dalle reference soltanto la qualità grafica, i colori, i contorni, le proporzioni, i personaggi e gli elementi scenografici.
3. Primo vertical slice: cancello in pietra e legno, vegetazione laterale, piattaforme disegnate come gradoni di pietra, tutto con leggibilità da platform laterale.
4. Adattare Roma e Pompei a questo linguaggio: mosaici, colonne, tegole e intonaci stilizzati; non fondali pittorici fotorealistici.
5. Art assets necessari: protagonista idle/run/jump/attack/hurt, portone, architrave, blocchi pietra, vegetazione, gradoni, ombre, nemico e boss. Sprite sheet originali a risoluzione coerente.
6. Verifica visiva su smartphone e desktop prima di dichiarare completato un livello.

## Stato
Reference esaminate; le immagini in Drive `portale_nella_giungla_con_dash_dingo.png` e `guardiano_dingo_al_cancello_inca.png` sono materiale complementare. Non sono ancora state prodotte le sprite sheet definitive. Nessun obbligo di 2.5D: priorità a sprite e scenari 2D laterali di qualità cartoon, coerenti con le reference.

## Vincolo narrativo e visivo — archeologi nelle rovine (confermato dall'utente)

**Dash Dingo si svolge in un'avventura archeologica, non nell'antica Roma.** I protagonisti sono esploratori/archeologi che attraversano resti di civiltà passate. Roma, Pompei e ogni altro mondo sono siti archeologici: colonne spezzate, architravi crollati, mosaici dissotterrati, vegetazione spontanea, impalcature e strumenti da scavo, manufatti e cunicoli. Non rappresentare una città romana ancora abitata, né soldati romani in servizio, né scene quotidiane dell'epoca. I nemici devono essere creature del sito, automi di fantasia o antagonisti contemporanei coerenti con l'avventura. La grafica rimane cartoon 2D laterale, basata sulle reference conservate nel progetto.

## Art production correction — raster first

User has explicitly rejected primitive Canvas/SVG visuals as the main art. Use fully illustrated bitmap assets for the backgrounds, character and environmental tile sprites. Keep vector/Canvas drawings for hitboxes and UI debug only, or as temporary loading fallbacks. Image assets from the 2026-12-21 illustration pass are in `assets/roma-excavation-bg.png`, `assets/dash-explorer-raster.png`, `assets/ruins-platform-tile.png`; they are loaded by `raster-art.mjs`. The illustrated character is currently a single running pose cut from a generated scene; additional *authored* sprite frames, more settings and art QA are still required. Never represent a static composited preview as a verified browser screenshot.

## Direzione confermata il 22 dicembre 2026 — mondo 3D, personaggi a sprite

La precedente richiesta di livelli laterali interamente bidimensionali è **superata per la tecnologia degli ambienti**: entrambi i tipi di livello usano ora geometrie tridimensionali. La dinamica WE rimane di scorrimento laterale, ma archi, terreno e strutture hanno profondità reale; la dinamica NS segue il personaggio da dietro, in un corridoio 3D con convergenza prospettica e colosso all'orizzonte. Lo stile visivo rimane quello *cartoon* approvato, non low-poly cubettato: personaggi e creature piccoli sono sprite illustrati derivati dagli atlas già approvati. La camera, ispirata alle tecniche generali dei platform d'avventura, prevede inseguimento smorzato, anticipo in corsa, variazioni del campo visivo, altezza adattiva e lieve shake sui danni.

La prima implementazione verificabile è in `dash-dingo/hybrid/`, dove convivono un renderer WebGL2 e un fallback di proiezione della stessa geometria su Canvas2D. Un fondale raster non deve essere spacciato per terreno 3D, e uno sprite colossale non deve essere chiamato modello 3D riggato. Gli asset da `duo/assets/` sono riutilizzati senza reinventare Dash.

## Cartoon Ink Pass — 23 dicembre 2026

La versione `dash-dingo/hybrid/` adotta **outline geometriche** su entrambi gli scenari 3D: lo shader WebGL2 usa coordinate baricentriche, edge-mask per sopprimere le diagonali di triangolazione e `fwidth` per un tratto a pixel consistente. Il fallback Canvas disegna gli stessi bordi selezionati. Le rovine mantengono ombre toon a 3 bande; gli sprite approvati sono invariati, con una nuova ombra di contatto aderente al piano 3D. Aggiunto un lieve feedback agli atterraggi e ai salti della camera. Evitare nuovi modelli low-poly cubettati e non sostituire i personaggi raster.

## Sprite del protagonista — 23 dicembre 2026

Gli asset del personaggio **devono essere ripresi dagli sprite approvati** di `duo/assets/hero-atlas.png`, senza rigenerazioni che alterano il design. La variante `hybrid/assets/hero-ink.png` elimina le linee orizzontali provvisorie nelle sei pose di fianco e aggiunge solo un contorno esterno. Il controller `hybrid/character.mjs` conserva rapporto dimensionale per ciascun frame. Per confronti e QA usare `hybrid/character-lab.html`, non fondali generici o modelli 3D improvvisati. Nuovi frame del personaggio devono essere giudicati separatamente prima dell'uso.
