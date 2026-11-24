# Revisione del Sviluppo del Sito Web — Museo della Civiltà Contadina di Montefoscoli

> **Nota operativa (30 ottobre 2026):** questo README conserva una descrizione storica e alcune dichiarazioni sulle feature non ancora validate. Per lo stato corrente consultare `PROJECT_STATUS.md`. React/Vite è in `frontend/`, PHP/MySQL in `backend/`, Compose e Docker locali in `devops/`. L'area `/amministrazione` gestisce login e, in questa fase, eventi; altri moduli CMS sono ancora in lavorazione. Verifiche frontend: `npm ci --prefix frontend`, quindi `npm --prefix frontend run <script>`. Test backend: `docker compose -f devops/compose.yaml run --rm test test`. Build FTP: `npm --prefix frontend run build`, poi `node scripts/package-aruba.mjs`; il risultato è in `release/aruba/ftp/`. Per conservare più pacchetti o generarne uno successivo, usa ogni volta una nuova cartella, ad esempio `node scripts/package-aruba.mjs --out release/aruba/2026-10-30/ftp`. Il percorso deve restare dentro `release/` e non deve già contenere file: il generatore rifiuta intenzionalmente di sovrascriverli. Docker è solo sviluppo locale e non va caricato su Aruba.

> **Perimetro pubblico rivisto (23 novembre 2026):** seguire `PROJECT_STATUS.md` e i materiali in `customer-analysis`. Il sito pubblico espone Home, Museo, Casa Museo, Galleria fotografica, Contatti e sei pagine iniziativa. Prenotazioni, Pianifica visita e Museo e dintorni non sono rotte pubbliche. L'amministratore locale Compose è `admin@museo.local` / `Montefoscoli-Locale-2026!`; non usare queste credenziali in produzione. Il login reale non è stato verificato in questa sessione perché la pipe Docker Desktop ha negato l'accesso.

In seguito all'analisi dettagliata contenuta in `analisi_requisiti_sito_museo_montefoscoli.md`, abbiamo eseguito una revisione completa e un aggiornamento di tutte le componenti del sito.

---

## 🚀 Sintesi degli Aggiornamenti Eseguiti

### 1. Multilinguismo Completo (Italiano 🇮🇹, Inglese 🇬🇧, Tedesco 🇩🇪)
- Creata e configurata la lingua **Tedesco (`de.json`)** in `react-i18next`, oltre ad Italiano ed Inglese, per garantire piena accessibilità ai turisti esteri (particolarmente presenti in Valdera e Toscana).
- Aggiornato il selettore di lingua nel menu di navigazione desktop e mobile (`Header.jsx`) con supporto a tutte e tre le lingue.

### 2. Nuova Pagina Dedicata: **Pianifica la Visita** (`/pianifica-visita`)
- **Sezione Orari e Stagionalità**: Dettaglio orario estivo (aprile-ottobre) e invernale (novembre-marzo), con chiusure e modalità di prenotazione feriale.
- **Tariffe e Gratuità**: Banner evidenziato sul **100% Ingresso Gratuito** e visite guidate gratuite.
- **Logistica e Trasporti**: Indicazioni dettagliate in Auto (SGC FI-PI-LI uscita Pontedera), Bus/Treno (da Pontedera a Montefoscoli), parcheggi gratuiti a 150m (Via Vaccà) e dettagli sull'accessibilità per disabili motori al piano terra delle cantine.
- **FAQ Interattive (Domande Frequenti)**: Accordion per risposte rapide su fotografie, cani/animali ammessi, durata media visita e prenotazioni.

### 3. Nuova Pagina Dedicata: **Prenotazioni & Didattica** (`/prenotazioni`)
- **Modulo di Prenotazione Interattivo**:
  - Selezione tipologia: *Scolaresca*, *Gruppo Privato / Tour Operator*, *Visitatore Singolo / Famiglia*.
  - Scelta data, orario e numero partecipanti.
  - **Opzione Add-on Tempio di Minerva Medica**: Checkbox per abbinare la visita guidata al celebre Tempio Neoclassico di Minerva Medica a Montefoscoli.
  - Simulazione di conferma e riepilogo automatico dell'invio.
- **Sezione Didattica per le Scuole**:
  - Programmi suddivisi per grado scolastico (Infanzia, Primaria, Secondaria).
  - Link per il download della brochure didattica in PDF.

### 4. Focus sul Tempio di Minerva Medica (1823)
- Inserita una sezione speciale in **Home Page** per valorizzare il legame storico con la famiglia Vaccà Berlinghieri e il Tempio di Minerva Medica.
- Sezione dedicata e approfondita nella pagina **Museo e Dintorni** (`/museo-e-dintorni`) per le passeggiate storiche e le notti di luna piena.

### 5. Media e Virtual Tour 360°
- Aggiornata la pagina **Galleria** (`/galleria`) con navigazione a schede (Tab): *Galleria Fotografica* e *Virtual Tour 360° delle Cantine*.

### 6. Conformità GDPR & Accessibilità WCAG 2.1 AA
- **Banner Cookie GDPR**: Componente `CookieBanner.jsx` conforme alle direttive Garante Privacy / IAB Europe con salvataggio preferenze in `localStorage`.
- **Modali Legali**: Modali interattivi in sovrimpressione per *Privacy Policy*, *Cookie Policy* e *Dichiarazione di Accessibilità WCAG 2.1 AA*.
- **Navigazione da Tastiera & Skip Link**: Inserito il link di salto al contenuto principale (`.skip-link`) in testata per screen reader e navigazione tastiera.
- **Dati Strutturati Schema.org (JSON-LD)**: Inserito markup `Museum` in `frontend/index.html` con coordinate GPS, orari, indirizzo, email e indicatore di ingresso gratuito.

---

## 🛠 Verifiche Tecniche Eseguite

- **Esito del Build di Produzione (`npm run build`)**: 
  - `✓ built in 4.49s` senza alcun errore di compilazione o di sintassi.
