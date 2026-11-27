# Admin usability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** completare usabilità, organizzazione ed elenchi amministrativi richiesti il 26 novembre.

**Architecture:** conservare React e le API; navigazione amministrativa centralizzata con URL per area/operazione/record, protezione bozze condivisa e componenti per griglie e dialog.

**Tech Stack:** React 19, i18next, CSS, Playwright/Vitest, PHP esistente.

**Spec:** `docs/superpowers/specs/2026-11-26-admin-usability-design.md`.

## Global Constraints

- Nessuna nuova dipendenza; IT/EN/DE; nessun deploy o modifica ai contenuti esistenti.
- Preservare CSRF, sessione, alias, traduzioni parziali, ordine media e retry.
- Aggiornare `PROJECT_STATUS.md` con risultati effettivi.

## Review Focus

- Reload su dettaglio/editor e URL inesistente: niente modulo vuoto che sovrascrive record.
- Abbandono negato con cronologia: mantenere URL e bozza coerenti.
- Lingue opzionali e SEO: non perdere dati nelle sezioni chiuse.
- Dialog: Escape, focus, contenimento e viewport mobile.
- Salvataggio parziale evento/galleria: riprovare senza duplicare l'evento.

### Task 1: navigazione e componenti comuni

**Files:** `frontend/src/admin/{AdminApp,AdminNavigation,AdminDataTable,ImagePreviewDialog,FormSections}.jsx`, `admin.css`, dizionari IT/EN/DE, `frontend/e2e/admin-usability.spec.js`.

- [x] Aggiungere scenari browser per elenchi separati dagli editor, URL, dialog e raccolte; eseguirli prima delle modifiche.
- [x] Centralizzare navigazione `useAdminNavigation()` con `route` e `navigate(patch, options)`; preservare lingua e avviso abbandono.
- [x] Implementare griglia semantica, dialog nativo e gruppi editoriali coerenti.

### Task 2: eventi, pagine e altri contenuti

**Files:** `EventsAdmin.jsx`, `EditorialAdmin.jsx`, `PageCatalogAdmin.jsx`, test e2e admin/catalog/editorial.

- [x] Separare lista, dettaglio, nuovo e modifica con URL stabili; gestire caricamento, errore e record assente.
- [x] Raggruppare opzioni avanzate, traduzioni e SEO; guida obbligatorietà senza cambiare validazione/payload.
- [x] Verificare creazione/modifica, alias e traduzioni parziali, errore e retry galleria.

### Task 3: immagini, raccolte e impostazioni

**Files:** `MediaAdmin.jsx`, `MediaCollectionAdmin.jsx`, `SiteSettingsAdmin.jsx`, `MediaPicker.jsx`, nuovi wrapper e test e2e.

- [x] Separare archivio immagini, upload, scheda e modifica approvazione; anteprima in dialog.
- [x] Spostare raccolte/sfondi in area dedicata, consultazione e modifica di uno slot alla volta.
- [x] Distinguere consultazione e modifica impostazioni; mantenere errori per campo.

### Task 4: regressioni e consegna

- [x] Aggiornare test preesistenti ai nuovi flussi mantenendo controlli su dati/CSRF/errori.
- [x] Eseguire lint, unit, build, Playwright e packaging; revisione complessiva e correzioni.
- [x] Aggiornare guida locale e stato con copertura reale e lacune residue.

## Esito del 26 novembre 2026

Implementazione conclusa nel checkout corrente senza commit o pubblicazioni. Revisione indipendente eseguita; rilievi importanti corretti. Test: unit 17/17, lint/build passati, packaging 4/4, browser UI compilata 102/102 su Chrome desktop/mobile con API simulate; dialog in sviluppo 2/2. Nessun nuovo collaudo PHP/MySQL o Firefox. Dettagli in PROJECT_STATUS.md.

Decisioni attuative: data router/useBlocker per proteggere anche l’uscita verso il pubblico; fixture su asset compilati perché il runner HTTP ordinario resta senza esito; modifica immagini limitata alle capacità API preesistenti. Nessuna lacuna minore rinviata. Nessun commit delle modifiche preesistenti.
