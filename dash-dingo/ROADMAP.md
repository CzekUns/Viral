# DASH DINGO — Roadmap di produzione 0 → 100

**Obiettivo:** trasformare il prototipo in un platform d'avventura archeologica completo, giocabile dall'inizio ai titoli di coda, direttamente dal browser e da smartphone. Il committente non deve studiare documentazione tecnica né approvare ogni scelta: il documento è la specifica operativa per chi sviluppa.

**Direzione:** spedizione a fumetti, ironia, natura selvaggia, rovine monumentali, acrobazie e trappole. Avventura originale con identità propria: nessun personaggio, costume, posa, layout, dialogo, musica o grafica copiati da film, videogiochi o cartoni esistenti. Dash è un nome di progetto; l'eroe definitivo sarà un dingo esploratore originale, distinguibile per silhouette, equipaggiamento e personalità. Le immagini ricostruttive del prototipo non sono la base della grafica di produzione: archiviarle fuori dal build distribuibile e sostituirle con asset originali. I riferimenti storici sono ispirazione ambientale; ogni luogo di gioco è fittizio.

**REVISIONE TECNICA PRIORITARIA (29 dicembre 2026):** il committente ha sostituito la precedente proposta 2D/2.5D con **3D autentico low-poly toon + outline**, inclusi protagonista, nemici, oggetti e scenari. WE e NS conservano i due tipi di gameplay/camera, ora entrambi con geometrie 3D reali. Lo scope della campagna resta 40 livelli ma è **bloccato** fino al completamento della [TODO DD-3D](TODO.md) e alla QA del vertical slice. Le descrizioni 2D/sprite contenute più sotto sono **storiche** e non vincolano la tecnologia finale.

**Stato iniziale:** README v0.3: prototipo di cortile 2.5D, controlli tastiera/touch, tre nemici e cristalli, vittoria/sconfitta; sei raster integrati, posa singola, alcune forme SVG provvisorie; 14 verifiche logiche dichiarate e partita simulata. Non assumere che la pubblicazione live o la qualità grafica siano già validate. Il valore 0% indica inizio della nuova produzione e non assenza di codice utilizzabile.

## 1. Visione e perimetro v1.0

- 10 capitoli, 40 livelli unici: 20 a scorrimento orizzontale (H), 20 a scorrimento verticale (V); 10 boss integrati nei livelli finali di ogni capitolo, non contati due volte.
- Un prologo/tutorial incorporato nel primo livello, finale narrativo, mappa delle spedizioni, selezione livelli già sbloccati, salvataggi locali e completamento 100%.
- 5–9 minuti per livello standard, 4–8 per boss: obiettivo circa 4–6 ore alla prima partita, ulteriori sfide per completisti. Non allungare artificialmente con grind.
- Niente acquisti, account, gacha o energia a pagamento. Giocabile offline dopo il primo caricamento se installato/asset in cache.
- H e V indicano la direzione dominante di scorrimento del livello, **non** l'orientamento dello schermo: entrambi devono funzionare in landscape e portrait. H: avanzamento laterale, salti, percorsi alternativi; V: risalita o discesa in altezza, piattaforme concatenate, corde, correnti e ascensori, camera adattata. Ogni mondo ha entrambi.
- Stile 2D illustrato/cartoon avventuroso originale, con parallax e profondità scenografica; leggibilità da platform prima del dettaglio. Evitare look da placeholder o copia di un titolo esistente.
- PC: A/D o frecce, salto, azione, pausa; mobile: input multipunto, due direzioni più salto e azione, scorrimento/risalita contestuale, controlli ridimensionabili. Comandi tutorial nel gioco e non in manuale esterno.
- La difficoltà cresce per nuovi comportamenti, non per salti ciechi o nemici spugna. Modalità assistita facoltativa (finestra salto estesa, danni ridotti, checkpoint extra), senza penalizzare la storia.

## 2. Campagna e storia

Un dingo cartografo trova un atlante con dieci quadranti mancanti. Una spedizione rivale meccanizzata, la Compagnia della Bussola Spezzata (antagonisti inventati), disturba gli antichi meccanismi delle rovine. In ogni regione Dash ricompone una pagina dell'atlante, risolve una prova ambientale e affronta un guardiano o macchina immaginaria. L'obiettivo è documentare e proteggere i siti, non saccheggiare tombe reali. Nella conclusione ai ghiacci si riattiva l'atlante e si fermano i macchinari del rivale. I manufatti restano in custodia; ricompense sono note, reperti immaginari in un museo narrativo e nuovi percorsi.
 
