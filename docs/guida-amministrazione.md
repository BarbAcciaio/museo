# Guida all’amministrazione

Il pannello è disponibile su `/amministrazione`. L’accesso richiede un account amministratore. Le modifiche restano nel modulo se il salvataggio fallisce: leggere il messaggio e riprovare. Prima di cambiare area o abbandonare un modulo modificato viene richiesta conferma.

## Aree di lavoro

- **Eventi:** tutti gli eventi attuali e futuri, date, testi, traduzioni, copertina e galleria dell’evento.
- **Pagine e contenuti:** catalogo delle sezioni pubbliche; altri contenuti editoriali e informative sono accessibili nella sezione espandibile.
- **Immagini:** caricamento, approvazione, utilizzi e selezioni per carousel Home, galleria pubblica e sfondi delle pagine.
- **Impostazioni:** recapiti e orari condivisi tra Contatti, header e footer.

Il selettore lingua è disponibile sia nel login sia nel pannello; cambiare lingua conserva i moduli non salvati.

La sezione selezionata è salvata nell’indirizzo, per esempio `?area=media`, e rimane selezionata dopo il reload.

## Eventi

La pagina `/eventi` elenca tutti gli eventi pubblicati con ricerca e filtri per
categoria. La ricerca ignora maiuscole e accenti e mantiene la query nell’URL.
Ogni evento ha il proprio dettaglio `/eventi/indirizzo-breve` con testi, luogo,
date e orari di inizio/fine, copertina e galleria ordinata. Date e immagini
restano facoltative. Non esistono più sei iniziative obbligatorie né una
separazione strutturale fra presentazione e edizioni.

Creare o modificare un evento in **Eventi**. La categoria è libera, con
suggerimenti dai dati già presenti. Gli eventi pubblicati vengono letti senza
ricompilare il sito. Le bozze, gli archivi e le pubblicazioni programmate nel
futuro sono esclusi anche da dettagli e sitemap. Archiviare rimuove l’evento
dal pubblico; per ripristinarlo modificarne lo stato.

I sei eventi precedenti vengono migrati conservando gli indirizzi. Eventuali
pagine `iniziativa-*` restano nel database per tracciabilità, ma non nel
catalogo pubblico delle pagine. Vedere la [guida migrazione](migrazione-contenuti-cliente.md).

Non inventare testi, foto o date mancanti: le funzioni per inserirli sono disponibili.

## Pagine

Usare il catalogo invece di creare manualmente indirizzi brevi. Il pannello espone:

| Sezione | Identificatore canonico | Compatibilità |
|---|---|---|
| Presentazione Home | `home-hero` | Usa anche `home` se il canonico non è pubblicato |
| Nascita e missione Home | `home-introduzione` | Identificatore storico conservato |
| Storia Museo | `museo-storia` | Usa anche `museo` se il canonico non è pubblicato |
| Casa Museo | `casa-museo` | — |
| Galleria fotografica | `galleria` | — |
| Presentazione Contatti | `contatti` | Recapiti e orari si modificano nelle Impostazioni |

Quando esiste solo un contenuto con identificatore storico, il catalogo modifica quel record senza duplicarlo. Se esistono sia il canonico sia l’alias, il canonico pubblicato ha precedenza. Le bozze non sostituiscono il contenuto pubblico.

Un contenuto pubblicato sostituisce la sezione corrispondente nella pagina, senza aggiungerne una seconda copia in fondo. In assenza di un contenuto pubblicato vengono mostrati i testi cliente presenti nel sito. Rimuovere la copertina da una sezione pubblicata lascia quella sezione senza immagine: non ripristina la vecchia foto.

I contenuti generici già presenti restano gestibili. Per le pagine attive usare le sezioni del catalogo: non vengono create nuove rotte pubbliche digitando un indirizzo arbitrario. Le sale pubblicate rimangono una sezione aggiuntiva del Museo. Prenotazioni, Pianifica visita, tour e video restano esclusi dal sito pubblico.

## Immagini

