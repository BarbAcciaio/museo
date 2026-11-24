# Museo Montefoscoli — Proposta precedente: WordPress headless (non approvata)

**Stato:** superata il 29 ottobre 2026 dalla proposta custom Aruba in `2026-10-29-museo-aruba-app-design.md`; non implementare su questa base.  
**Data:** 29 ottobre 2026

## Intento

Portare il sito del Museo della Civiltà Contadina di Montefoscoli dai moduli statici attuali a un sito multilingue aggiornabile dal personale del museo, con richieste di prenotazione e contatto realmente consegnate via email. Il frontend React rimane; WordPress fornisce la gestione editoriale e l’API.

## Obiettivi

- Gestire da WordPress pagine, eventi e relative traduzioni IT/EN/DE, immagini e metadati editoriali.
- Conservare l’identità visiva e l’architettura di pagine già sviluppate, completando le pagine Casa Museo e iniziative richieste nel piano aggiornato.
- Ricevere richieste di visite e messaggi attraverso endpoint server-side; inviare una ricevuta al visitatore e una notifica alla segreteria. La ricevuta conferma la presa in carico, non la disponibilità né la prenotazione.
- Dare alle pagine HTML indicizzabile, metadati, dati strutturati, sitemap, immagini ottimizzate, navigazione da tastiera e controlli di accessibilità.
- Conservare una modalità di sviluppo senza credenziali WordPress, email o antispam di produzione.

## Non obiettivi

- Pubblicare il nuovo sito, modificare il sito WordPress ufficiale o migrare il suo dominio durante il lavoro locale: non sono disponibili accessi o dettagli di hosting.
- Confermare disponibilità delle visite, accettare pagamenti o emettere prenotazioni definitive.
- Dichiarare conformità legale, storica, WCAG o GDPR senza la revisione delle persone competenti.
- Scrivere testi istituzionali, date, traduzioni o usare fotografie come approvati quando le fonti non li convalidano.

## Vincoli e assunzioni

- Il codice corrente è React 19/Vite, usa React Router, i18next e Leaflet. Il piano aggiornato nel repository richiede Casa Museo, sei pagine di iniziative, menu Eventi a discesa, Galleria in navigazione e la rimozione della pagina “Museo e dintorni”.
- L’analisi generale di luglio descrive requisiti più ampi e raccomanda WordPress oppure un CMS headless con frontend React. In caso di conflitto editoriale si segue l’interpretazione più recente e specifica in `implementation_plan.md`; le discrepanze saranno elencate in `PROJECT_STATUS.md`.
- La home del sito ufficiale usa media sotto `wp-content/uploads`; questa è evidenza di un patrimonio WordPress esistente, ma non prova che siano disponibili accesso amministrativo, REST API, plugin o licenze.
- Per soddisfare SEO server-rendered si propone di migrare l’app Vite a Next.js App Router, mantenendo React, i componenti e gli stili esistenti dove compatibili. WordPress resta separato e fornisce contenuti pubblici via REST.
- Il plugin del progetto definisce tipi contenuto e route REST versionate, campi multilingue IT/EN/DE con fallback alla lingua italiana, e invio moduli. Non si presume l’acquisto di plugin commerciali. Se il WordPress ufficiale ha già un sistema di traduzione, la migrazione dovrà adattarsi dopo l’ispezione dell’istanza.
- I messaggi non vengono conservati nel CMS per impostazione predefinita: contengono dati personali e devono essere inoltrati tramite `wp_mail`. Il mittente/recapito e SMTP restano configurabili sul server. Turnstile è integrato come protezione configurabile; senza chiavi la modalità di sviluppo usa controlli server-side e honeypot, non è pronta per il traffico pubblico.
- Nessun servizio analitico o cookie non essenziale viene attivato finché il consenso non lo consente. Le informative richiedono approvazione del titolare.

## Approcci considerati

1. **WordPress headless + frontend React server-rendered (scelto).** Mantiene il frontend React e offre al personale un CMS noto; API REST separa redazione e presentazione e il rendering Next.js consente metadati e HTML per pagina. Comporta migrazione dell’attuale build Vite e deployment di due componenti.
2. **Tema WordPress completo.** Un solo ambiente editoriale e deployment più semplice, ma richiede rifare l’interfaccia e abbandonare gran parte dell’app React già presente.
3. **Strapi + React.** API e modello contenuti puliti, ma aggiunge un servizio da ospitare e amministrare, richiede migrare o ricostruire l’istanza WordPress esistente e non è scelto nei documenti.

L’utente ha scelto l’opzione 1. Next.js è la proposta tecnica per mantenere React e rispettare i requisiti SEO senza affidarsi al solo rendering client-side.

## Architettura proposta

