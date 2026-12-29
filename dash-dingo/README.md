# Dash Dingo — progetto platform d'avventura

## Build sperimentale

L’entrypoint `index.html` carica `campaign.mjs`, nuova build originale con otto percorsi giocabili impostati per Roma e Pompei. Sono layout preliminari: non sono gli otto livelli definitivi della roadmap né la campagna completa. La vecchia demo e i suoi asset rimangono nel repository come storico tecnico; la nuova build non li carica. Lo stato verificato è in `PROGRESS.md`.

## PRIORITÀ ATTUALE — Migrazione a 3D low-poly cartoon (29 dicembre 2026)

**Per @simoneapps:** consultare prima [TODO — migrazione 3D vera](TODO.md). I prototipi con sprite rimangono baseline: la direzione finale richiede personaggio e ambienti interamente 3D, low-poly curato, cel shading, outline e camera dinamica. Non aggiungere livelli prima di validare la nuova vertical slice WE/NS.

## Produzione v1.0

- [Roadmap completa 0–100](ROADMAP.md): campagna originale da 40 livelli, 10 mondi e 10 boss, scorrimento H/V, asset, gameplay, QA e pubblicazione.
- [Registro di avanzamento](PROGRESS.md): stato e verifiche effettive.

La roadmap v1.0 definisce una nuova avventura originale con identità propria. Il prototipo descritto di seguito è uno storico tecnico, non un vincolo per i nuovi livelli o asset.

---

# Dash Dingo — vertical slice v0.2
Fan prototype non ufficiale. Nessuna risorsa originale del cartone viene distribuita nel repository. Asset SVG ridisegnati e modulari; reference private su Drive. Camera 2.5D fissa, cortile a prospettiva obliqua, scalinata laterale. Portone (3 colpi), recipiente, tre koala, tre cristalli, due varchi da saltare, vittoria e sconfitta. Frecce/WASD, spazio, X, R; touch multipunto. Test: node test.mjs. 14 verifiche logiche e una partita completa simulata con input a 60 Hz: vittoria, 3/3 cristalli e 3 vite. Scalinata verso sinistra come nel video. Verifica visuale e deploy non confermati. I raccordi, le regole e i collezionabili sono scelte di prototipazione, non una riproduzione integrale del gioco immaginario. Le animazioni sono pose SVG di prova, da rifinire.

## v0.3 — integrazione raster
Sei PNG ritagliati dalle ricostruzioni originali generate (non da fotogrammi del cartone) sono ora utilizzati dal renderer: Dash, portone, pilastri, vegetazione, prato e terra. Dash usa una posa unica animata mediante oscillazione, salto, inclinazione e effetto attacco; non ancora un vero spritesheet multi-pose. Koala e cristalli restano SVG. Grafica e proporzioni richiedono revisione visuale. Nessuna dipendenza da Drive durante il gioco.
