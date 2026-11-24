# Piano di implementazione aggiornato — Museo di Montefoscoli

**Aggiornato:** 30 ottobre 2026
**Scopo:** piano di lavoro per portare il sito esistente verso i contenuti e la struttura richiesti dai materiali disponibili.
**Stato del codice:** vedere [PROJECT_STATUS.md](PROJECT_STATUS.md).
**Regola:** dopo ogni intervento aggiornare sia questo piano (se cambiano attività/priorità) sia `PROJECT_STATUS.md` secondo `AGENTS.md`.

**Organizzazione repository:** la separazione React/PHP è in corso secondo `docs/superpowers/specs/2026-10-30-repository-separation-design.md` e `docs/superpowers/plans/2026-10-30-repository-separation.md`; il report `PROJECT_STATUS.md` mantiene i percorsi attuali e le verifiche effettive.

## Revisione requisiti customer-analysis (23 novembre 2026)

Per il perimetro pubblico valgono i documenti in `customer-analysis`. Le pagine previste sono Home, Museo, Casa Museo, Galleria fotografica, Contatti e le sei iniziative indicate nel foglio cliente: Concorso letterario, Montefoscolibrì, …e Poesia, Un museo da paura, Un museo sotto un'altra luce, Un giorno da presepe. `/eventi` porta alla Galleria; prenotazioni, pianifica visita e dintorni non sono pagine pubbliche. L'area `/amministrazione` è mantenuta per accesso e verifica manuale del CMS. Le edizioni CMS sono associate alle sei iniziative tramite categoria e la pagina mostra le date in ordine decrescente; non sono state inserite date dal cliente perché non presenti nei materiali.

Stato di questa revisione: testi disponibili e 29 URL foto incorporati nel frontend; accesso admin locale predisposto in Compose con credenziali note. Lint, build e configurazione Compose passano. Il seed/login non è stato eseguito perché il daemon non è accessibile da questa sessione. Il CMS associa le edizioni alle sei iniziative e le ordina dalla più recente; i materiali non forniscono date o edizioni da inserire. Restano incompleti la descrizione del Concorso letterario, il testo di "Un museo sotto un'altra luce" e le foto specifiche per iniziativa. Da confermare anche il link Instagram e gli orari presenti nello screenshot cliente.

## Architettura approvata: app custom per Aruba Linux Easy

L'utente ha confermato Aruba Linux Easy e ha escluso feature per altre infrastrutture e WordPress. La proposta app custom è approvata: React/Vite pubblicato come bundle statico via FTP, backend PHP/MySQL same-origin e pannello `/amministrazione`. La bozza WordPress in `docs/superpowers/specs/2026-10-29-museo-headless-design.md` è superata. Il design aggiornato è in `docs/superpowers/specs/2026-10-29-museo-aruba-app-design.md`.

La soluzione assume React/Vite statico via FTP + backend PHP/MySQL, senza processo Node sul server. Lo sviluppo locale userà Docker Compose per PHP 8.5/MySQL, senza container sul server Aruba. La dashboard condivisa il 30 ottobre conferma Hosting Easy Linux e mostra PHP 7.3.33 attivo; il sito esistente è gestito in WordPress (`/wp-admin`). L'utente segnala che il selettore consente PHP fino a 8.5, target per la nuova app da riverificare al deploy; prima del cutover vanno testati WordPress e plugin su tale versione e predisposti staging e backup. Il deploy non deve sovrascrivere la radice FTP `/` mentre il vecchio sito è in produzione. Nessun supporto WordPress come CMS del nuovo sito o per altre infrastrutture rientra nel prodotto richiesto.

Il piano esecutivo task-by-task è `docs/superpowers/plans/2026-10-30-museo-linux-easy.md`; è stato steso dopo la conferma dell'hosting e resta da eseguire.

## 1. Contesto e fonti

Il sito non parte da zero: il repository contiene già React/Vite, layout comune e pagine Home, Museo, Pianifica visita, Prenotazioni, Museo e dintorni, Galleria, Eventi e Contatti. Questo documento sostituisce il piano iniziale di rebuild: separa l'esistente dalle attività ancora da completare.

Materiali Drive individuati nella cartella `museo`:

- Foglio Google **nuovo sito**: istruzioni su Home, Museo, Casa Museo, menu Eventi, Galleria e Contatti. È stato letto il foglio `Foglio1` nelle aree valorizzate.
- Copie locali XLSX/ODS in `customer-analysis/`: letti il file `nuovo sito.xlsx` e tutte e tre le copie ODS. Le istruzioni principali sono concordi; il file `nuovo sito (1).ods` contiene inoltre 34 riferimenti fotografici esterni con categorie `casa` e `museo` (una riga usa il refuso `mueo`). I fogli includono anche sei immagini incorporate, identiche tra le versioni; la copia ODS più vecchia ha in aggiunta una miniatura. Esaminare e associare queste immagini prima di sceglierle per il sito.
- **DESCRIZIONI per SITO.docx**: testo sulla nascita del museo/associazione, missione, `…e Poesia` e `Un giorno da presepe`.
- **Casa Museo e Museo da paura.docx**: testo per Casa Museo Vaccà Berlinghieri e `Un museo da paura`.
- **Montefoscolibrì.docx**: presentazione del festival letterario e sua origine dal Concorso di Poesia e Narrativa.

