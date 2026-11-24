# Installazione e aggiornamento su Aruba Linux Easy

Usare prima uno staging isolato. Non sostituire il WordPress attuale né cambiare versione PHP senza backup e collaudo del sito esistente. Verificare nel pannello disponibilità PHP 8.5, PDO MySQL, fileinfo, EXIF e GD con JPEG/PNG/WebP, rewrite Apache, HTTPS, database e permessi. L'ambiente Docker è solo locale.

1. Eseguire build frontend e `node scripts/package-aruba.mjs --out release/aruba/<versione>/ftp`; l'output deve essere una nuova directory vuota.
2. Caricare il pacchetto nello staging; configurare `/_private/backend/config/local.php` copiando l'esempio e inserendo i valori del database e `SITE_URL` (origine HTTPS effettiva, senza percorso). Verificare dall'esterno che `/_private/` risponda 403. Non collocare credenziali nel frontend. Senza `SITE_URL` la sitemap risponde 503; in staging impedire l'indicizzazione con una configurazione d'accesso adeguata.
3. Da terminale CLI autorizzato, nella directory `/_private/backend`, eseguire `php bin/migrate.php` e `php bin/create-admin.php`. Il secondo richiede terminale Unix interattivo e nasconde la password; crea un account solo se la tabella è vuota. Nessuna password predefinita è inclusa. Se l'hosting non offre un terminale PHP, occorre predisporre un metodo di installazione alternativo sicuro prima di procedere.
4. Consentire al processo PHP la scrittura di `/_private/backend/storage/media`, senza permetterne l'accesso HTTP diretto. Verificare che `.user.ini` sia applicato e che `upload_max_filesize` sia almeno 8M e `post_max_size` almeno 9M; il servizio potrebbe imporre limiti inferiori. I file pubblicati sono serviti dall'API; conservare questa cartella durante gli aggiornamenti e includerla nei backup insieme al database e alla configurazione privata. Il bundle non contiene upload o configurazione locale.
5. Verificare health, login, CSRF, caricamento/approvazione/ritiro immagini, evento con copertina, contenuti e route in staging. La versione attuale mantiene alcune pagine statiche e non va considerata pronta per il cutover senza completamento e verifica editoriale.

Prima di un aggiornamento, salvare separatamente file correnti, database e media; registrare versione e configurazione. Per il rollback ripristinare insieme il precedente bundle, la configurazione privata, i media e il backup database compatibile. Le migrazioni non prevedono rollback automatico. Non usare un nuovo pacchetto per sovrascrivere `storage` o la configurazione privata.

## Aggiornamento eventi/media del 24 novembre 2026

La release aggiornata è `release/aruba/2026-11-24-features-complete/ftp/`.
Include le migrazioni 006 (provenienza media) e 007 (provenienza contenuti),
il manifest e il comando CLI di migrazione. Consultare
[migrazione-contenuti-cliente.md](migrazione-contenuti-cliente.md) prima di usarlo:
prima dry-run, poi `--apply` con backup e rapporto conservato. Lo stato locale
comprende già le 34 foto e sei eventi; i file media non viaggiano nel bundle FTP.
Per lo staging importare sul database di staging o trasferire backup/media
insieme, senza sovrascrivere i file/configurazioni del WordPress live.

Verificare che `/eventi` risponda 200 e che i dettagli degli eventi pubblicati,
metadata e sitemap provengano dal database. Un evento non pubblicato deve dare
404; DB indisponibile deve dare 503 su dettaglio e sitemap. La ricerca mantiene
`q` nell’URL. Le immagini pubbliche devono provenire da `/api/v1/media/` e
rispettare la revoca, anche dopo ricarica e cambio lingua.

Le prove locali non sostituiscono il collaudo Aruba: restano da confermare
accessi/destinazione isolata, backup del sito attuale, versione PHP effettiva,
estensioni, permessi, HTTPS, regole Apache e limiti di upload sul servizio.
