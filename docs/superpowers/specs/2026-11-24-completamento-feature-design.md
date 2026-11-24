# Completamento feature: eventi, immagini e correzioni

Data: 24 novembre 2026. Stato: approvato dall’utente; implementazione autorizzata.

Builder check indipendente completato: nessuna domanda importante residua per
la pianificazione. Baseline ripetuta: PHPUnit 54/54 (176 asserzioni), unit
frontend 15/15, lint passato. Nessuna modifica applicativa eseguita.

## Intento e perimetro

Completare le funzionalità ancora aperte in PROJECT_STATUS.md, mantenendo
rinviati recupero password, SMTP/invio email reale e pipeline CI. Riutilizzare
React/Vite, PHP/MySQL e il CMS già presenti. Prenotazioni e Pianifica visita
rimangono escluse dal pubblico secondo la decisione editoriale esistente.

L'ordine è correzione delle fonti, migrazione e libreria, eventi pubblici,
rifiniture, audit tecnico e pacchetto locale. Non attestare approvazioni del
museo o collaudi di hosting che non sono avvenuti.

## Approcci

1. **Estendere il CMS esistente e migrare i dati — proposta consigliata.**
   Un solo modello di evento, immagini nella libreria, migrazioni ripetibili,
   URL esistenti conservati. Richiede coordinamento fra dati, API, routing PHP
   e frontend, ma completa la gestione amministrativa richiesta.
2. **Conservare un catalogo statico affiancato al CMS.** Meno interventi sulla
   migrazione, ma mantiene due fonti e non completa la gestione uniforme degli
   eventi e delle immagini. Non soddisfa interamente la richiesta.

L’utente ha approvato il design e richiesto l’implementazione: si applica il primo approccio.

## Correzione delle fonti

- Museo: solo il paragrafo Nascita; Casa Museo: solo la propria storia;
  …e Poesia: solo il proprio paragrafo. Conservare integralmente i testi
  pertinenti di Presepe, Museo da paura e Montefoscolibrì.
- Togliere dal Concorso letterario il paragrafo sull'origine di Montefoscolibrì.
  Non scrivere descrizioni sostitutive per Concorso e Museo sotto un'altra luce.
- Correggere allo stesso modo i blocchi EN/DE esistenti. La revisione tecnica
  verifica corrispondenza e collocazione, non certifica l'approvazione editoriale.
- Repertorio completo di 34 URL: 27 Museo (incluso il refuso mueo), 7 Casa Museo.
  Aggiungere i cinque hyperlink omessi usando l'inventario verificato.
- Nessuna copertina evento assegnata per indice, categoria generica o posizione.
  Gli screenshot e l'intestazione Banco BPM non diventano asset pubblici.

## Libreria e migrazione delle immagini

Importare le 34 fotografie del cliente nella libreria esistente come file locali,
con provenienza URL, categoria, alt IT/EN/DE e rapporto di importazione. Un campo
di provenienza univoco consente di ripetere l'importazione senza duplicati.
Usare validazione e ricodifica già previste da MediaService; non aggiungere
dipendenze di produzione.

Il comando deve prevedere un controllo senza scritture, poi applicazione
esplicita. Limitare i download agli URL inventariati del dominio del museo;
verificare dimensione, tipo, contenuto e destinazione dei redirect. Un errore
remoto deve produrre un risultato incompleto esplicito, mai una falsa riuscita.
Non cancellare o sovrascrivere media esistenti, file privati o configurazioni.

Configurare le raccolte Home e Galleria con gli utilizzi effettivi già presenti:
stesso ordine e selezione della Home, tutte le 34 foto in Galleria. Collegare le
foto delle storie Museo/Casa Museo agli stessi contenuti che già le usano.
Preservare raccolte custom, copertine e contenuti amministrati già esistenti;
in caso di conflitto registrare cosa è stato conservato o richiede revisione.

Gli sfondi storici fuori repertorio sono un problema distinto dalle 34 foto:
inventariarne gli usi, importarli con provenienza esplicita e collegarli a slot
amministrabili dedicati. Non dedurre un'approvazione editoriale dal loro uso
precedente e non confondere sfondo decorativo e copertina del contenuto.
Se un file non è recuperabile, conservare il riferimento nel rapporto e usare
un fondo CSS senza assegnare arbitrariamente una fotografia diversa.
La nuova pagina Eventi non riattiva sfondi storici del componente dismesso.

Le immagini importate già pubbliche possono mantenere la visibilità corrente
per continuità; questo non equivale a certificare i diritti. Le associazioni
registrate devono comparire negli utilizzi della libreria e impedire la
cancellazione dei file ancora in uso, come le associazioni già implementate.

## Un solo modello di evento

### Pubblico

- La voce Eventi desktop/mobile/footer porta a `/eventi`, che risponde 200.
- Elenco da API di tutti gli eventi pubblicati e con pubblicazione già maturata;
  bozze, archivi amministrativi e pubblicazioni future restano esclusi.
- Ricerca su titolo, introduzione, corpo, luogo e categoria nella lingua
  visualizzata, ignorando maiuscole e accenti. Mantenerla in `q` nell'URL insieme
  alla lingua, così ricarica e cronologia conservano la ricerca.