Narrazione leggera: vignetta iniziale di 15–25 s saltabile, vignetta a ogni fine capitolo, battute brevi in italiano, finale con epilogo e crediti. Nessun blocco di testo durante salti o combattimenti. L'esito del boss si capisce visivamente. Nella base è possibile rivedere il taccuino, il progresso globale e i livelli. Ogni mondo introduce una regola, la sviluppa e poi la usa nel boss.

## 3. Sistemi essenziali

- Movimento: corsa con accelerazione e frenata brevi, salto a quota variabile, coyote time indicativamente 100 ms, jump buffer 120 ms, presa corde/scalate in punti leggibili, atterraggio coerente. Scivolata, rotolata/dash o azione con corda corta come strumenti originali; nessun controllo richiesto senza tutorial. Impostare valori in configurazione e verificare con test.
- Combattimento: colpo ravvicinato/stordimento con animazione e recupero; feedback visivo, sonoro, breve invulnerabilità post-danno. Interazioni contestuali con leve, argani e pesi. Niente colpi obbligati fuori campo.
- Camera: dead zone e anticipo nella direzione del moto; V segue l'altezza con limiti e margine di vista per piattaforme superiori/inferiori; non mostrare aree inesplorate che confondono; leggera interpolazione disattivabile; shake minimo opzionale. Nessun salto verso un punto invisibile.
- Tre cuori di base, recuperi spaziali, respawn all'ultimo checkpoint entro 2 s; se esauriti, riparti senza perdere l'intera campagna. Collezionabili salvati al checkpoint o fine livello in modo coerente, senza duplicazioni.
- Collezionabili: 3 frammenti di mappa per livello (120 totali), uno dei quali in percorso facoltativo; la pagina di capitolo si ottiene finendo il boss (10). Gettoni opzionali come feedback/sfida, non come tassa per sbloccare storia. Per il 100%: 40 livelli conclusi + 120 frammenti + 10 distintivi dei boss, niente grinding.
- Nemici: almeno 3 famiglie comportamentali per capitolo, con varianti leggibili; pattugliatore, saltatore, lanciatore telegrafato, volatore, sentinella, guardiano, macchina. Gli animali non sono caricature di popoli reali. Nemico sconfitto/stordito con feedback non cruento.
- Checkpoint dopo l'introduzione (sezione sicura) e prima del boss; intermedi ogni 60–120 s di percorso principale. Per hazard mobili garantire finestra sicura ripetibile e segnale anticipato.
- Boss: 10 incontri meccanicamente distinti, 2–3 fasi, pattern esposti prima di richiedere precisione, finestre di vulnerabilità chiare, checkpoint a inizio scontro, skip dell'intro al retry. Nessuno è un semplice recolor.
- Esplorazione: un percorso principale comprensibile, almeno due brevi diramazioni per segreti o rischio/ricompensa; ritorno o uscita chiara. Nessun softlock se una piattaforma mobile, un interruttore o un nemico si resettano.
- Interfaccia: titolo → nuova partita/continua → mappa → livello; HUD con cuori e frammenti, pausa, opzioni, riepilogo, sblocco successivo. Autoplay audio solo dopo interazione. Salvataggio schema versionato e migrazione; nuovo gioco con conferma; impostazioni volume/mute, riduzione movimento, contrasto controlli, assistenza. Interfaccia italiana, testi separati per futura localizzazione.

## 4. Level design — campagna definitiva

Legenda: H = orizzontale; V↑ = ascesa verticale; V↓ = discesa verticale. Ogni riga è un layout distinto da costruire a mano, non una skin o una generazione casuale. Ogni livello prevede ingresso sicuro, percorso principale, sezioni come indicate, checkpoint, 3 frammenti, segreto e traguardo; boss con propria arena. Le descrizioni sono vincolanti come funzione, liberamente migliorabili nel playtest.

### Mondo 1 — Italia romana: strada dell'acquedotto

Visual: travertino, mattoni, pini, mosaici geometrici, canali; mattina ambrata. Regola: leve e piattaforme a contrappeso. Nemici: automi a scudo inventati, cinghiali, sentinelle a molla.

