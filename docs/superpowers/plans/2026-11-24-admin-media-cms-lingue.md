# Amministrazione, immagini, CMS e lingue — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans for native execution or superpowers:subagent-driven-development when explicitly selected. Implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Completare i punti 3, 4, 5 e 6 con gestione autonoma del sito nelle tre lingue.

**Architecture:** Estendere React/PHP/MySQL esistenti. Riutilizzare `content_items`, `content_media` e `site_settings` senza migrare o cancellare i dati esistenti. API editoriali per sezioni, servizio dedicato per assegnazioni ordinate e impostazioni validate, presentazione pubblica con fallback espliciti.

**Tech Stack:** React 19, React Router 7, i18next, Vite, PHP 8.5 locale, PDO/MySQL 8.4, PHPUnit, Vitest, Playwright. Nessuna nuova dipendenza prevista.

**Spec:** `docs/superpowers/specs/2026-11-24-admin-media-cms-lingue-design.md`, approvata dall'utente il 24 novembre 2026.

## Global Constraints

- Si realizzano i punti 3, 4, 5 e 6 richiesti dall'utente. Recupero password, SMTP e pipeline CI rimangono rinviati. Nessun deploy è incluso.
- Migrazioni additive e idempotenti, nessuna cancellazione di media o contenuti esistenti.
- Rendering dei testi come testo, non HTML arbitrario.
- Le 29 foto remote sono un fallback distinto dai media caricati: non vengono scaricate, importate o dichiarate approvate automaticamente.
- Bozze e archiviati non compaiono nel pubblico; la categoria della foto non determina la pubblicazione.
- Non si riattivano prenotazioni, pianifica visita, video o tour.
- Leggere e aggiornare `PROJECT_STATUS.md` nella stessa attività, indicando esclusivamente verifiche eseguite. Preservare il checkout con modifiche preesistenti; niente staging o commit indiscriminati.

## Review Focus

1. Raccolta configurata vuota o con tutte le immagini ritirate: non devono ricomparire foto di fallback (Task 1 e 5).
2. Errore a metà salvataggio e assegnazioni concorrenti: nessuna raccolta parziale, perdita di utilizzi o cancellazione di file ancora referenziati (Task 1).
3. Cambio lingua/pagina durante una richiesta lenta: nessun testo della lingua o iniziativa precedente, con fallback semanticamente corretto per campo (Task 2 e 5).
4. Contenuti già creati con slug storici: niente duplicazione tra sezione statica, sostitutiva e aggiuntiva (Task 2 e 5).
5. Link impostazioni e input API malformati: rifiuto dei payload invalidi senza mutazioni e protezione auth/CSRF per ogni nuova scrittura (Task 1 e 6).

## File e interfacce condivise

- `backend/src/Media/MediaAssignments.php`: raccolte globali e gallerie evento; usa `content_media.usage_type='gallery'` e righe tecniche `content_items.type='media_collection'`, slug `home-carousel` e `public-gallery`.
- `backend/src/Content/SiteSettings.php`: validazione e persistenza di configurazioni in `site_settings`; chiavi riservate `media.home-carousel`, `media.public-gallery`, `site.contact.draft`, `site.contact.published`. Nessun dato iniziale viene scritto durante GET.
- `backend/src/Content/PageCatalog.php`: mappa autorevole pagina/sezione/slug/alias per frontend e metadata. Esposta con `GET /api/v1/admin/page-catalog`.
- `frontend/src/api/client.js`: aggiungere `assignmentsApi`, `settingsApi` e `editorialApi.catalog()` preservando l'envelope `{data,error}`.
- `frontend/src/hooks/usePublishedContent.js`: caricamento del contenuto corrente per slug/lingua con cancellazione logica delle risposte obsolete, stato distinto per loading/missing/error.
- `frontend/src/context/SiteSettingsContext.jsx`: dati condivisi da Header, Footer e Contatti, senza fetch duplicati.
- `frontend/src/admin/{PageCatalogAdmin,SiteSettingsAdmin,MediaPicker,MediaCollectionAdmin}.jsx`, `useUnsavedChanges.js`: moduli focalizzati, controlli esistenti riutilizzati dove utile.
- `frontend/src/data/customerContent.en.js`, `customerContent.de.js`: traduzioni complete dei paragrafi esistenti; italiano originale conservato. Risorse di UI in `frontend/src/i18n/locales/{it,en,de}.json`.

## Task 1 — Assegnazioni immagini e impostazioni persistenti (MED-01/02/03, CMS-03)

