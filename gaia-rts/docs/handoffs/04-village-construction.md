# 04 — Fondazione, edifici e occupazione
Il modulo in uso è `village-builder.js`, NON il vecchio `createGaiaCityBuilder` di city-builder.js (quest'ultimo fornisce comunque CITY_TILE, cellFromWorld, canExpandCity). Entry point authentic.html.

## Regole attuali
- Fondazione vuota con anteprima, conferma o annullamento, niente edifici gratuiti o teletrasporto. Distanza massima di scelta 6,5 unità dall'eroe.
- Dimensioni iniziali accettate 16,32,48,64; il default 16 rimane fallback, la terrazza preparata può offrire 64×64. Ogni espansione pagata è 16×16, deve condividere un lato con un distretto e non sovrapporsi.
- Impronte: casa 2×2 (20 Gil), magazzino 5×4 (40), caserma 6×5 (100), espansione 120, segheria/miniera 80 ciascuna. Le risorse devono stare all'esterno: foresta o roccia/montagna, rispettivamente. Nessuna economia completa o persistenza della campagna implementata.
- validateVillageSite: centro + quattro angoli per cella, variazione massima tile*.52, nucleo continuo 3×3 con dislivello ≤.075, flood-fill per escludere isole. Maschera effettiva determina possesso e numero tile, non la dimensione nominale.
- safeBuild controlla tutte le celle occupate e differenza massima quote .075; posa al centro dell'impronta tramite worldPoint. Le case usano la texture regionale/variante; magazzino e caserma prototipi 3D.
- floorAt conserva quote medie a fini edilizi, non è la superficie per il movimento dei personaggi (handoff 06).

## Istruzioni
Non allargare le singole tessere per aumentare il territorio. Non rendere edificabile una montagna semplicemente cambiando la maschera: modificare la geometria mediante il sistema di grading quando appropriato. Testare fondazione, conferma/annulla, 2×2 adiacenti, sovrapposizioni, espansione con bordi, costo e risorse. L'obiettivo è un'area ampia e continua, ma il conteggio reale può essere inferiore al quadrato nominale.
Test: `tests/village-builder.test.mjs`, `tests/mobile-ui.test.mjs`, `tests/city-builder.test.mjs`, `tests/terrain-grading.test.mjs`. Commit c5c3e3dd49f4, 73db9f5a9ee3, 5a200755a87d. Non riscrivere le regole se l'utente chiede soltanto più appiattibilità.
