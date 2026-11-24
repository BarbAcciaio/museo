import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion as Motion } from 'framer-motion'
import { Calendar, Clock, Users, GraduationCap, Download, CheckCircle2, Sparkles, Compass, Send } from 'lucide-react'
import SectionTitle from '../components/SectionTitle'
import EditorialSection from '../components/EditorialSection'
import { formsApi } from '../api/client'
import './Prenotazioni.css'

export default function Prenotazioni() {
  const { t } = useTranslation()
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [submissionError, setSubmissionError] = useState(false)
  const [website, setWebsite] = useState('')
  const [form, setForm] = useState({
    type: 'school',
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '10:00',
    participants: 20,
    minervaAddon: true,
    notes: ''
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setSubmissionError(false)
    try {
      await formsApi.visit({ ...form, website })
      setSubmitted(true)
    } catch {
      setSubmissionError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="booking-page">
      {/* Hero */}
      <section className="page-hero page-hero--booking">
        <div className="page-hero__overlay" />
        <div className="container page-hero__content">
          <Motion.span className="text-label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            {t('booking.label')}
          </Motion.span>
          <Motion.h1 className="page-hero__title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            {t('booking.title')}
          </Motion.h1>
          <Motion.p className="page-hero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            {t('booking.lead')}
          </Motion.p>
        </div>
      </section>

      {/* Main Form Section */}
      <section className="section">
        <div className="container booking-grid">
          {/* Form */}
          <div className="booking-form-card">
            <h2 className="text-h2 mb-xl">{t('booking.form_title')}</h2>

            {submitted ? (
              <div className="booking-success">
                <CheckCircle2 size={56} className="booking-success-icon" />
                <h3>{t('booking.success_msg')}</h3>
                  <p className="mt-md text-muted">{t('booking.success_note')}</p>
                <button type="button" className="btn btn-primary mt-xl" onClick={() => setSubmitted(false)}>
                  Effettua un'altra prenotazione
                </button>
              </div>
            ) : (
              <form className="booking-form" onSubmit={handleSubmit}>
                {/* Category Type selector */}
                <div className="form-group">
                  <label>{t('booking.type_label')} *</label>
                  <div className="booking-type-selector">
                    <button
                      type="button"
                      className={`type-btn ${form.type === 'school' ? 'type-btn--active' : ''}`}
                      onClick={() => setForm({ ...form, type: 'school' })}
                    >
                      <GraduationCap size={18} />
                      <span>{t('booking.type_school')}</span>
                    </button>
                    <button
                      type="button"
                      className={`type-btn ${form.type === 'group' ? 'type-btn--active' : ''}`}
                      onClick={() => setForm({ ...form, type: 'group' })}
                    >
                      <Users size={18} />
                      <span>{t('booking.type_group')}</span>
                    </button>
                    <button
                      type="button"
                      className={`type-btn ${form.type === 'single' ? 'type-btn--active' : ''}`}
                      onClick={() => setForm({ ...form, type: 'single' })}
                    >
                      <Compass size={18} />
                      <span>{t('booking.type_single')}</span>
                    </button>
                  </div>
                </div>

                {/* Personal Info */}
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="name">{t('contact.form_name')} *</label>
                    <input id="name" name="name" type="text" required value={form.name} onChange={handleChange} placeholder="Mario Rossi" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">{t('contact.form_email')} *</label>
                    <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} placeholder="mario@example.com" />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="phone">{t('contact.form_phone')} *</label>
                    <input id="phone" name="phone" type="tel" required value={form.phone} onChange={handleChange} placeholder="+39 333 1234567" />
                  </div>
                  <div className="form-group">
                    <label htmlFor="participants">{t('booking.people_label')} *</label>
                    <input id="participants" name="participants" type="number" min="1" max="150" required value={form.participants} onChange={handleChange} />
                  </div>
                </div>

                {/* Date and Time */}
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="date">{t('booking.date_label')} *</label>
                    <input id="date" name="date" type="date" required value={form.date} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="time">{t('booking.time_label')} *</label>
                    <select id="time" name="time" value={form.time} onChange={handleChange}>
                      <option value="09:30">09:30</option>
                      <option value="10:30">10:30</option>
                      <option value="11:30">11:30</option>
                      <option value="15:30">15:30</option>
                      <option value="16:30">16:30</option>
                      <option value="17:30">17:30</option>
                    </select>
                  </div>
                </div>

                {/* Minerva Add-on checkbox */}
                <div className="form-checkbox-card">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="minervaAddon"
                      checked={form.minervaAddon}
                      onChange={handleChange}
                    />
                    <div className="checkbox-text">
                      <strong><Sparkles size={16} color="var(--color-gold)" /> {t('booking.minerva_addon')}</strong>
                      <span>Aggiungi al percorso la visita guidata al celebre Tempio di Minerva Medica a Montefoscoli.</span>
                    </div>
                  </label>
                </div>

                {/* Notes */}
                <div className="form-group mt-md">
                  <label htmlFor="notes">{t('booking.notes_label')}</label>
                  <textarea id="notes" name="notes" rows={3} value={form.notes} onChange={handleChange} placeholder="Segnala esigenze specifiche o orari particolari..." />
                </div>

                <div aria-hidden="true" style={{position:'absolute', left:'-10000px'}}>
                  <label htmlFor="booking-website">Website</label>
                  <input id="booking-website" tabIndex="-1" autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </div>
                {submissionError && <p role="alert">{t('booking.submit_error')}</p>}

                <button type="submit" disabled={busy} className="btn btn-primary btn-block mt-lg">
                  <Send size={16} /> {busy ? t('booking.submitting') : t('booking.submit_btn')}
                </button>
              </form>
            )}
          </div>

          {/* Educational Information Panel */}
          <div className="booking-info-sidebar">
            <div className="sidebar-card">
              <div className="sidebar-card__header">
                <GraduationCap size={28} />
                <h3>{t('booking.schools_section_title')}</h3>
              </div>
              <div className="sidebar-card__body">
                <EditorialSection type="education" slug="education" list fallback={<ul className="schools-list">
                  <li>
                    <strong>🎨 {t('booking.school_infanzia')}</strong>
                    <p>Percorso sensoriale alla scoperta degli animali della fattoria e degli strumenti del legno.</p>
                  </li>
                  <li>
                    <strong>🌾 {t('booking.school_primaria')}</strong>
                    <p>Laboratorio della semina, trasformazione del grano e visita alle cantine del frantoio.</p>
                  </li>
                  <li>
                    <strong>📜 {t('booking.school_secondaria')}</strong>
                    <p>Approfondimento sulla storia della mezzadria in Toscana, contratti storici e la famiglia Vaccà Berlinghieri.</p>
                  </li>
                </ul>} />

                <a
                  href="https://www.museociviltacontadinamontefoscoli.it/en/contatta-museo-della-civita-contadina-montefoscoli/proposte-didattiche-museo-montefoscoli/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-block mt-xl"
                >
                  <Download size={16} /> {t('museum.schools_download')}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
