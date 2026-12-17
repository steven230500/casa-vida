// sv-SE formats a calendar date as YYYY-MM-DD, the format used by the slots API.
const calendarDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Bogota',
})

export function bogotaDateISO(instant = new Date()) {
  return calendarDate.format(instant)
}
