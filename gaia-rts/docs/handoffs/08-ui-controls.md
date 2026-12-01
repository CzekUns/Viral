# 08 — UI FFIX e controlli smartphone
Intervento grafico coordinato da un'altra chat mentre questa modificava camera, spawn e terreno. Non attribuire a questa chat la creazione di tutti gli asset UI. Commit b32c39340090 ed e6337cf43423 riconciliano gli interventi paralleli.

## File e contratto
`authentic.html` markup e azioni; `ui/ffix.css` (v2), `ui/icons.svg`, `ui/crystal.svg`, `ui/loading-art.svg`; `seven-touch-controls.js` gestisce input mobile. HUD Gidan/Gil/Ab./Tile, scorciatoia città madre con icone SVG, menu ☰ separato, pulsante COMANDI. Stile attuale ispirato a FFIX con pannelli scuri e bordi chiari, non ripristinare inavvertitamente la vecchia UI beige. Non sostituire i pulsanti con immagini senza comportamento.
- Smartphone orizzontale, fullscreen dove supportato, testo non selezionabile.
- COMANDI apre levetta MAPPA e MOD; levetta sola sposta camera, MOD tenuto + levetta muove eroe, MOD + tap terreno ordine. MOD in fondazione annulla. Su desktop WASD/frecce e drag/zoom.
- Chiudendo pad o perdendo focus, reset dei controlli. Nuova partita, pausa, fondazione, costruzione, espansione, focus eroe/città e zoom rimangono azioni funzionanti.
- Overlay etichette città ancorati al modello e non depth-tested; freccia sul bordo per città madre. Verificare sovrapposizioni HUD/etichette, safe area e orientamento.

## Istruzioni
Se si modifica markup, mantenere ID, data-action, aria-label e hook esistenti o aggiornare tutti i consumer e test. Coordinarsi con modifiche concorrenti su authentic.html. Non modificare gioco quando si rifinisce soltanto la UI; niente immagini dimostrative al posto dell'implementazione. Test `tests/ffix-ui.test.mjs`, `tests/mobile-ui.test.mjs`, `tests/seven-touch-controls.test.mjs`, `tests/hero-campaign.test.mjs`. Prova touch reale ancora necessaria.
