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
