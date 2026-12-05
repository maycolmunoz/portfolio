const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
})

/** Formats an ISO calendar date (YYYY-MM-DD) without shifting it by the browser timezone. */
export function formatDate(isoDate: string): string {
  return dateFormatter.format(new Date(isoDate))
}
