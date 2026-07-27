import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Clock, Ticket, Navigation, Car, Bus, Accessibility, HelpCircle, ChevronDown, CheckCircle, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import SectionTitle from '../components/SectionTitle'
import './PianificaVisita.css'

export default function PianificaVisita() {
  const { t } = useTranslation()
  const [openFaq, setOpenFaq] = useState(null)

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  const faqs = [
    { qKey: 'plan.faq_1_q', aKey: 'plan.faq_1_a' },
    { qKey: 'plan.faq_2_q', aKey: 'plan.faq_2_a' },
    { qKey: 'plan.faq_3_q', aKey: 'plan.faq_3_a' },
    { qKey: 'plan.faq_4_q', aKey: 'plan.faq_4_a' }
  ]

  return (
    <div className="plan-page">
      {/* Hero */}
      <section className="page-hero page-hero--plan">
        <div className="page-hero__overlay" />
        <div className="container page-hero__content">
          <motion.span className="text-label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            {t('plan.label')}
          </motion.span>
          <motion.h1 className="page-hero__title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            {t('plan.title')}
          </motion.h1>
          <motion.p className="page-hero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            {t('plan.lead')}
          </motion.p>
        </div>
      </section>

      {/* Free Admission Highlight Banner */}
      <section className="plan-free-banner">
        <div className="container plan-free-banner__inner">
          <div className="plan-free-banner__badge">
            <Ticket size={28} />
            <span>{t('plan.free_badge')}</span>
          </div>
          <p className="plan-free-banner__desc">{t('plan.free_desc')}</p>
          <Link to="/prenotazioni" className="btn btn-gold">
            {t('common.book_visit')} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Main Grid: Hours & Tickets */}
      <section className="section">
        <div className="container">
          <SectionTitle label={t('plan.hours_sec')} title={t('home.hours_title')} />

          <div className="plan-hours-grid mt-xl">
            {/* Summer Hours */}
            <div className="plan-card plan-card--summer">
              <div className="plan-card__header">
                <span className="plan-card__tag">{t('home.hours_summer')}</span>
                <h3>Aprile – Ottobre</h3>
              </div>
              <div className="plan-card__body">
                <div className="plan-hour-row">
                  <strong>{t('home.hours_sunday')}:</strong>
                  <span>10:30 – 12:30 | 15:30 – 19:30</span>
                </div>
                <div className="plan-hour-row">
                  <strong>{t('home.hours_weekdays')}:</strong>
                  <span>{t('home.hours_by_reservation')}</span>
                </div>
                <p className="plan-card__note"><Clock size={14} /> {t('home.hours_last_entry')}</p>
              </div>
            </div>

            {/* Winter Hours */}
            <div className="plan-card plan-card--winter">
              <div className="plan-card__header">
                <span className="plan-card__tag plan-card__tag--winter">{t('home.hours_winter')}</span>
                <h3>Novembre – Marzo</h3>
              </div>
              <div className="plan-card__body">
                <div className="plan-hour-row">
                  <strong>{t('home.hours_sunday')}:</strong>
                  <span>10:00 – 12:00 | 15:00 – 18:00</span>
                </div>
                <div className="plan-hour-row">
                  <strong>{t('home.hours_weekdays')}:</strong>
                  <span>{t('home.hours_by_reservation')}</span>
                </div>
                <p className="plan-card__note"><Clock size={14} /> {t('home.hours_last_entry')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Directions & Logistics */}
      <section className="section section--cream">
        <div className="container">
          <SectionTitle label={t('plan.directions_sec')} title={t('contact.map_title')} />

          <div className="plan-logistics-grid mt-xl">
            <div className="plan-logistics-card">
              <div className="plan-logistics-icon"><Car size={26} /></div>
              <h3>{t('plan.by_car')}</h3>
              <p>{t('plan.by_car_desc')}</p>
            </div>

            <div className="plan-logistics-card">
              <div className="plan-logistics-icon"><Bus size={26} /></div>
              <h3>{t('plan.by_bus')}</h3>
              <p>{t('plan.by_bus_desc')}</p>
            </div>

            <div className="plan-logistics-card">
              <div className="plan-logistics-icon"><Navigation size={26} /></div>
              <h3>{t('plan.parking')}</h3>
              <p>{t('plan.parking_desc')}</p>
            </div>

            <div className="plan-logistics-card">
              <div className="plan-logistics-icon"><Accessibility size={26} /></div>
              <h3>{t('plan.disability')}</h3>
              <p>{t('plan.disability_desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="section">
        <div className="container-narrow">
          <SectionTitle label={t('plan.faq_sec')} title="FAQ – Domande Frequenti" align="center" />

          <div className="faq-list mt-xl">
            {faqs.map((faq, idx) => (
              <div key={idx} className={`faq-item ${openFaq === idx ? 'faq-item--open' : ''}`}>
                <button type="button" className="faq-question" onClick={() => toggleFaq(idx)}>
                  <span><HelpCircle size={18} /> {t(faq.qKey)}</span>
                  <ChevronDown size={18} className="faq-arrow" />
                </button>
                {openFaq === idx && (
                  <div className="faq-answer">
                    <p>{t(faq.aKey)}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