| ID | Livello | Tipo | Percorso e prova distintiva |
|---|---|---|---|
| R01 | La via delle pietre | H | Campo base e tutorial → via lastricata → archi crollati → giardino con pattuglie → portale. Primo salto facoltativo, poi leva sicura e varco obbligato; mosaico segreto sopra una trave. |
| R02 | Torri dell'acquedotto | V↑ | Piloni bassi → ponte rotto → contrappesi → finestre tra archi → cisterna sommitale. Salita a zigzag, corde e piattaforme sincronizzate; nicchia nascosta dietro una cascata. |
| R03 | Sotto le terme | H | Spogliatoi immaginari → condotte d'acqua → corridoi con vapore intermittente → deviazione a mosaici → uscita. Leve ridirigono acqua e aprono scorciatoie; segnale vapore prima del getto. |
| R04 | Il gigante di bronzo | V↑ | Guglia del deposito → ascensori protetti → livelli di travi → arena sull'impalcatura. Boss macchina a ruote dentate: evadi carica, sposta contrappesi, apri tre punti vulnerabili in due fasi. |

### Mondo 2 — Pompei: la città ritrovata

Visual: basolato scuro, domus dipinte, atri, impluvi, affreschi originali, mosaici, giardini, anfore, vigneti, panorama del Vesuvio; intonaco rosso pompeiano, ocra, nero vulcanico, polvere color cenere. La spedizione contemporanea visita una Pompei liberamente interpretata, con percorsi e meccanismi immaginari: non simulare la tragedia storica né riprodurre planimetrie esatte. Regola: cenere friabile, appigli sulle impalcature, pressione/geotermia fantastica; polvere e vibrazioni avvisano prima del cedimento. Nemici: gechi, piccoli automi da scavo fuori controllo, sentinelle a pressione.

| ID | Livello | Tipo | Percorso e prova distintiva |
|---|---|---|---|
| POM01 | Via dei mosaici | H | Ingresso agli scavi → botteghe e strade lastricate → attraversamento su pietre → cortili delle domus → piazza. Cenere friabile su alcuni tratti, corda per attraversare tetti; frammento in una piccola corte dipinta. |
| POM02 | Sotto la città | V↓ | Imbocco di scavo fittizio → strati di cenere e pomice → impalcature e carrucole → ambienti ritrovati. Scendi tra piattaforme che cedono dopo un avviso e corde permanenti; deviazione in una camera con mosaico. |
| POM03 | La villa degli affreschi | H | Peristilio → stanze dipinte → giardino → terrazza panoramica. Puzzle di contrappesi e valvole per rendere attraversabili passaggi a pressione; percorsi sopra le impalcature e sotto il portico; segreto in un atrio laterale. |
| POM04 | Il guardiano del Vesuvio | V↑ | Sentiero di pomice → terrazze rocciose → piattaforme sopra getti di vapore → piattaforma della spedizione sul pendio. Boss originale: un costrutto da scavo alimentato da pressione geotermica immaginaria, due fasi e tre valvole da azionare mentre evita crolli segnalati; nucleo scoperto allo sfiato. Finale con veduta di Pompei e pagina dell'atlante. |

### Mondo 3 — Grecia: scogliere dei venti

Visual: marmo chiaro, pietra calcarea, mare turchese, ulivi, rilievi geometrici; luce mediterranea. Regola: vento e appigli. Nemici: uccelli territoriali, automi alati, granchi.

| ID | Livello | Tipo | Percorso e prova distintiva |
|---|---|---|---|
| G01 | Porto delle colonne | H | Molo → barche ferme → colonnato → scogliera. Salti su pontili e brezze segnalate da nastri; percorso basso più sicuro, alto più remunerativo. |
| G02 | Scala delle nuvole | V↑ | Parete terrazzata → scalette → correnti a raffiche → ponte di corde → osservatorio. Alterna presa e rilascio, correnti mostrano direzione con polvere; frammento in galleria laterale. |
| G03 | Labirinto dell'isola | H | Piazzetta → camere a porte rotanti → terrazza degli ulivi → grotta marina. Interruttori cambiano percorsi senza bloccare il ritorno; scelta tra salti ventosi e puzzle. |
| G04 | La macchina dei venti | V↓ | Osservatorio → caduta controllata su terrazzi → tre pale da arrestare → base della torre. Boss ventilatore vivente di metallo: devia raffiche con pannelli, colpisci il nucleo quando le pale si fermano. |

### Mondo 4 — Egitto: il deserto dell'ombra

