# Migrazione dei contenuti cliente

Il comando importa il repertorio verificato dai materiali in `customer-analysis/`.
Non genera descrizioni, date o attribuzioni fotografiche mancanti.

1. Salvare database, configurazione privata e archivio media prima di applicarlo
   a un ambiente già popolato. Il pacchetto FTP esclude media e credenziali.
2. Applicare le migrazioni fino a `007_customer_imports` con `php bin/migrate.php`.
3. Eseguire `php bin/migrate-customer-content.php` senza opzioni: nessuna scrittura
   o richiesta remota; il JSON mostra quantità, ID già presenti e conflitti.
4. Eseguire `php bin/migrate-customer-content.php --apply` per importare.
   Nel Compose locale anteporre `docker compose -f devops/compose.yaml exec -T php`.
5. Conservare il rapporto JSON e controllare `errors` e `conflicts`. Exit 0 indica
   assenza di entrambi; exit 2 segnala un risultato parziale/conflitti; exit 1
   un'interruzione. Non presentare un exit 2 come importazione completa.

Il manifest `backend/data/customer-manifest.json` contiene 34 foto, sei eventi,
le storie Museo/Casa Museo, le raccolte e tre riferimenti agli sfondi precedenti.
Si rigenera dai dati corretti con `node scripts/build-customer-manifest.mjs`.
Il comando di produzione usa esclusivamente questo manifest incluso nel pacchetto.

Le fotografie sono scaricate solo dal dominio e dagli URL inventariati, entro
8 MiB e tre redirect controllati, poi validate e ricodificate con GD/EXIF.
Il dominio deve mantenere HTTPS e un certificato valido. Il server PHP richiede
`allow_url_fopen` e accesso HTTPS in uscita per la sola importazione.

`media.source_url` impedisce duplicati delle immagini; `customer_imports` collega
la chiave della fonte all'ID del contenuto, anche dopo un cambio di slug. Un
contenuto rinominato, ritirato o modificato non viene ripristinato dall'importatore.
La cancellazione diretta del contenuto lascia una provenienza senza ID e non
provoca una ricreazione automatica. I media già importati non vengono riapprovati.

Una pagina iniziativa esistente viene copiata nel corrispondente evento,
conservando stato, programmazione, traduzioni e copertina. La pagina originale
resta nel DB per tracciabilità, ma non compare più nel catalogo delle pagine.
Una coppia evento/pagina già indipendentemente presente è un conflitto da
riconciliare: nessuno dei due viene sovrascritto. Il rapporto conserva gli ID.

Le raccolte vengono create solo se assenti, atomicamente. Una raccolta vuota
salvata dal museo è una scelta esplicita e viene conservata. Le raccolte
`source-home-carousel` e `source-public-gallery` mantengono nel catalogo media il
repertorio originale usato dalla modalità di ripristino; sono riferimenti reali
che impediscono la cancellazione accidentale dei file. Anche il ripristino
rispetta le immagini ritirate e non carica foto WordPress come alternativa.

Una storia che dipende da un'immagine non disponibile viene rinviata e segnalata;
il passaggio successivo può crearla completa, senza modificare pagine già gestite.
Gli errori di download possono essere riprovati eseguendo nuovamente il comando.

## Risultato locale del 24 novembre 2026

Importate tutte le 34 fotografie (27 Museo, 7 Casa Museo), i sei eventi e le due
storie; mantenuti i 24 scatti originariamente previsti nel carosello Home.
Il secondo passaggio non duplica foto o contenuti. I file storici `museo3.jpg`,
`museo4.jpg` e `montefoscoli.jpg` della cartella `/2018/05/` rispondono 404: sono
registrati come errori insieme ai quattro slot di sfondo non inizializzati.
Le pagine usano un fondo CSS; gli sfondi possono essere scelti dalla libreria.
Non è stata inventata una corrispondenza alternativa con altre fotografie.
La migrazione resta quindi parziale solo per questi asset non recuperabili.

Il sito pubblico usa esclusivamente i file approvati della libreria: se le API
non rispondono, mostra l'avviso pertinente e gli eventuali dati locali già letti,
senza tornare al repertorio remoto. I testi hanno un fallback distinto.
