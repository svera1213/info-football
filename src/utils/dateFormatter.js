const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

/**
 * Formats an ISO date string to a human-readable label.
 * Returns 'Hoy', 'Mañana', or a short date string like 'Mié 28 May'.
 * @param {string} isoString
 * @returns {string}
 */
export function formatMatchDate(isoString) {
  const date = new Date(isoString)
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)

  const sameDay = (a, b) =>
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear()

  if (sameDay(date, today)) return 'Hoy'
  if (sameDay(date, tomorrow)) return 'Mañana'

  const dayName = DAYS[date.getDay()]
  const dayNum = date.getDate()
  const monthName = MONTHS[date.getMonth()]
  return `${dayName} ${dayNum} ${monthName}`
}