**Files:** creare `backend/src/Media/MediaAssignments.php`, `backend/src/Content/SiteSettings.php`, `backend/tests/Media/MediaAssignmentsTest.php`, `backend/tests/Content/SiteSettingsTest.php`; modificare `backend/src/Media/MediaService.php`, `backend/public/api.php`.

**Interfaces:**
- `MediaAssignments(PDO $db)` espone `collection(string $slot, string $locale='it', bool $admin=false): array`, `saveCollection(string $slot, array $input): array`, `eventGallery(int $id, string $locale='it', bool $admin=false): ?array`, `saveEventGallery(int $id, array $input): ?array`, `usages(int $mediaId): array`.
- Raccolta: `{mode:'fallback'|'custom', mediaIds:int[], items:PublicMedia[]}`; GET pubblico omette `mediaIds`. Modalità mai configurata = `fallback`; `custom` con `[]` è vuoto intenzionale. `PublicMedia` contiene `id,url,title,category,width,height,alt,altLocale`.
- `SiteSettings(PDO $db)` espone `adminContact(): array`, `saveContact(array $input): array`, `publicContact(string $locale): ?array`. Input `{status:'draft'|'published'|'archived', phone,email,facebook,instagram,translations:{it,en?,de?}}`; ogni traduzione contiene `address,city,summerHours,winterHours,openingNote,lastEntryNote,weekdayNote` (stringhe).
- `GET/PUT /api/v1/admin/media-collections/{home-carousel|public-gallery}`; `GET /api/v1/media-collections/{slot}?locale=it`; `GET/PUT /api/v1/admin/events/{id}/gallery`; `GET /api/v1/events/{id}/gallery?locale=it` solo se evento pubblicabile; `GET/PUT /api/v1/admin/site-settings`; `GET /api/v1/site-settings?locale=it`.
- `GET /admin/media` aggiunge `usages:[{type,slug,role,contentId}]`. Gli endpoint nuovi restituiscono 422 per input non valido, 404 per slot/evento assente, 401/403 per accessi non autorizzati. I GET non creano righe.

- [x] Scrivere `testSameMediaCanBeUsedInTwoCollectionsAndEvent`, `testEmptyCustomCollectionDoesNotFallback`, `testInvalidAssignmentRollsBack`, `testWithdrawnMediaIsHiddenButStillReferenced`, `testDeleteRejectsGalleryUsage`, `testMissingDraftAndArchivedEventGalleryIsNotPublic`: verificare rispettivamente indipendenza delle rimozioni, ordine e stato persistenti, immutabilità su errore, visibilità e blocco cancellazione.
- [x] Scrivere test settings per draft separato da pubblicato, archiviazione, fallback per campo e `javascript:`/email invalida/telefono invalido/tipi inattesi; snapshot pubblicato precedente invariato su errore e durante modifica bozza.
- [x] Eseguire `docker compose -f devops/compose.yaml run --rm test test --filter 'MediaAssignmentsTest|SiteSettingsTest'`; verificare che fallisca per le classi mancanti.
- [x] Implementare classi e route sopra: validare slot, mode, lista di interi positivi senza duplicati, massimo 100 immagini e appartenenza evento; transazione e lock coerenti sugli owner e media. Salvare riferimenti e modalità nella stessa transazione. `mode=fallback` rimuove le assegnazioni della sola raccolta.
- [x] Implementare salvataggio contact con limiti 255 caratteri per recapiti e orari, 2000 per note; telefono normalizzabile in `+` e cifre, email valida, social solo HTTPS e host Facebook/Instagram previsti; stringhe IT obbligatorie, EN/DE opzionali con fallback per campo. Usare le chiavi `site_settings` definite sopra per tenere bozza e snapshot pubblico distinti. Archiviazione rimuove lo snapshot pubblico, senza cancellare la bozza.
- [x] Estendere cancellazione e lista media: bloccare qualsiasi riferimento in `content_media` oltre alle copertine; restituire utilizzi senza query per singola immagine. Le letture pubbliche filtrano sempre approvazione e alt valido. Aggiungere test di contesa con due connessioni per salvataggio/cancellazione, senza blocchi indefiniti.
- [x] Rieseguire test mirati e suite PHPUnit completa: zero errori, dati temporanei rimossi per ID creati dai test.

## Task 2 — Catalogo pagine, risoluzione dei contenuti e lingua per campo (CMS-01/02, I18N-02)

