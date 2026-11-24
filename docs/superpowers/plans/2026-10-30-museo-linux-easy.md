# Museo Montefoscoli Linux Easy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Completare il sito del Museo come applicazione React + PHP/MySQL installabile su Aruba Linux Easy, includendo contenuti pubblici, moduli realmente inviati e area `/amministrazione`.

**Architecture:** React/Vite resta il frontend pubblico e amministrativo; PHP 8 fornisce API same-origin, autenticazione, rendering di metadata per route e accesso MySQL via PDO. Il bundle viene compilato localmente e assemblato con il backend per il caricamento FTP; nessun processo Node resta attivo sull'hosting.

**Tech Stack:** React 19, Vite 8, React Router 7, i18next; PHP 8, PDO, MySQL; Vitest, Playwright e ESLint già presenti nel repository.

**Spec:** `docs/superpowers/specs/2026-10-29-museo-aruba-app-design.md`

## Global Constraints

- Target hosting: Aruba Linux Easy; backend PHP e database MySQL.
- Target runtime: PHP 8.5, which the user reports is available in this account's selector; the current production value is PHP 7.3.33, which Aruba's guide classifies as obsolete. The generic guide lists versions only through 8.3, so verify the exact selectable version again before packaging. Do not switch the live domain PHP version before backing up and testing the existing WordPress site because Aruba applies the change immediately.
- Local development uses Docker Compose with PHP 8.5/Apache, MySQL 8.4 and a Composer/PHPUnit CLI image; these containers are developer tooling only and are never uploaded to Aruba. If Docker is unavailable, do not claim backend tests ran.
- Pubblicazione via FTP/FTPS del bundle statico e dei file PHP; il server non esegue Node.js.
- Keep the live WordPress document root untouched during development; package/test under an isolated staging location and document the final cutover.
- API same-origin, prefisso `/api/v1`, payload JSON; credenziali e chiavi non devono essere incluse nel bundle frontend.
- UI pubblica e contenuti amministrabili supportano italiano, inglese e tedesco, con fallback italiano senza mostrare inglese come tedesco.
- Nessuna prenotazione viene confermata automaticamente; il modulo invia una richiesta di presa in carico.
- Non inventare date, tariffe, orari, accessibilità, dati legali o recapiti; contenuti non approvati restano bozze/non pubblicati.
- Non migrare l'area `/amministrazione` legacy senza sorgenti o export e schema verificabile.
- Non dichiarare conformità GDPR/WCAG, test o deploy senza verifica eseguita e relativa evidenza.
- Non integrare WordPress o backend per infrastrutture diverse da Linux Easy.

## Review Focus

- Configurazione DB assente, malformata o con credenziali errate: l'app non deve esporre segreti né restituire stack trace.
- Sessione scaduta, CSRF mancante o ruolo non amministrativo: le operazioni di scrittura devono fallire senza modificare dati.
- Upload con estensione/MIME discordanti, dimensioni eccessive o nome ostile: il file deve essere rifiutato e non eseguito dal server.
- Email con intestazioni manipolate, input troppo lungo o invii ripetuti: nessuna intestazione deve essere iniettata e il rate limit deve rispondere con errore esplicito.
- Traduzione mancante o contenuto in bozza: il sito deve usare il fallback italiano dove previsto e non pubblicare bozze o date non confermate.

## File Map

- `backend/public/index.php`, `backend/public/api.php`, `backend/public/.htaccess`: ingresso pagine/API e regole URL per Apache/hosting condiviso.
- `backend/src/`: connessione PDO, repository, validazione, sessioni/autorizzazione, CSRF, email, rate limit e renderer dei metadata.
- `backend/database/migrations/`: schema MySQL versionato e procedura di installazione/aggiornamento.
- `devops/compose.yaml`, `devops/docker/php/Dockerfile`: runtime locale PHP/Apache + MySQL and a separate Composer/PHPUnit CLI service.
- `backend/config/config.example.php`: esempio senza segreti; configurazione di installazione esclusa dall'accesso pubblico e dal versionamento.
- `scripts/package-aruba.mjs`: assemblaggio ripetibile del bundle Vite e dei file PHP in `release/aruba/` senza includere config locale.
- `frontend/src/App.jsx`, `frontend/src/api/`: route e client API tipizzato/convalidato per le risposte JSON.
- `frontend/src/admin/`: schermate `/amministrazione`, login, navigazione e CRUD.
- `frontend/src/components/`, `frontend/src/pages/`, `frontend/src/data/`: pagine pubbliche, contenuti e moduli aggiornati.
- `frontend/src/i18n/locales/{it,en,de}.json`: stringhe dell'interfaccia nelle tre lingue.
- `README.md`, `docs/deploy-aruba.md`, `docs/guida-amministrazione.md`, `PROJECT_STATUS.md`, `implementation_plan.md`: avvio, installazione, uso e stato verificato.

