# Dash Dingo — Due direzioni (vertical slice)

Due livelli indipendenti e giocabili realizzati dalle **tavole cartoon approvate**:

- **01 Ovest → Est**: classico platform laterale. Portone in legno, salti sulle piattaforme, gemme e creature.
- **02 Sud → Nord — Verso il colosso**: un corridoio 2.5D a sprite 2D con Dash visto da dietro, strada che converge all’orizzonte, un guardiano megalitico in lontananza, creature che fuggono verso la camera e massi da schivare. ▲ avanti, ▼ indietro, ◀ ▶ spostamento laterale, ↥ salta.

## Comandi
WASD/frecce direzionali, **Spazio** per saltare, **X** per colpire. Sono disponibili controlli touch simultanei.

## Asset
`hero-atlas.png`: 14 pose estratte dalle due tavole approvate e dallo spritesheet fronte/retro. `props-atlas.png`: 15 oggetti e strutture. `we-background.webp` e `ns-background.webp`: ritagli atmosferici delle tavole approvate; `boulder.png`: masso in movimento. Asset grafici raster, non SVG ricreati a codice. I file sorgente delle tavole sono conservati nel progetto/Drive.

## Verifica
`tests/smoke.py` esercita una prova dei due livelli su Chromium. Browser e contenuti devono essere esposti via HTTP (script ES modules): `python -m http.server 8000`, poi `http://localhost:8000/duo/`.

La campagna storica degli 8 percorsi resta disponibile alla radice `dash-dingo/`; questa vertical slice è separata e non sostituisce le 40 missioni pianificate. Le immagini sono un primo ritaglio da atlanti, ancora perfezionabili nei bordi alpha.

## Aggiornamento visuale: avvicinamento al colosso
Il secondo percorso ora adotta la camera alle spalle del protagonista e l'architettura prospettica dei runner anni Novanta. Non riproduce personaggi/scene Disney. Il nuovo `assets/colossus.png` è un personaggio originale composto con le texture illustrate del kit approvato. Le pose frontale/retro restano nello spritesheet esistente. Smoke test offline in Chromium superato su landscape e portrait. Colori, boss e campagna definitiva ancora da rifinire.
