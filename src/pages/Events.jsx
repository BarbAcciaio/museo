import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, Tag } from 'lucide-react'
import { EVENTS } from '../data/content'
import './Events.css'

const CATEGORIES = ['all', 'concorso', 'notti', 'festa', 'cultura', 'presepe']

export default function Events() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [activeCategory, setActiveCategory] = useState('all')

  const filtered = activeCategory === 'all'
    ? EVENTS
    : EVENTS.filter(e => e.category === activeCategory)

  const categoryLabels = {
    all: lang === 'it' ? 'Tutti' : 'All',
    concorso: lang === 'it' ? 'Concorso letterario' : 'Literary Competition',
    notti: lang === 'it' ? 'Notti ed eventi' : 'Nights & Events',
    festa: lang === 'it' ? 'Feste' : 'Festivals',
    cultura: lang === 'it' ? 'Cultura' : 'Culture',
    presepe: lang === 'it' ? 'Presepe' : 'Nativity',
  }

  return (
    <div className="events-page">
      {/* Page Hero */}
      <section className="page-hero page-hero--events">
        <div className="page-hero__overlay" />
        <div className="container page-hero__content">
          <motion.span className="text-label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            {t('events.label')}
          </motion.span>
          <motion.h1 className="page-hero__title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            {t('events.title')}
          </motion.h1>
          <motion.p className="page-hero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            {t('events.lead')}
          </motion.p>
        </div>
      </section>

      {/* Event list */}
      <section className="section">
        <div className="container">
          {/* Category filter */}
          <div className="filter-bar">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                className={`filter-btn ${activeCategory === cat ? 'filter-btn--active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {categoryLabels[cat]}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              className="events-grid"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {filtered.map((ev, i) => (
                <motion.div
                  key={ev.id}
                  className={`event-card ${ev.featured ? 'event-card--featured' : ''}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  {ev.featured && <div className="event-card__badge">In evidenza</div>}
                  <div className="event-card__icon">{ev.icon}</div>
                  <div className="event-card__meta">
                    <span className="event-card__year"><Calendar size={13} /> {ev.year}</span>
                    <span className="event-card__cat"><Tag size={13} /> {categoryLabels[ev.category]}</span>
                  </div>
                  <h3 className="event-card__title">
                    {lang === 'en' ? ev.titleEn : ev.titleIt}
                  </h3>
                  <p className="event-card__desc">
                    {lang === 'en' ? ev.descEn : ev.descIt}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </div>
  )
}