1. Caricare una sola copia del file JPEG, PNG o WebP. Inserire titolo, testo alternativo italiano e, se disponibili, testi alternativi inglese e tedesco.
2. Assegnare una categoria per organizzare la libreria. **La categoria non decide dove appare la foto.**
3. Approvare l’immagine quando è pronta per l’uso pubblico. Finché non è approvata il file è privato.
4. Selezionarla nelle destinazioni desiderate: carousel Home, galleria pubblica, copertina di una pagina, copertina o galleria di uno o più eventi.

Il selettore permette ricerca, filtro per categoria e scelta tramite miniature. Nelle raccolte multiple usare le frecce per cambiare ordine. Rimuovere un’assegnazione interessa solo quella destinazione. La stessa immagine può essere copertina e parte della galleria dello stesso evento.

La libreria elenca gli utilizzi. Un’immagine utilizzata non può essere eliminata: prima rimuovere tutte le assegnazioni e le copertine. **Ritira** mantiene file e assegnazioni, ma nasconde l’immagine da tutte le destinazioni pubbliche. Una nuova approvazione la rende nuovamente disponibile nelle destinazioni ancora collegate.

Per le raccolte Home e galleria pubblica scegliere:

- **Fotografie cliente originali:** ripristina il repertorio originale importato nella libreria locale, rispettando le immagini ritirate.
- **Selezione della libreria:** usa esclusivamente le immagini assegnate e il loro ordine. Se la selezione è vuota, non compare nessuna fotografia.

Le 34 fotografie cliente sono importate nella libreria locale; la Home conserva
la selezione originale di 24 foto Museo. Gli slot Sfondo Museo, Casa Museo,
Galleria e Contatti accettano una sola immagine. I vecchi URL di sfondo sono 404:
senza selezione viene mostrato un fondo CSS. Nessuna pagina pubblica ripristina
foto WordPress dopo un errore delle API. Confermare comunque i diritti con il museo.

Un nuovo evento viene salvato prima della sua galleria. Se il secondo passaggio fallisce, l’editor conserva l’evento e permette di riprovare senza crearlo una seconda volta.

## Impostazioni condivise

Aggiornare telefono, email, collegamenti social e testi degli orari nelle Impostazioni. I link social accettano HTTPS sui domini Facebook e Instagram. I dati vengono validati dal server.

- **Bozza:** conserva le modifiche, mantenendo l’ultima configurazione pubblicata.
- **Pubblicato:** aggiorna i recapiti e gli orari nel sito.
- **Archiviato:** rimuove la configurazione pubblicata e ripristina i valori iniziali del sito; il modulo salvato resta disponibile.

Confermare gli orari e l’account Instagram con il museo: la disponibilità del modulo non ne certifica l’approvazione.

## Lingue e testi legali

L’interfaccia e i contenuti cliente disponibili sono predisposti in IT/EN/DE. Le traduzioni redazionali dei testi cliente richiedono validazione del museo. I nomi propri e le denominazioni ufficiali mantengono il proprio nome.

Negli editor il titolo italiano è obbligatorio. Le traduzioni EN/DE sono facoltative; un campo mancante usa il testo italiano e viene identificato come italiano nel markup pubblico. Le traduzioni possono essere parziali: anche un corpo senza titolo tradotto viene conservato, usando il titolo italiano. Per rimuovere una traduzione opzionale svuotarne tutti i campi. Se il titolo è tradotto ma il corpo manca, il corpo usa comunque l’italiano. Non si generano automaticamente descrizioni mancanti.

I testi privacy, cookie e accessibilità si modificano tra gli altri contenuti, nella categoria Testi legali, con gli identificatori `privacy`, `cookie`, `accessibility`. Pubblicare soltanto testi approvati: il software non attesta conformità legale o un audit WCAG.

## Importazione e provisioning

Il provisioning del primo amministratore e l’importatore CLI esistenti restano disponibili. `php bin/import-content.php contenuti.json` importa bozze da un elenco JSON, previa conferma, senza pubblicare o sovrascrivere contenuti esistenti. La gestione del sito pubblico ordinaria si svolge dal pannello. Recupero password e invio SMTP rimangono rinviati.
