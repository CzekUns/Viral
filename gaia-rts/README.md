> **Stato corrente e passaggio consegne (01/12/2026):** consulta [docs/handoffs/README.md](docs/handoffs/README.md). Le sezioni storiche qui sotto riportano configurazioni del 30 novembre e precedenti, anche superate (case 3×3, camera precedente, coordinate provvisorie, terreno non rimodellato). Per valori correnti usare codice e handoff aggiornati.

## Ritocco case 2D — 30 novembre 2026

Dopo il test screenshot su telefono, la casa Burmecia appariva sproporzionata rispetto ai personaggi e visivamente molto sfocata perché il suo sprite **72×72 px** veniva ingrandito troppo. La modifica sperimentale riduce **gli sprite piazzati nel villaggio del 38%**, da `ww*1.42` a `ww*.88`, e gli sprite del confronto da 0,50 a 0,29 unità. Le unità FFIX aumentano di circa il **28%** in altezza (0,065→0,083). Il caricatore dell'atlante usa il **nearest-neighbour in ingrandimento** anziché il filtro bilineare, per evitare bordi troppo morbidi.

Restano invariati i lotti **3×3 tile** e i costi. Non è ancora un upscaling reale della texture: l'atlante di test rimane **72×72 per casa**. La nitidezza va verificata nuovamente sul telefono; una versione da 128–256px per casa sarebbe un successivo passo per migliorare il dettaglio a zoom estremo.

## Griglia estetica globale: stessa griglia dei villaggi (30 novembre 2026)

La mappa originale FF9 conserva mesh e texture. **Un unico shader sui materiali del terreno** disegna bordi molto sottili, beige, con **massimo 14,5% di intensità** e dissolve le linee allontanando la telecamera (visibili soprattutto sotto circa 5 unità di zoom). Non vengono creati milioni di tile o nuovi oggetti 3D.

Il passo è **esattamente `CITY_TILE = 0.12`**, identico ai tile edificabili, e l'origine della griglia è fissata nel mondo a **(0,0)**. I villaggi e le espansioni vengono ora *allineati* a questa griglia condivisa; le loro linee devono coincidere con il reticolo estetico, anche quando si cambia il punto di fondazione.

- `world-grid.js` contiene l'origine, lo snap, i convertitori mondo↔tile e la patch materiale GLSL basata sulle coordinate 3D del mondo (non sugli UV della vecchia texture).
- `authentic.html` applica il materiale alle superfici originali Terrain, Beach e Sea, aggiorna l'opacità con lo zoom e smonta la patch se ricarica il GLB.
- `village-builder.js` importa e usa `snapVillageOrigin` e `villageCellWorld` per non introdurre griglie con origini arbitrarie.
- `tests/world-grid.test.mjs` verifica allineamento condiviso, zoom fade, ripristino materiali e nessun oggetto per tile.

Nota: è una **griglia di bordi**, non un filtro di upscaling. Migliora il ritmo visivo del terreno a zoom ravvicinato, ma non aumenta la risoluzione delle texture originali. La leggibilità effettiva delle linee va collaudata sullo schermo dello smartphone.

---

# Gaia RTS · Nuova partita, eroi e villaggi liberi — 30 novembre 2026

