import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import Lightbox from 'yet-another-react-lightbox'
import { Camera, Compass, Sparkles } from 'lucide-react'
import 'yet-another-react-lightbox/styles.css'
import './Gallery.css'

const GALLERY_ITEMS = [
  // Museum interior
  { src: 'https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2018/05/museo4.jpg', category: 'museum', captionIt: 'Interno del museo – le cantine del Palazzo Vaccà', captionEn: 'Museum interior – Palazzo Vaccà cellars' },
  { src: 'https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2018/05/museo2.jpg', category: 'museum', captionIt: 'Le cantine di Palazzo Vaccà Berlinghieri', captionEn: 'Cellars of Palazzo Vaccà Berlinghieri' },
  { src: 'https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2018/05/museo3.jpg', category: 'museum', captionIt: 'Gli attrezzi agricoli storici in esposizione', captionEn: 'Historical farm tools on display' },
  { src: 'https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2018/05/museo1.jpg', category: 'museum', captionIt: 'La sezione del frantoio e torchiatura', captionEn: 'The oil press section' },
  // Events / People
  { src: 'https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2024/01/DSC_0001.jpg', category: 'eventi', captionIt: 'Visita guidata al museo', captionEn: 'Guided tour at the museum' },
  { src: 'https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2024/01/DSC_0003.jpg', category: 'eventi', captionIt: 'Visitatori al museo', captionEn: 'Museum visitors' },
  { src: 'https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2024/01/DSC_0005.jpg', category: 'presepe', captionIt: 'Un giorno da presepe – la tradizione', captionEn: 'A day as a nativity scene – the tradition' },
  { src: 'https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2024/01/DSC_0007.jpg', category: 'presepe', captionIt: 'Il presepe vivente nei locali del museo', captionEn: 'The living nativity scene in the museum rooms' },
  { src: 'https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2024/01/DSC_0009.jpg', category: 'eventi', captionIt: 'Il comitato del museo', captionEn: 'The museum committee' },
  { src: 'https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2024/01/DSC_0011.jpg', category: 'museum', captionIt: 'Strumenti per la vinificazione', captionEn: 'Winemaking tools' },
]

const FILTERS = ['all', 'museum', 'eventi', 'presepe']

export default function Gallery() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const [tab, setTab] = useState('photos') // 'photos' | 'virtual'
  const [activeFilter, setActiveFilter] = useState('all')
  const [lightboxIndex, setLightboxIndex] = useState(-1)

  const filtered = activeFilter === 'all' ? GALLERY_ITEMS : GALLERY_ITEMS.filter(img => img.category === activeFilter)

  const filterLabels = {
    all:     t('gallery.filter_all'),
    museum:  t('gallery.filter_museum'),
    eventi:  t('gallery.filter_events'),
    presepe: t('gallery.filter_presepe'),
  }

  return (
    <div className="gallery-page">
      {/* Page Hero */}
      <section className="page-hero page-hero--gallery">
        <div className="page-hero__overlay" />
        <div className="container page-hero__content">
          <motion.span className="text-label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            {t('gallery.label')}
          </motion.span>
          <motion.h1 className="page-hero__title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            {t('gallery.title')}
          </motion.h1>
          <motion.p className="page-hero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            {t('gallery.lead')}
          </motion.p>
        </div>
      </section>

      {/* Mode Selector Tabs */}
      <div className="gallery-tabs-wrap">
        <div className="container gallery-tabs-inner">
          <button
            type="button"
            className={`gallery-tab-btn ${tab === 'photos' ? 'gallery-tab-btn--active' : ''}`}
            onClick={() => setTab('photos')}
          >
            <Camera size={18} /> {t('gallery.tab_photos')}
          </button>
          <button
            type="button"
            className={`gallery-tab-btn ${tab === 'virtual' ? 'gallery-tab-btn--active' : ''}`}
            onClick={() => setTab('virtual')}
          >
            <Compass size={18} /> {t('gallery.tab_virtual')}
          </button>
        </div>
      </div>

      <section className="section">
        <div className="container">
          {tab === 'photos' ? (
            <>
              {/* Category Filter */}
              <div className="filter-bar">
                {FILTERS.map(f => (
                  <button
                    key={f}
                    className={`filter-btn ${activeFilter === f ? 'filter-btn--active' : ''}`}
                    onClick={() => setActiveFilter(f)}
                  >
                    {filterLabels[f]}
                  </button>
                ))}
              </div>

              {/* Masonry grid */}
              <motion.div className="gallery-grid" layout>
                {filtered.map((img, i) => (
                  <motion.div
                    key={img.src}
                    className="gallery-item"
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.04 }}
                    onClick={() => setLightboxIndex(filtered.indexOf(img))}
                  >
                    <img
                      src={img.src}
                      alt={lang === 'en' ? img.captionEn : img.captionIt}
                      loading="lazy"
                      onError={e => { e.target.style.display = 'none' }}
                    />
                    <div className="gallery-item__overlay">
                      <p>{lang === 'en' ? img.captionEn : img.captionIt}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </>
          ) : (
            /* Virtual Tour 360° Section */
            <div className="virtual-tour-card">
              <div className="virtual-tour-header">
                <Sparkles size={24} color="var(--color-gold)" />
                <h2>{t('gallery.virtual_title')}</h2>
                <p>{t('gallery.virtual_desc')}</p>
              </div>

              <div className="virtual-tour-preview">
                <div className="virtual-tour-overlay">
                  <div className="virtual-tour-badge">360° Panoramic Preview</div>
                  <h3>Le Cantine di Palazzo Vaccà Berlinghieri</h3>
                  <p>Esplorazione virtuale degli ambienti del frantoio, falegnameria e collezione di attrezzi agricoli.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={filtered.map(img => ({
          src: img.src,
          alt: lang === 'en' ? img.captionEn : img.captionIt,
        }))}
      />
    </div>
  )
}