## 2. Interpretazione operativa delle richieste

1. **Eventi e Galleria:** il foglio richiede sia un dropdown Eventi con sei pagine di dettaglio, sia di cancellare la pagina Eventi attuale e collocare la Galleria al suo posto. Per rispettare entrambe le indicazioni, il piano assume: voce Eventi con sottomenu (senza la vecchia pagina aggregata); voce Galleria autonoma nello spazio/ordine prima occupato da Eventi; sei pagine figlie per gli eventi. Conservare `/eventi` con redirect o alias compatibile finché i link preesistenti non sono stati migrati.
2. **Casa Museo:** realizzare una pagina dedicata, come suggerito dalla sezione autonoma del foglio, con foto e storia; collegarla dalla navigazione e dal Museo.
3. **Canali social:** il foglio richiede Facebook e Instagram. Facebook è già presente; recuperare l'URL Instagram ufficiale prima di pubblicarlo.
4. **Nomi e dati istituzionali:** il testo descrive la nascita del Comitato e la costituzione nel 2018 dell'Associazione Museo della Civiltà Contadina di Montefoscoli ETS. Verificare nome legale, CF, titolarità e relazione tra enti con il museo prima di sostituire i dati attuali nel footer o nelle informative.
5. **Testi e foto:** correggere i refusi dopo revisione editoriale e verifica storica. Esaminare le sei immagini incorporate e i 34 link immagine del foglio; verificare corrispondenza, disponibilità, diritti, categorie e accessibilità. Correggere la categoria `mueo` dopo aver verificato che sia un refuso di `museo`.

## 3. Piano di lavoro

### P0 — Fissare la baseline e validare le risorse

- [x] Leggere DOCX, XLSX, tre ODS e foglio Google nativo. Le istruzioni principali coincidono; le versioni ODS/XLSX riportano spaziature diverse, il file ODS con foto contiene 34 riferimenti esterni e i fogli includono sei immagini incorporate identiche. Nessuna differenza di requisito sostanziale individuata tra le copie leggibili.
- [ ] Esaminare le sei immagini incorporate e i 34 riferimenti esterni, correggere l'etichetta errata `mueo`, selezionare le foto per Home, Museo, Casa Museo ed eventi e verificarne diritti/disponibilità.
- [ ] Validare con il museo l'interpretazione Eventi/Galleria, la collocazione della pagina Casa Museo e i dati/denominazioni dell'associazione.
- [x] Confermare target tecnico: l'utente ha verificato Aruba Linux Easy; PHP/MySQL, senza WordPress né variante per altre infrastrutture.
- [x] Verificare dalla dashboard l'hosting Linux e il PHP attualmente attivo (7.3.33); individuare il vecchio WordPress sullo stesso hosting. PHP 7.3 è obsoleto secondo la guida Aruba e va pianificato l'upgrade con test/rollback, senza cambiare ora le impostazioni.
- [ ] Preparare staging isolato e backup WordPress/database; riverificare PHP 8.5 nel selettore, collaudare WordPress/plugin, database MySQL attivi, rewrite, email e permessi prima di selezionare runtime o caricare file.
- [ ] Eseguire lint, test unitari, Playwright e build sul checkout corrente; correggere i fallimenti riprodotti e annotare comandi/esiti. Il report esistente in `test-err.txt` è storico e mostra un'ambiguità nel test di selezione lingua.
- [ ] Verificare link, immagini remote e accuratezza dei dati informativi prima del rilascio.

### P1 — Integrare i contenuti editoriali forniti