- Ricerca locale sull'elenco API già disponibile, adeguata al catalogo corrente;
  nessuna nuova infrastruttura di ricerca. Mantenere filtro categoria dinamico,
  con ricerca e filtro combinabili e messaggio distinto per nessun risultato.
- Dettaglio `/eventi/:slug` per qualsiasi evento pubblicato, senza lista fissa.
  Titolo, testi, lingua dei campi, copertina assegnata e galleria dal CMS.
  Nessuna sezione obbligatoria presentazione/edizioni. Date solo quando presenti;
  nessuna data inventata e nessun annuncio di prossima data per un evento storico.
- Stati caricamento, errore, elenco vuoto e 404 distinti; cambi lingua e risposte
  fuori ordine non mostrano eventi o immagini della richiesta precedente.

### Amministrazione e migrazione

- Categoria libera con suggerimenti ricavati dai dati, senza obbligo di scelta
  fra sei iniziative. Conservare date facoltative, traduzioni, anteprima,
  pubblicazione, copertine e gallerie esistenti.
- Migrare le sei voci attualmente statiche in normali record evento, conservando
  slug, testi corretti e stato pubblico corrente. Le due descrizioni mancanti
  restano vuote; i titoli sono sufficienti a conservare gli indirizzi.
- Se esiste una pagina CMS `iniziativa-*`, conservarne il record originale e
  trasferire nel corrispondente evento i contenuti amministrati, stato,
  traduzioni e copertina. Se esiste già un evento con quello slug, non
  sovrascriverlo: rapporto di conflitto e verifica manuale. Conservare tutti gli
  altri eventi e i loro ID/associazioni.
- Togliere le sei iniziative dal catalogo strutturale Pagine. Gli originali
  migrati restano nel database per tracciabilità, senza un secondo editor
  pubblico che continui a modificare una pagina non più utilizzata.
- Migrazione ripetibile: niente duplicati, nessun aggiornamento implicito dei
  record già amministrati, resoconto creati/conservati/conflitti/errori. Il
  secondo passaggio non deve ripristinare contenuti ritirati o cambiati.

### Routing e SEO

Rimuovere il redirect PHP e React da Eventi alla Galleria. Il server deve usare
gli eventi realmente pubblicati per risolvere dettagli, metadata e sitemap.
Le pagine evento non più pubbliche rispondono 404; un errore DB su un dettaglio
dinamico risponde 503, senza dichiararlo inesistente. Sitemap senza bozze,
archivi amministrativi o eventi programmati nel futuro, con URL IT/EN/DE.
Conservare canonical, escaping, normalizzazione slash e noindex amministrazione.

## Due rifiniture

- Contatti e Galleria: segnalare anche l'errore del solo testo CMS, mantenendo
  fallback e raccolte/impostazioni indipendenti. Evitare avvisi duplicati.
- Propagare `altLocale` fino all'immagine della lightbox e delle copertine Sale;
  preservare i controlli e le etichette localizzate della lightbox esistente.

## Audit e consegna

Eseguire test mirati prima e dopo ogni modifica, poi PHPUnit, unit frontend,
lint, build, packaging e Playwright sui tre browser configurati. Le regressioni
devono coprire migrazione ripetuta/conflitti, ricerca con accenti, eventi nuovi
fuori dalle sei voci, esclusione bozze e futuri, cambi lingua, errore API,
revoca media, raccolte vuote e linguaggio alternativo italiano.

Verificare il pacchetto compilato su Apache con database reale: login,
creazione/modifica/pubblicazione evento, immagini e ricerca, HTTP 200/404/503,
metadata, sitemap e protezione file privati. Ripulire soltanto i dati di prova
identificati, preservando i contenuti importati e gli altri dati locali.

Produrre un audit tecnico accessibilità/SEO con evidenze e limiti: tastiera,
focus, nomi accessibili, landmark, titoli, contrasto, responsive, metadata,
canonical/hreflang, sitemap e collegamenti. Correggere i difetti verificabili
nel perimetro; non dichiarare conformità completa sulla sola suite automatica.
Preparare una nuova release locale versionata, guida di migrazione e rapporto.

## Dipendenze esterne e scelte lasciate all'implementazione

Non sono disponibili descrizioni mancanti, foto specifiche evento, originale
del logo, conferma attualità orari/social/partner o prova dei diritti. Restano
richieste al museo, non diventano feature implementate per effetto del codice.
Preparare una lista editoriale concreta e verificare tecnicamente i link; una
risposta HTTP non certifica identità o diritti.

Staging Aruba richiede destinazione isolata, accesso e configurazione hosting,
backup del WordPress e database esistente. Preparare tutto il necessario in
locale; chiedere solo gli accessi effettivamente mancanti per eseguirlo. Nessun
cutover live o variazione PHP del sito esistente in questa attività.

Nomi dei nuovi servizi, forma degli slot sfondo, dettagli CSS e suddivisione
dei test sono scelte dell'implementatore da precisare nel piano. Usare le
transazioni e i vincoli già presenti, senza ristrutturazioni generali del repo.

Aggiornare PROJECT_STATUS.md dopo ogni intervento con file coinvolti,
implementato/parziale/pianificato, prove effettive e lacune rimaste.