---

### Task 1: Contratto API e fondazioni PHP/MySQL

**Files:**
- Create: `backend/public/api.php`, `backend/public/index.php`, `backend/public/.htaccess`
- Create: `backend/src/Http/Request.php`, `backend/src/Http/Response.php`, `backend/src/Database/Connection.php`, `backend/src/Config.php`
- Create: `backend/config/config.example.php`, `backend/database/migrations/001_initial_schema.sql`
- Create: `backend/composer.json`, `backend/phpunit.xml`
- Create: `devops/compose.yaml`, `devops/docker/php/Dockerfile`, `.env.docker.example`, `.dockerignore`
- Create: `backend/tests/` con harness PHP eseguibile localmente
- Create: `backend/autoload.php` fallback PSR-4 senza dipendenze runtime; il packaging resta nello script Node root `scripts/package-aruba.mjs`, non nel package frontend

**Interfaces:**
- `Request::fromGlobals(?array $server = null, ?string $rawBody = null): Request` normalizza metodo, percorso, query, header e body JSON; parametri opzionali consentono test deterministici senza sostituire le globali PHP.
- `Request::method(): string`, `path(): string`, `query(): array`, `header(string $name): ?string`, `json(): ?array` espongono i dati normalizzati.
- `Response::json(int $status, array $body): Response` costruisce una risposta JSON; `status(): int`, `headers(): array`, `body(): string` espongono i valori per test e dispatcher; `send(): never` invia status/header/body e termina nel front controller.
- `Config::fromEnvironment(?array $environment = null): Config` legge configurazione senza stampare valori segreti; `database(): array` restituisce i soli parametri richiesti da PDO al codice interno.
- `Connection::fromConfig(array $config): PDO` crea una connessione PDO MySQL con errori in modalità eccezione e charset `utf8mb4`.
- `composer test` esegue PHPUnit sulla cartella `backend/tests/` senza richiedere accesso a Internet.
- L'API usa `{ "data": ..., "error": null }` per successo e `{ "data": null, "error": { "code": "...", "message": "..." } }` per errore.

- [x] **Step 1: Creare la configurazione locale Compose** PHP 8.5/Apache + MySQL 8.4; montare il backend nel web root e lasciare MySQL sulla rete Compose senza porta pubblicata sul PC. Non aggiungere container o configurazione runtime al pacchetto FTP.
- [x] **Step 2: Eseguire `docker compose config`, avviare i servizi e verificare PHP 8.5/MySQL; installare le dipendenze con `docker compose run --rm test install --no-interaction`.** Verificati PHP 8.5.12, MySQL 8.4.13 e PHPUnit 12.5.42 nel container locale.
- [x] **Step 3: Aggiungere `RequestTest`, `ResponseTest` e `ConfigTest`** — JSON valido/malformato; status/content type/body; config incompleta non restituisce segreti.
- [x] **Step 4: Eseguire `docker compose run --rm test test` e confermare i fallimenti attesi sulle classi mancanti.** RED osservato: classi mancanti, prima dell'implementazione.
- [x] **Step 5: Implementare request/response/config e connessione PDO** con errori client sicuri e dettagli sensibili solo nel log privato.
- [x] **Step 6: Aggiungere schema versionato** per utenti admin, pagine/blocchi, eventi, media, FAQ/impostazioni e traduzioni; usare indici e vincoli per slug, lingua e stato pubblicazione. Tipi FAQ supportati dalla tabella contenuti; blocchi localizzati, indice media/contenuti e FK copertina aggiunti in `002_content_blocks_and_relations.sql`.
- [x] **Step 7: Verificare migrazione nel servizio MySQL locale** e che una seconda esecuzione non duplichi schema o dati iniziali. Eseguita due volte: applicata la prima, saltata la seconda.
- [x] **Step 8: Esporre `GET /api/v1/health` senza dettagli infrastrutturali**, distinguendo API disponibile e DB non raggiungibile. Verificati 200 con DB attivo e 503 con DB fermo, senza dettagli infrastrutturali nel payload.