- [ ] **Home:** creare lo scorrimento/carousel fotografico richiesto (“foto scorrevoli”) usando immagini verificate; sostituire il riquadro immagine segnaposto. Impostare il titolo richiesto: “Museo della Civiltà Contadina di Montefoscoli e Casa Museo di Andrea Vaccà Berlinghieri” (verificare grafia ufficiale). Rimuovere CTA “Prenota la tua visita”, blocchi orari/prenotazioni/comitato e testi attuali indicati come da cancellare; inserire i nuovi testi su storia, associazione e missione. Riutilizzare alt text e impostazioni accessibili per lo scorrimento.
- [ ] **Storia del museo:** sostituire il testo attuale del Museo (richiesta “cancellare lo scritto”) e usare `DESCRIZIONI per SITO` come base editoriale: valorizzazione delle frazioni di Palaia negli anni ’90, contributo dei cittadini e della famiglia Donalisio, radici contadine, nascita del Comitato, Festa della Civiltà Contadina, attività culturali e costituzione nel 2018 dell'associazione museale ETS. Aggiungere una foto delle cantine scelta dal repertorio fornito. Verificare nomi, date e assetto associativo.
- [ ] **Casa Museo:** creare la pagina dedicata con foto e testo di `Casa Museo e Museo da paura`: origine dell'esposizione dalla valigia con strumenti chirurgici di Andrea Vaccà Berlinghieri, raccolta e biblioteca, mostra permanente del 2005, ambienti descritti. Correggere nomi/refusi dopo verifica.
- [ ] Creare le sei pagine figlie richieste nel dropdown: **Concorso Letterario**, **Montefoscolibrì**, **…e Poesia**, **Un Museo da Paura**, **Un Museo sotto un'altra luce**, **Un Giorno da Presepe**. Riutilizzare i contenuti esistenti per Concorso e Museo sotto un'altra luce dove validi; integrare i testi dei DOCX per gli altri eventi.
- [ ] Per ognuna delle sei pagine associare foto verificate e una spiegazione editoriale; ordinare il menu e gli elenchi dal più recente al più vecchio. Usare date reali disponibili; non attribuire date o cadenze future senza conferma.
- [ ] Revisione linguistica dei testi sorgente e validazione con il museo. Mantenere i testi italiani come fonte e predisporre traduzioni EN/DE separate, senza mostrare automaticamente l'inglese quando è selezionato il tedesco.

### P1 — Navigazione, pagine e contatti in base al foglio

