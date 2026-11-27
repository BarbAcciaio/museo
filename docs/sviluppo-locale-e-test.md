# Avvio locale e verifiche manuali

Questa guida avvia il frontend Vite e l'API PHP/MySQL in Docker per provare il sito integrato sul computer locale. Docker e i dati del database sono esclusivamente di sviluppo; non usare credenziali o dati personali di produzione.

## Prerequisiti

- Node.js e npm compatibili con le versioni del progetto.
- Docker Desktop avviato e accessibile all'utente corrente, con Compose disponibile.
- Browser supportato da Playwright; i browser Playwright vanno installati una volta se non sono già presenti.
- Terminale PowerShell aperto nella radice del repository `D:\Projects\museo`.

## Avvio dell'API e del database

Installare le dipendenze frontend (la prima volta o dopo modifiche al lockfile):

```powershell
npm ci --prefix frontend
```

Costruire e avviare PHP/Apache e MySQL:

```powershell
docker compose -f devops/compose.yaml up -d --build
docker compose -f devops/compose.yaml ps
```

Attendere che `db` risulti `healthy` e `php` sia avviato. Il servizio PHP applica automaticamente le migrazioni e prepara l'account amministratore locale.

Verificare che API e connessione al database rispondano:

```powershell
Invoke-RestMethod http://localhost:8080/api/v1/health
```

La risposta attesa contiene `data.status: ok`. Il database usa il volume Docker `museo_mysql-data` e conserva i dati tra gli avvii. Non usare `docker compose down -v` se si vogliono conservare i dati locali.

## Avvio del frontend integrato

In un secondo terminale, sempre dalla radice del repository:

```powershell
npm --prefix frontend run dev
```

Aprire <http://localhost:5173>. Vite inoltra `/api/*` al backend locale su `http://127.0.0.1:8080`, mantenendo le richieste same-origin per cookie di sessione e CSRF. Se il backend è fermo, le pagine statiche possono aprirsi ma i contenuti API e l'amministrazione non funzionano.

## Accesso amministratore locale

Compose applica le migrazioni e crea/aggiorna un account amministratore esclusivamente nel runtime locale quando il servizio PHP parte. Accedere da <http://localhost:5173/amministrazione> con:

- Email: `admin@museo.local`
- Password: `Montefoscoli-Locale-2026!`

Queste credenziali sono solo per lo sviluppo locale e non vanno usate su un server pubblico. Lo script di seed è incluso fra gli script privati del pacchetto, ma rifiuta l’esecuzione fuori dalla CLI e senza `APP_ENV=local`; non configurare il seed o le credenziali locali su Aruba. L'account locale consente di provare login, logout, gestione eventi/contenuti e approvazione media.

## Test automatici

Eseguire dalla radice del repository:

```powershell
npm --prefix frontend run lint
npm --prefix frontend run test:unit
npm --prefix frontend run build
npm --prefix frontend run test:e2e
docker compose -f devops/compose.yaml run --rm test test
```

I test e2e avviano Vite sulla porta 5173 tramite Playwright e usano risposte API simulate per i flussi coperti. Per installare i browser Playwright mancanti:

```powershell
Push-Location frontend
npx playwright install
Pop-Location
```

Per eseguire i test e2e in un solo browser, ad esempio Chromium:

```powershell
npm --prefix frontend run test:e2e -- --project=chromium
```

## Verifiche manuali consigliate

Con entrambi i servizi attivi, controllare:

1. La home e le sole pagine pubbliche descritte in `customer-analysis`: Museo, Casa Museo, Galleria, Contatti e le sei pagine collegate dal menu a tendina Eventi. `/eventi` porta alla Galleria; rotte non descritte come `/prenotazioni` e `/pianifica-visita` non devono mostrare pagine.
2. Menu desktop e mobile, navigazione da tastiera, selettore IT/EN/DE e preferenza lingua dopo un ricaricamento.
3. Galleria, filtri, apertura/chiusura lightbox e contenuti media disponibili.
4. Menu Eventi e le pagine Concorso letterario, Montefoscolibrì, …e Poesia, Un museo da paura, Un museo sotto un'altra luce e Un giorno da presepe.
5. Accesso a `/amministrazione` con l'account locale riportato sopra, sessione, logout, CRUD eventi, contenuti editoriali e caricamento/approvazione media. Creare edizioni di prova in due date diverse con categoria uguale allo slug dell'iniziativa, pubblicarle e verificare che la pagina mostri la più recente per prima; verificare le copertine in una seconda scheda.
6. Contatti: verificare orari, email e collegamenti social. Gli orari provengono dall'immagine di riferimento inclusa nel foglio del cliente e vanno confermati prima della pubblicazione.
7. Verificare la console del browser e le richieste di rete per errori JavaScript/API; controllare il health endpoint se il sito non riceve i dati.

I contenuti e le immagini di produzione non sono inclusi automaticamente. Non considerare un invio modulo, una consegna email o una verifica di accessibilità/SEO superati senza un controllo specifico.

## Arresto

Arrestare i container senza cancellare il volume del database:

```powershell
docker compose -f devops/compose.yaml down
```

Il server Vite si arresta con `Ctrl+C` nel terminale in cui è in esecuzione.

## Diagnostica rapida

- `permission denied` sulla pipe `dockerDesktopLinuxEngine`: Docker Desktop può essere avviato ma non accessibile al processo/utente che esegue il comando. Verificare Docker Desktop e i permessi del terminale; riprovare da una sessione PowerShell locale che abbia accesso al motore Docker.
- `localhost:5173` non raggiungibile nei test e2e: controllare che la porta sia libera e che la sessione consenta connessioni socket loopback; Playwright avvia il proprio server Vite. Se Vite segnala che la porta 5173 è occupata, fermare il server precedente prima di rilanciare la suite.
- API non raggiungibile: controllare `docker compose ... ps`, attendere lo stato `healthy` di MySQL, applicare le migrazioni e poi ripetere `/api/v1/health`.
- L'account admin locale viene preparato automaticamente quando il servizio PHP parte; controllare i log di `php` se non è possibile accedere.

## Collaudo Linux/WSL del 24 novembre 2026

Il container PHP già creato con una versione precedente del Compose può non eseguire il seed: `docker compose -f devops/compose.yaml up -d php` lo riallinea mantenendo il volume MySQL. Un semplice riavvio del vecchio container non aggiorna il comando di avvio.

Non condividere lo stesso `node_modules` fra Windows e Linux: i binding nativi Vite/Rolldown dipendono dalla piattaforma. Passando da un ambiente all’altro eseguire `npm ci --prefix frontend`, senza cancellare o rigenerare il lockfile. Installare i browser nello stesso ambiente del runner. Usare `--workers=2 --reporter=line` per limitare le risorse e osservare l’avanzamento; la suite aggiornata contiene 48 casi su tre progetti.

In questa sessione i browser e tre librerie mancanti (libasound2t64, libnspr4, libnss3) sono stati scaricati ed estratti in `/tmp` senza installazione di sistema. Per riusare questi artefatti finché presenti:

```bash
cd frontend
export PLAYWRIGHT_BROWSERS_PATH=/tmp/museo-playwright
export LD_LIBRARY_PATH=/tmp/museo-browser-libs/usr/lib/x86_64-linux-gnu
npm run test:e2e -- --workers=2 --reporter=line
```

Su una nuova macchina installare normalmente i prerequisiti Playwright; `/tmp` non è persistente. I comandi che creano processi figli sono stati eseguiti dopo un `cd` esplicito al frontend per evitare l’errore `uv_cwd` osservato in questa sessione. Il pacchetto finale locale verificato è `release/aruba/2026-11-24-local-final/ftp/`: nessun file è stato caricato su Aruba. Per il collaudo metadata è stato usato un dominio HTTPS fittizio, senza modificare i DNS o attestare lo staging.