### Task 2: Autenticazione e protezione dell'area amministrativa

**Files:**
- Create: `backend/src/Auth/Session.php`, `backend/src/Auth/AuthService.php`, `backend/src/Security/Csrf.php`, `backend/src/Security/RateLimiter.php`
- Create: `backend/src/Security/AdminAccess.php`, `backend/src/Security/AuthorizationException.php`
- Create: `frontend/src/admin/AdminApp.jsx`, `frontend/src/admin/admin.css`, `frontend/src/api/client.js`
- Modify: `frontend/src/App.jsx`, `backend/public/api.php`, `backend/database/migrations/`
- Test: `backend/tests/Auth/`, `backend/tests/Security/`, `frontend/src/api/client.spec.js`, `frontend/e2e/admin.spec.js`

**Interfaces:**
- `POST /api/v1/auth/login` accetta email/password e risponde con sessione same-origin o errore generico.
- `GET /api/v1/auth/session` restituisce `authenticated` e ruolo, senza dati sensibili.
- `POST /api/v1/auth/logout` invalida la sessione.
- Il recupero password viene realizzato nel Task 5 insieme al servizio SMTP; lì sono definiti gli endpoint tokenizzati, così il Task 2 non dipende da un Mailer non ancora implementato.
- `Csrf::issue(): string` e `Csrf::assert(Request $request): void` proteggono ogni mutazione autenticata.
- Il primo amministratore si crea con uno script CLI/setup temporaneo che genera hash password; non esistono credenziali predefinite. Lo script e la procedura di installazione sono nel Task 8 e non sono ancora disponibili.

- [x] **Step 1: Testare password errata, rate limit, rigenerazione session ID al login, logout e richiesta mutativa senza CSRF.** Verificati inoltre flag HttpOnly/SameSite e rifiuto dei ruoli non admin.
- [x] **Step 2: Eseguire i test auth e confermare i fallimenti attesi.** RED osservato su classi Session/RateLimiter e poi su guardia ruolo prima dell'implementazione.
- [x] **Step 3: Implementare sessioni cookie HttpOnly, SameSite e Secure quando HTTPS è attivo; password `password_hash`/`password_verify`; CSRF e rate limit configurabile.**
- [x] **Step 4: Aggiungere route React `/amministrazione` con schermata login, controllo sessione e uscita; proteggere le route API lato server, non solo nel client.** Verificati login/logout della UI con Playwright su Chromium, Firefox e Mobile Chrome.
- [x] **Step 5: Verificare che API admin negata non modifichi il DB per anonimi, sessioni scadute e ruoli non autorizzati.** La route API nega le richieste anonime con 401; le sessioni assenti/logout e il ruolo non admin sono coperti dai test unitari. Non esistono ancora endpoint CRUD: la protezione si applica prima della risoluzione degli endpoint futuri.

### Task 3: API contenuti e pannello editoriale

**Files:**
- Create: `backend/src/Repository/ContentRepository.php`, `backend/src/Service/ContentService.php`, `backend/src/Validation/ContentValidator.php`, `backend/bin/import-content.php`
- Create: `frontend/src/admin/ContentListPage.jsx`, `frontend/src/admin/ContentEditorPage.jsx`, `frontend/src/admin/MediaLibraryPage.jsx`, `frontend/src/admin/SettingsPage.jsx`
- Create: `frontend/src/api/client.js`, `frontend/src/api/content.js`
- Modify: `backend/public/api.php`, `backend/database/migrations/`, `frontend/src/App.jsx`
- Test: `backend/tests/Content/`, `frontend/src/admin/**/*.spec.js`, `frontend/src/api/**/*.spec.js`

