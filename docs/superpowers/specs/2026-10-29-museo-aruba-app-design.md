# Museo Montefoscoli — App proprietaria per Aruba

**Stato:** approvato dall'utente; destinazione confermata Aruba Linux Easy  
**Data:** 30 ottobre 2026

## Intento

Realizzare il nuovo sito come applicazione proprietaria per Aruba Linux Easy, con pannello `/amministrazione` per aggiornare contenuti, eventi, fotografie e traduzioni e backend per le richieste di visita e contatto. L'utente ha confermato Linux Easy e ha escluso feature legate ad altre infrastrutture. Il sito resta indipendente da WordPress.

## Obiettivi

- Implementare pagine, contenuti e moduli previsti da `analisi_requisiti_sito_museo_montefoscoli.md` e dal piano aggiornato `implementation_plan.md`.
- Fornire autenticazione amministrativa email/password, gestione CRUD dei contenuti e upload media, IT/EN/DE, senza WordPress né un CMS esterno.
- Inviare via backend le richieste di prenotazione e i messaggi di contatto, con ricevuta di presa in carico e notifica alla segreteria. Non confermare automaticamente una prenotazione né conservare richieste personali nel database per impostazione predefinita.
- Servire pagine accessibili, responsive e indicizzabili, con metadata, Open Graph, JSON-LD appropriato, sitemap e URL leggibili.
- Produrre artefatti installabili via FTP e una guida amministrativa e di deploy; distinguere codice completabile localmente da configurazioni che richiedono pannello, credenziali o approvazioni esterne.

## Non obiettivi

- Pubblicare o sovrascrivere il sito in produzione senza backup, staging e accesso all'hosting.
- Riutilizzare o migrare dati dall'area `/amministrazione` legacy senza sorgente/export e senza conoscerne schema e tecnologia.
- Confermare la disponibilità di una visita, gestire pagamenti o trasformare una richiesta in prenotazione confermata.
- Dichiarare conformità legale, storica, GDPR o WCAG senza validazione da parte delle persone competenti.

## Approccio scelto

**App PHP proprietaria + MySQL, frontend React statico.** Riusa React/Vite del repository, compilato localmente e caricato via FTP; PHP fornisce API, amministrazione e contenuto HTML/SEO; MySQL gestisce i contenuti. Non richiede un processo Node attivo sul server. WordPress e supporto per altre piattaforme non fanno parte del prodotto richiesto.

## Vincoli e verifiche Aruba

- L'utente ha confermato che il servizio è Aruba Linux Easy. Le note sui prezzi e su Windows riportate nelle ricognizioni precedenti sono superate per la scelta architetturale.
- Linux Easy include database MySQL e supporta PHP; l'app non richiede Node.js sul server.
- Screenshot Aruba del 30 ottobre 2026 conferma Hosting Easy Linux, FTP alla radice `/` e PHP 7.3.33 attivo; la scheda di controllo è stata condivisa senza effettuare azioni nel pannello.
- L'utente vede nel selettore di questo account versioni fino a PHP 8.5; questo dato specifico del servizio è più aggiornato della guida Aruba consultata, che elenca soltanto fino a PHP 8.3. PHP 7.3 risulta obsoleto nella guida. Target tecnico: PHP 8.5, dopo collaudo su staging. La versione di produzione non va cambiata finché il WordPress esistente non è stato copiato/backup e collaudato; Aruba avverte che la [variazione ha effetto immediato](https://guide.aruba.it/hosting-e-domini/hosting/gestione-strumenti-hosting/pubblicazione-gestione-sito/gestione-php-linux-gestiti-hyper).
- Prima del deploy verificare anche i database MySQL effettivamente attivati, le quote, rewrite, email e permessi. Non caricare i file della nuova app sopra la radice FTP `/` finché il sito WordPress è in produzione; usare uno staging isolato e pianificare la sostituzione/cutover.
- Codice e dati dell'attuale `/amministrazione` non sono nel repository. Il nuovo pannello viene definito dai requisiti e non presuppone la migrazione del legacy.

## Architettura proposta — ramo Linux Easy

### Frontend e route

