import { useTranslation } from 'react-i18next'
import { motion as Motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Calendar, ArrowRight } from 'lucide-react'
import './Around.css'

const events = [
  { key: 'presepe', emoji: '⭐', color: '#3b82f6' },
  { key: 'festa',   emoji: '🌾', color: '#c4622d' },
  { key: 'natale',  emoji: '🎄', color: '#16a34a' },
  { key: 'luna',    emoji: '🌕', color: '#7c3aed' },
  { key: 'poesia',  emoji: '📜', color: '#c9a84c' },
  { key: 'cena',    emoji: '🍷', color: '#be185d' },
]

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
}

export default function Around() {
  const { t } = useTranslation()

  return (
    <div className="around-page">
      {/* Page Hero */}
      <section className="page-hero page-hero--around">
        <div className="page-hero__overlay" />
        <div className="container page-hero__content">
          <Motion.span className="text-label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            {t('around.label')}
          </Motion.span>
          <Motion.h1 className="page-hero__title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            {t('around.title')}
          </Motion.h1>
          <Motion.p className="page-hero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            {t('around.lead')}
          </Motion.p>
        </div>
      </section>

      {/* Committee */}
      <section className="section">
        <div className="container committee-inner">
          <Motion.div
            className="committee-text"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <span className="text-label">{t('around.committee_label')}</span>
            <h2 className="text-h2 mt-md mb-lg">{t('around.committee_title')}</h2>
            <p className="text-body">{t('around.committee_body')}</p>
            <div className="committee-meta">
              <div className="committee-meta__item">
                <span className="committee-meta__num">1996</span>
                <span className="committee-meta__label">Anno di fondazione</span>
              </div>
              <div className="committee-meta__item">
                <span className="committee-meta__num">100%</span>
                <span className="committee-meta__label">Volontari</span>
              </div>
              <div className="committee-meta__item">
                <span className="committee-meta__num">30+</span>
                <span className="committee-meta__label">Anni di attività</span>
              </div>
            </div>
          </Motion.div>

          <Motion.div
            className="committee-image"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
          />
        </div>
      </section>

      {/* Events/Activities grid */}
      <section className="section section--cream">
        <div className="container">
          <div className="around-header">
            <span className="text-label">{t('around.events_label')}</span>
            <h2 className="text-h2 mt-md mb-lg">{t('around.events_title')}</h2>
          </div>
          <div className="around-events-grid">
            {events.map(({ key, emoji, color }, i) => (
              <Motion.div
                key={key}
                className="around-event-card"
                style={{ '--accent': color }}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <div className="around-event-card__emoji">{emoji}</div>
                <div className="around-event-card__date">
                  <Calendar size={13} />
                  <span>{t(`around.${key}_date`)}</span>
                </div>
                <h3 className="around-event-card__title">{t(`around.${key}_title`)}</h3>
                <p className="around-event-card__desc">{t(`around.${key}_desc`)}</p>
              </Motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section section--olive around-cta">
        <div className="container text-center">
          <Motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-h2" style={{ color: 'white', marginBottom: 'var(--space-md)' }}>
              Vuoi partecipare?
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.65)', marginBottom: 'var(--space-xl)', maxWidth: '500px', margin: '0 auto var(--space-xl)' }}>
              Contattaci per scoprire i prossimi eventi e iniziative del museo.
            </p>
            <Link to="/contatti" className="btn btn-gold">
              {t('around.cta_contact')} <ArrowRight size={16} />
            </Link>
          </Motion.div>
        </div>
      </section>
    </div>
  )
}
