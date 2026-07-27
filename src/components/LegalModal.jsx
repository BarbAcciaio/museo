import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { X, ShieldCheck, Accessibility, Lock } from 'lucide-react'
import './LegalModal.css'

export default function LegalModal({ type, onClose }) {
  const { t } = useTranslation()

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  if (!type) return null

  return (
    <div className="legal-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="legal-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="legal-modal-close" onClick={onClose} aria-label="Chiudi modal">
          <X size={20} />
        </button>

        {type === 'privacy' && (
          <div>
            <div className="legal-modal-header">
              <Lock className="legal-modal-icon" size={28} />
              <h2>{t('legal.privacy_title')}</h2>
            </div>
            <div className="legal-modal-body">
              <p><strong>Titolare del Trattamento:</strong> Associazione Comitato Promozione Culturale di Montefoscoli Onlus (C.F. 90061820503), Via Andrea Vaccà 49, Montefoscoli - Palaia (PI). Email: museoccm@gmail.com.</p>
              <h3>1. Tipologia di Dati Raccolti</h3>
              <p>Raccogliamo solo i dati personali forniti volontariamente dall'utente tramite il modulo di contatto o di prenotazione visita (Nome, Cognome, Email, Numero di Telefono, note di prenotazione).</p>
              <h3>2. Finalità del Trattamento</h3>
              <p>I dati forniti sono utilizzati esclusivamente per rispondere alle richieste di informazioni, gestire le prenotazioni di visite guidate e laboratori didattici per scolaresche.</p>
              <h3>3. Diritti dell'Interessato (GDPR 2016/679)</h3>
              <p>In qualsiasi momento gli utenti hanno il diritto di richiedere l'accesso, la rettifica, la cancellazione o la limitazione del trattamento dei propri dati contattando il titolare all'indirizzo email museoccm@gmail.com.</p>
            </div>
          </div>
        )}

        {type === 'cookie' && (
          <div>
            <div className="legal-modal-header">
              <ShieldCheck className="legal-modal-icon" size={28} />
              <h2>{t('legal.cookie_title')}</h2>
            </div>
            <div className="legal-modal-body">
              <p>Questo sito web rispetta la privacy degli utenti e le direttive del Garante Privacy e del Regolamento Europeo GDPR (2016/679).</p>
              <h3>Cookie Tecnici ed Essenziali</h3>
              <p>Utilizziamo unicamente cookie tecnici necessari al funzionamento del sito e alla memorizzazione delle preferenze di lingua (Italiano, Inglese, Tedesco) e del consenso cookie.</p>
              <h3>Cookie di Terze Parti e Profilazione</h3>
              <p>Non utilizziamo cookie di profilazione o tracciamento pubblicitario. Le mappe interattive (OpenStreetMap / Leaflet) sono caricate in modalità privacy-friendly senza tracciamento dell'utente.</p>
            </div>
          </div>
        )}

        {type === 'accessibility' && (
          <div>
            <div className="legal-modal-header">
              <Accessibility className="legal-modal-icon" size={28} />
              <h2>{t('legal.accessibility_title')}</h2>
            </div>
            <div className="legal-modal-body">
              <p>Il Museo della Civiltà Contadina di Montefoscoli si impegna a rendere il proprio sito web accessibile, conformemente al D.Lgs 10 agosto 2018, n. 106 e alle linee guida **WCAG 2.1 livello AA** (Web Content Accessibility Guidelines).</p>
              <h3>Stato di Conformità</h3>
              <p>Questo sito web è **parzialmente conforme** ai requisiti WCAG 2.1 AA. Sono stati adottati i seguenti accorgimenti:</p>
              <ul>
                <li>✓ Navigazione completa tramite tastiera e link di salto al contenuto (Skip Link).</li>
                <li>✓ Contrasti cromatici controllati (rapporto minimo 4.5:1).</li>
                <li>✓ Struttura HTML5 semantica e attributi ARIA per screen reader.</li>
                <li>✓ Gestione multilingue nativa (IT, EN, DE) con tag di lingua appropriati.</li>
                <li>✓ Supporto completo alla navigazione per persone con disabilità motorie nelle cantine del piano terra del museo.</li>
              </ul>
              <p className="mt-md">Per segnalare eventuali problemi di accessibilità digitale, scrivete a: <strong>museoccm@gmail.com</strong>.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