Visual: arenaria, sabbia, palme, tombe fittizie, cielo ocra/indaco; iconografia inventata, non copiare reperti o luoghi precisi. Regola: luce, ombra e sabbia mobile. Nemici: scarabei grandi, scorpioni, custodi meccanici.

| ID | Livello | Tipo | Percorso e prova distintiva |
|---|---|---|---|
| E01 | Oasi delle meridiane | H | Dune → palmeto → piattaforme dissestate → portico. Tratti di sabbia rallentano, ombre segnalano rocce stabili, primo specchio orientabile; segreto sotto un arco. |
| E02 | Cuore della piramide | V↓ | Pozzo di ventilazione → piattaforme che arretrano → camera dei pesi → galleria con specchi. Scendi scegliendo ripiani sicuri; disinnesca ostacoli tramite luce. |
| E03 | La stanza del sole | H | Sale oscure → rotaie di pietra → puzzle di raggi in due camere → corridoio d'uscita. I segni di luce rivelano ponti temporanei; percorso alternativo al livello basso. |
| E04 | Il guardiano di sabbia | V↑ | Risalita della tomba con sabbia in lento aumento → balconi → arena aperta. Boss costrutto di arenaria: attacchi anticipati da polvere, rendi fragile la corazza con specchi, distruggi tre ancoraggi. |

### Mondo 5 — Mesopotamia: la città dei canali

Visual: mattoni crudi, smalti blu e rame, terrazze, giardini irrigati; tramonto. Regola: livelli dell'acqua e chiuse. Nemici: droni-rana, automi di argilla, pesci d'acqua dolce.

| ID | Livello | Tipo | Percorso e prova distintiva |
|---|---|---|---|
| M01 | Le porte smaltate | H | Mura immaginarie → mercato abbandonato → canale → ponte levatoio. Attiva le chiuse, passa su flottanti, trova un frammento nel condotto asciutto. |
| M02 | I giardini sospesi | V↑ | Terrazze irrigate → ruote idrauliche → balconi verdi → serbatoi. Solleva e abbassa l'acqua per rendere raggiungibili ripiani; indicatori visivi di livello. |
| M03 | Sotto i due fiumi | H | Tunnel asciutto → canaletti → chiuse alternate → banchina. Alterna passaggi alti e bassi senza sezioni di nuoto obbligatorie; apertura segreta dietro la ruota. |
| M04 | Il custode delle chiuse | V↓ | Terrazze → serbatoio → argani → arena sul canale. Boss gru idraulica: manovra tre valvole, evita getti leggibili e colpisci il pistone esposto. |

### Mondo 6 — Maya: la giungla delle stelle

Visual: foresta umida, gradoni, licheni, steli, fasce ornamentali inventate; luce verde e oro. Regola: liane, superfici umide e sequenze di simboli. Nemici: rane, insetti, automi di pietra scura.

| ID | Livello | Tipo | Percorso e prova distintiva |
|---|---|---|---|
| Y01 | La foresta dei gradoni | H | Sentiero → radici → ponti di liane → piazza a gradini. Rimbalzo su funghi immaginari e appigli, rovine opzionali in alto. |
| Y02 | Tempio delle costellazioni | V↑ | Gradoni → pareti vegetali → balconi → strumenti astronomici. Sequenza di tre simboli mostrata visivamente, liane e scale; deviazione in una finestra. |
| Y03 | La via delle piogge | H | Giungla sotto pioggia → pavimenti scivolosi → grotta con gocce → ponti sospesi. Interruttori aprono tettoie e rendono sicuri i salti; ostacoli con segnale ritmico. |
| Y04 | L'orologio verde | V↑ | Pianta crescente → pareti alternate → arena tra chiome. Boss orologio meccanico: scala i quadranti, allinea tre simboli e schiva bracci rotanti, finale a ritmo più rapido. |

### Mondo 7 — Ande inca: il sentiero oltre le nubi

Visual: pietra poligonale, terrazze agricole, ponti sospesi, monti e nuvole; blu freddo e verde. Regola: contrappesi su pendii e roccia friabile. Nemici: condor territoriali, roditori immaginari, piccoli automi a ruota.