## Nuovi flussi amministrativi e CMS (24 novembre 2026)

Le API delle raccolte sono `/api/v1/media-collections/home-carousel` e `/api/v1/media-collections/public-gallery`, con le corrispondenti route `/admin/` per lettura e salvataggio autenticato. Le gallerie evento usano `/events/{id}/gallery`, le sezioni `/page-sections/{id}` e i recapiti condivisi `/site-settings`. Tutte le scritture richiedono sessione amministrativa e CSRF.

`node scripts/check-admin-content.mjs` esegue il collaudo HTTP sul solo ambiente locale (default `127.0.0.1:8080`): usa le credenziali admin locali del Compose oppure `MUSEO_ADMIN_EMAIL` e `MUSEO_ADMIN_PASSWORD`, verifica le nuove API e ripristina le configurazioni iniziali. Lo script richiede accesso Docker per leggere/ripristinare le fixture e confrontare i digest delle tabelle applicative; cancella esclusivamente i contenuti e i media creati per la prova. Eseguirlo senza modifiche editoriali concorrenti e separatamente dalla suite browser che usa le API reali.

I test browser includono `admin-navigation.spec.js`, `page-catalog.spec.js` e `cms-public.spec.js`. I controlli simulati delle API verificano la UI; non sostituiscono il collaudo HTTP con PHP/MySQL. Non considerare questi controlli un audit completo di accessibilità o SEO.


## Se il caricamento immagini fallisce sul pacchetto locale (:8081)

Il servizio `package-web` deve usare il target `web` aggiornato del Dockerfile: sono necessarie GD/EXIF e le impostazioni `upload_max_filesize=8M`, `post_max_size=9M`. Il solo riavvio non aggiorna un’immagine Docker già costruita: eseguire `docker compose -f devops/compose.yaml build package-web`, poi ricreare il servizio con `up -d package-web`, mantenendo gli stessi file `-f` di override che selezionano la release in prova.

Compose monta `backend/storage/media` in `/_private/backend/storage/media` nel pacchetto locale. Sviluppo e pacchetto condividono database e archivio media; i file caricati non dipendono dalla directory della release. Questo mount è solo locale, non entra nel pacchetto FTP; su Aruba valgono le istruzioni sui permessi e la conservazione dell’archivio della guida deploy.

Il 24 novembre il problema è stato riprodotto come POST media 500 con GD assente nel container obsoleto. Dopo il riallineamento, il collaudo HTTP completo contro 8081 e un upload PNG valido di oltre 3 MiB sono passati, con anteprima, approvazione, lettura pubblica e pulizia della sola immagine di prova. I file accettati restano JPEG/PNG/WebP, massimo 8 MiB, con testo alternativo italiano obbligatorio e limiti di risoluzione previsti dal validatore.

## Pacchetto aggiornato eventi/media

Dopo `npm --prefix frontend run build`, generare una cartella nuova con
`node scripts/package-aruba.mjs --out release/aruba/NOME-RELEASE/ftp`.
Il pacchetto verificato il 24 novembre è `2026-11-24-features-complete`.
Il default Compose e il runtime 8081 sono stati aggiornati il 26 novembre a
`2026-11-26-media-metadata`, che include la nuova amministrazione, l’azione Dettagli
e la modifica di titolo, categoria e testi alternativi delle immagini.

Per servirlo su `http://127.0.0.1:8081` senza riutilizzare una release obsoleta:

```sh
docker compose -f devops/compose.yaml -f devops/compose.package.yaml up -d package-web
```

`MUSEO_RELEASE_DIR` permette di scegliere un'altra cartella, relativa a `devops/`
o assoluta. Media e database locali sono condivisi; il volume media non viene
copiato nel pacchetto. Applicare le migrazioni e l'importazione cliente secondo
la [guida](migrazione-contenuti-cliente.md).

Verifiche ripetibili sul pacchetto:

