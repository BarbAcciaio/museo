import { motion as Motion } from 'framer-motion'
import './SectionTitle.css'

/**
 * SectionTitle - reusable section header with label + title + optional lead text
 * @param {string} label - Small uppercase label above title
 * @param {string} title - Main title (h2)
 * @param {string} lead - Optional lead paragraph
 * @param {string} align - 'left' | 'center' (default 'center')
 * @param {string} theme - 'light' | 'dark' (default 'light')
 */
export default function SectionTitle({ label, title, lead, align = 'center', theme = 'light', children }) {
  return (
    <Motion.div
      className={`section-title section-title--${align} section-title--${theme}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {label && <span className="section-title__label">{label}</span>}
      {title && <h2 className="section-title__title">{title}</h2>}
      {lead && <p className="section-title__lead">{lead}</p>}
      {children}
    </Motion.div>
  )
}