| ID | Livello | Tipo | Percorso e prova distintiva |
|---|---|---|---|
| I01 | Il cammino del condor | H | Sentiero in quota → terrazze → ponte di corda → gola. Vento laterale e pietre che cedono solo dopo segnale; percorso alto con frammento. |
| I02 | Il pozzo delle nuvole | V↑ | Scala di pietra → piattaforme sospese → argani → cresta. Pesi bilanciati, vento e rampe corte; checkpoint su una terrazza ampia. |
| I03 | Le mura impossibili | H | Labirinto di mura poligonali → frane controllate → balconi panoramici → passo montano. Spingere due pesi modifica accessi, nessuna sequenza irreversibile. |
| I04 | La sentinella della vetta | V↑ | Ponte → salita tra rocce → arena sulla vetta. Boss macchina a ali di tela e rame: usa i ripari, devia raffiche tramite contrappesi, affronta il nucleo a terra. |

### Mondo 8 — Cina: il passaggio delle lanterne

Visual: tetti dalle linee curve, legno rosso, pietra grigia, boschi di bambù, lanterne, nebbia; rosso/giada. Regola: ingranaggi, rotaie e piattaforme oscillanti. Nemici: automi su rotaia, gru volanti di carta meccaniche e creature dei canneti.

| ID | Livello | Tipo | Percorso e prova distintiva |
|---|---|---|---|
| C01 | La muraglia tra i bambù | H | Foresta → sentinelle su rotaia → bastioni → padiglione. Ruote dentate creano passaggi temporanei; nicchia dietro canne. |
| C02 | Pagoda del meccanismo | V↑ | Piani in legno → piattaforme oscillanti → scale interne → torre. Attiva i freni prima della salita, con finestre di passaggio leggibili. |
| C03 | Il ponte delle lanterne | H | Tetti → ponte sospeso → sale di ingranaggi → giardino. Attraversamento coordinato di piattaforme, comandi invertiti solo per dispositivi e non per il giocatore. |
| C04 | Il drago d'ottone | V↓ | Torre → galleria a più quote → arena nel cortile. Boss automa draconico originale: segui coda e testa, blocca nodi di giunzione, riparte con movimento differente. |

### Mondo 9 — Indocina: le rovine d'acqua e radici

Visual: grandi alberi, torri in pietra, bassorilievi geometrici originali, fiumi, muschio e pioggia monsonica; toni giada/oro scuro. Regola: ponti di radici e correnti monsoniche. Nemici: lucertole, insetti, macchine anfibie.

| ID | Livello | Tipo | Percorso e prova distintiva |
|---|---|---|---|
| D01 | Il tempio delle radici | H | Giungla → radici-ponti → facciata fittizia → canale. Corda corta sugli appigli, piattaforme galleggianti; frammento dietro un tronco. |
| D02 | La torre sotto il monsone | V↑ | Bacino → scala nella torre → liane e nicchie → cima. Pioggia temporizzata modifica aderenza, fasi segnalate da suono e vegetazione; aree protette sicure. |
| D03 | Il fiume delle statue | H | Sponda → zattera → scogli → tunnel → cascata. Deviare corrente con porte, alternare zattere e argini; percorso alternativo sull'altra riva. |
| D04 | Il motore del monsone | V↓ | Sommità del tempio → canali verticali → ruote → arena nel bacino. Boss pompa anfibia: usa chiuse e radici, schiva flussi, spegni tre camere prima del nucleo. |

### Mondo 10 — Ghiacci: l'archivio dell'aurora

Visual: blu artico, turchese, ghiaccio crepato, pietra ardesia, accampamento della spedizione, aurora; interno caldo di una stazione immaginaria. Regola: inerzia su ghiaccio e temperatura. Nemici: droni rivali, creature di neve, carrelli da esplorazione fuori controllo.

| ID | Livello | Tipo | Percorso e prova distintiva |
|---|---|---|---|
| F01 | La valle bianca | H | Tundra → slitte abbandonate → blocchi di ghiaccio → stazione. Inerzia graduale, raffiche segnalate e punti caldi; esplorazione laterale. |
| F02 | Il crepaccio blu | V↓ | Bordo → piattaforme gelate → grotte di cristallo → galleria calda. Caduta controllata, superfici fragili e prese sicure; checkpoint prima della sezione profonda. |
| F03 | L'archivio sepolto | H | Galleria → deposito di spedizione → ponte ghiacciato → stazione dell'atlante. Combinazione di luce, chiuse, rotaie e contrappesi già imparati, con alternativa semplice. |
| F04 | L'ultima bussola | V↑ | Macchinari sotto il ghiaccio → ascensori → correnti → sala dell'atlante. Boss finale macchina della Bussola Spezzata: interrompi alimentazione (leve), devia un flusso (valvole), riallinea il nucleo (simboli) e fuggi su piattaforme; finale con epilogo. |