**Interfaces:**
- `GET /api/v1/pages?locale=it` e `GET /api/v1/pages/{slug}?locale=it` restituiscono solo pagine pubblicate.
- `GET /api/v1/events?locale=it&category=...` restituisce schede ordinate per data confermata e include flag archivio.
- Admin eventi: `GET/POST /api/v1/admin/events`, `GET/PATCH/DELETE /api/v1/admin/events/{id}`. Ogni record gestisce titolo, slug, categoria, data/ora (facoltative se non confermate), abstract, testo completo, luogo, immagine/copertina, ordine, evidenza Home, bozza/pubblicato/archiviato, campi SEO e traduzioni IT/EN/DE.
- La lista admin filtra per stato/categoria/anno, permette anteprima, modifica e archiviazione reversibile; non cancella definitivamente per il normale flusso editoriale. Le date future non sono precompilate/inventate; senza data si usa l'ordine editoriale impostato.
- Admin CRUD `/api/v1/admin/pages`, `/faqs`, `/settings` supporta bozza/pubblicato, ordinamento e testi IT/EN/DE.
- Admin CRUD `/api/v1/admin/collections`, `/rooms`, `/education` e `/legal` usa lo stesso modello localizzato e pubblicazione; eventi, galleria, sale/collezioni, laboratori, orari, tariffe, contatti, FAQ, testi legali e SEO devono risultare gestibili.
- `client.request(path, { method, body, csrf }): Promise<ApiResult>` gestisce JSON ed errori HTTP senza esporre stack trace.
- Fallback lingua: contenuto della lingua richiesta, altrimenti italiano; una richiesta tedesca mai riceve contenuto inglese come fallback.

- [x] **Step 1: Testare slug duplicati, traduzioni, bozze nascoste, filtri categoria, eventi senza data e date passate/future, filtri admin e archiviazione reversibile.** PHPUnit copre i flussi dati. 
- [x] **Step 2: Eseguire test repository/API e confermare i fallimenti attesi.** RED osservato sulla classe `ContentService` prima dell'implementazione.
- [x] **Step 3: Implementare repository e service con query PDO parametrizzate e transazioni per pubblicazione/ordinamento.** Implementato per eventi.
- [ ] **Step 4: Implementare liste/editor admin per eventi (campi e filtri definiti sopra), pagine, collezioni/sale, didattica, FAQ, legali e dati pratici, con campi IT/EN/DE e preview bozza.** Parziale: il CRUD eventi testuale IT/EN/DE è disponibile in `/amministrazione`; mancano media/copertina, anteprima bozza e gli altri tipi di contenuto.
- [ ] **Step 5: Verificare creazione, modifica, pubblicazione e ritiro contenuti dall'admin e aggiornamento delle risposte pubbliche senza rebuild.** I servizi PHP e l'interfaccia con API mock sono verificati separatamente; manca il collaudo end-to-end autenticato su DB/HTTP.

### Task 4: Media library e upload controllato

**Files:**
- Create: `backend/src/Media/MediaService.php`, `backend/src/Media/ImageProcessor.php`, `backend/src/Repository/MediaRepository.php`
- Create: `frontend/src/admin/MediaUpload.jsx`, `frontend/src/admin/MediaPicker.jsx`
- Modify: `backend/public/api.php`, `.gitignore`, `backend/database/migrations/`
- Test: `backend/tests/Media/`, `frontend/src/admin/MediaUpload.spec.js`

**Interfaces:**
- `POST /api/v1/admin/media` riceve un file multipart, titolo e alt IT/EN/DE e restituisce id, URL, dimensioni, MIME verificato e testi alternativi.
- `GET /api/v1/admin/media` e `DELETE /api/v1/admin/media/{id}` richiedono admin e CSRF per la cancellazione.
- File pubblici vengono salvati in una directory media configurabile; i file non devono poter essere interpretati come PHP.

- [ ] **Step 1: Testare MIME/estensione discordanti, file oltre limite, nome con traversal, alt vuoto e file immagine corrotto.**
- [ ] **Step 2: Eseguire i test media e verificare i rifiuti.**
- [ ] **Step 3: Implementare upload con MIME reale, allowlist raster, limiti configurati, nome casuale, dimensioni e rimozione metadati se la libreria disponibile lo consente.**
- [ ] **Step 4: Integrare libreria media e picker negli editor; non pubblicare asset senza alt text e stato approvato.**
- [ ] **Step 5: Verificare che file rifiutati non compaiano né su disco pubblico né nel catalogo DB.**

### Task 5: Invio richieste contatto e visita

**Files:**
- Create: `backend/src/Mail/Mailer.php`, `backend/src/Forms/ContactSubmission.php`, `backend/src/Forms/BookingSubmission.php`, `backend/src/Security/SubmissionGuard.php`
- Modify: `backend/public/api.php`, `backend/config/config.example.php`, `frontend/src/pages/Contact.jsx`, `frontend/src/pages/Prenotazioni.jsx`, `frontend/src/i18n/locales/{it,en,de}.json`
- Test: `backend/tests/Forms/`, `frontend/src/pages/Contact.spec.js`, `frontend/src/pages/Prenotazioni.spec.js`

