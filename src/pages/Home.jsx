import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { ChevronDown, Clock, Star, Users, ArrowRight, Phone, Mail, Sparkles, CalendarCheck } from 'lucide-react'
import SectionTitle from '../components/SectionTitle'
import { EVENTS } from '../data/content'
import './Home.css'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.55, ease: 'easeOut' } }),
}

export default function Home() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const featuredEvents = EVENTS.filter(e => e.featured).slice(0, 3)

  return (
    <div className="home">
      {/* ── HERO ── */}
      <section className="hero" aria-label="Hero">
        <div className="hero__bg" />
        <div className="hero__overlay" />

        <div className="container hero__content">
          <motion.span
            className="hero__subtitle"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {t('hero.subtitle')}
          </motion.span>

          <motion.h1
            className="hero__title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
          >
            {t('hero.title')}
          </motion.h1>

          <motion.p
            className="hero__lead"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
          >
            {t('hero.lead')}
          </motion.p>

          <motion.div
            className="hero__actions"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
          >
            <Link to="/pianifica-visita" className="btn btn-gold">{t('hero.cta_visit')}</Link>
            <Link to="/prenotazioni" className="btn btn-ghost">
              <CalendarCheck size={16} /> {t('common.book_visit')}
            </Link>
          </motion.div>
        </div>

        <a href="#main-content" className="hero__scroll" aria-label={t('hero.scroll_hint')}>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          >
            <ChevronDown size={24} />
          </motion.div>
          <span>{t('hero.scroll_hint')}</span>
        </a>
      </section>

      {/* ── INFO STRIP ── */}
      <section className="info-strip" id="main-content">
        <div className="container info-strip__grid">
          {[
            { Icon: Star,  titleKey: 'infostrip.free_entry_title',   descKey: 'infostrip.free_entry_desc'   },
            { Icon: Users, titleKey: 'infostrip.guided_tour_title',  descKey: 'infostrip.guided_tour_desc'  },
            { Icon: Clock, titleKey: 'infostrip.open_sunday_title',  descKey: 'infostrip.open_sunday_desc'  },
          ].map(({ Icon, titleKey, descKey }, i) => (
            <motion.div
              key={titleKey}
              className="info-card"
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <div className="info-card__icon"><Icon size={22} /></div>
              <div>
                <h3 className="info-card__title">{t(titleKey)}</h3>
                <p className="info-card__desc">{t(descKey)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── ABOUT PREVIEW ── */}
      <section className="section about-section">
        <div className="container about-section__inner">
          <motion.div
            className="about-section__image-wrap"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
          >
            <div className="about-section__image-placeholder">
              <div className="about-section__image-label">
                <span>1996</span>
                <small>Anno di inaugurazione</small>
              </div>
            </div>
            <div className="about-section__badge">
              <span className="about-section__badge-big">Ingresso</span>
              <span className="about-section__badge-gold">Gratuito</span>
            </div>
          </motion.div>

          <motion.div
            className="about-section__content"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.15 }}
          >
            <span className="text-label">{t('home.about_label')}</span>
            <h2 className="text-h2 mt-md">{t('home.about_title')}</h2>
            <p className="text-lead mt-lg">{t('home.about_text')}</p>
            <div className="mt-xl flex-gap">
              <Link to="/museo" className="btn btn-primary">
                {t('home.about_cta')} <ArrowRight size={16} />
              </Link>
              <Link to="/pianifica-visita" className="btn btn-secondary">
                {t('nav.plan')}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── MINERVA MEDICA FEATURE ── */}
      <section className="section section--olive minerva-home-section">
        <div className="container minerva-home-inner">
          <div className="minerva-home-text">
            <span className="text-label text-label--gold"><Sparkles size={14} /> Montefoscoli & il Neoclassicismo</span>
            <h2 className="text-h2 mt-md text-white">{t('home.minerva_title')}</h2>
            <p className="mt-lg text-lead-light">{t('home.minerva_desc')}</p>
            <Link to="/museo-e-dintorni" className="btn btn-gold mt-xl">
              Scopri il Tempio e il Territorio <ArrowRight size={16} />
            </Link>
          </div>
          <div className="minerva-home-card">
            <div className="minerva-card-badge">1823</div>
            <h3>Tempio di Minerva Medica</h3>
            <p>Monumento neoclassico commissionato da Andrea Vaccà Berlinghieri. Luogo dal fascino unico immerso nella natura.</p>
          </div>
        </div>
      </section>

      {/* ── 3 CARDS: Hours / Booking / Committee ── */}
      <section className="section section--cream quick-cards-section">
        <div className="container">
          <div className="quick-cards">
            {/* Opening Hours */}
            <motion.div className="quick-card" custom={0} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <div className="quick-card__top quick-card__top--olive">
                <Clock size={28} />
                <h3>{t('home.hours_title')}</h3>
              </div>
              <div className="quick-card__body">
                <div className="hours-row">
                  <span className="hours-tag hours-tag--summer">{t('home.hours_summer')}</span>
                  <div>
                    <div className="hours-day"><strong>{t('home.hours_sunday')}:</strong> 10:30–12:30 / 15:30–19:30</div>
                    <div className="hours-day"><strong>{t('home.hours_weekdays')}:</strong> {t('home.hours_by_reservation')}</div>
                  </div>
                </div>
                <div className="hours-row">
                  <span className="hours-tag hours-tag--winter">{t('home.hours_winter')}</span>
                  <div>
                    <div className="hours-day"><strong>{t('home.hours_sunday')}:</strong> 10:00–12:00 / 15:00–18:00</div>
                    <div className="hours-day"><strong>{t('home.hours_weekdays')}:</strong> {t('home.hours_by_reservation')}</div>
                  </div>
                </div>
                <Link to="/pianifica-visita" className="btn btn-secondary mt-md" style={{width:'100%', justifyContent:'center'}}>
                  {t('nav.plan')} <ArrowRight size={15} />
                </Link>
              </div>
            </motion.div>

            {/* Booking */}
            <motion.div className="quick-card" custom={1} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <div className="quick-card__top quick-card__top--terracotta">
                <Phone size={28} />
                <h3>{t('home.booking_title')}</h3>
              </div>
              <div className="quick-card__body">
                <p className="text-body">{t('home.booking_text')}</p>
                <div className="contact-links">
                  <a href="tel:+393200291217" className="contact-link">
                    <Phone size={15} /><span>+39 320 0291217 (Riccardo)</span>
                  </a>
                  <a href="mailto:museoccm@gmail.com" className="contact-link">
                    <Mail size={15} /><span>museoccm@gmail.com</span>
                  </a>
                </div>
                <Link to="/prenotazioni" className="btn btn-primary mt-lg" style={{width:'100%', justifyContent:'center'}}>
                  {t('common.book_visit')}
                </Link>
              </div>
            </motion.div>

            {/* Committee */}
            <motion.div className="quick-card" custom={2} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <div className="quick-card__top quick-card__top--gold">
                <Users size={28} />
                <h3>{t('home.committee_title')}</h3>
              </div>
              <div className="quick-card__body">
                <p className="text-body">{t('home.committee_text')}</p>
                <Link to="/museo-e-dintorni" className="btn btn-secondary mt-lg" style={{width:'100%', justifyContent:'center'}}>
                  {t('home.committee_cta')} <ArrowRight size={15} />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FEATURED EVENTS ── */}
      <section className="section events-preview-section">
        <div className="container">
          <SectionTitle
            label={t('home.events_label')}
            title={t('home.events_title')}
          />
          <div className="events-preview-grid">
            {featuredEvents.map((ev, i) => (
              <motion.div
                key={ev.id}
                className="event-preview-card"
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <div className="event-preview-card__icon">{ev.icon}</div>
                <div className="event-preview-card__year">{ev.year}</div>
                <h3 className="event-preview-card__title">
                  {lang === 'en' ? ev.titleEn : (lang === 'de' ? ev.titleEn : ev.titleIt)}
                </h3>
                <p className="event-preview-card__desc">
                  {lang === 'en' ? ev.descEn : (lang === 'de' ? ev.descEn : ev.descIt)}
                </p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-2xl">
            <Link to="/eventi" className="btn btn-secondary">
              {t('home.events_cta')} <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── VISITOR REVIEWS ── */}
      <section className="section section--cream reviews-section">
        <div className="container">
          <SectionTitle label={t('home.reviews_label')} title={t('home.reviews_title')} />
          <div className="reviews-grid">
            {[
              { text: 'Bello e emozionante, bravissime le guide. Merita una visita! La domenica è aperto, andate numerosi, merita davvero.', author: 'Alessandro Taddei' },
              { text: 'Bel museo e interessanti le attività proposte. Un luogo che conserva con cura la memoria della civiltà contadina.', author: 'Francesca Bernardeschi' },
            ].map((r, i) => (
              <motion.blockquote
                key={i}
                className="review-card"
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <div className="review-card__stars">{'⭐'.repeat(5)}</div>
                <p className="review-card__text">"{r.text}"</p>
                <footer className="review-card__author">— {r.author}</footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ── MAP ── */}
      <section className="section map-section">
        <div className="container">
          <SectionTitle label={t('home.map_title')} title="Montefoscoli – Palaia (PI)" align="center" />
        </div>
        <div className="map-wrapper">
          <MapContainer
            center={[43.5858, 10.7433]}
            zoom={14}
            style={{ height: '420px', width: '100%' }}
            scrollWheelZoom={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[43.5858, 10.7433]}>
              <Popup>
                <strong>Museo della Civiltà Contadina</strong><br />
                Via Andrea Vaccà, 49<br />
                Montefoscoli – Palaia (PI)
              </Popup>
            </Marker>
          </MapContainer>
        </div>
      </section>
    </div>
  )
}