## 5. Direzione artistica e asset originali

### Personaggi e animazione
- Nuovo Dash: dingo antropomorfo con silhouette riconoscibile, muso triangolare, orecchie asimmetriche, pelliccia rame, giacca da campo verde petrolio, borsa cartografica a tracolla, bandana ocra. Niente costume o volto riconducibile a personaggi esistenti. Fare turnarounds/proporzioni, espressioni e palette. Protagonista visibile anche su schermo piccolo; costruire silhouette solida, non oscillare una posa fissa.
- Attrezzatura: corda, taccuino, piccola bussola, borraccia; azione con strumento originale. Animazioni (fotogrammi target): idle 6–8, corsa 10–12, inizio salto 3, salita 3, caduta 4, atterraggio 3–4, attacco 8, arrampicata 8, scivolata 6, danno 4, KO 6, vittoria 8, interazione 6. Direzione sinistra/destra con flip solo quando non deforma equipaggiamento/leggibilità.
- Risoluzione master minima per frame 256 px quadrati trasparenti con ancoraggio piedi costante; atlas ottimizzati con metadati per frame, scaling coerente con collider. Evitare contorni bianchi e flicker nei frame; indicatori durante danno.
- 30 ruoli nemici distribuiti fra i mondi: almeno 20 silhouette originali (reimpiego di archetipi tecnici con variazioni grafiche consentito), idle/moto/telegraph/azione/danno/uscita. 10 boss diversi, ciascuno con silhouette, punti vulnerabili, fase e animazioni proprie. Incontri caratterizzati da movimento, non solo palette.
- Personaggi narrativi: capospedizione, assistente del museo, rivale, cameo originali. Pose per vignette, ritratti, cutscene. Stile coerente tra sprite e illustrazioni.
- Una singola guida artistica e manifest asset: fonte/licenza o generazione originale, dimensione, pivot, frame count, uso, stato e file. Non usare font, suoni o immagini senza diritto di distribuzione. Non includere screenshot/reference esterni nel bundle.

### Ambientazioni
Per ciascun mondo produrre tile set specifico (superficie calpestabile, parete, angolo interno/esterno, crepe, bordo, varianti), kit architettura, props, piattaforme e hazard leggibili, 3 piani parallax (lontano/medio/vicino), foreground non interattivo distinguibile, FX e palette. Almeno due varianti di luce per mondo (esterno/interno o meteo). Iconografia storica trattata con rispetto, originalità, nessuna caricatura culturale. Le dieci aree devono riconoscersi senza leggere i titoli. Ghiaccio, acqua, sabbia e vegetazione animati senza saturare lo schermo. Contrasto dei bordi calpestabili e dei pericoli verificato anche con simulazioni daltonismo.
 
### Audio e interfaccia
10 temi originali o licenziati, 1 boss theme con variazioni, tema titolo, vittoria/sconfitta, ambient loop per ogni mondo. Suoni per passo per materiale, salto, atterraggio, danno, impatto, checkpoint, leva, segreto, pagina atlante, avviso trappola. Mix con volume separato musica/effetti, niente audio sovrapposto in loop. HUD illustrato compatto, mappa originale con dieci nodi inizialmente bloccati, schermate coerenti con il gioco senza ingombro.

## 6. Implementazione tecnica

Conservare il prototipo come riferimento tecnico/storico e non come vincolo artistico. Riutilizzare codice funzionante del motore solo se non specifico a layout o contenuti ricostruiti. Isolare i moduli per input, fisica, camera, entity, collisioni, audio, salvataggi, transizioni, render e livello. Adottare dati dichiarativi per i livelli e strumenti interni senza richiedere editor al committente.

Schema minimo del livello: id, world, mode H/V, title, bounds, spawn, exit, checkpoints, tilemap/layers, collision geometry, platforms/path/speed, traps/telegraph, enemies, interactions, secrets/3 fragments, parallax, palette, audio, boss config, expected completion route. Coordinate in unità mondo coerenti, spawn/checkpoint/exit fuori da solidi e pericoli. Una scena può includere brevi tratti misti senza cambiare classificazione dominante.