- [ ] Realizzare il menu Eventi con indicatore a discesa e link alle sei iniziative, ordinate dal più recente al più vecchio. Distinguere eventi passati da date confermate future.
- [ ] Sostituire la pagina aggregata Eventi con la Galleria nella navigazione, mantenere filtri/lightbox, migrare l'archivio utile nelle nuove pagine e predisporre redirect/alias da `/eventi` senza link interni interrotti.
- [ ] Creare la pagina Casa Museo dedicata, con foto scelta dal repertorio, storia fornita e link da Home/Museo; mantenere i contenuti separati dalla storia della collezione contadina.
- [ ] **Museo e dintorni:** rimuovere la pagina e l'intero contenuto corrente, come richiesto; non lasciare link alla rotta rimossa. Le iniziative culturali vanno nelle pagine Eventi e la storia/missione nella Home o nella sezione istituzionale.
- [ ] **Contatti:** mantenere gli orari; rimuovere la sezione “scuole e proposte didattiche”; mantenere/aggiungere Facebook e Instagram (solo dopo aver verificato l'URL ufficiale) e l'indirizzo email. Verificare consistenza con footer e header.
- [ ] Importare nel progetto le foto approvate dal foglio, preferibilmente in asset locali ottimizzati e con nomi descrittivi; non lasciare hotlink instabili quando è possibile gestire i diritti e i file localmente.

### P2 — Completare funzionalità già presenti ma parziali

- [ ] Definire il flusso Prenotazioni: il form attuale presenta un riepilogo/simulazione e non registra né invia una prenotazione. Scegliere e implementare una richiesta effettiva (servizio autorizzato o contatto esplicito) oppure descriverlo chiaramente come richiesta via email; aggiungere feedback reale e gestione errori.
- [ ] Sostituire il collegamento didattico remoto con una brochure PDF valida e scaricabile oppure correggere l'etichetta, dato che l'URL corrente porta a una pagina web.
- [ ] Tour virtuale: integrare un vero contenuto panoramico/viewer 360° oppure rinominare la scheda come anteprima statica.
- [ ] Localizzazione: completare testi DE e controllare hard-coded/testi dinamici in tutte le pagine e contenuti evento.
- [ ] Valutare rotta 404, stato immagini mancanti e fallback per mappe/servizi remoti.
- [ ] Validare dichiarazioni e interazioni privacy/cookie e accessibilità con test specifici; non dichiarare conformità GDPR/WCAG in base alla sola presenza dei modali.

### P3 — Verifica e rilascio

- [ ] Build e lint puliti.
- [ ] Test unitari e test e2e per tutte le rotte; menu desktop/mobile; dropdown Eventi; IT/EN/DE; form e link; filtri/lightbox galleria.
- [ ] Verifica a viewport mobile e desktop, da tastiera e screen reader; contrasto, focus, dialog/modal, immagini e mappe.
- [ ] Verificare tutti i link esterni, fotografie, download, orari, recapiti, dati legali e storico dei contenuti con il museo.
- [ ] Aggiornare README, `task.md`, `PROJECT_STATUS.md` e questo piano perché riflettano le feature effettivamente rilasciate; aggiungere una guida di consegna solo se richiesta dal progetto.

## 4. Stato sintetico delle feature coinvolte

| Feature | Stato nel repository | Lavoro previsto |
|---|---|---|
| Home e identità | Esistente; placeholder immagine e copy hard-coded | Nuovi testi/foto approvati, storia e missione |
| Il Museo | Esistente con timeline e collezioni | Integrare storia da fonte e chiarire Casa Museo |
| Casa Museo | Non risulta una pagina dedicata; contenuti sorgente presenti | Foto e storia, definire collocazione |
| Eventi | Archivio statico filtrabile | Pagine/schede evento e dropdown, ordine cronologico, chiarire l'archivio |
| Galleria | Route e lightbox presenti | Mantenerla accessibile, risolvere posizione nella navigazione, verificare le immagini |
| Contatti | Orari, contatti, mappa e modulo mailto; sezione scuole presente | Rimuovere sezione scuole da Contatti, social corretti, validare form |
| Prenotazioni | Interazione frontend senza invio/persistenza reale | Definire e implementare il flusso reale o chiarire i limiti |
| Lingue | IT/EN/DE predisposte, copertura non uniforme | Completa revisione e verifica DE |
| Tour 360°, PDF, privacy/accessibilità | Parziali/non validati | Integrare o rietichettare; reperire PDF; audit |

## 5. Cronologia

| Data | Aggiornamento |
|---|---|
| 2026-11-23 | Implementata la revisione delle pagine secondo `customer-analysis`: perimetro pubblico limitato, sei pagine iniziativa, collegamento degli eventi CMS per categoria e ordine cronologico decrescente; predisposto il seed dell'admin locale. Aggiornati lint/build e config Compose con esito positivo; login e suite software non eseguiti per indisponibilità del daemon Docker. Restano materiali editoriali mancanti, conferma dei dati pubblici e verifica manuale. |
| 2026-10-29 | Prima revisione del piano basata sul codice, sul foglio Google `nuovo sito` e sui tre documenti Word della cartella Drive. Le copie ODS non erano allora accessibili tramite il connettore; questo limite è stato superato leggendo in locale `customer-analysis/` nella revisione successiva. Nessun test eseguito. |
| 2026-10-29 | Letti i file locali di `customer-analysis/`: tre DOCX, tre ODS e un XLSX. Integrate le sei immagini incorporate e i 34 riferimenti esterni della versione con foto; chiarita la struttura richiesta (Eventi a dropdown, Galleria al posto della pagina Eventi aggregata, sei pagine evento e rimozione di Museo e dintorni). Corretto il backlog che prima segnalava gli ODS come illeggibili. Nessun test eseguito. |
| 2026-10-30 | L'utente conferma Aruba Linux Easy e sceglie un'app custom, senza WordPress o varianti per altre infrastrutture. Aggiornati architettura e backlog; il piano esecutivo dettagliato è in preparazione. Nessun codice o test modificato/eseguito. Restano dipendenze operative di hosting, SMTP, contenuti e diritti media. |
| 2026-10-30 | Redatto il piano task-by-task `docs/superpowers/plans/2026-10-30-museo-linux-easy.md` per PHP/MySQL, `/amministrazione`, media, moduli email, pagine pubbliche, traduzioni, SEO/accessibilità e packaging. Aggiornato il target confermato. Documentazione controllata; nessun test/codice applicativo modificato. Piano non ancora eseguito. |
| 2026-10-30 | La dashboard Aruba condivisa conferma Hosting Easy Linux, radice FTP `/` e PHP 7.3.33; l'area `/wp-admin` indica il WordPress esistente sul servizio. Verificata la guida Aruba: PHP 8.3/8.2/8.1/8.0 selezionabili, 7.3 obsoleto; il cambio ha effetto immediato. Aggiornati spec, roadmap e report; nessuna impostazione Aruba modificata. Lacune P0: isolare staging/backup e testare compatibilità WordPress prima dell'upgrade/cutover. |
| 2026-10-30 | L'utente precisa che il selettore PHP del proprio pannello arriva a 8.5. Aggiornato PHP 8.5 a runtime target, subordinato a staging e verifica WordPress; la guida generica consultata arriva solo a 8.3 e va considerata non allineata al selettore dell'account. Nessuna impostazione modificata e nessun test eseguito. |
| 2026-10-30 | L'utente conferma Docker Compose come runtime di sviluppo locale. Previsto container PHP 8.5/MySQL separato dal deploy Aruba; nell'ambiente corrente Docker/host PHP non risultano disponibili, perciò il collaudo container dipende dalla disponibilità del runtime. Nessun software installato. |