**Files:** creare `backend/src/Content/PageCatalog.php`, `backend/tests/Content/PageCatalogTest.php`, `frontend/src/hooks/usePublishedContent.js`; modificare `EditorialContent.php`, `ContentRepository.php`, `backend/public/api.php`, `backend/public/site.php`, `backend/tests/Seo/SeoTest.php`, `frontend/src/api/client.js`.

**Interfaces:** `PageCatalog::entries(): array` restituisce `{id,path,slug,aliases,labelKey}`; `PageCatalog(PDO $db)::publicSection(string $id,string $locale): ?array` risolve pubblicato canonico poi alias, senza creare dati. Esportare `GET /api/v1/page-sections/{id}?locale=it` e catalogo admin. I payload editoriali pubblici aggiungono `fieldLocales:{title,excerpt,body,seoTitle,seoDescription}`, `coverAltLocale`.

- [x] Definire catalogo: `home-hero` (alias `home`), `home-introduzione`, `museo-storia` (alias `museo`), `casa-museo`, `galleria`, `contatti`, e `iniziativa-{slug}` per le sei iniziative. Alias iniziative: nessuno (nessuna pagina editoriale con slash può essere creata dal validatore attuale). Ogni entry usa una chiave i18n e indica la sua rotta pubblica.
- [x] Scrivere test: pubblicato canonico precede alias; canonico bozza non nasconde alias pubblicato; nessun record viene creato dalle letture; EN con titolo inglese e corpo mancante restituisce `fieldLocales.body='it'`; metadata della rotta iniziativa derivano dalla presentazione generale, non da un'edizione.
- [x] Eseguire PHPUnit mirato e constatare il fallimento prima di implementare catalogo/contratti.
- [x] Implementare catalogo e risoluzione, localizzazione per campo e alt, client API. Il hook restituisce `{key, item, state}` e rende `item=null` sin dal render se la chiave slug/lingua non coincide con il risultato salvato; solo 404 significa contenuto assente, altri errori rimangono distinguibili.
- [x] Collegare `site.php` al catalogo con precedenza `seoTitle/seoDescription` pubblicati, quindi titolo/estratto e fallback della rotta tradotto. Mantenere 404, canonical, noindex admin e rendering fallback anche a database indisponibile.
- [x] Eseguire PHPUnit catalogo/editoriale/SEO; aggiungere test browser delle risposte fuori ordine nel Task 5.

## Task 3 — Aree amministrative e selettori (ADM-01/02, MED-02)

**Files:** modificare `frontend/src/admin/{AdminApp,EventsAdmin,EditorialAdmin,MediaAdmin}.jsx`, `admin.css`, `api/client.js`; creare `useUnsavedChanges.js`, `MediaPicker.jsx`, `MediaCollectionAdmin.jsx`; modificare `frontend/e2e/{admin,editorial}.spec.js`; creare `frontend/e2e/admin-navigation.spec.js`.

**Interfaces:** area in query `?area=events|pages|media|settings`, default `events`. `MediaPicker({items,value,onChange,multiple=false,disabled=false})` usa ID singolo/null o lista ordinata; mostra solo immagini approvate, alt e filtri. `useUnsavedChanges(dirty)` registra beforeunload; un guard condiviso conferma cambio area, cambio contenuto e logout.

- [x] Scrivere browser test: una sola area montata, reload conserva area, query invalida torna a events; rifiutare conferma lascia editor e URL invariati; accettarla cambia area; errore API mantiene i campi e non mostra conferma di successo. Aggiornare i vecchi test per navigare esplicitamente tra aree.
- [x] Eseguire `npm --prefix frontend run test:e2e -- e2e/admin-navigation.spec.js --project=chromium --workers=1 --reporter=line`; verificare fallimenti attesi.
- [x] Implementare navigazione, guard con stato dirty effettivo rispetto al dato caricato/salvato, errori/caricamenti/stati vuoti e stili scoped admin; non usare il solo fatto che un form sia aperto come dirty.
- [x] Implementare selettore con ricerca, filtro categoria, miniature, aggiungi/rimuovi e sposta su/giù accessibili. Integrare copertine negli editor, raccolte globali nell'area Immagini e galleria nel form evento. Per evento nuovo salvare prima evento, poi galleria: se il secondo salvataggio fallisce mantenere l'evento con ID e l'editor aperto, mostrare errore e permettere retry senza duplicazione.
- [x] Mostrare utilizzi nella libreria e istruzioni distinte per approvazione/assegnazione/categoria. Confermare eliminazione e ritiro; indicare le destinazioni coinvolte nel ritiro.
- [x] Verificare test browser mirati, unit, lint e build. Verificare tab/focus e assenza di overflow a 390px.