**[Avvia la nuova versione](https://czekuns.github.io/Viral/gaia-rts/authentic.html)**

Il gioco non parte più con una città già edificata né con una squadra in guerra. Scegli fra gli **otto eroi originali** di FFIX (Gidan/Zidane, Vivi, Steiner, Freya, Garnet, Eiko, Quina, Amarant), nasci vicino a una zona collegata al personaggio e puoi fondare **un tuo villaggio vuoto 16×16** su una pianura verificata. Ogni nuovo quartiere richiede espansioni adiacenti 16×16. I 64×64 tile precedenti rimangono un obiettivo di sviluppo, **non** una piattaforma iniziale sopra le montagne.

## Controlli Seven Kingdoms (CzekUns/Rtsmobile)

Il riferimento è **Seven Kingdoms HTML Edition**, non GAM. Il layout è basato sui veri controlli `#mobileRtsPad`, `#touchControlsToggle`, `#touchJoystick`, `#touchJoyThumb` e `#touchModifier` della repository `CzekUns/Rtsmobile`. L'adattatore per Gaia è `seven-touch-controls.js`.

- **COMANDI** è il pulsante in basso a sinistra (bordo classico beige): espande o richiude levetta MAPPA e tasto MOD.
- **MAPPA** sposta la telecamera sul terreno, come in Seven Kingdoms; il motore non riposiziona automaticamente la visuale sull'eroe dopo una panoramica manuale. Il pulsante **Centra eroe** ripristina l'inseguimento.
- **MOD** è un pulsante da **tenere premuto**, non apre il menu. **MOD + levetta** muove l'eroe sulla superficie reale, mentre **MOD + tocco sul terreno** impartisce un ordine di movimento. MOD + tocco durante una costruzione annulla il posizionamento.
- **☰** in alto a destra apre il menu con fondazione villaggio, case, magazzini, caserme, espansioni 16×16, risorse, zoom, centro eroe, fullscreen, pausa e **Nuova partita**. Le opzioni non coprono la visuale quando il menu è chiuso.
- La levetta e MOD tornano alla posizione neutra quando chiudi COMANDI, perdi il focus o interrompi il gesto. La scelta dell'eroe e il villaggio vuoto restano invariati.
- Su PC i comandi touch sono nascosti e restano WASD/frecce, trascinamento della mappa, zoom e menu ☰. Smartphone **solo orizzontale**, senza selezione accidentale del testo.

## Fondazione villaggio — correzione del flusso (30 novembre 2026)

La vecchia funzione `findVillageNearPlayer()` sceglieva in modo automatico un terreno lontano dall'eroe, creava immediatamente il villaggio e **teletrasportava il personaggio**: comportamento eliminato.

Ora nel menu ☰ premi **🏕 Scegli terreno villaggio**, quindi **tocca direttamente il punto desiderato sulla mappa** (entro 6,5 unità dell'eroe). Il gioco mostra un'**anteprima semitrasparente** dei tile utilizzabili e i pulsanti **✓ Fonda** e **✕ Annulla**. Solo **✓ Fonda** conferma la proprietà. Se scegli una nuova posizione non valida (mare, montagna, foresta, forte pendenza, distanza eccessiva), l'anteprima precedente viene eliminata e la conferma è disabilitata. La visuale e l'eroe non vengono spostati automaticamente. **MOD + tocco** in modalità fondazione annulla il posizionamento.

In `village-builder.js`, ogni tile segue ora **quattro altezze reali agli angoli**, campionate direttamente sull'originale Gaia, anziché rimanere un quadrato piano all'altezza del centro. I tile con pendenza eccessiva non vengono disegnati, le aree isolate non diventano possedute e gli edifici hanno una tolleranza di quota più restrittiva. L'area logica iniziale resta di 16×16 celle con **zero costruzioni iniziali**.

Sono previsti test automatici per anteprima, conferma, annullamento, isole di terreno non collegate e montagne. Questa è una correzione del motore/UX: richiede ancora un collaudo touch e grafico sul browser dello smartphone reale.

## Correzione verificata sull'originale FF9 — RAW glTF UV

**Errore precedente individuato:** la prima mappatura era stata fatta con `trimesh.visual.uv`. Il caricatore trimesh **inverte la coordinata V della texture** rispetto alla `TEXCOORD_0` del GLB originale. I precedenti punti contrassegnati come pianeggianti erano **foreste** nel motore WebGL. In particolare le coordinate `(-992.99,-852.50)`, `(-1201.51,-948.49)` e `(-1022.61,-670.34)` **non sono edificabili** e non devono mai essere riproposte.

La nuova analisi usa direttamente i valori di `TEXCOORD_0` nel GLB originale, la texture PNG interna, tutti gli angoli dei tile e gli stessi criteri di pendenza del gioco. Le coordinate qui sotto sono riferimenti **locali tattici** della mappa, non i centri canonici delle città di FFIX:

| Regione | Punto principale X/Z raw | Tile edificabili su 256 | Alternativa |
|---|---|---:|---|
| Lindblum | `-963.18 / -797.21` | **160** | `-926.97 / -806.97` (245) |
| Alexandria | `-1175.35 / -974.65` | **208** | `-1285 / -940` (169) |
| Burmecia | `-1020.48 / -627.88` | **244** | `-986.97 / -728.03` (256) |

Il codice `game-setup.js` definisce punto primario e alternativa per ogni regione. Alla selezione dell'eroe, `authentic.html` verifica **l'intero lotto 16×16** del punto prima di posizionare il personaggio; se il primo fallisce, tenta l'alternativa. Non accetta più come partenza un singolo pixel verde su cui non si possa fondare un villaggio. Il menu ☰ → Scegli terreno villaggio dovrebbe offrire subito un'anteprima confermabile con **✓ Fonda**.

**Regressione da modello autentico:** `python3 gaia-rts/tests/verify-original-foundation.py` legge lo ZIP originale dal repository, estrae con la sola libreria standard Python la texture PNG e le UV raw, controlla sei siti buoni e respinge esplicitamente i tre precedenti. La pipeline GitHub Actions include questo test: non basta più che le coordinate siano valide come numeri. Resta da collaudare il rendering e il tocco su uno smartphone reale.

## Geografia e asset originali

- Le **tre città con coordinate provvisorie nel GLB** sono Lindblum, Alexandria, Burmecia. Gidan nasce presso Lindblum, Garnet e Steiner presso Alexandria, Freya presso Burmecia.
- **Dali, Madain Sari, Palude dei Qu e Treno** non dispongono ancora di coordinate mappate/validate: Vivi, Eiko, Quina e Amarant usano un'ancora provvisoria esplicitamente dichiarata nella scelta dell'eroe, senza affermare che si trovino nella città canonica.
- **Abitanti neutrali GLB originali**, caricati in prossimità dell'area selezionata: da Lindblum Baku, Cinna, Marcus e Moogle; da Alexandria Ruby, soldato alessandrino, Morrid e Moogle; da Burmecia Puck, re di Burmecia, Fratley e Moogle. Sono NPC **con nome**, non una popolazione generica creata da zero; i 12 riferimenti sono già nei 70 asset originali di CzekUns/Viral sotto \`gaia-rts/assets/all/\`. Il caricamento avviene dopo la comparsa dell'eroe, uno alla volta; alcuni NPC potrebbero non apparire se il GLB non è disponibile o il terreno non consente il posizionamento.
- **Fondazione sicura:** `village-builder.js` controlla ogni tile del territorio 16×16 e lo **appoggia individualmente sul terreno 3D**, senza una piattaforma quadrata che attraversi montagne e foreste. Le caselle protette rimangono visibili e non edificabili. La fondazione richiede una prima zona continua di almeno 3×3 tile pianeggianti; per case e altri edifici viene verificata ogni casella occupata e il dislivello. Nessuna casa, strada, piazza o caserma viene pre-costruita.
- Gli **edifici esterni di raccolta** sono costruibili solo sui biomi corrispondenti: segheria in foresta e miniera sulla roccia/montagna. È un prototipo semplice senza economia del lavoro completa. Le costruzioni non salvano ancora una campagna persistente al ricaricamento: aprendo la pagina ricompare la scelta dell'eroe.
- **Attenzione:** l'overworld FFIX non è nato con coordinate edificabili GIS. I biomi sono interpretati da geometria, pendenza e texture del vero GLB, con euristiche ancora da tarare. Non cambiano le texture originali. La presenza di terreno pianeggiante attorno ai luoghi di nascita è soggetta a prova visiva su smartphone.

## QA

\`tests/hero-campaign.test.mjs\`, \`tests/village-builder.test.mjs\`, \`tests/mobile-ui.test.mjs\`, i test del vecchio city-builder, quelli delle animazioni e quelli dei biomi verificano flussi, contenuti e geometrie. La pipeline GitHub Actions controlla anche il pacchetto ZIP originale (mappa e 13 GLB starter). Un deploy riuscito **non equivale a un collaudo WebGL su Android**.

---

# Gaia RTS · Controlli smartphone e terreno protetto (30 novembre 2026)

La versione pubblicata si apre direttamente nel gioco: **non presenta più il pannello iniziale di importazione GLB/ZIP**. Il pacchetto starter originale viene ancora scaricato automaticamente; se non è disponibile viene tentato il recupero da IndexedDB e compare il pulsante **Riprova caricamento**.

- **Solo orizzontale su smartphone:** quando lo schermo è in verticale e il dispositivo è touch compare una schermata obbligatoria che blocca l'interazione finché non viene ruotato. L'orientamento può essere bloccato dal browser solo con permessi appropriati.
- **Fullscreen:** pulsante `⛶` / `⤡`, con Fullscreen API e tentativo non bloccante di `screen.orientation.lock('landscape')`. Dove l'API non è supportata (per esempio browser iOS) il gioco rimane disponibile in modalità orizzontale. `manifest.webmanifest` richiede fullscreen e landscape per le installazioni compatibili.
- **Testo non selezionabile:** `user-select:none` e `-webkit-touch-callout:none` per l'interfaccia, evitando highlight e callout mentre si trascina sullo smartphone.
- **Edificabilità naturale:** `terrain-zoning.js` valuta i triangoli autentici del GLB di Gaia: superfici di costa e mare, pendenza, texture UV campionata (dove accessibile) per individuare foreste, roccia, neve e zone d'acqua. Le zone protette non ammettono nuovi lotti 16×16 né edifici su quei lotti. L'insediamento **iniziale 64×64** resta urbanizzato e disponibile anche se la topografia originaria sotto il piano era irregolare.
- **Limite del riconoscimento:** l'overworld FF9 **non fornisce un layer GIS di biomi**. L'identificazione delle foreste tramite colore e dei rilievi tramite pendenza è una **classificazione euristica**; non è garantito che tutte le foreste o rocce siano riconosciute correttamente. In caso di texture non leggibili si applicano le restrizioni geometriche. La superficie e le texture originali non vengono alterate.
- **Correzione 3D:** posizionamento di case, piazza e edifici estrattivi con assi X/Y/Z coerenti, prima errati su alcuni elementi.
- **Test:** `terrain-zoning.test.mjs`, `mobile-ui.test.mjs` e `city-builder.test.mjs` verificano restrizioni ambientali, interfaccia smartphone, espansioni e contenuti originali. Un deploy riuscito non sostituisce il test visivo/WebGL su Android.

---

# Gaia RTS · Città edificabile su Gaia (prototipo 24/11/2026)

**[Gioca con la città 64×64](https://czekuns.github.io/Viral/gaia-rts/authentic.html)**

La demo **sostituisce il segnalino di Lindblum** con una città costruibile posizionata direttamente sopra la geometria originale di FF9. **Il GLB Overworld e le sue texture non sono modificati**: la griglia è un livello semi-trasparente montato sul terreno esistente, non una seconda scena e non un'immagine piatta.

## Già integrato nel gioco

- **64×64 tile** iniziali a Lindblum (4.096 celle logiche); 1 tile = **0,12 unità Three.js**. Le case hanno impronte 5×5, le caserme 9×7 e i magazzini 8×6; una città non richiede 4.096 mesh separate.
- **Espansione a scelta**: premere `▦ Espandi 16×16` e toccare un lotto esterno confinante; vengono comprate **256 celle** su griglia allineata. La demo mostra in anticipo con un **rettangolo giallo tratteggiato** il primo lotto adiacente disponibile. Non si possono sovrapporre lotti né costruire sul mare.
- **Edifici cittadini giocabili**: pulsanti `🏠 Casa`, `⚔ Caserma`, `📦 Magazzino`. Gli edifici consumano Gil e bloccano i tile occupati; le strade principali restano libere e le unità usano un percorso A* locale sui tile posseduti.
- **Risorse all'esterno**: punti designati per `🌲 Segheria` e `⛏ Miniera`, sulla superficie originale. La demo nasce con una segheria e una miniera già visibili, più siti disponibili per costruire. Sono **segnaposti procedurali provvisori**, non ancora risorse geologiche estratte dal contenuto originale.
- **Mini-personaggi ×0,1** rispetto alla revisione precedente: altezza modello `0,065` unità 3D e nuova visuale maggiormente dall'alto, con zoom predefinito `7,5` e zoom minimo `0,65` per ispezionare le miniature.
- **Comandi smartphone**: il pannello urbano compare in basso. Toccare una modalità di costruzione, poi un terreno libero; `🏗` mostra/nasconde i comandi, `⌖` centra la città, il pizzico cambia scala. Una nuova costruzione non è permessa fuori dagli appezzamenti acquistati.
- **Salvataggio città locale**: espansioni, edifici e attivazione dei siti esterni sono memorizzati in `localStorage`; il modello, le texture e gli asset FF9 rimangono nei loro archivi. In questa prima demo il saldo Gil non è persistente, e i costi sono di test.

## Architettura e limiti

`city-builder.js` contiene la gestione della griglia, dei lotti, dei materiali, delle costruzioni e del percorso locale. È separato dal vecchio pathfinding mondiale per non imporre una griglia fitta a tutta Gaia. In `authentic.html` c'è l'integrazione Three.js, i comandi touch e il collegamento alla città. `tests/city-builder.test.mjs` copre posizionamento, espansione, collisioni, percorso, risorse e anteprima.

**Prototipo, non ricostruzione completa di Gaia:** al momento è edificabile soltanto Lindblum e le altre due città mantengono il segnalino. La posizione della città e i siti risorse sono ancora approssimativi; gli edifici sono geometrie low-poly di prova, non gli asset architettonici finali. Il motore non simula ancora lavoratori, produzione reale, trasporto di risorse o costruzione su più livelli. Un deploy GitHub Pages e i test Node non sostituiscono un test WebGL visivo su smartphone.

---

# Aggiornamento animazioni 3D · 24 novembre 2026

**[Avvia Gaia RTS](https://czekuns.github.io/Viral/gaia-rts/)** · [Animatore procedurale](procedural-animator.js) · [6 test automatici](tests/animation.test.mjs)

### Stato attuale — animazioni nel gioco

Gli asset di partenza sono i **13 modelli GLB originali** del pacchetto starter, estratti da FF9 e convertiti mantenendo mesh, UV, materiali e texture. L'ispezione reale dei GLB ha confermato **0 rig/skins e 0 animation clips** per tutti i 13 modelli. Non è quindi possibile riprodurre già le clip native.

**Implementato in-game:** l'animatore prepara 4 morph target per ogni mesh statica (passo sinistro, passo destro, attacco, reazione ai colpi), una sola volta per modello, riutilizzandoli tra tutte le unità. I morph vengono applicati dalla GPU; l'animazione procedurale **non sostituisce i GLB originali** e non cambia le texture. La caduta finale usa una rotazione progressiva del modello e dura circa 1,25 s prima che l'unità venga rimossa. Sono presenti idle, walk, attack, hit, death e transizioni in base al gameplay reale; terminato il movimento, i piedi non saltellano più.

**Per provarli:** apri il gioco, premi **▣ Tutte**, tocca un punto vicino del terreno per far marciare la squadra. Premi **⚔ Attacca** per visualizzare subito l'animazione d'attacco delle unità selezionate; tocca un nemico per avviare un attacco reale con danno, reazione e morte.

**Priorità animazioni originali:** se in futuro si importano GLB con rig e clip native, l'animatore usa automaticamente quelle che corrispondono a `idle/stand/wait`, `walk/run`, `attack/strike/swing`, `hit/damage/hurt` e `death/dead/fall`, usando i morph solo come fallback quando mancano clip. Per recuperare le animazioni autentiche FF9 serve accedere ai dati dell'installazione PC Steam/GOG: il repository già include `scripts/export_all_ff9_overworld.py` e il toolkit Dream World IX consente l'esportazione `model-gltf --anims all`. Al momento **non sono state estratte né caricate nuove animazioni originali**, per mancanza dei file di gioco.

**QA:** 6/6 test unitari Node superati su GitHub Actions (`Gaia RTS — Animation QA`), verifica della sintassi JS in `authentic.html`, CRC del pacchetto starter e 13 GLB con intestazione valida. Deploy GitHub Pages confermato. La resa effettiva in WebGL su Android **non è ancora stata collaudata**: verificare visivamente le deformazioni e gli FPS sul dispositivo.

---

# Gaia RTS · Final Fantasy IX 3D (GitHub Pages)

**Stato aggiornato — 23 novembre 2026.** L'utente ha autorizzato esplicitamente l'uso e la pubblicazione nel proprio repository di tutti i modelli FF9 estratti e convertiti, per un prototipo personale non commerciale. La repository `CzekUns/Viral` è stata resa nuovamente pubblica dal proprietario.

## Avvio diretto del gioco

**Gioca:** https://czekuns.github.io/Viral/gaia-rts/

Il gioco carica **automaticamente** `gaia-rts/assets/FF9_GaiaRTS_Starter_Originali.zip` dal medesimo dominio GitHub Pages. Il pacchetto include **l'Overworld autentico di FF9 in GLB + 13 modelli di personaggi originali** (7 alleati e 6 avversari). Dopo il download, il browser apre una schermaglia con selezione touch, movimento RTS sul terreno 3D, combattimento base, reclutamento, IA nemica e conquista di tre città-segnaposto. Non serve più scaricare o scegliere file GLB/ZIP manualmente.

L'intero catalogo di **70 GLB** (85,7 MB non compressi) è presente e referenziabile da `gaia-rts/assets/all/`; i metadati sono in `gaia-rts/assets/catalog.json`. Il gioco iniziale carica **13 dei 70**, per evitare di saturare la RAM di smartphone modesti. Gli altri modelli sono disponibili per gli sviluppi successivi, ma non sono già tutti unità attive in partita.

L'importazione manuale da ZIP resta disponibile dal pannello ⚙ per i test. Il gioco memorizza gli asset in IndexedDB quando lo spazio lo consente.

## Verifiche e limitazioni attuali

- Gli ZIP originari dell'utente e i **70 file GLB** sono stati convalidati, compreso l'Overworld e i materiali/texture.
- I tre punti di generazione di Lindblum, Burmecia e Alexandria sono stati verificati geometricamente sulla mesh `Terrain-material` della mappa reale; rappresentano ancora coordinate tattiche provvisorie, non georeferenziazione definitiva.
- La sintassi JavaScript del caricatore è stata validata; il job GitHub Pages è riuscito con gli asset nella directory pubblicata. **Non equivale a un test end-to-end WebGL su Android**, che resta da eseguire.
- Gli archivi esportati non contengono animazioni complete di camminata/combattimento. Le unità si muovono sul terreno reale con un leggero ciclo procedurale.
- I modelli rimangono proprietà dei rispettivi titolari; l'uso personale/non commerciale non costituisce automaticamente una licenza di ridistribuzione.

## Struttura

- `index.html` → ingresso e redirect al renderer autentico.
- `authentic.html` → Three.js, UI smartphone, combattimenti RTS e caricamento ZIP automatico.
- `assets/FF9_GaiaRTS_Starter_Originali.zip` → pacchetto di avvio autocaricato (~12,7 MB).
- `assets/all/` → 70 file GLB originali suddivisi per categoria.
- `assets/catalog.json` → manifest dei 70 GLB con hash e origine.
- `scripts/` → strumenti per conversione e verifica.
- `legacy-prototype.html` → vecchia demo stilizzata, **non** il gioco principale.

---

## Build privata con asset FF9 originali — novembre 2026

La repository `CzekUns/Viral` è **pubblica** (verificato via GitHub): gli asset non devono essere aggiunti qui per il solo fatto che il proprietario conosce l'URL. L'interfaccia pubblica del progetto **non contiene** i GLB o gli ZIP Square Enix.

Per evitare l'importazione manuale continua, il motore supporta ora due modalità:

1. **Build HTML privata**: file `Gaia_RTS_FF9_Privato.html` preparato e consegnato all'utente nella conversazione. Ha il pacchetto starter originale incorporato e non richiede caricamento manuale dei modelli. Scaricarlo dal messaggio; non è pubblicato né ospitato su GitHub.
2. **Deploy privato con asset accanto al codice**: `authentic.html` prova automaticamente a recuperare `assets/FF9_GaiaRTS_Starter_Originali.zip` da un server **con accesso protetto**. Se assente, usa il caricamento manuale con ZIP come prima. Attenzione: mettere il file sotto una directory servita da GitHub Pages rende il suo contenuto normalmente accessibile agli utenti del sito anche quando il repository sorgente è privato.

Il singolo HTML privato carica le librerie Three.js da CDN (richiede Internet), ma incorpora la geometria e le texture FF9 direttamente nel file. Include navigazione su terreno a griglia derivata dal GLB, unità originali e combattimenti sperimentali. Sono stati verificati il parsing JavaScript e l'identità SHA-256 del pacchetto incorporato; **il rendering reale su Android non è ancora stato collaudato**.

---

## Aggiornamento — pacchetto completo di 67 asset (23/11/2026)

È stato acquisito dall'utente `FF9_67_Asset_Originali.zip`, catalogo The Models Resource con **67 ZIP originali**. Nessun ZIP è stato caricato su questa repository pubblica.

Verifica tecnica e conversione **fuori da GitHub**:
- 66 archivi DAE non-Overworld analizzati e convertiti senza errori in 69 file GLB statici.
- Per 3 archivi sono presenti due varianti/scenari DAE, quindi il numero di GLB supera quello degli archivi.
- Il GLB dell'Overworld già preparato completa **70 file GLB**.
- I 69 GLB sono stati ricaricati con trimesh e tutte le mesh hanno materiali/texture originali collegati. Le normali, UV e triangoli derivano dal COLLADA estratto.
- **Non sono comprese animazioni walk/attack** nei DAE del catalogo. L'RTS utilizza temporaneamente una piccola oscillazione procedurale nel movimento.

### Importazione in un solo ZIP — Android e PC

L'utente ha a disposizione, come allegato nella propria conversazione (non su GitHub):
- `FF9_GaiaRTS_Starter_Originali.zip` — ~12,7 MB, Overworld autentico + **13** modelli originali selezionati, con manifest `starter.json` e assegnazione di fazione (7 alleati, 6 avversari).
- `FF9_GaiaRTS_70_GLB_Completo.zip` — ~49,3 MB, **70** GLB e manifest completo per evoluzioni successive.

In [Gaia RTS](https://czekuns.github.io/Viral/gaia-rts/) è presente il campo **Importazione rapida — un solo ZIP**: seleziona lo **starter**, attendi l'importazione 3D, poi il gioco avvia automaticamente la prima schermaglia. Tutti i modelli vengono letti direttamente dalla ZIP nel browser e, se la quota del dispositivo lo consente, conservati localmente tramite IndexedDB. La mappa e le miniature non sono mai servite da GitHub Pages.

Il motore associa correttamente i modelli `ally` agli alleati e `enemy` agli avversari, gestisce la selezione delle unità con tap sullo schermo, movimento sul terreno reale, AI basica, reclutamento e conquista; modello/unità 3D ancora da testare in Chrome/Android prima di definire il prototipo completo.

**QA:** zip originale 67/67 valido; conversioni 66/66 DAE processate; 69 GLB statici validati come scene 3D; zip starter/completo CRC senza errori; parser JavaScript della pagina aggiornato OK. **Non è stato fatto un test WebGL end-to-end su Android**. Coordinate iniziali delle città sono ancora provvisorie.

---

# Gaia RTS — Final Fantasy IX / Original Assets

Prototipo RTS in Three.js basato sugli **asset 3D originali dell'overworld di Final Fantasy IX**, importati localmente dal giocatore. Il codice del motore è nella repository; gli asset Square Enix **non** sono distribuiti da GitHub Pages.

## Stato del 23 novembre 2026

- **Terreno autentico acquisito** dall'archivio condiviso dall'utente `PC _ Computer - Final Fantasy IX - Maps - Overworld.zip`.
- Sorgente: `Overworld/Overworld.dae` (33.862.524 byte), 29 file texture PNG.
- Convertito e verificato: `FF9_Overworld_Original.glb` (32.797.576 byte), **282.810 triangoli**, 32 mesh/materiali, 30 immagini/texture incorporate nel GLB. Modello visualizzato anche come proiezione dall'alto: quattro continenti originali riconoscibili.
- Il GLB è stato consegnato all'utente nella conversazione, **non caricato nella repository pubblica**.
- Importer GLB funzionante a livello di codice: carica mesh, materiali/texture; il mondo viene scalato, centrato e visualizzato sul renderer WebGL.
- Nuovo indice spaziale ricavato dai triangoli autentici di `Terrain-material` e `Beach*-material` per trovare le superfici calpestabili, con A* tra punti di terraferma. Previsto blocco del movimento attraverso il mare.
- Scenario iniziale: Lindblum, Burmecia, Alexandria; posizioni provvisorie su coordinate di terreno reale. Entrambe le città nemiche sono collegate via superficie terrestre alle unità di Lindblum. **Posizioni non ancora verificate come canoniche.**
- **Mancano i GLB dei mini-personaggi originali** (`GEO_SUB_W0_*`); senza di essi è attiva solo l'esplorazione 3D della mappa, non il combattimento RTS.
- **QA**: parsing JavaScript verificato; GLB validato con `trimesh` e controlli di header, indici, immagini e materiali. Rendering Chrome/Android con il GLB completo **non ancora collaudato**.

## Giocare / esplorare la mappa autentica

1. Apri [Gaia RTS](https://czekuns.github.io/Viral/gaia-rts/) (reindirizza a `authentic.html`).
2. Scarica `FF9_Overworld_Original.glb` dalla conversazione in cui è stato prodotto (non è pubblicato nel repository).
3. Nel pannello degli asset premi **Overworld 3D originale** e seleziona il GLB.
4. Premi **Avvia l'RTS**: la mappa è esplorabile in 3D, con drag e pinch per zoom.
5. Per attivare unità e combattimenti, importa almeno un GLB originale dei piccoli personaggi FF9 nel campo **Mini-personaggi**.
6. Il browser salva i dati in **IndexedDB locale**, così i GLB si possono riutilizzare alla sessione successiva.

**Comandi**: tap sulla miniatura per selezionare; tap sul terreno per muovere, tap su un nemico per ingaggiare. Pulsanti Tutte, Marcia, Attacca, Recluta, Pausa. Camera mobile drag/pinch e controlli zoom.

## Conversione dell'archivio originale

L'archivio condiviso contiene una scena COLLADA con mesh e texture. Sono disponibili due conversioni:

- Python testato per questo archivio: `scripts/convert_overworld_collada.py`
- Blender: `scripts/convert_overworld_blender.py`

Con Python:

```bash
python -m pip install lxml numpy trimesh Pillow
python scripts/convert_overworld_collada.py "Overworld/Overworld.dae" "FF9_Overworld_Original.glb"
```

La cartella `Textures/` deve rimanere accanto al DAE. La conversione Python produce un GLB con texture incorporate e mantiene i nomi dei gruppi di materiali originali.

## Mini-personaggi originali di FF9

Il toolkit [Dream World IX / ff9mapkit](https://github.com/GameJawnsInc/Dream-World-IX) può esportare dalla propria installazione di FF9 PC i mini-modelli `GEO_SUB_W0_*` in GLB, con texture e animazioni.

Esempio (verificare i prerequisiti del progetto ff9mapkit):

```powershell
ff9mapkit model-gltf GEO_SUB_W0_001 --anims all --out GidanOverworld.glb
ff9mapkit model-gltf GEO_SUB_W0_002 --anims all --out GarnetOverworld.glb
```

Lo script `scripts/export_ff9_units.ps1` contiene una lista iniziale di identificativi. Una volta importati, le unità vengono istanziate dai modelli originali con animazioni disponibili; gli anelli colorati identificano la fazione senza modificare la texture.

## File

- `authentic.html` — renderer del mondo 3D autentico, controlli e primo RTS.
- `index.html` — ingresso, redirect alla modalità autentica.
- `scripts/convert_overworld_collada.py` — conversione verificata di mesh e texture dal DAE fornito.
- `scripts/convert_overworld_blender.py` — convertitore alternativo.
- `scripts/export_ff9_units.ps1` — esportazione dei modelli piccoli da un'installazione FF9.
- `legacy-prototype.html` — precedente prova procedurale, **non approvata come stile**, conservata solo a riferimento.

## Limiti e diritti

Il motore RTS è ancora un prototipo: collisioni, pendenze, animazioni e navigazione richiedono collaudo reale con i mini-personaggi. Le località della campagna hanno marcatori tattici e non ancora gli edifici 3D originali calibrati.

Final Fantasy IX, modelli, texture, personaggi e topografia originale appartengono ai titolari dei diritti. L'estrazione dalla copia del gioco non implica una licenza di ridistribuzione pubblica: per questo il sito non carica automaticamente il GLB originale da GitHub. Progetto fan-made non affiliato a Square Enix.

## Esportazione automatica di tutti i 21 modelli overworld

Lo ZIP `Dream-World-IX-master.zip` è **solo il toolkit**, non contiene le mesh/texture originali dei mini-personaggi. Serve una installazione originale FF9 per PC Steam/GOG con `StreamingAssets/p0data4.bin` e `p0data5.bin`.

Dopo avere installato `ff9mapkit[assets]`, esegui:

```powershell
python scripts/export_all_ff9_overworld.py --game "C:\\SteamLibrary\\steamapps\\common\\FINAL FANTASY IX" --out FF9_MiniOverworld
```

Lo script legge direttamente il catalogo del toolkit, identifica i 21 `GEO_SUB_W0_*`, li esporta con le clip originali e produce `FF9_MiniOverworld.zip` con `manifest.json`, separando personaggi, chocobo, veicoli e altri. La cartella sorgente del gioco non viene modificata. Alcune esportazioni potrebbero fallire e vengono annotate nel manifest senza interrompere l'intero processo.