- Fixed timestep con rendering interpolato, cap tempo dopo tab inattiva. Collisioni deterministiche, piattaforme mobili trasportano il player senza tunneling. Per i salti obbligatori, distanza/orizzontale e quota <= circa 80% della portata effettiva nella configurazione standard, salvo gimmick con tutorial e margine comprovato; test di raggiungibilità.
- Separare collisioni da sprite e dai layer decorativi; definire semantica per one-way platform; input touch pointer ID, gestione cancel/blur, safe area e prevenzione scroll/zoom involontario. Resize e cambio orientamento non fanno perdere partita. Focus/tasti reattivi.
- Caricamento iniziale menu + primo mondo; lazy load degli altri con stato di caricamento e gestione errori. Budget indicativo: initial payload <= 6 MB, capitolo incrementale <= 12 MB compressi; sprite atlas WebP/PNG, audio compresso; cache versionata. Misurare, non dichiarare target raggiunto senza dati.
- Salvataggi locale con fallback sessione se storage non disponibile; autosave al checkpoint e completamento; schema versionato con validazione/backup; riprendi da checkpoint valido. Aggiornamento versione non cancella progressione. PWA offline previa cache esplicita, service worker invalidazione controllata. Fallback normale via URL.
- Debug interno (non UI visibile al pubblico): salta a livello, invulnerabilità, mostra collider/hitbox, teletrasporto sicuro, contatori FPS e memoria; consentire test e riproduzione deterministica. Disabilitare debug di default in release.
- Target 60 FPS su desktop e Android medio; almeno 30 stabili quando si abilita qualità ridotta. Usare culling fuori camera, atlanti e limiti particellari. Test su viewport 360×800, 390×844, 844×390, tablet e desktop 1280×720. Test con input simultanei reali su touch e tastiera.
- Build statico pubblicato su GitHub Pages all'indirizzo di progetto, con versione nel menu, cache busting e nessun servizio a pagamento. Link noto del prototipo: https://czekuns.github.io/Viral/dash-dingo/index.html. Verificare che il deployment esponga davvero il nuovo build; non basta avere un commit.

## 7. Roadmap di esecuzione (100 punti pesati)

Tutte le milestone sono inizialmente aperte. Le percentuali rappresentano lavoro accettato, non tempo trascorso. Non segnare completato un livello solo perché si apre o un asset solo perché esiste. A ogni gate: commit, test, breve registro, pubblicazione se il build è stabile. La roadmap ha precedenza su feature creep; modifiche motivate dal playtest sono consentite.

| Milestone | Intervallo | Lavoro / risultato verificabile |
|---|---|---|
| P0 — audit e identità | 0–5% | Inventario codice e licenze, test baseline, archivio grafica ricostruttiva, guida artistica originale e design eroe; decisione struttura moduli, piano test. |
| P1 — core platform | 5–17% | Movimento, salto, interazioni, combattimento, danno, input touch, collisioni, camera H/V, debug, scene e validatore; due stanze tecniche completamente testate, nessun softlock. |
| P2 — vertical slice reale | 17–30% | R01–R04 completi a mano con grafica ed animazioni originali, boss romano, audio, tutorial e checkpoint; menu continua e mappa; giocabile da link. |
| P3 — Pompei, Mediterraneo e deserto | 30–45% | POM01–POM04, G01–G04 ed E01–E04, 12 nuovi layout, 3 kit originali con nemici/boss/audio, progressione intermondo; 16 livelli totali. |
| P4 — fiumi e foreste | 45–56% | M01–M04 e Y01–Y04; chiuse/acqua, liane/simboli, nuovi asset e boss; 24 livelli totali. |
| P5 — montagne e Asia | 56–69% | I01–I04 e C01–C04; montagne, ingranaggi, nuovi asset, boss e test delle gimmick; 32 livelli totali. |
| P6 — Indocina e finale | 69–82% | D01–D04 e F01–F04, finale, epilogo, 10 boss; 40 livelli con traguardi, checkpoint, segreti e 120 frammenti; tutti giocabili. |
| P7 — completamento prodotto | 82–91% | Taccuino, storia, progressione 100%, replay, impostazioni/accessibilità, PWA/errore offline, migrazione save, UI/audio polish, titoli di coda, crediti asset. Sostituzione di ogni placeholder. |
| P8 — QA / bilanciamento | 91–97% | Playthrough campagna e completionist; correzioni di salti, collisioni, boss, camera, controlli, save, performance, leggibilità; test su smartphone/desktop, screenshot e bug log. |
| P9 — release v1.0 | 97–100% | Gate finale, build riproducibile, pubblicazione, verifica URL live con nuova partita e continua; documentazione essenziale, tag o release note. Nessun difetto bloccante/critico. |