```sh
python3 scripts/check-customer-sources.py
node scripts/check-release.mjs
node scripts/audit-site.mjs
```

Gli script browser richiedono Chromium Playwright installato e le librerie di
sistema necessarie. In questo ambiente sono usati `PLAYWRIGHT_BROWSERS_PATH=/tmp/museo-playwright`
e `LD_LIBRARY_PATH=/tmp/museo-browser-libs/usr/lib/x86_64-linux-gnu`.
`check-release.mjs` crea e archivia un evento temporaneo; registra il suo ID e
slug in `backend/storage/verification-proof.json` per la rimozione precisa dal
DB dopo la prova. Non usare questi script su produzione. L'audit non scrive nel CMS.

Per evitare che verifiche concorrenti cancellino gli artefatti di un altro
runner, eseguire una sola suite Playwright alla volta. Su errori `uv_cwd` del
runner nell'ambiente montato, il collaudo è stato completato dalla CLI in `/tmp`,
con config assoluta e directory `--output` separata. Non considerare riuscita
una suite interrotta: fare riferimento all'ultimo esito completo.

## Amministrazione riorganizzata (26 novembre 2026)

Aprire `/amministrazione`. Le aree sono Eventi, Pagine e contenuti, Immagini,
Raccolte e sfondi, Altri contenuti e testi legali, Impostazioni.

- Gli elenchi mostrano griglie di dati con ricerca e azioni Dettagli e Modifica.
  Nuovo evento, Nuovo contenuto e Carica immagine aprono pagine di creazione dedicate.
- Le schede Dettagli presentano i dati senza moduli editabili. Anteprima apre
  l'immagine in un dialog chiudibile con Chiudi o Escape; il focus torna al pulsante.
- In modifica, la guida iniziale indica i campi obbligatori; italiano in evidenza,
  traduzioni, immagini e opzioni SEO in sezioni apribili. Le pagine strutturali
  mantengono automaticamente il loro indirizzo e gli alias storici.
- Raccolte e sfondi consente di consultare o modificare una sola destinazione
  per volta. Rimuovere un'assegnazione non elimina il file dalla libreria.
- In Immagini → Modifica si possono salvare titolo, categoria e testi alternativi
  IT/EN/DE. L'alt italiano è obbligatorio, le traduzioni sono facoltative; i testi
  hanno un massimo di 255 caratteri. Salva apre la scheda Dettagli aggiornata.
  Le modifiche valgono per tutti gli utilizzi della stessa immagine. Le azioni
  Approva/Ritira ed Elimina restano disponibili; cambiare stato conserva i testi
  ancora da salvare. File, URL e assegnazioni restano collegati alla stessa immagine.
  Annulla e navigazione chiedono conferma per scartare una bozza; un errore di
  salvataggio conserva i campi compilati.
- I parametri `area`, `view`, `id`, `type`, `slot` mantengono la schermata al
  reload. La lingua è indipendente; Indietro/Avanti, cambi area e logout chiedono
  conferma se ci sono modifiche non salvate. Accettare l'abbandono scarta la bozza.

Per verificare l'interfaccia compilata senza avviare PHP/MySQL o un server HTTP,
con Google Chrome installato:

```powershell
cd frontend
node node_modules/vite/bin/vite.js build
node node_modules/@playwright/test/cli.js test --config playwright.admin.config.js
```

È disponibile anche `npm run test:admin`. La configurazione usa Chrome desktop
e il viewport Pixel 5, servendo gli asset compilati tramite intercettazione delle
richieste Playwright. Le risposte API sono fixture dei singoli scenari: verifica
navigazione, moduli, payload, errori, dialog e alcune regressioni pubbliche; non
certifica l'integrazione reale con PHP/MySQL, Firefox o il deploy.

Le griglie scorrono orizzontalmente nel proprio contenitore su schermi stretti,
conservando intestazioni leggibili e senza allargare la pagina. I controlli HTTP
autenticati descritti sopra restano necessari per un nuovo collaudo integrato.
