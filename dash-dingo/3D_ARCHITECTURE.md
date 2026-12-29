# Dash Dingo — architettura 3D (DD-3D-02)

Data decisione: 2026-12-29. Stato: decisione presa, implementazione da avviare in DD-3D-03.

## 1. Decisione renderer
- **Percorso scelto:** estendere il renderer WebGL2 nativo già presente in `hybrid/engine.mjs`.
- **Motivazione:** nessuna dipendenza CDN, giocabile offline, fallback Canvas2D già implementato, shader toon + outline già presenti, controllo completo su prestazioni.
- **Three.js non adottato** in questa fase: introdurrebbe una dipendenza pesante e non necessaria per la vertical slice. Rivalutare solo se serviranno skinning/animazione complessa non gestibile con codice proprio.

## 2. Cartelle
- `dash-dingo/hybrid/`: baseline da conservare e non cancellare prima del confronto.
- `dash-dingo/3d/`: nuova build (da creare in DD-3D-03). Entrypoint separato, senza distruggere `hybrid/`.
- `dash-dingo/3d/sources/`: file sorgente Blender e texture sorgente.
- `dash-dingo/3d/assets/`: asset distribuibili (GLB, WebP/PNG).
- `dash-dingo/3d/tests/`: test smoke e geometria della nuova build.

## 3. Formato asset
- Geometria: glTF 2.0 / GLB come formato di consegna.
- Texture: WebP preferito, PNG per atlanti con trasparenza; mipmap abilitate.
- Materiali: toon a 3 bande + outline scuro; nessuna plastica fotorealistica.
- Pivot: al piede del modello; asse Y verso l'alto.
- Unità: 1 unità = 1 metro. Il mondo esistente usa unità arbitrarie; i nuovi livelli useranno metri coerenti.
- Direzione di avanzamento nei livelli NS: -Z (come nella build attuale).

## 4. Caricatore
- Implementare un caricatore GLB minimale per mesh statiche e skinned (posizioni, normali, UV, indici, skinning base) nella fase DD-3D-03/04.
- Nessuna dipendenza esterna per il caricatore.
- Cache degli asset con versione nel nome file.

## 5. Animazione
- Clip minime per Dash: idle, camminata, corsa, accelerazione, frenata, salto (takeoff/loop/land), attacco, danno, caduta, vittoria.
- Corsa frontale, posteriore e laterale dallo stesso modello.
- Ombra di contatto sotto il personaggio.

## 6. Fallback
- Se WebGL2 non è disponibile: mostrare messaggio di compatibilità esplicito oppure riutilizzare il fallback Canvas2D della build hybrid.
- Non dichiarare completato senza test su WebGL2 reale.

## 7. Manifest e licenze
- Ogni asset avrà un manifest con: nome, fonte/licenza, dimensione, pivot, frame count, uso, stato, file.
- Nessuna fotografia o modello importato senza diritti.
- Screenshot e reference esterni non finiscono nel bundle distribuibile.

## 8. Prossimo passo
- DD-3D-03: creare il modello 3D originale di Dash con rig e clip minime.
- DD-3D-04/05: vertical slice WE e NS in 3D reale.
