# 02 — Camera isometrica e zoom
## Configurazione corrente
`authentic.html`: Three.OrthographicCamera, MAP_WORLD_SIZE=1100, ISO_YAW=π/4, ISO_PITCH=atan(1/√2)=35,264°. Assi del piano simmetrici a ±30° rispetto all'orizzontale. Prima la camera aveva yaw .6 e pitch 1.19: non è più il riferimento artistico.
START_ZOOM=3.45 (inquadratura generica/città), HERO_START_ZOOM=.65, MIN_ZOOM=.36, MAX_ZOOM=70. Span è l'altezza del frustum: più piccolo significa più vicino. La nuova partita e Centra eroe usano HERO_START_ZOOM e seguono il personaggio; Centra città madre inquadra la miniatura con i suoi bounds.

## Fix rilievi invisibili
Prima la camera si avvicinava fisicamente al terreno quando diminuiva lo span e poteva entrare nelle montagne. `camera-depth.js::orthographicDepthRange` calcola distanza, near/far dall'AABB reale proiettato lungo la direzione camera, indipendentemente dallo zoom. `setCamera` varia il frustum e aggiorna matrici; non ripristinare distanza=span*1.8. `surfaceBounds` va ricostruito dopo una modifica del terreno.

## Istruzioni
Non cambiare yaw/pitch per accomodare singole immagini. Produrre sprite sulla proiezione corrente. Verificare che drag e joystick compensino lo scorcio e che picking sia corretto dopo pan/zoom. La camera può naturalmente avere occlusioni 3D da montagne davanti all'eroe; il fix near/far non rende trasparente la montagna. Non cambiare l'altezza dei personaggi per correggere uno zoom. Se richiesto solo il livellamento, non toccare alcun parametro camera.
Test: `tests/isometric-camera.test.mjs`, `tests/camera-depth.test.mjs`, `tests/hero-campaign.test.mjs`, `tests/terrain-grading.test.mjs`.
Commit: 5aa7394572b5, 2243db39330e, 73db9f5a9ee3, 5a200755a87d. Restano prove visive su alture e zoom estremo Android.