## Task 4 — Editor pagine e impostazioni (CMS-01/02/03)

**Files:** creare `frontend/src/admin/{PageCatalogAdmin,SiteSettingsAdmin}.jsx`, `frontend/src/context/SiteSettingsContext.jsx`; modificare `EditorialAdmin.jsx`, `AdminApp.jsx`, `api/client.js`; creare `frontend/e2e/page-catalog.spec.js`.

**Interfaces:** catalogo dal Task 2. `PageCatalogAdmin` apre l'editor di una sezione fissa con slug non modificabile; mantiene accesso a contenuti generici e legali. Se esiste solo alias si aggiorna quel record senza rinominarlo automaticamente. `SiteSettingsProvider` espone `{settings,fieldLocales,state}` e ricarica al cambio lingua.

- [x] Scrivere test browser: selezione sezione senza digitare slug, pubblicazione introduzione iniziativa senza eventi, modifica alias senza duplicazione, copertina rimossa mantenuta null, impostazioni bozza senza alterare il pubblico, errori 422 associati ai campi.
- [x] Eseguire test mirati e confermare il fallimento prima di introdurre i nuovi editor.
- [x] Implementare editor catalogo con stato iniziale dai record esistenti, template vuoto per mancanti, campi e media picker, avvisi traduzioni mancanti. Lasciare la gestione dei contenuti generici esistenti accessibile con etichetta distinta.
- [x] Implementare form contatti strutturato nelle tre lingue con stato e validazione, senza textarea JSON. Integrare provider nel layout pubblico, con stessa politica antirisposte obsolete del Task 2.
- [x] Verificare test mirati e lint/build. Aggiornare subito gli esiti e gli eventuali limiti in `PROJECT_STATUS.md`.

## Task 5 — Rendering pubblico, raccolte e traduzioni (MED-03, CMS-01/02/03, I18N-01/02)

**Files:** modificare `frontend/src/pages/{Home,Museum,CasaMuseo,Gallery,Contact,EventDetail,NotFound}.jsx`, `components/{EditorialSection,LegalModal,CookieBanner}.jsx`, `components/Layout/{Layout,Header,Footer}.jsx`, `i18n/index.js`, `i18n/locales/{it,en,de}.json`; creare `components/PublishedSection.jsx`, `hooks/useMediaCollection.js`, traduzioni customerContent EN/DE e helper `data/localizedCustomerContent.js`; aggiornare `data/customerPhotos.js`, test i18n ed e2e.

**Interfaces:** `PublishedSection({sectionId,fallback,children})` usa Task 2 e passa il risultato pubblicato al renderer; fallback solo quando non è disponibile un contenuto pubblicato. `useMediaCollection(slot,locale)` restituisce `{mode,items,state}` e mantiene l'ultima selezione riuscita della stessa chiave su errore temporaneo, segnalandolo. In assenza di qualunque lettura riuscita usa fallback storico; un custom vuoto noto resta vuoto. Le foto remote hanno ID stabili e alt tradotti.

- [x] Scrivere test: testo CMS appare una sola volta al posto del fallback, copertina nulla non ripristina foto storica; iniziativa senza edizioni; stessa immagine in carousel e galleria poi rimossa solo dal primo; raccolta custom vuota e immagini ritirate; carosello zero/una/più immagini; filtri e lightbox; contatti aggiornati coerenti in header/footer/pagina.
- [x] Scrivere test con risposte ritardate: passaggio IT→DE e iniziativa A→B non mostra i dati precedenti; rifiutare una richiesta vecchia non sovrascrive la nuova. Controllare `lang='it'` sul corpo fallback quando il titolo è DE. Testare errore temporaneo dopo custom vuoto senza ripristino foto storiche.
- [x] Eseguire e2e mirati Chromium e constatare i fallimenti previsti.
- [x] Integrare sezioni al loro posto, rimuovere l'append automatico dal Layout per gli slug del catalogo. Mantenere sezioni aggiuntive esistenti non sostituite (ad esempio sale), evitando duplicati con alias.
- [x] Collegare raccolte e gallerie evento con lightbox, reset/limite indice al cambio filtro/raccolta e timer carousel ripulito al cambio lunghezza; su errore eventi mostrare avviso distinto da lista vuota.
- [x] Collegare contatti condivisi e orari, usando `fieldLocales` per testi di fallback. Validazione esclusivamente sul server per la fonte di verità; link mailto/tel costruiti solo da dati validi.
- [x] Tradurre tutti i testi cliente esistenti in EN/DE senza inventare i materiali mancanti; preservare trascrizione italiana. Centralizzare titoli iniziative e alt foto; tradurre stringhe attive di UI e accessibilità, incluse lightbox e nuovi editor. Rimuovere il claim di conformità WCAG non verificata dal dizionario attivo.
- [x] Allineare URL, `html.lang`, localStorage e navigazione/back-forward; mantenere la query lingua nei link interni e separarla da `area`. Verificare riavvio browser sulla rotta richiesta e nessun vecchio fallback EN/DE non pertinente ai materiali cliente.
- [x] Eseguire unit, lint, build ed e2e dei tre progetti. La parità delle chiavi non sostituisce le verifiche del contenuto visibile e dei fallback.

