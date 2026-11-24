# Storie e design: amministrazione, immagini, CMS e lingue

Data: 24 novembre 2026. Stato: approvato e implementato il 24 novembre 2026; verifiche locali completate, due rifiniture minori tracciate in PROJECT_STATUS.md.

## Obiettivo e perimetro

L'amministratore deve aggiornare il sito pubblico senza modificare i sorgenti: navigare tra aree riconoscibili, caricare una sola copia di un'immagine e usarla in più destinazioni, sostituire testi e immagini delle pagine, gestire le traduzioni IT/EN/DE. Si realizzano i punti 3, 4, 5 e 6 richiesti dall'utente. Recupero password, SMTP e pipeline CI rimangono rinviati. Nessun deploy è incluso.

Sono attività editoriali, non feature da sviluppare, la raccolta dei materiali mancanti e l'inserimento di testi, date e copertine delle edizioni già gestibili. Le descrizioni generali delle iniziative, invece, sono ancora statiche e rientrano nel completamento CMS.

## Stato rilevato nel codice

- `AdminApp.jsx` monta insieme eventi, contenuti e media. I controlli sono parzialmente stilizzati.
- `EventsAdmin.jsx` gestisce date, traduzioni e una copertina approvata per evento.
- `EditorialAdmin.jsx` e `EditorialContent.php` gestiscono testi tradotti, stato, ordine, copertina e metadata; gli indirizzi delle sezioni vanno però inseriti manualmente.
- `Layout.jsx` aggiunge contenuti CMS dopo la pagina, anziché sostituire sistematicamente le sezioni statiche.
- Home, Museo, Casa Museo, Galleria, Contatti e introduzioni delle iniziative usano ancora testi o foto nei sorgenti.
- La tabella `content_media` consente già relazioni multiple con ruolo e ordine. La categoria della foto è attualmente una classificazione, non una destinazione di pubblicazione.
- La galleria e il carousel usano i 29 URL cliente. L'approvazione di un media rende disponibile il suo file pubblico, ma non deve equivalere all'inserimento in tutte le pagine.
- I dizionari IT/EN/DE esistono, ma le pagine pubbliche contengono stringhe italiane fisse; le API hanno un fallback italiano per i campi editoriali mancanti.

## Approccio proposto

Estendere il CMS PHP/MySQL e il frontend React esistenti. Proposta dell’implementatore approvata dall’utente il 24 novembre 2026.

Un CMS esterno o la sostituzione del pannello richiederebbero migrazione di autenticazione, contenuti e media senza un vantaggio per questi requisiti. Un intervento limitato ai CSS e a nuove stringhe lascerebbe irrisolti assegnazioni e contenuti statici. L'estensione integra le capacità già disponibili e mantiene il pacchetto FTP Aruba.

## Storie e criteri di accettazione

### Punto 3 — Amministrazione

**ADM-01 — Aree distinte.** Come amministratore voglio scegliere Eventi, Pagine e contenuti, Immagini e Impostazioni, per svolgere un'attività alla volta.

- Dopo il login vedo una navigazione chiaramente etichettata e una sola area attiva; la sezione scelta è rappresentata nell'URL e sopravvive al reload.
- Funziona su desktop e mobile, con tastiera, focus visibile e indicazione della sezione corrente. Login, logout e guardie di accesso esistenti rimangono operativi.
- Il cambio area con una modifica non salvata richiede conferma di abbandono. Salvataggi, caricamenti, errori e liste vuote hanno messaggi distinguibili.

**ADM-02 — Controlli e terminologia.** Come amministratore voglio moduli leggibili e istruzioni comprensibili.

- Input, select, textarea, fieldset e azioni hanno stili coerenti, etichette associate e impaginazione senza overflow mobile.
- La libreria distingue chiaramente caricamento, approvazione alla pubblicazione e destinazioni effettive; spiega che la categoria organizza la libreria.
- Nessuna operazione annuncia un salvataggio riuscito se l'API fallisce; le azioni distruttive hanno conferma.

### Punto 4 — Libreria immagini e assegnazioni

**MED-01 — Un file, più utilizzi.** Come amministratore voglio selezionare la stessa immagine per più destinazioni senza ricaricarla.

- Un'immagine approvata è selezionabile per carousel Home, galleria pubblica, immagine di una sezione e copertina o galleria di uno o più eventi.
- Le assegnazioni sono indipendenti: rimuoverla dal carousel non la rimuove da galleria, eventi o libreria.
- Solo immagini approvate con alt italiano possono essere assegnate; il pubblico esclude sempre quelle non approvate, anche se già collegate.
- La libreria mostra gli utilizzi correnti. La cancellazione è impedita finché esistono assegnazioni o copertine che referenziano il file.

