# Audit tecnico del 24 novembre 2026

Release: `release/aruba/2026-11-24-features-complete/ftp/`, servita localmente da
Apache su `http://127.0.0.1:8081`. Evidenze strutturate in
[audit-tecnico-2026-11-24.json](audit-tecnico-2026-11-24.json).

| Verifica effettiva | Esito |
|---|---|
| PHPUnit | 64/64, 219 asserzioni |
| Vitest | 17/17 |
| Lint e build | Passati; solo warning informativo sui tempi dei plugin Vite |
| Packaging Node | 4/4, manifest e migrazioni inclusi; media/configurazioni private esclusi |
| Playwright | 141/141 su Chromium, Firefox e Mobile Chrome |
| Provenienza dei contenuti | 19 paragrafi descrittivi esatti nelle aree corrette, 34/34 URL/categorie |
| axe, tag WCAG 2 A/AA e 2.1 A/AA | 12 pagine × desktop1440/mobile390: zero violazioni rilevate |
| DOM e risorse | Un h1 e un main per pagina; zero overflow, immagini rotte o errori JS |
| Tastiera | Skip link raggiungibile e attivabile, destinazione main; navigazione/menu coperti dalla suite |
| Lingue/SEO | IT/EN/DE, lang per fallback, canonical, tre hreflang, sitemap dinamica |
| API/Apache/browser reali | Login/reload/logout, media locali, evento temporaneo nuovo, categoria libera, date inizio/fine, traduzioni/copertina/galleria, ricerca con accenti, archiviazione e sitemap passati |
| Stati HTTP | 200 pubblici, 404 esclusi/non pubblicati, 403 privati; 503 dettaglio/sitemap con DB assente in container isolato, poi rimosso |
| Ripetizione importazione | Nessuna duplicazione di foto/eventi/pagine, rinomine/modifiche/ritiri preservati; conflitti reali distinti dalle copie della migrazione |

L'audit iniziale aveva rilevato contrasto insufficiente nel terracotta e nel
footer, nomi accessibili non coerenti con il testo visibile e focus sul menu
mobile nascosto. Corretti usando il terracotta scuro già nella palette,
maggiore contrasto nel footer, nomi coerenti e `inert` sul drawer chiuso.
La verifica è stata ripetuta sulla release definitiva, senza escludere queste
regole dalla scansione.

La revisione indipendente ha rilevato quattro difetti importanti: identità
basata sullo slug modificabile, foto remote ripristinate dopo errori API,
pagina creata prima della sua foto e inizializzazione raccolte non atomica.
Le regressioni sono state osservate fallire e poi passare dopo le correzioni;
sono passate anche le suite complete. Migliorati il preview senza scritture e
la visualizzazione dell'intero intervallo temporale degli eventi.

I run browser interrotti o con errori infrastrutturali `uv_cwd` non sono
conteggiati come riusciti. L'ultimo run completo è stato eseguito da `/tmp`
con directory artefatti dedicata, senza un secondo runner concorrente.
`git diff --check` globale segnala whitespace/CRLF preesistenti nel checkout;
non è dichiarato pulito e non sono stati normalizzati file estranei al lavoro.

L'installazione dello strumento di audit ha riportato 14 advisory npm nel
complesso delle dipendenze di sviluppo/produzione; nessun aggiornamento di
massa o `audit fix --force` è stato applicato. Questo dato non attesta né
esclude vulnerabilità di produzione: richiede un audit dipendenze separato.

## Limiti e decisioni operative

- L'audit automatizzato e le prove tastiera/visive mirate non certificano
  conformità WCAG completa, privacy o correttezza editoriale.
- Verificate visivamente le schermate Home desktop e Eventi mobile; nessun
  giudizio di approvazione grafica attribuito al museo.
- I tre vecchi sfondi HTTP404 restano nel rapporto di importazione. Il sito
  usa fondi CSS; lo staff può scegliere altri file tramite i quattro slot.
- Conservato il checkout corrente e tutte le modifiche preesistenti. Nessun
  reset/stash/merge/push o commit cumulativo della repository.
- L'istruzione «Design approvato, implementa» è stata trattata come
  autorizzazione a eseguire il piano, senza un ulteriore giro di conferme.
- Le asserzioni backend ora isolano i record di prova: non richiedono un
  database vuoto e non cancellano i dati importati per far passare i test.
- I rilievi sul dry-run e sulle date finali sono stati trattati come importanti
  per l'operatore e per chi pianifica una visita, e sono stati corretti.
- Restano esterni i materiali/diritti/approvazioni del museo e lo staging Aruba.
  Nessun esito positivo locale è stato presentato come pubblicazione o collaudo
  dell'hosting reale. Vedere [la lista editoriale](verifiche-editoriali-da-confermare.md).

Recupero password, SMTP e CI restano rinviati. Il repository è lasciato nel
checkout corrente per la revisione; nessun cambiamento di integrazione richiesto.
