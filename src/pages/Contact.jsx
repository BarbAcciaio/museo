import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import { MapPin, Phone, Mail, Clock, Download, Send } from 'lucide-react'
import './Contact.css'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

export default function Contact() {
  const { t } = useTranslation()
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = e => {
    e.preventDefault()
    const subject = encodeURIComponent('Richiesta dal sito web del museo')
    const body = encodeURIComponent(
      `Nome: ${form.name}\nEmail: ${form.email}\nTelefono: ${form.phone}\n\n${form.message}`
    )
    window.location.href = `mailto:museoccm@gmail.com?subject=${subject}&body=${body}`
  }

  return (
    <div className="contact-page">
      {/* Page Hero */}
      <section className="page-hero page-hero--contact">
        <div className="page-hero__overlay" />
        <div className="container page-hero__content">
          <motion.span className="text-label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            {t('contact.label')}
          </motion.span>
          <motion.h1 className="page-hero__title" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            {t('contact.title')}
          </motion.h1>
          <motion.p className="page-hero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            {t('contact.lead')}
          </motion.p>
        </div>
      </section>

      {/* Main content */}
      <section className="section">
        <div className="container contact-grid">

          {/* LEFT: Info panels */}
          <div className="contact-info">
            {/* Hours */}
            <motion.div
              className="contact-panel"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="contact-panel__header">
                <Clock size={20} />
                <h3>{t('contact.hours_title')}</h3>
              </div>
              <div className="contact-panel__body">
                <div className="hours-table">
                  <div className="hours-table__row hours-table__row--header">
                    <span></span>
                    <span>{t('contact.summer')}</span>
                    <span>{t('contact.winter')}</span>
                  </div>
                  <div className="hours-table__row">
                    <span className="hours-table__day">{t('contact.hours_sunday')}</span>
                    <span>10:30–12:30<br />15:30–19:30</span>
                    <span>10:00–12:00<br />15:00–18:00</span>
                  </div>
                  <div className="hours-table__row">
                    <span className="hours-table__day">{t('contact.hours_weekdays')}</span>
                    <span colSpan="2" className="hours-table__reservation">{t('contact.hours_reservation')}</span>
                  </div>
                </div>
                <p className="contact-note"><Clock size={12} /> {t('contact.hours_note')}</p>
              </div>
            </motion.div>

            {/* Address & Contacts */}
            <motion.div
              className="contact-panel"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <div className="contact-panel__body">
                <ul className="contact-details">
                  <li>
                    <div className="contact-detail-icon"><MapPin size={18} /></div>
                    <div>
                      <strong>{t('contact.address_title')}</strong>
                      <span>{t('contact.address')}</span>
                      <span>{t('contact.city')}</span>
                    </div>
                  </li>
                  <li>
                    <div className="contact-detail-icon"><Phone size={18} /></div>
                    <div>
                      <strong>{t('contact.phone_title')}</strong>
                      <a href="tel:+393200291217">+39 320 0291217 (Riccardo)</a>
                    </div>
                  </li>
                  <li>
                    <div className="contact-detail-icon"><Mail size={18} /></div>
                    <div>
                      <strong>{t('contact.email_title')}</strong>
                      <a href="mailto:museoccm@gmail.com">museoccm@gmail.com</a>
                    </div>
                  </li>
                  <li>
                    <div className="contact-detail-icon">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                    </div>
                    <div>
                      <strong>{t('contact.social_title')}</strong>
                      <a href="https://www.facebook.com/montefoscoli.comitatopromozioneculturale" target="_blank" rel="noopener noreferrer">
                        facebook.com/montefoscoli…
                      </a>
                    </div>
                  </li>
                </ul>
              </div>
            </motion.div>

            {/* Schools */}
            <motion.div
              className="contact-panel contact-panel--schools"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="contact-panel__header">
                <span>🎒</span>
                <h3>{t('contact.schools_title')}</h3>
              </div>
              <div className="contact-panel__body">
                <p className="text-body">{t('contact.schools_text')}</p>
                <a
                  href="https://www.museociviltacontadinamontefoscoli.it/en/contatta-museo-della-civita-contadina-montefoscoli/proposte-didattiche-museo-montefoscoli/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary mt-lg"
                  style={{width:'100%', justifyContent:'center'}}
                >
                  <Download size={15} /> {t('contact.schools_download')}
                </a>
              </div>
            </motion.div>
          </div>

          {/* RIGHT: Contact form */}
          <motion.div
            className="contact-form-wrap"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-h2 mb-2xl">{t('contact.form_title')}</h2>
            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">{t('contact.form_name')} *</label>
                <input id="name" name="name" type="text" required value={form.name} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label htmlFor="email">{t('contact.form_email')} *</label>
                <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label htmlFor="phone">{t('contact.form_phone')}</label>
                <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label htmlFor="message">{t('contact.form_message')} *</label>
                <textarea id="message" name="message" rows={6} required value={form.message} onChange={handleChange} />
              </div>
              <button type="submit" className="btn btn-primary" style={{width:'100%', justifyContent:'center', padding:'0.9rem'}}>
                <Send size={16} /> {t('contact.form_submit')}
              </button>
              <p className="form-note">{t('contact.form_note')}</p>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Map */}
      <section className="section-sm">
        <div className="container">
          <h2 className="text-h2 mb-xl">{t('contact.map_title')}</h2>
        </div>
        <MapContainer
          center={[43.5858, 10.7433]}
          zoom={15}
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
              Montefoscoli – Palaia (PI)<br />
              <a href="tel:+393200291217">+39 320 0291217</a>
            </Popup>
          </Marker>
        </MapContainer>
      </section>
    </div>
  )
}
