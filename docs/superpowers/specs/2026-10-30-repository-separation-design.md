# Separazione frontend/backend nella repository

**Stato:** approvato dall'utente il 30 ottobre 2026  
**Data:** 30 ottobre 2026

## Intento

Rendere il confine tra frontend React e backend PHP/MySQL evidente nel repository, nei comandi di sviluppo e nei rilasci. Il sito resta una sola applicazione coordinata e viene pubblicato su Aruba Linux Easy via FTP; Docker Compose è uno strumento locale.

## Approcci considerati

1. **Cartelle `frontend/` e `backend/` in una repository (scelta proposta):** mantiene un solo flusso Git, ma separa sorgenti, dipendenze e responsabilità. Scripts di root coordinano sviluppo locale e creazione del pacchetto FTP.
2. **Repository Git separate:** offre isolamento massimo, ma richiede versionare e coordinare separatamente il contratto API e i rilasci. Non è la scelta dell'utente.
3. **Monorepo `apps/*` con tool condivisi:** aggiunge un livello applicazioni adatto a più frontend/backend o librerie condivise; per una SPA React e un backend PHP sarebbe gerarchia senza beneficio sufficiente.

L'utente ha scelto l'approccio 1 il 30 ottobre 2026.

## Struttura obiettivo

```text
frontend/
  src/                 # React, pagine, componenti, traduzioni
  public/              # asset statici inclusi in Vite
  e2e/                 # test browser del frontend
  package.json
  package-lock.json
  vite.config.js
  playwright.config.js
backend/
  public/              # entry point PHP e API
  src/                 # logica PHP
  database/
  config/
  tests/
  composer.json
devops/
  compose.yaml         # sviluppo esclusivamente locale
  docker/php/          # immagini locali PHP/Apache e Composer
scripts/
  package-aruba.mjs    # assembla un artefatto FTP da frontend + backend
docs/                  # analisi, design, piano, deploy e guide
README.md               # indice e comandi dal punto di vista del repository
PROJECT_STATUS.md
```

`release/` e i risultati di compilazione restano artefatti ignorati da Git. Nessun sorgente PHP viene spostato dentro `frontend/`; nessun sorgente React viene spostato dentro `backend/`. Il pacchetto FTP generato può combinare i due output perché Aruba deve servire un unico dominio e API same-origin.

## Comandi e dipendenze

- Le dipendenze npm e i comandi Vite/ESLint/Vitest/Playwright appartengono solo a `frontend/`.
- Composer, PHPUnit, PHP e lo schema MySQL appartengono solo a `backend/`.
- La configurazione Compose e le immagini/container restano sotto `devops/` e vengono richiamati da comandi documentati nella root.
- Nessun runtime Node o Docker è richiesto sul piano Aruba; si carica solo il pacchetto FTP assemblato.
- Il contratto HTTP JSON `/api/v1` è il confine di integrazione tra i moduli.

## Migrazione

Spostare senza riscrivere il contenuto gli attuali `src/`, `public/`, `e2e/`, `package.json`, `package-lock.json`, `vite.config.js`, `playwright.config.js` ed `eslint.config.js` in `frontend/`, aggiornando i riferimenti relativi. Mantenere l'attuale `backend/` come modulo PHP. Spostare `compose.yaml` e `docker/` sotto `devops/`. Aggiornare `.gitignore`, `.dockerignore`, README, guide, pipeline e comandi nel piano. Non toccare i contenuti storici di analisi o i documenti preesistenti non correlati.

La migrazione non deve cancellare o rigenerare artefatti utente. L'attuale `node_modules/` root non è sorgente e non viene spostato; dopo la migrazione le dipendenze frontend saranno installabili da `frontend/package-lock.json`. `backend/vendor/` resta generata e ignorata.

## Pacchetto Aruba

Uno script di root deve accettare gli output compilati dei due moduli, produrre un artefatto isolato per FTP, escludere strumenti Compose, lockfile, test, segreti e directory di sviluppo e controllare che siano presenti l'entry React, gli asset e gli entrypoint PHP. La forma fisica finale del pacchetto e le regole rewrite vanno verificate nel Task deploy; la produzione WordPress live non va modificata.

## Obiettivi e criteri di accettazione

- Dalla root si riconoscono subito frontend, backend, strumenti locali e documentazione.
- I comandi frontend girano usando la directory/dependency tree frontend; i test PHP usano il container locale e la directory backend.
- Spostare i file non altera il comportamento e i test/build restano verdi.
- Il pacchetto FTP è un output riproducibile, separato dai sorgenti, e non contiene Docker o credenziali.
- `PROJECT_STATUS.md` e il piano riportano la nuova organizzazione e i risultati effettivamente verificati.

## Non obiettivi

- Separare i moduli in repository Git diverse o introdurre un workspace multipackage.
- Riscrivere React, cambiare API o ridisegnare le feature già pianificate.
- Distribuire sull'hosting o modificare il WordPress live.

## Decisioni lasciate all'implementazione

Il builder può scegliere i dettagli di script root e path di build purché conservino dipendenze distinte, testabili in locale, e producano un artefatto FTP isolato. Prima del deploy reale va verificato sullo staging Aruba il mapping del document root e del PHP.
