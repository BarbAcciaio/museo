# Completamento feature Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Completare eventi ricercabili, migrazione media e contenuti, rifiniture e collaudo locale.
**Architecture:** Estensione del CMS PHP/MySQL e React esistente; manifest verificato, importazione CLI ripetibile, API e routing server coerenti.
**Tech Stack:** PHP 8.5, MySQL, React 19, Vite, PHPUnit, Vitest, Playwright.
**Spec:** docs/superpowers/specs/2026-11-24-completamento-feature-design.md

## Global Constraints

- Recupero password, SMTP/invio email reale e pipeline CI rinviati.
- Nessun cutover live o variazione PHP del sito esistente.
- Repertorio completo di 34 URL: 27 Museo, 7 Casa Museo.
- Conservare record amministrati, URL, media e configurazione; nessuna copertina evento arbitraria.
- Aggiornare PROJECT_STATUS.md con prove effettive e lacune.

## Review Focus

- Migrazione ripetuta dopo modifiche/ritiro: non ripristinare né duplicare i dati.
- Conflitto evento/pagina CMS e raccolte custom: conservare i dati e segnalare.
- URL remoto non inventariato, redirect o file non valido: rifiuto esplicito senza importazione fittizia.
- DB/API indisponibili e cambio lingua fuori ordine: errore distinto da inesistenza o catalogo vuoto.
- Revoca immagini e categoria nuova: nessun fallback arbitrario o blocco sulle sei voci storiche.

### Task 1: Correzione fonti e manifest
**Files:** frontend/src/data/customerContent{,.en,.de}.js, customerPhotos.js; scripts/build-customer-manifest.mjs; backend/data/customer-manifest.json; test sorgente.
**Interfaces:** manifest {photos, events, pages, collections, backgrounds}; foto {url, category, alt_it, alt_en, alt_de}; eventi con payload ContentService.
- [x] Scrivere ed eseguire test fallenti: blocchi separati, concorso vuoto, 34 URL unici/27+7, manifest senza copertine evento.
- [x] Correggere dati IT/EN/DE, aggiungere hyperlink omessi, generare manifest da fonti corrette.
- [x] Eseguire unit frontend; verificare manifest e provenienza.

### Task 2: Importazione ripetibile e slot media
**Files:** backend/database/migrations/006_media_source.sql; backend/src/Content/CustomerMigration.php; backend/src/Media/SourceDownloader.php; backend/bin/migrate-customer-content.php; backend/src/Media/MediaAssignments.php; frontend/src/admin/MediaAdmin.jsx; componenti sfondi e storie.
**Interfaces:** CustomerMigration(PDO, directory)::run(manifest, apply, downloader): array; SourceDownloader::download(url, allowed): string; slot raccolte estesi per sfondi e storie, stessi endpoint esistenti.
- [x] Test fallenti per ripetizione, contenuti modificati, conflitti, custom vuota, file fallito/non autorizzato e usi media.
- [x] Implementare migrazione e provenienza univoca, download con limiti/redirect controllati, dry-run e apply.
- [x] Implementare slot gestibili e integrare sfondi/storie senza URL statici CSS nelle pagine montate.
- [x] Eseguire PHPUnit mirati, dry-run e importazione reale locale; secondo passaggio senza duplicati.

### Task 3: Eventi dinamici completi
**Files:** ContentRepository, API, PageCatalog, Sitemap, site.php; Events.jsx, EventDetail.jsx, EventsAdmin.jsx, App.jsx, Header/Footer, dizionari e test.
**Interfaces:** ContentRepository::publicEvent(slug, locale): ?array; contentApi.publicEvent(slug, locale); Sitemap::render(base, eventSlugs=[]); filtro frontend foldSearch/filterEvents.
- [x] Test fallenti: slug nuovo, bozze/programmazione escluse, categorie libere, ricerca accenti e URL, 200/404/503/metadata/sitemap.
- [x] Integrare lookup pubblico per slug e routing server, rimuovere elenco fisso da navigazione/catalogo/editor.
- [x] Collegare elenco/ricerca e dettagli API; preservare lingua e stati di errore.
- [x] Eseguire unit/backend e Playwright mirati.

### Task 4: Rifiniture e collaudo
**Files:** Contact/Gallery, PhotoLightbox, EditorialSection, e2e, docs audit/deploy/guida, PROJECT_STATUS.md.
**Interfaces:** altLocale propagato a lang; un solo avviso errore testo/raccolta/impostazioni.
- [x] Riprodurre errori CMS solo testo e lingua immagini in test browser; applicare correzioni e verificare.
- [x] Eseguire PHPUnit, unit, lint, build, packaging e Playwright completo.
- [x] Generare release versionata e collaudare Apache/API/browser reali con pulizia soli dati prova.
- [x] Audit tecnico accessibilità/SEO, lista editoriale e guida migrazione/staging; revisione indipendente finale.
- [x] Aggiornare stato e lacune residue con evidenze; nessun deploy Aruba senza destinazione/accessi.

## Esito dell’esecuzione

Completati i quattro task software e il collaudo locale. Le prove e le lacune
esterne sono registrate in PROJECT_STATUS.md e docs/audit-tecnico-2026-11-24.md.
La migrazione 007 aggiunta nella revisione conserva l’identità anche dopo rinomina.
Sfondi404, approvazioni editoriali e staging reale restano dipendenze esterne,
non vengono marcati come eseguiti. Nessun merge/push/deploy o commit cumulativo
delle modifiche preesistenti è stato effettuato.