## Task 6 — Collaudo integrato, documentazione e revisione finale

**Files:** aggiornare `docs/{guida-amministrazione,sviluppo-locale-e-test}.md`, questo piano e `PROJECT_STATUS.md`; aggiungere `scripts/check-admin-content.mjs` per collaudo HTTP ripetibile con cookie jar in memoria, senza credenziali o output sensibili nei report.

- [x] Eseguire config Compose e migrazioni idempotenti, poi PHPUnit completo, unit frontend, lint/build, packaging Node e Playwright Chromium/Firefox/Mobile Chrome. Usare librerie browser locali descritte nel report se necessarie. Annotare conteggi effettivi e fallimenti, senza riutilizzare esiti storici.
- [x] Eseguire collaudo HTTP reale: login, CSRF negato sulle nuove route, accesso anonimo negato, upload/approvazione, assegnazioni a due raccolte e galleria evento, riordino, rimozione indipendente, blocco delete, ritiro, vuoto intenzionale, pubblicazione introduzione e fallback lingue. Salvare e ripristinare esattamente la configurazione preesistente delle raccolte dopo il collaudo; eliminare solo record/file di prova identificati, mantenendo un registro degli ID creati.
- [x] Confrontare snapshot prima/dopo il collaudo per dati persistenti estranei ai test. Verificare HTTP file privati negati e rotte escluse ancora 404; generare un nuovo pacchetto solo in directory release nuova, senza upload.
- [x] Aggiornare guida con aree, catalogo, differenza iniziativa/edizioni, stato approvazione media, destinazioni, ordine, vuoto/fallback e traduzioni; correggere le sole indicazioni storiche incompatibili con questo intervento.
- [x] Richiedere revisione finale indipendente secondo skill di esecuzione scelta; risolvere difetti verificati e ripetere solo controlli influenzati dalle correzioni.
- [x] Aggiornare stato di ogni storia, verifiche effettive e lacune. Non dichiarare audit accessibilità/SEO completo, approvazioni editoriali o staging come eseguiti.

## Autorevisione del piano

Copertura: ADM-01/02 → Task 3; MED-01/02/03 → Task 1, 3 e 5; CMS-01/02/03 → Task 1, 2, 4 e 5; I18N-01/02 → Task 2, 4 e 5; integrazione e consegna → Task 6. I cinque rischi di Review Focus hanno test assegnati. Le interfacce sono definite sopra e condivise dai task dipendenti. I task restano nello stesso piano perché catalogo, assegnazioni e rendering pubblico dipendono dagli stessi contratti.

Stato: esecuzione Native approvata e conclusa il 24 novembre 2026. Verifiche finali: backend 54/54 (176 asserzioni), unit 15/15, e2e 111/111, packaging 4/4, lint/build e collaudo HTTP/browser del compilato passati. Nessun deploy. Due minor sono tracciati nel report operativo; contenuti/approvazioni, audit completo e staging restano distinti dal lavoro software.

Ruling finale: nel fix pass la rimozione delle traduzioni opzionali è stata corretta: il titolo vuoto non elimina un corpo tradotto, la rimozione richiede tutti i campi vuoti. Le gallerie evento sono salvate solo quando cambiano. Le verifiche pubblicazione/corpi/media usano uno snapshot coerente e le copertine vengono validate sotto lock nella transazione.

Il checkout conteneva la base applicativa non committata prima dell’intervento: nessun commit complessivo è stato creato. Baseline e registro Native restano nella directory ignorata del piano per non perdere il confine delle modifiche. Le caselle indicano i passaggi eseguiti; i criteri minori rinviati sono esplicitati in `PROJECT_STATUS.md`.