### Priorità operativa all'interno di ogni milestone
1. Creare un percorso graybox verificabile e con exit, non grafica prima del livello.
2. Farlo attraversare automaticamente con test di percorso e manualmente senza debug.
3. Inserire ambient art, sprite, animazione, audio e segnalazione pericoli.
4. Rifinire segreti, boss, camera, progressione e performance.
5. Convalidare e pubblicare; aggiornare PROGRESS.md con prova. Solo poi passare al prossimo blocco.

### Definition of done per livello
- Percorso completo e unico, tutte le meccaniche coerenti con il mondo, esiste sempre ritorno dal ramo segreto o uscita sicura.
- Spawn/exit/checkpoint validi, camera con limiti, tre frammenti raggiungibili e persistenti, comportamento corretto dopo morte e reload.
- Prima prova sicura, variazione, combinazione, climax; nessun salto fuori vista, hazard visivamente leggibile, boss non random in modo ingiusto.
- Arte originale definitiva, nessun placeholder o grafica di ricostruzione; palette, tile, props, animazioni, audio e UI coerenti.
- Test automatici passano; completato almeno una volta a tastiera e una su mobile/touch o emulazione multipoint verificata; report distinguere hardware reale e simulazione. Registra tempo, morti, eventuali bug e commit. Il boss richiede verifica di tutte le fasi.
- Livello accessibile dalla mappa quando previsto; rigiocabile senza perdere progressione; sblocca il successivo una sola volta.

### Gate release (tutti obbligatori)
- [ ] 40/40 livelli completi, 20 H e 20 V; 10 boss realmente diversi.
- [ ] 120/120 frammenti raggiungibili; 10 pagine; finale e crediti.
- [ ] Due campagne complete documentate: normale e raccolta completa, più check modalità assistita e replay.
- [ ] Matrice teste su desktop, mobile portrait/landscape, orientamento, input simultanei, touch cancel, navigazione indietro, reload, tab background.
- [ ] Salvataggio, ripresa, migrazione, reset con conferma, caso storage negato, assenza di duplicazione.
- [ ] Test di raggiungibilità, collider, camere H/V, moving platform, danno, invulnerabilità, spawn, checkpoint, tutti gli stati boss, sblocco e 100%.
- [ ] Nessun crash, softlock, errore JS in console o buco di progressione; zero problemi P0/P1 aperti. Resta solo lista di difetti minori documentati.
- [ ] Rendering e asset finali verificati; nessuna violazione licenze, crediti presenti; target performance misurati e fallback testato.
- [ ] URL live aperto in sessione pulita, nuova partita, caricamento livello, completamento breve, reload e ripresa; manifest/versione della release corrispondenti.

## 8. Regole per chi sviluppa

Il committente ha delegato le scelte creative e tecniche ordinarie. Non chiedere approvazione per nomi dei livelli, colori, numeri di frame, caratteristiche degli asset, difficoltà o soluzioni implementative: decidere e testare. Richiedere intervento solo se manca un accesso indispensabile, se occorre una spesa, o se una decisione irreversibile non è già autorizzata. Evitare dipendenze pagate o servizi con credenziali non necessarie.

Eseguire P0→P9 in ordine di dipendenze; si possono lavorare in parallelo i kit grafici e i livelli non concorrenti, ma non chiudere una milestone senza gate. Se un test fallisce, riparare prima di pubblicare. Non riscrivere l'intero codice funzionante per preferenza personale. Separare le modifiche in commit chiari, conservare link stabile, evitare push a rami non pertinenti o ad altri progetti nella repo. Non fare merge di codice non testato.

Usare PROGRESS.md come unico registro operativo: milestone, percentuale accettata, livelli pronti, evidenza test/commit, URL pubblicato, difetti, prossimo lavoro specifico. L'utente deve ricevere aggiornamenti semplici (es. "12/40 livelli, 3 mondi giocabili, link"), non prompt da eseguire o verifiche manuali obbligatorie. I test automatizzati supportano il playtest e non lo sostituiscono. Non dichiarare una pubblicazione verificata se non è mai stato aperto il link.

**Consegna finale:** un solo link al gioco, pulsante Gioca/Continua, campagna completa dall'inizio alla fine. Modalità e opzioni tutte dentro il gioco. Nessun lavoro tecnico a carico del giocatore.
