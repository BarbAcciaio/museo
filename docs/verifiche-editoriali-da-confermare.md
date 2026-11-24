# Riscontri da ottenere dal museo

Questa lista separa le approvazioni esterne dal completamento del software.

| Materiale o conferma | Destinazione | Stato |
|---|---|---|
| Testo autonomo Concorso letterario | Evento omonimo | Non fornito; eliminato il riuso del testo Montefoscolibrì |
| Descrizione Museo sotto un'altra luce | Evento omonimo | Non fornita; nessun testo inventato |
| Fotografie e date dei singoli eventi | Copertine, gallerie e calendario | Non fornite; nessuna assegnazione per indice o data presunta |
| Validazione EN/DE | Testi pubblici e testi alternativi | Struttura corretta e traduzioni predisposte, da approvare |
| Diritti e attribuzioni delle 34 fotografie | Libreria pubblica | File recuperati tecnicamente, autorizzazioni da confermare |
| File originali dei tre sfondi non disponibili | Sfondo Museo/Casa Museo/Galleria/Contatti | URL storici 404; sostituibili da libreria |
| Originale del logo | Identità visiva | File da fornire o decisione esplicita sul marchio |
| Denominazione esatta della Casa Museo | Titoli Home e metadati | ODS e XLSX differiscono sulla presenza di “di Andrea” |
| Orari stagionali, ultimo ingresso, aperture feriali | Impostazioni condivise e Contatti | Coerenti con lo screenshot storico, attualità da confermare |
| URL ufficiali Facebook/Instagram | Header/footer/Contatti | Una risposta HTTP non prova l'identità del profilo |
| Affiliazioni/partner e informative legali | Footer e testi legali CMS | Conferma e approvazione del museo necessarie |

Per lo staging occorrono una destinazione isolata, accessi di caricamento,
configurazione DB/SITE_URL e conferma del backup del WordPress esistente.
Non caricare sopra il sito live né cambiare PHP prima del collaudo isolato.
Recupero password, SMTP e pipeline CI restano rinviati per richiesta dell'utente.

## Riscontri sul sito ufficiale esistente

Consultato il 24 novembre 2026 il [sito del museo](https://www.museociviltacontadinamontefoscoli.it/)
e la [pagina Contatti](https://www.museociviltacontadinamontefoscoli.it/contatta-museo-della-civita-contadina-montefoscoli/).
La pagina Contatti conferma gli orari stagionali e le note riportate dallo
screenshot dei materiali; telefono, email e indirizzo corrispondono. La Home
riporta però un riepilogo diverso degli orari: serve una conferma del museo
prima di trattarli come definitivamente approvati. Nessun cambio automatico
alle impostazioni pubbliche è stato effettuato sulla base di questa discrepanza.

La [pagina dell'evento Museo sotto un'altra luce](https://www.museociviltacontadinamontefoscoli.it/il-museo-sotto-unaltra-luce/)
contiene titolo, data del post e una locandina, senza una descrizione testuale
autonoma nel corpo consultato. Non è stata importata una presunta data evento
dalla data di pubblicazione. Le pagine ufficiali consultate rimandano ad alcuni
partner già presenti; ciò non sostituisce la conferma delle affiliazioni attuali.
Il profilo Instagram non è stato certificato dai riscontri raccolti.
