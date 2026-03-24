import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { BookOpen, Wheat, Wrench, Truck, Scale, Home as HomeIcon, GraduationCap, Network } from 'lucide-react'
import SectionTitle from '../components/SectionTitle'
import './Museum.css'

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' } }),
}

const highlights = [
  { icon: <Scale size={28} />,    keyTitle: 'museum.highlight_wine',      keyDesc: 'museum.highlight_wine_desc' },
  { icon: <Wheat size={28} />,    keyTitle: 'museum.highlight_grain',     keyDesc: 'museum.highlight_grain_desc' },
  { icon: <Wrench size={28} />,   keyTitle: 'museum.highlight_craft',     keyDesc: 'museum.highlight_craft_desc' },
  { icon: <Truck size={28} />,    keyTitle: 'museum.highlight_transport', keyDesc: 'museum.highlight_transport_desc' },
  { icon: <BookOpen size={28} />, keyTitle: 'museum.highlight_laundry',   keyDesc: 'museum.highlight_laundry_desc' },
  { icon: <HomeIcon size={28} />, keyTitle: 'museum.highlight_house',     keyDesc: 'museum.highlight_house_desc' },
]

export default function Museum() {
  const { t } = useTranslation()

  return (
    <div className="museum-page">
      {/* Page Hero */}
      <section className="page-hero page-hero--museum">
        <div className="page-hero__overlay" />
        <div className="container page-hero__content">
          <motion.span className="text-label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            {t('museum.label')}
          </motion.span>
          <motion.h1 className="page-hero__title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.6 }}>
            {t('museum.title')}
          </motion.h1>
          <motion.p className="page-hero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}>
            {t('museum.lead')}
          </motion.p>
        </div>
      </section>

      {/* History */}
      <section className="section">
        <div className="container-narrow">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}>
            <span className="text-label">{t('museum.history_title')}</span>
            <h2 className="text-h2 mt-md mb-lg">1996 – {t('museum.history_title')}</h2>
            <p className="text-lead">{t('museum.history_intro')}</p>
            <p className="text-body mt-lg">{t('museum.history_body')}</p>
          </motion.div>

          <div className="museum-timeline">
            <div className="museum-timeline__item">
              <div className="museum-timeline__dot">1996</div>
              <div className="museum-timeline__content">
                <h3>Inaugurazione del Museo</h3>
                <p>Palazzo Vaccà Berlinghieri apre le sue cantine al pubblico. Nasce il Museo della Civiltà Contadina di Montefoscoli.</p>
              </div>
            </div>
            <div className="museum-timeline__item">
              <div className="museum-timeline__dot">2005</div>
              <div className="museum-timeline__content">
                <h3>Casa Museo Vaccà Berlinghieri</h3>
                <p>Il museo si amplia con la Casa Museo: un percorso nella storia politica, sociale ed economica della famiglia Vaccà Berlinghieri.</p>
              </div>
            </div>
            <div className="museum-timeline__item">
              <div className="museum-timeline__dot museum-timeline__dot--gold">Oggi</div>
              <div className="museum-timeline__content">
                <h3>Rete Museale Valdera</h3>
                <p>Parte della Rete Museale Valdera, aperto tutto l'anno con visite guidate gratuite e percorsi didattici per le scuole.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Casa Museo 2005 */}
      <section className="section section--cream">
        <div className="container museum-split">
          <motion.div
            className="museum-split__image"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="museum-split__photo" style={{ backgroundImage: "url('https://www.museociviltacontadinamontefoscoli.it/wp-content/uploads/2018/05/museo2.jpg')" }} />
          </motion.div>
          <motion.div
            className="museum-split__text"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <span className="text-label">{t('museum.expansion_title')}</span>
            <h2 className="text-h2 mt-md mb-lg">{t('museum.expansion_title')}</h2>
            <p className="text-body">{t('museum.expansion_body')}</p>
          </motion.div>
        </div>
      </section>

      {/* Highlights grid */}
      <section className="section">
        <div className="container">
          <SectionTitle label={t('museum.highlights_title')} title={t('museum.highlights_title')} />
          <div className="highlights-grid">
            {highlights.map(({ icon, keyTitle, keyDesc }, i) => (
              <motion.div
                key={keyTitle}
                className="highlight-card"
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <div className="highlight-card__icon">{icon}</div>
                <h3 className="highlight-card__title">{t(keyTitle)}</h3>
                <p className="highlight-card__desc">{t(keyDesc)}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Schools */}
      <section className="section schools-section">
        <div className="container schools-inner">
          <div className="schools-icon"><GraduationCap size={48} /></div>
          <div className="schools-content">
            <span className="text-label">{t('museum.schools_title')}</span>
            <h2 className="text-h2 mt-md mb-lg">{t('museum.schools_title')}</h2>
            <p className="text-body">{t('museum.schools_body')}</p>
            <div className="schools-actions">
              <a
                href="https://www.museociviltacontadinamontefoscoli.it/en/contatta-museo-della-civita-contadina-montefoscoli/proposte-didattiche-museo-montefoscoli/"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                {t('museum.schools_download')}
              </a>
              <Link to="/contatti" className="btn btn-secondary">{t('museum.schools_contact')}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Network */}
      <section className="section section--dark network-section">
        <div className="container text-center">
          <Network size={48} style={{ color: 'var(--color-gold)', marginBottom: 'var(--space-lg)' }} />
          <SectionTitle label="Partner" title={t('museum.network_title')} lead={t('museum.network_body')} theme="dark" />
          <div className="network-links">
            <a href="http://www.rmvaldera.it/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Rete Museale Valdera</a>
            <a href="http://www.famigliealmuseo.it/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Famiglie al Museo</a>
            <a href="http://www.piccolimusei.com/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Piccoli Musei</a>
          </div>
        </div>
      </section>
    </div>
  )
}