**MED-02 — Selezione e ordine.** Come amministratore voglio scegliere e ordinare le immagini di ogni destinazione.

- Un selettore con miniature, titolo, categoria e ricerca consente assegnazioni senza dover conoscere ID o URL.
- Carousel, galleria pubblica e gallerie evento permettono aggiunta, rimozione e spostamento con pulsanti utilizzabili anche da tastiera; niente duplicati nella stessa destinazione.
- Ogni evento conserva una singola copertina, distinta dalla sua eventuale galleria. Lo stesso media può svolgere entrambi i ruoli.
- La pagina pubblica usa l'ordine salvato; filtri e lightbox della galleria continuano a funzionare. Il carousel gestisce correttamente zero, una e più immagini.

**MED-03 — Continuità e vuoto intenzionale.** Come amministratore voglio passare dalla selezione attuale al CMS senza perdere immagini o subirne la ricomparsa involontaria.

- Le selezioni non ancora configurate mantengono le foto cliente attuali. Una selezione configurata e poi svuotata rimane vuota, senza ripristino automatico delle foto storiche.
- Le 29 foto remote sono un fallback distinto dai media caricati: non vengono scaricate, importate o dichiarate approvate automaticamente.
- Il pannello permette di tornare esplicitamente al fallback dove previsto. Errori temporanei di rete non vengono scambiati per una scelta editoriale di svuotamento.

### Punto 5 — Completamento CMS

**CMS-01 — Sezioni riconoscibili.** Come amministratore voglio scegliere la pagina e la sezione da modificare senza inventare indirizzi tecnici.

- Un catalogo predefinito espone Home (hero e introduzione), Museo (storia e immagine), Casa Museo (storia e immagine), Galleria (titolo e introduzione), Contatti e le sei introduzioni delle iniziative.
- Posso modificare titoli, introduzioni, corpo, immagine e metadata dove pertinenti; i contenuti generici esistenti rimangono accessibili.
- Una sezione pubblicata sostituisce la corrispondente sezione statica nel suo punto della pagina, senza duplicarla in fondo.
- Bozze e archiviati non compaiono nel pubblico. Se manca un contenuto pubblicato viene mantenuto il fallback attuale. Un campo immagine rimosso da una sezione pubblicata non ripristina involontariamente l'immagine storica.
- Il catalogo usa identificatori stabili e documenta eventuali corrispondenze con gli slug CMS esistenti, evitando modifiche distruttive o record doppi.

**CMS-02 — Iniziativa ed edizioni distinte.** Come amministratore voglio modificare la presentazione generale di un'iniziativa indipendentemente dai suoi eventi.

- Posso aggiornare titolo, descrizione e immagine iniziale di ciascuna delle sei iniziative dal catalogo pagine.
- Le edizioni rimangono gestite nella sezione Eventi, filtrate per iniziativa e ordinate dalla più recente; foto e descrizione introduttive non dipendono dall'ultima edizione.
- Anche un'iniziativa senza edizioni può avere una presentazione pubblicata.

**CMS-03 — Dati condivisi.** Come amministratore voglio aggiornare contatti e orari una sola volta.

- Impostazioni dedicate gestiscono indirizzo, telefono, email, Facebook, Instagram e gli orari stagionali con note di apertura, nelle tre lingue dove il dato è testuale.
- Contatti, header e footer usano la stessa fonte per i dati che condividono. Telefoni, email e link sono validati prima del salvataggio; gli URL ammettono solo schemi previsti.
- Valori attuali restano fallback finché non viene pubblicata una configurazione; i test non attestano che orari o account social siano approvati dal museo.
- Privacy, cookie e accessibilità mantengono gli editor già disponibili; i loro testi non vengono dichiarati legalmente validati da questa attività.

### Punto 6 — Multilingua

**I18N-01 — Interfaccia completa.** Come visitatore o amministratore voglio usare tutte le schermate attive in italiano, inglese o tedesco.

- Etichette, pulsanti, navigazione, errori, aria-label, filtri, lightbox, stati vuoti e nuove schermate usano le risorse i18n. Nomi propri e denominazioni ufficiali rimangono tali.
- Cambio lingua, URL `?lang=`, preferenza locale e attributo `html[lang]` rimangono coerenti anche durante la navigazione e al reload.
- Nessun cambio lingua lascia visibili temporaneamente contenuti CMS della lingua o iniziativa precedente; le risposte asincrone obsolete sono ignorate.

**I18N-02 — Contenuti e fallback.** Come amministratore voglio inserire traduzioni e sapere cosa vedrà il visitatore quando mancano.