**Interfaces:**
- `POST /api/v1/contact` accetta nome, email, telefono facoltativo, messaggio e consenso informativa.
- `POST /api/v1/visit-requests` accetta tipo visita, nome/email/telefono, data e ora preferite, adulti, minori/studenti, richiesta Tempio e note.
- `POST /api/v1/auth/password-reset` invia un link monouso a scadenza con risposta indistinguibile per indirizzo esistente/inesistente; `POST /api/v1/auth/password-reset/confirm` valida il token e imposta la password. Il token viene invalidato dopo l'uso e non compare nei log.
- Validazione server-side impone limiti, honeypot e rate limit; Turnstile è opzionale e attivabile da config senza bloccare sviluppo locale.
- `Mailer::sendAcknowledgement(...)` e `Mailer::notifyMuseum(...)` restituiscono esito esplicito; i payload non si salvano nel DB per impostazione iniziale e non entrano nei log tecnici.
- Il flusso `Mailer::sendPasswordReset(...)` serve il recupero password definito in questo task; il token viene invalidato dopo l'uso e non è incluso nei log.
- L'interfaccia dichiara che si tratta di richiesta di presa in carico, non conferma della visita.

- [ ] **Step 1: Testare input valido, email malformata, header injection, testo oltre limite, honeypot, rate limit, reset password con token scaduto/riutilizzato; SMTP fallito non deve risultare successo.**
- [ ] **Step 2: Eseguire test form backend e frontend con client email finto, senza inviare messaggi reali.**
- [ ] **Step 3: Implementare validazione, protezioni e invio tramite SMTP configurato; usare una libreria PHP inclusa nel deploy e compatibile col piano.**
- [ ] **Step 4: Collegare i moduli React ad API, stati caricamento/successo/errore e messaggi localizzati; eliminare il falso successo attuale.** Parziale: moduli contatto e visita collegati a endpoint same-origin, stati localizzati e nessun messaggio di conferma visita; backend invia tramite `mail()` configurata, non SMTP e senza rate limit. Build e unit frontend passati il 30/10/2026; PHPUnit 21/21 test e 58 asserzioni passati dopo accesso Docker autorizzato. Consegna email reale non verificata.
- [ ] **Step 5: Verificare invio con SMTP di staging autorizzato prima di configurare produzione.**

### Task 6: Pagine pubbliche, navigazione e contenuti forniti

**Files:**
- Modify: `frontend/src/pages/Home.jsx`, `Home.css`, `Museum.jsx`, `Museum.css`, `Around.jsx`, `Around.css`, `Events.jsx`, `Events.css`, `Gallery.jsx`, `Gallery.css`, `Contact.jsx`, `Contact.css`, `PianificaVisita.jsx`, `Prenotazioni.jsx`
- Modify: `frontend/src/components/Layout/Header.jsx`, `Header.css`, `Footer.jsx`, `Footer.css`, `frontend/src/App.jsx`, `frontend/src/data/content.js`
- Create: `frontend/src/pages/CasaMuseo.jsx`, `CasaMuseo.css`, `frontend/src/pages/events/EventDetailPage.jsx`
- Create: `frontend/src/pages/NotFound.jsx`, `NotFound.css`
- Test: `frontend/src/pages/**/*.spec.js`, `frontend/e2e/navigation.spec.js`, `frontend/e2e/responsive.spec.js`

**Interfaces:**
- Le pagine pubbliche consumano i client di `frontend/src/api/` per contenuti editabili; i testi strutturali restano nei dizionari i18n.
- Gli slug delle sei iniziative sono stabili: `concorso-letterario`, `montefoscolibri`, `e-poesia`, `un-museo-da-paura`, `museo-sotto-un-altra-luce`, `un-giorno-da-presepe`.
- Navigazione: Casa Museo e Museo distinti; Eventi apre il menu delle sei iniziative; Galleria mantiene filtri/lightbox; rimuovere Museo e dintorni come richiesto nei materiali del cliente, mantenendo contenuti territoriali utili solo se approvati e ricollocati.
- `/eventi` mantiene un alias/redirect compatibile documentato; nessun link interno punta a una pagina rimossa.
- Home mostra accessi rapidi a orari/tariffe/visita, collezioni in evidenza, ultimi eventi/news e recensioni con riferimenti solo se forniti e verificati; il footer ospita recapiti e link legali approvati.
- Galleria supporta fotografie e video approvati; anteprima 360 resta etichettata come tale finché non è fornito un panorama interattivo.
- Pianifica visita presenta orari stagionali, tariffe, trasporti, parcheggio, accessibilità e FAQ come dati amministrabili; campi non confermati non vengono inventati.

