# Amministrazione: usabilità, organizzazione ed elenchi

Richiesta del 26 novembre 2026: completare i cinque requisiti già registrati, raggruppati nelle tre feature richieste dall'utente. Scelte implementative del responsabile dello sviluppo; nessuna nuova dipendenza.

## Risultato

La consultazione è il punto iniziale. Eventi, pagine e immagini presentano griglie di dati con azioni esplicite Dettagli, Modifica e Nuovo/Carica. Dettagli (EN/DE: Details) apre la scheda dell'asset e Anteprima visualizza l'immagine: etichette distinte e coerenti in tutte le aree, secondo il feedback del 26 novembre. Consultazione e modifica hanno URL distinti, ripristinabili al reload. Raccolte/sfondi e altri contenuti hanno aree proprie; si modifica una sola raccolta alla volta. Anche le impostazioni hanno consultazione e modifica distinte.

Gli editor mostrano prima dati essenziali e italiano; traduzioni e SEO sono sezioni apribili. Una guida spiega campi obbligatori, opzioni facoltative e fallback. Etichette, gruppi coerenti, larghezze e spaziature uniformi; layout utilizzabile su mobile senza overflow dell'intera pagina. Griglie con intestazioni semantiche, ricerca e stati caricamento/vuoto/errore; pulsante Anteprima apre un dialog modale nativo con chiusura, Escape e restituzione del focus.

## Approccio

Si estendono i componenti React e le API PHP esistenti. Il router amministrativo usa i parametri `area`, `view`, `id`, `type`, `slot` sotto `/amministrazione`, conservando `lang`. Questo mantiene i collegamenti `?area=...` già usati e consente cronologia e reload. React Router viene configurato come data router per usare `useBlocker`, mantenendo le rotte pubbliche: la gestione manuale di popstate non proteggeva l'uscita verso il sito pubblico, riprodotta da un test fallente. Ricostruire un CMS o aggiungere una libreria di griglie introdurrebbe complessità e migrazioni non richieste. Limitarsi a CSS e pannelli apribili non risolverebbe la separazione dei flussi.

## Vincoli e casi critici

- Conservare sessione, CSRF, ruoli e avviso modifiche non salvate anche con Indietro/Avanti, cambio area, logout e reload.
- Non perdere traduzioni parziali, associazioni media, alias storici o retry dopo salvataggio evento riuscito e galleria fallita.
- Errori di caricamento non devono diventare moduli vuoti pronti a sovrascrivere dati; errori di salvataggio conservano i valori.
- IT/EN/DE per tutte le nuove etichette; nessuna modifica alle pagine pubbliche o ai contenuti del database per questa riorganizzazione.
- Le pagine strutturali sono sezioni predefinite: si visualizzano o si compila il contenuto mancante, senza consentire pagine strutturali arbitrarie.
- Modifica immagine: gestione esplicita dell'approvazione già supportata dall'API; metadati visibili nella scheda. Nessun editor fotografico.
- Nessun deploy, staging, SMTP, recupero password o CI in questo intervento.

## Verifica

Scenari Playwright per separazione elenco/creazione/consultazione/modifica, URL e reload, dialog e focus, rifiuto dell'abbandono, una sola raccolta e mobile. Aggiornare gli scenari preesistenti che descrivono la vecchia navigazione; conservare le asserzioni sui payload e sulle regressioni. Eseguire unit, lint, build, suite browser e packaging; registrare esclusivamente risultati effettivi.