- Conservare React 19, Vite, CSS e componenti compatibili; produrre il bundle localmente/CI e caricarlo via FTPS/FTP.
- Usare un contratto API JSON versionato e indipendente dal database. Il frontend non contiene credenziali e non accede direttamente al DB.
- Usare un front controller PHP per route pubbliche e admin. Le route pubbliche forniscono metadata, Open Graph, JSON-LD e sitemap lato server; React rende i contenuti e le interazioni. Non dichiarare SSR pieno del React. Il deploy deve verificare l'indicizzazione delle route effettive.
- Aggiungere URL leggibili per Casa Museo e iniziative; documentare destinazioni per route storiche.

### Backend e dati

- PHP 8 compatibile con il piano; API sotto `/api/v1`; accesso PDO MySQL con query parametrizzate e schema versionato. Migrazioni eseguibili con procedura controllata compatibile con il pannello hosting.
- Tabelle/API per pagine, eventi/archivio, galleria/media, collezioni/sale, laboratori, impostazioni, FAQ, traduzioni IT/EN/DE e SEO. L'admin gestisce bozze/pubblicazione e ordinamento.
- Endpoint per contatti e richieste visita: validazione server-side, limiti dimensione, rate limit, honeypot e Turnstile configurabile; email alla segreteria e ricevuta al richiedente; esiti distinti per successo/errore. Segreti in configurazione privata, mai nel bundle.
- Nessuna conservazione persistente dei messaggi per impostazione iniziale; log tecnici senza payload personali. Destinatario configurabile, non hard-coded.

### Area amministrativa

- `/amministrazione`: email/password, password hash, sessioni sicure, CSRF, limitazione tentativi, ruolo amministratore e recupero password.
- CRUD per pagine, eventi, galleria, collezioni/sale, didattica, orari, tariffe, contatti, FAQ e testi legali; editor IT/EN/DE con fallback italiano; upload con controlli MIME, peso, dimensioni e alt text.
- Preferenze cookie applicate soltanto ai servizi effettivamente presenti. Testi legali e dichiarazioni restano da revisionare.

## Strategia Git e deploy

1. Lavorare su un solo ramo Linux Easy; non creare un ramo Windows né una variante WordPress.
2. Fissare contratto API JSON same-origin fra React e PHP, indipendente dai dettagli interni del database.
3. Compilare React localmente e predisporre un pacchetto installabile via FTP, con PHP e configurazione DB separati dal bundle pubblico.
4. Effettuare deploy e collaudo reale solo dopo aver ottenuto staging e accessi autorizzati; non sovrascrivere la produzione senza backup.

## Contenuti e comportamento

- Home con carousel accessibile, storia, informazioni pratiche e iniziative aggiornate dall'admin.
- Museo e Casa Museo distinti; testi in `customer-analysis/` sono bozze finché non approvati.
- Archivio filtrabile e sei pagine iniziative richieste dal piano; nessuna data futura inventata.
- Galleria con filtri/lightbox da media approvati; alias per vecchie URL documentati.
- Ricollocare contenuti utili del territorio/Tempio secondo il piano aggiornato e annotare la differenza rispetto alla pagina Territorio richiesta nell'analisi.
- Richiesta visita: tipologia, data/orario, adulti e minori/studenti, note e visita Tempio opzionale. Email di presa in carico, non conferma.
- Contatti con orari da admin, email e social verificati, mappa e form. Un link è marcato PDF soltanto quando il file esiste.
- Tour 360 chiamato anteprima finché non esiste un panorama navigabile.

## Criteri di accettazione

- Da `/amministrazione`, un amministratore può creare/modificare/pubblicare una pagina e un evento IT/EN/DE, una foto e dati pratici; il frontend riflette gli aggiornamenti senza modificare il codice.
- Bundle React caricabile via FTP, endpoint PHP same-origin e configurazione DB protetta; installazione senza esporre credenziali.
- Richiesta valida invia notifica e ricevuta; errori SMTP, rate limit e antispam non appaiono come successi.
- Metadata specifici, JSON-LD per dati verificati, sitemap e redirect documentati; indicizzazione verificata sulle route pubblicate.
- Applicazione installabile su Aruba Linux Easy in staging, usando PHP/MySQL senza processo Node sul server.
- Nessun claim di test, conformità o produzione senza verifica reale.

## Dipendenze esterne

Codice/export di `/amministrazione` se si migrano utenti o contenuti; staging e credenziali di deploy; destinatario email/SMTP; chiavi Turnstile; fotografie e diritti, PDF, URL Instagram; approvazione di date, orari, tariffe, accessibilità fisica, dati legali, traduzioni e informative. Il codice locale può procedere; deploy e verifica reale dipendono dagli accessi e dai contenuti approvati.