1. **Frontend:** migrare le route e i componenti React su Next.js App Router; mantenere CSS/identità correnti e migliorare i flussi esistenti. Le route di contenuto ricevono `it`, `en` o `de`; i contenuti mancanti in EN/DE mostrano l’italiano con indicazione/fallback coerente, mai inglese implicito per il tedesco.
2. **CMS:** un plugin WordPress versionato nel repository registra tipi strutturati per eventi, iniziative, sale/collezioni e elementi galleria; espone impostazioni operative (orari, tariffe, contatti, social, FAQ) e endpoint pubblici filtrabili per lingua. Il personale usa il pannello WordPress per creare, revisionare, ordinare e pubblicare contenuti.
3. **Moduli:** il plugin valida e limita le richieste, verifica Turnstile quando configurato, inoltra l’email alla segreteria e invia ricevuta al mittente. Gli endpoint restituiscono esiti chiari e non dichiarano prenotazioni confermate. I messaggi non restano in database; gli errori sono registrati senza contenuto personale.
4. **SEO e media:** titoli/descrizioni per pagina e lingua, Open Graph, JSON-LD Museum/Event/BreadcrumbList solo con dati confermati, URL leggibili, `sitemap.xml`, `robots.txt`, redirect compatibili e immagini CMS servite in formati moderni con testo alternativo.
5. **Qualità e privacy:** contrasti e focus visibile, uso da tastiera, modali semantiche, form con errori leggibili, consenso per eventuali strumenti non essenziali. Non si pubblica una dichiarazione di conformità senza audit.
6. **Distribuzione:** frontend e WordPress possono essere eseguiti separatamente. Il repository conterrà configurazione d’esempio, istruzioni per staging, installazione plugin, SMTP, Turnstile, CORS e dominio. Attivazione sul dominio ufficiale, certificato HTTPS, redirect nel server/DNS e invio sitemap richiedono accesso del museo/hosting.

## Contenuti e comportamento

- Home: carousel accessibile con pausa e controlli manuali, testi forniti sui temi della storia/museo e Casa Museo, informazioni pratiche e iniziative aggiornate dal CMS.
- Museo e Casa Museo: pagine distinte; contenuti da `customer-analysis/` come bozze redazionali finché non sono approvati; sale/reperti gestibili dal CMS.
- Eventi: archivio filtrabile e sei pagine richieste (Concorso Letterario, Montefoscolibrì, …e Poesia, Un Museo da Paura, Un Museo sotto un’altra luce, Un Giorno da Presepe) con date/categorie/foto gestite in WordPress. Nessun evento passato viene presentato come futuro.
- Galleria: route e lightbox esistenti adattati ai media approvati dal CMS. Conservare un alias/redirect per vecchie URL di eventi; la destinazione finale si definisce nel piano in coerenza con l’architettura più recente.
- Territorio: la pagina corrente “Museo e dintorni” è rimossa secondo il piano aggiornato; le informazioni obbligatorie dell’analisi generale sul Tempio, borgo e rete culturale vanno ricollocate in pagine Museo/Pianifica la visita o in una pagina dedicata, senza perdere contenuti utili. Il tour 360 è etichettato come anteprima finché non esiste un panorama effettivo.
- Prenotazione: richiesta con tipologia, data/orario preferiti, adulti e minori/studenti, note e visita opzionale al Tempio. Email di presa in carico e notifica interna.
- Contatti: validazione, honeypot, rate limit, Turnstile server-verified configurabile, notifica email; link social solo se ufficiali. La brochure è linkata come PDF soltanto se il file valido è disponibile.
- Cookie/legale: preferenze applicate a servizi effettivamente presenti; testi e dichiarazioni sono bozze/da revisionare.

## Criteri di accettazione

- Un editor può creare e pubblicare un evento in IT/EN/DE con date, categoria, immagini e SEO; API e route restituiscono il contenuto corretto.
- Pagine principali, sei iniziative e Casa Museo sono raggiungibili con menu accessibile e HTML server-rendered; URL storiche hanno una destinazione documentata.
- Una richiesta valida produce notifica e ricevuta; errori di rete/email/antispam sono mostrati senza falsi messaggi di successo. Nessuna richiesta è descritta come prenotazione confermata.
- La configurazione di produzione fallisce in modo esplicito se destinatario, SMTP o chiavi antispam richieste non sono configurati; nessun segreto è incluso nel bundle frontend.
- Metadati, sitemap, JSON-LD e fallback lingua sono coerenti con i contenuti pubblicati. Dati fattuali non confermati non vengono aggiunti a markup.
- Il report indica per ogni verifica effettivamente eseguita l’esito e lascia le verifiche istituzionali, legali, accessibilità formale, performance reali e deploy come aperte finché non svolte.

## Decisioni lasciate alla fase esecutiva

- Adattare le route/field mapping alla versione, ai plugin e ai permessi dell’istanza WordPress esistente dopo averne ispezionato la configurazione.
- Scegliere l’indirizzo di notifica tra i contatti ufficiali già pubblicati, salvo indicazione diversa del museo; SMTP e segreti restano variabili di ambiente.
- Usare placeholder editoriali per URL Instagram, PDF, foto e dati non verificati; non inventare i valori mancanti.
- Preparare redirect file/configurabili e istruzioni, ma non attivarli sul dominio senza accesso al server.

## Dipendenze esterne e lacune note

Sono necessari accesso a staging/amministrazione WordPress e approvazione dei responsabili del museo; destinatario e SMTP funzionanti; chiavi Turnstile e dominio autorizzato; diritti e selezione per le foto; PDF didattico; URL Instagram; revisione di date, orari, tariffe, informazioni su accessibilità, dati legali, testi, traduzioni e informative. L’assenza di questi elementi non impedisce di consegnare il codice e la documentazione d’installazione, ma impedisce di dichiarare il servizio pronto per la produzione.