- I contenuti CMS e i testi alternativi ammettono IT/EN/DE; italiano obbligatorio, EN/DE opzionali. Un campo non tradotto usa l'italiano, senza chiavi tecniche o testo vuoto accidentale.
- Sono preparate traduzioni EN/DE dei testi cliente già presenti e delle etichette delle foto di fallback, mantenendo l'italiano originale. Le traduzioni sono redazionali, da validare dal museo, non nuovi fatti.
- Per i contenuti cliente mancanti non si inventano descrizioni. Il pannello spiega il fallback e mostra le traduzioni assenti.
- Il rendering pubblico segnala semanticamente la lingua di un testo italiano usato come fallback in una pagina EN/DE.
- Le date seguono la lingua selezionata; i metadata PHP delle pagine attive restano coerenti con i contenuti pubblicati e il fallback.

## Struttura tecnica proposta

- Navigazione interna dell'admin con sezioni esplicite e componente condiviso per gli editor; React Router esistente, nessuna nuova infrastruttura.
- Catalogo di sezioni con identificatori stabili, collegato alle API editoriali esistenti; rimuovere l'aggiunta automatica dei contenuti che vengono resi al loro posto dalle pagine. Prima della modifica verificare gli slug storici documentati e predisporre compatibilità.
- Riutilizzare `content_media` per le raccolte e le gallerie evento; `cover_media_id` per le copertine. Le destinazioni globali sono contenuti tecnici identificati da slug riservati. Una configurazione persistente distingue raccolta mai configurata, raccolta configurata vuota e uso esplicito del fallback.
- Salvataggio atomico delle assegnazioni, validazione di ID, ruoli, approvazione, ordine e duplicati; controllo auth/CSRF per tutte le scritture. Nessuna scrittura implicita durante le letture pubbliche.
- Esporre nell'API pubblica solo assegnazioni autorizzate e alt localizzati; nell'API admin includere utilizzi e metadati necessari al selettore. La categoria non determina la pubblicazione.
- API impostazioni con campi validati e struttura definita, riutilizzando il deposito editoriale dove adatto; non serializzare liberamente HTML o JSON in textarea destinate a utenti non tecnici.
- Rendering dei testi come testo, non HTML arbitrario. Nessuna nuova dipendenza richiesta salvo necessità dimostrata nell'implementazione.
- Migrazioni additive e idempotenti, nessuna cancellazione di media o contenuti esistenti. Eventuali dati iniziali vengono inseriti esplicitamente senza sovrascrivere modifiche amministrative.

## Decisioni affidate all'implementazione

Sono proposte dell'implementatore: navigazione per aree, pulsanti per riordinare, catalogo di sezioni al posto di un page builder, copertina evento singola con galleria opzionale, filtro delle foto distinto dalle assegnazioni. Nomi di classi, componenti e slug riservati, formato dei payload, indici necessari e dettagli responsive sono lasciati all'implementazione entro i criteri sopra.

Non si riattivano prenotazioni, pianifica visita, video o tour. Non si riscrive lo stack, non si cambia la configurazione pubblica Aruba e non si approvano automaticamente testi, foto o informative.

## Sequenza di consegna e verifiche previste

1. Preparare test di comportamento per assegnazioni, isolamento tra destinazioni, contenuti pubblicati e fallback; poi API/schema necessari.
2. Riorganizzare admin e costruire selezione immagini e catalogo; integrare pagine pubbliche e impostazioni condivise.
3. Completare dizionari, testi di fallback, lingua dei contenuti e metadata.
4. Verificare backend con PHPUnit; frontend con unit, lint e build; packaging con test Node; browser su Chromium, Firefox e Mobile Chrome.
5. Collaudare con DB/API reali almeno login, caricamento/approvazione, riutilizzo in due destinazioni, rimozione da una sola, blocco cancellazione, modifica introduzione iniziativa e cambio lingua. Rimuovere esclusivamente i record di prova creati dal collaudo.
6. Aggiornare guida amministrazione e `PROJECT_STATUS.md` con funzionalità, verifiche effettive ed eventuali limiti. Nessuna verifica qui elencata risulta già eseguita per queste nuove storie.

## Revisione del design

Builder check indipendente completato: «nothing important left». Nessuna domanda bloccante rilevata per la pianificazione. Questo esito riguarda il design, non il collaudo del software.

## Condizione di completamento

Storie ADM-01/02, MED-01/02/03, CMS-01/02/03 e I18N-01/02 implementate e verificate, guide aggiornate e nessun ampliamento ai punti rinviati. Materiali cliente mancanti, approvazioni editoriali, audit completo e staging restano tracciati separatamente.