- [ ] **Step 1: Testare route, menu desktop/mobile, dropdown eventi, alias `/eventi`, 404 e assenza di link a Museo e dintorni.**
- [ ] **Step 2: Eseguire test UI interessati e confermare i fallimenti attesi.**
- [ ] **Step 3: Implementare Home con carousel accessibile, contenuti Home/missione, pagina Museo e Casa Museo separate e sei schede evento basate sui DOCX/dati verificati.**
- [ ] **Step 4: Riordinare navigazione e contatti come da `implementation_plan.md`; eliminare da Contatti la sezione scuole; aggiungere social solo con URL ufficiali disponibili.**
- [ ] **Step 5: Collegare Home, Museo, Casa Museo, Eventi, Pianifica visita, FAQ e Galleria all'API; includere percorso espositivo/reperti, didattica, logistica e media approvati. Importare i dati iniziali tramite `backend/bin/import-content.php`; record non validati sono salvati come bozze.**
- [ ] **Step 6: Correggere brochure etichettata PDF (usare file reale o etichetta corretta) e chiamare il tour una preview finché non esiste media 360 navigabile.**
- [ ] **Step 7: Verificare i flussi con contenuti bozza/pubblicati e link storici; dati editoriali non confermati restano nascosti o esplicitamente provvisori.**

### Task 7: Traduzioni, SEO, consenso e accessibilità

**Files:**
- Modify: `frontend/src/i18n/index.js`, `frontend/src/i18n/locales/{it,en,de}.json`, `frontend/src/components/CookieBanner.jsx`, `CookieBanner.css`, `LegalModal.jsx`, `LegalModal.css`, `frontend/src/App.jsx`
- Create: `backend/src/Seo/Metadata.php`, `backend/src/Seo/Sitemap.php`, `backend/public/sitemap.php`, `backend/public/robots.txt`
- Modify: `backend/public/index.php`, `backend/public/.htaccess`, `frontend/index.html`
- Test: `frontend/src/i18n/i18n.spec.js`, `frontend/e2e/language.spec.js`, `backend/tests/Seo/`

**Interfaces:**
- Metadata per slug e lingua: title, description, canonical, Open Graph e dati JSON-LD solo da contenuto pubblicato/approvato.
- Sitemap include route pubbliche attive ed esclude admin, bozze e alias; route obsolete documentano destinazione.
- Metadata comprende Twitter Cards; schema.org include Museum, Event e BreadcrumbList solo dove i dati sono verificati; redirect storici sono elencati nella mappa URL.
- Consenso memorizza preferenze e blocca servizi non essenziali fino a consenso; nessun analytics o embed non necessario viene attivato per impostazione predefinita.

- [ ] **Step 1: Testare fallback DE→IT (mai EN), meta per route, sitemap senza bozze, consenso essenziale e navigazione completa da tastiera nei menu/dialoghi/form.**
- [ ] **Step 2: Eseguire test mirati e verificare le asserzioni fallite prima della correzione.**
- [ ] **Step 3: Completare stringhe strutturali DE/EN e usare i contenuti CMS tradotti quando disponibili; conservare contenuti non tradotti come bozza o fallback IT.**
- [ ] **Step 4: Implementare metadata, canonical, Open Graph/Twitter Cards, JSON-LD Museum/Event/BreadcrumbList, sitemap, robots e redirect storici; non usare valori legali/orari/tariffe non verificati.**
- [ ] **Step 5: Collegare le preferenze cookie ai servizi effettivi e rimuovere dichiarazioni di conformità non validate.**
- [ ] **Step 6: Eseguire lint, unit, e2e e build; registrare comandi, esiti, browser coperti e problemi rimasti.**

### Task 8: Pacchetto Aruba, installazione e documentazione operativa

