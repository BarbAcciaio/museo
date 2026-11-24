# Documento di Analisi dei Requisiti e Specifiche di Progetto
## Rifacimento del Sito Web Ufficiale — Museo della Civiltà Contadina di Montefoscoli
**URL di riferimento:** [https://www.museociviltacontadinamontefoscoli.it/](https://www.museociviltacontadinamontefoscoli.it/)  
**Versione:** 1.0  
**Stato:** Documento di Analisi e Requisiti Operativi  
**Data:** Luglio 2026  

---

## 1. Introduzione e Vision del Progetto

### 1.1 Contestualizzazione
Il **Museo della Civiltà Contadina di Montefoscoli** (frazione del Comune di Palaia, Pisa, Toscana) rappresenta un'importante testimonianza storica e antropologica della memoria rurale valdera e toscana. Collocato nei locali storici del borgo e legato al complesso di Casa Vaccà Berlinghieri e al celebre Tempio di Minerva Medica, il museo custodisce strumenti, ambienti di vita quotidiana e testimonianze dell'organizzazione mezzadrile.

Il sito web attuale necessita di un completo restyling strutturale, grafico e tecnologico per rispondere agli standard web moderni, garantire l'accessibilità digitale, facilitare la reperibilità di informazioni pratiche e valorizzare l'offerta culturale sia per turisti locali ed esteri, sia per le scuole e i ricercatori.

### 1.2 Obiettivi Strategici del Nuovo Sito
1. **Migliorare la Visitor Experience:** Consentire agli utenti di trovare rapidamente orari, tariffe, modalità di accesso, indicazioni stradali e punti d'interesse nei dintorni.
2. **Semplificare le Prenotazioni:** Attivare un sistema chiaro e diretto per la richiesta di prenotazione di visite guidate, tour di gruppo e laboratori didattici per le scuole.
3. **Valorizzare il Patrimonio Storico-Culturale:** Presentare le collezioni, le sale espositive e i collegamenti storici (es. Tempio di Minerva Medica, Casa Vaccà Berlinghieri) attraverso schede descrittive ricche ed elementi multimediali.
4. **Garantire Accessibilità e Multilinguismo:** Rendere il sito pienamente fruibile da persone con disabilità (conformità WCAG 2.1 AA) e accessibile ad un pubblico internazionale (Italiano, Inglese, Tedesco).
5. **Indicizzazione e SEO Locale:** Ottimizzare il posizionamento sui motori di ricerca per parole chiave legate al turismo rurale, musei in Toscana, Valdera e itinerari pisani.

---

## 2. Analisi Critica dello Stato Attuale e Definizioni di Miglioramento

| Area di Analisi | Stato Attuale (Punti Critici) | Obiettivo nel Nuovo Sito |
| :--- | :--- | :--- |
| **User Interface (UI)** | Layout datato, tipografia poco leggibile, assenza di una gerarchia visiva moderna. | Design pulito, elegante, coerente con l'identità rurale e storica del museo, ottimizzato per schermi touch e desktop. |
| **User Experience (UX)** | Difficoltà nel reperire informazioni chiave (orari, biglietti, mappa) in pochi clic. | Navigazione fluida e intuitiva, menu semplificato, call-to-action (CTA) visibili per orari, biglietti e prenotazioni. |
| **Mobile Responsiveness** | Scarsa adattabilità sui dispositivi mobili (smartphone e tablet). | Approccio Mobile-First, layout responsive dinamico con prestazioni elevate su reti 4G/5G. |
| **Accessibilità** | Assenza di conformità alle linee guida AGID / WCAG 2.1 per l'accessibilità. | Rispetto delle direttive WCAG 2.1 livello AA (contrasti cromatici, font leggibili, navigazione da tastiera, screen reader friendly). |
| **Multilingua** | Traduzioni assenti o parziali/automatiche non strutturate. | Gestione nativa del multilinguismo (Italiano, Inglese di base, estendibile a Tedesco/Francese). |
| **Gestione Contenuti (CMS)** | Pannello di controllo complesso o rigido per l'aggiornamento di news ed eventi. | CMS moderno e intutitivo (es. WordPress headless o Gutenberg avanzato) con blocchi riutilizzabili. |

---

## 3. Profilo degli Utenti Target (Personas)

1. **Il Turista Culturale (Nazionale e Internazionale):**
   * *Esigenze:* Orari aggiornati, prezzi, posizione sulla mappa, parcheggi, tempi di visita, opzioni multilingua, siti d'interesse vicini (Tempio di Minerva Medica).
2. **Le Scuole e i Docenti:**
   * *Esigenze:* Catalogo dell'offerta didattica, laboratori interattivi, moduli di contatto per scolaresche, informazioni logistiche su pullman e pause pranzo.
3. **I Gruppi Organizzati e Tour Operator:**
   * *Esigenze:* Tariffe agevolate, modalità di prenotazione per gruppi con guida, condizioni di cancellazione, contatti diretti.
4. **La Comunità Locale e Ricercatori:**
   * *Esigenze:* Eventi culturali, mostre temporanee, approfondimenti storici, archivio fotografico della tradizione contadina.

---

## 4. Requisiti Funzionali per Modulo

### 4.1 Modulo Homepage
* **Hero Section Impattante:** Immagine/video di copertina ad alta risoluzione del museo o del borgo con headline chiara e sottotitolo descrittivo.
* **Barra di Accesso Rapido (Quick Info Banner):**
  * Orari di apertura odierni e prossime aperture.
  * Prezzo del biglietto d'ingresso.
  * Pulsante CTA: *"Pianifica la Visita"* / *"Prenota un Tour"*.
* **Sezione In evidenza (Highlight):**
  * Schede sintetiche sui percorsi del museo (La casa contadina, gli attrezzi agricoli, le tradizioni).
  * Focus sul Tempio di Minerva Medica e il legame con Montefoscoli.
* **Sezione Eventi e News:**
  * Anteprima degli ultimi eventi o comunicati con data, titolo e breve abstract.
* **Sezione Recensioni / Dicono di Noi:**
  * Citazioni brevi e riferimenti a Tripadvisor / Google Maps.
* **Footer Istituzionale:**
  * Dati legali, Codice Fiscale / P.IVA dell'associazione o ente gestore.
  * Contatti (Telefono, Email, PEC).
  * Mappa del sito sintetico, Informativa Privacy, Cookie Policy, Dichiarazione di Accessibilità.

### 4.2 Modulo "Il Museo e le Collezioni"
* **Storia del Museo:** Origine della collezione, la storia di Montefoscoli e della civiltà contadina in Valdera.
* **Percorso Espositivo e Sale:**
  * Schede dedicate alle varie aree (es. Gli ambienti domestici, la cantina, il frantoio, gli attrezzi della terra, l'artigianato locale).
  * Galleria fotografica per ciascuna sala con caption descrittive.
* **Reperti in Evidenza:** Schede storiche su strumenti di lavoro particolarmenti significativi.

### 4.3 Modulo "Pianifica la Visita" (Informazioni Utili)
* **Orari e Calendario Aperture:**
  * Tabella oraria aggiornata per stagione (estiva/invernale).
  * Indicazione chiara dei giorni di chiusura straordinaria e festività.
* **Tariffe e Biglietti:**
  * Biglietto intero, ridotto (scuole, over 65, residenti), gratuità.
  * Info su biglietti cumulativi o convenzioni territoriali.
* **Come Arrivare e Logistica:**
  * Mappa interattiva Google Maps / OpenStreetMap integrata.
  * Indicazioni stradali per chi arriva in auto, autobus o treno.
  * Informazioni pratiche su parcheggi nelle vicinanze e accessibilità per disabili motori.
* **Norme di Visita e FAQ:**
  * Risposte alle domande frequenti (fotografie consentite, animali ammessi, durata media della visita).

### 4.4 Modulo "Prenotazioni e Visite Guidate"
* **Form di Richiesta Prenotazione Gruppi e Scuole:**
  * Campo seleziona tipologia (Scuola, Gruppo privato, Visitatore singolo).
  * Data e ora preferite (con calendario interattivo).
  * Numero di partecipanti (adulti, bambini/studenti).
  * Note aggiuntive e richiesta servizi integrativi (es. aggiunta visita al Tempio di Minerva).
* **Conferma e Workflow Email:**
  * Invio automatico di email di presa in carico al richiedente.
  * Notifica via email alla segreteria del museo per la gestione della richiesta.

### 4.5 Modulo "Eventi, Mostre e Didattica"
* **Calendario Eventi:** Lista ed eventi storici/correnti filtrabili per categoria (Mostre, Conferenze, Laboratori, Festività).
* **Offerta Didattica per le Scuole:**
  * Schede sui laboratori disponibili divisi per fascia d'età (Scuola dell'infanzia, Primaria, Secondaria).
  * Brochure PDF scaricabile con i programmi didattici dell'anno scolastico.

### 4.6 Modulo "Territorio e Dintorni"
* **Montefoscoli e la Valdera:** Presentazione del borgo e delle sue attrazioni.
* **Tempio di Minerva Medica:**
  * Sezione dedicata alla storia del tempio neoclassico, orari di visita ed eventuale biglietto combinato.
* **Itinerari e Network Culturale:**
  * Collegamenti con gli altri musei della Rete Museale Valdera / Palaia.

### 4.7 Modulo Multimediale e Archivio Digitale
* **Galleria Fotografica e Video:** Selezione di scatti ad alta risoluzione ed eventuali video promozionali/interviste storiche.
* **Virtual Tour / Anteprima 360° (Opzionale/Predisposizione):**
  * Struttura predisposta per l'embedding di un tour virtuale o panoramiche interattive 360°.

### 4.8 Modulo Contatti e Segnalazioni
* Form di contatto rapido con validazione dei campi in tempo reale.
* Integrazione reCAPTCHA v3 (o soluzione privacy-friendly senza cookie tipo Turnstile) per prevenire lo spam.

---

## 5. Requisiti Non Funzionali e Specifiche Tecniche

### 5.1 Prestazioni e Core Web Vitals
* **Tempo di Caricamento:**
  * Largest Contentful Paint (LCP) < 2.5 secondi.
  * First Input Delay (FID) / Interaction to Next Paint (INP) < 200 ms.
  * Cumulative Layout Shift (CLS) < 0.1.
* **Ottimizzazione Asset:**
  * Servizio immagini in formato WebP/AVIF con compressione senza perdita visiva.
  * Minificazione di CSS, JavaScript e utilizzo di Caching lato server.

### 5.2 Accessibilità e Usabilità (WCAG 2.1 AA)
* **Contrasto Cromatico:** Rapporto di contrasto minimo 4.5:1 per testo normale.
* **Navigazione da Tastiera:** Tutti i menu, pulsanti e form devono essere completamente utilizzabili tramite tastiera (tasto Tab).
* **Testo Alternativo (Alt Text):** Ogni immagine rilevante deve possedere un attributo `alt` descrittivo.
* **Struttura HTML Semantica:** Uso corretto dei tag HTML5 (`<header>`, `<nav>`, `<main>`, `<article>`, `<footer>`, gerarchia tag H1-H6 corretta).

### 5.3 Sicurezza e GDPR Compliance
* **Protocollo HTTPS:** Certificato SSL valido (Let's Encrypt o commerciale).
* **GDPR & Privacy:**
  * Banner di gestione consenso Cookie conforme a IAB Europe / Normativa Garante Privacy.
  * Pagine dedicate per Privacy Policy e Cookie Policy integrate.
  * Nessun tracciamento o cookie analitico/profilante attivato prima del consenso esplicito dell'utente.

### 5.4 Search Engine Optimization (SEO)
* **On-Page SEO:** Meta Title, Meta Description, tag Open Graph e Twitter Cards personalizzati per ogni pagina.
* **Dati Strutturati Schema.org:** Implementazione markup JSON-LD specifici per:
  * `Museum` (Nome, Indirizzo, Orari, Prezzi, Coordinate GPS).
  * `Event` (per le mostre e gli eventi temporanei).
  * `BreadcrumbList` (per la navigazione strutturata).
* **URL Friendly:** Struttura degli URL pulita e parlante (es. `/visita/orari-e-biglietti`, `/collezioni/frantoio-storico`).
* **Sitemap XML e Robots.txt:** Generazione automatica della sitemap inviata a Google Search Console.

---

## 6. Architettura dell'Informazione (Sitemap)

```
SITO WEB MUSEO MONTEFOSCOLI
│
├── 1. HOME PAGE
│
├── 2. IL MUSEO
│   ├── 2.1 Storia e Missione
│   ├── 2.2 Il Percorso Espositivo & Le Sale
│   └── 2.3 I Reperti Storici
│
├── 3. PIANIFICA LA VISITA
│   ├── 3.1 Orari, Biglietti e Riduzioni
│   ├── 3.2 Come Arrivare e Parcheggi
│   ├── 3.3 Accessibilità e Servizi
│   └── 3.4 FAQ
│
├── 4. PRENOTAZIONI & VISITE
│   ├── 4.1 Visite Guidate per Gruppi
│   └── 4.2 Offerta Didattica per le Scuole
│
├── 5. EVENTI & NEWS
│   ├── 5.1 Calendario Eventi
│   └── 5.2 Archivio News
│
├── 6. TERRITORIO
│   ├── 6.1 Il Borgo di Montefoscoli
│   ├── 6.2 Il Tempio di Minerva Medica
│   └── 6.3 Rete Museale Valdera
│
├── 7. GALLERIA & MEDIA
│   ├── 7.1 Galleria Fotografica
│   └── 7.2 Video e Testimonianze
│
└── 8. CONTATTI
    ├── 8.1 Modulo di Contatto
    ├── 8.2 Dove Siamo (Mappa)
    └── 8.3 Note Legali, Privacy & Accessibilità
```

---

## 7. Scelta Tecnologica Consigliata (Tech Stack)

* **CMS Consigliato:** **WordPress** (versione aggiornata con editor a blocchi Gutenberg o Custom Post Types dedicati) oppure CMS Headless (es. **Strapi / Statamic**) accoppiato a un frontend moderno (Next.js / Nuxt) se si cercano prestazioni estreme.
* **Traduzione Multilingua:** Polylang Pro o WPML (nel caso di WordPress) per la gestione pulita di URL per lingua (`/it/`, `/en/`).
* **Hosting:** Cloud Hosting managed (es. Kinsta, Cloudways o Server dedicato Linux) con server locato in Italia/Europa, supporto PHP 8.2+, HTTP/2 o HTTP/3, Redis Caching.
* **Mappe e Geolocalizzazione:** Leaflet.js con OpenStreetMap o Google Maps Embed API in modalità privacy-focused.

---

## 8. Piano di Sviluppo e Roadmap per Fasi

```
Fase 1: Kick-off e Definizione Wireframe (Settimane 1-2)
 ├── Approvazione dell'Architettura dell'Informazione
 └── Creazione Wireframe UX (Desktop e Mobile)

Fase 2: UI Design e Prototipazione Grafica (Settimane 3-4)
 ├── Definizione della palette colori, font e componenti UI
 └── Approva la versione mockup per Homepage, Scheda Museo e Pianifica Visita

Fase 3: Sviluppo Frontend & Backend (Settimane 5-8)
 ├── Setup ambiente di staging e CMS
 ├── Sviluppo del layout responsive e moduli funzionali
 └── Integrazione form di prenotazione e multilingua

Fase 4: Inserimento Contenuti & Traduzioni (Settimane 9-10)
 ├── Migrazione dei contenuti dal vecchio sito
 ├── Editing testi e caricamento immagini ad alta risoluzione
 └── Inserimento traduzioni (Inglese/Tedesco)

Fase 5: Testing, SEO Audit & Collaudo Accessibilità (Settimana 11)
 ├── Testing di usabilità e verifica responsive su più dispositivi
 ├── Audit Core Web Vitals e accessibilità WCAG 2.1 AA
 └── Configurazione SEO, tracciamento privacy e redirect 301 dal vecchio sito

Fase 6: Go-Live & Formazione Gestori (Settimana 12)
 ├── Pubblicazione sul dominio ufficiale
 ├── Formazione del personale interno per la gestione del CMS
 └── Monitoraggio post-lancio (primi 30 giorni)
```

---

## 9. Checklist di Accettazione del Progetto

- [ ] Tutte le pagine principali sono responsive e validate W3C.
- [ ] Il punteggio Google PageSpeed Insights è > 85/100 sia su Mobile che Desktop.
- [ ] Il form di prenotazione invia correttamente le email ed è protetto da spam.
- [ ] Il banner cookie rispetta le direttive GDPR e non rilascia cookie non essenziali senza consenso.
- [ ] Le informazioni su orari, prezzi e mappa sono raggiungibili entro 2 clic da qualsiasi pagina.
- [ ] I redirect 301 dal vecchio sito al nuovo sono configurati per evitare errori 404 ed evitare perdite di posizionamento SEO.
