export const contactFields = ['address', 'city', 'summerHours', 'winterHours', 'openingNote', 'lastEntryNote', 'weekdayNote']
export const contactDefaults = {
  status: 'draft', phone: '+39 320 0291217', email: 'museoccm@gmail.com', facebook: 'https://www.facebook.com/museomontefoscoli', instagram: 'https://www.instagram.com/museomontefoscoli/',
  translations: {
    it: { address: 'Via Andrea Vaccà, 49', city: 'Montefoscoli – Palaia (PI)', summerHours: '10:30–12:30 / 15:30–19:30', winterHours: '10:00–12:00 / 15:00–18:00', openingNote: 'La domenica con ingresso libero:', lastEntryNote: 'Ultimo ingresso 30 minuti prima della chiusura.', weekdayNote: 'Dal lunedì al sabato aperto solo su prenotazione.' },
    en: { address: 'Via Andrea Vaccà, 49', city: 'Montefoscoli – Palaia (PI)', summerHours: '10:30–12:30 / 15:30–19:30', winterHours: '10:00–12:00 / 15:00–18:00', openingNote: 'Sundays, free admission:', lastEntryNote: 'Last admission 30 minutes before closing.', weekdayNote: 'Monday to Saturday, by prior arrangement only.' },
    de: { address: 'Via Andrea Vaccà, 49', city: 'Montefoscoli – Palaia (PI)', summerHours: '10:30–12:30 / 15:30–19:30', winterHours: '10:00–12:00 / 15:00–18:00', openingNote: 'Sonntags mit freiem Eintritt:', lastEntryNote: 'Letzter Einlass 30 Minuten vor Schließung.', weekdayNote: 'Montag bis Samstag nur nach vorheriger Vereinbarung.' },
  },
}
export function defaultContact(locale) { return { ...contactDefaults, ...contactDefaults.translations[locale], fieldLocales: Object.fromEntries(contactFields.map(field => [field, locale])) } }