**Files:**
- Modify: `scripts/package-aruba.mjs`, `backend/autoload.php`, `backend/public/api.php`
- Create: `docs/deploy-aruba.md`, `docs/guida-amministrazione.md`, `backend/bin/install.php`, `backend/bin/create-admin.php`
- Modify: `.gitignore`, `README.md`, `task.md`, `PROJECT_STATUS.md`, `implementation_plan.md`

**Interfaces:**
- `node scripts/package-aruba.mjs` produce `release/aruba/ftp/` con bundle statico, ingressi PHP protetti e `.htaccess`; non include configurazione locale, dump DB, password o chiavi.
- Setup controlla versione PHP, estensione PDO MySQL, connessione/schema, HTTPS, scrittura media e invio SMTP test; mostra istruzioni senza stampare segreti.
- Procedura rollback spiega backup dei file e database prima del deploy e ripristino del bundle precedente.

- [ ] **Step 1: Testare che il pacchetto includa gli ingressi necessari e che scansione ricorsiva non trovi config locale o chiavi.**
- [ ] **Step 2: Implementare packaging deterministico e script di setup/creazione primo admin con conferma interattiva, eliminabile/disabilitabile dopo l'installazione.**
- [ ] **Step 3: Documentare installazione FTP/FTPS, configurazione PHP/MySQL, SMTP, HTTPS, backup, aggiornamenti, rollback e gestione pannello.**
- [ ] **Step 4: Aggiornare README/task/status con lo stato effettivo; distinguere implementato, parziale, bloccato da accessi e non verificato in produzione.**
- [ ] **Step 5: Verificare localmente il pacchetto e i controlli automatici disponibili. Il collaudo Aruba resta da registrare come non eseguito finché non esiste staging/accesso autorizzato.**

### Task 9: Prestazioni e collaudo visuale/release

**Files:**
- Modify: `scripts/package-aruba.mjs`, `frontend/src/styles/global.css`, CSS pagine/componenti, `docs/deploy-aruba.md`
- Test: `frontend/e2e/responsive.spec.js`, report asset build, checklist manuale di accessibilità e PageSpeed

**Interfaces:**
- Immagini pubblicate usano formati moderni quando supportati, dimensioni responsive, lazy loading fuori dall'hero e alt localizzato.
- Bundle applica cache headers ad asset con hash; HTML/API e contenuti aggiornabili non hanno cache immutabile.
- Il collaudo release registra le misure e i dispositivi effettivamente provati; gli obiettivi dell'analisi sono LCP <2.5s, INP <200ms e CLS <0.1, non risultati presunti.

- [ ] **Step 1: Raccogliere dimensioni/tempi bundle e pesi delle immagini dopo il packaging; identificare le risorse che causano LCP e layout shift.**
- [ ] **Step 2: Ottimizzare formati/dimensioni, priorità hero, lazy loading, font e cache senza rompere la navigazione o aggiungere runtime server.**
- [ ] **Step 3: Verificare responsive desktop/mobile, tab, focus visibile, dialoghi, alt text, contrasto e riduzione animazioni; separare controlli manuali dagli audit specialistici.**
- [ ] **Step 4: Misurare PageSpeed/Web Vitals su staging quando disponibile; riportare i valori reali senza dichiarare target raggiunti se non misurati.**

## Self-Review

- **Copertura requisiti:** le pagine del piano customer (Home, Museo, Casa Museo, sei iniziative, Galleria, contatti, visita, prenotazioni) sono in Task 5–6; i requisiti del documento generale (backend, CMS, mail, territorio ricollocato, foto/video, SEO, lingue, accessibilità, cookie, sitemap, prestazioni, deploy e release) sono in Task 1–9.
- **Decisioni editoriali:** `implementation_plan.md` prevale sulla sitemap storica dell'analisi quando chiede di rimuovere la pagina Museo e dintorni; nessun dato fattuale non approvato diventa contenuto pubblico.
- **Compatibilità:** il sito resta React/Vite; PHP/MySQL è same-origin e non richiede Node sul server; la migrazione del legacy resta esclusa senza sorgenti/export.
- **Limiti:** metadata PHP non equivale a SSR React; staging e credenziali SMTP/FTP servono per verificare installazione e invii reali.
- **Verifica di proporzione:** le attività sono raggruppate per confini reviewabili; ogni API condivisa è definita nella sezione Interfaces del task che la introduce.

