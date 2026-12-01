# Gaia RTS — Registro handoff operativo
Aggiornato il 1 dicembre 2026. Baseline verificata: `1c6f75f111dc3dfdff45793637e84702bf6ebb8a` (prima di questo commit documentale). Repository CzekUns/Viral; entrypoint attivo [authentic.html](../../authentic.html), [gioco live](https://czekuns.github.io/Viral/gaia-rts/authentic.html).

Questa cartella raccoglie le consegne delle attività svolte nella chat di sviluppo. Le note datate nel README storico e nel prototipo raster possono descrivere configurazioni ormai superate. In caso di conflitto: codice attuale e test > questo snapshot > note storiche. Prima di ogni intervento rileggere HEAD, controllare i diff e gli eventuali AGENTS.md applicabili. Non sovrascrivere interventi di altre chat.

| Handoff | Ambito | Stato |
|---|---|---|
| [01](01-building-art.md) | Asset case Burmecia, ImageGen, atlante e ingame | Integrato; ulteriori verifiche prospettiche |
| [02](02-camera.md) | Isometria, clipping alture e zoom iniziale | Implementato; verifica dispositivo |
| [03](03-grids.md) | Reticolo comune mondo/villaggio e alternanza | Implementato |
| [04](04-village-construction.md) | Impronte, posizionamento, fondazione ed espansione | Implementato; QA reale da estendere |
| [05](05-city-landmarks.md) | Miniature originali, coordinate e segnalini | Quattro associazioni; altre da mappare |
| [06](06-actors-spawn.md) | Spawn, altezza, movimento e NPC | Implementato; collaudo di tutti gli eroi |
| [07](07-terrain-grading.md) | Livellamento e correzione biomi | 4.094/4.096 celle nel test reale Lindblum |
| [08](08-ui-controls.md) | UI FFIX, controlli smartphone e integrazione | Intervento parallelo coordinato |
| [09](09-qa-release.md) | QA, pubblicazione e disciplina di lavoro | 97/97 alla baseline |
| [10](10-overworld-remaster.md) | Brief per la prossima chat, remaster miniature | Non implementato in questa chat |

## Regole permanenti

- L'Overworld è un mondo 3D unico, non una seconda mappa isometrica sovrapposta. Miniature originali e costruzioni del giocatore sono entità distinte.
- Priorità al gameplay smartphone orizzontale, proporzioni approvate, edifici 2×2 per le case, passo 0,12, isometria vera.
- Non confondere risultati di test numerici con un collaudo WebGL. Non dichiarare live una modifica finché Pages non è completato per il commit esatto.
- Conservare originali e asset derivati separati; non pubblicare nuovi materiali protetti senza verifica dei diritti.
- Quando si lavora su un solo ambito, non cambiare gli altri (es. richiesta di solo appiattimento: niente cambi a zoom, costi, controlli o footprint).
- A fine attività aggiornare l'handoff pertinente con commit, file, decisioni, misure prima/dopo, test effettivamente svolti e limiti. Se il comportamento cambia, aggiornare i valori correnti e mantenere una nota storica.

## Come riprendere il lavoro
Leggere questo indice, l'handoff specifico e i file indicati. Riprodurre il problema dal gioco live, aggiungere una regressione, implementare un cambiamento circoscritto, eseguire QA e controllare Pages. Per un nuovo collaboratore, questo indice è il punto di partenza, non un'autorizzazione a riscrivere il progetto.
