# 05 — Miniature originali e coordinate delle città
L'utente per "segnalini" intende i veri edifici tridimensionali dell'Overworld, non le bandiere. Le miniature sono nella mesh raggruppata `Object-material`; non hanno nomi individuali. L'audit del GLB originale ha saldato posizioni coincidenti (55 componenti connesse) e raggruppato componenti con bounds XZ sovrapposti, poi renderizzato una tavola con texture originali. Identità assegnate per forma e posizione, non metadati canonici.

## Coordinate originali GLB (raw X,Y,Z)
| Nome attribuito | Componente | min | max |
|---|---:|---|---|
| Alexandria | 0 | -1289.22,26.29,-714.49 | -1268,43.06,-693.79 |
| Lindblum | 2 | -903.40,27.05,-1093.45 | -889.81,40.61,-1081.38 |
| Burmecia | 25 | -967.27,2.77,-715.70 | -955.13,12.79,-700.62 |
| Treno | 31 | -1287.96,26.07,-967.76 | -1272,28.62,-951.32 |

`game-setup.js::ORIGINAL_CITY_MINIATURES` è il registro; `CITY_ANCHORS` sono riferimenti regionali storici, non la posizione delle miniature. `authentic.html::setCity` trasforma i bounds con mapInfo.originalCenter e mapInfo.scale; `toWorld` converte XZ. Usa il modello già esistente, niente duplicati artificiali. `updateCityLabels`, `cityMarkerScreenPoint` e `focusMotherCity` forniscono etichette sovrapposte, freccia fuori campo e scorciatoia città madre. Il pulsante centra la miniatura, non un punto generico.

## Istruzioni
Per mappare ulteriori insediamenti, usare gli script di conversione e `tests/verify-original-foundation.py`, recuperare la geometria originale e verificare nome, bounds, orientamento geografico; non indovinare coordinate. Non modificare la geometria delle miniature durante grading o remaster texture. Prima di dichiarare una città identificata definitivamente, confrontarla con riferimento FFIX e prova in gioco.
Test: `tests/hero-campaign.test.mjs`, audit Python dei bounds. Commit 9f7cfd9591cf, 171029e3c758, e9d4e4e163e4, c7e4f4f99d57, 8d2e084015f8, 582b35a52332, e6337cf43423. Le quattro associazioni sono operative ma non tutte verificate canonicamente; Dali, Madain Sari, Palude dei Qu e altre città restano da mappare.
